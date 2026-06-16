const Discord = require('discord.js');
module.exports = {
    name: 'guildMemberAdd',
    run: async (client, member) => {
        const guild = member.guild;
        const chanId = client.db.get(`logsall_${guild.id}`);
        if (!chanId) return;
        const chan = guild.channels.cache.get(chanId);
        if (!chan) return;
        const embed = new Discord.MessageEmbed()
            .setAuthor(`${member.user.tag}`, member.user.displayAvatarURL({ dynamic: true }))
            .setTitle(`📥 Membre rejoint`)
            .setDescription(`${member.user} (\`${member.user.id}\`) a rejoint le serveur`)
            .addField('Compte créé le', `<t:${Math.floor(member.user.createdTimestamp / 1000)}:F>`, true)
            .addField('Membres total', `${guild.memberCount}`, true)
            .setColor('#57F287').setTimestamp().setFooter(client.footer);
        chan.send({ embeds: [embed] }).catch(() => {});
    }
};
