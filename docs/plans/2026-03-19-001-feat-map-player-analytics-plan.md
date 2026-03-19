---
title: "feat: Add Map Analytics + Expandable Player Stats"
type: feat
status: completed
date: 2026-03-19
origin: docs/brainstorms/2026-03-19-analytics-share-page-requirements.md
---

# feat: Add Map Analytics + Expandable Player Stats

## Overview

Two analytics additions to both the private room page and public share page:

1. **Expandable leaderboard rows** — tapping a player reveals win rate, games played, favorite corp, and best corp inline.
2. **MAPS section** — a new table showing each map played with counts, the top-winning player, and the top-winning corp.

All data is already fetched. No schema changes. No new DB queries.

(see origin: docs/brainstorms/2026-03-19-analytics-share-page-requirements.md)

## Problem Statement

`game.map` and `gameScore.corporation` are logged but `computeCorpStats` is the only aggregation function. Players have no per-person stats surface, and map data is entirely invisible. Both gaps are zero-collection — the data is already there.

## Proposed Solution

Add two pure lib functions following the `computeCorpStats` pattern, call them in both server loaders, and update both Svelte pages.

## Files

### New files
- `src/lib/playerStats.ts` — `computePlayerStats(scores)`
- `src/lib/mapStats.ts` — `computeMapStats(games, scores, members)`

### Modified files
- `src/routes/share/[token]/+page.server.ts`
- `src/routes/(app)/rooms/[id]/+page.server.ts`
- `src/routes/share/[token]/+page.svelte`
- `src/routes/(app)/rooms/[id]/+page.svelte`

---

## Implementation Steps

### Step 1 — `src/lib/playerStats.ts`

```ts
type Score = { gameId: string; memberId: string; points: number; corporation: string | null }

export type PlayerStat = {
  memberId: string
  played: number
  winRate: number        // 0–100, rounded
  favCorp: string | null // most-played corp; null if no corps logged
  bestCorp: string | null // corp with highest win rate (MIN_PLAYS); null if none qualify
}

const MIN_CORP_PLAYS = 2  // matches corpStats.ts

export function computePlayerStats(scores: Score[]): PlayerStat[]
```

**Algorithm:**

1. Build `gameMaxPoints: Map<gameId, number>` — single pass over all scores, same as `computeCorpStats`.
2. Group scores by `memberId`.
3. For each member group:
   - `played` = scores.length
   - `wins` = scores where `points >= gameMaxPoints.get(gameId)` (joint-win rule, matches `computeCorpStats`)
   - `winRate` = `played > 0 ? Math.round(wins / played * 100) : 0`
   - `favCorp`: group non-null corps by name → pick highest count; tie-break: alphabetical first
   - `bestCorp`: for each corp with ≥ `MIN_CORP_PLAYS` in this member's scores, compute win rate → pick highest; tie-break: alphabetical first; null if none qualify
4. Skip members not appearing in scores (zero-game members produce no entry).
5. Return `PlayerStat[]` — order doesn't matter (component looks up by `memberId`).

---

### Step 2 — `src/lib/mapStats.ts`

```ts
type Score = { gameId: string; memberId: string; points: number; corporation: string | null }
type Game  = { id: string; map: string | null }
type Member = { id: string; displayName: string }

export type MapStat = {
  map: string
  played: number
  topPlayer: string | null  // displayName of player with most wins on this map
  topCorp: string | null    // corp with most wins on this map
}

export function computeMapStats(games: Game[], scores: Score[], members: Member[]): MapStat[]
```

**Algorithm:**

1. Build `gameIdToMap: Map<gameId, string>` — only for games where `map` is non-null. If empty, return `[]`.
2. Build `gameMaxPoints: Map<gameId, number>` — same single-pass pattern.
3. Build `memberById: Map<id, displayName>` from `members`.
4. For each map value, accumulate:
   - `played`: count of distinct gameIds with that map
   - `wins per memberId`: count games where member `points >= gameMaxPoints` for games on this map
   - `wins per corporation`: same, using `score.corporation` (skip null)
5. For each map:
   - `topPlayer`: memberId with highest win count → resolve to `displayName`; tie-break: alphabetical by displayName; null if no wins recorded
   - `topCorp`: corp name with highest win count; tie-break: alphabetical; null if no corps logged on this map
