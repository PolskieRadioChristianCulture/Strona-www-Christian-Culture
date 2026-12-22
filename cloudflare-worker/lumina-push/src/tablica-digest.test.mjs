import test from 'node:test';
import assert from 'node:assert/strict';
import {
  warsawClock,
  isQuietHour,
  isFollowerBlockedBySchedule,
  matchesFollowerTopics,
  buildDigestMessage,
  dispatchTablicaDigest
} from './tablica-digest.js';

test('quiet hours cover 21:00–06:59 Europe/Warsaw', () => {
  assert.equal(isQuietHour(21), true);
  assert.equal(isQuietHour(23), true);
  assert.equal(isQuietHour(0), true);
  assert.equal(isQuietHour(6), true);
  assert.equal(isQuietHour(7), false);
  assert.equal(isQuietHour(12), false);
  assert.equal(isQuietHour(20), false);
});

test('Saturday Sabbath pause blocks followers with skipSaturday !== false', () => {
  // 2026-12-26 is Saturday 10:00 UTC (11:00 CET)
  const satMs = Date.parse('2026-12-26T10:00:00Z');
  const clock = warsawClock(satMs);
  assert.equal(clock.isSaturday, true);
  assert.equal(isFollowerBlockedBySchedule({ skipSaturday: true, quietHours: true }, clock), 'sabbath');
  assert.equal(isFollowerBlockedBySchedule({ skipSaturday: false, quietHours: true }, clock), null);
});

test('quiet hours pause blocks at 22:00 CET unless disabled', () => {
  // 2026-12-22 21:00 UTC = 22:00 CET
  const nightMs = Date.parse('2026-12-22T21:00:00Z');
  const clock = warsawClock(nightMs);
  assert.equal(clock.hour, 22);
  assert.equal(isFollowerBlockedBySchedule({ quietHours: true, skipSaturday: true }, clock), 'quiet_hours');
  assert.equal(isFollowerBlockedBySchedule({ quietHours: false, skipSaturday: true }, clock), null);
});

test('matchesFollowerTopics honors wszystko and specific categories', () => {
  const slowoPost = { cat: 'biblia', title: 'Słowo na dziś' };
  const mediaPost = { cat: 'muzyka', title: 'Nowy film YT' };
  assert.equal(matchesFollowerTopics(slowoPost, ['wszystko']), true);
  assert.equal(matchesFollowerTopics(slowoPost, ['slowo']), true);
  assert.equal(matchesFollowerTopics(mediaPost, ['slowo']), false);
  assert.equal(matchesFollowerTopics(mediaPost, ['media']), true);
});

test('buildDigestMessage batches multiple posts into 1 anti-spam notification', () => {
  const items = [
    { id: 'p1', media: { title: 'Wpis pierwszy' } },
    { id: 'p2', media: { title: 'Wpis drugi' } },
    { id: 'p3', media: { title: 'Wpis trzeci' } }
  ];
  const msg = buildDigestMessage(items, { digestGrouping: true });
  assert.equal(msg.title, '3 nowe inspiracje na Tablicy CC');
  assert.match(msg.body, /Wpis pierwszy/);
});

test('dispatchTablicaDigest sends batched digest during daytime and skips Sabbath/quiet', async () => {
  const dayMs = Date.parse('2026-12-22T09:00:00Z'); // Tuesday 10:00 CET
  const sent = [];
  let saved = null;
  const stats = await dispatchTablicaDigest({
    nowMs: dayMs,
    loadState: async () => ({ lastSentAt: {}, lastWatermarkMs: dayMs - 3600 * 1000 }),
    saveState: async (_k, v) => { saved = v; },
    fetchFeed: async () => ({
      items: [
        { id: 'a', publishedAt: new Date(dayMs - 10 * 60000).toISOString(), cat: 'biblia', title: 'Lekcja 83' },
        { id: 'b', publishedAt: new Date(dayMs - 5 * 60000).toISOString(), cat: 'media', title: 'Nowy film' }
      ]
    }),
    listFollowers: async () => [
      { uid: 'u1', following: true, fcmToken: 'tok1', topics: ['wszystko'], quietHours: true, skipSaturday: true, digestGrouping: true },
      { uid: 'u2', following: true, fcmToken: 'tok2', topics: ['live'], quietHours: true, skipSaturday: true, digestGrouping: true },
      { uid: 'u3', following: false, fcmToken: 'tok3', topics: ['wszystko'] }
    ],
    sendFcm: async (tok, msg) => { sent.push({ tok, msg }); return { accepted: true }; }
  });
  assert.equal(stats.sent, 1);
  assert.equal(stats.skippedTopics, 1);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].tok, 'tok1');
  assert.equal(sent[0].msg.title, '2 nowe inspiracje na Tablicy CC');
  assert.equal(saved.lastWatermarkMs, dayMs);
});
