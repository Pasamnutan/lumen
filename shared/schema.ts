import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User Profile
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  selectedBiome: text("selected_biome").default("forest"),
  selectedPersona: text("selected_persona").default("explorer"),
  growthLevel: integer("growth_level").default(0).notNull(),
  theme: text("theme").default("paper-warm").notNull(),
  fontSize: text("font_size").default("medium").notNull(),
  reducedMotion: boolean("reduced_motion").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Micro Actions
export const actions = pgTable("actions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // "emotion", "eco", "combined"
  duration: integer("duration").notNull(), // minutes
  icon: text("icon").notNull(),
  growthValue: integer("growth_value").default(5).notNull(),
  steps: jsonb("steps").notNull(), // Array of step objects
  tags: text("tags").array().default(sql`ARRAY[]::text[]`).notNull(),
});

export const insertActionSchema = createInsertSchema(actions).omit({ id: true });
export type InsertAction = z.infer<typeof insertActionSchema>;
export type Action = typeof actions.$inferSelect;

// User Action Completions
export const userActions = pgTable("user_actions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  actionId: varchar("action_id").notNull().references(() => actions.id),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
  moodBefore: integer("mood_before"),
  moodAfter: integer("mood_after"),
  notes: text("notes"),
});

export const insertUserActionSchema = createInsertSchema(userActions).omit({ id: true, completedAt: true });
export type InsertUserAction = z.infer<typeof insertUserActionSchema>;
export type UserAction = typeof userActions.$inferSelect;

// Journal/Memory Entries
export const memories = pgTable("memories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  mood: integer("mood"), // 1-10 scale
  isPinned: boolean("is_pinned").default(false).notNull(),
  biomeSnapshot: jsonb("biome_snapshot"), // snapshot of biome state at time of entry
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertMemorySchema = createInsertSchema(memories).omit({ id: true, createdAt: true });
export type InsertMemory = z.infer<typeof insertMemorySchema>;
export type Memory = typeof memories.$inferSelect;

// Chat Messages
export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: text("role").notNull(), // "user" or "assistant"
  content: text("content").notNull(),
  provenance: text("provenance"), // AI reasoning for assistant messages
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({ id: true, createdAt: true });
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;

// Biome State (for trends tracking)
export const biomeStates = pgTable("biome_states", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  growthLevel: integer("growth_level").notNull(),
  actionsCompleted: integer("actions_completed").default(0).notNull(),
  averageMood: integer("average_mood"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const insertBiomeStateSchema = createInsertSchema(biomeStates).omit({ id: true, timestamp: true });
export type InsertBiomeState = z.infer<typeof insertBiomeStateSchema>;
export type BiomeState = typeof biomeStates.$inferSelect;
