import { loadCommands } from '@handlers/commands';
import { diff } from '@utils/commandDiff';
import { fetchRemote, serialize } from '@utils/commandRegistry';
import { logger } from '@utils/logger';

import type { CliRunner } from '@typings/cli';

const logNames = (commands: string[], label: string): void => {
  if (commands.length > 0) {
    logger.info({ commands }, label);
  }
};

/** Compares the local commands against the ones Discord has registered. */
export const run: CliRunner = async ({ scope }) => {
  const [commands, remote] = await Promise.all([loadCommands(), fetchRemote(scope)]);
  const { added, removed, modified, unchanged } = diff(serialize(commands), remote);

  logNames(added, 'New (will be added)');
  logNames(removed, 'Stale (will be removed)');
  logNames(modified, 'Modified (will be updated)');
  logNames(unchanged, 'Unchanged');

  const changeCount = added.length + removed.length + modified.length;
  logger.info(changeCount === 0 ? 'Local and remote commands are in sync.' : `${changeCount} change(s) detected.`);

  return true;
};
