---
date: 2026-03-18
topic: game-date-override
---

# Game Date Override on Log Form

## Problem Frame

Groups often batch-log multiple games after a session ends. All retrospective entries receive the current timestamp as `playedAt`, breaking chronological history on the room page and the share page timeline.

## Requirements

- R1. The log-game form includes a date input defaulting to today's date (YYYY-MM-DD).
- R2. The server reads the submitted date and writes it to `game.playedAt` as a timestamp (ms) instead of relying on the DB default.
- R3. If the field is absent or unparseable, the server falls back to the current timestamp.

## Success Criteria

- Retrospective games appear in correct chronological order in game history and ELO chart.
- Submitting without changing the date behaves identically to the current flow.

## Scope Boundaries

- No future-date cap.
- No time-of-day input — date only.
- No schema change needed (`game.playedAt` already exists).

## Next Steps

→ `/ce:plan` or proceed directly to work (lightweight, no ambiguity)
