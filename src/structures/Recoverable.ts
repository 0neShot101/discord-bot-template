import { attempt } from '@utils/attempt';
import { toError } from '@utils/errors';

import type { FailureHandler } from '@typings/handlers';

/** Base for anything that lets users replace its error handling. */
export abstract class Recoverable<Target> {
  private failureHandler: FailureHandler<Target> | undefined;

  /**
   * Replaces the default error handling.
   * @param handler - The function to run when execution throws.
   */
  public onError = (handler: FailureHandler<Target>): this => {
    this.failureHandler = handler;
    return this;
  };

  protected recover = (cause: unknown, interaction: Target, fallback: FailureHandler<Target>): Promise<void> => {
    const handler = this.failureHandler ?? fallback;

    return attempt('error handler', () => handler(toError(cause), interaction));
  };
}
