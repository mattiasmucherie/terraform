---
title: 'feat: ELO Scoring Mode per Room (VP vs. Position)'
type: feat
status: completed
date: 2026-03-23
origin: docs/brainstorms/2026-03-23-elo-scoring-mode-requirements.md
---

# feat: ELO Scoring Mode per Room (VP vs. Position)

## Overview

Add a per-room ELO scoring mode setting: `vp` (current VP-margin behavior) or `position` (ordinal rank, ignores margin). Room owner toggles the setting in room settings. Mode is read at game-log time and applied to the `elo()` calculation. Past ELO history is unaffected when the mode changes.

## Problem Statement / Motivation

ELO currently rewards large VP margins. Groups that prefer to treat 1st/2nd/3rd as the only thing that matters have no option to change this. (see origin: docs/brainstorms/2026-03-23-elo-scoring-mode-requirements.md)

## Proposed Solution

1. Add `eloMode` column to the `room` table (default `'vp'`).
2. Extend `elo.ts` with a `mode` parameter; implement linear rank scoring for `'position'` mode.
3. Thread the mode through: `logGame` action reads `room.eloMode` and passes it to `elo()`.
4. Fix client-side ELO preview to match the room's mode (room object is already in `PageData`).
5. Owner toggle in room settings UI; mode badge visible to all members.

## Technical Considerations

### `elo.ts` signature change

```typescript
// src/lib/elo.ts
export const elo = (
  players: number[],
  VP: number[],
  mode: "vp" | "position" = "vp"
) => { ... }
```

**Position scoring** (R3): rank players by VP descending (index 0 = 1st). Assign points `N-1, N-2, ..., 0`. Normalise by sum `N*(N-1)/2`. Edge case: `sumRankPoints === 0` only when N=1 (not a valid ELO game); guard with same `1/N` fallback as VP mode.

**VP scoring**: unchanged from today.

Both paths produce a `scores[]` array that feeds the existing expected-value / K-factor formula unchanged.

### `logGame` action — room fetch

The action currently does not query the room row. A single `db.select().from(room).where(eq(room.id, roomId))` must be added before the `elo()` call. (The `load` function already fetches the room; this is a separate context.)

### Client-side preview

`data.room` is already returned by the `games/+page.server.ts` load function. Once `eloMode` is on the schema it's automatically available as `data.room.eloMode`. The derived `eloPreviews` block in `+page.svelte` needs a branch: if `eloMode === 'position'`, compute rank-scores client-side before calling `elo(currentElos, rankScores)`.

### Schema change

```typescript
// src/lib/server/db/schema.ts — room table
eloMode: text("elo_mode").notNull().default("vp"),
```

Apply with `npm run db:push` (project uses Drizzle push, no migration files).

### `updateEloMode` action — validation

Reject any value other than `'vp'` or `'position'` with `fail(400, ...)`. Consistent with how `invite` and `addGuest` validate input.

## Acceptance Criteria

- [ ] R1: `room` table has `eloMode` field (`vp` | `position`), default `vp`.
- [ ] R2: Existing rooms default to `vp` after schema push.
- [ ] R3: A room in `position` mode produces identical ELO deltas for two games with the same finish order but different VP margins.
- [ ] R4: Room owner can toggle ELO mode via room settings form; non-owner members cannot.
- [ ] R5: Changing mode does not alter any stored `eloDelta` or ELO snapshot values.
- [ ] ELO preview on log-game form reflects position-based scoring when room is in `position` mode.
- [ ] ELO mode badge is visible to all room members.
- [ ] `updateEloMode` action rejects unknown mode values with 400.
- [ ] `elo.test.ts` covers position mode (success criterion from requirements doc).

## Files Changed

| File                                                | Change                                                                   |
| --------------------------------------------------- | ------------------------------------------------------------------------ |
| `src/lib/server/db/schema.ts`                       | Add `eloMode` to `room` table                                            |
| `src/lib/elo.ts`                                    | Add `mode` param; implement position scoring branch                      |
| `src/lib/elo.test.ts`                               | Add position mode test cases                                             |
| `src/routes/(app)/rooms/[id]/games/+page.server.ts` | Fetch room in `logGame` (line ~50), pass `eloMode` to `elo()` (line ~77) |
| `src/routes/(app)/rooms/[id]/games/+page.svelte`    | Update `eloPreviews` derived (line 20-29) for position mode              |
| `src/routes/(app)/rooms/[id]/+page.server.ts`       | Add `updateEloMode` action; ensure `eloMode` is in load return           |
| `src/routes/(app)/rooms/[id]/+page.svelte`          | Owner toggle + mode badge for all members                                |

## Key Decisions

- **`elo.ts` takes a `mode` param** — keeps scoring logic in one place; caller doesn't need to pre-compute scores. Backward compatible via default `'vp'`.
- **Preview is fixed** — `data.room` is already in `PageData`, cost is minimal; an inaccurate preview in position mode would silently confuse users.
- **Mode badge for all members** — members should understand why ELO deltas don't match VP margins.
- **No retroactive recalc** — (see origin: docs/brainstorms/2026-03-23-elo-scoring-mode-requirements.md)
- **Tie-breaking out of scope** — VP ties in position mode produce undefined rank; deferred.

## Dependencies & Risks

- `npm run db:push` required after schema change — run locally, and ensure any deployed DB is also migrated.
- No test runner is configured for CI, but `elo.test.ts` exists and covers the function; new position cases should be added there.

## Sources & References

### Origin

- **Origin document:** [docs/brainstorms/2026-03-23-elo-scoring-mode-requirements.md](../brainstorms/2026-03-23-elo-scoring-mode-requirements.md)
  Key decisions carried forward: per-room scope, no retroactive recalc, linear rank distribution.

### Internal References

- ELO function: `src/lib/elo.ts:1`
- ELO tests: `src/lib/elo.test.ts:1`
- Schema: `src/lib/server/db/schema.ts:16`
- ELO call site: `src/routes/(app)/rooms/[id]/games/+page.server.ts:77`
- Client preview: `src/routes/(app)/rooms/[id]/games/+page.svelte:20`
- Room owner actions: `src/routes/(app)/rooms/[id]/+page.server.ts:116`
- Owner UI block: `src/routes/(app)/rooms/[id]/+page.svelte:238`
