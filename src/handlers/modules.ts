import { toError } from '@utils/errors';
import { logger } from '@utils/logger';

import type { ModuleLoaders } from '@typings/modules';

/**
 * Imports modules and collects the exports of one kind. Files that fail to load are logged and skipped.
 * @param modules - The result of import.meta.glob, which also embeds the files in compiled executables.
 * @param isMember - Selects the exports to keep.
 * @param label - Plural name used in the log.
 */
export const loadMembers = async <Member>(
  modules: ModuleLoaders,
  isMember: (value: unknown) => value is Member,
  label: string,
): Promise<Member[]> => {
  const load = async ([file, importModule]: [string, () => Promise<object>]): Promise<Member[]> => {
    try {
      return Object.values(await importModule()).filter(isMember);
    } catch (cause) {
      logger.error({ file, 'err': toError(cause) }, '🔴 Failed to load file');
      return [];
    }
  };

  const members = (await Promise.all(Object.entries(modules).map(load))).flat();

  logger.info(`🟢 Loaded ${members.length} ${label}`);

  return members;
};
