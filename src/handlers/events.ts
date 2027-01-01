import { loadMembers } from '@handlers/modules';
import { Event } from '@structures/Event';

import type { ClientEvents } from 'discord.js';

const isEvent = (value: unknown): value is Event<keyof ClientEvents> => value instanceof Event;

/**
 * Loads every client event listener.
 */
export const loadEvents = (): Promise<Event<keyof ClientEvents>[]> =>
  loadMembers(import.meta.glob<object>('@src/events/**/*.{ts,js}'), isEvent, 'events');
