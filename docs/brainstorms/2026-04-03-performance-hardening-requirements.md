---
date: 2026-04-03
topic: performance-hardening
origin: docs/ideation/2026-04-03-open-ideation.md
---

# Performance Hardening

## Problem Frame

Two silent degradation paths exist that will become perceptible as rooms accumulate history (≥100 games):

1. **ELO replay write storm:** `replayEloFrom` issues two individual UPDATE statements per player per game inside a synchronous transaction loop. At 100 games × 6 players = 1,200 serial UPDATEs. Editing an early game in a long history stalls the server thread for the duration. The batch-read side is already correct; only the write side needs fixing.

2. **Redundant eloSnapshot reads on room page:** The room page issues two separate full-table scans of `eloSnapshot` per load — `deriveCurrentElos` and `rawSnapshots` — covering the same rows with different projections. Additionally, `formBadges` receives the full gamesWithScores array when it only needs the most recent games.

## Requirements

- R1. `replayEloFrom` must not issue more than one SQL statement per table per game when updating ELO snapshots and score deltas after an edit or delete. Total write statements must be O(games) not O(games × players).
- R2. The room page load must not query `eloSnapshot` twice. The current ELO values and the chart history data must be derived from a single database read of that table.
- R3. `computeFormBadges` must receive only the minimum number of recent games it needs (the last N, where N is whatever the badge computation requires), not the full all-time list.
- R4. All changes must be invisible to the user — no behavior, UI, or data change. ELO correctness must be preserved exactly.

## Success Criteria

- Editing or deleting a game in a room with 100+ games produces no perceptible stall (subjective: under 300ms server time).
- Room page load time does not increase as game count grows beyond 100.
- All existing e2e tests continue to pass after the changes.

## Scope Boundaries

- ELO chart always shows full all-time history — no pagination or capping of chart data.
- No changes to the ELO formula, scoring logic, or replay correctness behavior.
- No changes to any UI component or any user-visible output.
- No new database columns or migrations.

## Key Decisions

- **Full chart history:** User elected to always show all-time ELO chart data rather than capping at N games. Acceptable at friend-group scale.
- **Fix write side only for replayEloFrom:** Read side (batch inArray fetch) is already efficient. Only the UPDATE loop needs batching.

## Dependencies / Assumptions

- `better-sqlite3` is used synchronously; batch UPDATEs use prepared statements or multi-row SQL within the existing transaction pattern.
- `deriveCurrentElos` and chart `rawSnapshots` cover the same underlying rows — they can be merged into one query that returns both projections.

## Outstanding Questions

### Deferred to Planning

- [Affects R1][Technical] What is the most idiomatic way to batch UPDATE in Drizzle ORM with better-sqlite3? Options: loop with prepared statement, raw SQL CASE WHEN, or INSERT OR REPLACE.
- [Affects R1][Needs research] Does Drizzle support multi-row UPDATE with different values per row, or is raw SQL required?
- [Affects R3][Technical] How many games does `computeFormBadges` actually need? Read the implementation to confirm the minimum N.

## Next Steps

→ `/ce:plan` for structured implementation planning
