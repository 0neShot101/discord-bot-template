import { Client, Collection, Events } from 'discord.js';

import { loadCommands } from '@handlers/commands';
import { loadEvents } from '@handlers/events';
import { loadInteractions } from '@handlers/interactions';
import { loadJobs } from '@handlers/jobs';
import { deploy } from '@utils/commandRegistry';
import { DEFAULT_CACHE, DEFAULT_INTENTS, DEFAULT_PARTIALS } from '@utils/constants';
import { AUTO_REGISTER_COMMANDS, DISCORD_TOKEN } from '@utils/environment';

import type { Interaction } from '@structures/Interaction';
import type { CommandCollection } from '@typings/commands';
import type { InteractionType } from '@typings/interactions';
import type { ClientOptions } from 'discord.js';

/** Discord client that loads and holds the bot's commands and interaction handlers. */
class BotClient extends Client {
  public commands: CommandCollection = new Collection();
  public interactions: Interaction<InteractionType>[] = [];

  /**
   * @param options - Overrides for the default intents, partials and cache limits.
   */
  constructor(options: Partial<ClientOptions> = {}) {
    super({
      'intents': DEFAULT_INTENTS,
      'partials': DEFAULT_PARTIALS,
      'makeCache': DEFAULT_CACHE,
      ...options,
    });
  }

  /** Loads every handler, registers commands when enabled, and logs in. */
  public run = async (): Promise<void> => {
    const [commands, interactions, events, jobs] = await Promise.all([
      loadCommands(),
      loadInteractions(),
      loadEvents(),
      loadJobs(),
    ]);

    this.commands = commands;
    this.interactions = interactions;

    for (const event of events) {
      event.register(this);
    }

    this.once(Events.ClientReady, client => {
      for (const job of jobs) {
        job.start(client);
      }
    });

    if (AUTO_REGISTER_COMMANDS) {
      await deploy({ commands });
    }

    await this.login(DISCORD_TOKEN);
  };
}

export { BotClient as Client };
