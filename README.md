# Fast Bot

A personal Discord bot that:

- 📺 **Posts instantly when a new YouTube video goes up**
- 🎵 **Posts when a new TikTok goes up**
- 🎭 **Auto-roles** new members the moment they join
- 👋 Sends a **welcome message** when someone joins
- 🔨 Basic **moderation**: `/kick`, `/ban`, `/timeout`, `/clear`
- ℹ️ **Utility**: `/userinfo`, `/serverinfo`, `/announce`, `/ping`, `/help`
- ⚙️ Everything is configurable per-server with slash commands — no code editing needed after setup

---

## 1. Create the Discord application

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications) → **New Application** → name it `Fast Bot`.
2. Go to **Bot** (left sidebar) → **Add Bot**.
3. Under **Privileged Gateway Intents**, turn ON:
   - **Server Members Intent** (required for auto-role + welcome messages)
4. Click **Reset Token** to reveal your bot token → copy it. You'll need it as `DISCORD_TOKEN`. **Never share this or commit it to GitHub.**
5. Go to **OAuth2 → General** and copy the **Client ID** → you'll need it as `CLIENT_ID`.

### Invite the bot to your server

Go to **OAuth2 → URL Generator**:
- Scopes: `bot`, `applications.commands`
- Bot permissions: `Manage Roles`, `Kick Members`, `Ban Members`, `Moderate Members`, `Manage Messages`, `Send Messages`, `Embed Links`, `Read Message History`, `View Channels`

Copy the generated URL at the bottom, open it in your browser, and add the bot to your server.

> ⚠️ **Role hierarchy matters.** In Server Settings → Roles, drag Fast Bot's role **above** any role it needs to auto-assign or any member it needs to moderate. Discord bots can never touch roles positioned above their own.

### Getting IDs (Channel ID, Role ID, Server/Guild ID)

Enable Developer Mode: User Settings → Advanced → Developer Mode → On.
Then right-click any server, channel, or role → **Copy ID**.

---

## 2. Configure your environment variables

Copy `.env.example` to `.env` for local testing, or set these directly as **Variables** in Railway (recommended — see step 4). At minimum you need `DISCORD_TOKEN` and `CLIENT_ID`. Everything else can also be set later via slash commands (`/setup-autorole`, `/setup-welcome`, `/setup-youtube`, `/setup-tiktok`) once the bot is online, so you don't have to fill in every field up front.

| Variable | Required | Notes |
|---|---|---|
| `DISCORD_TOKEN` | ✅ | From the Bot tab |
| `CLIENT_ID` | ✅ | From OAuth2 → General |
| `GUILD_ID` | Recommended | Your server ID — makes slash commands appear instantly instead of waiting up to an hour |
| `YOUTUBE_CHANNEL_ID` | optional | Or set later with `/setup-youtube` |
| `YOUTUBE_ANNOUNCE_CHANNEL_ID` | optional | " |
| `TIKTOK_USERNAME` | optional | Or set later with `/setup-tiktok` |
| `TIKTOK_ANNOUNCE_CHANNEL_ID` | optional | " |
| `AUTOROLE_ID` | optional | Or set later with `/setup-autorole` |
| `WELCOME_CHANNEL_ID` | optional | Or set later with `/setup-welcome` |
| `CHECK_INTERVAL_MINUTES` | optional | Default `5` |

### Finding your YouTube Channel ID

Go to the channel's page → **Share** → **Copy channel ID** (starts with `UC...`). Alternatively, view page source and search for `"channelId"`.

### About the TikTok feature (please read)

TikTok doesn't offer an official "notify me about new posts" API or RSS feed like YouTube does. Fast Bot defaults to reading from the public **RSSHub** bridge (`https://rsshub.app/tiktok/user/<username>`), which works but can occasionally be slow, rate-limited, or temporarily broken since it's a shared free community resource. If TikTok alerts stop working reliably, you have two better options:

1. **Self-host RSSHub** ([docs](https://docs.rsshub.app/deploy/)) — also deployable on Railway — and set `TIKTOK_RSS_URL` (or use `/setup-tiktok`'s `rss_url` option) to your own instance's URL.
2. **Use [RSS.app](https://rss.app/)** — generate an RSS feed from any TikTok profile URL through their web UI, and paste that feed URL into `TIKTOK_RSS_URL`.

The bot doesn't announce anything the first time it sees a channel — it just records the current latest video/TikTok as the baseline, then announces anything newer from that point on.

---

## 3. Push this project to GitHub

```bash
cd fast-bot
git init
git add .
git commit -m "Initial commit - Fast Bot"
git branch -M main
git remote add origin https://github.com/<your-username>/fast-bot.git
git push -u origin main
```

`.env` is already excluded via `.gitignore` — **never commit your real token**.

---

## 4. Deploy to Railway

1. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo** → pick your `fast-bot` repo.
2. Railway detects Node.js automatically (via `railway.json` / Nixpacks). No Dockerfile needed.
3. Go to your new service → **Variables** tab → add all the variables from step 2 (`DISCORD_TOKEN`, `CLIENT_ID`, `GUILD_ID`, etc.).
4. Deploy. Railway will run `node src/deploy-commands.js && node index.js` automatically on every deploy (this registers/updates your slash commands, then starts the bot) — check the **Deployments → Logs** tab for `Fast Bot is online as ...`.
5. In Discord, type `/` in your server to see the commands appear.

### A note on persistence

Fast Bot stores per-server settings and "last seen video/TikTok" data as small JSON files in a `data/` folder so it doesn't need a database. On Railway, a redeploy gives your service a fresh filesystem, so:
- Per-server settings set via `/setup-...` commands will reset — just re-run them (takes 10 seconds).
- The "last seen" tracker resets too, which can cause **one** duplicate announcement right after a redeploy.

If you want this to survive redeploys, add a **Railway Volume** (Service → Settings → Volumes) mounted at `/app/data`, or upgrade to a real database later.

---

## 5. Running locally (optional, for testing)

```bash
npm install
cp .env.example .env   # then fill in your values
npm run deploy-commands
npm start
```

---

## Command reference

| Command | Who | What it does |
|---|---|---|
| `/ping` | Everyone | Latency check |
| `/help` | Everyone | Lists commands |
| `/userinfo [user]` | Everyone | Account/join info |
| `/serverinfo` | Everyone | Server stats |
| `/setup-autorole <role>` | Manage Roles | Sets the join auto-role |
| `/setup-welcome <channel>` | Manage Server | Sets the welcome message channel |
| `/setup-youtube <channel_id> <announce_channel> [ping_role]` | Manage Server | Configures YouTube alerts |
| `/setup-tiktok <username> <announce_channel> [ping_role] [rss_url]` | Manage Server | Configures TikTok alerts |
| `/settings` | Manage Server | Shows current configuration |
| `/announce <title> <message> [channel] [ping_role]` | Manage Server | Posts a formatted embed announcement |
| `/kick <user> [reason]` | Kick Members | Kicks a member |
| `/ban <user> [reason] [delete_days]` | Ban Members | Bans a member |
| `/timeout <user> <minutes> [reason]` | Moderate Members | Times out a member |
| `/clear <amount>` | Manage Messages | Bulk-deletes recent messages |

## Ideas for later (not built yet)

- Reaction-role / button self-assign menus
- Leveling / XP system with rank cards
- Twitch/Instagram alerts using the same pattern as YouTube/TikTok
- Ticket system for support servers
- Persisting settings to a real database (Postgres via Railway) instead of JSON files

---

Built as **Fast Bot** 🚀
