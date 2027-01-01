import type { ClientEvents } from 'discord.js';

/** Function that reacts to a Discord client event. */
export type EventHandler<Key extends keyof ClientEvents> = (...args: ClientEvents[Key]) => Promise<void> | void;
