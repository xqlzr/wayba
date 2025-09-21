import { GuildMember, PartialGuildMember } from 'discord.js';
import { storage } from '../../storage';

export class GuildMemberRemoveEvent {
  static async handle(member: GuildMember | PartialGuildMember) {
    const guildId = member.guild.id;
    const userId = member.user?.id;

    if (!userId) return;

    try {
      // Get guild settings for goodbye message
      const guildSettings = await storage.getGuildSettings(guildId);
      if (guildSettings?.welcomeChannelId && guildSettings.goodbyeMessage) {
        try {
          const goodbyeChannel = member.guild.channels.cache.get(guildSettings.welcomeChannelId);
          if (goodbyeChannel?.isTextBased()) {
            const goodbyeData = guildSettings.goodbyeMessage as any;
            
            // Replace placeholders in goodbye message
            const processMessage = (text: string) => {
              return text
                .replace(/{user}/g, `**${member.user?.username}**`)
                .replace(/{username}/g, member.user?.username || 'Unknown')
                .replace(/{server}/g, member.guild.name)
                .replace(/{membercount}/g, member.guild.memberCount.toString());
            };

            if (goodbyeData.embed) {
              const embed = {
                ...goodbyeData.embed,
                title: processMessage(goodbyeData.embed.title || ''),
                description: processMessage(goodbyeData.embed.description || ''),
                color: parseInt(goodbyeData.embed.color?.replace('#', '') || 'ff0000', 16),
              };

              await goodbyeChannel.send({ embeds: [embed] });
            } else if (goodbyeData.content) {
              await goodbyeChannel.send(processMessage(goodbyeData.content));
            }
          }
        } catch (error) {
          console.error('Goodbye message error:', error);
        }
      }

      // Note: We don't delete the guild member from the database
      // to preserve their level/XP data in case they rejoin

    } catch (error) {
      console.error('Guild member remove error:', error);
    }
  }
}
