const {
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    MediaGalleryBuilder,
    MediaGalleryItemBuilder,
    MessageFlags,
} = require('discord.js');

/**
 * Converts { embeds: [...], components: [...] } message options into Components V2.
 * Preserves all other properties (ephemeral, content, allowedMentions, fetchReply, etc.)
 *
 * Usage:
 *   channel.send(v2({ embeds: [embed], components: [row] }))
 *   interaction.reply(v2({ embeds: [embed], components: [row], ephemeral: true }))
 */
function v2(opts) {
    const { embeds, components = [], flags: existingFlags = 0, ...rest } = opts;

    if (!embeds || !embeds.length) return opts;

    const embed = embeds[0];
    const data  = (embed && embed.data) ? embed.data : {};

    const lines = [];
    if (data.author?.name) lines.push(`-# ${data.author.name}`);
    if (data.title)        lines.push(`## ${data.title}`);
    if (data.description)  lines.push(data.description);

    if (data.fields?.length) {
        for (const f of data.fields) {
            lines.push(`\n**${f.name}**\n${f.value}`);
        }
    }

    const content = lines.join('\n') || '\u200b';

    const container = new ContainerBuilder();
    if (data.color != null) container.setAccentColor(data.color);

    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(content)
    );

    const imageUrls = [];
    if (data.image?.url)     imageUrls.push(data.image.url);
    if (data.thumbnail?.url) imageUrls.push(data.thumbnail.url);
    if (imageUrls.length) {
        const mg = new MediaGalleryBuilder();
        for (const url of imageUrls) {
            mg.addItems(new MediaGalleryItemBuilder().setURL(url));
        }
        container.addMediaGalleryComponents(mg);
    }

    const activeRows = components.filter(r => r && r.components && r.components.length > 0);
    if (activeRows.length) {
        container.addSeparatorComponents(
            new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large)
        );
        for (const row of activeRows) {
            container.addActionRowComponents(row);
        }
    }

    return {
        ...rest,
        components: [container],
        flags: existingFlags | MessageFlags.IsComponentsV2,
    };
}

module.exports = { v2 };
