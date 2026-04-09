---
title: 'refactor: Unified share/app room components'
type: refactor
status: completed
date: 2026-03-23
origin: docs/brainstorms/2026-03-23-share-route-elimination-requirements.md
---

# refactor: Unified share/app room components

## Overview

Extract room display sections into shared components in `$lib/components/room/` and align the data shapes of all six route load functions (3 app + 3 share) so both routes consume the same component code. Adding a new display feature will require editing one file instead of two. No user-visible changes. (see origin: docs/brainstorms/2026-03-23-share-route-elimination-requirements.md)

## Problem Statement / Motivation

Every room feature ships twice. The `(app)/rooms/[id]/` and `share/[token]/` routes are already drifting — the share view is missing the `eloMode` badge, uses `<article>` where app uses `<div>`, and returns a stripped-down load shape. The drift worsens with every new feature. Rival pairing stats, guest management, or any future display addition would require two PRs and risk silent regression. (see origin: docs/brainstorms/2026-03-23-share-route-elimination-requirements.md)

## Proposed Solution

Two parallel changes:

1. **Align load function return shapes.** All six `+page.server.ts` files return `room` (full object), `roomPath` (precomputed string), and `readOnly: boolean`. Share sub-routes also align game shape (spread `...g` instead of explicit field pick).

2. **Extract shared display components.** Four components in `$lib/components/room/`. Both route trees import them. Sub-route `.svelte` files shrink to ~10–15 lines each.

## Technical Approach

### Resolved Deferred Questions

- **Layout inheritance:** `share/[token]/+layout.svelte` is data-blind (no load function, receives only `children`). `readOnly` and `roomPath` must come from each sub-route's own load function — no layout-level data sharing is possible or needed.
- **Sub-route shape divergence confirmed:** `corps/` and `history/` share loads return `{ roomName, token, ... }` just like the main page. All three need the same shape alignment.
- **Layout safety:** `share/[token]/+layout.svelte` references no page data. Returning a full `room` object in share loads is safe and won't conflict.
- **CSS:** Corps and history sub-page CSS is identical between share and app. No CSS migration needed for sub-routes — it stays in the sub-page files or migrates to the component as-is.

### Load Shape Changes

**All share/ load functions change from:**

```
{ roomName: string, token: string, ... }
```

**To:**

```
{ room: foundRoom, roomPath: `/share/${token}`, readOnly: true, isOwner: false, ... }
```

**All (app)/ load functions add:**

```
roomPath: `/rooms/${roomId}`, readOnly: false
```

(All other existing fields stay as-is.)

**History load alignment:** `share/[token]/history/+page.server.ts` currently returns games as `{ id, playedAt, map, scores }` explicit pick. Change to spread `...g` to match app shape.

### Shared Component API

**`$lib/components/room/RoomLeaderboard.svelte`**

```typescript
// Props
{ members, playerStats, chartData, room, readOnly: boolean, isOwner: boolean, roomPath: string }
```

Contains: leaderboard table, ELO chart, ELO mode badge (hidden in read-only). Used on main page only.

**`$lib/components/room/RoomCorpStats.svelte`**

```typescript
// Props
{ corpStats, totalCorps?: number, roomPath: string, preview?: boolean }
// preview=true: show top 3 rows + "ALL CORPS →" link
// preview=false: show full table (used on corps sub-page)
```

Used on: main page (preview) + `corps/` sub-page (full).

**`$lib/components/room/RoomHistory.svelte`**

```typescript
// Props
{ games, totalGames?: number, roomPath: string, readOnly: boolean, isOwner: boolean, preview?: boolean }
// preview=true: top 5 + "ALL GAMES →" link + delete button (when !readOnly && isOwner)
// preview=false: full list (used on history sub-page)
```

History cards use `<article>` (share already used this; adopt it). Used on: main page (preview) + `history/` sub-page (full).

**`$lib/components/room/RoomMapStats.svelte`**

```typescript
// Props
{
	mapStats;
}
```

Used on: main page only. No preview/full split needed (map table already self-contained).

### Route Shell Changes After Refactor

**`(app)/rooms/[id]/+page.svelte`** — thin wrapper:

- Imports all 4 components
- Renders owner-only sections inline (invite form, add guest form, ELO mode toggle, share link — these remain in the route shell since they involve form actions specific to `(app)`)
- Passes `roomPath`, `readOnly=false`, `isOwner` to components

**`share/[token]/+page.svelte`** — very thin wrapper:

- Imports all 4 components, passes `readOnly=true`, `isOwner=false`
- No owner sections
- ~25–30 lines total

**`(app)/rooms/[id]/corps/+page.svelte`**:

- Imports `RoomCorpStats`, passes `preview=false`
- ~12 lines

**`share/[token]/corps/+page.svelte`**:

- Same as above
- ~10 lines

**`(app)/rooms/[id]/history/+page.svelte`** and **`share/[token]/history/+page.svelte`**:

- Same pattern as corps

### CSS Strategy

