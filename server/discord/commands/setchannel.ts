import { Message, PermissionFlagsBits, ChannelType } from 'discord.js';
import { storage } from '../../storage';

export class SetChannelCommand {
  name = 'setchannel';
  description = 'Configure channel restrictions';

  async execute(message: Message, args: string[]) {
    const guildId = message.guild?.id;
    if (!guildId) return;

    // Check permissions
    if (!message.member?.permissions.has(PermissionFlagsBits.ManageChannels)) {
      return message.reply('❌ You need the "Manage Channels" permission to use this command.');
    }

    if (args.length < 2) {
      return message.reply('Usage: `!setchannel <commandonly|mediaonly|chatonly> #channel`');
    }

    const channelType = args[0].toLowerCase();
    const validTypes = ['commandonly', 'mediaonly', 'chatonly'];

    if (!validTypes.includes(channelType)) {
      return message.reply('❌ Invalid channel type. Use: commandonly, mediaonly, or chatonly');
    }

    // Get the mentioned channel
    const channel = message.mentions.channels.first();
    if (!channel || channel.type !== ChannelType.GuildText) {
      return message.reply('❌ Please mention a valid text channel.');
    }

    try {
      // Check if channel config already exists
      const existingConfig = await storage.getChannelConfig(channel.id);
      
      if (existingConfig) {
        await storage.updateChannelConfig(channel.id, { type: channelType });
      } else {
        await storage.createChannelConfig({
          channelId: channel.id,
          guildId,
          type: channelType,
        });
      }

      const typeDescriptions = {
        commandonly: 'Commands Only - Only bot commands allowed',
        mediaonly: 'Media Only - Only images, videos, and links allowed',
        chatonly: 'Chat Only - Regular chat messages only, no commands'
      };

      message.reply(`✅ Set <#${channel.id}> to **${typeDescriptions[channelType as keyof typeof typeDescriptions]}**`);
    } catch (error) {
      console.error('Channel config error:', error);
      message.reply('❌ Failed to configure channel.');
    }
  }
}