6. Return sorted by `played` DESC, then `map` alphabetical.

---

### Step 3 — Update `src/routes/share/[token]/+page.server.ts`

```ts
import { computePlayerStats } from "$lib/playerStats"
import { computeMapStats } from "$lib/mapStats"
```

After the existing `computeCorpStats` call, add:

```ts
const playerStats = computePlayerStats(allScores)
const mapStats = computeMapStats(games, allScores, members)
```

`allScores` on the share page is already scoped to the room's games via `inArray`.

Add `playerStats` and `mapStats` to the return object.

The `members` array passed to `computeMapStats` must already have `displayName` resolved (it does — the share loader computes `displayName: m.guestName ?? m.name ?? "?"`).

---

### Step 4 — Update `src/routes/(app)/rooms/[id]/+page.server.ts`

```ts
import { computePlayerStats } from "$lib/playerStats"
import { computeMapStats } from "$lib/mapStats"
```

The room loader fetches `allScores` without a DB filter but then filters in-memory using `gameIdSet`. Pass the filtered set to both new functions, matching how `computeCorpStats` is called:

```ts
const filteredScores = allScores.filter(s => gameIdSet.has(s.gameId))
// existing: const corpStats = computeCorpStats(filteredScores)
const playerStats = computePlayerStats(filteredScores)
const mapStats = computeMapStats(games, filteredScores, members)
```

Add `playerStats` and `mapStats` to the return object.

---

### Step 5 — Update `src/routes/share/[token]/+page.svelte`

#### 5a. Script block — add expand state

```ts
let openRows = $state(new Set<string>())

function toggleRow(id: string) {
  const next = new Set(openRows)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  openRows = next
}
```

#### 5b. Leaderboard — make rows expandable

Replace the existing `<li class="lb-row">` with:

```svelte
{#each ranked as member, i (member.id)}
  {@const stat = data.playerStats.find(p => p.memberId === member.id)}
  <li class="lb-row" class:expanded={openRows.has(member.id)}>
    <button class="lb-main" onclick={() => toggleRow(member.id)}>
      <span class="lb-rank" class:leader={i === 0}>{i + 1}</span>
      <div class="avatar" class:leader={i === 0}>{member.displayName[0].toUpperCase()}</div>
      <span class="lb-name">{member.displayName}</span>
      <span class="lb-elo" class:leader={i === 0}>{member.elo}</span>
      <span class="lb-chevron">{openRows.has(member.id) ? "▲" : "▼"}</span>
    </button>
    {#if openRows.has(member.id) && stat}
      <div class="lb-detail">
        <span class="lb-stat"><span class="lb-stat-val">{stat.played}</span> GAMES</span>
        <span class="lb-stat"><span class="lb-stat-val">{stat.winRate}%</span> WIN</span>
        {#if stat.favCorp}
          <span class="lb-stat"><span class="lb-stat-label">FAV</span> {stat.favCorp}</span>
        {/if}
        {#if stat.bestCorp}
          <span class="lb-stat"><span class="lb-stat-label">BEST</span> {stat.bestCorp}</span>
        {/if}
      </div>
    {/if}
  </li>
{/each}
```

**New CSS classes needed:**

```css
.lb-main {
  /* replaces the flex row that was on lb-row */
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  text-align: left;
  color: inherit;
}
@media (min-width: 640px) {
  .lb-main { gap: 0.75rem; }
}
.lb-chevron {
  font-size: 0.5rem;
  color: var(--tm-muted);
  margin-left: auto;   /* pushes to far right alongside lb-elo */
  padding-left: 0.5rem;
}
.lb-detail {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  padding: 0.5rem 0.5rem 0.5rem 3.5rem; /* indent past rank+avatar */
  border-top: 1px solid var(--tm-border);
  font-size: 0.65rem;
  color: var(--tm-muted);
  letter-spacing: 0.05em;
}
.lb-stat-val {
  font-family: Orbitron, sans-serif;
  color: var(--tm-text);
}
.lb-stat-label {
  color: var(--tm-muted);
}
```

Note: `lb-row` keeps its existing background/border styles. `lb-main` takes over as the flex container so the `<li>` can stack main row + detail panel vertically.

#### 5c. MAPS section — add after CORPORATIONS block

