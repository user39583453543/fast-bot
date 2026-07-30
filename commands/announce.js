const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ChannelType } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('announce')
    .setDescription('Post a formatted announcement embed.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption((opt) => opt.setName('title').setDescription('Announcement title').setRequired(true))
    .addStringOption((opt) => opt.setName('message').setDescription('Announcement body text').setRequired(true))
    .addChannelOption((opt) =>
      opt.setName('channel').setDescription('Channel to post in (defaults to current channel)').addChannelTypes(ChannelType.GuildText).setRequired(false),
    )
    .addRoleOption((opt) => opt.setName('ping_role').setDescription('Optional role to ping').setRequired(false)),
  async execute(interaction) {
    const title = interaction.options.getString('title');
    const message = interaction.options.getString('message');
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    const pingRole = interaction.options.getRole('ping_role');

    const embed = new EmbedBuilder()
      .setColor(0xfee75c)
      .setTitle(title)
      .setDescription(message)
      .setFooter({ text: `Announced by ${interaction.user.tag}` })
      .setTimestamp();

    await channel.send({ content: pingRole ? `${pingRole}` : undefined, embeds: [embed] });
    await interaction.reply({ content: `Announcement posted in ${channel}.`, ephemeral: true });
  },
};
