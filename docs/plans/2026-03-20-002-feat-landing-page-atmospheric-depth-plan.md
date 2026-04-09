---
title: 'feat: Landing Page Atmospheric Depth'
type: feat
status: completed
date: 2026-03-20
origin: docs/brainstorms/2026-03-20-landing-page-atmosphere-requirements.md
---

# feat: Landing Page Atmospheric Depth

## Overview

Transform the landing page hero from a generic centered marketing layout into a visually atmospheric "Frontier Artifact" — layered plasma glow, a faint hexagonal terrain grid, corner coordinate overlays, and a redesigned industrial feature section. Visual-only; single file change.

(see origin: docs/brainstorms/2026-03-20-landing-page-atmosphere-requirements.md)

## Problem Statement

The current landing page violates every DESIGN.md north star principle. It is centered, flat, has no asymmetry, no depth, no domain identity, and uses emoji icons. A visitor cannot tell this is a Martian tracker from the visual language alone.

## Proposed Solution

Layer atmospheric depth onto the existing hero structure using CSS pseudo-elements and background patterns. Redesign the feature cards to use the industrial left-border accent language already established in `.btn-secondary`.

## Technical Approach

### Resolved Deferred Questions

**Q: Best CSS technique for hex grid?**
SVG data URI in `background-image`. `repeating-linear-gradient` cannot tile hexagons reliably. Inline SVG data URI is single-layer, browser-compatible, no assets needed.

```css
/* Hex grid — 86×100 unit cell, 6% opacity stroke */
background-image: url("data:image/svg+xml,%3Csvg width='86' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cg stroke='%23FFB77D' stroke-width='0.5' stroke-opacity='0.05' fill='none'%3E%3Cpolygon points='43,0 86,25 86,75 43,100 0,75 0,25'/%3E%3C/g%3E%3C/svg%3E");
background-size: 86px 100px;
background-repeat: repeat;
```

Using `--color-primary` (`#FFB77D`) as the stroke color (not white) gives a warm Martian tone instead of a cold grid.

**Q: Where to position coordinate overlays?**
Absolutely positioned `<span>` elements inside `.hero` (not pseudo-elements) — pseudo-elements can't hold text cross-browser reliably without content hacks. Add `position: relative` to `.hero` and two overlay spans as the last children.

### Implementation Phases

#### Phase 1: Hero Atmospheric Layer

File: `src/routes/+page.svelte`

- [ ] Add `position: relative` to `.hero`
- [ ] Add hex grid to `.hero` via layered `background-image` (SVG data URI on top of `var(--color-bg)`)
- [ ] Add `.hero::before` — radial plasma glow:
  ```css
  .hero::before {
  	content: '';
  	position: absolute;
  	inset: 0;
  	pointer-events: none;
  	background: radial-gradient(
  		ellipse 60% 50% at 50% 45%,
  		rgba(255, 183, 125, 0.08) 0%,
  		transparent 70%
  	);
  }
  ```
- [ ] Add `z-index: 1` + `position: relative` to `.gen-label`, `.hero-title`, `.hero-sub`, `.cta` so they render above the pseudo-element layer
- [ ] Add `@keyframes gen-pulse` and apply to `.gen-label`:
  ```css
  @keyframes gen-pulse {
  	0%,
  	100% {
  		opacity: 1;
  	}
  	50% {
  		opacity: 0.55;
  	}
  }
  .gen-label {
  	animation: gen-pulse 3s ease-in-out infinite;
  }
  ```
- [ ] Add two coordinate overlay spans as last children of `.hero`:
  ```html
  <span class="coord coord-tl">SEC: OLYMPUS-7</span>
  <span class="coord coord-br">GRID: A-14 · HIGHLAND</span>
  ```
  ```css
  .coord {
  	position: absolute;
  	font-size: 0.6rem;
  	letter-spacing: 0.18em;
  	color: var(--color-text-muted);
  	opacity: 0.4;
  	text-transform: uppercase;
  	pointer-events: none;
  	z-index: 1;
  }
  .coord-tl {
  	top: 5rem;
  	left: 1.5rem;
  }
  .coord-br {
  	bottom: 2rem;
  	right: 1.5rem;
  }
  @media (max-width: 640px) {
  	.coord {
  		display: none;
  	}
  }
  ```

