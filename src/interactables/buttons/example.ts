import { Interaction } from '@structures/Interaction';
import { replyPrivately } from '@utils/replies';

const CONFIRM_PATTERN = /^confirm_(.+)$/;

/**
 * Example button handler that matches an exact custom ID.
 *
 * Usage: create a button with customId 'example_button'.
 * @see src/structures/Interaction.ts
 */
export const ExampleButton = new Interaction({
  'type': 'button',
  'customId': 'example_button',
}).run(interaction => replyPrivately(interaction, 'Button clicked!'));

/**
 * Example button handler that matches dynamic custom IDs with a pattern,
 * such as confirm_123 or confirm_user_456.
 */
export const ConfirmButton = new Interaction({
  'type': 'button',
  'customId': CONFIRM_PATTERN,
}).run(async interaction => {
  const id = CONFIRM_PATTERN.exec(interaction.customId)?.[1] ?? 'unknown';

  await replyPrivately(interaction, `Confirmed action for: ${id}`);
});
