import { error, fail, redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { db } from "$lib/server/db";
import { room, roomMember, game, gameScore, eloSnapshot } from "$lib/server/db/schema";
import { eq, desc, asc, sql, inArray } from "drizzle-orm";
import { computeCorpStats } from "$lib/corpStats";
import { computePlayerStats } from "$lib/playerStats";
import { computeMapStats } from "$lib/mapStats";

export const load: PageServerLoad = async (event) => {
	const roomName = event.params.name;

	const [foundRoom] = await db.select().from(room).where(eq(room.name, roomName));
	if (!foundRoom) error(404, "Room not found");

	const members = await db
		.select({
			id: roomMember.id,
			name: roomMember.name,
			joinedAt: roomMember.joinedAt,
			elo: roomMember.elo,
		})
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

	const totalGames = games.length;
	const corpStats = computeCorpStats(allScores);
	const totalCorps = corpStats.length;
	const playerStats = computePlayerStats(allScores);
	const membersForStats = members.map((m) => ({ id: m.id, displayName: m.name }));
	const mapStats = computeMapStats(games, allScores, membersForStats);

	const MIN_CHART_GAMES = 2;
	const rawSnapshots = await db
		.select({ memberId: eloSnapshot.memberId, eloAfter: eloSnapshot.eloAfter, gameId: game.id })
		.from(eloSnapshot)
		.innerJoin(game, eq(game.id, eloSnapshot.gameId))
		.where(eq(game.roomName, roomName))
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
	const memberDisplayMap = new Map(members.map((m) => [m.id, m.name]));
	const chartData = gameOrder.length >= MIN_CHART_GAMES
		? [...byMember.entries()].map(([memberId, points]) => ({
			memberId,
			displayName: memberDisplayMap.get(memberId) ?? "?",
			points: points.map((p) => ({ x: gameOrder.indexOf(p.gameId) + 1, y: p.eloAfter })),
		}))
		: [];

	return {
		room: foundRoom,
		roomPath: `/rooms/${roomName}`,
		members: members.map((m) => ({ ...m, displayName: m.name })),
		games: gamesWithScores.slice(0, 5),
		totalGames,
		chartData,
		corpStats: corpStats.slice(0, 3),
		totalCorps,
		playerStats,
		mapStats,
	};
};

export const actions: Actions = {
	addMember: async (event) => {
		const roomName = event.params.name;
		const data = await event.request.formData();
		const memberName = (data.get("name") as string | null)?.trim() ?? "";

		if (!memberName) return fail(400, { memberError: "Name required" });
		if (memberName.length > 40) return fail(400, { memberError: "Name too long (max 40)" });

		const existing = await db
			.select()
			.from(roomMember)
			.where(sql`${roomMember.roomName} = ${roomName} AND ${roomMember.name} = ${memberName}`);

		if (existing.length > 0) return fail(400, { memberError: "Name already exists" });

		await db.insert(roomMember).values({ roomName, name: memberName });

		return { memberSuccess: true };
	},

	updateEloMode: async (event) => {
		const roomName = event.params.name;
		const data = await event.request.formData();
		const mode = data.get("eloMode") as string | null;

		if (mode !== "vp" && mode !== "position") return fail(400, { eloModeMessage: "Invalid mode" });

		await db.update(room).set({ eloMode: mode }).where(eq(room.name, roomName));

		return { eloModeSuccess: true };
	},

	deleteLatestGame: async (event) => {
		const roomName = event.params.name;

		const [latestGame] = await db
			.select()
			.from(game)
			.where(eq(game.roomName, roomName))
			.orderBy(desc(game.playedAt), sql`rowid DESC`)
			.limit(1);

		if (!latestGame) error(404, "No game to delete");

		const scores = await db
			.select()
			.from(gameScore)
			.where(eq(gameScore.gameId, latestGame.id));

		const snapshots = await db
			.select()
			.from(eloSnapshot)
			.where(eq(eloSnapshot.gameId, latestGame.id));

		const snapshotByMember = new Map(snapshots.map((s) => [s.memberId, s]));

		db.transaction((tx) => {
			for (const s of scores) {
				const snap = snapshotByMember.get(s.memberId);
				if (snap) {
					tx.update(roomMember)
						.set({ elo: snap.eloBefore })
						.where(eq(roomMember.id, s.memberId))
						.run();
				} else {
					tx.update(roomMember)
						.set({ elo: sql`${roomMember.elo} - ${s.eloDelta}` })
						.where(eq(roomMember.id, s.memberId))
						.run();
				}
			}
			tx.delete(game).where(eq(game.id, latestGame.id)).run();
		});

		redirect(303, `/rooms/${roomName}`);
	},
};
