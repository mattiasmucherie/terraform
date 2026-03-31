import { error, fail, redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { db } from "$lib/server/db";
import { room, roomMember, game, gameScore, eloSnapshot } from "$lib/server/db/schema";
import { eq, desc, inArray } from "drizzle-orm";
import { elo } from "$lib/elo";

export const load: PageServerLoad = async (event) => {
	const roomName = event.params.name;

	const [foundRoom] = await db.select().from(room).where(eq(room.name, roomName));
	if (!foundRoom) error(404, "Room not found");

	const members = await db
		.select({
			id: roomMember.id,
			name: roomMember.name,
			elo: roomMember.elo,
		})
		.from(roomMember)
		.where(eq(roomMember.roomName, roomName));

	// R3: smart defaults — get last game's participants
	const [lastGame] = await db
		.select({ id: game.id })
		.from(game)
		.where(eq(game.roomName, roomName))
		.orderBy(desc(game.playedAt))
		.limit(1);

	let lastPlayerIds: string[] = [];
	if (lastGame) {
		const scores = await db
			.select({ memberId: gameScore.memberId })
			.from(gameScore)
			.where(eq(gameScore.gameId, lastGame.id));
		lastPlayerIds = scores.map((s) => s.memberId);
	}

	return {
		room: foundRoom,
		members: members.map((m) => ({ id: m.id, displayName: m.name, elo: m.elo })),
		lastPlayerIds,
	};
};

export const actions: Actions = {
	logGame: async (event) => {
		const roomName = event.params.name;
		const data = await event.request.formData();
		const selectedIds = data.getAll("selectedMembers") as string[];

		// R4: fail() instead of error() — preserve form state
		if (selectedIds.length < 2) return fail(400, { message: "Need at least 2 players" });

		const members = await db
			.select({ id: roomMember.id, elo: roomMember.elo })
			.from(roomMember)
			.where(inArray(roomMember.id, selectedIds));

		if (members.length < 2) return fail(400, { message: "Need at least 2 players" });

		const [foundRoom] = await db.select().from(room).where(eq(room.name, roomName));
		if (!foundRoom) error(404, "Room not found");

		const gameId = crypto.randomUUID();
		const map = (data.get("map") as string | null)?.trim() || null;
		const playedAtRaw = (data.get("playedAt") as string | null)?.trim();
		const playedAtDate = playedAtRaw ? new Date(playedAtRaw) : new Date();
		const playedAt = isNaN(playedAtDate.getTime()) ? new Date() : playedAtDate;
		const currentElos = members.map((m) => m.elo);
		const vps = members.map((m) =>
			parseInt((data.get(`points_${m.id}`) as string) ?? "0", 10) || 0
		);
		const corps = members.map((m) => {
			const val = (data.get(`corp_${m.id}`) as string | null)?.trim() || null;
			return val;
		});
		const mcs = members.map((m) => {
			const raw = (data.get(`mc_${m.id}`) as string | null)?.trim();
			return raw ? parseInt(raw, 10) || null : null;
		});
		const eloMode = foundRoom.eloMode === "position" ? "position" : "vp";
		const newElos = elo(currentElos, vps, eloMode, mcs);

		db.transaction((tx) => {
			tx.insert(game).values({ id: gameId, roomName, map, playedAt }).run();
			tx.insert(gameScore).values(
				members.map((m, i) => ({ gameId, memberId: m.id, points: vps[i], megaCredits: mcs[i], eloDelta: Math.round(newElos[i]) - m.elo, corporation: corps[i] }))
			).run();
			tx.insert(eloSnapshot).values(
				members.map((m, i) => ({ memberId: m.id, gameId, eloBefore: m.elo, eloAfter: Math.round(newElos[i]) }))
			).run();
			members.forEach((m, i) => {
				tx.update(roomMember)
					.set({ elo: Math.round(newElos[i]) })
					.where(eq(roomMember.id, m.id))
					.run();
			});
		});

		redirect(303, `/rooms/${roomName}`);
	},
};
