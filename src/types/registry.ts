import type { CommandCollection } from '@typings/commands';
import type { commandSchema } from '@utils/commandDiff';
import type {
  RESTPostAPIChatInputApplicationCommandsJSONBody,
  RESTPostAPIContextMenuApplicationCommandsJSONBody,
} from 'discord.js';
import type { z } from 'zod';

/** Where commands are registered. */
export type DeployScope = 'guild' | 'global';

/** Command payload sent to Discord. */
export type CommandJSON =
  RESTPostAPIChatInputApplicationCommandsJSONBody | RESTPostAPIContextMenuApplicationCommandsJSONBody;

/** Command returned by Discord, reduced to the fields that code can set. */
export type RemoteCommand = z.infer<typeof commandSchema>;

/** Options for deploying commands. */
export interface DeployOptions {
  commands: CommandCollection;
  scope?: DeployScope | undefined;
  force?: boolean;
}

/** Outcome of a deployment. */
export interface DeployResult {
  deployed: boolean;
  count: number;
  scope: DeployScope;
  reason: 'changed' | 'forced' | 'skipped' | 'error';
}

/** Names of commands that differ between local code and Discord. */
export interface CommandDiff {
  added: string[];
  removed: string[];
  modified: string[];
  unchanged: string[];
}
