import { error } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { db } from "$lib/server/db";
import { room, roomMember, game, gameScore } from "$lib/server/db/schema";
import { user } from "$lib/server/db/auth.schema";
import { eq, and, inArray } from "drizzle-orm";
import { computeCorpStats } from "$lib/corpStats";

export const load: PageServerLoad = async (event) => {
	const userId = event.locals.user!.id;
	const roomId = event.params.id;

	const [foundRoom] = await db.select().from(room).where(eq(room.id, roomId));
	if (!foundRoom) error(404, "Room not found");

	const membership = await db
		.select()
		.from(roomMember)
		.where(and(eq(roomMember.roomId, roomId), eq(roomMember.userId, userId)));
	if (membership.length === 0) error(403, "Not a member");

	const games = await db.select({ id: game.id }).from(game).where(eq(game.roomId, roomId));

	const allScores =
		games.length > 0
			? await db
					.select({
						gameId: gameScore.gameId,
						memberId: gameScore.memberId,
						points: gameScore.points,
						eloDelta: gameScore.eloDelta,
						corporation: gameScore.corporation,
					})
					.from(gameScore)
					.where(inArray(gameScore.gameId, games.map((g) => g.id)))
			: [];

	return { room: foundRoom, roomPath: `/rooms/${roomId}`, readOnly: false as const, corpStats: computeCorpStats(allScores) };
};
