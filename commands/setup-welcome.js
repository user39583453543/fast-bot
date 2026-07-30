const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { setGuildConfig } = require('../storage');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup-welcome')
    .setDescription('Set the channel where welcome messages are posted.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption((opt) =>
      opt.setName('channel').setDescription('Channel for welcome messages').addChannelTypes(ChannelType.GuildText).setRequired(true),
    ),
  async execute(interaction) {
    const channel = interaction.options.getChannel('channel');
    setGuildConfig(interaction.guild.id, { welcomeChannelId: channel.id });
    await interaction.reply({ content: `Welcome messages will now be posted in ${channel}.`, ephemeral: true });
  },
};
