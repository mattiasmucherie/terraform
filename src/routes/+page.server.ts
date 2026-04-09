import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { room, roomMember, game } from '$lib/server/db/schema';
import { eq, inArray } from 'drizzle-orm';
import { hashPassword, verifyPassword } from '$lib/server/password';
import { getRoomNames, addRoomName } from '$lib/server/cookies';

function slugify(input: string): string {
	return input
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

export const load: PageServerLoad = async (event) => {
	const names = getRoomNames(event.cookies);
	if (names.length === 0) return { rooms: [] };

	const allRooms = await db.select().from(room).where(inArray(room.name, names));

	const roomNames = allRooms.map((r) => r.name);

	const memberCounts =
		roomNames.length > 0
			? await db
					.select({ roomName: roomMember.roomName })
					.from(roomMember)
					.where(inArray(roomMember.roomName, roomNames))
			: [];

	const countMap: Record<string, number> = {};
	for (const { roomName } of memberCounts) {
		countMap[roomName] = (countMap[roomName] ?? 0) + 1;
	}

	const gameRows =
		roomNames.length > 0
			? await db
					.select({ roomName: game.roomName, playedAt: game.playedAt })
					.from(game)
					.where(inArray(game.roomName, roomNames))
			: [];

	const gameCountMap: Record<string, number> = {};
	const lastPlayedMap: Record<string, Date> = {};
	for (const { roomName, playedAt } of gameRows) {
		gameCountMap[roomName] = (gameCountMap[roomName] ?? 0) + 1;
		if (lastPlayedMap[roomName] == null || playedAt > lastPlayedMap[roomName]) {
			lastPlayedMap[roomName] = playedAt;
		}
	}

	const formatShortDate = (d: Date) =>
		d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

	return {
		rooms: allRooms.map((r) => ({
			name: r.name,
			displayName: r.displayName,
			memberCount: countMap[r.name] ?? 0,
			gameCount: gameCountMap[r.name] ?? 0,
			lastPlayed: lastPlayedMap[r.name] != null ? formatShortDate(lastPlayedMap[r.name]) : null
		}))
	};
};

export const actions: Actions = {
	createRoom: async (event) => {
		const data = await event.request.formData();
		const displayName = (data.get('name') as string | null)?.trim() ?? '';
		const password = (data.get('password') as string | null) ?? '';

		if (!displayName) return fail(400, { createError: 'Name required' });
		if (displayName.length > 60) return fail(400, { createError: 'Name too long (max 60)' });

		const slug = slugify(displayName);
		if (slug.length < 2) return fail(400, { createError: 'Name too short' });
		if (slug.length > 40) return fail(400, { createError: 'Name too long' });

		if (password.length < 4) return fail(400, { createError: 'Password too short (min 4)' });

		const [existing] = await db.select().from(room).where(eq(room.name, slug));
		if (existing) return fail(400, { createError: 'Room name taken' });

		const passwordHash = hashPassword(password);
		await db.insert(room).values({ name: slug, displayName, passwordHash });

		addRoomName(event.cookies, slug);
		redirect(302, `/rooms/${slug}`);
	},

	joinRoom: async (event) => {
		const data = await event.request.formData();
		const input = (data.get('name') as string | null)?.trim().toLowerCase() ?? '';
		const password = (data.get('password') as string | null) ?? '';

		if (!input) return fail(400, { joinError: 'Room name required' });
		if (!password) return fail(400, { joinError: 'Password required' });

		const slug = slugify(input);
		const [foundRoom] = await db.select().from(room).where(eq(room.name, slug));
		if (!foundRoom) return fail(400, { joinError: 'Room not found' });

		if (!verifyPassword(password, foundRoom.passwordHash)) {
			return fail(400, { joinError: 'Wrong password' });
		}

		addRoomName(event.cookies, slug);
		redirect(302, `/rooms/${slug}`);
	}
};
