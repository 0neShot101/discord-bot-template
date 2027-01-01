import { ContextMenuCommandBuilder } from 'discord.js';

import { InteractionHandler } from '@structures/InteractionHandler';

import type { ContextMenuConfig, ContextMenuInteraction } from '@typings/contextMenus';

/** Command shown in the right-click menu of a user or message. */
export class ContextMenuCommand extends InteractionHandler<ContextMenuInteraction> {
  public readonly data: ContextMenuCommandBuilder;

  /**
   * @param config - The builder and guards.
   */
  constructor(config: ContextMenuConfig) {
    const data = config.builder(new ContextMenuCommandBuilder());

    super(`context menu ${data.name}`, config.guards);
    this.data = data;
  }
}
