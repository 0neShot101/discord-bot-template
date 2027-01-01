import { EmbedBuilder, MessageFlags } from 'discord.js';

import { client } from '@src/client';
import { Command } from '@structures/Command';
import { replyPrivately } from '@utils/replies';

const describeOptions = ({ data }: Command): string =>
  data.options
    .map(option => {
      const json = option.toJSON();
      const required = 'required' in json && json.required === true ? ' *(required)*' : '';

      return `• **${json.name}**${required}: ${json.description}`;
    })
    .join('\n');

const createDetails = (command: Command): EmbedBuilder => {
  const { name, description, options } = command.data;
  const embed = new EmbedBuilder().setTitle(`/${name}`).setDescription(description).setColor('Blurple');

  if (options.length > 0) {
    embed.addFields({ 'name': 'Options', 'value': describeOptions(command) });
  }

  return embed;
};

const createOverview = (): EmbedBuilder => {
  const commands = [...client.commands.values()]
    .filter(command => command instanceof Command)
    .filter(({ data }) => data.name !== 'help')
    .map(({ data }) => `**/${data.name}** - ${data.description}`);

  return new EmbedBuilder()
    .setTitle('Available Commands')
    .setDescription('Use `/help <command>` for detailed information about a specific command.')
    .setColor('Blurple')
    .addFields({
      'name': 'Commands',
      'value': commands.length > 0 ? commands.join('\n') : '*No commands registered yet.*',
    });
};

/**
 * Lists the available commands, or the options of one command.
 */
export const HelpCommand = new Command({
  'builder': builder =>
    builder
      .setName('help')
      .setDescription('View all available commands or get help for a specific command')
      .addStringOption(option =>
        option.setName('command').setDescription('Get detailed help for a specific command').setRequired(false),
      ),
}).run(async interaction => {
  const name = interaction.options.getString('command');

  if (name === null) {
    await interaction.reply({ 'embeds': [createOverview()], 'flags': MessageFlags.Ephemeral });
    return;
  }

  const command = client.commands.get(name);

  if (command instanceof Command) {
    await interaction.reply({ 'embeds': [createDetails(command)], 'flags': MessageFlags.Ephemeral });
    return;
  }

  await replyPrivately(interaction, `❌ Command \`${name}\` not found.`);
});
