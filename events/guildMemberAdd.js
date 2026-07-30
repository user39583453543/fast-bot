const { EmbedBuilder } = require('discord.js');
const { resolveSetting } = require('../storage');

module.exports = {
  name: 'guildMemberAdd',
  once: false,
  async execute(member) {
    const guildId = member.guild.id;

    // ---- Auto-role ----
    const autoRoleId = resolveSetting(guildId, 'autoRoleId', 'AUTOROLE_ID');
    if (autoRoleId) {
      try {
        const role = member.guild.roles.cache.get(autoRoleId);
        if (role) {
          await member.roles.add(role);
        } else {
          console.warn(`Auto-role ID ${autoRoleId} not found in ${member.guild.name}.`);
        }
      } catch (err) {
        console.error(`Couldn't assign auto-role in ${member.guild.name}:`, err.message);
      }
    }

    // ---- Welcome message ----
    const welcomeChannelId = resolveSetting(guildId, 'welcomeChannelId', 'WELCOME_CHANNEL_ID');
    if (welcomeChannelId) {
      try {
        const channel = member.guild.channels.cache.get(welcomeChannelId);
        if (channel?.isTextBased()) {
          const embed = new EmbedBuilder()
            .setColor(0x57f287)
            .setTitle('Welcome!')
            .setDescription(`Welcome to **${member.guild.name}**, ${member}! Glad to have you here.`)
            .setThumbnail(member.user.displayAvatarURL())
            .setFooter({ text: `Member #${member.guild.memberCount}` })
            .setTimestamp();
          await channel.send({ embeds: [embed] });
        }
      } catch (err) {
        console.error(`Couldn't send welcome message in ${member.guild.name}:`, err.message);
      }
    }
  },
};
