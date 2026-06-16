const Discord = require('discord.js');
const { MessageActionRow, MessageSelectMenu } = require('discord.js');

const ALL_CATEGORIES = [
    { key: 'antiraid',    label: '🛡️ Anti-Raid',     cats: ['antiraid'] },
    { key: 'moderation',  label: '🔨 Modération',     cats: ['moderation'] },
    { key: 'gestion',     label: '⚙️ Gestion',        cats: ['gestion'] },
    { key: 'logs',        label: '📋 Logs',            cats: ['logs'] },
    { key: 'utilitaire',  label: '🔧 Utilitaires',    cats: ['utilitaire'] },
    { key: 'botcontrol',  label: '🤖 Bot Control',    cats: ['bot gestion', 'botcontrol'] },
    { key: 'coin',        label: '💰 Bot Coin',        cats: ['coin'] },
    { key: 'film',        label: '🎬 Bot Film',        cats: ['film'] },
];

module.exports = {
    name: "helpall",
    aliases: [],
    description: "Affiche toutes les commandes par catégorie (owners uniquement)",
    category: "utilitaire",
    ownerOnly: true,
    usage: ["helpall"],

    run: async (client, message, args, color, prefix, footer, commandName) => {
        const isOwner = client.staff.includes(message.author.id)
            || client.config.buyers.includes(message.author.id)
            || client.db.get(`owner_${message.author.id}`) === true;

        if (!isOwner) return message.channel.send({ embeds: [
            new Discord.MessageEmbed()
                .setColor('#e74c3c')
                .setDescription(`❌ Cette commande est réservée aux **owners** du bot.`)
                .setFooter(footer)
        ]});

        const guildId = message.guild.id;

        const row = new MessageActionRow().addComponents(
            new MessageSelectMenu()
                .setCustomId('helpall_cat_select')
                .setPlaceholder('Sélectionner une catégorie...')
                .addOptions(ALL_CATEGORIES.map(c => ({ label: c.label, value: c.key })))
        );

        const embed = new Discord.MessageEmbed()
            .setTitle('📖 NΞXUS — Aide complète (Owners)')
            .setDescription(
                `Sélectionnez une catégorie pour voir toutes les commandes avec leur description.\n\n` +
                ALL_CATEGORIES.map(c => `**${c.label}**`).join('\n') +
                `\n\n*\`${prefix}helpall\` — commandes et descriptions complètes*`
            )
            .setColor(color).setFooter(footer);

        const msg = await message.channel.send({ embeds: [embed], components: [row] });
        client.db.set(`helpall_author_${guildId}_${msg.id}`, message.author.id);
    }
};
