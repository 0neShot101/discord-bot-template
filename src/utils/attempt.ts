import { toError } from '@utils/errors';
import { logger } from '@utils/logger';

/**
 * Runs a task and logs anything it throws, so one failure cannot stop the bot.
 * @param label - Name used in the error log.
 * @param task - The work to run.
 */
export const attempt = async (label: string, task: () => Promise<void> | void): Promise<void> => {
  try {
    await task();
  } catch (cause) {
    logger.error(toError(cause), `Error executing ${label}`);
  }
};
