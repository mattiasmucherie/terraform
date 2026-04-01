CREATE TABLE `elo_snapshot` (
	`member_id` text NOT NULL,
	`game_id` text NOT NULL,
	`elo_before` integer NOT NULL,
	`elo_after` integer NOT NULL,
	PRIMARY KEY(`member_id`, `game_id`),
	FOREIGN KEY (`member_id`) REFERENCES `room_member`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`game_id`) REFERENCES `game`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `game` (
	`id` text PRIMARY KEY NOT NULL,
	`room_name` text NOT NULL,
	`played_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`map` text,
	FOREIGN KEY (`room_name`) REFERENCES `room`(`name`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `game_score` (
	`game_id` text NOT NULL,
	`member_id` text NOT NULL,
	`points` integer NOT NULL,
	`mega_credits` integer,
	`elo_delta` integer DEFAULT 0 NOT NULL,
	`corporation` text,
	PRIMARY KEY(`game_id`, `member_id`),
	FOREIGN KEY (`game_id`) REFERENCES `game`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`member_id`) REFERENCES `room_member`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `room` (
	`name` text PRIMARY KEY NOT NULL,
	`display_name` text NOT NULL,
	`password_hash` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`elo_mode` text DEFAULT 'vp' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `room_member` (
	`id` text PRIMARY KEY NOT NULL,
	`room_name` text NOT NULL,
	`name` text NOT NULL,
	`joined_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`elo` integer DEFAULT 1000 NOT NULL,
	FOREIGN KEY (`room_name`) REFERENCES `room`(`name`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `room_member_room_name` ON `room_member` (`room_name`,`name`);