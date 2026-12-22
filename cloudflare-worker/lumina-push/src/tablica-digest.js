/**
 * tablica-digest.js — Etap 3: Serwerowa wysyłka zbiorczych powiadomień Tablicy CC
 * Respektuje: ciche godziny (21:00–07:00 Europe/Warsaw), pauzę w sobotę (Szabat),
 * filtry tematyczne użytkownika i grupowanie anti-spam (1 sygnał zbiorczy).
 * Zero SMS, zero PII w logach.
 */

const TIMEZONE = 'Europe/Warsaw';
const COOLDOWN_MS = 55 * 60 * 1000;
const MAX_SENDS_PER_RUN = 20;
const DEFAULT_FEED_URL = 'https://polskieradio.cc/data/tablica-feed.json';
const KV_STATE_KEY = 'tablica_digest_state_v1';

export function warsawClock(nowMs = Date.now()) {
  const date = new Date(nowMs);
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIMEZONE,
    weekday: 'short',
    hour: 'numeric',
    hourCycle: 'h23'
  }).formatToParts(date);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? '';
  return { hour, weekday, isSaturday: weekday === 'Sat' };
}

export function isQuietHour(hour) {
  return hour >= 21 || hour < 7;
}

export function isFollowerBlockedBySchedule(follower, clock) {
  if (!follower) return 'invalid';
  if (follower.skipSaturday !== false && clock.isSaturday) return 'sabbath';
  if (follower.quietHours !== false && isQuietHour(clock.hour)) return 'quiet_hours';
  return null;
}

export function mapPostTopic(post) {
  const cat = String(post?.cat || post?.category || '').toLowerCase();
  const title = String(post?.title || post?.media?.title || '').toLowerCase();
  if (cat === 'live' || post?.badgeVariant === 'live') return 'live';
  if (cat === 'ogloszenia' || title.includes('ogłosz')) return 'ogloszenia';
  if (cat === 'biblia' || cat === 'akademia' || title.includes('słowo') || title.includes('rozważan') || title.includes('wiadomość z nieba') || title.includes('kurs codzienny')) return 'slowo';
  return 'media';
}

export function matchesFollowerTopics(post, topics) {
  if (!Array.isArray(topics) || topics.length === 0 || topics.includes('wszystko')) return true;
  return topics.includes(mapPostTopic(post));
}

export function buildDigestMessage(items, follower) {
  const count = items.length;
  if (count === 0) return null;
  if (count === 1 || follower?.digestGrouping === false) {
    const first = items[0];
    const title = String(first?.media?.title || first?.title || 'Nowy wpis na Tablicy CC').slice(0, 90);
    const body = String(first?.body || first?.excerpt || 'Kliknij, aby zobaczyć nową treść na Tablicy Christian Culture.').replace(/<[^>]+>/g, '').trim().slice(0, 140);
    return {
      title: 'Tablica Christian Culture',
      body: title + (body && body !== title ? ' — ' + body : ''),
      type: 'new_post',
      tag: `cc-tablica-digest-${first?.id || 'latest'}`,
      url: first?.id ? `/Tablica#${encodeURIComponent(first.id)}` : '/Tablica',
      icon: 'https://polskieradio.cc/lumina-notif-icon-v2.png'
    };
  }
  const plural = (count % 10 >= 2 && count % 10 <= 4 && !(count % 100 >= 12 && count % 100 <= 14))
    ? 'nowe inspiracje'
    : 'nowych inspiracji';
  const latestTitle = String(items[0]?.media?.title || items[0]?.title || '').slice(0, 70);
  return {
    title: `${count} ${plural} na Tablicy CC`,
    body: latestTitle
      ? `Najnowszy wpis: ${latestTitle}. Kliknij, aby przeczytać wszystko spokojnie w jednym miejscu.`
      : 'Sprawdź nowe wpisy, transmisje i Słowo na dziś na Tablicy Christian Culture.',
    type: 'new_post',
    tag: 'cc-tablica-digest',
    url: '/Tablica',
    icon: 'https://polskieradio.cc/lumina-notif-icon-v2.png'
  };
}

export function parseFeedItemsSince(feedJson, sinceMs) {
  const raw = Array.isArray(feedJson?.items) ? feedJson.items : (Array.isArray(feedJson) ? feedJson : []);
  return raw
    .filter((p) => {
      if (!p || p.pinned) return false;
      const ts = Date.parse(p.publishedAt || p.date || '');
      return Number.isFinite(ts) && ts > sinceMs;
    })
    .sort((a, b) => Date.parse(b.publishedAt || b.date || 0) - Date.parse(a.publishedAt || a.date || 0));
}

export async function dispatchTablicaDigest(deps) {
  const nowMs = deps.nowMs ?? Date.now();
  const clock = warsawClock(nowMs);
  const stats = {
    hour: clock.hour,
    weekday: clock.weekday,
    newItems: 0,
    followers: 0,
    sent: 0,
    failed: 0,
    skippedQuiet: 0,
    skippedSabbath: 0,
    skippedCooldown: 0,
    skippedTopics: 0
  };

  const state = (await deps.loadState(KV_STATE_KEY)) || { lastSentAt: {}, lastWatermarkMs: nowMs - 2 * 3600 * 1000 };
  const feed = await deps.fetchFeed(deps.feedUrl || DEFAULT_FEED_URL);
  const freshItems = parseFeedItemsSince(feed, Number(state.lastWatermarkMs) || (nowMs - 2 * 3600 * 1000));
  stats.newItems = freshItems.length;
  if (!freshItems.length) return stats;

  const followers = await deps.listFollowers();
  stats.followers = followers.length;
  if (!followers.length) {
    state.lastWatermarkMs = nowMs;
    await deps.saveState(KV_STATE_KEY, state);
    return stats;
  }

  let budget = deps.maxSends ?? MAX_SENDS_PER_RUN;
  const lastSentMap = state.lastSentAt && typeof state.lastSentAt === 'object' ? { ...state.lastSentAt } : {};
  let anyDeferred = false;

  for (const f of followers) {
    if (!f || f.following !== true || typeof f.fcmToken !== 'string' || !f.fcmToken.trim()) continue;
    const reason = isFollowerBlockedBySchedule(f, clock);
    if (reason === 'quiet_hours') { stats.skippedQuiet++; anyDeferred = true; continue; }
    if (reason === 'sabbath') { stats.skippedSabbath++; anyDeferred = true; continue; }
    const key = String(f.uid || '').slice(0, 64);
    const prevSent = Number(lastSentMap[key]) || 0;
    if (key && nowMs - prevSent < COOLDOWN_MS) { stats.skippedCooldown++; anyDeferred = true; continue; }

    const matched = freshItems.filter((item) => matchesFollowerTopics(item, f.topics));
    if (!matched.length) { stats.skippedTopics++; continue; }
    if (budget <= 0) { anyDeferred = true; break; }

    budget--;
    const msg = buildDigestMessage(matched, f);
    if (!msg) continue;
    try {
      const res = await deps.sendFcm(f.fcmToken, msg);
      if (res === true || res?.accepted === true) {
        stats.sent++;
        if (key) lastSentMap[key] = nowMs;
      } else {
        stats.failed++;
      }
    } catch {
      stats.failed++;
    }
  }

  state.lastSentAt = lastSentMap;
  if (!anyDeferred) {
    state.lastWatermarkMs = nowMs;
  }
  await deps.saveState(KV_STATE_KEY, state);
  return stats;
}
