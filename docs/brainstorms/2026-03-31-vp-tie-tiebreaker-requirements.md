---
date: 2026-03-31
topic: vp-tie-tiebreaker
---

# VP Tie Tiebreaker (MegaCredits)

## Problem Frame

When two players have the same VP, the game uses remaining MegaCredits (MC) as tiebreaker. This matters for position-mode ELO (rank-based) and for correct ranking in game history display. Currently ties are ignored — tied players get arbitrary ordering.

## Requirements

- R1. **Optional MC input** — add an MC field per player on the game log form. Never required. Displayed alongside VP input.
- R2. **Tiebreak logic** — when two+ players share the same VP, use MC to break the tie (higher MC = higher rank). If MC is missing for tied players, they share the rank.
- R3. **Position-mode ELO** — the `elo()` function's position mode must use tiebroken ranks, not arbitrary VP-order when VPs are equal.
- R4. **History display** — game history cards show players sorted by VP then MC. Tied players (same VP, no MC data) shown at same rank.
- R5. **Store MC** — persist MC per player per game so tiebreak info is available for history display.

## Success Criteria

- Two players with same VP but different MC are ranked correctly
- Two players with same VP and no MC are shown as tied
- Position-mode ELO correctly handles ties (shared rank = split points)
- VP-mode ELO unaffected
- MC field doesn't add friction when there are no ties

## Scope Boundaries

- MC is never required
- No retroactive MC entry for past games
- No other tiebreakers beyond MC

## Key Decisions

- **Optional over mandatory**: MC adds friction. Only worth entering when ties exist.
- **Shared rank for missing MC**: if we can't determine the tiebreak, treat it as a genuine tie rather than guessing.

## Outstanding Questions

### Resolve Before Planning

(none)

### Deferred to Planning

- [Affects R5][Technical] Where to store MC — new column on gameScore or separate field
- [Affects R3][Technical] How to handle shared ranks in the elo() position-mode calculation

## Next Steps

→ `/ce:plan` for structured implementation planning
