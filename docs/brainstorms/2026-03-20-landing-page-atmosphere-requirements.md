---
date: 2026-03-20
topic: landing-page-atmosphere
---

# Landing Page: Atmospheric Depth Redesign

## Problem Frame

The current landing page is a centered marketing layout with no personality — it violates every DESIGN.md principle. Centered hero, emoji icons, plain `#131313` background, no asymmetry, no depth. It reads as a generic dark SaaS template, not a Martian frontier artifact.

## Requirements

- R1. Hero has a large radial plasma glow behind the headline — `--color-primary` at low opacity (10–15%), large blur radius, simulating a reactor or heated filament effect.
- R2. Hero has a subtle hexagonal grid pattern in the background — very low opacity (≤8%), referencing the TM board. CSS-drawn (no image assets).
- R3. Corner coordinate overlays decorate the hero — e.g. sector label, lat/lon or system coordinates — at `--color-text-muted` in small monospace-style label text. Purely decorative.
- R4. "GENERATION 1" label is treated as a pulsing status indicator — small pulse animation on the text or an adjacent LED-style dot (using the existing LED aesthetic).
- R5. Feature section cards are redesigned: no emoji icons, no `border-radius`, left-border accent strip in the card's color, terminal-style descriptions.
- R6. Feature section no longer centered — cards feel more like data modules or mission parameters than marketing cards.
- R7. All changes are visual-only — no new routes, no data, no auth changes.

## Success Criteria

- The hero feels atmospheric and domain-specific when loaded; a visitor immediately understands "this is a Martian tracker" before reading a word.
- Feature section reads as industrial, not generic SaaS.
- No new raw hex values introduced — all colors via tokens.
- The page passes the No-Line Rule and Ghost Border Rule from DESIGN.md.

## Scope Boundaries

- Nav and footer: no changes.
- App pages: not touched.
- No animations beyond a subtle pulse on R4 (keep performance lean).
- No external assets or images — CSS only.

## Key Decisions

- **Atmospheric depth over layout restructure**: Keep centered alignment; add visual weight through layered backgrounds and overlays rather than restructuring to asymmetric layout.
- **CSS-only hex grid**: No SVG sprites or image files — keeps the page self-contained.
- **Feature cards left-border accent**: Matches the `.btn-secondary` left-border pattern already established; consistent design language.

## Outstanding Questions

### Deferred to Planning

- [Affects R2][Technical] What CSS technique best draws a hex grid without assets — `repeating-conic-gradient`, clip-path triangles, or inline SVG `<pattern>` in a `background-image`?
- [Affects R3][Technical] Where exactly to position coordinate overlays — `position: absolute` corners within `.hero`, or as `::before`/`::after` pseudo-elements?

## Next Steps

→ `/ce:plan` for structured implementation planning
