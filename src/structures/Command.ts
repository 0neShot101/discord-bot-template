import { SlashCommandBuilder } from 'discord.js';

import { InteractionHandler } from '@structures/InteractionHandler';
import { parseSubcommands, routeSubcommand } from '@utils/subCommandRouter';

import type { CommandBuilder, CommandConfig, SubcommandMap } from '@typings/commands';
import type { Router } from '@typings/handlers';
import type { ChatInputCommandInteraction } from 'discord.js';

/** Slash command with guards and subcommand routing. */
export class Command extends InteractionHandler<ChatInputCommandInteraction> {
  public readonly data: CommandBuilder;
  private readonly subcommands: SubcommandMap;

  /**
   * @param config - The builder, guards and subcommands.
   */
  constructor(config: CommandConfig) {
    const data = config.builder(new SlashCommandBuilder());

    super(`command ${data.name}`, config.guards);
    this.data = data;
    this.subcommands = parseSubcommands(config.subcommands);
  }

  protected override route: Router<ChatInputCommandInteraction> = interaction =>
    routeSubcommand(interaction, this.subcommands);
}
