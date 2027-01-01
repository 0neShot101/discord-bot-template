import { Recoverable } from '@structures/Recoverable';
import { passesGuards, toGuards } from '@utils/guards';
import { logger } from '@utils/logger';

import type { Guard, GuardConfig, GuardHandler, GuardResult } from '@typings/guards';
import type { CommandInteraction } from 'discord.js';

/** Builds middleware that decides whether a command may run. */
export class GuardBuilder<Target = CommandInteraction> extends Recoverable<Target> {
  private readonly guards: Guard<Target>[];
  private handler: GuardHandler<Target> | undefined;

  /**
   * @param config - Guards that must pass before this one runs.
   */
  constructor(config: GuardConfig<Target> = {}) {
    super();
    this.guards = toGuards(config.guards);
  }

  /**
   * Registers the guard body.
   * @param handler - The function that calls next to let the interaction continue.
   */
  public run = (handler: GuardHandler<Target>): this => {
    this.handler = handler;
    return this;
  };

  /**
   * Checks an interaction. Errors deny it.
   * @param interaction - The interaction to check.
   */
  public execute = async (interaction: Target): Promise<GuardResult> => {
    try {
      return { 'success': await this.check(interaction) };
    } catch (cause) {
      await this.recover(cause, interaction, error => logger.error(error, 'Error executing guard'));
      return { 'success': false };
    }
  };

  private check = async (interaction: Target): Promise<boolean> => {
    const isAllowed = await passesGuards(this.guards, interaction);

    if (isAllowed === false || this.handler === undefined) {
      return isAllowed;
    }

    let hasContinued = false;

    await this.handler(interaction, () => {
      hasContinued = true;
    });

    return hasContinued;
  };
}
