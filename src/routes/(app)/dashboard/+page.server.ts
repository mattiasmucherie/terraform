import { redirect, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { auth } from '$lib/server/auth';
import { db } from '$lib/server/db';
import { room, roomMember } from '$lib/server/db/schema';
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

	return {
		rooms: allRooms.map((r) => ({ ...r, memberCount: countMap[r.id] ?? 0 }))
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
