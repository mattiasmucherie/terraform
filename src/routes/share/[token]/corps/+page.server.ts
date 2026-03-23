import { error } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { db } from "$lib/server/db";
import { room, roomMember, game, gameScore } from "$lib/server/db/schema";
import { user } from "$lib/server/db/auth.schema";
import { eq, inArray } from "drizzle-orm";
import { computeCorpStats } from "$lib/corpStats";

export const load: PageServerLoad = async ({ params }) => {
	const [foundRoom] = await db.select().from(room).where(eq(room.shareToken, params.token));
	if (!foundRoom) error(404, "Not found");

	const games = await db.select({ id: game.id }).from(game).where(eq(game.roomId, foundRoom.id));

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

	return { room: foundRoom, roomPath: `/share/${params.token}`, readOnly: true as const, corpStats: computeCorpStats(allScores) };
};
