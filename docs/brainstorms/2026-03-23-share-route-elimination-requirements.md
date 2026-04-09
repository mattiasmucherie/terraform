---
date: 2026-03-23
topic: share-route-elimination
---

# Share Route Elimination

## Problem Frame

Every room feature ships twice: once in `(app)/rooms/[id]/` (authenticated) and once in `share/[token]/` (public read-only). The two routes are already drifting — the share view is missing the `eloMode` badge, uses different HTML elements, and returns a stripped-down data shape. Every future feature (rival pairing stats, guest management, etc.) will require two PRs or silently regress the share view. The carrying cost compounds with every new addition.

## Requirements

- R1. Both load functions return the same data shape: full `room` object, unified `member` fields, `readOnly: boolean`, and a `roomPath` string (precomputed base path for hrefs — `/rooms/${id}` or `/share/${token}`).
- R2. Display-only sections are extracted to shared components in `$lib/components/room/` and imported by both route shells.
- R3. Owner-only UI (invite, add guest, ELO mode toggle, delete latest game, share link generation) is conditionally rendered using `isOwner` and `readOnly` flags — never shown in the share view.
- R4. All three page surfaces are refactored: main room page, `corps/`, and `history/`.
- R5. The `games/` sub-route (log form) remains exclusively under `(app)` — no read-only equivalent is needed or planned.

## Success Criteria

- Adding a new display feature (e.g., rival pairing stats section) requires editing one shared component file. Neither `(app)` nor `share/` route files need to change.
- The share view renders visually and functionally identically to today after the refactor (no user-visible regression).
- `corps/` and `history/` sub-routes under `share/[token]/` use the same component files as their `(app)` counterparts.

## Scope Boundaries

- Server-side auth logic stays separate: token lookup vs. membership check are genuinely different and stay in their respective `+page.server.ts` files.
- No user-visible behavior changes — this is a pure developer-experience refactor.
- `games/` (log form) is out of scope; it has no share equivalent and needs none.
- No changes to URL structure or SvelteKit route group organization.

## Key Decisions

- **Option B (aligned data shapes + shared components):** The share load function is updated to return the same shape as the app load function — full `room` row, consistent member fields. This is the correct long-term move; shared components that consume a unified shape means features truly ship once.
- **`roomPath` over raw ID/token:** Both load functions return a precomputed `roomPath` string so components can build hrefs without knowing whether they're in the app or share context.
- **`readOnly: boolean` drives conditional rendering:** Owner-only sections are hidden via `{#if !readOnly && isOwner}` — no route-specific logic leaks into components.
- **Component granularity:** One component per major page section (leaderboard, stats/corps, game history, maps) rather than one mega-component per page. Keeps components individually importable and testable.

## Dependencies / Assumptions

- The share view's `+layout.svelte` stays in place — it provides the public-facing frame (no nav, no auth UI). Shared components must work inside either layout.
- Existing CSS in `+page.svelte` files will be migrated into the shared components. The two files currently share ~90% of styles.

## Outstanding Questions

### Resolve Before Planning

_(none)_

### Deferred to Planning

- [Affects R2][Technical] Does each sub-route (`corps/`, `history/`) need its own `readOnly` + `roomPath` passed from the load, or can these be inherited from a shared layout that resolves them once?
- [Affects R4][Needs research] Do the `corps/` and `history/` share sub-route load functions return a different shape than their `(app)` counterparts, similar to the main page divergence?
- [Affects R1][Technical] The share load currently returns `roomName` (string) instead of a full `room` object — does anything in the share layout reference `room.shareToken` or other fields that would be newly exposed?

## Next Steps

→ `/ce:plan` for structured implementation planning
