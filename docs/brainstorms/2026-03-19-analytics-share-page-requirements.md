---
date: 2026-03-19
topic: analytics-share-page
---

# Analytics: Map Stats + Expandable Player Stats

## Problem Frame

The share and room pages already show leaderboard, ELO history, corp stats, and game history. Two meaningful analytics gaps remain: map data is logged but never surfaced, and per-player performance (win rate, corp affinity) is nowhere visible. Both can be computed from existing data with no schema changes.

## Requirements

- R1. Leaderboard rows on both share and room pages are tappable; each row independently toggles an inline detail panel open/closed.
- R2. Expanded detail panel shows four stats: **Win Rate** (wins / games played as %), **Games Played** (total in room), **Favorite Corp** (most-played), **Best Corp** (corp with highest win rate, minimum 2 plays — omitted if none qualify).
- R3. Expansion is client-side only; no additional server request.
- R4. A **MAPS** section appears on both pages when at least one game has a map value logged.
- R5. Maps table columns: MAP, PLAYED (count), TOP PLAYER (most wins on that map), TOP CORP (corp with most wins on that map).
- R6. Maps table rows sorted by PLAYED descending.
- R7. `computePlayerStats(members, games)` added to `src/lib/` — returns per-member win rate, games played, favorite corp, best corp.
- R8. `computeMapStats(games)` added to `src/lib/` — returns per-map played count, top player, top corp.
- R9. Both stats computed server-side in share and room page loaders; passed as page data.

## Success Criteria

- A player tapping their own row on the share link sees their win rate and corp affinity without scrolling elsewhere.
- Groups using maps see which map gets played most and who dominates each one.
- No new DB queries needed beyond what the pages already load.

## Scope Boundaries

- No per-player profile route.
- No map filtering or drill-down.
- Map stats section hidden entirely if zero games have a map logged (consistent with corp stats behavior).
- Best Corp omitted per-player if they have fewer than 2 plays with any single corp.

## Key Decisions

- **Expandable rows over separate section**: keeps leaderboard compact; per-player detail is opt-in.
- **Multiple rows can be open simultaneously**: simpler state, no forced collapse.
- **Both pages**: corp stats already mirror across share + room; map and player stats follow the same pattern.
- **Min 2 plays for Best Corp**: matches existing `computeCorpStats` threshold.

## Dependencies / Assumptions

- `game.map` is already nullable — map section conditional on actual data.
- ELO snapshots already loaded on both pages (needed for chart, not for these features).
- Top player / top corp on maps determined by win count; ties broken by first alphabetically.

## Outstanding Questions

### Deferred to Planning

- [Affects R1][Technical] Expandable row interaction — Svelte 5 rune (`$state`) for a `Set<memberId>` of open rows, or a simple boolean per member derived state?
- [Affects R5][Technical] TOP PLAYER and TOP CORP on maps require joining games → scores → members; confirm all data is available in the existing page load without extra queries.
- [Affects R7,R8][Technical] Where in `src/lib/` — new files (`playerStats.ts`, `mapStats.ts`) or extend `corpStats.ts`?

## Next Steps

→ `/ce:plan`
