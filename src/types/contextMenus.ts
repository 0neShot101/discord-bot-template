import type { GuardInput } from '@typings/guards';
import type {
  ContextMenuCommandBuilder,
  MessageContextMenuCommandInteraction,
  UserContextMenuCommandInteraction,
} from 'discord.js';

/** Interaction sent by a user or message context menu. */
export type ContextMenuInteraction = UserContextMenuCommandInteraction | MessageContextMenuCommandInteraction;

/** Options for a ContextMenuCommand. */
export interface ContextMenuConfig {
  builder: (builder: ContextMenuCommandBuilder) => ContextMenuCommandBuilder;
  guards?: GuardInput<ContextMenuInteraction>;
}
