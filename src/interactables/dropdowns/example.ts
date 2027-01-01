import { Interaction } from '@structures/Interaction';

const SEARCH_PATTERN = /^search_(.+)$/;

const FRUITS = [
  { 'name': 'Apple', 'value': 'apple' },
  { 'name': 'Banana', 'value': 'banana' },
  { 'name': 'Cherry', 'value': 'cherry' },
  { 'name': 'Date', 'value': 'date' },
  { 'name': 'Elderberry', 'value': 'elderberry' },
];

/**
 * Example autocomplete handler that filters choices by what the user typed.
 *
 * Usage: set autocomplete to true on an option of the command 'example_autocomplete'.
 */
export const ExampleAutocomplete = new Interaction({
  'type': 'autocomplete',
  'customId': 'example_autocomplete',
}).run(async interaction => {
  const query = interaction.options.getFocused().toLowerCase();

  await interaction.respond(FRUITS.filter(fruit => fruit.value.includes(query)));
});

/**
 * Example autocomplete handler that serves several commands with a pattern,
 * such as search_users and search_items.
 */
export const SearchAutocomplete = new Interaction({
  'type': 'autocomplete',
  'customId': SEARCH_PATTERN,
}).run(async interaction => {
  const query = interaction.options.getFocused().toLowerCase();
  const category = SEARCH_PATTERN.exec(interaction.commandName)?.[1] ?? 'items';

  await interaction.respond(
    [1, 2, 3].map(rank => ({
      'name': `${category}: Result ${rank} for "${query}"`,
      'value': `${category}_${rank}`,
    })),
  );
});
