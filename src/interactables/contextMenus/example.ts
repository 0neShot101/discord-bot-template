import { ApplicationCommandType } from 'discord.js';

import { ContextMenuCommand } from '@structures/ContextMenuCommand';
import { replyPrivately } from '@utils/replies';

/**
 * Example user context menu command.
 *
 * Usage: right-click a user, then Apps, then "Get User Info".
 */
export const UserInfoContextMenu = new ContextMenuCommand({
  'builder': builder => builder.setName('Get User Info').setType(ApplicationCommandType.User),
}).run(async interaction => {
  if (interaction.isUserContextMenuCommand() === false) {
    return;
  }

  const { username, id, createdTimestamp } = interaction.targetUser;
  const createdAt = Math.floor(createdTimestamp / 1000);

  await replyPrivately(
    interaction,
    `**User Info**\n> **Username:** ${username}\n> **ID:** ${id}\n> **Created:** <t:${createdAt}:R>`,
  );
});

/**
 * Example message context menu command.
 *
 * Usage: right-click a message, then Apps, then "Quote Message".
 */
export const QuoteMessageContextMenu = new ContextMenuCommand({
  'builder': builder => builder.setName('Quote Message').setType(ApplicationCommandType.Message),
}).run(async interaction => {
  if (interaction.isMessageContextMenuCommand() === false) {
    return;
  }

  const { author, content } = interaction.targetMessage;
  const quote = content === '' ? '*No text content*' : content;

  await replyPrivately(interaction, `**Quote from ${author.username}:**\n> ${quote}`);
});
