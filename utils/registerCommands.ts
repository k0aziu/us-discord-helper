import { REST, Routes, SlashCommandBuilder } from "discord.js";
const rest = new REST().setToken(Bun.env.BOT_TOKEN);

// Command list
const changeVCName = new SlashCommandBuilder()
  .setName("vczmiennazwe")
  .setDescription("Zmien nazwę twojego kanału głosowego")
  .addStringOption((option) =>
    option
      .setName("nazwa")
      .setMinLength(2)
      .setMaxLength(24)
      .setDescription("Wybierz nazwę kanału")
      .setRequired(true),
  )
  .toJSON();

const changeVCStatus = new SlashCommandBuilder()
  .setName("vczrobprywatne")
  .setDescription(
    "Ta komenda sprawia że twój kanał głosowy będzie dostępny dla osób którę tylko ty zaprosisz.",
  )
  .toJSON();

const inviteToVc = new SlashCommandBuilder()
  .setName("vczapros")
  .setDescription("Zaproś osobę na prywatny kanał")
  .addUserOption((option) =>
    option
      .setName("uzytkownik")
      .setDescription("Wybierz użytkownika którego chcesz dodać")
      .setRequired(true),
  )
  .toJSON();

const plan = new SlashCommandBuilder()
  .setName('plan')
  .setDescription('Wyświetla plan zajęć dla podanej grupy.')
  .addIntegerOption(option =>
    option.setName('grupa')
      .setDescription('Numer grupy, dla której ma zostać wyświetlony plan.')
      .setRequired(true)
  )
  .toJSON();

await rest.put(
  Routes.applicationGuildCommands(Bun.env.CLIENT_ID, Bun.env.GUILD_ID),
  {
    body: [changeVCName, inviteToVc, changeVCStatus, plan],
  },
);
