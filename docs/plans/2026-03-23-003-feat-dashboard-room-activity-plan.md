---
title: 'feat: Dashboard Room Cards — Last Activity'
type: feat
status: completed
date: 2026-03-23
origin: docs/brainstorms/2026-03-23-dashboard-room-activity-requirements.md
---

# feat: Dashboard Room Cards — Last Activity

## Overview

Add game count and last-played date to each dashboard room card. Currently cards show only room name and member count — all rooms look identical regardless of activity. Two-file change: extend the dashboard server load and update the card template.

## Problem Statement / Motivation

Users with multiple rooms have no quick signal about which room is active without clicking into each one. A room with 30 games looks identical to a brand-new empty room. (see origin: docs/brainstorms/2026-03-23-dashboard-room-activity-requirements.md)

## Proposed Solution

Mirror the existing `memberCounts` pattern: fetch all game rows for `allRooms` IDs in one query, build `gameCountMap` and `lastPlayedMap` in a JS loop, merge into the return value. Format the date server-side. Update the card template to display count + date (or "no games") alongside member count.

### Server query

```typescript
// src/routes/(app)/dashboard/+page.server.ts

// Add `game` to schema import; add `desc` to drizzle-orm import (already has inArray)
import { room, roomMember, game } from '$lib/server/db/schema';

// After the memberCounts block:
const gameRows =
	allRooms.length > 0
		? await db
				.select({ roomId: game.roomId, playedAt: game.playedAt })
				.from(game)
				.where(
					inArray(
						game.roomId,
						allRooms.map((r) => r.id)
					)
				)
		: [];

const gameCountMap: Record<string, number> = {};
const lastPlayedMap: Record<string, number | null> = {};
for (const { roomId, playedAt } of gameRows) {
	gameCountMap[roomId] = (gameCountMap[roomId] ?? 0) + 1;
	if (lastPlayedMap[roomId] == null || playedAt > lastPlayedMap[roomId]!) {
		lastPlayedMap[roomId] = playedAt;
	}
}

// In the return map:
return {
	rooms: allRooms.map((r) => ({
		...r,
		memberCount: countMap[r.id] ?? 0,
		gameCount: gameCountMap[r.id] ?? 0,
		lastPlayedAt: lastPlayedMap[r.id] ?? null
	}))
};
```

### Date formatting helper

Format server-side to avoid client JS time logic (see origin decision: absolute date over relative). Add inline in the load return or as a small helper:

```typescript
function formatShortDate(ts: number): string {
	return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
	// → "Mar 21"
}
```

Pass `lastPlayed: lastPlayedMap[r.id] != null ? formatShortDate(lastPlayedMap[r.id]!) : null` instead of raw timestamp.

### Card template

Replace the single `.room-meta` span content. Inline format: `"5 games · Mar 21 · 3 members →"` or `"no games · 3 members →"`:

```svelte
<span class="room-meta">
	{#if r.gameCount === 0}
		no games ·
	{:else}
		{r.gameCount} {r.gameCount === 1 ? 'game' : 'games'} · {r.lastPlayed} ·
	{/if}
	{r.memberCount}
	{r.memberCount === 1 ? 'member' : 'members'} →
</span>
```

No layout or CSS changes required — the existing single-line flex card handles the longer string.

## Technical Considerations

- `game` import is already used in other load files (`rooms/[id]/+page.server.ts`) — safe to add to dashboard.
- `playedAt` is `integer timestamp_ms`; JS `new Date(ts)` handles it correctly.
- `inArray` guard (`allRooms.length > 0`) mirrors the existing `memberCounts` guard — avoids empty `IN ()` SQL error.
- No SQL `COUNT`/`MAX` aggregation needed — JS loop is consistent with existing pattern and sufficient for bounded room counts.
- Cross-year date ambiguity ("Mar 21" looks same across years): requirements doc accepted this tradeoff — absolute short date is sufficient. (see origin: docs/brainstorms/2026-03-23-dashboard-room-activity-requirements.md)

## Acceptance Criteria

- [ ] R1: Room card shows total games logged (e.g. "5 games").
- [ ] R2: Room card shows last-played date in short format (e.g. "Mar 21"), server-side formatted.
- [ ] R3: Room with zero games shows "no games" in place of count and date.
- [ ] R4: Member count remains visible on the card.
- [ ] Singular handled: "1 game" not "1 games".
- [ ] No regression on member count display.
- [ ] Empty rooms list (no rooms) renders correctly — game fetch is guarded by `allRooms.length > 0`.

## Files Changed

| File                                         | Change                                                                              |
| -------------------------------------------- | ----------------------------------------------------------------------------------- |
| `src/routes/(app)/dashboard/+page.server.ts` | Add `game` import; add game rows query + count/lastPlayed maps; extend return shape |
| `src/routes/(app)/dashboard/+page.svelte`    | Update `.room-meta` content to include game count, last-played date, "no games"     |

## Sources & References

### Origin

- **Origin document:** [docs/brainstorms/2026-03-23-dashboard-room-activity-requirements.md](../brainstorms/2026-03-23-dashboard-room-activity-requirements.md)
  Key decisions carried forward: absolute date over relative (server-side, no JS time compute); keep member count; no sorting or filtering.

### Internal References

- Dashboard load: `src/routes/(app)/dashboard/+page.server.ts:1`
- Dashboard template: `src/routes/(app)/dashboard/+page.svelte:25`
- Member count pattern (to mirror): `src/routes/(app)/dashboard/+page.server.ts:29`
- Game schema: `src/lib/server/db/schema.ts` (`game` table, `playedAt` field)
