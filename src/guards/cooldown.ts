import { GuardBuilder } from '@structures/Guard';
import { replyPrivately } from '@utils/replies';

import type { CooldownScope } from '@typings/guards';
import type { CommandInteraction } from 'discord.js';

const expirations = new Map<string, number>();

const getOwner = (interaction: CommandInteraction, scope: CooldownScope): string => {
  switch (scope) {
    case 'user':
      return interaction.user.id;
    case 'guild':
      return interaction.guildId ?? `dm-${interaction.user.id}`;
    case 'channel':
      return interaction.channelId;
    case 'global':
      return '';
  }
};

/**
 * Creates a cooldown guard.
 * @param seconds - Cooldown duration in seconds.
 * @param scope - What the cooldown is shared across.
 */
export const cooldown = (seconds: number, scope: CooldownScope = 'user') =>
  new GuardBuilder().run(async (interaction, next) => {
    const key = `${scope}-${getOwner(interaction, scope)}-${interaction.commandName}`;
    const now = Date.now();
    const expiresAt = expirations.get(key) ?? 0;

    if (now < expiresAt) {
      const secondsLeft = Math.ceil((expiresAt - now) / 1000);
      await replyPrivately(interaction, `Please wait ${secondsLeft}s before using this command again.`);
      return;
    }

    const durationMs = seconds * 1000;

    expirations.set(key, now + durationMs);
    setTimeout(() => expirations.delete(key), durationMs);

    next();
  });

/**
 * Creates a cooldown for each user.
 * @param seconds - Cooldown duration in seconds.
 */
export const userCooldown = (seconds: number) => cooldown(seconds, 'user');

/**
 * Creates a cooldown shared by everyone in a server.
 * @param seconds - Cooldown duration in seconds.
 */
export const guildCooldown = (seconds: number) => cooldown(seconds, 'guild');

/**
 * Creates a cooldown shared by everyone in a channel.
 * @param seconds - Cooldown duration in seconds.
 */
export const channelCooldown = (seconds: number) => cooldown(seconds, 'channel');

/**
 * Creates a cooldown shared by everyone everywhere.
 * @param seconds - Cooldown duration in seconds.
 */
export const globalCooldown = (seconds: number) => cooldown(seconds, 'global');
