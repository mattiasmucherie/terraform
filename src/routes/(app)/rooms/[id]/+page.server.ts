import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { room, roomMember, game, gameScore } from '$lib/server/db/schema';
import { user } from '$lib/server/db/auth.schema';
import { eq, and, desc, sql } from 'drizzle-orm';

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
			joinedAt: roomMember.joinedAt,
			elo: roomMember.elo,
			name: user.name,
			email: user.email,
		})
		.from(roomMember)
		.leftJoin(user, eq(roomMember.userId, user.id))
		.where(eq(roomMember.roomId, roomId));

	const games = await db
		.select()
		.from(game)
		.where(eq(game.roomId, roomId))
		.orderBy(desc(game.playedAt));

	const allScores = games.length > 0
		? await db
			.select({
				gameId: gameScore.gameId,
				memberId: gameScore.memberId,
				points: gameScore.points,
				eloDelta: gameScore.eloDelta,
				corporation: gameScore.corporation,
			})
			.from(gameScore)
		: [];

	const memberMap = new Map(members.map((m) => [m.id, m.guestName ?? m.name]));

	const gamesWithScores = games.map((g) => ({
		...g,
		scores: allScores
			.filter((s) => s.gameId === g.id)
			.map((s) => ({ ...s, name: memberMap.get(s.memberId) ?? '?' }))
			.sort((a, b) => b.points - a.points),
	}));

	return {
		room: foundRoom,
		members: members.map((m) => ({ ...m, displayName: m.guestName ?? m.name ?? '?' })),
		games: gamesWithScores,
		isOwner: foundRoom.ownerId === userId,
	};
};

export const actions: Actions = {
	invite: async (event) => {
		const userId = event.locals.user!.id;
		const roomId = event.params.id;

		const [foundRoom] = await db.select().from(room).where(eq(room.id, roomId));
		if (!foundRoom) error(404, 'Room not found');
		if (foundRoom.ownerId !== userId) error(403, 'Only the owner can invite');

		const data = await event.request.formData();
		const email = (data.get('email') as string | null)?.trim().toLowerCase() ?? '';

		if (!email) return fail(400, { message: 'Email required' });

		const [invitee] = await db.select().from(user).where(eq(user.email, email));
		if (!invitee) return { success: true };

		const existing = await db
			.select()
			.from(roomMember)
			.where(and(eq(roomMember.roomId, roomId), eq(roomMember.userId, invitee.id)));

		if (existing.length > 0) return fail(400, { message: 'Already a member' });

		await db.insert(roomMember).values({ roomId, userId: invitee.id });

		return { success: true };
	},

	addGuest: async (event) => {
		const userId = event.locals.user!.id;
		const roomId = event.params.id;

		const [foundRoom] = await db.select().from(room).where(eq(room.id, roomId));
		if (!foundRoom) error(404, 'Room not found');
		if (foundRoom.ownerId !== userId) error(403, 'Only the owner can add guests');

		const data = await event.request.formData();
		const guestName = (data.get('guestName') as string | null)?.trim() ?? '';

		if (!guestName) return fail(400, { guestMessage: 'Name required' });
		if (guestName.length > 40) return fail(400, { guestMessage: 'Name too long (max 40)' });

		const existing = await db
			.select()
			.from(roomMember)
			.where(and(eq(roomMember.roomId, roomId), eq(roomMember.guestName, guestName)));

		if (existing.length > 0) return fail(400, { guestMessage: 'Guest name already exists' });

		await db.insert(roomMember).values({ roomId, guestName });

		return { guestSuccess: true };
	},

	deleteLatestGame: async (event) => {
		const userId = event.locals.user!.id;
		const roomId = event.params.id;

		const membership = await db
			.select()
			.from(roomMember)
			.where(and(eq(roomMember.roomId, roomId), eq(roomMember.userId, userId)));
		if (membership.length === 0) error(403, 'Not a member');

		const [latestGame] = await db
			.select()
			.from(game)
			.where(eq(game.roomId, roomId))
			.orderBy(desc(game.playedAt))
			.limit(1);

		if (!latestGame) error(404, 'No game to delete');

		const scores = await db
			.select()
			.from(gameScore)
			.where(eq(gameScore.gameId, latestGame.id));

		db.transaction((tx) => {
			for (const s of scores) {
				tx.update(roomMember)
					.set({ elo: sql`${roomMember.elo} - ${s.eloDelta}` })
					.where(eq(roomMember.id, s.memberId))
					.run();
			}
			tx.delete(game).where(eq(game.id, latestGame.id)).run();
		});

		redirect(303, `/rooms/${roomId}`);
	},
};
