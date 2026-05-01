CREATE TABLE `session_memory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionKey` varchar(255) NOT NULL,
	`value` longtext NOT NULL,
	`expiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `session_memory_id` PRIMARY KEY(`id`),
	CONSTRAINT `session_memory_sessionKey_unique` UNIQUE(`sessionKey`)
);
