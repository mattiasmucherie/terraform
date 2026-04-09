import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { room, roomMember, game, gameScore } from '$lib/server/db/schema';
import { eq, desc, asc, inArray, and } from 'drizzle-orm';
import { replayEloFrom } from '$lib/server/eloReplay';

export const load: PageServerLoad = async (event) => {
	const roomName = event.params.name;

	const [foundRoom] = await db.select().from(room).where(eq(room.name, roomName));
	if (!foundRoom) error(404, 'Room not found');

	const members = await db
		.select({ id: roomMember.id, name: roomMember.name })
		.from(roomMember)
		.where(eq(roomMember.roomName, roomName));

	const games = await db
		.select()
		.from(game)
		.where(eq(game.roomName, roomName))
		.orderBy(desc(game.playedAt), desc(game.id));

	const allScores =
		games.length > 0
			? await db
					.select({
						gameId: gameScore.gameId,
						memberId: gameScore.memberId,
						points: gameScore.points,
						megaCredits: gameScore.megaCredits,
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

	const memberMap = new Map(members.map((m) => [m.id, m.name]));
	const gamesWithScores = games.map((g) => ({
		...g,
		scores: allScores
			.filter((s) => s.gameId === g.id)
			.map((s) => ({ ...s, name: memberMap.get(s.memberId) ?? '?' }))
			.sort((a, b) => {
				if (b.points !== a.points) return b.points - a.points;
				return (b.megaCredits ?? 0) - (a.megaCredits ?? 0);
			})
	}));

	return {
		room: foundRoom,
		roomPath: `/rooms/${roomName}`,
		games: gamesWithScores
	};
};

export const actions: Actions = {
	deleteGame: async (event) => {
		const roomName = event.params.name;
		const data = await event.request.formData();
		const gameId = (data.get('gameId') as string | null)?.trim();

		if (!gameId) return fail(400, { deleteError: 'Missing game ID' });

		// Verify the game belongs to this room
		const [targetGame] = await db
			.select({ id: game.id, playedAt: game.playedAt })
			.from(game)
			.where(and(eq(game.id, gameId), eq(game.roomName, roomName)));

		if (!targetGame) return fail(404, { deleteError: 'Game not found' });

		// Find the next game after this one (for replay start)
		const gamesAfter = await db
			.select({ id: game.id })
			.from(game)
			.where(eq(game.roomName, roomName))
			.orderBy(asc(game.playedAt), asc(game.id))
			.all();

		const idx = gamesAfter.findIndex((g) => g.id === gameId);
		const nextGameId = idx !== -1 && idx + 1 < gamesAfter.length ? gamesAfter[idx + 1].id : null;

		db.transaction((tx) => {
			tx.delete(game).where(eq(game.id, gameId)).run();
			if (nextGameId) {
				replayEloFrom(tx, roomName, nextGameId);
			}
		});

		redirect(303, `/rooms/${roomName}/history`);
	},

	editGame: async (event) => {
		const roomName = event.params.name;
		const data = await event.request.formData();
		const gameId = (data.get('gameId') as string | null)?.trim();

		if (!gameId) return fail(400, { editError: 'Missing game ID' });

		// Verify the game belongs to this room
		const [targetGame] = await db
			.select({ id: game.id, playedAt: game.playedAt })
			.from(game)
			.where(and(eq(game.id, gameId), eq(game.roomName, roomName)));

		if (!targetGame) return fail(404, { editError: 'Game not found' });

		// Parse new date if provided
		const playedAtRaw = (data.get('playedAt') as string | null)?.trim();
		let newPlayedAt: Date | undefined;
		if (playedAtRaw) {
			const parsed = new Date(playedAtRaw);
			if (isNaN(parsed.getTime())) return fail(400, { editError: 'Invalid date' });
			newPlayedAt = parsed;
		}

		// Fetch existing scores to know which members are in this game
		const existingScores = await db
			.select({ memberId: gameScore.memberId })
			.from(gameScore)
			.where(eq(gameScore.gameId, gameId));

		const memberIds = existingScores.map((s) => s.memberId);

		// Validate submitted scores (points >= 0)
		for (const memberId of memberIds) {
			const raw = data.get(`points_${memberId}`) as string | null;
			if (raw !== null) {
				const val = parseInt(raw, 10);
				if (isNaN(val) || val < 0) return fail(400, { editError: 'Points must be 0 or greater' });
			}
		}

		// Determine canonical game order before and after the date change
		// to find the earliest position affected for replay.
		const allGames = await db
			.select({ id: game.id })
			.from(game)
			.where(eq(game.roomName, roomName))
			.orderBy(asc(game.playedAt), asc(game.id));

		const oldIndex = allGames.findIndex((g) => g.id === gameId);

		db.transaction((tx) => {
			// Update game date if changed
			if (newPlayedAt) {
				tx.update(game).set({ playedAt: newPlayedAt }).where(eq(game.id, gameId)).run();
			}

			// Update scores for each member in this game (player list is immutable)
			for (const memberId of memberIds) {
				const rawPoints = data.get(`points_${memberId}`) as string | null;
				const rawMc = data.get(`mc_${memberId}`) as string | null;
				const rawCorp = (data.get(`corp_${memberId}`) as string | null)?.trim() || null;

				const updates: Partial<{
					points: number;
					megaCredits: number | null;
					corporation: string | null;
				}> = {};
				if (rawPoints !== null) updates.points = parseInt(rawPoints, 10) || 0;
				if (rawMc !== null) updates.megaCredits = rawMc.trim() ? parseInt(rawMc, 10) || null : null;
				if (data.has(`corp_${memberId}`)) updates.corporation = rawCorp;

				if (Object.keys(updates).length > 0) {
					tx.update(gameScore)
						.set(updates)
						.where(and(eq(gameScore.gameId, gameId), eq(gameScore.memberId, memberId)))
						.run();
				}
			}

			// After date change, re-sort to find new position; replay from the earlier of old/new
			// When no date change, replay from the edited game itself
			let replayFromId = gameId;
			if (newPlayedAt && allGames.length > 1) {
				// Re-query to get new order after update
				const reordered = tx
					.select({ id: game.id })
					.from(game)
					.where(eq(game.roomName, roomName))
					.orderBy(asc(game.playedAt), asc(game.id))
					.all();

				const newIndex = reordered.findIndex((g) => g.id === gameId);
				const earliestIndex = Math.min(oldIndex, newIndex < 0 ? oldIndex : newIndex);
				replayFromId = reordered[earliestIndex]?.id ?? gameId;
			}

			replayEloFrom(tx, roomName, replayFromId);
		});

		redirect(303, `/rooms/${roomName}/history`);
	}
};
