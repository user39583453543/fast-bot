const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { setGuildConfig } = require('../storage');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup-tiktok')
    .setDescription('Configure TikTok upload alerts.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption((opt) => opt.setName('username').setDescription('TikTok username, without the @').setRequired(true))
    .addChannelOption((opt) =>
      opt.setName('announce_channel').setDescription('Discord channel to post new TikToks in').addChannelTypes(ChannelType.GuildText).setRequired(true),
    )
    .addRoleOption((opt) => opt.setName('ping_role').setDescription('Optional role to ping on new TikToks').setRequired(false))
    .addStringOption((opt) =>
      opt.setName('rss_url').setDescription('Advanced: override with your own TikTok RSS feed URL').setRequired(false),
    ),
  async execute(interaction) {
    const username = interaction.options.getString('username').replace(/^@/, '');
    const announceChannel = interaction.options.getChannel('announce_channel');
    const pingRole = interaction.options.getRole('ping_role');
    const rssUrl = interaction.options.getString('rss_url');

    setGuildConfig(interaction.guild.id, {
      tiktokUsername: username,
      tiktokAnnounceChannelId: announceChannel.id,
      tiktokPingRoleId: pingRole ? pingRole.id : '',
      tiktokRssUrl: rssUrl || '',
    });

    await interaction.reply({
      content: `Got it! I'll watch @${username} on TikTok and post new videos in ${announceChannel}${pingRole ? ` and ping ${pingRole}` : ''}. TikTok's default feed source (RSSHub) can occasionally be unreliable - see the README if alerts stop coming through.`,
      ephemeral: true,
    });
  },
};
