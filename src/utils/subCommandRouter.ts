import { passesGuards, toGuards } from '@utils/guards';

import type { Subcommand, SubcommandConfig, SubcommandGroup, SubcommandMap, SubcommandTree } from '@typings/commands';
import type { ChatInputCommandInteraction } from 'discord.js';

const isSubcommand = (config: SubcommandConfig | SubcommandGroup): config is SubcommandConfig =>
  config.handler instanceof Function;

const toSubcommand = ({ handler, guards }: SubcommandConfig): Subcommand => ({ handler, 'guards': toGuards(guards) });

const toEntries = (name: string, config: SubcommandConfig | SubcommandGroup): [string, Subcommand][] => {
  if (isSubcommand(config)) {
    return [[name, toSubcommand(config)]];
  }

  return Object.entries(config).map(([child, childConfig]) => [`${name}/${child}`, toSubcommand(childConfig)]);
};

/**
 * Flattens subcommands and groups into one lookup table.
 * @param tree - The subcommands option of a command.
 */
export const parseSubcommands = (tree: SubcommandTree = {}): SubcommandMap =>
  new Map(Object.entries(tree).flatMap(([name, config]) => toEntries(name, config)));

/**
 * Runs the subcommand an interaction names, if one is registered.
 * @returns Whether the interaction was handled, including when a guard denied it.
 */
export const routeSubcommand = async (
  interaction: ChatInputCommandInteraction,
  subcommands: SubcommandMap,
): Promise<boolean> => {
  if (subcommands.size === 0) {
    return false;
  }

  const group = interaction.options.getSubcommandGroup(false);
  const name = interaction.options.getSubcommand(false);
  const subcommand = subcommands.get(group === null ? `${name}` : `${group}/${name}`);

  if (subcommand === undefined) {
    return false;
  }

  if (await passesGuards(subcommand.guards, interaction)) {
    await subcommand.handler(interaction);
  }

  return true;
};
