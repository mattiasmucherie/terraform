import { error, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { room, roomMember, game, gameScore } from '$lib/server/db/schema';
import { user } from '$lib/server/db/auth.schema';
import { eq, and } from 'drizzle-orm';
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
		.select({ userId: roomMember.userId, name: user.name, email: user.email })
		.from(roomMember)
		.innerJoin(user, eq(roomMember.userId, user.id))
		.where(eq(roomMember.roomId, roomId));

	return { room: foundRoom, members };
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
