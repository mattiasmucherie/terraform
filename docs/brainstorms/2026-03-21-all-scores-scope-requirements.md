---
date: 2026-03-21
topic: all-scores-scope
---

# Fix allScores Query Scope

## Problem Frame

`allScores` in `src/routes/(app)/rooms/[id]/+page.server.ts` (line 45) fetches every `game_score` row in the database with no WHERE clause. All scores are in memory; a client-side `filteredScores` filter on line 68 saves the stats computations, but the DB fetch is unbounded and grows with every game logged across all rooms.

## Requirements

- R1. The `allScores` query must filter to only rows whose `gameId` belongs to the current room's games.
- R2. The now-redundant `filteredScores` variable (line 68) must be removed; call sites replace it with `allScores`.

## Success Criteria

- Room page load executes a single scoped query for game_scores (no full-table scan).
- Corp, player, and map stats produce identical output to today.
- No intermediate in-memory filter between the DB result and stat computation.

## Scope Boundaries

- Single file only: `src/routes/(app)/rooms/[id]/+page.server.ts`.
- No changes to stat computation functions (`computeCorpStats`, `computePlayerStats`, `computeMapStats`).

## Next Steps

→ `/ce:plan` for structured implementation planning
