import { describe, expect, test } from 'bun:test';

import { ContextMenuCommandBuilder, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';

import { commandSchema, diff } from '@utils/commandDiff';

const createTicket = () =>
  new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Manage tickets')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addSubcommand(sub =>
      sub
        .setName('open')
        .setDescription('Open a ticket')
        .addStringOption(option =>
          option.setName('topic').setDescription('The topic').addChoices({ 'name': 'Billing', 'value': 'billing' }),
        ),
    );

const registeredTicket = {
  'id': '10',
  'application_id': '1',
  'version': '11',
  'type': 1,
  'name': 'ticket',
  'name_localizations': null,
  'description': 'Manage tickets',
  'description_localizations': null,
  'default_member_permissions': '8192',
  'dm_permission': true,
  'nsfw': false,
  'contexts': null,
  'integration_types': [0],
  'options': [
    {
      'type': 1,
      'name': 'open',
      'description': 'Open a ticket',
      'options': [
        {
          'type': 3,
          'name': 'topic',
          'description': 'The topic',
          'choices': [{ 'name': 'Billing', 'value': 'billing' }],
        },
      ],
    },
  ],
};

describe('diff', () => {
  test('treats fields that only Discord sets as unchanged', () => {
    const menu = new ContextMenuCommandBuilder().setName('Report').setType(2);
    const registeredMenu = { 'id': '12', 'type': 2, 'name': 'Report', 'description': '', 'integration_types': [0] };
    const remote = [commandSchema.parse(registeredTicket), commandSchema.parse(registeredMenu)];

    expect(diff([createTicket().toJSON(), menu.toJSON()], remote)).toEqual({
      'added': [],
      'removed': [],
      'modified': [],
      'unchanged': ['ticket', 'Report'],
    });
  });

  test('detects nested changes and removed settings', () => {
    const remote = [commandSchema.parse(registeredTicket)];
    const withExtraOption = createTicket().addSubcommand(sub => sub.setName('close').setDescription('Close a ticket'));
    const withoutPermissions = createTicket().setDefaultMemberPermissions(null);

    expect(diff([withExtraOption.toJSON()], remote).modified).toEqual(['ticket']);
    expect(diff([withoutPermissions.toJSON()], remote).modified).toEqual(['ticket']);
  });

  test('reports commands that exist on one side only', () => {
    const ping = new SlashCommandBuilder().setName('ping').setDescription('Pong').toJSON();
    const result = diff([ping], [commandSchema.parse(registeredTicket)]);

    expect(result.added).toEqual(['ping']);
    expect(result.removed).toEqual(['ticket']);
  });
});
