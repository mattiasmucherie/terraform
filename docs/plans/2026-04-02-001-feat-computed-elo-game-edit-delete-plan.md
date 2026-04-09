---
title: 'Computed ELO and Game Edit/Delete with Full History Replay'
type: feat
status: active
date: 2026-04-02
origin: docs/brainstorms/2026-04-02-computed-elo-requirements.md
---

# ✨ feat: Computed ELO and Game Edit/Delete with Full History Replay

## Overview

Remove `roomMember.elo` as mutable stored state and make ELO a derived value computed from the `eloSnapshot` chain. With ELO as a derived value, any game can be safely edited or deleted — the replay engine recalculates all subsequent snapshots in a single transaction. This eliminates the dual-write inconsistency (the `deleteLatestGame` fallback branch is proof it already drifts) and gives users the correction tools they actually need.

## Problem Statement

`roomMember.elo` is mutable state that can drift from `eloSnapshot`. The `deleteLatestGame` action already has a fallback branch (`elo - eloDelta`) for when no snapshot exists — proof of existing inconsistency. Separately, "delete latest only" forces users to nuke all games after a data-entry mistake, destroying valid ELO history. VP typos are common in a 3-hour session.

## Proposed Solution

1. **Add `eloMode` to `game` table** — snapshot the room's mode at log time so replay uses the correct algorithm per game, independent of future mode changes.
2. **Remove `roomMember.elo`** — derive current ELO from `MAX(eloSnapshot.eloAfter)` per member (ordered by `game.playedAt ASC, game.id ASC`). Members with no games default to 1000.
3. **Replay engine** — pure function that walks games in canonical order from a starting game ID, recomputes ELO, and updates `eloSnapshot.eloBefore/eloAfter` and `gameScore.eloDelta` within a transaction.
4. **Any-game delete** — removes game rows (cascade to `gameScore`/`eloSnapshot`) then replays.
5. **Any-game edit** — updates `gameScore`/`game` rows then replays from earliest affected position.
6. **History page becomes the mutation surface** — edit form and delete button per row; dashboard delete-latest removed.

## Technical Approach

### Architecture

```
elo replay engine (pure function)
├── input: roomName, startingGameId (or null for full replay)
├── reads: all games ordered [playedAt ASC, id ASC], gameScore, eloSnapshot
├── computes: new eloBefore/eloAfter per (memberId, gameId)
└── writes: eloSnapshot rows + gameScore.eloDelta — in caller's transaction

derived ELO query
├── joins eloSnapshot → game
├── filters by roomName, orders by [playedAt ASC, id ASC]
└── returns: Map<memberId, eloAfter> — last entry per member
   (members with no snapshots → 1000 default)
```

### Schema Changes (ERD)

```mermaid
erDiagram
    room {
        text name PK
        text eloMode
    }
    game {
        text id PK
        text roomName FK
        integer playedAt
        text map
        text eloMode "NEW — snapshot at log time"
    }
    roomMember {
        text id PK
        text roomName FK
        text name
        integer joinedAt
        integer elo "REMOVED"
    }
    eloSnapshot {
        text memberId PK-FK
        text gameId PK-FK
        integer eloBefore
        integer eloAfter
    }
    gameScore {
        text gameId PK-FK
        text memberId PK-FK
        integer points
        integer megaCredits
        integer eloDelta "updated by replay"
        text corporation
    }
```

### Implementation Phases

#### Phase 1: Schema Migration

**Files:**

- `src/lib/server/db/schema.ts`
- `drizzle/` (generated migration files)

**Tasks:**

1. Add `eloMode: text("elo_mode").notNull().default("vp")` to `game` table in schema
2. Remove `elo: integer("elo").notNull().default(1000)` from `roomMember` in schema
3. Run `npm run db:generate` to generate migration SQL
4. Manually edit the generated migration to backfill `game.elo_mode` from the room's current mode before the NOT NULL constraint lands:
   ```sql
   -- generated migration will add column, then:
   UPDATE game SET elo_mode = (
     SELECT elo_mode FROM room WHERE room.name = game.room_name
   );
   ```
