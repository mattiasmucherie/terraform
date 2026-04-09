---
date: 2026-03-31
topic: game-log-form-redesign
---

# Game Log Form Redesign

## Problem Frame

The game logging form has layout shift when players are checked/unchecked (corp+VP inputs appear/disappear, pushing content around). Validation errors destroy form state via `error()` instead of `fail()`. All players default to selected even when only a subset played last time.

## Requirements

- R1. **Stable row layout** — every player row always shows checkbox, name, corp picker, and VP input. Checking/unchecking toggles game inclusion but never changes row height or visibility of inputs.
- R2. **Dimmed deselected players** — unchecked players render at ~30% opacity with visually disabled inputs. Same size, same position. Zero layout shift.
- R3. **Smart defaults from last game** — pre-select only the players who participated in the most recent game. If no games exist, fall back to all selected.
- R4. **Inline validation with fail()** — convert `logGame` action from `error(400)` to `fail(400, {...})`. Show error messages inline. Preserve all form state on validation failure.

## Success Criteria

- Zero layout shift when toggling player checkboxes
- Form state preserved after validation errors
- Returning users see last game's players pre-selected

## Scope Boundaries

- No corp picker redesign (separate effort)
- No "log another" / batch mode
- No post-game results screen
- No sticky submit bar

## Key Decisions

- **Always-visible inputs**: corp+VP shown for every player regardless of selection state. Simpler layout, zero shift.
- **Dim not hide**: deselected players stay in place at 30% opacity. No reordering, no collapsing.
- **Last-game defaults**: query most recent game's participants in the load function. Simple and covers the most common case.

## Outstanding Questions

### Resolve Before Planning

(none)

### Deferred to Planning

- [Affects R3][Technical] Query strategy for fetching last game's participant IDs in the games load function
- [Affects R1][Technical] How to handle ELO preview layout stability (fixed-width container already exists at 2.75rem)

## Next Steps

→ `/ce:plan` for structured implementation planning
