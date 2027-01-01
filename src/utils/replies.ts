import { MessageFlags } from 'discord.js';

import type { ReplyTarget } from '@typings/replies';

/**
 * Sends a message only the user can see, following up when a reply was already sent.
 * @param interaction - The interaction to answer.
 * @param content - The message text.
 */
export const replyPrivately = async (interaction: ReplyTarget, content: string): Promise<void> => {
  const response = { content, 'flags': MessageFlags.Ephemeral } as const;

  if (interaction.replied || interaction.deferred) {
    await interaction.followUp(response);
    return;
  }

  await interaction.reply(response);
};
