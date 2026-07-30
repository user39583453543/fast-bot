// Watches a YouTube channel's public RSS feed (no API key needed) and
// posts an embed to Discord as soon as a new video shows up.
const Parser = require('rss-parser');
const { EmbedBuilder } = require('discord.js');
const { resolveSetting, getLastSeen, setLastSeen } = require('../storage');

const parser = new Parser();

module.exports = async function checkYoutube(client) {
  for (const [guildId] of client.guilds.cache) {
    const channelId = resolveSetting(guildId, 'youtubeChannelId', 'YOUTUBE_CHANNEL_ID');
    const announceChannelId = resolveSetting(guildId, 'youtubeAnnounceChannelId', 'YOUTUBE_ANNOUNCE_CHANNEL_ID');
    const pingRoleId = resolveSetting(guildId, 'youtubePingRoleId', 'YOUTUBE_PING_ROLE_ID');

    if (!channelId || !announceChannelId) continue;

    try {
      const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
      const feed = await parser.parseURL(feedUrl);
      const latest = feed.items?.[0];
      if (!latest) continue;

      const seenKey = `youtube:${guildId}:${channelId}`;
      const lastSeenId = getLastSeen(seenKey);

      if (lastSeenId === latest.id) continue; // nothing new

      // First run for this channel: just record the current latest video,
      // don't blast out an announcement for old content.
      if (lastSeenId === null) {
        setLastSeen(seenKey, latest.id);
        continue;
      }

      setLastSeen(seenKey, latest.id);

      const guild = client.guilds.cache.get(guildId);
      const channel = guild?.channels.cache.get(announceChannelId);
      if (!channel?.isTextBased()) continue;

      const videoId = latest.id?.split(':').pop();
      const thumbnail = videoId ? `https://i3.ytimg.com/vi/${videoId}/hqdefault.jpg` : undefined;

      const embed = new EmbedBuilder()
        .setColor(0xff0000)
        .setAuthor({ name: feed.title || 'YouTube' })
        .setTitle(latest.title)
        .setURL(latest.link)
        .setDescription('New video just went live!')
        .setImage(thumbnail)
        .setTimestamp(new Date(latest.pubDate));

      const content = pingRoleId ? `<@&${pingRoleId}> new upload! ${latest.link}` : `New upload! ${latest.link}`;

      await channel.send({ content, embeds: [embed] });
      console.log(`Posted new YouTube video for guild ${guildId}: ${latest.title}`);
    } catch (err) {
      console.error(`YouTube check failed for guild ${guildId}:`, err.message);
    }
  }
};
