import { PermissionFlagsBits } from 'discord.js';

import { guildOnly } from '@guards/channel';
import { requirement } from '@guards/requirement';
import { GuardBuilder } from '@structures/Guard';
import { replyPrivately } from '@utils/replies';

import type { PermissionSubject } from '@typings/guards';
import type { PermissionResolvable } from 'discord.js';

const permissionGuard = (pronoun: string, getMember: PermissionSubject, required: PermissionResolvable[]) =>
  new GuardBuilder({ 'guards': guildOnly }).run(async (interaction, next) => {
    const member = interaction.inCachedGuild() ? getMember(interaction) : null;

    if (member === null) {
      await replyPrivately(interaction, 'Could not verify permissions.');
      return;
    }

    const missing = member.permissions.missing(required);

    if (missing.length === 0) {
      next();
      return;
    }

    const names = missing.map(permission => `\`${permission}\``).join(', ');
    await replyPrivately(interaction, `${pronoun} need the following permissions: ${names}`);
  });

/**
 * Requires the user to have specific permissions.
 * @param permissions - The permissions to check.
 */
export const requirePermissions = (...permissions: PermissionResolvable[]) =>
  permissionGuard('You', interaction => interaction.member, permissions);

/**
 * Requires the bot to have specific permissions.
 * @param permissions - The permissions to check.
 */
export const requireBotPermissions = (...permissions: PermissionResolvable[]) =>
  permissionGuard('I', interaction => interaction.guild.members.me, permissions);

/** Requires the user to be a server administrator. */
export const adminOnly = requirePermissions(PermissionFlagsBits.Administrator);

/** Requires the user to have any moderation permission: Kick, Ban or Moderate Members. */
export const modOnly = requirement(
  'You need moderation permissions to use this command.',
  interaction =>
    interaction.inCachedGuild() &&
    interaction.member.permissions.any([
      PermissionFlagsBits.KickMembers,
      PermissionFlagsBits.BanMembers,
      PermissionFlagsBits.ModerateMembers,
    ]),
  guildOnly,
);

/** Requires the user to have the Manage Guild permission. */
export const manageGuildOnly = requirePermissions(PermissionFlagsBits.ManageGuild);

/** Requires the user to have the Manage Channels permission. */
export const manageChannelsOnly = requirePermissions(PermissionFlagsBits.ManageChannels);

/** Requires the user to have the Manage Roles permission. */
export const manageRolesOnly = requirePermissions(PermissionFlagsBits.ManageRoles);

/** Requires the user to have the Manage Messages permission. */
export const manageMessagesOnly = requirePermissions(PermissionFlagsBits.ManageMessages);
