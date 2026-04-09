---
date: 2026-03-18
topic: elo-history-snapshots
---

# ELO History Snapshots

## Problem Frame

`roomMember.elo` is a single mutable integer overwritten on every game. There is no record of how a player's rating changed over time. `deleteLatestGame` reverses ELO via raw `elo - eloDelta` subtraction — fragile if the formula ever changes and silently wrong if the transaction fails (it is currently not awaited).

Players want to know: _am I improving?_ The data to answer this is being generated on every game log and immediately discarded.

## Requirements

- R1. An `elo_snapshot` record is written for each player inside the `logGame` transaction, capturing their ELO before and after the game.
- R2. `deleteLatestGame` restores each affected player's ELO using the snapshot's `eloBefore` value, replacing the current `elo - eloDelta` subtraction.
- R3. The `logGame` transaction is awaited (fix existing silent-failure bug).
- R4. A multi-line ELO chart is shown on the private room page (`/rooms/[id]`), displaying all members' ELO trajectories over time. X-axis: games in chronological order. Y-axis: ELO value. One line per member.
- R5. The same chart is shown on the public share page (`/share/[token]`).
- R6. Only members with at least one snapshot are shown on the chart (i.e., members who played at least one game after deploy).
- R7. When fewer than 2 data points exist for a room, the chart section is hidden rather than showing an empty or single-point chart.

## Scope Boundaries

- No backfill of pre-existing game history. Chart data starts from the first game logged after deploy.
- `roomMember.elo` remains a live mutable column. Snapshots are an audit log, not the source of truth for current ELO.
- No per-player profile page or drill-down. The chart is room-level only.
- No interactive tooltip requirement — but a charting library may be used, so tooltips are acceptable if the library provides them cheaply.

## Key Decisions

- **Keep `roomMember.elo` mutable:** Deriving current ELO from snapshot replay would require reading all game history on every page load. Not worth the complexity at this scale.
- **Use `eloBefore` for delete reversal:** More robust than `elo - eloDelta` — correct even if the formula changes in the future, and does not depend on the stored delta being accurate.
- **Allow a charting library:** Hand-rolled SVG is feasible but limits interactivity. The project otherwise avoids packages; this is a deliberate exception for this feature.
- **No backfill:** Reconstructing history from `eloDelta` values is approximate and requires a migration script. Starting clean is simpler and honest.

## Dependencies / Assumptions

- The `elo_snapshot` table requires a DB migration before `logGame` can write to it.
- The share page load (`/share/[token]/+page.server.ts`) will need to be updated to also fetch snapshot data.

## Outstanding Questions

### Deferred to Planning

- [Affects R4, R5][Technical] Which charting library to use (Chart.js, uPlot, Recharts, etc.) — evaluate bundle size and SvelteKit compatibility.
- [Affects R1][Technical] Primary key for `elo_snapshot`: composite `(memberId, gameId)` is natural; confirm no edge case where a member appears in a game more than once.
- [Affects R4, R5][Technical] How to load snapshot data efficiently — a single query joining snapshots → games → ordered by playedAt, grouped by memberId.

## Next Steps

→ `/ce:plan` for structured implementation planning
