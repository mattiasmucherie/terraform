---
title: "perf: batch ELO replay writes and deduplicate snapshot queries"
type: refactor
status: active
date: 2026-04-03
origin: docs/brainstorms/2026-04-03-performance-hardening-requirements.md
---

# perf: Batch ELO Replay Writes and Deduplicate Snapshot Queries

## Overview

Two silent performance degradation paths exist that grow with room history. This refactor eliminates both without any user-visible change.

1. `replayEloFrom` issues `2 × players × replay_games` individual Drizzle `.run()` calls. Replaced with two bulk upserts (one per table) after the computation loop.
2. The room overview page queries `eloSnapshot` twice per load. Replaced with a single merged query.

## Problem Statement

**ELO replay write storm** (`src/lib/server/eloReplay.ts:110–125`): The inner loop fires two `.update().run()` calls per player per game — `eloSnapshot` and `gameScore`. At 100 games × 6 players that is 1,200 Drizzle statement compilations + SQLite executions, all synchronous, blocking the server thread. Editing an early game in a long history will produce a perceptible multi-second stall before this fix.

**Double snapshot read** (`src/routes/rooms/[name]/+page.server.ts`): `deriveCurrentElos` (line 27) and `rawSnapshots` (lines 71–76) both issue `SELECT ... FROM eloSnapshot JOIN game WHERE game.roomName = ?` with the same predicate and ORDER BY. The second query is a strict superset of the first. One query suffices.

## Proposed Solution

### Unit 1 — Batch writes in `replayEloFrom`

**File:** `src/lib/server/eloReplay.ts`

Separate computation from writes:

1. Keep the game-by-game ELO computation loop exactly as-is (sequential correctness must be preserved — each game's ELO inputs depend on the previous game's outputs).
2. Accumulate two arrays during the loop instead of writing immediately:
   - `snapshotRows: { memberId, gameId, eloBefore, eloAfter }[]`
   - `scoreRows: { gameId, memberId, points, eloDelta }[]`
3. After the loop, issue two bulk upserts:

```ts
// src/lib/server/eloReplay.ts — after the for (const g of replayGames) loop

if (snapshotRows.length > 0) {
  tx.insert(eloSnapshot)
    .values(snapshotRows)
    .onConflictDoUpdate({
      target: [eloSnapshot.memberId, eloSnapshot.gameId],
      set: {
        eloBefore: sql`excluded.eloBefore`,
        eloAfter: sql`excluded.eloAfter`,
      },
    })
    .run();
}

if (scoreRows.length > 0) {
  tx.insert(gameScore)
    .values(scoreRows)
    .onConflictDoUpdate({
      target: [gameScore.gameId, gameScore.memberId],
      set: { eloDelta: sql`excluded.eloDelta` },
    })
    .run();
}
```

`scoreRows` must include `points` (already available in `scoresByGame`) because `INSERT` requires all non-nullable columns. The `ON CONFLICT DO UPDATE SET eloDelta` leaves `points`, `megaCredits`, and `corporation` unchanged on the existing row.

The write count drops from `O(players × games)` to **2 statements** regardless of room size.

### Unit 2 — Merge snapshot queries in room page

**Files:** `src/lib/server/eloReplay.ts`, `src/routes/rooms/[name]/+page.server.ts`

Add a new exported function to `eloReplay.ts`:

```ts
// src/lib/server/eloReplay.ts

export async function deriveEloData(roomName: string): Promise<{
  currentElos: Map<string, number>;
  rawSnapshots: { memberId: string; eloAfter: number; gameId: string }[];
}> {
  const rows = await db
    .select({
      memberId: eloSnapshot.memberId,
      eloAfter: eloSnapshot.eloAfter,
      gameId: game.id,
    })
    .from(eloSnapshot)
    .innerJoin(game, eq(game.id, eloSnapshot.gameId))
    .where(eq(game.roomName, roomName))
    .orderBy(asc(game.playedAt), asc(game.id));

  const currentElos = new Map<string, number>();
  for (const row of rows) {
    currentElos.set(row.memberId, row.eloAfter);
  }
  return { currentElos, rawSnapshots: rows };
}
```

