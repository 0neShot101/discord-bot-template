/** Function that responds to an interaction. */
export type Handler<Target> = (interaction: Target) => Promise<void> | void;

/** Function that responds to an error thrown while handling an interaction. */
export type FailureHandler<Target> = (error: Error, interaction: Target) => Promise<void> | void;

/** Function that tries to handle an interaction and resolves to whether it did. */
export type Router<Target> = (interaction: Target) => Promise<boolean>;
