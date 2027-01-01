import { Interaction } from '@structures/Interaction';
import { replyPrivately } from '@utils/replies';

/**
 * Example modal handler that reads submitted fields.
 *
 * Usage: show a modal with customId 'example_modal' and fields 'title' and 'description'.
 */
export const ExampleModal = new Interaction({
  'type': 'modal',
  'customId': 'example_modal',
}).run(async interaction => {
  const title = interaction.fields.getTextInputValue('title');
  const description = interaction.fields.getTextInputValue('description');

  await replyPrivately(interaction, `**Submitted:**\n> **Title:** ${title}\n> **Description:** ${description}`);
});

/**
 * Example modal handler that matches custom IDs with a function.
 */
export const FeedbackModal = new Interaction({
  'type': 'modal',
  'customId': interaction => interaction.customId.startsWith('feedback_'),
}).run(async interaction => {
  const feedback = interaction.fields.getTextInputValue('feedback');
  const category = interaction.customId.replace('feedback_', '');

  await replyPrivately(interaction, `**Feedback received for ${category}:**\n${feedback}`);
});
