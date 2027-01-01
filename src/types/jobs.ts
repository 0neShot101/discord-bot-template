import type { Client } from 'discord.js';

/** Function that runs on a schedule while the bot is online. */
export type JobHandler = (client: Client<true>) => Promise<void> | void;
