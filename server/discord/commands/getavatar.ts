import { Message } from 'discord.js';

export class GetAvatarCommand {
  name = 'getavatar';
  description = 'Get a user\'s Discord profile picture';
  aliases = ['avatar', 'pfp'];

  async execute(message: Message, args: string[]) {
    let targetUser = message.author;

    // If user mentioned someone or provided user ID
    if (message.mentions.users.size > 0) {
      targetUser = message.mentions.users.first()!;
    } else if (args[0]) {
      const userId = args[0].replace(/\D/g, ''); // Remove non-digits
      try {
        const user = await message.client.users.fetch(userId);
        if (user) targetUser = user;
      } catch {
        return message.reply('❌ Could not find that user.');
      }
    }

    const avatarURL = targetUser.displayAvatarURL({ 
      extension: 'png',
      size: 512 
    });

    const embed = {
      title: `${targetUser.username}'s Avatar`,
      image: {
        url: avatarURL
      },
      color: 0x5865f2,
      footer: {
        text: `Requested by ${message.author.username}`,
        icon_url: message.author.displayAvatarURL({ extension: 'png' })
      }
    };

    message.reply({ embeds: [embed] });
  }
}
