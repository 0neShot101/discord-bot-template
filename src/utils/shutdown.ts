import { attempt } from '@utils/attempt';
import { logger } from '@utils/logger';

import type { Cleanup } from '@typings/shutdown';

const cleanups: Cleanup[] = [];

/**
 * Registers work to do before the process exits.
 * @param cleanup - The function that releases the resource.
 */
export const onShutdown = (cleanup: Cleanup): void => {
  cleanups.push(cleanup);
};

/**
 * Runs every registered cleanup, then exits.
 */
export const shutdown = async (): Promise<void> => {
  logger.info('🔴 Shutting down...');

  await Promise.all(cleanups.map(cleanup => attempt('shutdown cleanup', cleanup)));

  process.exit(0);
};
