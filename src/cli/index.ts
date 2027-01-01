import { logger } from '@utils/logger';

import type { CliCommand, CliFlags } from '@typings/cli';
import type { DeployScope } from '@typings/registry';

const USAGE = `Usage: discord-bot [commands <subcommand> [flags]]

Run without arguments to start the bot.

Subcommands:
  deploy   Deploy slash commands to Discord
  clear    Remove all registered commands from Discord
  list     Compare local commands against registered commands

Flags:
  --global   Force global scope (production)
  --guild    Force guild scope (development)
  --force    Skip change detection and force deploy
`;

const loadCommand = async (name: string | undefined): Promise<CliCommand | undefined> => {
  switch (name) {
    case 'deploy':
      return await import('@cli/commands/deploy');
    case 'clear':
      return await import('@cli/commands/clear');
    case 'list':
      return await import('@cli/commands/list');
    default:
      return undefined;
  }
};

const getScope = (flags: string[]): DeployScope | undefined => {
  if (flags.includes('--global')) {
    return 'global';
  }

  return flags.includes('--guild') ? 'guild' : undefined;
};

/**
 * Runs a command line subcommand.
 * @param args - The arguments after the executable or script name.
 * @returns The process exit code.
 */
export const runCli = async (args: string[]): Promise<number> => {
  const [group, name, ...rest] = args;
  const wantsHelp = group === '--help' || (group === 'commands' && name === undefined);

  if (wantsHelp) {
    process.stdout.write(USAGE);
    return 0;
  }

  const command = group === 'commands' ? await loadCommand(name) : undefined;

  if (command === undefined) {
    process.stderr.write(USAGE);
    return 1;
  }

  if (rest.includes('--global') && rest.includes('--guild')) {
    logger.error('Cannot specify both --global and --guild');
    return 1;
  }

  const flags: CliFlags = {
    'scope': getScope(rest),
    'force': rest.includes('--force'),
  };

  const succeeded = await command.run(flags);
  return succeeded ? 0 : 1;
};
