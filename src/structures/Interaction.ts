import { InteractionHandler } from '@structures/InteractionHandler';

import type {
  InteractionChecks,
  InteractionConfig,
  InteractionFromType,
  InteractionMatcher,
  InteractionType,
} from '@typings/interactions';
import type { Interaction as DiscordInteraction } from 'discord.js';

const CHECKS: InteractionChecks = {
  'button': interaction => interaction.isButton(),
  'stringSelect': interaction => interaction.isStringSelectMenu(),
  'userSelect': interaction => interaction.isUserSelectMenu(),
  'roleSelect': interaction => interaction.isRoleSelectMenu(),
  'mentionableSelect': interaction => interaction.isMentionableSelectMenu(),
  'channelSelect': interaction => interaction.isChannelSelectMenu(),
  'selectMenu': interaction => interaction.isAnySelectMenu(),
  'modal': interaction => interaction.isModalSubmit(),
  'autocomplete': interaction => interaction.isAutocomplete(),
};

const getIdentifier = (interaction: InteractionFromType<InteractionType>): string =>
  'customId' in interaction ? interaction.customId : interaction.commandName;

/** Handler for buttons, select menus, modals and autocomplete. */
export class Interaction<Type extends InteractionType> extends InteractionHandler<InteractionFromType<Type>> {
  public readonly type: Type;
  public readonly customId: InteractionMatcher<Type>;

  /**
   * @param config - The interaction type, custom ID matcher and guards.
   */
  constructor(config: InteractionConfig<Type>) {
    super(`${config.type} interaction`, config.guards);
    this.type = config.type;
    this.customId = config.customId;
  }

  /**
   * Handles an interaction when its type and custom ID match this handler.
   * @param interaction - Any interaction received from Discord.
   * @returns The running handler, or undefined when the interaction does not match.
   */
  public dispatch = (interaction: DiscordInteraction): Promise<void> | undefined => {
    const isType = CHECKS[this.type];

    if (isType(interaction) && this.matches(interaction)) {
      return this.execute(interaction);
    }

    return undefined;
  };

  private matches = (interaction: InteractionFromType<Type>): boolean => {
    if (this.customId instanceof Function) {
      return this.customId(interaction);
    }

    const identifier = getIdentifier(interaction);

    return this.customId instanceof RegExp ? this.customId.test(identifier) : this.customId === identifier;
  };
}
