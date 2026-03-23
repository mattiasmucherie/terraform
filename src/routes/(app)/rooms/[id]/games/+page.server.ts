import { error, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { room, roomMember, game, gameScore, eloSnapshot } from '$lib/server/db/schema';
import { user } from '$lib/server/db/auth.schema';
import { eq, and, inArray } from 'drizzle-orm';
import { elo } from '$lib/elo';
import { ALL_CORPORATIONS } from '$lib/corporations';

export const load: PageServerLoad = async (event) => {
	const userId = event.locals.user!.id;
	const roomId = event.params.id;

	const [foundRoom] = await db.select().from(room).where(eq(room.id, roomId));
	if (!foundRoom) error(404, 'Room not found');

	const membership = await db
		.select()
		.from(roomMember)
		.where(and(eq(roomMember.roomId, roomId), eq(roomMember.userId, userId)));
	if (membership.length === 0) error(403, 'Not a member');

	const members = await db
		.select({
			id: roomMember.id,
			userId: roomMember.userId,
			guestName: roomMember.guestName,
			name: user.name,
			elo: roomMember.elo,
		})
		.from(roomMember)
		.leftJoin(user, eq(roomMember.userId, user.id))
		.where(eq(roomMember.roomId, roomId));

	return {
		room: foundRoom,
		members: members.map((m) => ({ id: m.id, displayName: m.guestName ?? m.name ?? '?', elo: m.elo })),
	};
};

export const actions: Actions = {
	logGame: async (event) => {
		const userId = event.locals.user!.id;
		const roomId = event.params.id;

		const membership = await db
			.select()
			.from(roomMember)
			.where(and(eq(roomMember.roomId, roomId), eq(roomMember.userId, userId)));
		if (membership.length === 0) error(403, 'Not a member');

		const data = await event.request.formData();
		const selectedIds = data.getAll('selectedMembers') as string[];

		if (selectedIds.length < 2) error(400, 'Need at least 2 players');

		const members = await db
			.select({ id: roomMember.id, elo: roomMember.elo })
			.from(roomMember)
			.where(and(eq(roomMember.roomId, roomId), inArray(roomMember.id, selectedIds)));

		if (members.length < 2) error(400, 'Need at least 2 players');

		const [foundRoom] = await db.select().from(room).where(eq(room.id, roomId));
		if (!foundRoom) error(404, 'Room not found');

		const gameId = crypto.randomUUID();
		const map = (data.get('map') as string | null)?.trim() || null;
		const playedAtRaw = (data.get('playedAt') as string | null)?.trim();
		const playedAtDate = playedAtRaw ? new Date(playedAtRaw) : new Date();
		const playedAt = isNaN(playedAtDate.getTime()) ? new Date() : playedAtDate;
		const currentElos = members.map((m) => m.elo);
		const vps = members.map((m) =>
			parseInt((data.get(`points_${m.id}`) as string) ?? '0', 10) || 0
		);
		const corps = members.map((m) => {
			const val = (data.get(`corp_${m.id}`) as string | null)?.trim() || null;
			return val;
		});
		const eloMode = foundRoom.eloMode === "position" ? "position" : "vp";
		const newElos = elo(currentElos, vps, eloMode);

		db.transaction((tx) => {
			tx.insert(game).values({ id: gameId, roomId, createdBy: userId, map, playedAt }).run();
			tx.insert(gameScore).values(
				members.map((m, i) => ({ gameId, memberId: m.id, points: vps[i], eloDelta: Math.round(newElos[i]) - m.elo, corporation: corps[i] }))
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

		redirect(303, `/rooms/${roomId}`);
	},
};
