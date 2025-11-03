ALTER TABLE `transactions` ADD `ticketNumber` varchar(50) NOT NULL;--> statement-breakpoint
ALTER TABLE `transactions` ADD `vehiclePlate` varchar(50);--> statement-breakpoint
ALTER TABLE `transactions` ADD `vehicleDescription` text;--> statement-breakpoint
ALTER TABLE `transactions` ADD `depositedAt` timestamp DEFAULT (now()) NOT NULL;--> statement-breakpoint
ALTER TABLE `transactions` ADD `retrievedAt` timestamp;