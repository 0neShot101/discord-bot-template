import { loadMembers } from '@handlers/modules';
import { Interaction } from '@structures/Interaction';

import type { InteractionType } from '@typings/interactions';

const isInteraction = (value: unknown): value is Interaction<InteractionType> => value instanceof Interaction;

/**
 * Loads every button, modal, select menu and autocomplete handler.
 */
export const loadInteractions = (): Promise<Interaction<InteractionType>[]> => {
  const modules = import.meta.glob<object>([
    '@interactables/buttons/**/*.{ts,js}',
    '@interactables/dropdowns/**/*.{ts,js}',
    '@interactables/modals/**/*.{ts,js}',
    '@interactables/selectMenus/**/*.{ts,js}',
  ]);

  return loadMembers(modules, isInteraction, 'interactions');
};
