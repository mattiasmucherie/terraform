---
title: 'feat: Add ELO history snapshots and chart'
type: feat
status: completed
date: 2026-03-18
origin: docs/brainstorms/2026-03-18-elo-history-snapshots-requirements.md
---

# feat: Add ELO history snapshots and chart

## Overview

Add an `elo_snapshot` table that records each player's ELO before and after every game. Use this to: (1) render a multi-line ELO-over-time chart on both the private room page and public share page, and (2) fix `deleteLatestGame`'s fragile `elo - eloDelta` reversal to use the authoritative `eloBefore` from the snapshot. Fix the unawaited transaction bug in both `logGame` and `deleteLatestGame` as part of this work.

(see origin: docs/brainstorms/2026-03-18-elo-history-snapshots-requirements.md)

## Problem Statement

`roomMember.elo` is a single mutable integer with no history. Players have no way to see whether their rating is trending up or down. Additionally:

- The `logGame` transaction is not awaited (line 75, `games/+page.server.ts`) — if the transaction fails, the redirect fires anyway and ELO is silently wrong.
- The same unawaited bug exists in `deleteLatestGame` (line 169, `rooms/[id]/+page.server.ts`).
- `deleteLatestGame` reverses ELO via `elo - eloDelta` raw SQL. If the ELO formula ever changes, stored deltas become stale and produce incorrect reversals.

## Proposed Solution

1. Add `elo_snapshot` table (composite PK `memberId + gameId`, columns `eloBefore` + `eloAfter`, FK cascades on both FKs).
2. Write one snapshot row per player inside the `logGame` transaction (alongside the existing game/score/elo writes — all 5 in one awaited transaction).
3. In `deleteLatestGame`, query the snapshot first, then use `eloBefore` to restore ELO instead of subtracting `eloDelta`. Fall back to the old subtraction if no snapshot exists (backward compatibility for pre-deploy games).
4. Add a snapshot query to both server load functions (room page + share page).
5. Build a shared `EloChart.svelte` component using Chart.js (installed as a new dependency). Render on both pages behind a `browser` guard.

Schema change is additive — `db:push` is all that is needed (no migration files, consistent with project workflow).

## New Schema: `elo_snapshot`

```ts
// src/lib/server/db/schema.ts
export const eloSnapshot = sqliteTable(
	'elo_snapshot',
	{
		memberId: text('member_id')
			.notNull()
			.references(() => roomMember.id, { onDelete: 'cascade' }),
		gameId: text('game_id')
			.notNull()
			.references(() => game.id, { onDelete: 'cascade' }),
		eloBefore: integer('elo_before').notNull(),
		eloAfter: integer('elo_after').notNull()
	},
	(table) => [primaryKey({ columns: [table.memberId, table.gameId] })]
);
```

Both `onDelete: 'cascade'` cascades are required:

- `gameId` cascade: deleting a game automatically removes its snapshots (needed by `deleteLatestGame`).
- `memberId` cascade: matches the existing `gameScore.memberId` cascade pattern.

ERD:

```mermaid
erDiagram
  roomMember {
    text id PK
    integer elo
  }
  game {
    text id PK
    text roomId FK
    integer playedAt
  }
  elo_snapshot {
    text memberId FK
    text gameId FK
    integer eloBefore
    integer eloAfter
  }
  gameScore {
    text gameId FK
    text memberId FK
    integer eloDelta
  }
  roomMember ||--o{ elo_snapshot : "recorded in"
  game ||--o{ elo_snapshot : "recorded in"
  roomMember ||--o{ gameScore : "scored in"
  game ||--o{ gameScore : "has"
```

## Technical Considerations

### Transaction correctness

All five writes in `logGame` must be inside a single awaited transaction:

1. `insert game`
2. `insert gameScore` rows
3. `update roomMember.elo` for each player
4. `insert eloSnapshot` rows (new)

`eloBefore` for each snapshot is the `m.elo` value read **before** the transaction. This is already in scope as `currentElos` / `members[i].elo` in `games/+page.server.ts:65`. No ordering risk — the value is captured before any mutation.

### `deleteLatestGame` ordering

The snapshot query **must** happen before the game deletion. The `onDelete: 'cascade'` on `gameId` means deleting the game row also deletes snapshot rows. Query pattern:

