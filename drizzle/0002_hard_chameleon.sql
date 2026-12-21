PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_action` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`relationship_id` integer NOT NULL,
	`reward` integer NOT NULL,
	`expiration_date` integer,
	FOREIGN KEY (`relationship_id`) REFERENCES `relationship`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_action`("id", "name", "relationship_id", "reward", "expiration_date") SELECT "id", "name", "relationship_id", "reward", "expiration_date" FROM `action`;--> statement-breakpoint
DROP TABLE `action`;--> statement-breakpoint
ALTER TABLE `__new_action` RENAME TO `action`;--> statement-breakpoint
PRAGMA foreign_keys=ON;