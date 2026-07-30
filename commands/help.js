const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('List everything Fast Bot can do.'),
  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle('Fast Bot - Commands')
      .addFields(
        { name: 'General', value: '`/ping` - check bot status\n`/help` - this menu\n`/userinfo` `/serverinfo`' },
        {
          name: 'Setup (admin only)',
          value:
            '`/setup-autorole` - role given to new members\n' +
            '`/setup-welcome` - welcome message channel\n' +
            '`/setup-youtube` - YouTube upload alerts\n' +
            '`/setup-tiktok` - TikTok upload alerts\n' +
            '`/settings` - view current configuration',
        },
        {
          name: 'Moderation (admin/mod only)',
          value: '`/kick` `/ban` `/timeout` `/clear`',
        },
        { name: 'Fun/Utility', value: '`/announce` - post a formatted announcement embed' },
      )
      .setFooter({ text: 'Fast Bot' });

    await interaction.reply({ embeds: [embed] });
  },
};
