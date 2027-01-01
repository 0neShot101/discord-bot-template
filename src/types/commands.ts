import type { Command } from '@structures/Command';
import type { ContextMenuCommand } from '@structures/ContextMenuCommand';
import type { Guard, GuardInput } from '@typings/guards';
import type { Handler } from '@typings/handlers';
import type {
  ChatInputCommandInteraction,
  Collection,
  SlashCommandBuilder,
  SlashCommandOptionsOnlyBuilder,
  SlashCommandSubcommandsOnlyBuilder,
} from 'discord.js';

/** Any command registered with Discord. */
export type AnyCommand = Command | ContextMenuCommand;

/** Registered commands keyed by name. */
export type CommandCollection = Collection<string, AnyCommand>;

/** Every builder state a slash command can end in. */
export type CommandBuilder =
  | SlashCommandBuilder
  | SlashCommandOptionsOnlyBuilder
  | SlashCommandSubcommandsOnlyBuilder
  | Omit<SlashCommandBuilder, 'addSubcommand' | 'addSubcommandGroup'>;

/** Handler and guards for one subcommand. */
export interface SubcommandConfig {
  handler: Handler<ChatInputCommandInteraction>;
  guards?: GuardInput<ChatInputCommandInteraction>;
}

/** Subcommands of a group keyed by name. */
export type SubcommandGroup = Record<string, SubcommandConfig>;

/** Subcommands and groups of a command keyed by name. */
export type SubcommandTree = Record<string, SubcommandConfig | SubcommandGroup>;

/** Subcommand with its guards normalized to an array. */
export interface Subcommand {
  handler: Handler<ChatInputCommandInteraction>;
  guards: Guard<ChatInputCommandInteraction>[];
}

/** Subcommands keyed by name, or by group and name. */
export type SubcommandMap = Map<string, Subcommand>;

/** Options for a Command. */
export interface CommandConfig {
  builder: (builder: SlashCommandBuilder) => CommandBuilder;
  guards?: GuardInput<ChatInputCommandInteraction>;
  subcommands?: SubcommandTree;
}
