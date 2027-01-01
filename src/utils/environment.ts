import { exec as execCallback } from 'node:child_process';
import { promisify } from 'node:util';

import template from '@root/.env.example' with { type: 'text' };
import { environmentSchema } from '@utils/environmentSchema';
import { toError } from '@utils/errors';
import { logger } from '@utils/logger';

import type { Environment } from '@typings/environment';

const ENV_FILE = '.env';
const TERMINAL_EDITORS = ['nano', 'vim'];

const exec = promisify(execCallback);

const createEnvFile = async (): Promise<void> => {
  const file = Bun.file(ENV_FILE);

  if (await file.exists()) {
    return;
  }

  await file.write(template);
  logger.info('Created .env from the template');
};

const getPlatformEditors = (): string[] => {
  switch (process.platform) {
    case 'win32':
      return ['notepad', 'start ""'];
    case 'darwin':
      return ['open', 'code'];
    default:
      return ['code', 'gedit', 'kate', 'mousepad', 'leafpad', 'xdg-open', ...TERMINAL_EDITORS];
  }
};

const getEditors = (): string[] => {
  const { EDITOR, VISUAL } = process.env;
  const preferred = [EDITOR, VISUAL].filter(editor => editor !== undefined).filter(editor => editor !== '');

  return [...preferred, ...getPlatformEditors()];
};

const getEditorCommand = (editor: string): string => {
  const command = `${editor} ${ENV_FILE}`;

  if (TERMINAL_EDITORS.includes(editor) === false) {
    return command;
  }

  return `gnome-terminal -- ${command} || xterm -e ${command} || konsole -e ${command} || ${command}`;
};

const tryEditor = async (editor: string): Promise<boolean> => {
  try {
    await exec(getEditorCommand(editor));
    return true;
  } catch (cause) {
    logger.debug({ editor, 'reason': toError(cause).message }, 'Failed to open .env with editor');
    return false;
  }
};

const openEnvFile = async (): Promise<void> => {
  for (const editor of getEditors()) {
    if (await tryEditor(editor)) {
      logger.info({ editor }, 'Opened .env');
      return;
    }
  }

  logger.error('Could not open .env in any editor');
};

const loadEnvironment = async (): Promise<Environment> => {
  const result = environmentSchema.safeParse(process.env);

  if (result.success) {
    return result.data;
  }

  const issues = result.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`);
  logger.error({ issues }, 'Invalid environment variables');

  const { NODE_ENV } = process.env;

  if (NODE_ENV !== 'production') {
    await createEnvFile();
    await openEnvFile();
  }

  process.exit(1);
};

const environment = await loadEnvironment();

/** Validated environment variables. */
export const { DISCORD_TOKEN, DISCORD_CLIENT_ID, DISCORD_DEVELOPMENT_GUILD_ID, NODE_ENV } = environment;

/** Whether commands are registered on startup. Defaults to true outside production. */
export const AUTO_REGISTER_COMMANDS = environment.AUTO_REGISTER_COMMANDS ?? NODE_ENV !== 'production';
