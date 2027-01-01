/** Function that releases a resource before the process exits. */
export type Cleanup = () => Promise<void> | void;
