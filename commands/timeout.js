const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Timeout (mute) a member for a set number of minutes.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((opt) => opt.setName('user').setDescription('Member to timeout').setRequired(true))
    .addIntegerOption((opt) => opt.setName('minutes').setDescription('Timeout duration in minutes (max 40320 / 28 days)').setMinValue(1).setMaxValue(40320).setRequired(true))
    .addStringOption((opt) => opt.setName('reason').setDescription('Reason for the timeout').setRequired(false)),
  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const minutes = interaction.options.getInteger('minutes');
    const reason = interaction.options.getString('reason') || 'No reason provided';

    if (!target) return interaction.reply({ content: 'Could not find that member in this server.', ephemeral: true });
    if (!target.moderatable) return interaction.reply({ content: "I can't timeout that member (check role hierarchy/permissions).", ephemeral: true });

    await target.timeout(minutes * 60 * 1000, reason);
    await interaction.reply(`Timed out **${target.user.tag}** for ${minutes} minute(s). Reason: ${reason}`);
  },
};
