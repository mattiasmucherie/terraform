---
date: 2026-03-19
topic: elo-preview
---

# ELO Preview in Log Form

## Problem Frame

Players submit the log form without knowing how VP scores translate to ELO changes. The `elo()` function is a pure client-importable function already used by the server — exposing it in real-time during entry makes the stakes visible while scores are being entered.

## Requirements

- R1. The games page loader must return `elo` alongside each member (requires adding `elo: roomMember.elo` to the select query).
- R2. VP inputs are bound to reactive state (`$state<Record<string, number>>`), initialized to `0` per member.
- R3. When ≥2 players are active (checked), a projected delta is computed client-side using `elo()` from `$lib/elo` — no server round-trip.
- R4. Delta is displayed inline, immediately after the points input, within the existing `member-inputs` row.
- R5. Positive delta shown as `+N` in orange (`var(--tm-orange)`); negative as `-N` in dim red; zero as muted `0`. Orbitron font. Updates live as VP values or player selection changes.
- R6. Delta is hidden for inactive (unchecked) players — consistent with `member-inputs` already being hidden for them.
- R7. Delta values are rounded with `Math.round()`, matching server behavior exactly.

## Success Criteria

- Entering VP scores shows `+12 / -8` style deltas live on the same row as the points input.
- Deltas match what the server will actually compute — no discrepancy after submit.
- Checking/unchecking a player immediately removes or re-adds them from the preview computation.

## Scope Boundaries

- Log form only — no preview on the room or share page.
- No summary/ranking block; inline only.
- No change to how the form submits or how the server processes it.

## Key Decisions

- **Inline placement**: keeps delta in context of the input that drives it; no layout disruption.
- **Show at ≥2 active players**: the `elo()` function requires ≥2 players; no point showing a delta for a solo entry.
- **Zero shown as muted `0`**: avoids hiding a valid result (genuinely 0 delta is possible) while making it visually distinct from positive/negative.

## Dependencies / Assumptions

- `elo()` is a pure function with no side effects — safe to call on every keystroke via `$derived`.
- Server uses `Math.round(newElos[i]) - m.elo` for the stored `eloDelta`; client preview must match.
- `selected` state already tracks active membership; points state should follow the same initialization pattern.

## Outstanding Questions

### Deferred to Planning

- [Affects R2][Technical] Points state initialization: `$effect` mirroring the `selected` pattern, or initialize inline with `?? 0` in the derived? Confirm the cleanest pattern for Svelte 5.
- [Affects R4][Technical] Width of the delta display element — should it be fixed-width to prevent layout shift as values change (e.g. going from `+8` to `+12`)?

## Next Steps

→ `/ce:plan`
