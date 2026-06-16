const Discord = require('discord.js');
const { MessageActionRow, MessageSelectMenu } = require('discord.js');

const ARROW = '<:whitearrow:1510580999614894172>';

const DEFAULT_EMPLOYEES = [
    { id: 'stagiaire',  name: 'Stagiaire',  salary: 100,  gain: 50,   price: 1000,   duration: 3 },
    { id: 'employe',    name: 'Employé',    salary: 500,  gain: 100,  price: 5000,   duration: 3 },
    { id: 'manager',    name: 'Manager',    salary: 1000, gain: 200,  price: 10000,  duration: 3 },
    { id: 'directeur',  name: 'Directeur',  salary: 1500, gain: 700,  price: 20000,  duration: 3 },
    { id: 'pdg',        name: 'PDG',        salary: 5000, gain: 2000, price: 100000, duration: 3 },
];

module.exports = {
    name: "recruter",
    aliases: ["recruit", "hire"],
    description: "Emploie un travailleur dans votre entreprise",
    category: "coin",
    usage: ["recruter"],
    run: async (client, message, args, color, prefix, footer) => {
        const guildId   = message.guild.id;
        const userId    = message.author.id;
        const coinEmoji = client.db.get(`coin_emoji_${guildId}`) || '<:coin:1510618513876717709>';

        const ent = client.db.get(`ent_${userId}_${guildId}`);
        if (!ent) return message.reply(`Vous n'avez pas d'entreprise. Achetez-en une dans \`${prefix}shop\`.`);

        const employees = client.db.get(`ent_employees_${guildId}`) || DEFAULT_EMPLOYEES;
        const hand      = client.db.get(`coin_hand_${userId}_${guildId}`) || 0;

        const options = employees.map(e => ({
            label: `${e.name} — ${e.price} coins`,
            value: e.id,
        }));

        const menu = new MessageSelectMenu()
            .setCustomId('recruit_select')
            .setPlaceholder('Choisir un employé à recruter...')
            .addOptions(options);
        const row = new MessageActionRow().addComponents(menu);

        const empLines = employees.map(e =>
            `${ARROW} **${e.name}** — ${e.price} ${coinEmoji}\n` +
            `  +${e.gain}/h | Salaire: ${e.salary}/j | Durée: ${e.duration}j`
        ).join('\n\n');

        const embed = new Discord.MessageEmbed()
            .setTitle('👥 Recruter un employé')
            .setColor('#F1C40F').setFooter(footer)
            .setDescription(
                `Votre main : **${hand} ${coinEmoji}**\n\n` +
                empLines
            )
            .addField('ℹ️ Info', 'Les salaires sont prélevés du coffre chaque 24h. Chaque employé dure **3 jours**.', false);

        const msg = await message.channel.send({ embeds: [embed], components: [row] });
        const col = msg.createMessageComponentCollector({ time: 60000, max: 1 });

        col.on('collect', async i => {
            if (i.user.id !== userId) return i.reply({ content: 'Ce menu ne vous appartient pas.', ephemeral: true });

            const empId = i.values[0];
            const emp   = employees.find(e => e.id === empId);
            if (!emp) return i.update({ content: 'Employé introuvable.', components: [] });

            const currentHand = client.db.get(`coin_hand_${userId}_${guildId}`) || 0;
            if (currentHand < emp.price) {
                return i.update({ embeds: [new Discord.MessageEmbed()
                    .setColor('#ED4245').setFooter(footer)
                    .setDescription(`❌ Pas assez de ${coinEmoji} ! Il faut **${emp.price} ${coinEmoji}** (vous avez **${currentHand} ${coinEmoji}**).`)
                ], components: [] });
            }

            client.db.subtract(`coin_hand_${userId}_${guildId}`, emp.price);
            const updatedEnt = client.db.get(`ent_${userId}_${guildId}`);
            updatedEnt.hiredEmployees = updatedEnt.hiredEmployees || [];
            updatedEnt.hiredEmployees.push({ ...emp, hiredAt: Date.now() });
            client.db.set(`ent_${userId}_${guildId}`, updatedEnt);

            await i.update({ embeds: [new Discord.MessageEmbed()
                .setTitle('✅ Employé recruté !')
                .setColor('#57F287').setFooter(footer).setTimestamp()
                .setDescription(
                    `**${emp.name}** recruté pour **${emp.price} ${coinEmoji}** !\n\n` +
                    `📈 Gain : +${emp.gain} ${coinEmoji}/h\n` +
                    `💸 Salaire : ${emp.salary} ${coinEmoji}/j\n` +
                    `⏳ Durée : **${emp.duration} jours**`
                )
            ], components: [] });
        });

        col.on('end', c => { if (c.size === 0) msg.edit({ components: [] }).catch(() => {}); });
    }
};
