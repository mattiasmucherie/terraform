---
date: 2026-03-19
topic: corp-win-rate-analytics
---

# Corporation Win-Rate Analytics

## Problem Frame

Every game logs the corporation each player used, but the app never surfaces what that data means. Players have no way to answer "which corp wins most in our group?" The data is already there — it just isn't aggregated or shown.

## Requirements

- R1. Both the room page and share page show a CORPORATIONS section with a table of corp stats.
- R2. Each row shows: corp name, times played, win rate (%), avg VP score, avg ELO delta.
- R3. Only corps played 2+ times appear. The section is hidden entirely if no corp qualifies.
- R4. Rows are sorted by win rate descending, with games played as the tiebreaker.
- R5. A win is defined as having the highest points in that game. Ties count as a win for all tied players.
- R6. Games where the player did not select a corp (null) are excluded from all calculations.
- R7. Stats are computed from already-loaded `allScores` data — no additional DB queries.

## Success Criteria

- Players can identify their group's strongest and weakest corps at a glance.
- Share page viewers see the same corp table as room members.
- The section does not appear for rooms with insufficient corp data.

## Scope Boundaries

- Room-level aggregation only — no per-player corp breakdown.
- No win-streak or trend indicators.
- No filtering/sorting controls in the UI.

## Key Decisions

- **Both pages**: corp analytics belong on both room and share page since `allScores` is already loaded on both.
- **2+ plays threshold**: one-off plays produce 0% or 100% win rates that mislead; 2 plays is a minimal but meaningful floor.
- **Win definition**: highest points in the game (ties count for all tied players).

## Next Steps

→ `/ce:plan` for structured implementation planning
