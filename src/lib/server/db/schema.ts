import { integer, primaryKey, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { relations, sql } from 'drizzle-orm';

export const task = sqliteTable('task', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	title: text('title').notNull(),
	priority: integer('priority').notNull().default(1)
});

export * from './auth.schema';

import { user } from './auth.schema';

export const room = sqliteTable('room', {
	id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
	name: text('name').notNull(),
	ownerId: text('owner_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
	createdAt: integer('created_at', { mode: 'timestamp_ms' })
		.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
		.notNull(),
	shareToken: text('share_token').unique(),
	eloMode: text('elo_mode').notNull().default('vp'),
});

export const roomMember = sqliteTable('room_member', {
	id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
	roomId: text('room_id').notNull().references(() => room.id, { onDelete: 'cascade' }),
	userId: text('user_id').references(() => user.id, { onDelete: 'cascade' }),
	guestName: text('guest_name'),
	joinedAt: integer('joined_at', { mode: 'timestamp_ms' })
		.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
		.notNull(),
	elo: integer('elo').notNull().default(1000),
}, (table) => [
	uniqueIndex('room_member_room_user').on(table.roomId, table.userId).where(sql`${table.userId} IS NOT NULL`),
	uniqueIndex('room_member_room_guest').on(table.roomId, table.guestName).where(sql`${table.guestName} IS NOT NULL`),
]);

export const game = sqliteTable('game', {
	id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
	roomId: text('room_id').notNull().references(() => room.id, { onDelete: 'cascade' }),
	playedAt: integer('played_at', { mode: 'timestamp_ms' })
		.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	createdBy: text('created_by').notNull().references(() => user.id),
	map: text('map'),
});

export const gameScore = sqliteTable('game_score', {
	gameId: text('game_id').notNull().references(() => game.id, { onDelete: 'cascade' }),
	memberId: text('member_id').notNull().references(() => roomMember.id, { onDelete: 'cascade' }),
	points: integer('points').notNull(),
	eloDelta: integer('elo_delta').notNull().default(0),
	corporation: text('corporation'),
}, (table) => [primaryKey({ columns: [table.gameId, table.memberId] })]);

export const eloSnapshot = sqliteTable('elo_snapshot', {
	memberId: text('member_id').notNull().references(() => roomMember.id, { onDelete: 'cascade' }),
	gameId: text('game_id').notNull().references(() => game.id, { onDelete: 'cascade' }),
	eloBefore: integer('elo_before').notNull(),
	eloAfter: integer('elo_after').notNull(),
}, (table) => [primaryKey({ columns: [table.memberId, table.gameId] })]);

export const roomRelations = relations(room, ({ one, many }) => ({
	owner: one(user, { fields: [room.ownerId], references: [user.id] }),
	members: many(roomMember),
}));

export const roomMemberRelations = relations(roomMember, ({ one }) => ({
	room: one(room, { fields: [roomMember.roomId], references: [room.id] }),
	user: one(user, { fields: [roomMember.userId], references: [user.id] }),
}));
