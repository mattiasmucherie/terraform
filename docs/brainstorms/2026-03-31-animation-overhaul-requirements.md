---
date: 2026-03-31
topic: animation-overhaul
---

# Animation Overhaul — Spice to 11

## Problem Frame

The app feels static and lifeless across most pages. The dashboard has some atmosphere (honeycomb bg, scanline, card entrance animations) but room pages, game log, history, and corp stats are flat. The design system ("Plasma Terminal") has strong visual identity but no motion layer. Need GSAP-powered animations everywhere — sci-fi HUD baseline with playful game-energy for stats and results.

## Requirements

- R1. **GSAP integration** — install GSAP with ScrollTrigger plugin. Create a reusable animation utility/action for common patterns (staggered reveal, counter, fade-in).
- R2. **Number counters** — ELO ratings, game counts, VP scores, member counts all animate from 0 to their value when they enter the viewport. Leaderboard ELO numbers tick up. Dashboard room card stats count up. History card VP scores animate.
- R3. **Staggered section reveals** — on every page, sections (leaderboard, corp stats, map stats, history, forms) cascade in one after another on page load. Each section slides up ~20px and fades in with a staggered delay (~100ms between sections).
- R4. **Scroll-triggered animations** — content below the fold animates in as you scroll to it. Sections that start off-screen slide up and fade in when 80% visible. One-shot (don't re-trigger on scroll back).
- R5. **Dashboard enhancements** — room cards: enhance existing stagger with GSAP for smoother easing. Command terminal panel: slide in from below with a slight delay after cards.
- R6. **Room page animations** — leaderboard rows stagger in. ELO chart fades in after leaderboard. Corp/map/history sections scroll-triggered. Player stat expansion animates height smoothly.
- R7. **Game log form** — player rows stagger in on load. ELO preview numbers animate when they change (quick tick to new value).
- R8. **History page** — game cards stagger in. VP scores in each card tick up from 0.
- R9. **Corps page** — stat table rows stagger in with scroll trigger.

## Success Criteria

- Every page has visible motion on load (nothing appears instantly/statically)
- Numbers feel alive — they tick up, not just appear
- Scrolling reveals content progressively, not all-at-once
- The app feels like a living control room display booting up
- Performance: animations at 60fps, no jank on mobile

## Scope Boundaries

- No page transition animations (between routes)
- No sound effects
- No particle effects or confetti
- No canvas/WebGL — keep it DOM-based with GSAP
- No changes to the existing design tokens or color scheme

## Key Decisions

- **GSAP over CSS**: GSAP provides ScrollTrigger, number counters, staggered timelines, and spring physics that CSS can't match. Worth the ~25KB dependency for the ambition level.
- **Sci-fi HUD + game energy**: Martian industrial feel for navigation/layout animations, playful number counters for stats/scores.
- **One-shot scroll triggers**: Sections animate in once when scrolled to. Don't replay on scroll-back (avoids distraction).

## Outstanding Questions

### Resolve Before Planning

(none)

### Deferred to Planning

- [Affects R1][Technical] Best pattern for GSAP in SvelteKit — Svelte actions, onMount in components, or a shared utility
- [Affects R4][Technical] ScrollTrigger cleanup on route navigation to avoid memory leaks
- [Affects R2][Technical] Number counter approach — GSAP's built-in counter vs CountUp.js vs custom tween

## Next Steps

→ `/ce:plan` for structured implementation planning
