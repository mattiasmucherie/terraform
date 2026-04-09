---
title: 'feat: Martian Industrialism Visual Redesign'
type: feat
status: completed
date: 2026-03-20
origin: docs/brainstorms/2026-03-20-martian-industrialism-redesign-requirements.md
---

# feat: Martian Industrialism Visual Redesign

## Overview

Full visual redesign of all 14 routes applying the "Frontier Artifact" design system defined in `DESIGN.md`. Replaces the generic dark-orange template aesthetic with a tactile, industrial Martian terminal identity. Visual-only — no server logic, schema, or data changes.

## Problem Statement

The current UI reads as a generic dark theme. `DESIGN.md` defines a distinct "Martian Industrialism" design system with intentional asymmetry, tonal layering, and an industrial-machinery aesthetic that matches the Terraforming Mars domain. None of these rules are applied yet.

(see origin: docs/brainstorms/2026-03-20-martian-industrialism-redesign-requirements.md)

## Proposed Solution

Three-layer implementation:

1. **Token layer** — CSS custom properties in `layout.css` defining the full color system, replacing all raw hex values in page files.
2. **Utility class layer** — Rewrite global utility classes (buttons, inputs, cards, typography) against the new tokens.
3. **Per-page update pass** — Update each route to use the new classes and remove any inline styles or old utility class names.

## Resolved Deferred Questions

The following were deferred during brainstorming and are resolved here:

### Surface Tier Hex Values

Derived from background `#131313` with ~6–7 unit luminance steps:

| Token                     | Hex       | Use                         |
| ------------------------- | --------- | --------------------------- |
| `--color-surface-lowest`  | `#0d0d0d` | Recessed input fields       |
| `--color-bg`              | `#131313` | Viewport base               |
| `--color-surface`         | `#1b1b1b` | Foundation layer            |
| `--color-surface-low`     | `#212121` | Sub-panels, sidebar         |
| `--color-surface-med`     | `#272727` | Medium cards                |
| `--color-surface-high`    | `#2d2d2d` | Elevated cards              |
| `--color-surface-highest` | `#363636` | Active terminal modules     |
| `--color-surface-variant` | `#3a3a3a` | LED off-state, misc variant |

### Full Token Set

```css
:root {
	/* Palette */
	--color-bg: #131313;
	--color-surface: #1b1b1b;
	--color-surface-lowest: #0d0d0d;
	--color-surface-low: #212121;
	--color-surface-med: #272727;
	--color-surface-high: #2d2d2d;
	--color-surface-highest: #363636;
	--color-surface-variant: #3a3a3a;

	/* Primary */
	--color-primary: #ffb77d;
	--color-primary-container: #ff8c00;
	--color-primary-gradient: linear-gradient(to bottom, #ffb77d, #ff8c00);
	--color-primary-glow: rgba(255, 183, 125, 0.1);
	--color-outline-variant: rgba(255, 183, 125, 0.15);

	/* Text */
	--color-text: #f0e6d3;
	--color-text-muted: #9a8878;
	--color-text-on-primary: #1a0800;

	/* Semantic */
	--color-error: #d4583a;
	--color-success: #4a9c6d;
	--color-neg-elo: #c44040;
	--color-pos-elo: #4a9c6d;
}
```

### Scanline Implementation

CSS `::after` on `body` in `layout.css` — no Svelte component needed, no z-index coordination issue with Chart.js tooltips (pointer-events: none, fixed position):

```css
body::after {
	content: '';
	position: fixed;
	inset: 0;
	z-index: 9999;
	pointer-events: none;
	background-image: repeating-linear-gradient(
		0deg,
		rgba(0, 0, 0, 0.05) 0px,
		rgba(0, 0, 0, 0.05) 1px,
		transparent 1px,
		transparent 3px
	);
}
```

### LED Component

New `src/lib/components/LED.svelte` with a boolean `active` prop. Scoped styles, no utility class. Used on room cards and player leaderboard rows.

### Space Grotesk Subsets

Load weights 400, 500, 600, 700: `family=Space+Grotesk:wght@400;500;600;700&display=swap`

### Gaps Identified by SpecFlow (and resolution)

