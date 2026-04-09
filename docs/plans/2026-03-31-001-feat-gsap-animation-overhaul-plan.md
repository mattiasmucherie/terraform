---
title: 'feat: GSAP animation overhaul — spice to 11'
type: feat
status: completed
date: 2026-03-31
origin: docs/brainstorms/2026-03-31-animation-overhaul-requirements.md
---

# feat: GSAP animation overhaul — spice to 11

## Overview

Add GSAP-powered animations across all pages: number counters that tick up, staggered section reveals on load, scroll-triggered entrance animations. The app should feel like a living control room display booting up — sci-fi HUD baseline with playful game-energy for stats and results.

## Problem Frame

The app feels static. The dashboard has some CSS animations (fadeSlideUp, glowPulse) but room pages, game log, history, and corp stats render instantly with no motion. Numbers appear flat. Scrolling reveals nothing. The "Plasma Terminal" design system has visual identity but no motion layer. (see origin: docs/brainstorms/2026-03-31-animation-overhaul-requirements.md)

## Requirements Trace

- R1. GSAP integration — install + reusable Svelte actions for common animation patterns
- R2. Number counters — ELO, VP, game counts, member counts animate from 0 to target
- R3. Staggered section reveals — sections cascade in on page load (~100ms stagger)
- R4. Scroll-triggered animations — below-fold content animates in at 80% visibility, one-shot
- R5. Dashboard enhancements — GSAP-powered card stagger, command terminal slide-in
- R6. Room page animations — leaderboard row stagger, chart fade-in, scroll-triggered stats sections
- R7. Game log form — player row stagger, ELO preview number animation on change
- R8. History page — game card stagger, VP score counters
- R9. Corps page — stat table row stagger with scroll trigger

## Scope Boundaries

- No page transition animations (between routes)
- No sound effects, particles, canvas/WebGL
- No changes to design tokens or color scheme
- Keep existing CSS looping animations (glowPulse, ledBlink, statusFlicker, scanMove) — GSAP is for entrance/reveal/counter animations, not replacing infinite loops
- chart.js EloChart animation is out of scope (separate concern)

## Context & Research

### Relevant Code and Patterns

- **7 route files + 4 shared components** to touch
- Existing CSS keyframes: `fadeSlideUp`, `glowPulse`, `ledBlink`, `statusFlicker`, `scanMove` — duplicated between `+page.svelte` and `rooms/[name]/+layout.svelte`
- No Svelte transition directives used anywhere — GSAP can own all animation
- `onMount` used only in `EloChart.svelte` for chart.js dynamic import
- `$effect` pattern established in games page (player defaults) and room page (form reset)
- Numbers to animate: ELO in leaderboard (`.lb-elo`), game/member counts in dashboard (`.readout-val`), VP/ELO in history cards (`.score-pts`, `.score-elo`), stats in corp/map tables (`.stat` cells)

### External References

- GSAP + Svelte 5 best practice: `use:action` pattern with `destroy()` cleanup
- SSR guard: `import { browser } from "$app/environment"` — GSAP is DOM-only
- ScrollTrigger cleanup: action `destroy()` per element + `afterNavigate` refresh in root layout
- Number counters: GSAP `innerText` tween with `snap` for integers
- `gsap.context()` for complex page-level orchestration with automatic cleanup via `ctx.revert()`

## Key Technical Decisions

- **Svelte actions as primary pattern**: Three reusable actions (`animate`, `counter`, `stagger`) applied via `use:` directives. Co-locates animation config with DOM elements. Cleanup is automatic via `destroy()`. Preferable to `$effect` in components because it's reusable without lifecycle imports.
- **`$effect` for reactive animations only**: Used for the ELO preview counter on the game form (re-runs when derived values change). All entrance/reveal animations use actions.
- **SSR guard at module level**: `if (browser) gsap.registerPlugin(ScrollTrigger)` in the action files. Each action also guards with `if (!browser) return`.
- **Keep CSS looping animations**: `glowPulse`, `ledBlink`, `statusFlicker`, `scanMove` stay as CSS `@keyframes` — they're infinite loops that don't benefit from GSAP. GSAP handles one-shot entrance/reveal/counter animations.
- **`afterNavigate` ScrollTrigger refresh**: In root `+layout.svelte`, refresh ScrollTrigger positions after client-side navigation to prevent stale trigger positions.
- **One-shot scroll triggers**: `toggleActions: "play none none none"` — fire once, don't replay on scroll-back.
- **`gsap.from()` as default method**: Elements start displaced/invisible and animate TO their natural position. Avoids FOUC — if JS fails, elements are in their correct state.

## Open Questions

### Resolved During Planning