In `+page.server.ts`, replace:
```ts
const currentElos = await deriveCurrentElos(roomName);       // line 27
// ...
const rawSnapshots = await db.select(...).from(eloSnapshot)  // lines 71–76
```
With:
```ts
const { currentElos, rawSnapshots } = await deriveEloData(roomName);
```

`deriveCurrentElos` is kept unchanged — the two callers in `games/+page.server.ts` (lines 40 and 68) continue to use it unmodified.

## Technical Considerations

- `replayEloFrom` is synchronous (better-sqlite3). `deriveEloData` is async. These do not interact.
- `eloSnapshot` PK is `(memberId, gameId)`, `gameScore` PK is `(gameId, memberId)`. Both have composite PKs so `onConflictDoUpdate` has valid conflict targets.
- `sql` tag is already imported in `eloReplay.ts` from `drizzle-orm` — verify import, add if missing.
- `insert` from Drizzle must be imported in `eloReplay.ts` if not already present.
- Empty array guard is inside `replayEloFrom` — not a caller responsibility.

## System-Wide Impact

- **Interaction graph:** `replayEloFrom` is called by `deleteGame` and `editGame` in `history/+page.server.ts`. Both wrap it in `db.transaction()`. The refactor keeps it inside the transaction — no change to transactional scope.
- **State lifecycle:** Computation and write are now in two phases but remain within the same transaction. If the bulk insert throws, the transaction rolls back — same behavior as before.
- **API surface parity:** `deriveCurrentElos` signature unchanged. `deriveEloData` is additive. No other callers affected.

## Acceptance Criteria

- [ ] `replayEloFrom` issues exactly 2 SQL write statements per invocation (one per table), regardless of how many games or players are in the replay range
- [ ] The room overview page (`/rooms/[name]`) issues exactly one query to `eloSnapshot` per load
- [ ] ELO values, `eloDelta` values, and `eloBefore`/`eloAfter` snapshot values are byte-for-byte identical to the current implementation across all existing e2e test scenarios
- [ ] All 24 existing Playwright e2e tests pass without modification
- [ ] The `deleteGame` path (where `nextGameId === null` and no replay runs) is unaffected
- [ ] Bulk insert is guarded against empty arrays — no Drizzle `.values([])` call is ever made

## Success Metrics

- Edit of game #1 in a 100-game room completes in under 300ms server time (subjective)
- Room page load query count reduced from 6 to 5

## Dependencies & Risks

- **Drizzle `onConflictDoUpdate` syntax:** confirm the import and parameter shape against installed Drizzle version. The pattern `{ target: [col1, col2], set: { col: sql\`excluded.col\` } }` is supported in drizzle-orm ≥0.29.
- **`sql` import in eloReplay.ts:** currently imports `{ eq, asc, inArray, and }` from drizzle-orm. `sql` and `insert` may need to be added.
- **No schema changes required** — PK constraints already exist on both tables.

## Sources & References

### Origin
- **Origin document:** [docs/brainstorms/2026-04-03-performance-hardening-requirements.md](../brainstorms/2026-04-03-performance-hardening-requirements.md) — Key decisions: (1) full chart history always, no capping; (2) fix write side of replayEloFrom only (read side already correct); (3) merge two snapshot queries via new `deriveEloData` function

### Internal References
- `src/lib/server/eloReplay.ts:98–129` — current UPDATE loop being replaced
- `src/routes/rooms/[name]/+page.server.ts:27` — `deriveCurrentElos` call
- `src/routes/rooms/[name]/+page.server.ts:71–76` — `rawSnapshots` query being merged
- `src/routes/rooms/[name]/games/+page.server.ts:40,68` — callers of `deriveCurrentElos` that remain unchanged
- `src/routes/rooms/[name]/history/+page.server.ts:90,191` — callers of `replayEloFrom`
- `src/lib/server/db/schema.ts:43–48` — eloSnapshot PK `(memberId, gameId)`
- `src/lib/server/db/schema.ts:34–41` — gameScore PK `(gameId, memberId)`
