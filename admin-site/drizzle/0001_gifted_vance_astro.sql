ALTER TABLE `records` ADD `placement` text DEFAULT 'feed' NOT NULL;--> statement-breakpoint
ALTER TABLE `records` ADD `metadata` text DEFAULT '{}' NOT NULL;