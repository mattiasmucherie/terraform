---
date: 2026-03-22
topic: corp-stats-truncation
---

# Corporation Stats — Cap + Full Corps Pages

## Problem Frame

The CORPORATIONS table on the room and share pages shows every corp played. With 16+ corps it dominates the page. Players only need a quick top-3 snapshot in context; the full ranking belongs on a dedicated page.

## Requirements

- R1. Room page CORPORATIONS section shows only the top 3 corps (already sorted by adjustedWinRate desc).
- R2. Room page shows a "ALL CORPS →" link below the truncated table when there are more than 3 corps, navigating to `/rooms/[id]/corps`.
- R3. `/rooms/[id]/corps` is auth-required, member-only, shows the full corps table sorted by adjustedWinRate, same columns as the room page.
- R4. Share page CORPORATIONS section is also capped to 3 corps with an "ALL CORPS →" link navigating to `/share/[token]/corps`.
- R5. `/share/[token]/corps` is public (same access model as share page), shows the full corps table, same columns.

## Success Criteria

- Room and share pages feel compact — corps section is a highlight, not a wall.
- Full ranking is one click away.

## Scope Boundaries

- Maps table is not affected.
- No new columns on the full corps pages — same as current table (corp, played, win%, avg vp, avg elo).
- Cap is fixed at 3 — not configurable.

## Key Decisions

- **Top 3 definition**: First 3 rows of the existing adjustedWinRate-sorted output.
- **Routes**: `/rooms/[id]/corps` (member-gated) and `/share/[token]/corps` (public) — mirrors the history page pattern.

## Next Steps

→ `/ce:plan` for structured implementation planning
