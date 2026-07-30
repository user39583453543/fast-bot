const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a member from the server.')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption((opt) => opt.setName('user').setDescription('Member to ban').setRequired(true))
    .addStringOption((opt) => opt.setName('reason').setDescription('Reason for the ban').setRequired(false))
    .addIntegerOption((opt) =>
      opt.setName('delete_days').setDescription('Delete this many days of their recent messages (0-7)').setMinValue(0).setMaxValue(7).setRequired(false),
    ),
  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const deleteDays = interaction.options.getInteger('delete_days') || 0;

    if (!target) return interaction.reply({ content: 'Could not find that member in this server.', ephemeral: true });
    if (!target.bannable) return interaction.reply({ content: "I can't ban that member (check role hierarchy/permissions).", ephemeral: true });

    await target.ban({ deleteMessageSeconds: deleteDays * 86400, reason });
    await interaction.reply(`Banned **${target.user.tag}**. Reason: ${reason}`);
  },
};
