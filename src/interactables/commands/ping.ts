import { guildOnly } from '@guards/channel';
import { cooldown } from '@guards/cooldown';
import { Command } from '@structures/Command';
import { replyPrivately } from '@utils/replies';

/**
 * Example command that uses guards.
 * @see src/guards for the available guards
 */
export const PingCommand = new Command({
  'builder': builder => builder.setName('ping').setDescription('Replies with Pong!'),
  'guards': [guildOnly, cooldown(5, 'user')],
}).run(async interaction => {
  const latency = Date.now() - interaction.createdTimestamp;
  const apiLatency = Math.round(interaction.client.ws.ping);

  await replyPrivately(interaction, `Pong!\n> **Latency:** ${latency}ms\n> **API Latency:** ${apiLatency}ms`);
});
