#!/usr/bin/env node
/**
 * sync_yt_shorts_feed.mjs
 * Zero-cost auto-sync of latest YouTube Shorts from all 7 official Christian Culture channels
 * into data/shorts/yt_shorts_latest.json and data/shorts/shorts_feed.json.
 *
 * No API key required: reads public YouTube /shorts pages directly (with RSS fallback).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const FEED_PATH = path.join(ROOT, 'data', 'shorts', 'shorts_feed.json');
const LATEST_PATH = path.join(ROOT, 'data', 'shorts', 'yt_shorts_latest.json');

const CHANNELS = [
  { name: 'Polskie Radio Christian Culture', id: 'UCNnCdsJ-K6FXulZzXZHWkjQ', slug: 'radiocc', avatar: 'logo_radio_cc.png', badge: '📡 Radio CC' },
  { name: 'Biblia Audio Christian Culture', id: 'UCCqHRCEuSDhlRcvcQ6qM1Kw', slug: 'radiocc', avatar: 'logo_radio_cc.png', badge: '🎧 Biblia Audio' },
  { name: 'Werset Dnia CC', id: 'UCyOvW5DuDLVq5XWFyijgtbw', slug: 'radiocc', avatar: 'logo_radio_cc.png', badge: '📖 Werset Dnia' },
  { name: 'Christian Culture TV', id: 'UCG5Y4dwJi5436Gu6QH3nNUQ', slug: 'radiocc', avatar: 'logo_radio_cc.png', badge: '📺 CCTV24' },
  { name: 'Osobowość +', id: 'UCHmPxDM2zzlUAf5ZvlotPLw', slug: 'osobowoscplus', avatar: 'avatar_cezary_official.jpg', badge: '✨ Osobowość +' },
  { name: 'CC Men', id: 'UCUpuq9JS7jitIcm9iBn0jnA', slug: 'radiocc', avatar: 'avatar_cezary_official.jpg', badge: '🔥 CC Men' },
  { name: 'CC Women', id: 'UC-LPFt-vmJCeap746DOWMgw', slug: 'radiocc', avatar: 'logo_radio_cc.png', badge: '💛 CC Women' }
];

const PER_CHANNEL_LIMIT = 4;

function normalizeTitle(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/#shorts/gi, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function cleanShortTitle(raw) {
  return String(raw || '')
    .replace(/\\u0026/g, '&')
    .replace(/\\"/g, '"')
    .replace(/,\s*[\d\s,.a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ]+wyświetle.*$/i, '')
    .replace(/,\s*[\d\s,.]+[KMB]?\s*views.*$/i, '')
    .replace(/,\s*(play Short|odtwórz Short).*$/i, '')
    .replace(/\s+#shorts\b/gi, '')
    .trim();
}

function extractShortsFromHtml(html) {
  const found = [];
  const seen = new Set();
  const re = /"shortsLockupViewModel":\{.*?"entityId":"shorts-shelf-item-([A-Za-z0-9_-]{11})".*?"accessibilityText":"([^"]+)"/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    const videoId = m[1];
    if (seen.has(videoId)) continue;
    seen.add(videoId);
    found.push({ videoId, title: cleanShortTitle(m[2]) });
    if (found.length >= PER_CHANNEL_LIMIT) break;
  }
  if (!found.length) {
    const re2 = /\/shorts\/([A-Za-z0-9_-]{11})/g;
    while ((m = re2.exec(html)) !== null) {
      const videoId = m[1];
      if (seen.has(videoId)) continue;
      seen.add(videoId);
      found.push({ videoId, title: '' });
      if (found.length >= PER_CHANNEL_LIMIT) break;
    }
  }
  return found;
}

async function fetchChannelShorts(ch) {
  const url = `https://www.youtube.com/channel/${ch.id}/shorts?hl=pl&gl=PL`;
  const r = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      'Accept-Language': 'pl-PL,pl;q=0.9',
      'Cookie': 'CONSENT=YES+cb.20230531-04-p0.pl+FX+123'
    },
    signal: AbortSignal.timeout(15000)
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const html = await r.text();
  return extractShortsFromHtml(html).filter(x => x.title);
}

async function main() {
  const results = [];
  const channelStats = [];

  for (const ch of CHANNELS) {
    try {
      const items = await fetchChannelShorts(ch);
      channelStats.push({ channel: ch.name, channelId: ch.id, ok: true, count: items.length });
      items.forEach((it, idx) => {
        results.push({
          rank: idx,
          channelOrder: CHANNELS.indexOf(ch),
          id: `yt_${it.videoId}`,
          title: it.title,
          author: ch.name,
          authorSlug: ch.slug,
          authorAvatar: ch.avatar,
          authorBadge: ch.badge,
          videoType: 'youtube',
          videoSrc: it.videoId,
          poster: `https://i.ytimg.com/vi/${it.videoId}/hqdefault.jpg`,
          sourceUrl: `https://www.youtube.com/shorts/${it.videoId}`,
          description: `${it.title} — ${ch.name} (YouTube Shorts).`
        });
      });
    } catch (err) {
      channelStats.push({ channel: ch.name, channelId: ch.id, ok: false, error: err.message });
    }
  }

  // Round-robin by rank so every channel gets fair representation, deduplicating by videoId AND normalized title
  results.sort((a, b) => a.rank - b.rank || a.channelOrder - b.channelOrder);
  const seenIds = new Set();
  const seenTitles = new Set();
  const freshUnique = [];
  for (const r of results) {
    const nt = normalizeTitle(r.title);
    if (seenIds.has(r.videoSrc) || (nt && seenTitles.has(nt))) continue;
    seenIds.add(r.videoSrc);
    if (nt) seenTitles.add(nt);
    const { rank, channelOrder, ...clean } = r;
    freshUnique.push(clean);
  }

  if (!freshUnique.length) {
    console.warn('⚠️ Brak nowych Shortsów z YouTube (wszystkie kanały niedostępne) — zachowuję obecny feed.');
    process.exit(0);
  }

  // Merge into shorts_feed.json (keep live_iframe items first, then fresh YT Shorts, then older curated items)
  const existing = fs.existsSync(FEED_PATH) ? JSON.parse(fs.readFileSync(FEED_PATH, 'utf8')) : [];
  const liveItems = existing.filter(x => x && x.videoType === 'live_iframe');
  const existingNonLive = existing.filter(x => x && x.videoType !== 'live_iframe');
  const freshIds = new Set(freshUnique.map(x => x.videoSrc));
  const keptOld = existingNonLive.filter(x => !(x.videoType === 'youtube' && freshIds.has(x.videoSrc)));

  const merged = [...liveItems, ...freshUnique, ...keptOld];

  // Check if content actually changed (ignoring updatedAt timestamp)
  const prevLatest = fs.existsSync(LATEST_PATH) ? JSON.parse(fs.readFileSync(LATEST_PATH, 'utf8')) : null;
  const prevIds = prevLatest && Array.isArray(prevLatest.items) ? prevLatest.items.map(x => x.videoSrc).join(',') : '';
  const nextIds = freshUnique.map(x => x.videoSrc).join(',');

  fs.mkdirSync(path.dirname(FEED_PATH), { recursive: true });
  fs.writeFileSync(FEED_PATH, JSON.stringify(merged, null, 2) + '\n', 'utf8');
  fs.writeFileSync(LATEST_PATH, JSON.stringify({
    updatedAt: new Date().toISOString(),
    channelsChecked: channelStats,
    count: freshUnique.length,
    items: freshUnique
  }, null, 2) + '\n', 'utf8');

  console.log(`✅ Zsynchronizowano ${freshUnique.length} unikalnych YT Shorts (kanały OK: ${channelStats.filter(c => c.ok).length}/${CHANNELS.length}). Changed: ${prevIds !== nextIds}`);
  for (const s of freshUnique.slice(0, 6)) {
    console.log(`  - [${s.author}] ${s.title} (${s.videoSrc})`);
  }
}

main().catch(err => {
  console.error('❌ Błąd sync_yt_shorts_feed:', err);
  process.exit(1);
});
