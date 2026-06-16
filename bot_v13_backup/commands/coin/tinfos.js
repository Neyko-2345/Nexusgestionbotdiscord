const Discord = require('discord.js');

module.exports = {
    name: "tinfos",
    aliases: ["tinfo", "teaminfo"],
    description: "Affiche les informations d'une team",
    category: "coin",
    usage: ["tinfos [nom_team|id]"],
    run: async (client, message, args, color, prefix, footer) => {
        const guildId   = message.guild.id;
        const userId    = message.author.id;
        const coinEmoji = client.db.get(`coin_emoji_${guildId}`) || '<:coin:1510618513876717709>';
        const teams     = client.db.get(`teams_${guildId}`) || [];

        let team;
        if (args[0]) {
            team = teams.find(t => t.id === args[0] || t.name.toLowerCase() === args.join(' ').toLowerCase());
        } else {
            team = teams.find(t => t.members?.includes(userId));
        }
        if (!team) return message.reply(`Team introuvable. Indiquez un nom ou un ID, ou rejoignez une team.`);

        const memberList = (team.members || []).slice(0, 10).map(id => {
            const rank = team.ranks?.[id] || 'Membre';
            return `<@${id}> — ${rank}`;
        }).join('\n') || 'Aucun membre';

        const lockName  = team.lock ? (client.db.get(`lock_${team.lock}_name_${guildId}`) || team.lock) : 'Aucun';

        const embed = new Discord.MessageEmbed()
            .setTitle(`⚔️ Team — ${team.name}`)
            .setColor('#F1C40F').setFooter(footer).setTimestamp()
            .addField('ID',          `\`${team.id}\``,               true)
            .addField('Réputation',  `⭐ ${team.rep   || 0}`,         true)
            .addField('Banque',      `💰 ${team.bank  || 0} ${coinEmoji}`, true)
            .addField('Fondateur',   `<@${team.founder}>`,           true)
            .addField('Cadenas',     lockName,                        true)
            .addField('Armée',       `⚔️ ${team.army  || 0} troupes`, true)
            .addField(`Membres (${(team.members || []).length})`, memberList, false);
        message.channel.send({ embeds: [embed] });
    }
};
