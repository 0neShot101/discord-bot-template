/**
 * Converts any thrown value to an Error.
 * @param cause - The value that was thrown.
 */
export const toError = (cause: unknown): Error => (cause instanceof Error ? cause : new Error(String(cause)));
