import { Recoverable } from '@structures/Recoverable';
import { passesGuards, toGuards } from '@utils/guards';
import { logger } from '@utils/logger';
import { replyPrivately } from '@utils/replies';

import type { Guard, GuardInput } from '@typings/guards';
import type { FailureHandler, Handler, Router } from '@typings/handlers';
import type { BaseInteraction } from 'discord.js';

/** Base for commands and components: runs guards, then the handler, and reports errors to the user. */
export abstract class InteractionHandler<Target extends BaseInteraction> extends Recoverable<Target> {
  private readonly label: string;
  private readonly guards: Guard<Target>[];
  private handler: Handler<Target> | undefined;

  /**
   * @param label - Name used in error logs.
   * @param guards - Guards that must pass before the handler runs.
   */
  constructor(label: string, guards: GuardInput<Target> | undefined) {
    super();
    this.label = label;
    this.guards = toGuards(guards);
  }

  /** Gets the first chance to handle an interaction, before the main handler. */
  protected route: Router<Target> = () => Promise.resolve(false);

  /**
   * Registers the main handler.
   * @param handler - The function to run when the interaction is triggered.
   */
  public run = (handler?: Handler<Target>): this => {
    this.handler = handler;
    return this;
  };

  /**
   * Runs the guards and the handler. Errors are handled here and never thrown.
   * @param interaction - The interaction to handle.
   */
  public execute = async (interaction: Target): Promise<void> => {
    try {
      await this.handle(interaction);
    } catch (cause) {
      await this.recover(cause, interaction, this.reportFailure);
    }
  };

  private handle = async (interaction: Target): Promise<void> => {
    const isAllowed = await passesGuards(this.guards, interaction);

    if (isAllowed === false) {
      return;
    }

    const isRouted = await this.route(interaction);

    if (isRouted === false) {
      await this.handler?.(interaction);
    }
  };

  private reportFailure: FailureHandler<Target> = async (error, interaction) => {
    logger.error(error, `Error executing ${this.label}`);

    if (interaction.isRepliable()) {
      await replyPrivately(interaction, 'Something went wrong. Please try again later.');
    }
  };
}