- **GSAP pattern in SvelteKit**: Svelte `use:action` directives, not `$effect` or `onMount`. Actions provide automatic cleanup and reusability.
- **ScrollTrigger cleanup**: Per-element via action `destroy()`. Global safety via `afterNavigate` + `ScrollTrigger.refresh()`.
- **Number counter approach**: GSAP `innerText` tween with `snap: { innerText: 1 }`. Simple, no extra library. Wrapped in a `counter` action.
- **SSR handling**: `browser` guard from `$app/environment`. No dynamic imports needed since GSAP will be on every page.

### Deferred to Implementation

- Exact easing curves per animation — start with `power2.out`, tune visually
- Whether dashboard `fadeSlideUp` CSS animation should be replaced or kept alongside GSAP stagger — try replacing, fall back to coexistence if issues arise
- Mobile performance — GSAP `matchMedia()` to disable scroll triggers on slow devices if needed

## Implementation Units

- [ ] **Unit 1: Install GSAP + create animation actions**

**Goal:** GSAP installed, three reusable Svelte actions created, ScrollTrigger refresh in root layout

**Requirements:** R1, R4 (infrastructure)

**Dependencies:** None

**Files:**

- Create: `src/lib/gsap/animate.ts`
- Create: `src/lib/gsap/counter.ts`
- Create: `src/lib/gsap/stagger.ts`
- Modify: `src/routes/+layout.svelte`

**Approach:**

- `npm install gsap`
- `animate` action: generic `gsap.from()` with optional ScrollTrigger config. SSR-guarded. Returns `{ destroy() }` that kills tween + ScrollTrigger.
- `counter` action: tweens `innerText` from 0 to target with `snap`. Optional ScrollTrigger. Returns `{ destroy(), update() }` for reactive values.
- `stagger` action: parent-level action that queries children by selector, applies `gsap.from()` with `stagger` timing. Optional ScrollTrigger.
- Root layout: add `afterNavigate` handler that calls `ScrollTrigger.refresh()` after route changes.

**Patterns to follow:**

- Svelte action pattern: `export function name(node, options) { ... return { destroy() {} } }`
- SSR guard: `import { browser } from "$app/environment"`

**Test scenarios:**

