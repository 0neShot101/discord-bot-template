import { z } from 'zod';

z.config({ 'jitless': true });

/** Zod without runtime code generation, which compiled executables can only interpret. */
export { z };
