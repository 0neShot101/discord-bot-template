import { z } from '@utils/validation';

import type { CommandDiff, CommandJSON, RemoteCommand } from '@typings/registry';

const orNull = <Schema extends z.ZodType>(schema: Schema) => schema.nullish().transform(value => value ?? null);

const localizations = orNull(z.record(z.string(), z.string().nullable()));
const numbers = orNull(z.array(z.number()).transform(values => values.toSorted((a, b) => a - b)));

const choiceSchema = z.object({
  'name': z.string(),
  'name_localizations': localizations,
  'value': z.union([z.string(), z.number()]),
});

const optionSchema = z.object({
  'type': z.number(),
  'name': z.string(),
  'name_localizations': localizations,
  'description': z.string(),
  'description_localizations': localizations,
  'required': z.boolean().default(false),
  'autocomplete': z.boolean().default(false),
  'choices': z.array(choiceSchema).default([]),
  'channel_types': numbers,
  'min_value': orNull(z.number()),
  'max_value': orNull(z.number()),
  'min_length': orNull(z.number()),
  'max_length': orNull(z.number()),
});

const subcommandSchema = optionSchema.extend({ 'options': z.array(optionSchema).default([]) });
const groupSchema = optionSchema.extend({ 'options': z.array(subcommandSchema).default([]) });

/** The command fields that code can set, with Discord's defaults filled in and every other field removed. */
export const commandSchema = z.object({
  'type': z.number().default(1),
  'name': z.string(),
  'name_localizations': localizations,
  'description': z.string().default(''),
  'description_localizations': localizations,
  'options': z.array(groupSchema).default([]),
  'default_member_permissions': orNull(z.string()),
  'nsfw': z.boolean().default(false),
  'contexts': numbers,
  'integration_types': numbers,
});

const isSame = (command: CommandJSON, registered: RemoteCommand): boolean => {
  const local = commandSchema.parse(command);

  return Bun.deepEquals(registered, {
    ...local,
    'contexts': local.contexts ?? registered.contexts,
    'integration_types': local.integration_types ?? registered.integration_types,
  });
};

/**
 * Compares local commands against registered ones. Contexts and integration types that the code
 * leaves unset are not compared, because Discord fills them in from the application's settings.
 * @param local - The serialized local commands.
 * @param remote - The commands returned by Discord.
 */
export const diff = (local: CommandJSON[], remote: RemoteCommand[]): CommandDiff => {
  const localNames = new Set(local.map(command => command.name));
  const remoteByName = new Map(remote.map(command => [command.name, command]));
  const result: CommandDiff = {
    'added': [],
    'removed': remote.filter(command => localNames.has(command.name) === false).map(command => command.name),
    'modified': [],
    'unchanged': [],
  };

  for (const command of local) {
    const registered = remoteByName.get(command.name);

    if (registered === undefined) {
      result.added.push(command.name);
      continue;
    }

    result[isSame(command, registered) ? 'unchanged' : 'modified'].push(command.name);
  }

  return result;
};