```ts
// 1. Read snapshots first (outside transaction)
const snapshots = await db.select().from(eloSnapshot).where(eq(eloSnapshot.gameId, latestGame.id));

// 2. Then transaction: restore ELO + delete game
await db.transaction(async (tx) => {
	for (const s of snapshots) {
		const eloToRestore = s.eloBefore; // use snapshot if available
		tx.update(roomMember).set({ elo: eloToRestore }).where(eq(roomMember.id, s.memberId)).run();
	}
	// Fallback: members not in snapshots (pre-deploy games) — keep old subtraction from scores
	for (const score of scores) {
		if (!snapshots.find((s) => s.memberId === score.memberId)) {
			tx.update(roomMember)
				.set({ elo: sql`${roomMember.elo} - ${score.eloDelta}` })
				.where(eq(roomMember.id, score.memberId))
				.run();
		}
	}
	tx.delete(game).where(eq(game.id, latestGame.id)).run();
});
```

### Chart data shape

Server load functions should return snapshots in this shape:

```ts
// Array of { memberId, memberName, points: [{ gameIndex, eloAfter }] }
// Sorted by game.playedAt ASC, X-axis is game index (1-based)
chartData: Array<{
	memberId: string;
	displayName: string;
	points: Array<{ x: number; y: number }>; // x = game index, y = eloAfter
}>;
```

Only members with ≥1 snapshot are included. Chart section is hidden if distinct games with snapshots < 2.

### Chart.js + SSR

Install: `npm install chart.js`

Use dynamic import inside `onMount` to avoid SSR canvas crash:

```ts
// EloChart.svelte
onMount(async () => {
	const {
		Chart,
		LineController,
		LineElement,
		PointElement,
		LinearScale,
		CategoryScale,
		Tooltip,
		Legend
	} = await import('chart.js');
	Chart.register(
		LineController,
		LineElement,
		PointElement,
		LinearScale,
		CategoryScale,
		Tooltip,
		Legend
	);
	// instantiate chart on canvas ref
});
```

Line colors: assign by index from a fixed palette defined as CSS custom properties or a JS array. `spanGaps: true` so members who skipped games have connected lines rather than breaks.

### "2 data points" definition

Hidden when `COUNT(DISTINCT gameId) < 2` across all snapshot rows for the room. Encode as a named constant `MIN_CHART_GAMES = 2` shared by both pages.

## System-Wide Impact

- **Interaction graph:** `logGame` → inserts `game` + `gameScore` + updates `roomMember.elo` + inserts `eloSnapshot` (new). `deleteLatestGame` → reads `eloSnapshot` (new) + deletes `game` (cascades to `gameScore` + `eloSnapshot`) + updates `roomMember.elo`.
- **Error propagation:** Both transactions are currently unawaited — errors are silently swallowed. After this fix, errors bubble to SvelteKit's error handler. The actions should catch and return `fail(500, ...)` rather than letting the error become an unhandled 500.
- **State lifecycle:** All mutations in `logGame` are in one transaction — rollback on any failure leaves no partial state. `deleteLatestGame` reads snapshots outside the transaction (safe — read-only) then mutates inside.
- **Share page parity:** Share page load (`/share/[token]/+page.server.ts`) must be updated to query snapshot data in addition to existing game/score queries. Currently it returns no snapshot data.
- **Cascade correctness:** `eloSnapshot` inherits cascades from both parent tables. Member deletion and game deletion both clean up snapshots automatically.

## Acceptance Criteria

- [ ] `elo_snapshot` table exists in `schema.ts` with composite PK `(memberId, gameId)`, `eloBefore`, `eloAfter`, and `onDelete: 'cascade'` on both FKs.
- [ ] `npm run db:push` applies the schema without errors.
- [ ] After logging a game, one `elo_snapshot` row exists per participating player with correct `eloBefore` (pre-game ELO) and `eloAfter` (post-game ELO).
- [ ] `logGame` transaction is awaited; a failed transaction does not trigger the redirect.
- [ ] `deleteLatestGame` transaction is awaited.
- [ ] After deleting a game with a snapshot, each player's `roomMember.elo` equals the `eloBefore` from the snapshot (not the old subtraction result).
- [ ] Deleting a pre-deploy game (no snapshot) still reverses ELO via `elo - eloDelta` fallback.
- [ ] Room page (`/rooms/[id]`) shows ELO chart when the room has ≥2 games with snapshots.
- [ ] Share page (`/share/[token]`) shows the same ELO chart under the same condition.
- [ ] Chart hides (no empty canvas rendered) when fewer than 2 distinct games have snapshots.
- [ ] Chart shows one line per member who has ≥1 snapshot; members with no snapshots are excluded.
- [ ] Chart renders correctly client-side; no SSR crash (`document is not defined`).
- [ ] `chart.js` is added to `package.json` dependencies.

