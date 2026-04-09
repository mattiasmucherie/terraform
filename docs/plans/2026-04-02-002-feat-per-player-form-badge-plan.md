---
title: 'feat: Per-player recent form badge on leaderboard'
type: feat
status: active
date: 2026-04-02
origin: docs/brainstorms/2026-04-02-per-player-streaks-requirements.md
---

# feat: Per-player Recent Form Badge on Leaderboard

## Overview

Add a 5-slot W/L/· sequence badge to each leaderboard row showing the player's last 5 game results. W = positive ELO color, L = negative color, · = no game yet (left-padded). Computed server-side from already-fetched data — zero extra queries.

## Problem Statement

The leaderboard shows cumulative ELO and aggregate win rate but nothing about recent momentum. The "you always beat me" dynamic — the primary social hook in repeated-play friend groups — requires knowing who is hot or cold _right now_. The badge surfaces that at a glance.

## Proposed Solution

1. New utility `src/lib/formBadge.ts` — `computeFormBadges(gamesWithScores)` returns `Map<memberId, ('W'|'L'|'·')[]>` (5 slots, chronological, left-padded).
2. Call it in `+page.server.ts` before `gamesWithScores.slice(0, 5)`, add result to load return.
3. Thread `memberForms` prop into `RoomLeaderboard.svelte`, render inline between `.lb-name` and `.lb-elo`.

## Technical Considerations

### Win Definition (see origin: docs/brainstorms/2026-04-02-per-player-streaks-requirements.md)

- Strict rank 1: `scores[0].memberId` in the sorted `gamesWithScores[*].scores` array.
- Scores are already sorted `desc VP, desc MC` at `gamesWithScores` build time — `scores[0]` is always rank 1.
- **Full tie edge case**: if `scores[0]` and `scores[1]` share identical VP and MC, no winner exists → all participants get L for that game.
- **1-player games**: skip entirely (non-competitive; would trivially be W).

### Data Pipeline

`+page.server.ts` currently returns `games: gamesWithScores.slice(0, 5)`. Form computation must use the **full** `games` array (variable `gamesWithScores` in scope at line 50) before slicing. Return a new key:

```
memberForms: Record<string, ('W' | 'L' | '·')[]>
```

converted from the `Map` returned by `computeFormBadges`.

### Layout

Current `.lb-main` flex row (left→right): `rank(1.5rem fixed) | avatar(2rem fixed) | name(flex:1, min-width:0, truncates) | elo(margin-left:auto) | chevron`.

The badge slots in after `.lb-name` as a fixed-width `flex-shrink: 0` span. Because `name` has `flex:1` and `min-width:0`, it absorbs any squeeze — the badge never wraps or pushes ELO off-screen. No mobile breakpoint needed; the badge stays in the row at all sizes.

### CSS Tokens

| Slot | Token                |
| ---- | -------------------- |
| W    | `--color-pos-elo`    |
| L    | `--color-neg-elo`    |
| ·    | `--color-text-muted` |

No new tokens needed.

## System-Wide Impact

- **No schema change** — pure derived data from existing `gameScore` rows.
- **No new DB query** — `gamesWithScores` already built in the room page load.
- **`+page.server.ts` return shape changes** — new `memberForms` key added. `RoomLeaderboard` prop interface updated accordingly.
- **No other pages affected** — `RoomLeaderboard` is only mounted in `rooms/[name]/+page.svelte`.

## Implementation Phases

### Phase 1 — `src/lib/formBadge.ts` (new file)

```typescript
type FormSlot = 'W' | 'L' | '·';
type GameForBadge = {
  scores: { memberId: string; points: number; megaCredits: number | null }[];
};

export function computeFormBadges(
  games: GameForBadge[]  // desc order (most-recent first)
): Map<string, FormSlot[]> { ... }
```

Logic:

1. Walk `games` (already desc). For each game with ≥ 2 players:
   - Determine winner: `scores[0].memberId` only if `scores[0]` is strictly above `scores[1]` (VP, then MC). Full VP+MC tie → no winner.
   - For each participating `memberId`: push `W` if winner, else `L` to their per-member list.
