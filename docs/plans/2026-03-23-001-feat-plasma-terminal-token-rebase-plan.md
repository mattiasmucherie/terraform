---
title: 'feat: Plasma Terminal design token rebase'
type: feat
status: completed
date: 2026-03-23
origin: docs/brainstorms/2026-03-23-plasma-terminal-design-update-requirements.md
---

# feat: Plasma Terminal Design Token Rebase

## Overview

Update the design token layer and all hardcoded color references to align the live UI with the updated DESIGN.md ("The Plasma Terminal / Supercritical Reactor"). The existing Martian Industrialism tokens use neutral-gray surfaces and green success; the new spec uses warm brown-black surfaces, yellow for success/ready states, and adjusted primary orange. The token layer is a single file (`layout.css`) that propagates to all routes via CSS custom properties — most work is concentrated there, with targeted fixes in two files that bypass the CSS variable system.

Key decisions carried forward from origin:

- Positive ELO → yellow (#ffd709), unifying with secondary/success signal
- Primary button: flat `primary-fixed` (#ff793e) background, not gradient; hover is opacity flicker 100%→90%
- Full surface palette rebase (not selective) to preserve hierarchical spacing between tiers

(see origin: docs/brainstorms/2026-03-23-plasma-terminal-design-update-requirements.md)

---

## Implementation Units

### Unit 1 — layout.css: Full Token Rebase

**File:** `src/routes/layout.css`

**Goal:** Replace all color token values in `:root` to warm brown-black palette; add missing tokens; update global button utility classes.

#### Token changes

**Surface hierarchy** (neutral gray → warm brown):

```css
/* Old → New */
--color-bg: #131313 → #140d09 /* DESIGN.md "surface" — base background */ --color-surface: #1b1b1b →
	#140d09 /* same as bg; alias or consolidate */ --color-surface-lowest: #0d0d0d → #000000
	/* in-set CRT panels */ --color-surface-low: #212121 → #1a120e /* container-low */
	--color-surface-med: #272727 → #221915 /* derived midpoint between low and high */
	--color-surface-high: #2d2d2d → #271d19 /* container-high */ --color-surface-highest: #363636 →
	#2e231f /* raised controls */ --color-surface-variant: #3a3a3a → #2a2018
	/* slightly above highest */;
```

**New surface token:**

```css
--color-surface-bright: [add] #3a2d28 /* for secondary button bg and elevated controls */;
```

**Primary palette:**

```css
--color-primary: #ffb77d → #ff9062 --color-primary-container: #ff8c00 → #ff793e
	--color-primary-glow: rgba(255, 183, 125, 0.1) → rgba(255, 144, 98, 0.1)
	--color-outline-variant: rgba(255, 183, 125, 0.15) → rgba(255, 144, 98, 0.15);
```

**Text:**

```css
--color-text: #f0e6d3 → #feede7 /* on-surface, warmer amber */ --color-text-on-primary: #1a0800 →
	#000000 /* on-primary-fixed */
	/* --color-text-muted: #9A8878 — keep, already warm; verify visually */;
```

**Semantic / new tokens:**

```css
--color-success: #4a9c6d → #ffd709 /* yellow, replaces green */ --color-pos-elo: #4a9c6d → #ffd709
	/* yellow (user decision) */ --color-neg-elo: keep #c44040 /* stays red */ --color-error: keep
	#d4583a /* stays red */ /* NEW — add these: */ --color-secondary: #ffd709
	/* success/ready states */ --color-secondary-container: #705d00 /* standard resource chips bg */
	--color-tertiary-container: #f5282b /* high-alert chips */ --color-on-primary-fixed: #000000
	/* alias for --color-text-on-primary */;
```

#### Button utility classes (lines 91–156)

Even though `.btn-primary`, `.btn-secondary`, `.btn-tertiary` are currently unused in templates, update them so they stay in sync with DESIGN.md and serve as the canonical reference:

**`.btn-primary`:**

- Change `background: linear-gradient(...)` → `background: var(--color-primary-container)`
- Change hover `filter: brightness(1.08)` → `opacity: 0.9`
- Remove `box-shadow: inset 0 1px 0 rgba(255,255,255,0.2)` on hover (no bevel in new spec)

**`.btn-secondary`:**

- Change `background: var(--color-surface-highest)` → `background: var(--color-surface-bright)`
- Change `border-left: 2px solid var(--color-primary)` → `border: 2px solid var(--color-secondary)`

**Verification:** Run `npx svelte-check` after this unit. No new errors expected — only token values change, not class names.

---

### Unit 2 — EloChart.svelte: JS Hex String Updates

**File:** `src/lib/components/EloChart.svelte`

**Goal:** Chart.js cannot read CSS variables; all colors are hardcoded JS strings. Update each to match the new token values.

Hardcoded strings to update (identified at lines 10–16, 72–101):

| Old hex                    | New hex                   | Token meaning                                |
| -------------------------- | ------------------------- | -------------------------------------------- |
| `"#FFB77D"`                | `"#ff9062"`               | `--color-primary`                            |
| `"#FF8C00"`                | `"#ff793e"`               | `--color-primary-container`                  |
| `"#D4583A"`                | `"#D4583A"`               | `--color-error` (unchanged)                  |
| `"#4A9C6D"`                | `"#ffd709"`               | `--color-success` / pos-elo (now yellow)     |
| `"#9A8878"`                | `"#9A8878"`               | `--color-text-muted` (keep, verify visually) |
| `"#1b1b1b"`                | `"#140d09"`               | `--color-surface`                            |
| `"rgba(255,183,125,0.15)"` | `"rgba(255,144,98,0.15)"` | `--color-outline-variant`                    |
| `"#F0E6D3"`                | `"#feede7"`               | `--color-text`                               |
| `"#272727"`                | `"#221915"`               | `--color-surface-med`                        |

Also update the `COLORS` array (line 10) which defines the multi-player chart line palette — the primary entry should be `"#ff9062"`.

**Note:** This file also has a known bug where the COLORS array only has 6 entries, causing duplicate colors for 7+ players. That bug is tracked separately in the open ideation doc; do not fix it here unless trivial.

**Verification:** Start dev server and inspect a room page with an ELO chart — chart lines and axes should reflect new warm brown background and orange primary.

---

### Unit 3 — Landing Page SVG Data URI

**File:** `src/routes/+page.svelte`

**Goal:** The hex grid background SVG at line ~107 embeds `%23FFB77D` (URL-encoded `#FFB77D`) in a `background-image` data URI. This bypasses CSS variables entirely.

Change: `%23FFB77D` → `%23ff9062` (URL-encoded `#ff9062`).

This is a single string substitution. Grep for `FFB77D` in `+page.svelte` to find the exact location.

**Verification:** Landing page hex grid color matches primary orange.

---

### Unit 4 — Local Button Style Updates

**File scope:** 6+ component files with locally scoped primary and secondary button classes.

**Goal:** Apply R6 (flat primary + flicker hover) and R7 (yellow secondary border + surface-bright bg) to all local scoped button classes. These styles are not token-driven — they require explicit property changes.

The global `.btn-primary` / `.btn-secondary` are dead code; the live buttons live in local scoped `<style>` blocks. Files to update:

**Primary-style buttons (gradient → flat + flicker):**

For each local button class that currently uses `background: linear-gradient(to bottom, var(--color-primary), var(--color-primary-container))`:

1. Change `background` → `var(--color-primary-container)` (flat, no gradient)
2. Change hover `filter: brightness(1.08)` → `opacity: 0.9` (flicker)
3. Remove inset bevel box-shadow from hover state

Files (primary-container reference as signal):

- `src/routes/(app)/dashboard/+page.svelte` (~line 61)
- `src/routes/(app)/rooms/[id]/+page.svelte` (~lines 605, 653, 709) — multiple action buttons
- `src/routes/(app)/rooms/[id]/games/+page.svelte` (~line 229)
- `src/routes/(auth)/login/+page.svelte` (~line 59)
- `src/routes/(auth)/register/+page.svelte` (~line 68)
- `src/routes/+page.svelte` (~line 169) — CTA button

**Secondary-style buttons (orange left border → yellow full border):**

Grep for `border-left.*primary` in Svelte files to identify these. For each:

1. Change `border-left: 2px solid var(--color-primary)` → `border: 2px solid var(--color-secondary)`
2. Change `background: var(--color-surface-highest)` → `background: var(--color-surface-bright)`

**Verification:** Visual check on each page with buttons — primary buttons are flat orange, secondary buttons have yellow border, both hover as expected.

---

## Acceptance Criteria

- [ ] No neutral gray values in `--color-bg`, `--color-surface-*` — all carry warm brown tint
- [ ] `--color-primary` is `#ff9062`; `--color-primary-container` is `#ff793e`; old `#FFB77D` / `#FF8C00` appear nowhere (except as comments)
- [ ] `--color-pos-elo` and `--color-success` are both `#ffd709`; positive ELO deltas render yellow in all 6 files that reference `--color-pos-elo`
- [ ] `--color-secondary`, `--color-secondary-container`, `--color-tertiary-container`, `--color-surface-bright` are all defined in `:root`
- [ ] `--color-text` is `#feede7`; `--color-text-on-primary` is `#000000`
- [ ] EloChart line/grid colors reflect new primary and surface values (inspect visually)
- [ ] Landing page hex grid renders in new primary orange
- [ ] Primary buttons on all pages: flat orange background, opacity flicker on hover (no brightness filter)
- [ ] `npx svelte-check` returns 0 errors, 0 warnings

## Scope Boundaries

- No new routes, features, or layout changes (see origin)
- Scanline overlay, Space Grotesk, and `.back-link` are already correct — do not regress
- Progress Gauge and Resource Chip components are out of scope (don't exist yet)
- EloChart COLORS array 7th-entry bug is out of scope (tracked separately)
- Do not consolidate local button classes into the global ones — that is a separate refactor

## Dependencies / Assumptions

- `--color-surface-med` value (#221915) and `--color-surface-bright` value (#3a2d28) are derived approximations. Verify visually after Unit 1 and adjust if the tonal steps look wrong.
- `--color-text-muted` (#9A8878) is already warm; keep and adjust only if it looks wrong against new brown surfaces.

## Sources & References

- **Origin document:** [docs/brainstorms/2026-03-23-plasma-terminal-design-update-requirements.md](docs/brainstorms/2026-03-23-plasma-terminal-design-update-requirements.md) — Key decisions: positive ELO → yellow, primary button flat not gradient, full surface rebase
- **Design spec:** [DESIGN.md](DESIGN.md) — authoritative source for all token values
- **Token definitions:** `src/routes/layout.css:1–31`
- **EloChart hardcoded colors:** `src/lib/components/EloChart.svelte:10–16, 72–101`
- **Landing SVG data URI:** `src/routes/+page.svelte:~107`
- **Previous redesign requirements:** [docs/brainstorms/2026-03-20-martian-industrialism-redesign-requirements.md](docs/brainstorms/2026-03-20-martian-industrialism-redesign-requirements.md)
