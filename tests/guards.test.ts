import { describe, expect, test } from 'bun:test';

import { GuardBuilder } from '@structures/Guard';
import { passesGuards } from '@utils/guards';

const allow = new GuardBuilder<string>().run((_target, next) => next());
const deny = new GuardBuilder<string>().run(() => {});

describe('GuardBuilder', () => {
  test('denies unless next is called', async () => {
    expect(await allow.execute('target')).toEqual({ 'success': true });
    expect(await deny.execute('target')).toEqual({ 'success': false });
  });

  test('skips its own check when a nested guard denies', async () => {
    const calls: string[] = [];
    const guard = new GuardBuilder<string>({ 'guards': deny }).run((target, next) => {
      calls.push(target);
      next();
    });

    expect(await guard.execute('target')).toEqual({ 'success': false });
    expect(calls).toEqual([]);
  });

  test('denies and reports when the check throws', async () => {
    const messages: string[] = [];
    const guard = new GuardBuilder<string>()
      .run(() => {
        throw new Error('broken');
      })
      .onError(error => {
        messages.push(error.message);
      });

    expect(await guard.execute('target')).toEqual({ 'success': false });
    expect(messages).toEqual(['broken']);
  });
});

describe('passesGuards', () => {
  test('stops at the first guard that denies', async () => {
    const calls: string[] = [];
    const record = (name: string, success: boolean) => () => {
      calls.push(name);
      return { success };
    };

    const passed = await passesGuards(
      [record('first', true), record('second', false), record('third', true)],
      'target',
    );

    expect(passed).toBe(false);
    expect(calls).toEqual(['first', 'second']);
  });
});
