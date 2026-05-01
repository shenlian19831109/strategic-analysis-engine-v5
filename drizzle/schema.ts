import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json, float, longtext } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Propositions 表：战略命题
export const propositions = mysqlTable("propositions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  parsedIntents: json("parsedIntents"),
  assignedAgents: json("assignedAgents"),
  status: mysqlEnum("status", ["pending", "analyzing", "completed", "failed"]).default("pending"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Proposition = typeof propositions.$inferSelect;
export type InsertProposition = typeof propositions.$inferInsert;

// Agent Tasks 表：智能体任务
export const agentTasks = mysqlTable("agent_tasks", {
  id: int("id").autoincrement().primaryKey(),
  propositionId: int("propositionId").notNull(),
  agentId: varchar("agentId", { length: 10 }),
  taskType: varchar("taskType", { length: 50 }),
  status: mysqlEnum("status", ["pending", "running", "completed", "failed"]).default("pending"),
  input: json("input"),
  output: json("output"),
  executionTime: int("executionTime"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AgentTask = typeof agentTasks.$inferSelect;
export type InsertAgentTask = typeof agentTasks.$inferInsert;

// Agent Logs 表：智能体执行日志
export const agentLogs = mysqlTable("agent_logs", {
  id: int("id").autoincrement().primaryKey(),
  taskId: int("taskId").notNull(),
  agentId: varchar("agentId", { length: 10 }),
  capability: varchar("capability", { length: 50 }),
  logType: varchar("logType", { length: 50 }),
  message: text("message"),
  metadata: json("metadata"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export type AgentLog = typeof agentLogs.$inferSelect;
export type InsertAgentLog = typeof agentLogs.$inferInsert;

// Knowledge Graph Entities 表
export const kgEntities = mysqlTable("kg_entities", {
  id: int("id").autoincrement().primaryKey(),
  entityId: varchar("entityId", { length: 100 }).unique().notNull(),
  entityType: varchar("entityType", { length: 50 }),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  attributes: json("attributes"),
  weight: float("weight").default(1.0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type KgEntity = typeof kgEntities.$inferSelect;
export type InsertKgEntity = typeof kgEntities.$inferInsert;

// Knowledge Graph Relations 表
export const kgRelations = mysqlTable("kg_relations", {
  id: int("id").autoincrement().primaryKey(),
  sourceEntityId: varchar("sourceEntityId", { length: 100 }).notNull(),
  targetEntityId: varchar("targetEntityId", { length: 100 }).notNull(),
  relationType: varchar("relationType", { length: 100 }).notNull(),
  weight: float("weight").default(1.0),
  confidence: float("confidence").default(0.5),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type KgRelation = typeof kgRelations.$inferSelect;
export type InsertKgRelation = typeof kgRelations.$inferInsert;

// Analysis Reports 表
export const analysisReports = mysqlTable("analysis_reports", {
  id: int("id").autoincrement().primaryKey(),
  propositionId: int("propositionId").notNull(),
  reportTitle: varchar("reportTitle", { length: 255 }).notNull(),
  reportContent: longtext("reportContent"),
  agentContributions: json("agentContributions"),
  humanFeedback: json("humanFeedback"),
  status: mysqlEnum("status", ["draft", "finalized", "archived"]).default("draft"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AnalysisReport = typeof analysisReports.$inferSelect;
export type InsertAnalysisReport = typeof analysisReports.$inferInsert;

// Human Arbiter Feedback 表
export const humanArbiterFeedback = mysqlTable("human_arbiter_feedback", {
  id: int("id").autoincrement().primaryKey(),
  taskId: int("taskId").notNull(),
  userId: int("userId").notNull(),
  rating: int("rating"),
  feedback: text("feedback"),
  correctedOutput: json("correctedOutput"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type HumanArbiterFeedback = typeof humanArbiterFeedback.$inferSelect;
export type InsertHumanArbiterFeedback = typeof humanArbiterFeedback.$inferInsert;
// Session Memory 表 - 用于 GlobalMemory 的短期记忆持久化
export const sessionMemory = mysqlTable("session_memory", {
  id: int("id").autoincrement().primaryKey(),
  sessionKey: varchar("sessionKey", { length: 255 }).notNull().unique(),
  value: longtext("value").notNull(), // JSON 序列化的值
  expiresAt: timestamp("expiresAt"), // 过期时间，用于自动清理
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SessionMemory = typeof sessionMemory.$inferSelect;
export type InsertSessionMemory = typeof sessionMemory.$inferInsert;
