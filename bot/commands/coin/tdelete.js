const Discord = require('discord.js');
const { MessageActionRow, MessageButton } = require('discord.js');
module.exports = {
    name: "tdelete",
    aliases: ["teamdelete"],
    description: "Supprime votre team (fondateur seulement)",
    category: "coin",
    usage: ["tdelete"],
    run: async (client, message, args, color, prefix, footer) => {
        const guildId = message.guild.id;
        const userId = message.author.id;
        const isOwner = client.staff.includes(userId) || client.config.buyers.includes(userId) || client.db.get(`owner_${userId}`) === true;
        const teams = client.db.get(`teams_${guildId}`) || [];
        let team, teamId;
        if (isOwner && args[0]) {
            team = teams.find(t => t.id === args[0] || t.name.toLowerCase() === args.join(' ').toLowerCase());
        } else {
            team = teams.find(t => t.founder === userId);
        }
        if (!team) return message.reply(`Team introuvable ou vous n'êtes pas fondateur.`);
        const row = new MessageActionRow().addComponents(
            new MessageButton().setCustomId('td_confirm').setLabel('✅ Confirmer').setStyle('DANGER'),
            new MessageButton().setCustomId('td_cancel').setLabel('❌ Annuler').setStyle('SECONDARY')
        );
        const msg = await message.channel.send({ embeds: [new Discord.MessageEmbed()
            .setColor('#ED4245').setFooter(footer)
            .setDescription(`⚠️ Supprimer la team **${team.name}** ? Cette action est **irréversible**.`)
        ], components: [row] });
        const col = msg.createMessageComponentCollector({ time: 30000, max: 1 });
        col.on('collect', async i => {
            if (i.user.id !== message.author.id) return i.reply({ content: 'Ce menu ne vous appartient pas.', ephemeral: true });
            if (i.customId === 'td_cancel') return i.update({ embeds: [new Discord.MessageEmbed().setColor('#F1C40F').setDescription('Annulé.')], components: [] });
            const updatedTeams = (client.db.get(`teams_${guildId}`) || []).filter(t => t.id !== team.id);
            client.db.set(`teams_${guildId}`, updatedTeams);
            await i.update({ embeds: [new Discord.MessageEmbed().setColor('#F1C40F').setFooter(footer).setDescription(`✅ Team **${team.name}** supprimée.`)], components: [] });
        });
        col.on('end', c => { if (c.size === 0) msg.edit({ components: [] }).catch(() => {}); });
    }
};
