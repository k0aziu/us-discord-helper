import { MessageFlags, type ChatInputCommandInteraction } from "discord.js";
import { voiceChannels } from "..";

export default async (interaction: ChatInputCommandInteraction) => {
  if (!voiceChannels.get(interaction.user.id)) {
    return await interaction.reply({
      content: "> :x: Nie jesteś właścicielem żadnego kanału.",
      flags: [MessageFlags.Ephemeral],
    });
  }

  const channelName = interaction.options.getString("nazwa");

  if (!channelName || channelName?.length < 2 || channelName?.length >= 24) {
    return await interaction.reply({
      content:
        "> :x: Proszę podać nazwę kanału która się mieści między 2-24 znaków.",
      flags: [MessageFlags.Ephemeral],
    });
  }

  const channelId: string = voiceChannels.get(interaction.user.id);

  const channel = interaction.guild?.channels.cache.get(channelId);

  if (!channel) {
    return await interaction.reply({
      content: "> :x: Wystąpił błąd. Proszę spróbować jeszcze raz.",
      flags: [MessageFlags.Ephemeral],
    });
  }

  channel.setName(channelName);

  return await interaction.reply({
    content: "> :white_check_mark: Zmieniono nazwę kanału.",
    flags: [MessageFlags.Ephemeral],
  });
};