- Sub-route CSS: **byte-for-byte identical** between share and app → migrate into the shared component file as scoped styles.
- Main page CSS: ~90% shared between share and app → migrate shared styles into components; owner-only styles (invite form, share link, ELO mode toggle) stay in `(app)/rooms/[id]/+page.svelte`.
- `resolve()` from `$app/paths`: currently used in app sub-routes for hrefs. With `roomPath` as a prop, components use `{roomPath}/corps` directly — no `resolve()` needed in shared components.

## Acceptance Criteria

- [ ] R1: All 6 load functions return `room` (full object), `roomPath`, and `readOnly: boolean`. No load function returns `roomName` or `token` as top-level keys.
- [ ] R2: Four shared components exist in `src/lib/components/room/`. Each component renders identically in both share and app contexts.
- [ ] R3: Owner-only sections (invite, add guest, ELO mode, delete game, share link) never render when `readOnly=true`. Verified by checking share view shows none of them.
- [ ] R4: All three surfaces refactored: main page, `corps/`, `history/` — for both (app) and share routes (6 files total for load functions + 6 svelte files).
- [ ] R5: `games/` route untouched.
- [ ] No user-visible regression: share view renders identically to pre-refactor (same sections, same data, same styling).
- [ ] Adding a new display section requires editing one component file. Neither (app) nor share route server/svelte files need to change.

## Files Changed

| File                                                  | Change                                                            |
| ----------------------------------------------------- | ----------------------------------------------------------------- |
| `src/lib/components/room/RoomLeaderboard.svelte`      | **NEW** — leaderboard + chart + mode badge                        |
| `src/lib/components/room/RoomCorpStats.svelte`        | **NEW** — corps table (preview + full mode)                       |
| `src/lib/components/room/RoomHistory.svelte`          | **NEW** — history cards (preview + full mode)                     |
| `src/lib/components/room/RoomMapStats.svelte`         | **NEW** — maps table                                              |
| `src/routes/(app)/rooms/[id]/+page.server.ts`         | Add `roomPath`, `readOnly: false` to return                       |
| `src/routes/(app)/rooms/[id]/+page.svelte`            | Import shared components; keep owner-only sections inline         |
| `src/routes/(app)/rooms/[id]/corps/+page.server.ts`   | Add `roomPath`, `readOnly: false`                                 |
| `src/routes/(app)/rooms/[id]/corps/+page.svelte`      | Replace with thin wrapper using `RoomCorpStats`                   |
| `src/routes/(app)/rooms/[id]/history/+page.server.ts` | Add `roomPath`, `readOnly: false`                                 |
| `src/routes/(app)/rooms/[id]/history/+page.svelte`    | Replace with thin wrapper using `RoomHistory`                     |
| `src/routes/share/[token]/+page.server.ts`            | Return `room`, `roomPath`, `readOnly: true`; expand member fields |
| `src/routes/share/[token]/+page.svelte`               | Replace with thin wrapper; no owner sections                      |
| `src/routes/share/[token]/corps/+page.server.ts`      | Return `room`, `roomPath`, `readOnly: true`                       |
| `src/routes/share/[token]/corps/+page.svelte`         | Replace with thin wrapper using `RoomCorpStats`                   |
| `src/routes/share/[token]/history/+page.server.ts`    | Return `room`, `roomPath`, `readOnly: true`; spread game shape    |
| `src/routes/share/[token]/history/+page.svelte`       | Replace with thin wrapper using `RoomHistory`                     |

## Dependencies & Risks

- **No schema changes.** Pure UI/load refactor.
- **Risk: CSS regression.** Main page CSS is large and split between shared and owner-only sections. Careful migration; verify share view visually after refactor.
- **Risk: `$app/paths` `resolve()` removal.** Sub-routes currently use `resolve()` for hrefs. With `roomPath` as a prop, this is no longer needed in components — but ensure no lingering `resolve()` calls remain.
- **Risk: ELO chart.** `EloChart.svelte` is already a standalone component at `$lib/EloChart.svelte`. `RoomLeaderboard` will import it — verify the import path works from `$lib/components/room/`.
- **No deployment steps** required (no DB changes).

## Sources & References

### Origin

- **Origin document:** [docs/brainstorms/2026-03-23-share-route-elimination-requirements.md](../brainstorms/2026-03-23-share-route-elimination-requirements.md)
  Key decisions carried forward: Option B (aligned shapes + shared components); `roomPath` over raw ID/token; `readOnly` flag drives conditional rendering; one component per major page section.

### Internal References

- Share layout (data-blind): `src/routes/share/[token]/+layout.svelte`
- Share main load (shape to change): `src/routes/share/[token]/+page.server.ts`
- App main load (shape to extend): `src/routes/(app)/rooms/[id]/+page.server.ts`
- Existing standalone component to reuse: `src/lib/EloChart.svelte`
- Sub-route CSS (identical, migrate as-is): `src/routes/share/[token]/corps/+page.svelte`, `src/routes/share/[token]/history/+page.svelte`

## Unresolved Questions

- Does `src/routes/(app)/rooms/[id]/+page.svelte` use `resolve()` from `$app/paths` for hrefs in the main page (not just sub-routes)? Verify during implementation — if yes, replace with `{data.roomPath}/corps` etc.
