import { attempt } from '@utils/attempt';

import type { EventHandler } from '@typings/events';
import type { Client, ClientEvents } from 'discord.js';

/** Listener for a Discord client event. */
export class Event<Key extends keyof ClientEvents> {
  public readonly name: Key;
  public readonly once: boolean;
  private handler: EventHandler<Key> | undefined;

  /**
   * @param name - The client event to listen for.
   * @param once - Whether to stop listening after the first event.
   */
  constructor(name: Key, once = false) {
    this.name = name;
    this.once = once;
  }

  /**
   * Registers the function to run when the event fires.
   * @param handler - The event handler.
   */
  public run = (handler: EventHandler<Key>): this => {
    this.handler = handler;
    return this;
  };

  /**
   * Starts listening on a client.
   * @param client - The client that emits the event.
   */
  public register = (client: Client): void => {
    if (this.once) {
      client.once(this.name, this.execute);
      return;
    }

    client.on(this.name, this.execute);
  };

  private execute = (...args: ClientEvents[Key]): void => {
    void attempt(`event ${this.name}`, () => this.handler?.(...args));
  };
}
