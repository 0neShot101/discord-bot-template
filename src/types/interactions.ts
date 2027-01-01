import type { GuardInput } from '@typings/guards';
import type {
  AnySelectMenuInteraction,
  AutocompleteInteraction,
  ButtonInteraction,
  ChannelSelectMenuInteraction,
  Interaction,
  MentionableSelectMenuInteraction,
  ModalSubmitInteraction,
  RoleSelectMenuInteraction,
  StringSelectMenuInteraction,
  UserSelectMenuInteraction,
} from 'discord.js';

/** Discord interaction class for each handler type. */
export interface InteractionTypeMap {
  button: ButtonInteraction;
  stringSelect: StringSelectMenuInteraction;
  userSelect: UserSelectMenuInteraction;
  roleSelect: RoleSelectMenuInteraction;
  mentionableSelect: MentionableSelectMenuInteraction;
  channelSelect: ChannelSelectMenuInteraction;
  selectMenu: AnySelectMenuInteraction;
  modal: ModalSubmitInteraction;
  autocomplete: AutocompleteInteraction;
}

/** Name of a handler type. */
export type InteractionType = keyof InteractionTypeMap;

/** Discord interaction received by a handler type. */
export type InteractionFromType<Type extends InteractionType> = InteractionTypeMap[Type];

/** Type guard for each handler type. */
export type InteractionChecks = {
  [Type in InteractionType]: (interaction: Interaction) => interaction is InteractionTypeMap[Type];
};

/** Custom ID to match: an exact value, a pattern, or a predicate. */
export type InteractionMatcher<Type extends InteractionType> =
  string | RegExp | ((interaction: InteractionFromType<Type>) => boolean);

/** Options for an Interaction handler. */
export interface InteractionConfig<Type extends InteractionType> {
  type: Type;
  customId: InteractionMatcher<Type>;
  guards?: GuardInput<InteractionFromType<Type>>;
}
