import pino from 'pino';
import pretty from 'pino-pretty';

import { logLevelSchema } from '@utils/environmentSchema';

import type { DestinationStream, Logger } from 'pino';

const { NODE_ENV, LOG_LEVEL } = process.env;
const isProduction = NODE_ENV === 'production';

const createDestination = (): DestinationStream => {
  const terminal = pretty({
    'translateTime': 'yyyy-mm-dd HH:MM:ss.l o',
    'ignore': 'pid,hostname',
    'sync': true,
  });

  if (isProduction === false) {
    return terminal;
  }

  return pino.multistream([
    { 'level': 'info', 'stream': terminal },
    { 'level': 'info', 'stream': pino.destination({ 'dest': 'logs/app.log', 'mkdir': true, 'sync': true }) },
    { 'level': 'error', 'stream': pino.destination({ 'dest': 'logs/error.log', 'mkdir': true, 'sync': true }) },
  ]);
};

/** Shared logger. Streams run in process because compiled executables cannot load pino's transport workers. */
export const logger: Logger = pino(
  {
    'level': logLevelSchema.safeParse(LOG_LEVEL).data ?? (isProduction ? 'info' : 'debug'),
    'base': {},
    'timestamp': pino.stdTimeFunctions.isoTime,
  },
  createDestination(),
);
