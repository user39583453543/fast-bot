const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { setGuildConfig } = require('../storage');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup-youtube')
    .setDescription('Configure YouTube upload alerts.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption((opt) =>
      opt.setName('channel_id').setDescription('YouTube channel ID (starts with UC...)').setRequired(true),
    )
    .addChannelOption((opt) =>
      opt.setName('announce_channel').setDescription('Discord channel to post new uploads in').addChannelTypes(ChannelType.GuildText).setRequired(true),
    )
    .addRoleOption((opt) => opt.setName('ping_role').setDescription('Optional role to ping on new uploads').setRequired(false)),
  async execute(interaction) {
    const channelId = interaction.options.getString('channel_id');
    const announceChannel = interaction.options.getChannel('announce_channel');
    const pingRole = interaction.options.getRole('ping_role');

    setGuildConfig(interaction.guild.id, {
      youtubeChannelId: channelId,
      youtubeAnnounceChannelId: announceChannel.id,
      youtubePingRoleId: pingRole ? pingRole.id : '',
    });

    await interaction.reply({
      content: `Got it! I'll watch YouTube channel \`${channelId}\` and post new uploads in ${announceChannel}${pingRole ? ` and ping ${pingRole}` : ''}. (The very first check just records the current latest video so you don't get a flood of old uploads.)`,
      ephemeral: true,
    });
  },
};
