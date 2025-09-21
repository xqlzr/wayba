import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertEmbedSchema, insertWarningSchema, insertChannelConfigSchema, insertGuildSettingsSchema } from "@shared/schema";
import { discordOAuth } from "./services/discord-oauth";
import session from "express-session";

export async function registerRoutes(app: Express): Promise<Server> {
  // Session middleware for Discord OAuth
  app.use(session({
    secret: process.env.SESSION_SECRET || 'xlzr-bot-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
  }));

  // Discord OAuth routes
  app.get('/api/auth/discord', discordOAuth.authorize);
  app.get('/api/auth/discord/callback', discordOAuth.callback);
  app.get('/api/auth/user', discordOAuth.getUser);
  app.post('/api/auth/logout', discordOAuth.logout);

  // Guild stats
  app.get('/api/guilds/:guildId/stats', async (req, res) => {
    try {
      const { guildId } = req.params;
      const guild = await storage.getGuild(guildId);
      
      if (!guild) {
        return res.status(404).json({ error: 'Guild not found' });
      }

      const members = await storage.getGuildMembers(guildId);
      const totalMembers = members.length;
      const activeUsers = members.filter(m => (m.totalXp || 0) > 100).length;
      const totalWarnings = 0; // Simplified for now
      
      res.json({
        totalMembers,
        activeUsers,
        messagesTotal: members.reduce((sum, m) => sum + (m.totalXp || 0) * 2, 0), // Rough estimate
        activeWarnings: totalWarnings
      });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Recent activity
  app.get('/api/guilds/:guildId/activity', async (req, res) => {
    try {
      const { guildId } = req.params;
      const members = await storage.getGuildMembers(guildId);
      
      // Get recent verifications (members with roblox usernames)
      const recentVerifications = members
        .filter(m => m.robloxVerified && m.robloxUsername)
        .slice(0, 5)
        .map(m => ({
          username: m.nickname || 'Unknown',
          robloxUsername: m.robloxUsername,
          timestamp: m.joinedAt
        }));

      // Get top members by level
      const topMembers = await storage.getTopMembersByLevel(guildId, 5);

      res.json({
        recentVerifications,
        topMembers: topMembers.map(m => ({
          username: m.nickname || 'Unknown',
          level: m.level,
          xp: m.totalXp
        }))
      });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Guild members
  app.get('/api/guilds/:guildId/members', async (req, res) => {
    try {
      const { guildId } = req.params;
      const members = await storage.getGuildMembers(guildId);
      
      const membersWithWarnings = await Promise.all(
        members.map(async (member) => {
          const warningCount = await storage.getActiveWarningsCount(member.userId, guildId);
          return {
            ...member,
            warningCount
          };
        })
      );

      res.json(membersWithWarnings);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Embed management
  app.get('/api/guilds/:guildId/embeds', async (req, res) => {
    try {
      const { guildId } = req.params;
      const embeds = await storage.getEmbeds(guildId);
      res.json(embeds);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.post('/api/guilds/:guildId/embeds', async (req, res) => {
    try {
      const { guildId } = req.params;
      const embedData = insertEmbedSchema.parse({ ...req.body, guildId });
      const embed = await storage.createEmbed(embedData);
      res.status(201).json(embed);
    } catch (error) {
      res.status(400).json({ error: 'Invalid embed data' });
    }
  });

  app.put('/api/embeds/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const embed = await storage.updateEmbed(id, updates);
      
      if (!embed) {
        return res.status(404).json({ error: 'Embed not found' });
      }

      res.json(embed);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.delete('/api/embeds/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteEmbed(id);
      
      if (!deleted) {
        return res.status(404).json({ error: 'Embed not found' });
      }

      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Warning system
  app.post('/api/warnings', async (req, res) => {
    try {
      const warningData = insertWarningSchema.parse(req.body);
      const warning = await storage.createWarning(warningData);
      res.status(201).json(warning);
    } catch (error) {
      res.status(400).json({ error: 'Invalid warning data' });
    }
  });

  // Channel configuration
  app.get('/api/guilds/:guildId/channels', async (req, res) => {
    try {
      const { guildId } = req.params;
      const configs = await storage.getChannelConfigs(guildId);
      res.json(configs);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.post('/api/guilds/:guildId/channels', async (req, res) => {
    try {
      const { guildId } = req.params;
      const configData = insertChannelConfigSchema.parse({ ...req.body, guildId });
      const config = await storage.createChannelConfig(configData);
      res.status(201).json(config);
    } catch (error) {
      res.status(400).json({ error: 'Invalid channel config data' });
    }
  });

  // Guild settings
  app.get('/api/guilds/:guildId/settings', async (req, res) => {
    try {
      const { guildId } = req.params;
      const settings = await storage.getGuildSettings(guildId);
      res.json(settings || {});
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.put('/api/guilds/:guildId/settings', async (req, res) => {
    try {
      const { guildId } = req.params;
      let settings = await storage.getGuildSettings(guildId);
      
      if (!settings) {
        const newSettings = insertGuildSettingsSchema.parse({ ...req.body, guildId });
        settings = await storage.createGuildSettings(newSettings);
      } else {
        settings = await storage.updateGuildSettings(guildId, req.body);
      }

      res.json(settings);
    } catch (error) {
      res.status(400).json({ error: 'Invalid settings data' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
