import { MongoClient } from 'mongodb';

import { logger } from '@utils/logger';
import { requireVariable } from '@utils/requireVariable';
import { onShutdown } from '@utils/shutdown';
import { z } from '@utils/validation';

import type { CommandStartedEvent, CommandSucceededEvent } from 'mongodb';

const LOGGED_OPERATIONS = new Set(['find', 'insert', 'update', 'delete', 'aggregate', 'count', 'drop', 'create']);

const replySchema = z.object({
  'n': z.number().optional(),
  'cursor': z.object({ 'firstBatch': z.array(z.unknown()) }).optional(),
});

const onStarted = ({ commandName, command, requestId }: CommandStartedEvent): void => {
  if (LOGGED_OPERATIONS.has(commandName) === false) {
    return;
  }

  logger.debug(
    { requestId, 'collection': String(command[commandName]), 'filter': JSON.stringify(command['filter']) },
    `🍃 MongoDB ${commandName} started`,
  );
};

const onSucceeded = ({ commandName, duration, reply, requestId }: CommandSucceededEvent): void => {
  if (LOGGED_OPERATIONS.has(commandName) === false) {
    return;
  }

  const { data } = replySchema.safeParse(reply);
  const documentCount = data?.n ?? data?.cursor?.firstBatch.length;

  logger.debug({ requestId, documentCount }, `🍃 MongoDB ${commandName} completed in ${duration}ms`);
};

const shouldMonitor = logger.isLevelEnabled('debug');

/** MongoDB client. Connects on the first query. */
export const client = new MongoClient(requireVariable('MONGODB_URI'), { 'monitorCommands': shouldMonitor });

/** Configured MongoDB database. */
export const mongodb = client.db(requireVariable('MONGODB_DB_NAME'));

if (shouldMonitor) {
  client.on('commandStarted', onStarted);
  client.on('commandSucceeded', onSucceeded);
}

onShutdown(() => client.close());
