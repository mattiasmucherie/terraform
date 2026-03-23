import { error } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { db } from "$lib/server/db";
import { room, roomMember, game, gameScore } from "$lib/server/db/schema";
import { user } from "$lib/server/db/auth.schema";
import { eq, and, desc, inArray } from "drizzle-orm";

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
						corporation: gameScore.corporation,
					})
					.from(gameScore)
					.where(inArray(gameScore.gameId, games.map((g) => g.id)))
			: [];

	const memberMap = new Map(members.map((m) => [m.id, m.guestName ?? m.name]));
	const gamesWithScores = games.map((g) => ({
		...g,
		scores: allScores
			.filter((s) => s.gameId === g.id)
			.map((s) => ({ ...s, name: memberMap.get(s.memberId) ?? "?" }))
			.sort((a, b) => b.points - a.points),
	}));

	return { room: foundRoom, roomPath: `/rooms/${roomId}`, readOnly: false as const, isOwner: foundRoom.ownerId === userId, games: gamesWithScores };
};
