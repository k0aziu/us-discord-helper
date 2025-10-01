import {
  ChannelType,
  MessageFlags,
  type ChatInputCommandInteraction,
} from "discord.js";
import { voiceChannels } from "..";

export default async (interaction: ChatInputCommandInteraction) => {
  if (!voiceChannels.get(interaction.user.id)) {
    return await interaction.reply({
      content: "> :x: Nie jesteś właścicielem żadnego kanału.",
      flags: [MessageFlags.Ephemeral],
    });
  }

  const inviteUser = interaction.options.getUser("uzytkownik");

  if (!inviteUser) {
    return await interaction.reply({
      content: "> :x: Nie mogę znaleść tego użytkownika.",
      flags: [MessageFlags.Ephemeral],
    });
  }

  const channelId: string = voiceChannels.get(interaction.user.id);

  const channel = interaction.guild?.channels.cache.get(channelId);

  if (!channel || channel?.type !== ChannelType.GuildVoice) return;

  channel.permissionOverwrites.create(inviteUser.id, {
    Connect: true,
  });

  return await interaction.reply({
    content: `> :white_check_mark: ${inviteUser.username} może teraz dołączyć na twój kanał.`,
    flags: [MessageFlags.Ephemeral],
  });
};
