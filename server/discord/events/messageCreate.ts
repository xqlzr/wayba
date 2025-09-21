import { Message, Collection } from 'discord.js';
import { storage } from '../../storage';

export class MessageCreateEvent {
  static async handle(message: Message, commands: Collection<string, any>, prefix: string) {
    // Ignore bot messages
    if (message.author.bot || !message.guild) return;

    const guildId = message.guild.id;
    const userId = message.author.id;

    // Handle XP and leveling
    await this.handleLeveling(message, userId, guildId);

    // Handle channel restrictions
    await this.handleChannelRestrictions(message);

    // Handle commands
    if (message.content.startsWith(prefix)) {
      await this.handleCommand(message, commands, prefix);
    }
  }

  private static async handleLeveling(message: Message, userId: string, guildId: string) {
    try {
      // Get guild settings for XP configuration
      const guildSettings = await storage.getGuildSettings(guildId);
      const xpPerMessage = guildSettings?.xpPerMessage || 15;
      const xpCooldown = guildSettings?.xpCooldown || 60; // seconds

      // Check cooldown (simplified - in production, use Redis or similar)
      // For now, award XP for every message

      // Get or create guild member
      let member = await storage.getGuildMember(userId, guildId);
      if (!member) {
        // Ensure user exists
        let user = await storage.getUser(userId);
        if (!user) {
          user = await storage.createUser({
            id: userId,
            username: message.author.username,
            discriminator: message.author.discriminator,
            avatar: message.author.avatar,
          });
        }

        member = await storage.createGuildMember({
          userId,
          guildId,
          nickname: message.member?.nickname,
        });
      }

      // Calculate new XP and level
      const newXp = (member.xp || 0) + xpPerMessage;
      const newTotalXp = (member.totalXp || 0) + xpPerMessage;
      const newLevel = Math.floor(newTotalXp / 1000) + 1; // 1000 XP per level
      const oldLevel = member.level || 1;

      // Update member
      await storage.updateGuildMember(userId, guildId, {
        xp: newXp >= 1000 ? newXp - 1000 : newXp,
        totalXp: newTotalXp,
        level: newLevel,
      });

      // Check if user leveled up
      if (newLevel > oldLevel) {
        const embed = {
          title: '🎉 Level Up!',
          description: `Congratulations <@${userId}>! You reached level **${newLevel}**!`,
          color: 0x00ff00,
          thumbnail: {
            url: message.author.displayAvatarURL({ extension: 'png' })
          }
        };

        if (message.channel.isTextBased()) {
          message.channel.send({ embeds: [embed] });
        }

        // Check for level role rewards
        if (guildSettings?.levelRoleRewards) {
          const roleRewards = guildSettings.levelRoleRewards as any;
          const roleId = roleRewards[newLevel.toString()];
          if (roleId) {
            try {
              const role = message.guild?.roles.cache.get(roleId);
              if (role && message.member) {
                await message.member.roles.add(role);
                if (message.channel.isTextBased()) {
                  message.channel.send(`🏆 <@${userId}> earned the **${role.name}** role for reaching level ${newLevel}!`);
                }
              }
            } catch (error) {
              console.log('Could not assign level role (insufficient permissions)');
            }
          }
        }
      }
    } catch (error) {
      console.error('Leveling error:', error);
    }
  }

  private static async handleChannelRestrictions(message: Message) {
    try {
      const channelConfig = await storage.getChannelConfig(message.channel.id);
      if (!channelConfig) return;

      const isCommand = message.content.startsWith('!');
      const hasAttachments = message.attachments.size > 0;
      const hasLinks = /https?:\/\//.test(message.content);

      let shouldDelete = false;

      switch (channelConfig.type) {
        case 'commandonly':
          if (!isCommand) shouldDelete = true;
          break;
        case 'mediaonly':
          if (!hasAttachments && !hasLinks) shouldDelete = true;
          break;
        case 'chatonly':
          if (isCommand) shouldDelete = true;
          break;
      }

      if (shouldDelete) {
        await message.delete();
        const typeMessages = {
          commandonly: 'This channel is for commands only.',
          mediaonly: 'This channel is for media only (images, videos, links).',
          chatonly: 'Commands are not allowed in this channel.'
        };
        
        if (message.channel.isTextBased()) {
          const warning = await message.channel.send(`❌ <@${message.author.id}> ${typeMessages[channelConfig.type as keyof typeof typeMessages]}`);
          setTimeout(() => warning.delete().catch(() => {}), 5000);
        }
      }
    } catch (error) {
      console.error('Channel restriction error:', error);
    }
  }

  private static async handleCommand(message: Message, commands: Collection<string, any>, prefix: string) {
    const args = message.content.slice(prefix.length).trim().split(/ +/);
    const commandName = args.shift()?.toLowerCase();

    if (!commandName) return;

    const command = commands.get(commandName) || commands.find((cmd: any) => cmd.aliases?.includes(commandName));
    if (!command) return;

    try {
      await command.execute(message, args);
    } catch (error) {
      console.error('Command error:', error);
      message.reply('❌ There was an error executing that command.');
    }
  }
}
