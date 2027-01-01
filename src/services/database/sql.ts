import { SQL } from 'bun';

import { requireVariable } from '@utils/requireVariable';
import { onShutdown } from '@utils/shutdown';

/** SQL client for PostgreSQL, MySQL, MariaDB or SQLite, chosen by the URL. Connects on the first query. */
export const sql = new SQL(requireVariable('DATABASE_URL'));

onShutdown(() => sql.close());
