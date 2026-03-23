import { redirect, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { auth } from '$lib/server/auth';
import { db } from '$lib/server/db';
import { room, roomMember, game } from '$lib/server/db/schema';
import { eq, or, inArray } from 'drizzle-orm';

export const load: PageServerLoad = async (event) => {
	const userId = event.locals.user!.id;

	const ownedRooms = await db.select().from(room).where(eq(room.ownerId, userId));

	const memberships = await db
		.select({ roomId: roomMember.roomId })
		.from(roomMember)
		.where(eq(roomMember.userId, userId));

	const memberRoomIds = memberships
		.map((m) => m.roomId)
		.filter((id) => !ownedRooms.find((r) => r.id === id));

	const memberRooms =
		memberRoomIds.length > 0
			? await db.select().from(room).where(inArray(room.id, memberRoomIds))
			: [];

	const allRooms = [...ownedRooms, ...memberRooms];

	const memberCounts =
		allRooms.length > 0
			? await db
					.select({ roomId: roomMember.roomId })
					.from(roomMember)
					.where(inArray(roomMember.roomId, allRooms.map((r) => r.id)))
			: [];

	const countMap: Record<string, number> = {};
	for (const { roomId } of memberCounts) {
		countMap[roomId] = (countMap[roomId] ?? 0) + 1;
	}

	const gameRows =
		allRooms.length > 0
			? await db
					.select({ roomId: game.roomId, playedAt: game.playedAt })
					.from(game)
					.where(inArray(game.roomId, allRooms.map((r) => r.id)))
			: [];

	const gameCountMap: Record<string, number> = {};
	const lastPlayedMap: Record<string, Date> = {};
	for (const { roomId, playedAt } of gameRows) {
		gameCountMap[roomId] = (gameCountMap[roomId] ?? 0) + 1;
		if (lastPlayedMap[roomId] == null || playedAt > lastPlayedMap[roomId]) {
			lastPlayedMap[roomId] = playedAt;
		}
	}

	const formatShortDate = (d: Date) =>
		d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

	return {
		rooms: allRooms.map((r) => ({
			...r,
			memberCount: countMap[r.id] ?? 0,
			gameCount: gameCountMap[r.id] ?? 0,
			lastPlayed: lastPlayedMap[r.id] != null ? formatShortDate(lastPlayedMap[r.id]) : null,
		}))
	};
};

export const actions: Actions = {
	signOut: async (event) => {
		await auth.api.signOut({ headers: event.request.headers });
		return redirect(302, '/login');
	},

	createRoom: async (event) => {
		const userId = event.locals.user!.id;
		const data = await event.request.formData();
		const name = (data.get('name') as string | null)?.trim() ?? '';

		if (!name) return fail(400, { message: 'Name required' });
		if (name.length > 60) return fail(400, { message: 'Name too long (max 60)' });

		const newRoom = await db
			.insert(room)
			.values({ name, ownerId: userId })
			.returning({ id: room.id });

		const roomId = newRoom[0].id;
		await db.insert(roomMember).values({ roomId, userId });

		return redirect(302, `/rooms/${roomId}`);
	}
};
