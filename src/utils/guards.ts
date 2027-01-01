import type { Guard, GuardInput } from '@typings/guards';

/**
 * Normalizes the guards option of a config to an array.
 * @param guards - One guard, several, or none.
 */
export const toGuards = <Target>(guards: GuardInput<Target> | undefined): Guard<Target>[] => {
  if (guards === undefined) {
    return [];
  }

  return Array.isArray(guards) ? guards : [guards];
};

/**
 * Runs guards in order, stopping at the first one that denies.
 * @returns Whether every guard passed.
 */
export const passesGuards = async <Target>(guards: Guard<Target>[], interaction: Target): Promise<boolean> => {
  for (const guard of guards) {
    const result = await ('execute' in guard ? guard.execute(interaction) : guard(interaction));

    if (result.success === false) {
      return false;
    }
  }

  return true;
};
