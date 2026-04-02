ALTER TABLE `game` ADD `elo_mode` text DEFAULT 'vp' NOT NULL;--> statement-breakpoint
UPDATE `game` SET `elo_mode` = (SELECT `elo_mode` FROM `room` WHERE `room`.`name` = `game`.`room_name`);--> statement-breakpoint
ALTER TABLE `room_member` DROP COLUMN `elo`;
