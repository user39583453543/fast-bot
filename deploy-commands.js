// Run this once (locally: `npm run deploy-commands`, or Railway will run it
// automatically on deploy - see package.json / README) to register the
// bot's slash commands with Discord.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
for (const file of fs.readdirSync(commandsPath).filter((f) => f.endsWith('.js'))) {
  const command = require(path.join(commandsPath, file));
  if (command?.data) commands.push(command.data.toJSON());
}

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    if (!process.env.CLIENT_ID) {
      console.error('Missing CLIENT_ID in your environment variables.');
      process.exit(1);
    }

    console.log(`Registering ${commands.length} slash command(s)...`);

    if (process.env.GUILD_ID) {
      // Guild commands update instantly - great while you're setting things up.
      await rest.put(
        Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
        { body: commands },
      );
      console.log(`Registered commands for guild ${process.env.GUILD_ID}.`);
    } else {
      // Global commands can take up to an hour to show up everywhere.
      await rest.put(
        Routes.applicationCommands(process.env.CLIENT_ID),
        { body: commands },
      );
      console.log('Registered global commands (can take up to an hour to appear).');
    }
  } catch (error) {
    console.error('Failed to register commands:', error);
  }
})();
