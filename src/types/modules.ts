/** Lazy module imports keyed by path, as returned by import.meta.glob. */
export type ModuleLoaders = Record<string, () => Promise<object>>;
