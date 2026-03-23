---
date: 2026-03-23
topic: dashboard-room-activity
---

# Dashboard Room Cards: Last Activity

## Problem Frame

The dashboard lists all rooms a user belongs to, but every card shows only the room name and member count. Rooms with zero recent activity look identical to active rooms. Users with multiple rooms have no quick signal for which to click into.

## Requirements

- R1. Each room card shows the total number of games logged.
- R2. Each room card shows the date of the most recently played game (short format, e.g. "Mar 21").
- R3. If a room has no games yet, the card shows "no games" in place of the game count and date.
- R4. Member count remains visible on the card.

## Success Criteria

- A user with 3 rooms can see at a glance which is most recently active without clicking into any of them.
- A new room with zero games is clearly distinguishable from rooms with game history.

## Scope Boundaries

- No sorting or filtering of rooms by activity — list order unchanged.
- No relative timestamps ("2 days ago") — absolute short date is sufficient and avoids client-side time logic.
- No click-to-filter or activity sparklines.

## Key Decisions

- **Absolute date over relative:** "Mar 21" is simpler (server-side, no JS time computation) and adequate for the use case.
- **Keep member count:** It's currently the only metadata; removing it regresses existing users. Show both.

## Next Steps

→ `/ce:plan` for structured implementation planning
