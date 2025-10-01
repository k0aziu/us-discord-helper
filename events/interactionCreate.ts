import type { Interaction } from "discord.js";
import zmienNazwe from "../commands/zmienNazwe";
import zrobPrywatne from "../commands/zrobPrywatne";
import zapros from "../commands/zapros";

export default (interaction: Interaction) => {
  if (!interaction.isCommand()) return;

  switch (interaction.commandName) {
    case "vczmiennazwe":
      zmienNazwe(interaction);
      break;
    case "vczrobprywatne":
      zrobPrywatne(interaction);
      break;
    case "vczapros":
      zapros(interaction);
      break;
  }
};