#### Phase 2: Feature Cards Industrial Redesign

File: `src/routes/+page.svelte`

- [ ] Remove emoji `icon` field from the `features` array; replace with a short `tag` label:
  ```js
  const features = [
  	{ tag: '01', title: 'TRACK GAMES', desc: '...', colorClass: 'red' },
  	{ tag: '02', title: 'RECORD SCORES', desc: '...', colorClass: 'orange' },
  	{ tag: '03', title: 'VIEW STATS', desc: '...', colorClass: 'green' }
  ];
  ```
- [ ] Update template: remove `<div class="feature-icon">` div; add `<span class="feature-tag">{f.tag}</span>` above the title
- [ ] Rewrite `.feature-card` CSS:
  - Remove `border-radius: 6px` → `border-radius: 0`
  - Remove `text-align: center` → `text-align: left`
  - Add left-border accent: `border-left: 3px solid` (color per variant)
  - Adjust padding: `padding: 1.75rem 1.75rem 1.75rem 1.5rem`
  - Remove `.feature-icon` rule; add `.feature-tag` rule
- [ ] Color variants for left border:
  ```css
  .feature-card--red {
  	border-left-color: var(--color-error);
  }
  .feature-card--orange {
  	border-left-color: var(--color-primary);
  }
  .feature-card--green {
  	border-left-color: var(--color-success);
  }
  ```
- [ ] `.feature-tag`:
  ```css
  .feature-tag {
  	font-size: 0.6rem;
  	font-weight: 700;
  	letter-spacing: 0.2em;
  	color: var(--color-text-muted);
  	margin-bottom: 0.5rem;
  	display: block;
  }
  ```
- [ ] Remove per-color `.feature-card--* .feature-icon` rules (no longer needed)
- [ ] Remove `border-radius` from `.feature-card` (was 6px — now 0)

## Acceptance Criteria

- [ ] R1: Radial plasma glow visible behind hero headline on all screen sizes
- [ ] R2: Hex grid pattern visible at ~5% opacity in hero background; uses primary color stroke
- [ ] R3: Coordinate overlays visible at desktop (hidden on mobile)
- [ ] R4: "GENERATION 1" label pulses with a slow 3s ease-in-out animation
- [ ] R5: Feature cards have left-border color accent, left-aligned text, no emoji, no border-radius
- [ ] R6: No raw hex values — all new color references via tokens
- [ ] R7: No-Line Rule preserved — no new `1px solid` sectioning borders
- [ ] Hero content (title, subtitle, CTAs) renders above background layers

## System-Wide Impact

**Interaction graph:** Pure CSS/HTML — no callbacks, no state, no server logic. Zero propagation.

**Risk:** `.hero::before` z-index stack must not obscure `.cta` buttons. Mitigated by explicitly setting `position: relative; z-index: 1` on interactive children.

**Responsive:** Coordinate overlays hidden on mobile (`< 640px`). All other changes are color/border only — no layout changes.

## Files Changed

| File                      | Change                                                                                                     |
| ------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `src/routes/+page.svelte` | Hero pseudo-element glow, hex grid background, coordinate overlays, gen-label pulse, feature card redesign |

## Sources & References

### Origin

- **Origin document:** [docs/brainstorms/2026-03-20-landing-page-atmosphere-requirements.md](docs/brainstorms/2026-03-20-landing-page-atmosphere-requirements.md)
  - Key decisions carried forward: atmospheric depth over layout restructure; CSS-only hex grid; left-border feature cards

### Internal References

- Design system spec: `DESIGN.md`
- Existing scanline pattern (reference): `src/routes/layout.css:41-54`
- Existing `.btn-secondary` left-border pattern: `src/routes/layout.css:111-129`
- Landing page current state: `src/routes/+page.svelte`
