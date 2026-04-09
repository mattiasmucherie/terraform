---
title: sveltekit-seo-og-meta-tags-setup
category: integration-issues
date: 2026-04-09
tags:
  - sveltekit
  - seo
  - open-graph
  - meta-tags
  - playwright
  - og-image
  - social-preview
  - svelte5
  - typescript
problem_type: seo_setup
component: src/routes/+page.svelte
symptoms:
  - no social preview when sharing URL in Discord or Slack
  - missing OG meta tags in page source
  - no search engine description or canonical URL
  - no og:image for link unfurling
solution_summary: Added full OG/Twitter/canonical meta tags to +page.svelte and generated a static 1200x630 og-image.png via a Playwright screenshot script reusing the existing @playwright/test devDependency.
---

# SEO & Open Graph image in SvelteKit (Playwright-based generation)

## Problem

The Terraranking home page had no SEO or social preview metadata. Pasting the URL into Discord, Slack, or iMessage produced no unfurl. Search engines had nothing to index beyond the bare `<title>`.

## Root Cause

No `<meta>` tags beyond `<title>` had been added to `+page.svelte`, and no OG image existed in `static/`.

## Solution

### 1. SEO meta tags in `src/routes/+page.svelte`

Expanded the existing `<svelte:head>` block with title, description, canonical URL, Open Graph, and Twitter Card tags. All image and URL values are absolute.

```svelte
<svelte:head>
	<title>Terraranking — Track your conquest of Mars</title>
	<meta
		name="description"
		content="Log Terraforming Mars games, track ELO rankings, and watch the red planet turn green — one session at a time."
	/>
	<link rel="canonical" href="https://terraranking.mucherie.com/" />

	<!-- Open Graph -->
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://terraranking.mucherie.com/" />
	<meta property="og:site_name" content="Terraranking" />
	<meta property="og:title" content="Terraranking — Track your conquest of Mars" />
	<meta
		property="og:description"
		content="Log Terraforming Mars games, track ELO rankings, and watch the red planet turn green — one session at a time."
	/>
	<meta property="og:image" content="https://terraranking.mucherie.com/og-image.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />

	<!-- Twitter / X -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="Terraranking — Track your conquest of Mars" />
	<meta
		name="twitter:description"
		content="Log Terraforming Mars games, track ELO rankings, and watch the red planet turn green — one session at a time."
	/>
	<meta name="twitter:image" content="https://terraranking.mucherie.com/og-image.png" />
</svelte:head>
```

### 2. Static OG image — zero new packages

**Key insight:** `@playwright/test` was already a devDependency for e2e tests. Playwright installs a Chromium binary alongside itself, so the same browser can render a custom HTML page and screenshot it — no extra `npm install` needed.

Script: `scripts/generate-og.mjs` — run once with `node scripts/generate-og.mjs`

```js
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.resolve(__dirname, '../static/og-image.png');

// Inline the SVG as a data URI — Chromium can't load /static/ without a server
const marsLandscapeSvg = fs.readFileSync(
	path.resolve(__dirname, '../static/illustrations/mars-landscape.svg'),
	'utf8'
);
const marsDataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(marsLandscapeSvg)}`;

const html = `<!DOCTYPE html><html><head>
  <meta charset="utf-8" />
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;700&display=swap" rel="stylesheet" />
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { width: 1200px; height: 630px; overflow: hidden;
           background-color: #140d09; font-family: "Space Grotesk", sans-serif; }
    /* ... design-token styles */
  </style>
</head><body>
  <img src="${marsDataUri}" alt="" />
  <h1>Terraranking</h1>
  <p>Track your conquest of Mars…</p>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(html, { waitUntil: 'networkidle' }); // wait for Google Fonts
await page.screenshot({ path: outPath, type: 'png' });
await browser.close();
```

`waitUntil: "networkidle"` is critical — it lets the Google Fonts request complete so Space Grotesk renders correctly before the screenshot.

The resulting PNG is committed to `static/og-image.png` and served as a SvelteKit static asset.

## Prevention / Best Practices

### OG image rules

- **Absolute URL only.** `og:image` must be a full `https://` URL — relative paths are silently ignored by crawlers.
- **PNG, not SVG.** Social crawlers (Discord, Slack, iMessage, Twitter/X) do not render SVG. Always rasterise.
- **1200×630 px.** The de-facto standard; narrower images are letterboxed or cropped.
- **Under 300 KB.** Large images time out during crawler fetch → missing preview. Compress with `pngquant` or `squoosh`.
- **Include explicit dimensions** (`og:image:width`, `og:image:height`). Without them crawlers must download first to measure, which often results in no preview.

### SvelteKit `<svelte:head>` behaviour

- SvelteKit **merges** `<svelte:head>` from layout + page; page tags **override** layout on name/property collision.
- Place universal tags (favicon, viewport) in `+layout.svelte`. Place page-specific tags (`og:*`, `twitter:*`, `<title>`, `canonical`) in the page component.
- `app.html` `<title>` is a server-rendered fallback — leave it; SvelteKit replaces it post-hydration.
- Don't duplicate `og:title` in both layout and page.

### When to regenerate the OG image

Regenerate and redeploy `static/og-image.png` when:

- App name or tagline copy changes
- Primary brand colour, typeface, or logo changes
- Hero illustration/background changes (e.g. plasma terminal redesign)
- The production domain changes (absolute URL in tag must match)

Treat design changes that affect the hero as a trigger to run `node scripts/generate-og.mjs` and commit the updated PNG.

### Verifying social previews

| Tool                                       | Notes                                                                                          |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| [opengraph.xyz](https://www.opengraph.xyz) | Full preview render; shows exactly what Discord/Slack will show                                |
| Discord DM (paste URL)                     | Real-world smoke test; Discord caches aggressively — append `?v=2` to bust cache on first test |
| LinkedIn Post Inspector                    | `https://www.linkedin.com/post-inspector/` — re-crawls and clears LinkedIn cache               |
| Browser devtools                           | Elements → `<head>` confirms tags are present after hydration                                  |

Always test **after deploy** — crawlers can't reach `localhost`.

### Pitfalls

- **Relative `og:image` URL** → silently ignored; always use `https://`
- **Deploying tags before the image** → `404` image = no preview; commit the PNG first
- **SVG as OG image** → works in browsers, not in social crawlers
- **Testing on localhost** → crawlers can't reach it; use deployed URL or ngrok
- **Forgetting Discord cache** → append `?v=2` to bust; revert before sharing publicly
- **Missing `twitter:card`** → Twitter/X falls back to tiny thumbnail regardless of `og:image` size
- **`og:url` mismatch** → should exactly match canonical URL

## Related

- Implementation plan: `docs/plans/2026-04-09-001-feat-seo-og-tags-plan.md`
- Requirements: `docs/brainstorms/2026-04-09-seo-og-tags-requirements.md`
- Favicon/title prior art: `docs/brainstorms/2026-04-02-favicon-and-title-requirements.md` (note: that doc's scope boundary "No OG tags" reflects its historical scope, not current project state)
