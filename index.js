require('dotenv').config();
const fs = require('fs');
const path = require('path');
const cron = require('node-cron');
const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');

const checkYoutube = require('./src/services/youtube');
const checkTiktok = require('./src/services/tiktok');

if (!process.env.DISCORD_TOKEN) {
  console.error('Missing DISCORD_TOKEN in your environment variables. Set it in .env (local) or your Railway project Variables tab.');
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers, // needed for auto-role + welcome messages
    GatewayIntentBits.GuildMessages,
  ],
  partials: [Partials.GuildMember],
});

// ---- Load slash commands ----
client.commands = new Collection();
const commandsPath = path.join(__dirname, 'src', 'commands');
for (const file of fs.readdirSync(commandsPath).filter((f) => f.endsWith('.js'))) {
  const command = require(path.join(commandsPath, file));
  if (command?.data?.name) {
    client.commands.set(command.data.name, command);
  }
}

// ---- Load events ----
const eventsPath = path.join(__dirname, 'src', 'events');
for (const file of fs.readdirSync(eventsPath).filter((f) => f.endsWith('.js'))) {
  const event = require(path.join(eventsPath, file));
  if (event.once) {
    client.once(event.name, (...args) => event.execute(...args, client));
  } else {
    client.on(event.name, (...args) => event.execute(...args, client));
  }
}

client.once('ready', () => {
  console.log(`Fast Bot is online as ${client.user.tag}`);

  const intervalMinutes = Math.max(1, parseInt(process.env.CHECK_INTERVAL_MINUTES, 10) || 5);
  const cronExpression = `*/${intervalMinutes} * * * *`;

  console.log(`Checking YouTube & TikTok for new posts every ${intervalMinutes} minute(s).`);

  // Run once shortly after startup, then on the configured schedule.
  setTimeout(() => {
    checkYoutube(client).catch((err) => console.error('YouTube check failed:', err));
    checkTiktok(client).catch((err) => console.error('TikTok check failed:', err));
  }, 10_000);

  cron.schedule(cronExpression, () => {
    checkYoutube(client).catch((err) => console.error('YouTube check failed:', err));
    checkTiktok(client).catch((err) => console.error('TikTok check failed:', err));
  });
});

client.login(process.env.DISCORD_TOKEN);

// Keep the process from crashing silently on an unhandled rejection.
process.on('unhandledRejection', (err) => {
  console.error('Unhandled promise rejection:', err);
});
