---
date: 2026-03-20
topic: martian-industrialism-redesign
---

# Martian Industrialism Redesign

## Problem Frame

The current UI is functional but generic — it uses a basic dark theme with orange accents that reads as "template." DESIGN.md defines a distinct "Frontier Artifact" aesthetic: tactile, heavy, industrial, evoking a Martian habitat terminal. The redesign applies this system across all routes to give the app a signature visual identity that matches the domain.

## Requirements

- R1. **Color system.** Replace current palette with: background `#131313`, primary `#FFB77D`/`#FF8C00` (gradient), and a surface hierarchy of tonal tiers (foundation → low → medium → high → highest). All color values must be defined as CSS custom properties.
- R2. **Typography.** Replace Orbitron with Space Grotesk (Google Fonts) globally — all headings, labels, body, and brand mark. Display and headline weights are bold, uppercase-heavy, with `0.05em` tracking. Body is clean and functional.
- R3. **No-Line Rule.** Remove all `1px solid` borders used for sectioning. Separation is achieved exclusively through background tone shifts between surface tiers.
- R4. **Ghost Border Fallback.** Where edge definition is required for accessibility or clarity, use `outline_variant` color at 15% opacity — not a solid line.
- R5. **Tonal elevation.** Remove neutral gray drop shadows. Depth is conveyed by nesting higher surface tiers on lower ones. Glows use `primary` at ~10% opacity with 24px blur for floating elements only.
- R6. **Glass & Gradient rule.** Primary CTAs use a vertical gradient from `primary` to `primary_container`. Floating HUD elements apply `backdrop-blur` (12–20px) on semi-transparent surface colors.
- R7. **Buttons.** Three variants: Primary (gradient fill, 0.75rem radius, inner top-light bevel, glow on hover), Secondary (surface_container_highest bg + primary text), Tertiary (transparent, ghost border on hover only).
- R8. **Input fields.** Recessed style: `surface_container_lowest` background. Labels above the field (never inside). Cursor is a solid `primary` block.
- R9. **Cards & Lists.** No divider lines between list items. Separation via `spacing-2` gaps and alternating `surface_container_low` / `surface_container_medium` backgrounds ("slotted" appearance).
- R10. **LED indicators.** Bespoke 8px circle component: `surface_variant` when off, `primary` + 4px outer glow when on. Used to indicate active state on room cards, player items, or status.
- R11. **Scanline texture.** A 0.05 opacity scanline overlay applied to the entire viewport on all pages (CRT aesthetic grounding).
- R12. **Scope: all routes.** Redesign applies to every page: dashboard, rooms/[id], games log, login, register, share/[token]. No page is excluded.

## Success Criteria

- No `1px solid` borders used for sectioning anywhere in the app
- No neutral gray `box-shadow` values remain
- Space Grotesk renders correctly on all pages; Orbitron is fully removed
- Surface tier CSS variables are defined and consistently applied (no raw hex values in component files)
- All button instances use one of the three defined variants
- Scanline overlay visible on all pages
- App passes a visual check against DESIGN.md rules on each route

## Scope Boundaries

- No new features or routes — this is a visual-only redesign
- No changes to server logic, data fetching, or Drizzle schema
- Animation and motion design are out of scope (static states only)
- Responsive/mobile behavior: preserve current breakpoints; don't regress them

## Key Decisions

- **Full Space Grotesk replacement:** Orbitron removed entirely, including the TERRAFORM brand mark
- **All pages at once:** Single pass covering all routes rather than phased rollout
- **CSS custom properties as the token layer:** Surface tiers and palette defined as variables in `layout.css` or a dedicated `tokens.css`, not hardcoded per-component

## Deferred to Planning

- [Affects R1][Technical] Exact hex values for each surface tier (`surface_container_low`, `medium`, `high`, `highest`, `lowest`) — derive from `#131313` base using a consistent step
- [Affects R11][Technical] Scanline overlay implementation: CSS `::after` pseudo-element on `body` vs. a fixed overlay element in root layout
- [Affects R10][Technical] LED component: new `LED.svelte` component vs. utility classes
- [Affects R2][Needs research] Space Grotesk weight/style subsets needed from Google Fonts

## Next Steps

→ `/ce:plan` for structured implementation planning
