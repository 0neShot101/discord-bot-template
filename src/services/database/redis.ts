import { RedisClient } from 'bun';

import { requireVariable } from '@utils/requireVariable';
import { onShutdown } from '@utils/shutdown';

/** Redis client. Connects on the first command. */
export const redis = new RedisClient(requireVariable('REDIS_URL'));

onShutdown(() => redis.close());
