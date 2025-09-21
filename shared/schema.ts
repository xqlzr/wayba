import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table for Discord users
export const users = pgTable("users", {
  id: varchar("id").primaryKey(), // Discord user ID
  username: text("username").notNull(),
  discriminator: text("discriminator"),
  avatar: text("avatar"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Guilds table for Discord servers
export const guilds = pgTable("guilds", {
  id: varchar("id").primaryKey(), // Discord guild ID
  name: text("name").notNull(),
  icon: text("icon"),
  ownerId: varchar("owner_id").notNull(),
  prefix: text("prefix").default("!"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Guild members with leveling data
export const guildMembers = pgTable("guild_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  guildId: varchar("guild_id").notNull().references(() => guilds.id),
  nickname: text("nickname"),
  level: integer("level").default(1),
  xp: integer("xp").default(0),
  totalXp: integer("total_xp").default(0),
  robloxUsername: text("roblox_username"),
  robloxVerified: boolean("roblox_verified").default(false),
  joinedAt: timestamp("joined_at").defaultNow(),
});

// Warnings system
export const warnings = pgTable("warnings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  guildId: varchar("guild_id").notNull().references(() => guilds.id),
  moderatorId: varchar("moderator_id").notNull().references(() => users.id),
  reason: text("reason").notNull(),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Custom embeds
export const embeds = pgTable("embeds", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  guildId: varchar("guild_id").notNull().references(() => guilds.id),
  name: text("name").notNull(),
  title: text("title"),
  description: text("description"),
  color: text("color").default("#5865f2"),
  url: text("url"),
  imageUrl: text("image_url"),
  thumbnailUrl: text("thumbnail_url"),
  footerText: text("footer_text"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Channel configurations
export const channelConfigs = pgTable("channel_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  channelId: varchar("channel_id").notNull(),
  guildId: varchar("guild_id").notNull().references(() => guilds.id),
  type: text("type").notNull(), // 'commandonly', 'mediaonly', 'chatonly'
  createdAt: timestamp("created_at").defaultNow(),
});

// Guild settings
export const guildSettings = pgTable("guild_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  guildId: varchar("guild_id").notNull().references(() => guilds.id),
  welcomeChannelId: varchar("welcome_channel_id"),
  welcomeMessage: jsonb("welcome_message"), // Store embed data as JSON
  goodbyeMessage: jsonb("goodbye_message"),
  verificationKeywords: jsonb("verification_keywords").default('[]'), // Array of keyword-role pairs
  levelRoleRewards: jsonb("level_role_rewards").default('{}'), // Level -> Role mapping
  xpPerMessage: integer("xp_per_message").default(15),
  xpCooldown: integer("xp_cooldown").default(60), // seconds
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ createdAt: true });
export const insertGuildSchema = createInsertSchema(guilds).omit({ createdAt: true });
export const insertGuildMemberSchema = createInsertSchema(guildMembers).omit({ id: true, joinedAt: true });
export const insertWarningSchema = createInsertSchema(warnings).omit({ id: true, createdAt: true });
export const insertEmbedSchema = createInsertSchema(embeds).omit({ id: true, createdAt: true });
export const insertChannelConfigSchema = createInsertSchema(channelConfigs).omit({ id: true, createdAt: true });
export const insertGuildSettingsSchema = createInsertSchema(guildSettings).omit({ id: true, createdAt: true });

// Types
export type User = typeof users.$inferSelect;
export type Guild = typeof guilds.$inferSelect;
export type GuildMember = typeof guildMembers.$inferSelect;
export type Warning = typeof warnings.$inferSelect;
export type Embed = typeof embeds.$inferSelect;
export type ChannelConfig = typeof channelConfigs.$inferSelect;
export type GuildSettings = typeof guildSettings.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertGuild = z.infer<typeof insertGuildSchema>;
export type InsertGuildMember = z.infer<typeof insertGuildMemberSchema>;
export type InsertWarning = z.infer<typeof insertWarningSchema>;
export type InsertEmbed = z.infer<typeof insertEmbedSchema>;
export type InsertChannelConfig = z.infer<typeof insertChannelConfigSchema>;
export type InsertGuildSettings = z.infer<typeof insertGuildSettingsSchema>;
