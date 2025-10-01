import { ChannelType, type VoiceState } from "discord.js";
import { voiceChannels } from "..";

export default async (oldState: VoiceState, voice: VoiceState) => {
  if (
    oldState !== null &&
    oldState.channel?.members.size === 0 &&
    oldState.channel?.id !== Bun.env.CREATE_VC
  ) {
    oldState.channel.delete();
    if (voiceChannels.has(voice.member?.id))
      voiceChannels.delete(voice.member?.id);
  }

  if (voice.channel?.id !== Bun.env.CREATE_VC) return;

  const chn = await voice.guild.channels.create({
    parent: Bun.env.VC_CATEGORY,
    name: `${voice.member?.user.username} - Głosówka`,
    type: ChannelType.GuildVoice,
  });

  voiceChannels.set(voice.member?.id, chn.id);

  voice.setChannel(chn);
};
