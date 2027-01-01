import { GatewayIntentBits, Options, Partials } from 'discord.js';

/** Gateway intents requested when the client is created without its own. */
export const DEFAULT_INTENTS = [
  GatewayIntentBits.Guilds,
  GatewayIntentBits.GuildMessages,
  GatewayIntentBits.MessageContent,
  GatewayIntentBits.DirectMessages,
] as const;

/** Partial structures enabled when the client is created without its own. */
export const DEFAULT_PARTIALS = [Partials.Message, Partials.Channel, Partials.User, Partials.GuildMember] as const;

/** Cache limits that keep the newest messages of each channel instead of discord.js's default of 200. */
export const DEFAULT_CACHE = Options.cacheWithLimits({
  ...Options.DefaultMakeCacheSettings,
  'MessageManager': 50,
});
