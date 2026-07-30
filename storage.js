// Very small JSON-file "database". Good enough for a personal bot.
// NOTE: On Railway, the filesystem resets on every redeploy unless you
// attach a persistent Volume. That's fine for config (re-run the setup
// commands after a redeploy) but means "seen post" tracking may reset
// too, which can cause one duplicate announcement after a redeploy.
// See the README for how to attach a Volume if you want this to persist.

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const GUILDS_FILE = path.join(DATA_DIR, 'guilds.json');
const SEEN_FILE = path.join(DATA_DIR, 'seen.json');

function ensureFile(file, fallback) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify(fallback, null, 2));
}

function readJson(file, fallback) {
  ensureFile(file, fallback);
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    console.error(`Failed to read ${file}, resetting to default.`, err);
    return fallback;
  }
}

function writeJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// ---- Per-guild config (overrides the .env defaults, set via slash commands) ----

function getGuildConfig(guildId) {
  const all = readJson(GUILDS_FILE, {});
  return all[guildId] || {};
}

function setGuildConfig(guildId, patch) {
  const all = readJson(GUILDS_FILE, {});
  all[guildId] = { ...(all[guildId] || {}), ...patch };
  writeJson(GUILDS_FILE, all);
  return all[guildId];
}

// Resolve a setting: per-guild override first, then fall back to .env default.
function resolveSetting(guildId, guildKey, envKey) {
  const guildConfig = getGuildConfig(guildId);
  if (guildConfig[guildKey] !== undefined && guildConfig[guildKey] !== null && guildConfig[guildKey] !== '') {
    return guildConfig[guildKey];
  }
  return process.env[envKey] || null;
}

// ---- Seen-post tracking (prevents duplicate announcements) ----

function getLastSeen(key) {
  const seen = readJson(SEEN_FILE, {});
  return seen[key] || null;
}

function setLastSeen(key, value) {
  const seen = readJson(SEEN_FILE, {});
  seen[key] = value;
  writeJson(SEEN_FILE, seen);
}

module.exports = {
  getGuildConfig,
  setGuildConfig,
  resolveSetting,
  getLastSeen,
  setLastSeen,
};
