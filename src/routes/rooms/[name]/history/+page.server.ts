import { error } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { db } from "$lib/server/db";
import { room, roomMember, game, gameScore } from "$lib/server/db/schema";
import { eq, desc, inArray } from "drizzle-orm";

export const load: PageServerLoad = async (event) => {
	const roomName = event.params.name;

	const [foundRoom] = await db.select().from(room).where(eq(room.name, roomName));
	if (!foundRoom) error(404, "Room not found");

	const members = await db
		.select({ id: roomMember.id, name: roomMember.name })
		.from(roomMember)
		.where(eq(roomMember.roomName, roomName));

	const games = await db
		.select()
		.from(game)
		.where(eq(game.roomName, roomName))
		.orderBy(desc(game.playedAt));

	const allScores = games.length > 0
		? await db
			.select({
				gameId: gameScore.gameId,
				memberId: gameScore.memberId,
				points: gameScore.points,
				megaCredits: gameScore.megaCredits,
				eloDelta: gameScore.eloDelta,
				corporation: gameScore.corporation,
			})
			.from(gameScore)
			.where(inArray(gameScore.gameId, games.map((g) => g.id)))
		: [];

	const memberMap = new Map(members.map((m) => [m.id, m.name]));
	const gamesWithScores = games.map((g) => ({
		...g,
		scores: allScores
			.filter((s) => s.gameId === g.id)
			.map((s) => ({ ...s, name: memberMap.get(s.memberId) ?? "?" }))
			.sort((a, b) => {
				if (b.points !== a.points) return b.points - a.points;
				return (b.megaCredits ?? 0) - (a.megaCredits ?? 0);
			}),
	}));

	return {
		room: foundRoom,
		roomPath: `/rooms/${roomName}`,
		games: gamesWithScores,
	};
};
