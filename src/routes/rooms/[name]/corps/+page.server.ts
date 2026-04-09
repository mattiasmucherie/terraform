import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { room, roomMember, game, gameScore } from '$lib/server/db/schema';
import { eq, inArray } from 'drizzle-orm';
import { computeCorpStats } from '$lib/corpStats';

export const load: PageServerLoad = async (event) => {
	const roomName = event.params.name;

	const [foundRoom] = await db.select().from(room).where(eq(room.name, roomName));
	if (!foundRoom) error(404, 'Room not found');

	const [games, members] = await Promise.all([
		db.select({ id: game.id }).from(game).where(eq(game.roomName, roomName)),
		db
			.select({ id: roomMember.id, name: roomMember.name })
			.from(roomMember)
			.where(eq(roomMember.roomName, roomName))
	]);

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

	const memberMap = new Map(members.map((m) => [m.id, m.name]));
	const namedScores = allScores.map((s) => ({
		...s,
		memberName: memberMap.get(s.memberId) ?? s.memberId
	}));

	return {
		room: foundRoom,
		roomPath: `/rooms/${roomName}`,
		corpStats: computeCorpStats(namedScores)
	};
};
