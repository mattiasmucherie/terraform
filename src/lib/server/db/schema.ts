import { integer, primaryKey, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { relations, sql } from 'drizzle-orm';

export const room = sqliteTable('room', {
	name: text('name').primaryKey(),
	displayName: text('display_name').notNull(),
	passwordHash: text('password_hash').notNull(),
	createdAt: integer('created_at', { mode: 'timestamp_ms' })
		.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
		.notNull(),
	eloMode: text('elo_mode').notNull().default('vp')
});

export const roomMember = sqliteTable(
	'room_member',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		roomName: text('room_name')
			.notNull()
			.references(() => room.name, { onDelete: 'cascade' }),
		name: text('name').notNull(),
		joinedAt: integer('joined_at', { mode: 'timestamp_ms' })
			.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
			.notNull()
	},
	(table) => [uniqueIndex('room_member_room_name').on(table.roomName, table.name)]
);

export const game = sqliteTable('game', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	roomName: text('room_name')
		.notNull()
		.references(() => room.name, { onDelete: 'cascade' }),
	playedAt: integer('played_at', { mode: 'timestamp_ms' })
		.default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
		.notNull(),
	map: text('map'),
	eloMode: text('elo_mode').notNull().default('vp')
});

export const gameScore = sqliteTable(
	'game_score',
	{
		gameId: text('game_id')
			.notNull()
			.references(() => game.id, { onDelete: 'cascade' }),
		memberId: text('member_id')
			.notNull()
			.references(() => roomMember.id, { onDelete: 'cascade' }),
		points: integer('points').notNull(),
		megaCredits: integer('mega_credits'),
		eloDelta: integer('elo_delta').notNull().default(0),
		corporation: text('corporation')
	},
	(table) => [primaryKey({ columns: [table.gameId, table.memberId] })]
);

export const eloSnapshot = sqliteTable(
	'elo_snapshot',
	{
		memberId: text('member_id')
			.notNull()
			.references(() => roomMember.id, { onDelete: 'cascade' }),
		gameId: text('game_id')
			.notNull()
			.references(() => game.id, { onDelete: 'cascade' }),
		eloBefore: integer('elo_before').notNull(),
		eloAfter: integer('elo_after').notNull()
	},
	(table) => [primaryKey({ columns: [table.memberId, table.gameId] })]
);

export const roomRelations = relations(room, ({ many }) => ({
	members: many(roomMember)
}));

export const roomMemberRelations = relations(roomMember, ({ one }) => ({
	room: one(room, { fields: [roomMember.roomName], references: [room.name] })
}));
