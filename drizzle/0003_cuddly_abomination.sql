CREATE TABLE `app_setting` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
ALTER TABLE `relationship` ADD `last_decay_at` integer NOT NULL DEFAULT 0;
--> statement-breakpoint
UPDATE `relationship`
SET `last_decay_at` = CAST(strftime('%s', 'now') AS INTEGER);
--> statement-breakpoint
UPDATE `relationship`
SET `type` = 'acquaintance'
WHERE `type` IN ('other', 'colleague');