---
date: 2026-03-21
topic: bayesian-corp-winrate
---

# Bayesian-Adjusted Corporation Win Rate

## Problem Frame

The corp stats table sorts by raw win rate. A corporation played once that won shows 100% and tops the list — making the ranking misleading for rooms with few plays per corp. The existing `MIN_PLAYS = 2` filter is a band-aid. A Bayesian average (shrink win rates toward the global mean, weighted by play count) fixes the ranking without hiding data.

## Requirements

- R1. `computeCorpStats` computes a Bayesian-adjusted win rate for each corp using the formula:
  - `M` = mean raw win rate across all corps passing the MIN_PLAYS filter
  - `C` = mean play count across those same corps
  - `adjustedWinRate = (C × M + plays × rawWinRate) / (C + plays)`
- R2. The corp stats table (room page + share page) displays `adjustedWinRate` in the win rate column.
- R3. Corps are sorted by `adjustedWinRate` descending. The secondary play-count tiebreaker is dropped (Bayesian value already encodes it).
- R4. `MIN_PLAYS = 2` filter remains unchanged.

## Success Criteria

- A corp with 1 win in 2 plays (50% raw) no longer outranks a corp with 8 wins in 12 plays (67% raw) simply due to sample size.
- Corps with many plays are barely affected by the adjustment (their adjusted rate stays close to their raw rate).
- Stats output in the room page and share page reflect the adjusted ordering.

## Scope Boundaries

- `computeCorpStats` and the two display surfaces only (`+page.svelte` for room and share routes).
- No changes to `playerStats`, `mapStats`, or the schema.
- `winRate` (raw) can remain in `CorpStat` as an internal field if useful; `adjustedWinRate` is the new display value.

## Key Decisions

- **Replace displayed value**: Show `adjustedWinRate`, not raw `winRate`. (see origin: user decision)
- **Keep MIN_PLAYS = 2**: No change to the inclusion threshold.

## Outstanding Questions

### Deferred to Planning

- [Affects R2][Technical] Label: keep "Win Rate" or change to "Adj. Win Rate"? Planner should decide based on whether the adjustment is likely to surprise players.
- [Affects R1][Technical] Precision: round `adjustedWinRate` to integer % or show one decimal?

## Next Steps

→ `/ce:plan` for structured implementation planning
