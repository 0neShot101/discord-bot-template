import { Events } from 'discord.js';

import { Event } from '@structures/Event';
import { logger } from '@utils/logger';

/** Logs the account the bot is running as. */
export const ready = new Event(Events.ClientReady, true).run(client =>
  logger.info(`🟢 Logged in as ${client.user.tag}`),
);
