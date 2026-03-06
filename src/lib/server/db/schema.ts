import { integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';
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
});

export const roomMember = sqliteTable('room_member', {
	roomId: text('room_id').notNull().references(() => room.id, { onDelete: 'cascade' }),
	userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
	joinedAt: integer('joined_at', { mode: 'timestamp_ms' })
		.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
		.notNull(),
	elo: integer('elo').notNull().default(1000),
}, (table) => [primaryKey({ columns: [table.roomId, table.userId] })]);

export const game = sqliteTable('game', {
	id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
	roomId: text('room_id').notNull().references(() => room.id, { onDelete: 'cascade' }),
	playedAt: integer('played_at', { mode: 'timestamp_ms' })
		.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`).notNull(),
	createdBy: text('created_by').notNull().references(() => user.id),
});

export const gameScore = sqliteTable('game_score', {
	gameId: text('game_id').notNull().references(() => game.id, { onDelete: 'cascade' }),
	userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
	points: integer('points').notNull(),
	eloDelta: integer('elo_delta').notNull().default(0),
}, (table) => [primaryKey({ columns: [table.gameId, table.userId] })]);

export const roomRelations = relations(room, ({ one, many }) => ({
	owner: one(user, { fields: [room.ownerId], references: [user.id] }),
	members: many(roomMember),
}));

export const roomMemberRelations = relations(roomMember, ({ one }) => ({
	room: one(room, { fields: [roomMember.roomId], references: [room.id] }),
	user: one(user, { fields: [roomMember.userId], references: [user.id] }),
}));
