const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member from the server.')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption((opt) => opt.setName('user').setDescription('Member to kick').setRequired(true))
    .addStringOption((opt) => opt.setName('reason').setDescription('Reason for the kick').setRequired(false)),
  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';

    if (!target) return interaction.reply({ content: 'Could not find that member in this server.', ephemeral: true });
    if (!target.kickable) return interaction.reply({ content: "I can't kick that member (check role hierarchy/permissions).", ephemeral: true });

    await target.kick(reason);
    await interaction.reply(`Kicked **${target.user.tag}**. Reason: ${reason}`);
  },
};