| Gap                                                                                          | Resolution                                                                               |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `.btn-primary`/`.btn-secondary` name collision between landing page and new 3-variant system | Landing page local classes renamed to `.btn-cta` and `.btn-cta-outline`                  |
| Landing `+page.svelte` uses `style="--accent: {hex}"` per feature card                       | Replace with data-driven CSS class suffixes: `.feature-card--red`, `--orange`, `--green` |
| Landing page has its own `<svelte:head>` Orbitron `<link>`                                   | Remove both: root layout `<link>` and landing page `<svelte:head>` block                 |
| Error/success message colors not in spec                                                     | `--color-error: #D4583A`, `--color-success: #4A9C6D`                                     |
| `EloChart.svelte` uses raw hex player line colors                                            | Update to new 6-color palette using tokens                                               |
| Input focus ring not specified                                                               | `box-shadow: 0 0 0 2px var(--color-outline-variant), 0 0 12px var(--color-primary-glow)` |
| Auth submit buttons use red — which variant?                                                 | Primary variant (gradient CTA)                                                           |
| Tables in corp/history pages — alternating rows?                                             | Yes: `--color-surface-low` / `--color-surface-med` alternating, no border                |
| Owner/guest info tags                                                                        | Ghost border fallback: `border: 1px solid var(--color-outline-variant)`                  |

## Technical Approach

### Architecture

Single CSS token file (`layout.css` `:root` block) drives all visual changes. No external CSS library. All per-page files updated to remove raw hex values. Scanline via `body::after` in layout.css. One new Svelte component (`LED.svelte`).

### EloChart Color Update

Replace the hardcoded `CHART_COLORS` array with:

```js
const CHART_COLORS = [
	'#FFB77D', // primary
	'#FF8C00', // primary-container
	'#D4583A', // error/red
	'#4A9C6D', // success/green
	'#8BA4B8', // martian sky blue-gray
	'#C49A6C' // dust/sand
];
```

Chart background, grid, and tooltip config updated to use `#131313` / `#1b1b1b` / `#F0E6D3`.

### Implementation Phases

#### Phase 1: Token Layer + Font Swap

Files: `layout.css`, `+layout.svelte`

- [ ] Replace `:root` CSS variables with full token set from "Resolved Deferred Questions" above
- [ ] Remove `--tm-*` variable names; rename to `--color-*` convention
- [ ] Add `body::after` scanline overlay
- [ ] Update `body { font-family }` to `'Space Grotesk', sans-serif`
- [ ] In `+layout.svelte`: remove Orbitron `<link>` tags; add Space Grotesk `<link>` preconnect + stylesheet

#### Phase 2: Global Utility Class Rewrite

File: `layout.css`

- [ ] **Buttons:** Rewrite (or add) three variants:
  - `.btn-primary` — `background: var(--color-primary-gradient)`, `color: var(--color-text-on-primary)`, `border-radius: 0.75rem`, inner top bevel (`box-shadow: inset 0 1px 0 rgba(255,255,255,0.15)`), glow on hover
  - `.btn-secondary` — `background: var(--color-surface-highest)`, `color: var(--color-primary)`, no border
  - `.btn-tertiary` — transparent bg, ghost border appears only on hover
- [ ] **Input fields:** `background: var(--color-surface-lowest)`, no placeholder-as-label, focus ring via box-shadow
- [ ] **Cards:** `.card` uses `background: var(--color-surface-med)`, no `border` property — remove all `1px solid` card borders
- [ ] **Typography:** `.page-title-lg`, `.section-heading` use Space Grotesk bold, `0.05em` tracking
- [ ] **Status messages:** `.error-msg` → `color: var(--color-error)`, `.success-msg` → `color: var(--color-success)`
- [ ] **Positive/negative ELO:** `.pos` → `var(--color-pos-elo)`, `.neg` → `var(--color-neg-elo)`
- [ ] Remove all `.orbitron` utility class references from layout.css

#### Phase 3: Layout Components

- [ ] `(app)/+layout.svelte` — navbar: remove `border-bottom` (replace with surface tier shift); brand uses Space Grotesk bold, primary color; shell background → `var(--color-bg)`
- [ ] `(auth)/+layout.svelte` — auth-card: `background: var(--color-surface-med)`, remove `border`
- [ ] `share/[token]/+layout.svelte` — same navbar pattern as app layout

