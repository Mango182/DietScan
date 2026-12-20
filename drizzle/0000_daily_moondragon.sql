CREATE TABLE `food` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`restrictions` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `food_name_unique` ON `food` (`name`);--> statement-breakpoint
CREATE TABLE `meal_count_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`sheet_id` integer NOT NULL,
	`label` text NOT NULL,
	`amount` integer DEFAULT 0,
	FOREIGN KEY (`sheet_id`) REFERENCES `meal_count_sheets`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `meal_count_sheets` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`date` text NOT NULL,
	`meal_type` text NOT NULL,
	`total` integer DEFAULT 0 NOT NULL,
	`image_uri` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sheet_date_meal_idx` ON `meal_count_sheets` (`date`,`meal_type`);--> statement-breakpoint
CREATE TABLE `menu` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`date` text NOT NULL,
	`meal_type` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `menu_date_meal_idx` ON `menu` (`date`,`meal_type`);--> statement-breakpoint
CREATE TABLE `menu_food` (
	`menu_id` integer NOT NULL,
	`food_id` integer NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`menu_id`, `food_id`),
	FOREIGN KEY (`menu_id`) REFERENCES `menu`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`food_id`) REFERENCES `food`(`id`) ON UPDATE no action ON DELETE cascade
);
