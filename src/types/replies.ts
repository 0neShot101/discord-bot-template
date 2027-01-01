import type { CommandInteraction } from 'discord.js';

/** The parts of an interaction needed to send a private reply. */
export type ReplyTarget = Pick<CommandInteraction, 'deferred' | 'followUp' | 'replied' | 'reply'>;
