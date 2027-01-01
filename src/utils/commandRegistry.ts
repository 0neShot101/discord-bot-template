import { REST, Routes } from 'discord.js';

import { commandSchema } from '@utils/commandDiff';
import { DISCORD_CLIENT_ID, DISCORD_DEVELOPMENT_GUILD_ID, DISCORD_TOKEN, NODE_ENV } from '@utils/environment';
import { toError } from '@utils/errors';
import { logger } from '@utils/logger';
import { z } from '@utils/validation';

import type { CommandCollection } from '@typings/commands';
import type { CommandJSON, DeployOptions, DeployResult, DeployScope, RemoteCommand } from '@typings/registry';

const rest = new REST({ 'version': '10' }).setToken(DISCORD_TOKEN);

const resolveScope = (override: DeployScope | undefined): DeployScope =>
  override ?? (NODE_ENV === 'production' ? 'global' : 'guild');

const getRoute = (scope: DeployScope) =>
  scope === 'guild'
    ? Routes.applicationGuildCommands(DISCORD_CLIENT_ID, DISCORD_DEVELOPMENT_GUILD_ID)
    : Routes.applicationCommands(DISCORD_CLIENT_ID);

const describeScope = (scope: DeployScope): string =>
  scope === 'guild' ? `in guild ${DISCORD_DEVELOPMENT_GUILD_ID}` : 'globally';

const getHashFile = (scope: DeployScope) => Bun.file(`.cache/commands.${scope}.hash`);

const readHash = async (scope: DeployScope): Promise<string | undefined> => {
  const file = getHashFile(scope);
  const exists = await file.exists();

  return exists ? await file.text() : undefined;
};

/**
 * Converts commands to Discord payloads in a stable order.
 * @param commands - The loaded commands.
 */
export const serialize = (commands: CommandCollection): CommandJSON[] =>
  commands.map(command => command.data.toJSON()).sort((a, b) => a.name.localeCompare(b.name));

/**
 * Registers commands with Discord, skipping the request when nothing changed.
 * @param options - The commands, scope and force flag.
 */
export const deploy = async (options: DeployOptions): Promise<DeployResult> => {
  const { commands, force = false } = options;
  const scope = resolveScope(options.scope);
  const route = getRoute(scope);
  const body = serialize(commands);
  const hash = Bun.CryptoHasher.hash('sha256', route + JSON.stringify(body), 'hex');

  if (force === false && (await readHash(scope)) === hash) {
    return { 'deployed': false, 'count': body.length, scope, 'reason': 'skipped' };
  }

  try {
    await rest.put(route, { body });
    await getHashFile(scope).write(hash);

    logger.info(`Registered ${body.length} command(s) ${describeScope(scope)}`);

    return { 'deployed': true, 'count': body.length, scope, 'reason': force ? 'forced' : 'changed' };
  } catch (cause) {
    logger.error(toError(cause), 'Failed to register commands');

    return { 'deployed': false, 'count': 0, scope, 'reason': 'error' };
  }
};

/**
 * Removes every registered command.
 * @param override - The scope to clear. Defaults to the one for NODE_ENV.
 * @returns Whether the commands were removed.
 */
export const clear = async (override?: DeployScope): Promise<boolean> => {
  const scope = resolveScope(override);

  try {
    await rest.put(getRoute(scope), { 'body': [] });
    await getHashFile(scope).write('');

    logger.info(`Cleared all commands ${describeScope(scope)}`);

    return true;
  } catch (cause) {
    logger.error(toError(cause), 'Failed to clear commands');

    return false;
  }
};

/**
 * Fetches the commands Discord has registered.
 * @param scope - The scope to read. Defaults to the one for NODE_ENV.
 */
export const fetchRemote = async (scope?: DeployScope): Promise<RemoteCommand[]> => {
  const query = new URLSearchParams({ 'with_localizations': 'true' });
  const commands = await rest.get(getRoute(resolveScope(scope)), { query });

  return z.array(commandSchema).parse(commands);
};
