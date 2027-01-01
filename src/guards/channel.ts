import { requirement } from '@guards/requirement';

/** Restricts the command to servers. */
export const guildOnly = requirement(
  'This command can only be used in servers.',
  interaction => interaction.guild !== null,
);

/** Restricts the command to direct messages. */
export const dmOnly = requirement('This command can only be used in DMs.', interaction => interaction.guild === null);

const knownChannel = requirement('Could not verify channel.', interaction => interaction.channel !== null);

/** Restricts the command to age-restricted channels and direct messages. */
export const nsfwOnly = requirement(
  'This command can only be used in NSFW channels.',
  ({ channel }) => channel !== null && (channel.isDMBased() || ('nsfw' in channel && channel.nsfw)),
  knownChannel,
);
