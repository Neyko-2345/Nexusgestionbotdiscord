const Discord = require('discord.js');
const { MessageActionRow, MessageButton } = require('discord.js');

module.exports = {
    name: "entreprisedelete",
    aliases: ["deleteentreprise", "entdelete", "delent"],
    description: "Supprime définitivement votre entreprise",
    category: "coin",
    usage: ["entreprisedelete"],
    run: async (client, message, args, color, prefix, footer) => {
        const guildId = message.guild.id;
        const userId  = message.author.id;

        const ent = client.db.get(`ent_${userId}_${guildId}`);
        if (!ent) return message.reply(`❌ Vous n'avez pas d'entreprise à supprimer.`);

        const row = new MessageActionRow().addComponents(
            new MessageButton().setCustomId('entdel_confirm').setLabel('🗑️ Supprimer définitivement').setStyle('DANGER'),
            new MessageButton().setCustomId('entdel_cancel').setLabel('❌ Annuler').setStyle('SECONDARY'),
        );

        const msg = await message.channel.send({ embeds: [new Discord.MessageEmbed()
            .setTitle('⚠️ Supprimer votre entreprise')
            .setColor('#ED4245').setFooter(footer)
            .setDescription(
                `Vous êtes sur le point de supprimer l'entreprise **${ent.name || 'Mon Entreprise'}**.\n\n` +
                `**Cela supprimera définitivement :**\n` +
                `• Tous vos employés actifs\n` +
                `• Le contenu de votre coffre (${ent.coffre || 0} coins)\n` +
                `• Toutes les données associées\n\n` +
                `⚠️ Cette action est **irréversible**.`
            )
        ], components: [row] });

        const col = msg.createMessageComponentCollector({ time: 30000, max: 1 });
        col.on('collect', async i => {
            if (i.user.id !== userId) return i.reply({ content: 'Ce menu ne vous appartient pas.', ephemeral: true });

            if (i.customId === 'entdel_cancel') {
                return i.update({ embeds: [new Discord.MessageEmbed()
                    .setColor('#57F287').setDescription('✅ Suppression annulée.').setFooter(footer)
                ], components: [] });
            }

            if (i.customId === 'entdel_confirm') {
                client.db.delete(`ent_${userId}_${guildId}`);
                return i.update({ embeds: [new Discord.MessageEmbed()
                    .setTitle('🗑️ Entreprise supprimée')
                    .setColor('#F1C40F').setFooter(footer).setTimestamp()
                    .setDescription(`Votre entreprise a été supprimée.\nVous pouvez en racheter une dans \`${prefix}shop\`.`)
                ], components: [] });
            }
        });
        col.on('end', c => { if (c.size === 0) msg.edit({ components: [] }).catch(() => {}); });
    }
};
