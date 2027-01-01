import { clear } from '@utils/commandRegistry';

import type { CliRunner } from '@typings/cli';

/** Removes every registered command in the chosen scope. */
export const run: CliRunner = ({ scope }) => clear(scope);
