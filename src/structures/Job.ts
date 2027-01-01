import { attempt } from '@utils/attempt';

import type { JobHandler } from '@typings/jobs';
import type { Client } from 'discord.js';

/** Task that runs on a cron schedule while the bot is online. */
export class Job {
  public readonly name: string;
  public readonly schedule: string;
  private readonly options: Bun.CronOptions;
  private handler: JobHandler | undefined;

  /**
   * @param name - Name used in error logs.
   * @param schedule - A cron expression or nickname such as @hourly.
   * @param options - The time zone. Defaults to the system's.
   */
  constructor(name: string, schedule: string, options: Bun.CronOptions = {}) {
    this.name = name;
    this.schedule = schedule;
    this.options = options;
  }

  /**
   * Registers the function to run on schedule. Runs never overlap.
   * @param handler - The job handler.
   */
  public run = (handler: JobHandler): this => {
    this.handler = handler;
    return this;
  };

  /**
   * Starts the schedule.
   * @param client - The logged in client passed to the handler.
   */
  public start = (client: Client<true>): Bun.CronJob =>
    Bun.cron(this.schedule, () => attempt(`job ${this.name}`, () => this.handler?.(client)), this.options);
}
