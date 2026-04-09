---
date: 2026-03-21
topic: game-history-pagination
---

# Game History — Cap + Full History Pages

## Problem Frame

The room page and share page show every game in the HISTORY section. With 30+ games the page becomes unwieldy. Players want a quick summary on the overview page and a separate place to browse the full log.

## Requirements

- R1. Room page HISTORY section shows the 5 most recent games only (already sorted newest-first).
- R2. Room page shows an "ALL GAMES →" link below the 5 cards that navigates to `/rooms/[id]/history`.
- R3. `/rooms/[id]/history` is an auth-required, member-only page showing all games for the room, newest first, using the same game card layout as the room page. No delete button.
- R4. Delete-latest-game button remains on the room page only (first card, `i === 0`). Not on the history page.
- R5. Share page (`/share/[token]`) HISTORY section is also capped to 5 games with an "ALL GAMES →" link navigating to `/share/[token]/history`.
- R6. `/share/[token]/history` is a public page (same auth model as the share page) showing all games for that token's room, newest first, same read-only card layout.

## Success Criteria

- Room page and share page feel concise — history is a summary, not a scroll wall.
- Full game log is one click away and shows everything.
- The history pages render the same game cards with no missing data.

## Scope Boundaries

- No changes to stats sections (leaderboard, ELO chart, corps, maps).
- No pagination on the history pages — show all games on one page.
- No new columns or data on history pages beyond what room/share pages already show.
- The "show more" threshold is fixed at 5 (not configurable).

## Key Decisions

- **Route for member history**: `/rooms/[id]/history` — consistent with room URL namespace, gated by existing member auth.
- **Route for public history**: `/share/[token]/history` — mirrors share page access model.
- **Delete button scope**: Room page only; history page is read-only.

## Next Steps

→ `/ce:plan` for structured implementation planning