5. Verify migration runs cleanly against a copy of production DB

**Notes:**

- SQLite 3.35.0+ supports `ALTER TABLE ... DROP COLUMN` — Node.js ships a recent enough SQLite via better-sqlite3
- The backfill sets all existing games to their room's current mode, which is the best available approximation; existing `eloSnapshot` values are already correct and are not recalculated
- `roomMember` unique index `room_member_room_name` on `(roomName, name)` is unaffected

#### Phase 2: Derived ELO Utilities

**New file:** `src/lib/server/eloReplay.ts`

```typescript
// src/lib/server/eloReplay.ts

// Returns current ELO per member for a room.
// Members with no games return 1000 (default starting ELO).
export async function deriveCurrentElos(roomName: string): Promise<Map<string, number>>;

// Replays ELO from a given game forward (inclusive), updating
// eloSnapshot.eloBefore, eloSnapshot.eloAfter, and gameScore.eloDelta.
// Must be called inside a db.transaction().
// Uses game.eloMode per game (NOT room's current mode) — see R7.
// Canonical ordering: playedAt ASC, id ASC.
// Members not in a given game carry their ELO unchanged through that game.
export function replayEloFrom(tx: DrizzleTransaction, roomName: string, fromGameId: string): void;
```

**`deriveCurrentElos` implementation:**

- SELECT `eloSnapshot.memberId, eloSnapshot.eloAfter, game.playedAt, game.id`
  FROM `eloSnapshot` JOIN `game` ON `game.id = eloSnapshot.gameId`
  WHERE `game.roomName = roomName`
  ORDER BY `game.playedAt ASC, game.id ASC`
- Walk results, keeping last `eloAfter` per `memberId` → `Map<memberId, number>`

**`replayEloFrom` implementation:**

