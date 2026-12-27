CREATE TABLE `action_performance` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`relationship_id` integer NOT NULL,
	`action_id` integer,
	`action_name` text NOT NULL,
	`event_type` text DEFAULT 'completion' NOT NULL,
	`performed_at` integer NOT NULL,
	`score_before` integer NOT NULL,
	`score_delta` integer NOT NULL,
	`score_after` integer NOT NULL,
	FOREIGN KEY (`relationship_id`) REFERENCES `relationship`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`action_id`) REFERENCES `action`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `action_performance_relationship_idx` ON `action_performance` (`relationship_id`);--> statement-breakpoint
CREATE INDEX `action_performance_action_idx` ON `action_performance` (`action_id`);--> statement-breakpoint
CREATE INDEX `action_performance_performed_at_idx` ON `action_performance` (`performed_at`);