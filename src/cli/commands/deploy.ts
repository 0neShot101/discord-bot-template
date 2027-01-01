import { loadCommands } from '@handlers/commands';
import { deploy } from '@utils/commandRegistry';
import { logger } from '@utils/logger';

import type { CliRunner } from '@typings/cli';

/** Registers the local commands with Discord. */
export const run: CliRunner = async ({ scope, force }) => {
  const commands = await loadCommands();
  const result = await deploy({ commands, scope, force });

  if (result.reason === 'skipped') {
    logger.info('No command changes detected. Use --force to deploy anyway.');
  }

  return result.reason !== 'error';
};
