import { Message, PermissionFlagsBits } from 'discord.js';
import { storage } from '../../storage';

export class WarningCommand {
  name = 'warn';
  description = 'Issue warnings to members';
  aliases = ['warning'];

  async execute(message: Message, args: string[]) {
    const guildId = message.guild?.id;
    if (!guildId) return;

    // Check permissions
    if (!message.member?.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      return message.reply('❌ You need the "Moderate Members" permission to use this command.');
    }

    const subcommand = args[0]?.toLowerCase();

    switch (subcommand) {
      case 'add':
        await this.handleAdd(message, args.slice(1));
        break;
      case 'list':
        await this.handleList(message, args.slice(1));
        break;
      case 'remove':
        await this.handleRemove(message, args.slice(1));
        break;
      default:
        message.reply('Usage: `!warn <add|list|remove> [user] [reason]`');
    }
  }

  private async handleAdd(message: Message, args: string[]) {
    const guildId = message.guild?.id!;
    const targetUser = message.mentions.users.first();

    if (!targetUser) {
      return message.reply('Please mention a user to warn.');
    }

    const reason = args.slice(1).join(' ') || 'No reason provided';

    try {
      // Ensure user exists in database
      let user = await storage.getUser(targetUser.id);
      if (!user) {
        user = await storage.createUser({
          id: targetUser.id,
          username: targetUser.username,
          discriminator: targetUser.discriminator,
          avatar: targetUser.avatar,
        });
      }

      // Create warning
      const warning = await storage.createWarning({
        userId: targetUser.id,
        guildId,
        moderatorId: message.author.id,
        reason,
      });

      // Get total warning count
      const warningCount = await storage.getActiveWarningsCount(targetUser.id, guildId);

      const embed = {
        title: '⚠️ Warning Issued',
        fields: [
          { name: 'User', value: `<@${targetUser.id}>`, inline: true },
          { name: 'Moderator', value: `<@${message.author.id}>`, inline: true },
          { name: 'Reason', value: reason, inline: false },
          { name: 'Total Warnings', value: warningCount.toString(), inline: true }
        ],
        color: 0xfbbf24,
        timestamp: new Date().toISOString()
      };

      message.reply({ embeds: [embed] });

      // Try to DM the user
      try {
        await targetUser.send(`You have received a warning in **${message.guild?.name}** for: ${reason}`);
      } catch {
        // Ignore if can't DM
      }

    } catch (error) {
      console.error('Warning error:', error);
      message.reply('❌ Failed to issue warning.');
    }
  }

  private async handleList(message: Message, args: string[]) {
    const guildId = message.guild?.id!;
    const targetUser = message.mentions.users.first() || message.author;

    try {
      const warnings = await storage.getWarnings(targetUser.id, guildId);
      const activeWarnings = warnings.filter(w => w.active);

      if (activeWarnings.length === 0) {
        return message.reply(`${targetUser.username} has no active warnings.`);
      }

      const warningList = activeWarnings.map((w, i) => 
        `${i + 1}. **${w.reason}** - <t:${Math.floor(w.createdAt!.getTime() / 1000)}:R>`
      ).join('\n');

      const embed = {
        title: `⚠️ Warnings for ${targetUser.username}`,
        description: warningList,
        color: 0xfbbf24,
        footer: {
          text: `Total: ${activeWarnings.length} active warnings`
        }
      };

      message.reply({ embeds: [embed] });
    } catch (error) {
      message.reply('❌ Failed to fetch warnings.');
    }
  }

  private async handleRemove(message: Message, args: string[]) {
    // Implementation for removing warnings would go here
    message.reply('Warning removal feature not yet implemented. Use the dashboard for advanced warning management.');
  }
}
