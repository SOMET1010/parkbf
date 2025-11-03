CREATE TABLE `parkingAssignments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`parkingId` int NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `parkingAssignments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `parkings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`address` text NOT NULL,
	`latitude` varchar(50) NOT NULL,
	`longitude` varchar(50) NOT NULL,
	`type` enum('ecole','hopital','marche','administration','loisir','cimetiere','autre') NOT NULL,
	`capacity` int,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `parkings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tarifs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`parkingType` enum('ecole','hopital','marche','administration','loisir','cimetiere','autre') NOT NULL,
	`vehicleType` enum('velo','moto','voiture') NOT NULL,
	`prixUnitaire` int NOT NULL,
	`prixAbonnement` int,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tarifs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`parkingId` int NOT NULL,
	`vehicleType` enum('velo','moto','voiture') NOT NULL,
	`amount` int NOT NULL,
	`paymentMethod` enum('orange_money','moov_money','especes') NOT NULL,
	`paymentStatus` enum('pending','completed','failed') NOT NULL DEFAULT 'pending',
	`qrCode` varchar(255) NOT NULL,
	`validatedAt` timestamp,
	`validatedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp NOT NULL,
	CONSTRAINT `transactions_id` PRIMARY KEY(`id`),
	CONSTRAINT `transactions_qrCode_unique` UNIQUE(`qrCode`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','parqueur') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD `phoneNumber` varchar(20);