1. Fetch all games for room, ordered `playedAt ASC, id ASC`
2. Find `fromGameId` in the list → start index
3. Build initial ELO state: for each member, find their `eloAfter` from the game immediately before `fromGameId` in the list (or 1000 if none)
4. For each game from `fromGameId` onward:
   a. Fetch `gameScore` rows for this game (from the tx's snapshot — use a pre-fetched batch)
   b. Get ELOs going in from the running state map (default 1000 for members with no prior games)
   c. Call `elo(inputElos, vps, game.eloMode, mcs)` — use **game's stored eloMode**, not room's
   d. UPDATE `eloSnapshot` rows: `eloBefore = inputElo`, `eloAfter = Math.round(newElo)` for each (memberId, gameId)
   e. UPDATE `gameScore.eloDelta = Math.round(newElo) - inputElo` for each (gameId, memberId)
   f. Update running state map
5. Members not in a given game are untouched in the state map (they "carry through")

**Edge cases to handle:**

- `fromGameId` is the only game: replay just that one game, no subsequent games
- Member added after some games: starts at ELO 1000 for their first game, correctly skipped before that
- Two games with same `playedAt`: `id ASC` breaks the tie deterministically

#### Phase 3: Update `logGame` Action

**File:** `src/routes/rooms/[name]/games/+page.server.ts`

**Changes:**

1. Replace `members.map(m => m.elo)` → call `deriveCurrentElos(roomName)` and map member IDs
2. Remove `SELECT roomMember.elo` from both the `load` and `logGame` fetches
3. Add `eloMode: foundRoom.eloMode` to the `game` INSERT
4. Remove UPDATE `roomMember.set({ elo: ... })` from the transaction
5. The `eloSnapshot` INSERT stays (unchanged), as does `gameScore.eloDelta` computation
6. Pass derived current ELOs to client for the ELO preview (currently passes `m.elo`)

**Client-side ELO preview** (`games/+page.svelte`):

- `members` prop no longer has `elo` field from DB — the server must provide it from derived query
- Pattern: server computes preview ELOs in `load`, passes as `members: [{ id, displayName, currentElo }]`

#### Phase 4: Fix Canonical Game Ordering

**Files:** `src/routes/rooms/[name]/+page.server.ts`, `history/+page.server.ts`, `games/+page.server.ts`

All queries that order games must use the canonical order: `orderBy(asc(game.playedAt), asc(game.id))` (ascending for replay context) or `orderBy(desc(game.playedAt), desc(game.id))` (descending for display). The inconsistency between `rowid DESC` and `id ASC` must be resolved — use `game.id DESC` consistently.

**Specific fixes:**

- `deleteLatestGame` → will be replaced (Phase 5), so no fix needed here
- ELO chart query (line 72): already `asc(game.playedAt), asc(game.id)` ✓
- History load (no tie-break): add `desc(game.id)` as secondary sort
- Dashboard games load: add `desc(game.id)` as secondary sort

#### Phase 5: Delete Any Game Action

**File:** `src/routes/rooms/[name]/history/+page.server.ts`

Add `deleteGame` action:

```
1. Parse gameId from form data
2. Verify game belongs to this room (security check)
3. Find the game that comes chronologically AFTER the deleted game (for replay start)
4. db.transaction:
   a. DELETE game by id (cascades to gameScore and eloSnapshot)
   b. If there are subsequent games: replayEloFrom(tx, roomName, nextGameId)
5. redirect(303, `/rooms/${roomName}/history`)
```

Remove `deleteLatestGame` action from `src/routes/rooms/[name]/+page.server.ts`.

#### Phase 6: Edit Any Game Action

**File:** `src/routes/rooms/[name]/history/+page.server.ts`

Add `editGame` action:

```
1. Parse gameId, new VP per member, new MC per member, new corp per member, new playedAt
2. Verify game belongs to this room
3. Validate: points >= 0 for all, playedAt is valid date
4. Determine replay start:
   - If playedAt unchanged: replayEloFrom starting at this gameId
   - If playedAt changed: determine earliest affected position
     (min of old position, new position after re-sort) → replay from there
5. db.transaction:
   a. UPDATE game.playedAt (if changed), game is reordered in canonical sort
   b. UPDATE each gameScore row (points, megaCredits, corporation) for this game
   c. replayEloFrom(tx, roomName, earliestAffectedGameId)
6. redirect(303, `/rooms/${roomName}/history`)
```

**Player membership is immutable** — editGame does not accept changes to which members participated. If a player's score is submitted with a delta from a member not in the original game, it is ignored.

#### Phase 7: History Page UI

**Files:**

- `src/routes/rooms/[name]/history/+page.server.ts` (add load data for edit forms)
- `src/routes/rooms/[name]/history/+page.svelte`
- `src/lib/components/room/RoomHistory.svelte`

**Load changes:**

- Add `eloSnapshot` data to history load so edit forms can show current values
- Pass game-level `eloMode` to history rows (informational display)

**RoomHistory.svelte changes:**

- Each game row gains an expand toggle
- Expanded row shows edit form: VP inputs per player, MC inputs per player, corp inputs per player, date input
- Edit form pre-populated from current game values
- Save button → POST to `?/editGame`
- Delete button → POST to `?/deleteGame` with confirmation (`data-confirm` or a two-step toggle)
- Show a hint when the date field is changed: "Changing the date may reorder this game in history"
- On `fail()` response from server: show inline error, keep form open
- On success (redirect): row collapses

**Remove from `src/lib/components/room/RoomLeaderboard.svelte`** (or wherever the dashboard delete button lives):

- The delete button and its `preview` prop logic in `RoomHistory.svelte`

#### Phase 8: Update Leaderboard to Use Derived ELO

**File:** `src/routes/rooms/[name]/+page.server.ts`

Replace SELECT `roomMember.elo` with `deriveCurrentElos(roomName)`, then merge into the members array before returning. The `member.elo` field on the returned data object stays the same shape — just sourced differently.

**ELO chart** already reads `eloSnapshot.eloAfter` directly — no change needed.

#### Phase 9: e2e Tests

**File:** `e2e/rooms.spec.ts`

New test cases:

- `edit a game VP and verify ELO recalculates correctly`
- `delete a non-latest game and verify subsequent ELO is replayed`
- `edit a game date to reorder it and verify chain is correct`
- `delete the only game in a room, leaderboard shows default ELO 1000`
- `log game uses eloMode snapshotted at log time, not current room mode`

Use a seed helper that logs N games in sequence (the `createRoomWithMembers` helper in the spec file as a starting point — extend it to log games via the form actions).

## Alternative Approaches Considered

| Approach                                                                | Why Rejected                                                                                                                                         |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Keep `roomMember.elo` as a cache, add replay on top                     | Two sources of truth; drift is the current problem. Half-measure.                                                                                    |
| Option A: read latest `eloSnapshot.eloAfter` only (no per-game eloMode) | Doesn't unlock game editing — can't replay correctly without knowing which mode each game used                                                       |
| Event sourcing / append-only events                                     | Full replay benefit is already achieved by `eloSnapshot`; rewriting every query for a SQLite app with 5 users is disproportionate overhead           |
| Keep delete-latest only; add edit as a separate feature                 | Editing without per-game delete creates awkward UX where edit is possible but delete forces sequential unwinding. Both need replay so ship together. |

## System-Wide Impact

### Interaction Graph

`editGame / deleteGame` → `replayEloFrom()` → UPDATE `eloSnapshot` (N rows) → UPDATE `gameScore.eloDelta` (N rows) → leaderboard re-derives ELO on next load → ELO chart reads updated snapshots.

`logGame` → INSERT `eloSnapshot` → INSERT `gameScore` (with eloDelta) → no roomMember.elo write.

Room `eloMode` change → stored only on `room.eloMode` → no replay triggered → future games pick up new mode via `game.eloMode` at log time.

### Error & Failure Propagation

- `replayEloFrom` must be synchronous (better-sqlite3 transactions are sync). Any thrown error inside `db.transaction` rolls back all snapshot and eloDelta updates. Return `fail(500, { error: "..." })` to caller.
- `editGame` validation failure (invalid points, invalid date) → `return fail(400, { fieldError: "..." })` before transaction opens.
- On `fail()`, `use:enhance` keeps form open and populates `form.fieldError`.

### State Lifecycle Risks

- **Partial replay impossible** — `replayEloFrom` runs in the caller's transaction. If it throws, the entire mutation (including the original edit/delete) rolls back. No orphaned state.
- **Migration drop of `roomMember.elo`** — after migration, any un-deployed code referencing `roomMember.elo` will throw. Deploy must be atomic.
- **`eloDelta` on `gameScore`** — after replay, stored `eloDelta` reflects the replayed value. `corpStats.avgEloDelta` reads this field — it will correctly reflect post-replay values without any changes to `corpStats.ts`.

### API Surface Parity

- Remove `deleteLatestGame` action (`+page.server.ts`) — delete via history only
- Add `deleteGame` action (`history/+page.server.ts`)
- Add `editGame` action (`history/+page.server.ts`)
- `logGame` action signature unchanged; internal ELO lookup changes

### Integration Test Scenarios

1. Log 5 games. Edit game 3's VP for player A. Verify `eloSnapshot.eloAfter` for games 3, 4, 5 for player A is recalculated; games 1, 2 unchanged.
2. Log 5 games. Delete game 2. Verify game 2's rows are gone and games 3–5 ELO chain is replayed from a starting state derived from game 1.
3. Change room eloMode from `vp` to `position`. Log game 6. Verify games 1–5 still have `eloMode = 'vp'`; game 6 has `eloMode = 'position'`.
4. Log game with same `playedAt` as existing game. Edit that game's date to be 1 day earlier. Verify canonical ordering and ELO chain are correct after edit.
5. Delete all games in a room. Verify leaderboard shows all members at ELO 1000.

## Acceptance Criteria

### Functional

- [ ] **R1** `game.eloMode` column exists, is populated at log time, never changes after logging
- [ ] **R2** `roomMember.elo` column is gone; leaderboard and log-game form both derive ELO from `eloSnapshot`
- [ ] **R3** Any game can be deleted from the history page; all subsequent games are replayed
- [ ] **R4** Any game's VP, MC, corp, and date are editable; replay runs from earliest affected point
- [ ] **R5** History page has expand-to-edit form and inline delete per row
- [ ] **R6** Dashboard delete-latest button and `deleteLatestGame` action are removed
- [ ] **R7** Room eloMode change applies only to new games; no history recompute triggered
- [ ] **R8** All mutations are transactional — no partial replay leaves DB in inconsistent state

### Non-Functional

- [ ] Replay of a 200-game room completes synchronously within a single request (< 2s)
- [ ] Migration runs cleanly against the existing production DB without data loss
- [ ] All existing e2e tests still pass after the change

### Quality Gates

- [ ] New e2e tests cover edit, non-latest delete, date-change reorder, empty-room delete
- [ ] `replayEloFrom` is unit-testable: call it with fixture data, assert snapshot values
- [ ] No references to `roomMember.elo` remain in the codebase after migration

## Dependencies & Prerequisites

- `eloSnapshot` rows must be consistent for all existing games (assumed true — written in the same transaction as game log)
- SQLite version supports `ALTER TABLE ... DROP COLUMN` (Node.js / better-sqlite3 ships SQLite 3.45+ which supports it)
- Deploy script runs `npx drizzle-kit migrate` before app restart — migration ordering is safe

## Risk Analysis & Mitigation

| Risk                                                              | Likelihood | Mitigation                                                                                                            |
| ----------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------- |
| Migration backfill uses wrong eloMode for rooms that changed mode | Low        | Acceptable — existing snapshots are already correct; backfill mode only matters if someone edits a pre-migration game |
| Replay is slow for large rooms                                    | Low        | Friend-group scale; add a comment noting the O(n) complexity for future reference                                     |
| `eloDelta` read path in corpStats breaks after replay             | None       | corpStats reads `gameScore.eloDelta` which is updated by replay — transparent                                         |
| `use:enhance` form not wired correctly on history page            | Medium     | History page currently has no actions — test form submission carefully during Phase 7                                 |
| Two users simultaneously editing/deleting                         | Very Low   | SQLite serialises writes; second request gets a stale page — no data corruption possible                              |

## Outstanding Questions

### Deferred to Planning (now in-plan)

- [Affects R2] **Current ELO query pattern:** Use a full-scan of eloSnapshot ordered by `(playedAt ASC, id ASC)`, walk in JS keeping last-per-member. Efficient enough at this scale; a window function or lateral join is an alternative if needed.
- [Affects R3/R4] **Replay performance at 200+ games:** Synchronous in-request is acceptable. No async/batching needed.
- [Affects R4] **Date edit → earliest affected position:** For simplicity, when `playedAt` changes, replay from the **minimum of the game's old and new position** in the sorted list. In practice, `replayEloFrom(tx, roomName, min(oldGameId, newGameId) by order)`.
- [Affects R5] **History row expand:** `RoomHistory.svelte` is a Svelte 5 component using runes; add local `$state` per row for expand toggle.

## Sources & References

### Origin

- **Origin document:** [docs/brainstorms/2026-04-02-computed-elo-requirements.md](../brainstorms/2026-04-02-computed-elo-requirements.md)  
  Key decisions carried forward: (1) eloMode stored per game, mode changes forward-only; (2) roomMember.elo removed, ELO fully derived; (3) edit/delete via history page, delete-latest removed

### Internal References

- Schema: `src/lib/server/db/schema.ts`
- ELO function (pure): `src/lib/elo.ts`
- Current deleteLatestGame: `src/routes/rooms/[name]/+page.server.ts:139`
- Current logGame transaction: `src/routes/rooms/[name]/games/+page.server.ts:86`
- ELO chart query (already reads snapshots): `src/routes/rooms/[name]/+page.server.ts:67`
- RoomHistory component: `src/lib/components/room/RoomHistory.svelte`
- Existing e2e tests: `e2e/rooms.spec.ts`
- Existing migration: `drizzle/0000_petite_tigra.sql`
