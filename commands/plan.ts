import { ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { scheduleAsArray, GROUPS } from '../utils/schedule';

export default async function execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply();

    const groupNum = interaction.options.getInteger('grupa', true);

    if (!(groupNum in GROUPS)) {
        await interaction.editReply({ content: `Nieprawidłowy numer grupy: ${groupNum}. Dostępne grupy: ${Object.keys(GROUPS).join(', ')}` });
        return;
    }

    const schedule = await scheduleAsArray(groupNum);

    if (schedule && schedule.length > 0) {
        const embed = new EmbedBuilder()
            .setTitle(`Plan zajęć dla grupy ${groupNum}`)
            .setColor(0x0099FF)
            .setTimestamp();
        
        const daysOrder = ["Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"];
        const scheduleByDay: { [day: string]: string[] } = {};

        daysOrder.forEach(day => {
            scheduleByDay[day] = [];
        });

        schedule.forEach(entry => {
            scheduleByDay[entry.day]!.push(`**${entry.time}**:\n${entry.courseDetails}`);
        });

        daysOrder.forEach(day => {
            const coursesForDay = scheduleByDay[day]!;
            if (coursesForDay.length > 0) {
                embed.addFields({ name: `**${day}**`, value: coursesForDay.join('\n\n'), inline: true });
            } else {
                embed.addFields({ name: `**${day}**`, value: 'Brak zajęć', inline: true });
            }
        });
        
        await interaction.editReply({ embeds: [embed] });
    } else {
        await interaction.editReply({ content: `Nie udało się pobrać planu dla grupy ${groupNum} lub jest on pusty.` });
    }
}
