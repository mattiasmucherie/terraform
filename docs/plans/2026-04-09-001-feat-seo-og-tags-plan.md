---
title: Add SEO & Open Graph meta tags to home page
type: feat
status: completed
date: 2026-04-09
origin: docs/brainstorms/2026-04-09-seo-og-tags-requirements.md
---

# feat: Add SEO & Open Graph meta tags to home page

## Overview

Add SEO meta tags and Open Graph/Twitter Card social preview tags to the Terraranking home page. When someone shares `https://terraranking.mucherie.com/` in Discord, Slack, or iMessage, it should unfurl with the app title, description, and a branded image.

Scope is home page only — room pages are password-gated and provide no SEO value (see origin).

## Acceptance Criteria

- [ ] `<title>` updated to `Terraranking — Track your conquest of Mars`
- [ ] `<meta name="description">` with ~150-char summary
- [ ] `og:title`, `og:description`, `og:type`, `og:url`, `og:image` (1200×630), `og:image:width/height` present
- [ ] `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image` present
- [ ] `<link rel="canonical">` pointing to `https://terraranking.mucherie.com/`
- [ ] Static OG image exists at `/static/og-image.png` (1200×630 px, ≤300 KB)
- [ ] Pasting URL in Discord/Slack renders the image and description

## Implementation

### Step 1 — Create the OG image

Create `static/og-image.png` (1200×630 px).

**Approach A — Figma/manual (recommended for design fidelity):**
Export a 1200×630 frame from Figma using the plasma terminal palette:
- Background: `#140d09` with the hexagon SVG texture
- Radial orange glow overlay (match hero `::before`)
- "TERRARANKING" in Space Grotesk 700, ~80px, color `#ff9062`
- Tagline: "Track your conquest of Mars" in Space Grotesk 400, ~36px, color `#feede7`
- Optional: Mars landscape SVG (`/static/illustrations/mars-landscape.svg`) as right-side accent

**Approach B — node script (automated, good-enough):**
Add a `scripts/generate-og.mjs` that uses `sharp` + `@resvg/resvg-js` to composite the SVG background onto a colored canvas and render text. Run once: `node scripts/generate-og.mjs`.

Either way, the output is a single committed PNG at `static/og-image.png`.

### Step 2 — Expand `<svelte:head>` in `src/routes/+page.svelte`

**File:** `src/routes/+page.svelte` — lines 12-14 (current head block)

Replace:
```svelte
<svelte:head>
  <title>Terraranking</title>
</svelte:head>
```

With:
```svelte
<svelte:head>
  <title>Terraranking — Track your conquest of Mars</title>
  <meta name="description" content="Log Terraforming Mars games, track ELO rankings, and watch the red planet turn green — one session at a time." />
  <link rel="canonical" href="https://terraranking.mucherie.com/" />

  <!-- Open Graph -->
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://terraranking.mucherie.com/" />
  <meta property="og:title" content="Terraranking — Track your conquest of Mars" />
  <meta property="og:description" content="Log Terraforming Mars games, track ELO rankings, and watch the red planet turn green — one session at a time." />
  <meta property="og:image" content="https://terraranking.mucherie.com/og-image.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:site_name" content="Terraranking" />

  <!-- Twitter / X -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="Terraranking — Track your conquest of Mars" />
  <meta name="twitter:description" content="Log Terraforming Mars games, track ELO rankings, and watch the red planet turn green — one session at a time." />
  <meta name="twitter:image" content="https://terraranking.mucherie.com/og-image.png" />
</svelte:head>
```

### Step 3 — Verify

- Use [opengraph.xyz](https://www.opengraph.xyz) or paste URL into Discord DM to verify unfurling
- Check `<title>` and `<meta description>` in browser devtools → Elements → `<head>`

## Technical Notes

- SvelteKit merges `<svelte:head>` from layout + page — page tags win on name collision. No changes needed to `+layout.svelte`.
- `og:image` **must be an absolute URL** — relative paths are ignored by crawlers and social platforms.
- `app.html` has a static `<title>Terraranking</title>` fallback — leave it as-is, SvelteKit replaces it post-hydration.
- OG images: PNG preferred over SVG (SVGs not rendered by most social crawlers).

## Dependencies / Risks

- OG image must be deployed before tags go live (broken image reference = no preview)
- Approach B requires `sharp` and `@resvg/resvg-js` dev dependencies (not yet in package.json)

## Sources

- **Origin document:** [docs/brainstorms/2026-04-09-seo-og-tags-requirements.md](../brainstorms/2026-04-09-seo-og-tags-requirements.md) — home-page-only scope, static image, both SEO + social preview goals
- `src/routes/+page.svelte:12` — existing `<svelte:head>` to expand
- `static/illustrations/mars-landscape.svg` — asset for OG image composition
