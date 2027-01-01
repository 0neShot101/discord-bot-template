import { Events } from 'discord.js';

import { client } from '@src/client';
import { Command } from '@structures/Command';
import { ContextMenuCommand } from '@structures/ContextMenuCommand';
import { Event } from '@structures/Event';

import type { Interaction } from 'discord.js';

const dispatch = (interaction: Interaction): Promise<void> | undefined => {
  for (const handler of client.interactions) {
    const running = handler.dispatch(interaction);

    if (running !== undefined) {
      return running;
    }
  }

  return undefined;
};

/** Sends each interaction to the command or handler registered for it. */
export const interactionCreate = new Event(Events.InteractionCreate).run(async interaction => {
  if (interaction.isChatInputCommand()) {
    const command = client.commands.get(interaction.commandName);

    if (command instanceof Command) {
      await command.execute(interaction);
    }

    return;
  }

  if (interaction.isContextMenuCommand()) {
    const command = client.commands.get(interaction.commandName);

    if (command instanceof ContextMenuCommand) {
      await command.execute(interaction);
    }

    return;
  }

  await dispatch(interaction);
});