## Success Metrics

- Players can see their ELO trajectory after ≥2 games on both the room and share pages.
- `deleteLatestGame` produces the exact pre-game ELO for each player (verifiable: log a game, delete it, confirm ELOs are unchanged).
- No unhandled errors on either page load in production.

## Dependencies & Risks

| Item                     | Detail                                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `db:push`                | Must be run in production after deploy to create the table.                                                        |
| chart.js bundle size     | ~200KB minified. Acceptable for a friend-group tracker; dynamic import keeps it out of SSR bundle.                 |
| Pre-deploy game fallback | Tested manually by deleting a game logged before the feature ships.                                                |
| SQLite cascade           | `better-sqlite3` respects FK constraints only if `PRAGMA foreign_keys = ON` — verify this is set in `db/index.ts`. |

## Implementation Steps

1. **Schema** — Add `eloSnapshot` table to `src/lib/server/db/schema.ts`. Run `npm run db:push`.
2. **logGame fix** — Await the transaction in `games/+page.server.ts`. Add snapshot inserts inside the transaction.
3. **deleteLatestGame fix** — Await the transaction in `rooms/[id]/+page.server.ts`. Query snapshot before deletion, use `eloBefore` for restore, add fallback for pre-deploy games.
4. **Chart component** — Install `chart.js`. Create `src/lib/components/EloChart.svelte` with `onMount` dynamic import and `spanGaps: true`.
5. **Room page load** — Add snapshot query to `rooms/[id]/+page.server.ts` load function. Return `chartData` in the page data shape.
6. **Room page view** — Add `<EloChart>` to `src/routes/(app)/rooms/[id]/+page.svelte` with `MIN_CHART_GAMES` guard.
7. **Share page load** — Add snapshot query to `src/routes/share/[token]/+page.server.ts`. Return same `chartData` shape.
8. **Share page view** — Add `<EloChart>` to `src/routes/share/[token]/+page.svelte` with same guard.

## Files Changed

| File                                                | Change                                                       |
| --------------------------------------------------- | ------------------------------------------------------------ |
| `src/lib/server/db/schema.ts`                       | Add `eloSnapshot` table + relation                           |
| `src/routes/(app)/rooms/[id]/games/+page.server.ts` | Await tx, insert snapshots                                   |
| `src/routes/(app)/rooms/[id]/+page.server.ts`       | Await tx, snapshot-based ELO restore, snapshot query in load |
| `src/routes/(app)/rooms/[id]/+page.svelte`          | Add `<EloChart>`                                             |
| `src/routes/share/[token]/+page.server.ts`          | Add snapshot query to load                                   |
| `src/routes/share/[token]/+page.svelte`             | Add `<EloChart>`                                             |
| `src/lib/components/EloChart.svelte`                | New — Chart.js multi-line component                          |
| `package.json`                                      | Add `chart.js`                                               |

## Sources & References

- **Origin document:** [docs/brainstorms/2026-03-18-elo-history-snapshots-requirements.md](../brainstorms/2026-03-18-elo-history-snapshots-requirements.md)
  Key decisions carried forward: (1) `roomMember.elo` stays mutable, snapshots are audit log; (2) `eloBefore` used for delete reversal; (3) charting library allowed; (4) no backfill — chart starts from deploy date.
- `src/routes/(app)/rooms/[id]/games/+page.server.ts:75` — unawaited logGame transaction
- `src/routes/(app)/rooms/[id]/+page.server.ts:169` — unawaited deleteLatestGame transaction
- `src/lib/server/db/schema.ts:49-55` — existing `gameScore` table (pattern for composite PK + FK cascades)
- `src/lib/elo.ts` — pure ELO function, already client-importable if needed
