const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { getGuildConfig } = require('../storage');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('settings')
    .setDescription('View Fast Bot\'s current configuration for this server.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction) {
    const cfg = getGuildConfig(interaction.guild.id);

    const fmtRole = (id) => (id ? `<@&${id}>` : 'not set');
    const fmtChannel = (id) => (id ? `<#${id}>` : 'not set');
    const fmtText = (v, fallbackEnv) => v || (fallbackEnv ? `${fallbackEnv} (from env default)` : 'not set');

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle('Fast Bot Settings')
      .addFields(
        { name: 'Auto-role', value: fmtRole(cfg.autoRoleId || process.env.AUTOROLE_ID) },
        { name: 'Welcome channel', value: fmtChannel(cfg.welcomeChannelId || process.env.WELCOME_CHANNEL_ID) },
        {
          name: 'YouTube',
          value: `Channel ID: ${fmtText(cfg.youtubeChannelId, process.env.YOUTUBE_CHANNEL_ID)}\nAnnounce in: ${fmtChannel(cfg.youtubeAnnounceChannelId || process.env.YOUTUBE_ANNOUNCE_CHANNEL_ID)}\nPing role: ${fmtRole(cfg.youtubePingRoleId || process.env.YOUTUBE_PING_ROLE_ID)}`,
        },
        {
          name: 'TikTok',
          value: `Username: ${fmtText(cfg.tiktokUsername, process.env.TIKTOK_USERNAME)}\nAnnounce in: ${fmtChannel(cfg.tiktokAnnounceChannelId || process.env.TIKTOK_ANNOUNCE_CHANNEL_ID)}\nPing role: ${fmtRole(cfg.tiktokPingRoleId || process.env.TIKTOK_PING_ROLE_ID)}`,
        },
      );

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
