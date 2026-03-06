import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { room, roomMember, game, gameScore } from '$lib/server/db/schema';
import { user } from '$lib/server/db/auth.schema';
import { eq, and, desc, sql } from 'drizzle-orm';
import { elo } from '$lib/elo';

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
			userId: roomMember.userId,
			joinedAt: roomMember.joinedAt,
			elo: roomMember.elo,
			name: user.name,
			email: user.email,
		})
		.from(roomMember)
		.innerJoin(user, eq(roomMember.userId, user.id))
		.where(eq(roomMember.roomId, roomId));

	const games = await db
		.select()
		.from(game)
		.where(eq(game.roomId, roomId))
		.orderBy(desc(game.playedAt));

	const allScores = games.length > 0
		? await db
			.select({ gameId: gameScore.gameId, userId: gameScore.userId, points: gameScore.points, eloDelta: gameScore.eloDelta, name: user.name })
			.from(gameScore)
			.innerJoin(user, eq(gameScore.userId, user.id))
		: [];

	const gamesWithScores = games.map((g) => ({
		...g,
		scores: allScores
			.filter((s) => s.gameId === g.id)
			.sort((a, b) => b.points - a.points),
	}));

	return {
		room: foundRoom,
		members,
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
					.where(and(eq(roomMember.roomId, roomId), eq(roomMember.userId, s.userId)))
					.run();
			}
			tx.delete(game).where(eq(game.id, latestGame.id)).run();
		});

		redirect(303, `/rooms/${roomId}`);
	},

	logGame: async (event) => {
		const userId = event.locals.user!.id;
		const roomId = event.params.id;

		const membership = await db
			.select()
			.from(roomMember)
			.where(and(eq(roomMember.roomId, roomId), eq(roomMember.userId, userId)));
		if (membership.length === 0) error(403, 'Not a member');

		const data = await event.request.formData();

		const members = await db
			.select({ userId: roomMember.userId, elo: roomMember.elo })
			.from(roomMember)
			.where(eq(roomMember.roomId, roomId));

		const gameId = crypto.randomUUID();
		const currentElos = members.map((m) => m.elo);
		const vps = members.map((m) =>
			parseInt((data.get(`points_${m.userId}`) as string) ?? '0', 10) || 0
		);
		const newElos = elo(currentElos, vps);

		db.transaction((tx) => {
			tx.insert(game).values({ id: gameId, roomId, createdBy: userId }).run();
			tx.insert(gameScore).values(
				members.map((m, i) => ({ gameId, userId: m.userId, points: vps[i], eloDelta: Math.round(newElos[i]) - m.elo }))
			).run();
			members.forEach((m, i) => {
				tx.update(roomMember)
					.set({ elo: Math.round(newElos[i]) })
					.where(and(eq(roomMember.roomId, roomId), eq(roomMember.userId, m.userId)))
					.run();
			});
		});

		redirect(303, `/rooms/${roomId}`);
	},
};
