CREATE TABLE `agent_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`taskId` int NOT NULL,
	`agentId` varchar(10),
	`capability` varchar(50),
	`logType` varchar(50),
	`message` text,
	`metadata` json,
	`timestamp` timestamp DEFAULT (now()),
	CONSTRAINT `agent_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `agent_tasks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`propositionId` int NOT NULL,
	`agentId` varchar(10),
	`taskType` varchar(50),
	`status` enum('pending','running','completed','failed') DEFAULT 'pending',
	`input` json,
	`output` json,
	`executionTime` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `agent_tasks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `analysis_reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`propositionId` int NOT NULL,
	`reportTitle` varchar(255) NOT NULL,
	`reportContent` longtext,
	`agentContributions` json,
	`humanFeedback` json,
	`status` enum('draft','finalized','archived') DEFAULT 'draft',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `analysis_reports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `human_arbiter_feedback` (
	`id` int AUTO_INCREMENT NOT NULL,
	`taskId` int NOT NULL,
	`userId` int NOT NULL,
	`rating` int,
	`feedback` text,
	`correctedOutput` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `human_arbiter_feedback_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `kg_entities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`entityId` varchar(100) NOT NULL,
	`entityType` varchar(50),
	`name` varchar(255) NOT NULL,
	`description` text,
	`attributes` json,
	`weight` float DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `kg_entities_id` PRIMARY KEY(`id`),
	CONSTRAINT `kg_entities_entityId_unique` UNIQUE(`entityId`)
);
--> statement-breakpoint
CREATE TABLE `kg_relations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sourceEntityId` varchar(100) NOT NULL,
	`targetEntityId` varchar(100) NOT NULL,
	`relationType` varchar(100) NOT NULL,
	`weight` float DEFAULT 1,
	`confidence` float DEFAULT 0.5,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `kg_relations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `propositions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`parsedIntents` json,
	`assignedAgents` json,
	`status` enum('pending','analyzing','completed','failed') DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `propositions_id` PRIMARY KEY(`id`)
);
