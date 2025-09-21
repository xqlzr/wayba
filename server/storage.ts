import {
  type User, type Guild, type GuildMember, type Warning, type Embed, type ChannelConfig, type GuildSettings,
  type InsertUser, type InsertGuild, type InsertGuildMember, type InsertWarning, 
  type InsertEmbed, type InsertChannelConfig, type InsertGuildSettings
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Guilds
  getGuild(id: string): Promise<Guild | undefined>;
  createGuild(guild: InsertGuild): Promise<Guild>;
  
  // Guild Members
  getGuildMember(userId: string, guildId: string): Promise<GuildMember | undefined>;
  getGuildMembers(guildId: string): Promise<GuildMember[]>;
  getTopMembersByLevel(guildId: string, limit: number): Promise<GuildMember[]>;
  createGuildMember(member: InsertGuildMember): Promise<GuildMember>;
  updateGuildMember(userId: string, guildId: string, updates: Partial<GuildMember>): Promise<GuildMember | undefined>;
  
  // Warnings
  getWarnings(userId: string, guildId: string): Promise<Warning[]>;
  getActiveWarningsCount(userId: string, guildId: string): Promise<number>;
  createWarning(warning: InsertWarning): Promise<Warning>;
  
  // Embeds
  getEmbeds(guildId: string): Promise<Embed[]>;
  getEmbed(id: string): Promise<Embed | undefined>;
  createEmbed(embed: InsertEmbed): Promise<Embed>;
  updateEmbed(id: string, updates: Partial<Embed>): Promise<Embed | undefined>;
  deleteEmbed(id: string): Promise<boolean>;
  
  // Channel Configs
  getChannelConfig(channelId: string): Promise<ChannelConfig | undefined>;
  getChannelConfigs(guildId: string): Promise<ChannelConfig[]>;
  createChannelConfig(config: InsertChannelConfig): Promise<ChannelConfig>;
  updateChannelConfig(channelId: string, updates: Partial<ChannelConfig>): Promise<ChannelConfig | undefined>;
  
  // Guild Settings
  getGuildSettings(guildId: string): Promise<GuildSettings | undefined>;
  createGuildSettings(settings: InsertGuildSettings): Promise<GuildSettings>;
  updateGuildSettings(guildId: string, updates: Partial<GuildSettings>): Promise<GuildSettings | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private guilds: Map<string, Guild> = new Map();
  private guildMembers: Map<string, GuildMember> = new Map();
  private warnings: Map<string, Warning> = new Map();
  private embeds: Map<string, Embed> = new Map();
  private channelConfigs: Map<string, ChannelConfig> = new Map();
  private guildSettings: Map<string, GuildSettings> = new Map();

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const user: User = { 
      ...insertUser, 
      discriminator: insertUser.discriminator || null,
      avatar: insertUser.avatar || null,
      createdAt: new Date() 
    };
    this.users.set(user.id, user);
    return user;
  }

  // Guilds
  async getGuild(id: string): Promise<Guild | undefined> {
    return this.guilds.get(id);
  }

  async createGuild(insertGuild: InsertGuild): Promise<Guild> {
    const guild: Guild = { 
      ...insertGuild, 
      prefix: insertGuild.prefix || null,
      icon: insertGuild.icon || null,
      createdAt: new Date() 
    };
    this.guilds.set(guild.id, guild);
    return guild;
  }

  // Guild Members
  async getGuildMember(userId: string, guildId: string): Promise<GuildMember | undefined> {
    const key = `${userId}-${guildId}`;
    return this.guildMembers.get(key);
  }

  async getGuildMembers(guildId: string): Promise<GuildMember[]> {
    return Array.from(this.guildMembers.values()).filter(member => member.guildId === guildId);
  }

  async getTopMembersByLevel(guildId: string, limit: number): Promise<GuildMember[]> {
    return Array.from(this.guildMembers.values())
      .filter(member => member.guildId === guildId)
      .sort((a, b) => (b.level || 1) - (a.level || 1) || (b.totalXp || 0) - (a.totalXp || 0))
      .slice(0, limit);
  }

  async createGuildMember(insertMember: InsertGuildMember): Promise<GuildMember> {
    const id = randomUUID();
    const member: GuildMember = { 
      ...insertMember, 
      id, 
      nickname: insertMember.nickname || null,
      level: insertMember.level || 1,
      xp: insertMember.xp || 0,
      totalXp: insertMember.totalXp || 0,
      robloxUsername: insertMember.robloxUsername || null,
      robloxVerified: insertMember.robloxVerified || false,
      joinedAt: new Date() 
    };
    const key = `${member.userId}-${member.guildId}`;
    this.guildMembers.set(key, member);
    return member;
  }

  async updateGuildMember(userId: string, guildId: string, updates: Partial<GuildMember>): Promise<GuildMember | undefined> {
    const key = `${userId}-${guildId}`;
    const member = this.guildMembers.get(key);
    if (!member) return undefined;
    
    const updated = { ...member, ...updates };
    this.guildMembers.set(key, updated);
    return updated;
  }

  // Warnings
  async getWarnings(userId: string, guildId: string): Promise<Warning[]> {
    return Array.from(this.warnings.values()).filter(
      warning => warning.userId === userId && warning.guildId === guildId
    );
  }

  async getActiveWarningsCount(userId: string, guildId: string): Promise<number> {
    return Array.from(this.warnings.values()).filter(
      warning => warning.userId === userId && warning.guildId === guildId && warning.active
    ).length;
  }

  async createWarning(insertWarning: InsertWarning): Promise<Warning> {
    const id = randomUUID();
    const warning: Warning = { ...insertWarning, id, active: true, createdAt: new Date() };
    this.warnings.set(id, warning);
    return warning;
  }

  // Embeds
  async getEmbeds(guildId: string): Promise<Embed[]> {
    return Array.from(this.embeds.values()).filter(embed => embed.guildId === guildId);
  }

  async getEmbed(id: string): Promise<Embed | undefined> {
    return this.embeds.get(id);
  }

  async createEmbed(insertEmbed: InsertEmbed): Promise<Embed> {
    const id = randomUUID();
    const embed: Embed = { 
      ...insertEmbed, 
      id, 
      title: insertEmbed.title || null,
      description: insertEmbed.description || null,
      url: insertEmbed.url || null,
      imageUrl: insertEmbed.imageUrl || null,
      thumbnailUrl: insertEmbed.thumbnailUrl || null,
      footerText: insertEmbed.footerText || null,
      color: insertEmbed.color || "#5865f2",
      createdAt: new Date() 
    };
    this.embeds.set(id, embed);
    return embed;
  }

  async updateEmbed(id: string, updates: Partial<Embed>): Promise<Embed | undefined> {
    const embed = this.embeds.get(id);
    if (!embed) return undefined;
    
    const updated = { ...embed, ...updates };
    this.embeds.set(id, updated);
    return updated;
  }

  async deleteEmbed(id: string): Promise<boolean> {
    return this.embeds.delete(id);
  }

  // Channel Configs
  async getChannelConfig(channelId: string): Promise<ChannelConfig | undefined> {
    return Array.from(this.channelConfigs.values()).find(config => config.channelId === channelId);
  }

  async getChannelConfigs(guildId: string): Promise<ChannelConfig[]> {
    return Array.from(this.channelConfigs.values()).filter(config => config.guildId === guildId);
  }

  async createChannelConfig(insertConfig: InsertChannelConfig): Promise<ChannelConfig> {
    const id = randomUUID();
    const config: ChannelConfig = { ...insertConfig, id, createdAt: new Date() };
    this.channelConfigs.set(id, config);
    return config;
  }

  async updateChannelConfig(channelId: string, updates: Partial<ChannelConfig>): Promise<ChannelConfig | undefined> {
    const config = Array.from(this.channelConfigs.values()).find(c => c.channelId === channelId);
    if (!config) return undefined;
    
    const updated = { ...config, ...updates };
    this.channelConfigs.set(config.id, updated);
    return updated;
  }

  // Guild Settings
  async getGuildSettings(guildId: string): Promise<GuildSettings | undefined> {
    return Array.from(this.guildSettings.values()).find(settings => settings.guildId === guildId);
  }

  async createGuildSettings(insertSettings: InsertGuildSettings): Promise<GuildSettings> {
    const id = randomUUID();
    const settings: GuildSettings = { 
      ...insertSettings, 
      id,
      welcomeChannelId: insertSettings.welcomeChannelId || null,
      welcomeMessage: insertSettings.welcomeMessage || null,
      goodbyeMessage: insertSettings.goodbyeMessage || null,
      verificationKeywords: insertSettings.verificationKeywords || null,
      levelRoleRewards: insertSettings.levelRoleRewards || null,
      xpPerMessage: insertSettings.xpPerMessage || 15,
      xpCooldown: insertSettings.xpCooldown || 60,
      createdAt: new Date() 
    };
    this.guildSettings.set(id, settings);
    return settings;
  }

  async updateGuildSettings(guildId: string, updates: Partial<GuildSettings>): Promise<GuildSettings | undefined> {
    const settings = Array.from(this.guildSettings.values()).find(s => s.guildId === guildId);
    if (!settings) return undefined;
    
    const updated = { ...settings, ...updates };
    this.guildSettings.set(settings.id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
