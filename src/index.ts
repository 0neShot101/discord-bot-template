import { toError } from '@utils/errors';
import { logger } from '@utils/logger';

const args = process.argv.slice(2);

const launch = async (): Promise<void> => {
  if (args.length === 0) {
    const { start } = await import('@src/bot');
    await start();

    return;
  }

  const { runCli } = await import('@cli/index');
  process.exit(await runCli(args));
};

try {
  await launch();
} catch (cause) {
  logger.fatal(toError(cause), 'Failed to start');
  process.exit(1);
}
