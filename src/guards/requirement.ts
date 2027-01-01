import { GuardBuilder } from '@structures/Guard';
import { replyPrivately } from '@utils/replies';

import type { GuardInput, Requirement } from '@typings/guards';
import type { CommandInteraction } from 'discord.js';

/**
 * Creates a guard that denies with a message unless a requirement is met.
 * @param message - The reply sent when the requirement is not met.
 * @param isMet - The check to run.
 * @param guards - Guards that must pass first.
 */
export const requirement = (message: string, isMet: Requirement, guards: GuardInput<CommandInteraction> = []) =>
  new GuardBuilder({ guards }).run(async (interaction, next) => {
    if (isMet(interaction)) {
      next();
      return;
    }

    await replyPrivately(interaction, message);
  });