2. For each member, take first 5 results (already in most-recent-first order). Reverse → chronological.
3. Left-pad to 5 with `·`.
4. Return `Map<memberId, FormSlot[]>`.

### Phase 2 — `src/routes/rooms/[name]/+page.server.ts`

- Import `computeFormBadges` from `$lib/formBadge`.
- After `gamesWithScores` is built (line ~59), before the slice:
  ```typescript
  const formBadges = computeFormBadges(gamesWithScores);
  const memberForms = Object.fromEntries(formBadges);
  ```
- Add `memberForms` to the load return.

### Phase 3 — `src/lib/components/room/RoomLeaderboard.svelte`

- Add prop: `memberForms?: Record<string, ('W' | 'L' | '·')[]>`.
- In the `.lb-main` button, after `.lb-name` span and before `.lb-elo` span:
  ```svelte
  {#if memberForms}
  	{@const form = memberForms[member.id] ?? ['·', '·', '·', '·', '·']}
  	<span
  		class="form-badge"
  		aria-label="Recent form: {form.map((s) => (s === '·' ? '-' : s)).join(' ')}"
  	>
  		{#each form as slot}
  			<span class="form-slot" class:win={slot === 'W'} class:loss={slot === 'L'}>{slot}</span>
  		{/each}
  	</span>
  {/if}
  ```
- CSS additions to the component `<style>`:
  ```css
  .form-badge {
  	display: flex;
  	gap: 0.15rem;
  	flex-shrink: 0;
  }
  .form-slot {
  	font-size: 0.6rem;
  	font-weight: 700;
  	color: var(--color-text-muted);
  	width: 0.65rem;
  	text-align: center;
  }
  .form-slot.win {
  	color: var(--color-pos-elo);
  }
  .form-slot.loss {
  	color: var(--color-neg-elo);
  }
  ```

### Phase 4 — `src/routes/rooms/[name]/+page.svelte`

- Pass `memberForms={data.memberForms}` to `<RoomLeaderboard>`.

### Phase 5 — e2e test in `e2e/rooms.spec.ts`

Add to `game logging` or a new `form badge` describe block:

- Log 3 games with Alice always winning → her badge should show `· · W W W`.
- Log 1 game with Bob winning → Bob shows `· · · · W`.
- New room with 0 games → all badges show 5 dots.

## Acceptance Criteria

- [ ] R1: Each leaderboard row shows 5-slot sequence (W / L / ·).
- [ ] R2: Win = strict rank 1 by VP, MC tiebreaker; full VP+MC tie → L for all.
- [ ] R3: Fewer than 5 games → left-padded with `·`.
- [ ] R4: W = `--color-pos-elo`, L = `--color-neg-elo`, · = `--color-text-muted`.
- [ ] R5: Only games where the player participated are counted.
- [ ] R6: No new DB query added.
- [ ] R7: Badge appears between player name and ELO on the row.
- [ ] No layout breakage on mobile (name truncates, badge stays inline).
- [ ] 1-player games excluded from sequences.
- [ ] `aria-label` on badge span for screen reader legibility.

## Dependencies & Risks

- **Dependency**: `gamesWithScores` sort order and score sort order are load-time invariants — the plan relies on `scores[0]` always being rank 1 by VP+MC. This is currently true; any future change to sort order would silently break badge logic.
- **Risk (low)**: VP+MC full ties will produce L for both players. This could feel surprising in a room that routinely ties, but is unambiguous and consistent.

## Sources & References

- **Origin document:** [docs/brainstorms/2026-04-02-per-player-streaks-requirements.md](../brainstorms/2026-04-02-per-player-streaks-requirements.md)
  - Key decisions carried forward: strict rank-1 win (not joint-win), left-padding with dots, server-side computation with zero new queries.
- `src/lib/components/room/RoomLeaderboard.svelte` — leaderboard row layout (lines 42–59, 104–187)
- `src/routes/rooms/[name]/+page.server.ts` — `gamesWithScores` build (lines 50–59), load return shape
- `src/routes/layout.css` — `--color-pos-elo` (line 37), `--color-neg-elo` (line 36), `--color-text-muted` (line 29)
- `src/lib/playerStats.ts` — existing win-rate computation (joint-win; this badge diverges intentionally)