- `npm run build` succeeds (SSR doesn't crash on GSAP imports)
- Actions are importable and type-safe

**Verification:**

- Three action files exist and export typed functions
- Root layout has afterNavigate ScrollTrigger refresh
- Build passes with no SSR errors

---

- [ ] **Unit 2: Dashboard animations**

**Goal:** Dashboard room cards stagger in with GSAP, number counters on stats, command terminal slides up

**Requirements:** R2, R3, R5

**Dependencies:** Unit 1

**Files:**

- Modify: `src/routes/+page.svelte`

**Approach:**

- Replace the CSS `fadeSlideUp` animation on `.rooms-grid` with `use:stagger` action targeting `.room-card` children
- Add `use:counter` to `.readout-val` elements (member count, game count) and `.section-count` (room count badge)
- Add `use:animate` on `.command-section` for delayed slide-up entrance after cards
- Remove the CSS `@keyframes fadeSlideUp` and the `animation-delay` inline styles
- Remove the mobile `animation: none !important` override (GSAP handles this naturally)
- Keep all CSS looping animations (glowPulse, ledBlink, statusFlicker, scanMove)

**Patterns to follow:**

- Current room card structure in `+page.svelte` `.rooms-grid` section
- `use:stagger` on the grid container, `use:counter` on individual number elements

**Test scenarios:**

- Dashboard loads with staggered card entrance (not all at once)
- Numbers tick up from 0
- Command terminal slides in after cards
- Hero landing (no rooms) still works without GSAP errors

**Verification:**

- Dashboard visually animates on load
- e2e tests still pass (room cards are present after animation completes)

---

- [ ] **Unit 3: Room page + component animations**

**Goal:** Leaderboard rows stagger, ELO numbers count up, sections below fold are scroll-triggered

**Requirements:** R2, R3, R4, R6

**Dependencies:** Unit 1

**Files:**

- Modify: `src/routes/rooms/[name]/+page.svelte`
- Modify: `src/lib/components/room/RoomLeaderboard.svelte`
- Modify: `src/lib/components/room/RoomCorpStats.svelte`
- Modify: `src/lib/components/room/RoomMapStats.svelte`

**Approach:**

- Room `+page.svelte`: wrap each `<section>` with `use:animate` for staggered entrance. Sections below fold get ScrollTrigger config. Use increasing delay for cascade effect.
- `RoomLeaderboard`: add `use:stagger` on the `<ol>` targeting `.lb-row` children. Add `use:counter` on `.lb-elo` elements for ELO tick-up. EloChart section gets `use:animate` with a slight delay after leaderboard.
- `RoomCorpStats`: add `use:stagger` on `<tbody>` targeting `<tr>` children. Stat numbers get `use:counter`. Apply ScrollTrigger when used on room page (check `preview` prop).
- `RoomMapStats`: same stagger pattern on table rows.

**Patterns to follow:**

- Leaderboard already sorts via `$derived` and renders an `<ol>` with `.lb-row` items
- Corp/map stats render `<table>` with standard `<tr>` rows

**Test scenarios:**

- Room page loads with cascading section reveals
- Leaderboard ELO numbers tick up from 0
- Scrolling to corp/map/history sections triggers their entrance
- Sections only animate once (no re-trigger on scroll back)

**Verification:**

- All room page sections animate on load or scroll
- Numbers are readable after animation completes (final values correct)

---

- [ ] **Unit 4: Game log form animations**

**Goal:** Player rows stagger in, ELO preview numbers animate on value change

**Requirements:** R7

**Dependencies:** Unit 1

**Files:**

- Modify: `src/routes/rooms/[name]/games/+page.svelte`

**Approach:**

- Add `use:stagger` on `.member-list` targeting `.member-row` children for entrance animation
- Meta fields (map/date row) get `use:animate` for fade-in
- ELO preview: use `$effect` watching `eloPreviews` changes. When a preview value changes, tween the `.elo-preview` element's text to the new value using GSAP counter. Needs `bind:this` on each preview element.
- Keep existing reactive `$derived.by` for computing previews — GSAP only animates the display

**Patterns to follow:**

- Existing `$effect` pattern in the games page for player defaults
- Counter action's `update()` method for reactive re-tweening

**Test scenarios:**

- Player rows stagger in on form load
- Typing VP triggers smooth ELO preview number tween (not instant jump)
- Form still submits correctly after animations

**Verification:**

- Form visually animates on load
- ELO preview numbers animate smoothly between values
- e2e test for game logging still passes

---

- [ ] **Unit 5: History + Corps full-page animations**

**Goal:** Full history page cards stagger with scroll trigger, VP counters. Full corps page rows stagger.

**Requirements:** R8, R9

**Dependencies:** Unit 1

**Files:**

- Modify: `src/routes/rooms/[name]/history/+page.svelte`
- Modify: `src/routes/rooms/[name]/corps/+page.svelte`
- Modify: `src/lib/components/room/RoomHistory.svelte`

**Approach:**

- History page: `RoomHistory` component gets `use:stagger` on its container targeting `.history-card` children. Use `ScrollTrigger.batch()` pattern via `$effect` for long lists (could be 30+ cards). VP scores (`.score-pts`) and ELO deltas (`.score-elo`) get `use:counter`.
- Corps page: `RoomCorpStats` component already has stagger from Unit 3. The full page just needs the page title to animate in.
- For very long lists, consider `ScrollTrigger.batch()` instead of individual triggers per card.

**Patterns to follow:**

- `RoomHistory` renders `.history-card` articles in a grid
- `RoomCorpStats` renders a `<table>` — stagger on `<tr>` rows

**Test scenarios:**

- Scrolling through 30 history cards triggers batched entrance animations
- VP scores tick up in each card as it enters viewport
- Corps table rows stagger in

**Verification:**

- Long lists animate smoothly without jank
- All numbers reach their correct final values
- e2e tests pass

## System-Wide Impact

- **New dependency**: `gsap` (~25KB gzipped) added to client bundle. Every page loads it.
- **SSR safety**: All GSAP code guarded with `browser` check. Build must not crash.
- **Route navigation**: `afterNavigate` in root layout refreshes ScrollTrigger positions. All actions clean up via `destroy()`.
- **Existing CSS animations**: Looping animations (glow, blink, flicker, scan) untouched. Only entrance `fadeSlideUp` replaced.
- **e2e tests**: Animations don't break test assertions since Playwright waits for elements to be visible. The `waitForURL` and `toContainText` assertions work post-animation.

## Risks & Dependencies

- **GSAP license**: Free for non-commercial use. ScrollTrigger is included in the free tier. No Club GreenSock needed.
- **Mobile performance**: GSAP animations are GPU-composited (`transform` + `opacity` only), but many simultaneous ScrollTriggers on long pages could be heavy on low-end devices. Mitigation: `ScrollTrigger.batch()` for long lists, `once: true` to detach after firing.
- **FOUC risk**: Using `gsap.from()` means elements start at their natural position. If GSAP fails to load, content is still visible and correct. No flash of invisible content.

## Sources & References

- **Origin document:** [docs/brainstorms/2026-03-31-animation-overhaul-requirements.md](docs/brainstorms/2026-03-31-animation-overhaul-requirements.md)
- GSAP + Svelte 5: [DEV Community — Jasper Clarke](https://dev.to/jasper-clarke/integrating-svelte-5-with-gsap-3-54no)
- GSAP ScrollTrigger cleanup: [GSAP Forum — SvelteKit route changes](https://gsap.com/community/forums/topic/40926-sveltekit-2-svelte-5-gsap-stuck-on-scrolltrigger-not-working-as-expected-after-route-change/)
- GSAP framework guide: [gsap.com/resources/frameworks](https://gsap.com/resources/frameworks)
- Related code: `src/routes/+page.svelte`, `src/lib/components/room/RoomLeaderboard.svelte`
