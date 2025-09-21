import { GuildMember } from 'discord.js';
import { storage } from '../../storage';

export class GuildMemberAddEvent {
  static async handle(member: GuildMember) {
    const guildId = member.guild.id;
    const userId = member.user.id;

    try {
      // Ensure user exists in database
      let user = await storage.getUser(userId);
      if (!user) {
        user = await storage.createUser({
          id: userId,
          username: member.user.username,
          discriminator: member.user.discriminator,
          avatar: member.user.avatar,
        });
      }

      // Create guild member entry
      await storage.createGuildMember({
        userId,
        guildId,
        nickname: member.nickname,
      });

      // Get guild settings for welcome message
      const guildSettings = await storage.getGuildSettings(guildId);
      if (guildSettings?.welcomeChannelId && guildSettings.welcomeMessage) {
        try {
          const welcomeChannel = member.guild.channels.cache.get(guildSettings.welcomeChannelId);
          if (welcomeChannel?.isTextBased()) {
            const welcomeData = guildSettings.welcomeMessage as any;
            
            // Replace placeholders in welcome message
            const processMessage = (text: string) => {
              return text
                .replace(/{user}/g, `<@${userId}>`)
                .replace(/{username}/g, member.user.username)
                .replace(/{server}/g, member.guild.name)
                .replace(/{membercount}/g, member.guild.memberCount.toString());
            };

            if (welcomeData.embed) {
              const embed = {
                ...welcomeData.embed,
                title: processMessage(welcomeData.embed.title || ''),
                description: processMessage(welcomeData.embed.description || ''),
                color: parseInt(welcomeData.embed.color?.replace('#', '') || '5865f2', 16),
              };

              await welcomeChannel.send({ embeds: [embed] });
            } else if (welcomeData.content) {
              await welcomeChannel.send(processMessage(welcomeData.content));
            }
          }
        } catch (error) {
          console.error('Welcome message error:', error);
        }
      }

    } catch (error) {
      console.error('Guild member add error:', error);
    }
  }
}