#### Phase 4: Landing Page (`+page.svelte`)

This is the most complex file — uses no tokens and has inline styles.

- [ ] Remove `<svelte:head>` block (Orbitron import)
- [ ] Replace fixed nav raw hex values with CSS custom properties
- [ ] Replace `style="--accent: {f.accent}"` on feature cards with `.feature-card--${f.colorClass}` CSS variants; add `colorClass` to features data array
- [ ] Rename local `.btn-primary` → `.btn-cta`, `.btn-secondary` → `.btn-cta-outline` to avoid collision with global button variants
- [ ] Replace all raw hex values (`#0d0a08`, `#e07b39`, etc.) with token variables
- [ ] Remove `border-top` on `.features` and `.footer` sections (No-Line Rule)
- [ ] Ensure glass nav uses `background: rgba(from var(--color-bg) r g b / 0.85)` + `backdrop-filter: blur(12px)`

#### Phase 5: App Pages

- [ ] `dashboard/+page.svelte` — room cards: remove card borders, ensure surface tier nesting; create/join button → `.btn-primary`
- [ ] `rooms/[id]/+page.svelte` — leaderboard: remove divider lines, apply slotted alternating backgrounds (`.lb-row:nth-child(even)` → `surface-low`, odd → `surface-med`); delete-game button → `.btn-tertiary`; stats tables: same alternating pattern
- [ ] `rooms/[id]/games/+page.svelte` — submit → `.btn-primary`; all form inputs use new recessed style; remove any remaining orange hardcoding

#### Phase 6: Share Pages

- [ ] `share/[token]/+page.svelte` — apply same card/table/section patterns; ensure no raw hex values remain

#### Phase 7: Components

- [ ] `EloChart.svelte` — update `CHART_COLORS`, update Chart.js config (`backgroundColor`, `borderColor`, tooltip bg/text, grid color)
- [ ] Create `src/lib/components/LED.svelte`:

  ```svelte
  <script lang="ts">
  	let { active = false }: { active?: boolean } = $props();
  </script>

  <span class="led" class:active></span>

  <style>
  	.led {
  		display: inline-block;
  		width: 8px;
  		height: 8px;
  		border-radius: 50%;
  		background: var(--color-surface-variant);
  		flex-shrink: 0;
  	}
  	.led.active {
  		background: var(--color-primary);
  		box-shadow: 0 0 0 4px var(--color-primary-glow);
  	}
  </style>
  ```

- [ ] Import and use `<LED active={...}>` in leaderboard rows and room cards where online/active status is indicated

## Acceptance Criteria

### Visual Correctness

- [ ] R1: All pages use `#131313` background; surface tiers applied through nested containers
- [ ] R2: Space Grotesk renders on all pages; no Orbitron remaining (confirm via DevTools network tab)
- [ ] R3: Zero `1px solid` borders used for sectioning (ghost borders at 15% opacity allowed per R4)
- [ ] R5: No neutral `box-shadow` values remain; glows use `var(--color-primary-glow)` only
- [ ] R6: All primary CTAs use `var(--color-primary-gradient)` fill
- [ ] R7: Three button variants present and consistent across all pages
- [ ] R8: All form inputs use `var(--color-surface-lowest)` background; labels above fields
- [ ] R9: No `<hr>` or border-based list dividers; list separation via gap + alternating backgrounds
- [ ] R10: LED component renders correctly with on/off states
- [ ] R11: Scanline overlay visible across all pages at low opacity

### Token Hygiene

- [ ] No raw hex values in any Svelte page file (only in `layout.css` `:root` block)
- [ ] All colors reference `var(--color-*)` tokens

### No Regressions

- [ ] Responsive layout preserved at 640px breakpoint on all routes
- [ ] EloChart renders with updated colors; no JS errors
- [ ] Auth flow (login → register → dashboard) works end to end visually
- [ ] Share page readable without auth

## System-Wide Impact

### Interaction Graph

