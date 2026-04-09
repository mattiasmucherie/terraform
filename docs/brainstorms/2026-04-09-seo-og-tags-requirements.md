---
date: 2026-04-09
topic: seo-og-tags
---

# SEO & Social Preview Tags

## Problem Frame

When someone shares the Terraranking link in Discord/Slack/iMessage, it unfurls with no image or useful description. The home page also lacks metadata for search engine indexing. Both hurt discoverability and shareability.

## Requirements

- R1. Home page (`/`) has a `<title>` tag: `Terraranking — Track your conquest of Mars`
- R2. Home page has `<meta name="description">` summarizing the app (~150 chars)
- R3. Home page has Open Graph tags: `og:title`, `og:description`, `og:image`, `og:url`, `og:type`
- R4. Home page has Twitter/X Card tags: `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`
- R5. A static OG image exists at `/static/og-image.png` (1200×630px) matching the plasma terminal aesthetic — dark background, orange primary color, app name, Mars tagline
- R6. Canonical URL tag points to `https://terraranking.mucherie.com/`

## Success Criteria

- Pasting the URL in Discord/Slack shows the title, description, and OG image
- Google Search Console shows the page indexed with a description snippet
- No broken image references in OG tags

## Scope Boundaries

- Room pages (`/rooms/[name]`) are excluded — password-protected, no SEO value
- No dynamic OG image generation
- No sitemap or robots.txt in this iteration (low value for a single public page)

## Key Decisions

- Static OG image: low complexity, no server overhead, fits the single-public-page scope
- Home page only: room pages are private/gated, indexing them would be useless

## Outstanding Questions

### Deferred to Planning

- [Affects R5][Needs research] Best approach for creating the static OG image — generate programmatically via a script, or provide a spec for the user to create manually in Figma
- [Affects R5][Technical] Should the image be generated to match design tokens exactly (colors, font) or is a close approximation acceptable?

## Next Steps

→ `/ce:plan` for structured implementation planning
