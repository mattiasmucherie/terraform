---
title: 'feat: Game history cap + full history pages'
type: feat
status: completed
date: 2026-03-21
origin: docs/brainstorms/2026-03-21-game-history-pagination-requirements.md
---

# feat: Game History Cap + Full History Pages

Room page and share page show all games in the HISTORY section. With 30+ games this becomes a scroll wall. Cap both to 5 and link to dedicated full-history pages.

## Acceptance Criteria

- [ ] Room page HISTORY shows only the 5 most recent games
- [ ] "ALL GAMES →" link appears below the 5 cards when `totalGames > 5`, navigating to `/rooms/[id]/history`
- [ ] `/rooms/[id]/history` is auth-required (member only), shows all games newest-first, same card layout, no delete button
- [ ] Share page HISTORY shows only the 5 most recent games
- [ ] "ALL GAMES →" link on share page navigates to `/share/[token]/history` when `totalGames > 5`
- [ ] `/share/[token]/history` is public (same access model as share page), shows all games newest-first, same read-only card layout
- [ ] Stats sections (leaderboard, ELO chart, corps, maps) on room/share pages are unaffected — computed from all game scores, not just the 5 shown

## Implementation Units

### Unit 1 — Cap room page history to 5

**Files:** `src/routes/(app)/rooms/[id]/+page.server.ts`, `src/routes/(app)/rooms/[id]/+page.svelte`

**Approach:**

In `+page.server.ts`: after building `gamesWithScores` (unchanged — still built from all games so stats remain correct), slice before returning:

```ts
// +page.server.ts  (rooms/[id])
const totalGames = games.length;
const recentGames = gamesWithScores.slice(0, 5);

return {
  ...
  games: recentGames,   // was: gamesWithScores
  totalGames,
};
```

Stats (`corpStats`, `playerStats`, `mapStats`) continue to use the full `allScores` — no change there.

In `+page.svelte`: below the `{#each data.games ...}` block, add the link:

```svelte
{#if data.totalGames > 5}
	<a href={resolve(`/rooms/${data.room.id}/history`)} class="show-more-link"> ALL GAMES → </a>
{/if}
```

Style `show-more-link` to match existing `action-link` (same font, color-primary, subtle border on hover).

**Patterns to follow:**

- `src/routes/(app)/rooms/[id]/+page.server.ts:39–66` — existing game + score loading
- `src/routes/(app)/rooms/[id]/+page.svelte:30–31` — existing `action-link` style for nav links

---

### Unit 2 — Cap share page history to 5

**Files:** `src/routes/share/[token]/+page.server.ts`, `src/routes/share/[token]/+page.svelte`

**Approach:** Same pattern as Unit 1. In `+page.server.ts`:

```ts
// share/[token]/+page.server.ts
const totalGames = games.length;
const gamesWithScores = games.map(...);            // unchanged — built from all games
const recentGames = gamesWithScores.slice(0, 5);

return {
  ...
  games: recentGames,
  totalGames,
};
```

In `+page.svelte`, add "ALL GAMES →" link below history section pointing to `/share/${data.token}/history` when `totalGames > 5`. Share page will need to expose `token` (params.token) from the load — currently it only returns `roomName`, not the token. Either pass it through, or reference `page.params.token` via `$app/state`.

**Patterns to follow:**

- `src/routes/share/[token]/+page.server.ts:30–65` — existing game loading

---

### Unit 3 — New `/rooms/[id]/history` page (auth, member-only)

**Files (new):**

- `src/routes/(app)/rooms/[id]/history/+page.server.ts`
- `src/routes/(app)/rooms/[id]/history/+page.svelte`

**Server load:**

```ts
// +page.server.ts
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { room, roomMember, game, gameScore } from '$lib/server/db/schema';
import { user } from '$lib/server/db/auth.schema';
import { eq, and, desc, inArray } from 'drizzle-orm';

export const load: PageServerLoad = async (event) => {
	const userId = event.locals.user!.id;
	const roomId = event.params.id;

	const [foundRoom] = await db.select().from(room).where(eq(room.id, roomId));
	if (!foundRoom) error(404, 'Room not found');

	const membership = await db
		.select()
		.from(roomMember)
		.where(and(eq(roomMember.roomId, roomId), eq(roomMember.userId, userId)));
	if (membership.length === 0) error(403, 'Not a member');

	const members = await db
		.select({ id: roomMember.id, guestName: roomMember.guestName, name: user.name })
		.from(roomMember)
		.leftJoin(user, eq(roomMember.userId, user.id))
		.where(eq(roomMember.roomId, roomId));

	const games = await db
		.select()
		.from(game)
		.where(eq(game.roomId, roomId))
		.orderBy(desc(game.playedAt));

	const allScores =
		games.length > 0
			? await db
					.select({
						gameId: gameScore.gameId,
						memberId: gameScore.memberId,
						points: gameScore.points,
						eloDelta: gameScore.eloDelta,
						corporation: gameScore.corporation
					})
					.from(gameScore)
					.where(
						inArray(
							gameScore.gameId,
							games.map((g) => g.id)
						)
					)
			: [];

	const memberMap = new Map(members.map((m) => [m.id, m.guestName ?? m.name]));
	const gamesWithScores = games.map((g) => ({
		...g,
		scores: allScores
			.filter((s) => s.gameId === g.id)
			.map((s) => ({ ...s, name: memberMap.get(s.memberId) ?? '?' }))
			.sort((a, b) => b.points - a.points)
	}));

	return { room: foundRoom, games: gamesWithScores };
};
```

