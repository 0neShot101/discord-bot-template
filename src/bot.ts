import { client } from '@src/client';
import { onShutdown, shutdown } from '@utils/shutdown';

/**
 * Starts the bot and installs the signal handlers that stop it cleanly.
 */
export const start = async (): Promise<void> => {
  onShutdown(() => client.destroy());

  process.once('SIGINT', () => void shutdown());
  process.once('SIGTERM', () => void shutdown());

  await client.run();
};
