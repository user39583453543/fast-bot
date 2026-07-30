const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { setGuildConfig } = require('../storage');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup-autorole')
    .setDescription('Set the role automatically given to new members.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addRoleOption((opt) => opt.setName('role').setDescription('Role to auto-assign on join').setRequired(true)),
  async execute(interaction) {
    const role = interaction.options.getRole('role');

    if (role.managed || role.id === interaction.guild.id) {
      return interaction.reply({ content: "I can't use that role. Pick a normal, assignable role.", ephemeral: true });
    }

    const botMember = interaction.guild.members.me;
    if (role.position >= botMember.roles.highest.position) {
      return interaction.reply({
        content: `I can't assign **${role.name}** because it's positioned above (or equal to) my highest role. Move my role above it in Server Settings > Roles.`,
        ephemeral: true,
      });
    }

    setGuildConfig(interaction.guild.id, { autoRoleId: role.id });
    await interaction.reply({ content: `New members will now automatically receive the **${role.name}** role.`, ephemeral: true });
  },
};