```svelte
{#if data.mapStats.length > 0}
<section class="section">
  <h2 class="section-heading">MAPS</h2>
  <table class="corp-table">
    <thead>
      <tr>
        <th class="corp-th corp-name-col">MAP</th>
        <th class="corp-th">PLAYED</th>
        <th class="corp-th">TOP PLAYER</th>
        <th class="corp-th">TOP CORP</th>
      </tr>
    </thead>
    <tbody>
      {#each data.mapStats as row (row.map)}
        <tr class="corp-row">
          <td class="corp-name">{row.map}</td>
          <td class="corp-cell">{row.played}</td>
          <td class="corp-cell">{row.topPlayer ?? "—"}</td>
          <td class="corp-cell">{row.topCorp ?? "—"}</td>
        </tr>
      {/each}
    </tbody>
  </table>
</section>
{/if}
```

Reuses existing `.corp-table`, `.corp-th`, `.corp-row`, `.corp-name`, `.corp-cell` classes — no new CSS needed.

Page section order: Leaderboard → ELO History → Corporations → **Maps** → History.

---

### Step 6 — Update `src/routes/(app)/rooms/[id]/+page.svelte`

Apply identical changes as Step 5 (same leaderboard expand pattern, same MAPS section). The room page already uses `$state` and `$derived` — add `openRows` state alongside existing `$state` declarations.

The room page leaderboard markup is identical to the share page — copy the same expand pattern.

---

## Technical Considerations

- **Win predicate consistency**: Both `computePlayerStats` and `computeMapStats` use `points >= gameMaxPoints` (joint-win rule), identical to `computeCorpStats`. All three functions must stay in sync if the win rule ever changes.
- **Scores scope**: The room page's `allScores` is unfiltered at the DB level. Always pass `filteredScores` (not raw `allScores`) to all three compute functions to avoid cross-room data leakage.
- **Set mutation in Svelte 5**: Direct `Set.add/delete` mutations do not trigger reactivity. Always replace with `new Set(openRows)` — see Step 5a.
- **displayName resolution**: `computeMapStats` requires members with `displayName` already resolved. Both loaders compute this before the compute calls.
- **Reuse of corp-table CSS**: The MAPS table reuses all corp-table classes. No style additions needed for the table.
- **`<button>` in `<li>`**: Valid HTML. The `<li>` acts as the accordion container; `<button>` is the interactive trigger. This is the correct accessible pattern.

## Acceptance Criteria

- [ ] R1. Tapping any leaderboard row on share or room page expands/collapses a detail panel for that player.
- [ ] R2. Detail panel shows: Win Rate, Games Played, Favorite Corp (omitted if null), Best Corp (omitted if null).
- [ ] R3. Multiple rows can be open simultaneously. No server request on expand.
- [ ] R4. MAPS section appears only when ≥1 game has a non-null map.
- [ ] R5. Maps table columns: MAP, PLAYED, TOP PLAYER, TOP CORP.
- [ ] R6. Maps table sorted by PLAYED descending.
- [ ] Both `computePlayerStats` and `computeMapStats` are pure functions with no side effects, matching the `computeCorpStats` style.
- [ ] Room page and share page behavior is identical.
- [ ] Players with 0 games have no expand panel content (handled gracefully).

## Dependencies & Risks

- **Existing `gameIdSet` filter in room loader**: must be confirmed applied before passing scores to new functions. If ever removed, cross-room data leaks silently.
- **`displayName` shape**: both loaders must resolve `displayName` before passing `members` to `computeMapStats`. If the shape ever changes, both callers break.
- **Zero-corp games**: groups not logging corporations will see no Fav/Best Corp in the panel. This is correct behavior, not a bug.

## Sources & References

- **Origin document:** [docs/brainstorms/2026-03-19-analytics-share-page-requirements.md](../brainstorms/2026-03-19-analytics-share-page-requirements.md)
  - Key decisions carried forward: expandable rows over separate section, both pages mirrored, min-2-plays threshold for bestCorp
- `src/lib/corpStats.ts` — blueprint for new lib functions (same Score input shape, same `gameMaxPoints` pattern, same `MIN_PLAYS` guard)
- `src/routes/(app)/rooms/[id]/+page.svelte` — existing `$state` usage patterns (`deleteStep`, `copied`)
- `src/routes/share/[token]/+page.server.ts` — existing `computeCorpStats` call site
