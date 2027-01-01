import { Collection } from 'discord.js';

import { loadMembers } from '@handlers/modules';
import { Command } from '@structures/Command';
import { ContextMenuCommand } from '@structures/ContextMenuCommand';

import type { AnyCommand, CommandCollection } from '@typings/commands';

const isCommand = (value: unknown): value is AnyCommand =>
  value instanceof Command || value instanceof ContextMenuCommand;

/**
 * Loads every slash and context menu command, keyed by name.
 */
export const loadCommands = async (): Promise<CommandCollection> => {
  const modules = import.meta.glob<object>([
    '@interactables/commands/**/*.{ts,js}',
    '@interactables/contextMenus/**/*.{ts,js}',
  ]);
  const commands = await loadMembers(modules, isCommand, 'commands');

  return new Collection(commands.map(command => [command.data.name, command]));
};
