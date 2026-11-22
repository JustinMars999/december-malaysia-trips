CREATE TABLE `trip_stop_events` (
	`revision` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`request_id` text NOT NULL,
	`stop_id` text NOT NULL,
	`version` integer NOT NULL,
	`action` text NOT NULL,
	`stop_json` text,
	`recorded_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `trip_stop_events_request` ON `trip_stop_events` (`request_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `trip_stop_events_version` ON `trip_stop_events` (`stop_id`,`version`);