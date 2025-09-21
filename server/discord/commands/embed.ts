import { Message, PermissionFlagsBits } from 'discord.js';
import { storage } from '../../storage';

export class EmbedCommand {
  name = 'embed';
  description = 'Create, edit, or send embed messages';

  async execute(message: Message, args: string[]) {
    const guildId = message.guild?.id;
    if (!guildId) return;

    // Check permissions
    if (!message.member?.permissions.has(PermissionFlagsBits.ManageMessages)) {
      return message.reply('❌ You need the "Manage Messages" permission to use this command.');
    }

    const subcommand = args[0]?.toLowerCase();

    switch (subcommand) {
      case 'create':
        await this.handleCreate(message, args.slice(1));
        break;
      case 'send':
        await this.handleSend(message, args.slice(1));
        break;
      case 'list':
        await this.handleList(message);
        break;
      default:
        message.reply('Usage: `!embed <create|send|list> [options]`');
    }
  }

  private async handleCreate(message: Message, args: string[]) {
    const guildId = message.guild?.id!;
    const name = args[0];
    
    if (!name) {
      return message.reply('Please provide a name for the embed. Usage: `!embed create <name>`');
    }

    // Create a basic embed structure
    const embedData = {
      guildId,
      name,
      title: 'New Embed',
      description: 'Edit this embed in the dashboard',
      color: '#5865f2'
    };

    try {
      const embed = await storage.createEmbed(embedData);
      message.reply(`✅ Created embed "${name}" with ID: ${embed.id}. Edit it in the dashboard!`);
    } catch (error) {
      message.reply('❌ Failed to create embed.');
    }
  }

  private async handleSend(message: Message, args: string[]) {
    const guildId = message.guild?.id!;
    const embedName = args[0];

    if (!embedName) {
      return message.reply('Please specify the embed name. Usage: `!embed send <name>`');
    }

    try {
      const embeds = await storage.getEmbeds(guildId);
      const embed = embeds.find(e => e.name === embedName);

      if (!embed) {
        return message.reply(`❌ Embed "${embedName}" not found.`);
      }

      const discordEmbed = {
        title: embed.title,
        description: embed.description,
        color: parseInt(embed.color?.replace('#', '') || '5865f2', 16),
        url: embed.url,
        image: embed.imageUrl ? { url: embed.imageUrl } : undefined,
        thumbnail: embed.thumbnailUrl ? { url: embed.thumbnailUrl } : undefined,
        footer: embed.footerText ? { text: embed.footerText } : undefined,
      };

      if (message.channel.isTextBased()) {
        await message.channel.send({ embeds: [discordEmbed] });
      }
      message.delete().catch(() => {}); // Delete the command message
    } catch (error) {
      message.reply('❌ Failed to send embed.');
    }
  }

  private async handleList(message: Message) {
    const guildId = message.guild?.id!;

    try {
      const embeds = await storage.getEmbeds(guildId);
      
      if (embeds.length === 0) {
        return message.reply('No embeds found. Create one with `!embed create <name>`');
      }

      const embedList = embeds.map(e => `• **${e.name}** - ${e.title || 'No title'}`).join('\n');
      
      const listEmbed = {
        title: '📋 Server Embeds',
        description: embedList,
        color: 0x5865f2
      };

      message.reply({ embeds: [listEmbed] });
    } catch (error) {
      message.reply('❌ Failed to list embeds.');
    }
  }
}
