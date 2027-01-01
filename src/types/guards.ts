import type { CommandInteraction, GuildMember } from 'discord.js';

/** Outcome of running a guard. */
export interface GuardResult {
  success: boolean;
}

/** Function form of a guard. */
export type GuardCheck<Target> = (interaction: Target) => Promise<GuardResult> | GuardResult;

/** Object form of a guard, such as a GuardBuilder. */
export interface GuardObject<Target> {
  execute: GuardCheck<Target>;
}

/** Middleware that decides whether an interaction may continue. */
export type Guard<Target> = GuardCheck<Target> | GuardObject<Target>;

/** One guard or several, as accepted by every config. */
export type GuardInput<Target> = Guard<Target> | Guard<Target>[];

/** Guard body that calls next to let the interaction continue. */
export type GuardHandler<Target> = (interaction: Target, next: () => void) => Promise<void> | void;

/** Options for a GuardBuilder. */
export interface GuardConfig<Target> {
  guards?: GuardInput<Target>;
}

/** Predicate used by simple allow or deny guards. */
export type Requirement = (interaction: CommandInteraction) => boolean;

/** Picks the member whose permissions are checked. */
export type PermissionSubject = (interaction: CommandInteraction<'cached'>) => GuildMember | null;

/** What a cooldown is shared across. */
export type CooldownScope = 'user' | 'guild' | 'channel' | 'global';
