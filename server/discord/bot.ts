import { Client, GatewayIntentBits, Collection, REST, Routes } from 'discord.js';
import { storage } from '../storage';

// Import commands
import { VerifyCommand } from './commands/verify';
import { GetAvatarCommand } from './commands/getavatar';
import { EmbedCommand } from './commands/embed';
import { SetChannelCommand } from './commands/setchannel';
import { WarningCommand } from './commands/warning';

// Import events
import { MessageCreateEvent } from './events/messageCreate';
import { GuildMemberAddEvent } from './events/guildMemberAdd';
import { GuildMemberRemoveEvent } from './events/guildMemberRemove';

export class XLZRBot {
  private client: Client;
  private commands: Collection<string, any>;
  private prefix: string = '!';

  constructor() {
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent,
      ],
    });

    this.commands = new Collection();
    this.setupCommands();
    this.setupEvents();
  }

  private setupCommands() {
    const commands = [
      new VerifyCommand(),
      new GetAvatarCommand(),
      new EmbedCommand(),
      new SetChannelCommand(),
      new WarningCommand(),
    ];

    commands.forEach(command => {
      this.commands.set(command.name, command);
    });
  }

  private setupEvents() {
    // Message handling for commands and XP
    this.client.on('messageCreate', async (message) => {
      await MessageCreateEvent.handle(message, this.commands, this.prefix);
    });

    // Member join/leave events
    this.client.on('guildMemberAdd', async (member) => {
      await GuildMemberAddEvent.handle(member);
    });

    this.client.on('guildMemberRemove', async (member) => {
      await GuildMemberRemoveEvent.handle(member);
    });

    // Ready event
    this.client.on('ready', () => {
      console.log(`✅ XLZR Bot is online as ${this.client.user?.tag}`);
    });
  }

  async start() {
    const token = process.env.DISCORD_BOT_TOKEN;
    if (!token) {
      throw new Error('DISCORD_BOT_TOKEN is required');
    }

    try {
      await this.client.login(token);
    } catch (error) {
      console.error('Failed to start bot:', error);
      throw error;
    }
  }

  getClient() {
    return this.client;
  }
}

// Initialize bot if this file is run directly
if (process.env.NODE_ENV !== 'test') {
  const bot = new XLZRBot();
  bot.start().catch(console.error);
}
