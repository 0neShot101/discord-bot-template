import { describe, expect, test } from 'bun:test';

import { environmentSchema, logLevelSchema } from '@utils/environmentSchema';

const required = {
  'DISCORD_TOKEN': 'token',
  'DISCORD_CLIENT_ID': '1',
  'DISCORD_DEVELOPMENT_GUILD_ID': '2',
};

describe('environmentSchema', () => {
  test('accepts empty optional variables', () => {
    const environment = environmentSchema.parse({
      ...required,
      'NODE_ENV': '',
      'LOG_LEVEL': '',
      'AUTO_REGISTER_COMMANDS': '',
    });

    expect(environment.LOG_LEVEL).toBeUndefined();
    expect(environment.AUTO_REGISTER_COMMANDS).toBeUndefined();
    expect(environment.NODE_ENV).toBe('development');
  });

  test('rejects empty and missing required variables', () => {
    const { error } = environmentSchema.safeParse({ ...required, 'DISCORD_TOKEN': '', 'DISCORD_CLIENT_ID': undefined });

    expect(error?.issues.map(issue => issue.path[0])).toEqual(['DISCORD_TOKEN', 'DISCORD_CLIENT_ID']);
  });

  test('parses false as a disabled flag', () => {
    const environment = environmentSchema.parse({ ...required, 'AUTO_REGISTER_COMMANDS': 'false' });

    expect(environment.AUTO_REGISTER_COMMANDS).toBe(false);
  });

  test('accepts log levels in any case and rejects unknown ones', () => {
    expect(logLevelSchema.parse('DEBUG')).toBe('debug');
    expect(logLevelSchema.safeParse('loud').success).toBe(false);
  });
});
