import type { DeployScope } from '@typings/registry';

/** Flags shared by every command line subcommand. */
export interface CliFlags {
  scope: DeployScope | undefined;
  force: boolean;
}

/** Runs a subcommand and resolves to whether it succeeded. */
export type CliRunner = (flags: CliFlags) => Promise<boolean>;

/** Module contract for a file in src/cli/commands. */
export interface CliCommand {
  run: CliRunner;
}
