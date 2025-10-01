import {
  ChannelType,
  type ChatInputCommandInteraction,
  MessageFlags,
  PermissionFlagsBits,
} from "discord.js";
import { voiceChannels } from "..";

export default async (interaction: ChatInputCommandInteraction) => {
  if (!voiceChannels.get(interaction.user.id)) {
    return await interaction.reply({
      content: "> :x: Nie jesteś właścicielem żadnego kanału.",
      flags: [MessageFlags.Ephemeral],
    });
  }

  const channelId: string = voiceChannels.get(interaction.user.id);

  const channel = interaction.guild?.channels.cache.get(channelId);

  if (!channel || channel?.type !== ChannelType.GuildVoice) return;

  const everyoneRole = interaction.guild!.roles.everyone;

  const perm = channel.permissionOverwrites.resolve(
    interaction.guild!.roles.everyone.id,
  );

  if (!perm || !perm?.deny.has([PermissionFlagsBits.Connect])) {
    channel.permissionOverwrites.set([
      {
        id: everyoneRole,
        deny: [PermissionFlagsBits.Connect],
      },
      {
        id: interaction.user.id,
        allow: [PermissionFlagsBits.Connect],
      },
    ]);

    return await interaction.reply({
      content: "> :white_check_mark: Zmieniono kanał na prywatny.",
      flags: [MessageFlags.Ephemeral],
    });
  } else {
    channel.permissionOverwrites.set([
      {
        id: everyoneRole,
        allow: [PermissionFlagsBits.Connect],
      },
    ]);

    return await interaction.reply({
      content: "> :white_check_mark: Zmieniono kanał na publiczny.",
      flags: [MessageFlags.Ephemeral],
    });
  }
};
