import type { environmentSchema } from '@utils/environmentSchema';
import type { z } from 'zod';

/** Validated environment variables. */
export type Environment = z.infer<typeof environmentSchema>;
