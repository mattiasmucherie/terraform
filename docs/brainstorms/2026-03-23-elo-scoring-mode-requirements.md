---
date: 2026-03-23
topic: elo-scoring-mode
---

# ELO Scoring Mode: VP vs. Position

## Problem Frame

ELO currently weighs outcomes by VP margin — bigger point gaps produce bigger ELO swings. Some groups prefer ordinal-only ranking (1st/2nd/3rd) where the margin is irrelevant. Each room should be able to pick their preferred model.

## Requirements

- R1. Each room has an ELO scoring mode: `vp` (current behavior) or `position` (rank-based).
- R2. Default mode for new rooms is `vp`.
- R3. In `position` mode, players are ranked by VP descending; scores are assigned linearly (1st = N-1, 2nd = N-2, ..., last = 0) then normalized so they sum to 1 — matching the contract of the current `scores` array in `elo.ts`.
- R4. Room admins can toggle the mode in room settings.
- R5. Changing the mode does **not** recalculate past games; ELO history continues from the current values using the new mode going forward.

## Success Criteria

- A room set to `position` mode produces identical ELO deltas for two games where players finish in the same order but with different VP margins.
- A room set to `vp` mode continues to behave exactly as today.

## Scope Boundaries

- Tie-breaking (equal VP = shared rank) is out of scope.
- No retroactive ELO recalculation when mode changes.
- No per-game mode override; mode is room-level only.

## Key Decisions

- **Per room, not global:** Different groups have different preferences; forcing one mode system-wide would not serve all rooms.
- **No retroactive recalc:** Avoids complexity and unexpected ELO jumps when the setting changes.
- **Linear rank distribution:** Simplest natural analog to VP scoring — preserves the normalized-score contract in `elo.ts` with minimal change.

## Outstanding Questions

### Deferred to Planning

- [Affects R1][Technical] Where is the room model defined and what migration is needed to add the `eloMode` field?
- [Affects R3][Technical] Should `elo.ts` accept a `mode` param, or should the caller pre-compute the `scores` array before calling `elo`?

## Next Steps

→ `/ce:plan` for structured implementation planning
