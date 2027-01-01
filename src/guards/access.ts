import { guildOnly } from '@guards/channel';
import { requirement } from '@guards/requirement';

/**
 * Restricts the command to the bot's owners.
 * @param ownerIds - The user IDs of the owners.
 */
export const ownerOnly = (...ownerIds: string[]) =>
  requirement('Only the bot owner can use this command.', interaction => ownerIds.includes(interaction.user.id));

/**
 * Restricts the command to specific users.
 * @param userIds - The user IDs to allow.
 */
export const allowUsers = (...userIds: string[]) =>
  requirement('You are not allowed to use this command.', interaction => userIds.includes(interaction.user.id));

/**
 * Restricts the command to specific servers.
 * @param guildIds - The server IDs to allow.
 */
export const allowGuilds = (...guildIds: string[]) =>
  requirement(
    'This command is not available in this server.',
    ({ guildId }) => guildId !== null && guildIds.includes(guildId),
  );

/**
 * Restricts the command to members with at least one of the given roles.
 * @param roleIds - The role IDs to allow.
 */
export const requireRoles = (...roleIds: string[]) =>
  requirement(
    'You do not have the required role to use this command.',
    interaction => interaction.inCachedGuild() && interaction.member.roles.cache.hasAny(...roleIds),
    guildOnly,
  );
