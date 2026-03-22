import { error } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { db } from "$lib/server/db";
import { room, roomMember, game, gameScore } from "$lib/server/db/schema";
import { user } from "$lib/server/db/auth.schema";
import { eq, desc, inArray } from "drizzle-orm";

export const load: PageServerLoad = async ({ params }) => {
	const [foundRoom] = await db
		.select({ id: room.id, name: room.name })
		.from(room)
		.where(eq(room.shareToken, params.token));
	if (!foundRoom) error(404, "Not found");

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
						corporation: gameScore.corporation,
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
			.map((s) => ({ ...s, name: memberMap.get(s.memberId) ?? "?" }))
			.sort((a, b) => b.points - a.points),
	}));

	return { roomName: foundRoom.name, token: params.token, games: gamesWithScores };
};
