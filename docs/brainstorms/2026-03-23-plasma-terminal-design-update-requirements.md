---
date: 2026-03-23
topic: plasma-terminal-design-update
---

# Plasma Terminal Design Update

## Problem Frame

DESIGN.md has been updated from "Martian Industrialism" (neutral gray surfaces, green success) to "The Plasma Terminal" / "Supercritical Reactor" (warm brown surfaces, yellow for success/ready states, adjusted primary palette). The current `layout.css` and component styles still implement the old system. This update brings the live UI into alignment with the new spec.

## Requirements

- R1. **Surface palette rebasing.** All CSS surface variables updated to warm brown-black tones: `--color-bg` → #140d09, `--color-surface-lowest` → #000000, `--color-surface-low` → #1a120e, `--color-surface-high` → #271d19, `--color-surface-highest` → #2e231f. The intermediate `--color-surface-med` and `--color-surface-variant` values are derived to fit the progression.

- R2. **Primary color update.** `--color-primary` → #ff9062, `--color-primary-container` → #ff793e. Update derived tokens: `--color-primary-glow` and `--color-outline-variant` to use new primary values.

- R3. **Secondary and alert tokens added.** New CSS variables: `--color-secondary: #ffd709` (yellow, for success/ready states), `--color-secondary-container: #705d00`, `--color-tertiary-container: #f5282b` (high-alert/danger).

- R4. **Text color update.** `--color-text` → #feede7 (`on-surface`, warmer amber tint). `--color-text-on-primary` → #000000 (`on-primary-fixed`). `--color-text-muted` adjusted to harmonize with warm brown surfaces.

- R5. **Success and positive ELO → yellow.** `--color-success` and `--color-pos-elo` both updated to `var(--color-secondary)` (#ffd709). `--color-neg-elo` stays red (can alias to `--color-tertiary-container` #f5282b).

- R6. **Primary button style.** Background: flat `var(--color-primary-container)` (#ff793e), text: `var(--color-text-on-primary)` (#000000), hover: opacity flicker 100% → 90% (replaces current brightness filter). Border-radius stays at 0.125rem.

- R7. **Secondary button style.** Background: `var(--color-surface-bright)`, border: 2px solid `var(--color-secondary)` (#ffd709), text color stays `var(--color-primary)`. Remove current left-only border; apply full 2px border.

- R8. **`--color-surface-bright` token added.** A new surface token sitting above `--color-surface-highest` in the warm brown hierarchy, for raised controls and secondary button backgrounds. Exact hex deferred to planning (derive from the warm brown progression).

## Success Criteria

- No neutral gray values remain in CSS surface variables; all surfaces carry the warm brown tint
- Primary color renders as #ff9062 throughout; old #FFB77D is removed
- Positive ELO deltas render yellow; success messages render yellow; no green remains in the UI
- Primary button hover is an opacity flicker (not brightness); secondary button has a yellow 2px border
- Visual check against DESIGN.md passes on: dashboard, rooms/[id], games log, login, register, share/[token], history, corps pages

## Scope Boundaries

- Token changes in `layout.css` only — no new routes, features, or layout changes
- Component-level `<style>` blocks are NOT changed unless they hard-code old hex values (the token layer handles the rest)
- Scanline overlay, typography (Space Grotesk), and button border-radius are already correct — do not regress them
- Progress Gauge / "Plasma Tracker" component (series of 2px vertical lines) is out of scope — no gauge component currently exists
- Resource Chips are out of scope — no chip component currently exists
- No motion/animation changes beyond the hover flicker rule for primary buttons

## Key Decisions

- **Positive ELO → yellow**: Unifies the "success" signal. Yellow + red − is visually distinct and aligns with the secondary/tertiary palette.
- **Primary button: flat not gradient**: Buttons spec (Section 5 of DESIGN.md) takes precedence over the general "signature textures" rule (Section 2). Section 5 specifies `primary-fixed` flat background.
- **Full CSS variable rebase, not selective**: All surface tokens change together to preserve the hierarchical spacing between tiers.

## Outstanding Questions

### Deferred to Planning

- [Affects R8][Technical] Derive exact hex for `--color-surface-bright` from the warm brown progression (#2e231f → ?). Likely #3a2d28 or similar.
- [Affects R4][Technical] Exact `--color-text-muted` value to harmonize with warm brown bg — may need minor adjustment from current #9A8878.
- [Affects R1][Technical] Confirm `--color-surface-med` intermediate value fits visually between `--color-surface-low` (#1a120e) and `--color-surface-high` (#271d19).

## Next Steps

→ `/ce:plan` for structured implementation planning
