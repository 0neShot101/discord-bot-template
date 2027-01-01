import { z } from '@utils/validation';

const fromEnv = <Schema extends z.ZodType>(schema: Schema) =>
  z.preprocess(value => (value === '' ? undefined : value), schema);

/** Log level names, in any letter case. */
export const logLevelSchema = fromEnv(
  z
    .string()
    .toLowerCase()
    .pipe(z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal']))
    .optional(),
);

/** Environment variables read by the bot. Empty values count as unset. */
export const environmentSchema = z.object({
  'DISCORD_TOKEN': fromEnv(z.string()),
  'DISCORD_CLIENT_ID': fromEnv(z.string()),
  'DISCORD_DEVELOPMENT_GUILD_ID': fromEnv(z.string()),
  'NODE_ENV': fromEnv(z.string().default('development')),
  'LOG_LEVEL': logLevelSchema,
  'AUTO_REGISTER_COMMANDS': fromEnv(z.stringbool().optional()),
});