**Svelte page:**

- Back link: `← ROOM NAME` pointing to `/rooms/${data.room.id}`
- Page title: `ALL GAMES` (or `{data.room.name.toUpperCase()} — GAMES`)
- Render `{#each data.games}` with the same `history-card` markup as the room page
- **No delete button** — omit the `{#if i === 0}` delete block entirely
- Reuse `history-grid`, `history-card`, `history-header`, `scores-grid`, `score-row` class names and styles (copy the relevant CSS from room page)

**Patterns to follow:**

- `src/routes/(app)/rooms/[id]/+page.server.ts:11–66` — auth + membership check + game loading
- `src/routes/(app)/rooms/[id]/games/+page.svelte:32–34` — back-link nav pattern
- `src/routes/(app)/rooms/[id]/+page.svelte:158–228` — history card markup (without delete block)

---

### Unit 4 — New `/share/[token]/history` page (public)

**Files (new):**

- `src/routes/share/[token]/history/+page.server.ts`
- `src/routes/share/[token]/history/+page.svelte`

**Server load:** Same as share index page but without stats and without the 5-game slice. Token lookup → membership map → all games with scores.

```ts
// +page.server.ts
export const load: PageServerLoad = async ({ params }) => {
	const [foundRoom] = await db
		.select({ id: room.id, name: room.name })
		.from(room)
		.where(eq(room.shareToken, params.token));
	if (!foundRoom) error(404, 'Not found');

	const members = await db
		.select({ id: roomMember.id, guestName: roomMember.guestName, name: user.name })
		.from(roomMember)
		.leftJoin(user, eq(roomMember.userId, user.id))
		.where(eq(roomMember.roomId, foundRoom.id));

	const games = await db
		.select()
		.from(game)
		.where(eq(game.roomId, foundRoom.id))
		.orderBy(desc(game.playedAt));

	const gameIds = games.map((g) => g.id);
	const allScores =
		gameIds.length > 0
			? await db
					.select({
						gameId: gameScore.gameId,
						memberId: gameScore.memberId,
						points: gameScore.points,
						eloDelta: gameScore.eloDelta,
						corporation: gameScore.corporation
					})
					.from(gameScore)
					.where(inArray(gameScore.gameId, gameIds))
			: [];

	const memberMap = new Map(members.map((m) => [m.id, m.guestName ?? m.name]));
	const gamesWithScores = games.map((g) => ({
		id: g.id,
		playedAt: g.playedAt,
		map: g.map,
		scores: allScores
			.filter((s) => s.gameId === g.id)
			.map((s) => ({ ...s, name: memberMap.get(s.memberId) ?? '?' }))
			.sort((a, b) => b.points - a.points)
	}));

	return { roomName: foundRoom.name, token: params.token, games: gamesWithScores };
};
```

**Svelte page:**

- Back link: `← {data.roomName.toUpperCase()}` pointing to `/share/${data.token}`
- Page title: `ALL GAMES`
- Same read-only history card markup as share index page (`article.history-card`)
- No delete button

**Patterns to follow:**

- `src/routes/share/[token]/+page.server.ts:11–65` — token lookup + game loading
- `src/routes/share/[token]/+page.svelte` — read-only card markup (`article` element, no delete)

---

## Technical Considerations

- **Stats correctness**: Room page and share page stats (corps, players, maps, ELO chart) use `allScores` which is built from ALL games. The cap only applies to `gamesWithScores` returned for display. Do not reduce the allScores query — slice `gamesWithScores` in JS after building it.
- **`totalGames` for conditional link**: Derived from `games.length` (all games fetched) before slicing — no extra DB query needed.
- **`token` in share page svelte**: Need `data.token` to build the history link. Currently `+page.server.ts` does not return the token. Either add `token: params.token` to the return, or use SvelteKit's `page.params.token` from `$app/state`.
- **CSS duplication**: History card styles are duplicated across room page and share page. The new history pages will also need them. This is an existing pattern — copy styles into the new `<style>` blocks. No refactor required (out of scope).
- **Layout inheritance**: Both new routes automatically inherit their respective layouts — no extra layout files needed.

## Scope Boundaries (from origin)

- No changes to stats sections (leaderboard, ELO chart, corps, maps)
- No pagination — history pages show all games on one page
- No new columns or data on history pages
- Cap fixed at 5 — not configurable

## Sources

- **Origin document:** [docs/brainstorms/2026-03-21-game-history-pagination-requirements.md](../brainstorms/2026-03-21-game-history-pagination-requirements.md) — decisions: cap at 5, `/rooms/[id]/history` (member-gated), `/share/[token]/history` (public), delete button stays on room page only
- `src/routes/(app)/rooms/[id]/+page.server.ts` — game loading pattern
- `src/routes/(app)/rooms/[id]/+page.svelte:158–228` — history card markup
- `src/routes/(app)/rooms/[id]/games/+page.svelte` — sub-route + back-link pattern
- `src/routes/share/[token]/+page.server.ts` — share page load pattern
- `src/routes/(app)/+layout.server.ts` — auth guard (auto-inherited by new history route)
