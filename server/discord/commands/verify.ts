import { Message } from 'discord.js';
import { storage } from '../../storage';
import { RobloxService } from '../../services/roblox';

export class VerifyCommand {
  name = 'verify';
  description = 'Verify your Roblox account';

  async execute(message: Message, args: string[]) {
    if (args.length === 0) {
      return message.reply('Please provide your Roblox username. Usage: `!verify <username>`');
    }

    const robloxUsername = args[0];
    const guildId = message.guild?.id;
    const userId = message.author.id;

    if (!guildId) return;

    try {
      // Check if user exists in database
      let user = await storage.getUser(userId);
      if (!user) {
        user = await storage.createUser({
          id: userId,
          username: message.author.username,
          discriminator: message.author.discriminator,
          avatar: message.author.avatar,
        });
      }

      // Get or create guild member
      let member = await storage.getGuildMember(userId, guildId);
      if (!member) {
        member = await storage.createGuildMember({
          userId,
          guildId,
          nickname: message.member?.nickname,
        });
      }

      // Fetch Roblox user data
      const robloxUser = await RobloxService.getUserByUsername(robloxUsername);
      if (!robloxUser) {
        return message.reply(`❌ Could not find Roblox user with username: ${robloxUsername}`);
      }

      // Update Discord nickname to match Roblox display name
      try {
        await message.member?.setNickname(robloxUser.displayName);
      } catch (error) {
        console.log('Could not update nickname (insufficient permissions)');
      }

      // Update member in database
      await storage.updateGuildMember(userId, guildId, {
        nickname: robloxUser.displayName,
        robloxUsername: robloxUser.name,
        robloxVerified: true,
      });

      // Check for keyword-based role assignment
      const guildSettings = await storage.getGuildSettings(guildId);
      if (guildSettings?.verificationKeywords) {
        const keywords = guildSettings.verificationKeywords as any[];
        for (const keywordRule of keywords) {
          if (RobloxService.checkKeywords(robloxUser.displayName, keywordRule.keywords)) {
            try {
              const role = message.guild?.roles.cache.get(keywordRule.roleId);
              if (role && message.member) {
                await message.member.roles.add(role);
              }
            } catch (error) {
              console.log('Could not assign role (insufficient permissions)');
            }
          }
        }
      }

      message.reply(`✅ Successfully verified as **${robloxUser.displayName}** (${robloxUser.name})`);

    } catch (error) {
      console.error('Verification error:', error);
      message.reply('❌ An error occurred during verification. Please try again later.');
    }
  }
}