CSS token changes in `layout.css` cascade to every page. The `body::after` scanline is a fixed overlay affecting the entire viewport stack. The LED component fires no side effects — purely presentational.

### Error & Failure Propagation

Visual only — no error propagation paths affected. The only risk is a missing CSS variable reference rendering as `transparent` or the browser default instead of the intended value. Catch this during visual check.

### State Lifecycle Risks

No state mutations. CSS class toggling (`.pos`, `.neg`, `.active`, `.leader`) already in place — just updating what those classes render.

### API Surface Parity

None — no API surface changes.

### Integration Test Scenarios

1. Log a game → submit form → success message renders with `--color-success` green (not hardcoded)
2. Leaderboard with 6 players → EloChart renders with 6 distinct `CHART_COLORS` entries
3. Share page visited without auth → all styles load from same `layout.css`; no auth-specific style dependencies
4. Mobile (< 640px) — navbar doesn't overflow; auth card fits screen; no clipped buttons

## Success Metrics

- Visual audit passes DESIGN.md rules for each of the 14 routes
- Zero raw hex values in Svelte page files (grep test)
- Font confirmed as Space Grotesk in DevTools

## Dependencies & Prerequisites

- No schema or server changes required
- `Space Grotesk` available on Google Fonts (confirmed)
- Chart.js already installed (`EloChart.svelte` uses it)

## Risk Analysis & Mitigation

| Risk                                                                                | Mitigation                                                                              |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Landing page `style="--accent"` inline system is deeply coupled                     | Phase 4 plan resolves it with CSS class variants                                        |
| Missing CSS variable renders as transparent (invisible text/bg)                     | Visual check each route after Phase 2; catch early                                      |
| Two Orbitron `<link>` tags in codebase (root layout + landing page `<svelte:head>`) | Phase 1 removes root layout; Phase 4 removes landing page — both must complete          |
| Scanline z-index collides with Chart.js tooltip                                     | `pointer-events: none` on `::after` — tooltips still capture mouse events; no collision |
| Responsive regression                                                               | Existing `640px` media queries preserved; only color/typography changes in most rules   |

## Files Changed

| File                                             | Change Type                                                              |
| ------------------------------------------------ | ------------------------------------------------------------------------ |
| `src/routes/layout.css`                          | Complete overhaul (tokens + utility classes)                             |
| `src/routes/+layout.svelte`                      | Font import swap                                                         |
| `src/routes/+page.svelte`                        | Landing page: remove inline styles, rename classes, remove Orbitron head |
| `src/routes/(app)/+layout.svelte`                | Navbar: token-based, no border-bottom                                    |
| `src/routes/(auth)/+layout.svelte`               | Auth card: token-based, no border                                        |
| `src/routes/(auth)/login/+page.svelte`           | Input/button class updates                                               |
| `src/routes/(auth)/register/+page.svelte`        | Input/button class updates                                               |
| `src/routes/(app)/dashboard/+page.svelte`        | Room cards: surface tiers, btn-primary                                   |
| `src/routes/(app)/rooms/[id]/+page.svelte`       | Leaderboard: slotted rows, LED component                                 |
| `src/routes/(app)/rooms/[id]/games/+page.svelte` | Form inputs, btn-primary                                                 |
| `src/routes/share/[token]/+layout.svelte`        | Navbar: token-based                                                      |
| `src/routes/share/[token]/+page.svelte`          | Cards/tables: surface tiers                                              |
| `src/lib/components/EloChart.svelte`             | Chart color config update                                                |
| `src/lib/components/LED.svelte`                  | **NEW** — LED indicator component                                        |

## Sources & References

### Origin

- **Origin document:** [docs/brainstorms/2026-03-20-martian-industrialism-redesign-requirements.md](docs/brainstorms/2026-03-20-martian-industrialism-redesign-requirements.md)
  - Key decisions carried forward: full Orbitron → Space Grotesk replacement; CSS custom properties as token layer; all pages at once

### Internal References

- Design system spec: `DESIGN.md`
- Current token definitions: `src/routes/layout.css:1-15` (`:root` block)
- App nav structure: `src/routes/(app)/+layout.svelte`
- EloChart component: `src/lib/components/EloChart.svelte`
