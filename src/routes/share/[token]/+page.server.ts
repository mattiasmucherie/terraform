import { error } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { db } from "$lib/server/db";
import { room, roomMember, game, gameScore, eloSnapshot } from "$lib/server/db/schema";
import { user } from "$lib/server/db/auth.schema";
import { eq, desc, inArray, asc } from "drizzle-orm";
import { computeCorpStats } from "$lib/corpStats";
import { computePlayerStats } from "$lib/playerStats";
import { computeMapStats } from "$lib/mapStats";

export const load: PageServerLoad = async ({ params }) => {
	const [foundRoom] = await db
		.select({ id: room.id, name: room.name, shareToken: room.shareToken })
		.from(room)
		.where(eq(room.shareToken, params.token));

	if (!foundRoom) error(404, "Not found");

	const members = await db
		.select({
			id: roomMember.id,
			guestName: roomMember.guestName,
			elo: roomMember.elo,
			name: user.name,
		})
		.from(roomMember)
		.leftJoin(user, eq(roomMember.userId, user.id))
		.where(eq(roomMember.roomId, foundRoom.id));

	const games = await db
		.select()
		.from(game)
		.where(eq(game.roomId, foundRoom.id))
		.orderBy(desc(game.playedAt));

	const gameIds = games.map((g) => g.id);
	const allScores = gameIds.length > 0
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

	const totalGames = games.length;
	const corpStats = computeCorpStats(allScores);
	const totalCorps = corpStats.length;
	const playerStats = computePlayerStats(allScores);
	const membersForStats = members.map((m) => ({ id: m.id, displayName: m.guestName ?? m.name ?? "?" }));
	const mapStats = computeMapStats(games, allScores, membersForStats);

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

	const MIN_CHART_GAMES = 2;
	const rawSnapshots = await db
		.select({ memberId: eloSnapshot.memberId, eloAfter: eloSnapshot.eloAfter, gameId: game.id })
		.from(eloSnapshot)
		.innerJoin(game, eq(game.id, eloSnapshot.gameId))
		.where(eq(game.roomId, foundRoom.id))
		.orderBy(asc(game.playedAt), asc(game.id));

	const gameOrder: string[] = [];
	for (const snap of rawSnapshots) {
		if (!gameOrder.includes(snap.gameId)) gameOrder.push(snap.gameId);
	}
	const byMember = new Map<string, { gameId: string; eloAfter: number }[]>();
	for (const snap of rawSnapshots) {
		if (!byMember.has(snap.memberId)) byMember.set(snap.memberId, []);
		byMember.get(snap.memberId)!.push({ gameId: snap.gameId, eloAfter: snap.eloAfter });
	}
	const memberDisplayMap = new Map(members.map((m) => [m.id, m.guestName ?? m.name ?? "?"]));
	const chartData = gameOrder.length >= MIN_CHART_GAMES
		? [...byMember.entries()].map(([memberId, points]) => ({
			memberId,
			displayName: memberDisplayMap.get(memberId) ?? "?",
			points: points.map((p) => ({ x: gameOrder.indexOf(p.gameId) + 1, y: p.eloAfter })),
		}))
		: [];

	return {
		roomName: foundRoom.name,
		token: params.token,
		members: members.map((m) => ({
			id: m.id,
			displayName: m.guestName ?? m.name ?? "?",
			elo: m.elo,
		})),
		games: gamesWithScores.slice(0, 5),
		totalGames,
		chartData,
		corpStats: corpStats.slice(0, 3),
		totalCorps,
		playerStats,
		mapStats,
	};
};
