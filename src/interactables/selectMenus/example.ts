import { Interaction } from '@structures/Interaction';
import { replyPrivately } from '@utils/replies';

/**
 * Example string select menu handler.
 *
 * Usage: create a StringSelectMenu with customId 'example_select'.
 */
export const ExampleSelectMenu = new Interaction({
  'type': 'stringSelect',
  'customId': 'example_select',
}).run(interaction => replyPrivately(interaction, `You selected: ${interaction.values.join(', ')}`));

/**
 * Example user select menu handler.
 */
export const UserSelectMenu = new Interaction({
  'type': 'userSelect',
  'customId': 'user_select',
}).run(async interaction => {
  const users = interaction.users.map(user => user.username).join(', ');

  await replyPrivately(interaction, `Selected users: ${users}`);
});

/**
 * Example role select menu handler.
 */
export const RoleSelectMenu = new Interaction({
  'type': 'roleSelect',
  'customId': 'role_select',
}).run(async interaction => {
  const roles = interaction.roles.map(role => role.name).join(', ');

  await replyPrivately(interaction, `Selected roles: ${roles}`);
});

/**
 * Example channel select menu handler.
 */
export const ChannelSelectMenu = new Interaction({
  'type': 'channelSelect',
  'customId': 'channel_select',
}).run(async interaction => {
  const channels = interaction.channels.map(channel => ('name' in channel ? channel.name : channel.id)).join(', ');

  await replyPrivately(interaction, `Selected channels: ${channels}`);
});
