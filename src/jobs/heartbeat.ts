import { Job } from '@structures/Job';
import { logger } from '@utils/logger';

/**
 * Example job that logs the bot's health every hour.
 */
export const heartbeat = new Job('heartbeat', '@hourly').run(client => {
  const memoryMb = Math.round(process.memoryUsage.rss() / 1024 ** 2);

  logger.info({ memoryMb, 'guilds': client.guilds.cache.size, 'pingMs': client.ws.ping }, 'Heartbeat');
});
