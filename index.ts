import { Client, Events, GatewayIntentBits } from "discord.js";
// import "./utils/registerCommands";
import voiceStateUpdate from "./events/voiceStateUpdate";
import interactionCreate from "./events/interactionCreate";

export const voiceChannels = new Map();

const bot = new Client({
  intents: [
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
  ],
});

bot
  .on(Events.ClientReady, (client) => {
    console.log("Bot ready as:", client.user.username);
  })
  .on(Events.InteractionCreate, interactionCreate)
  .on(Events.VoiceStateUpdate, voiceStateUpdate);

bot.login(Bun.env.BOT_TOKEN);
