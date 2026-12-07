import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CAMPAIGN_START,
  CAMPAIGN_END,
  EXCLUDED_WA_JIDS,
  NAZIR_GROUP_JID,
  SYLWESTER_WAVES,
  isCampaignActiveDate,
  isQuietHoursWarsaw,
  selectWaveForDate,
  weightedXLength,
  buildXPost,
  buildWaMessage,
  selectNextWaGroups,
  ORGANIZER_URL,
  ORGANIZER_COVER_KOBIETA_REL_PATH,
  ORGANIZER_COVER_MEZCZYZNA_REL_PATH,
  pickOrganizerCoverRelPath,
  buildOrganizerXPost,
  buildOrganizerWaMessage,
  selectNextGift,
  selectNextWaGroupsForGift
} from './best_of_cc_sylwester_campaign.mjs';

test('okno kampanii obejmuje dokładnie 2026-11-24 .. 2027-01-15 i zatrzymuje się od 2027-01-16', () => {
  assert.equal(CAMPAIGN_START, '2026-11-24');
  assert.equal(CAMPAIGN_END, '2027-01-15');
  assert.equal(isCampaignActiveDate('2026-11-23'), false);
  assert.equal(isCampaignActiveDate('2026-11-24'), true);
  assert.equal(isCampaignActiveDate('2026-12-31'), true);
  assert.equal(isCampaignActiveDate('2027-01-15'), true);
  assert.equal(isCampaignActiveDate('2027-01-16'), false);
  assert.equal(selectWaveForDate('2026-11-24')?.id, 'wave-1-premiera');
  assert.equal(selectWaveForDate('2026-12-31')?.id, 'wave-6-sylwester-final');
  assert.equal(selectWaveForDate('2027-01-01')?.id, 'wave-7-nowy-rok-organizer');
  assert.equal(selectWaveForDate('2027-01-15')?.id, 'wave-8-styczen-prezenty-final');
  assert.equal(selectWaveForDate('2027-01-16'), null);
});

test('cisza nocna w strefie Europe/Warsaw blokuje 22:00 i 06:00 oraz przepuszcza 11:15 i 17:15', () => {
  assert.equal(isQuietHoursWarsaw(new Date('2026-12-01T22:00:00+01:00')), true);
  assert.equal(isQuietHoursWarsaw(new Date('2026-12-01T06:00:00+01:00')), true);
  assert.equal(isQuietHoursWarsaw(new Date('2026-12-01T11:15:00+01:00')), false);
  assert.equal(isQuietHoursWarsaw(new Date('2026-12-01T17:15:00+01:00')), false);
});

test('wszystkie 6 fal mieszczą się w limicie ważonym X (<= 280 znaków) i przechodzą kontrolę treści', () => {
  const forbiddenRe = new RegExp('kato' + 'lick|msza|różaniec|czyściec|mission\\s+control|face' + 'book\\.com|fb\\.com', 'i');
  const dayCycleRe = /\bDzie[nń]\s+\d+\b/i;

  for (const wave of SYLWESTER_WAVES) {
    assert.equal(forbiddenRe.test(wave.title + ' ' + wave.summary + ' ' + wave.waLead), false);
    const waText = buildWaMessage(wave, {
      youtubeUrl: 'https://youtu.be/vuLnz8S8ABU',
      spotifyUrl: 'https://distrokid.com/hyperfollow/christianculture/the-best-of-christian-culture'
    });
    assert.equal(waText.includes('Płyta na Spotify (Pre-Save / odsłuch)'), true);
    assert.equal(forbiddenRe.test(waText), false);
    assert.equal(dayCycleRe.test(waText), false, `Treść WhatsApp fali ${wave.id} nie może zawierać frazy „Dzień N”`);

    for (let v = 0; v < wave.xVariants.length; v++) {
      const tweet = buildXPost(wave, {
        variantIndex: v,
        youtubeUrl: 'https://youtu.be/vuLnz8S8ABU',
        spotifyUrl: 'https://distrokid.com/hyperfollow/christianculture/the-best-of-christian-culture'
      });
      assert.equal(forbiddenRe.test(tweet), false);
      assert.ok(weightedXLength(tweet) <= 280, `Fala ${wave.id} wariant ${v} przekracza 280 znaków: ${weightedXLength(tweet)}`);
    }
  }
});

test('rotacja FIFO WhatsApp wybiera maks. 2 grupy, respektuje 14-dniową karencję i wyklucza grupy administracyjne', () => {
  const nowMs = Date.parse('2026-11-24T16:00:00Z');
  const sampleGroups = [
    { groupId: '120363432900533490@g.us', name: 'Asystentka CC', lastGroupTouchMs: 0 },
    { groupId: NAZIR_GROUP_JID, name: 'Grupa Nazira', lastGroupTouchMs: 0 },
    { groupId: 'group-recent@g.us', name: 'Grupa Niedawna', lastGroupTouchMs: 100 },
    { groupId: 'group-oldest-1@g.us', name: 'Grupa A', lastGroupTouchMs: 10, lastGroupTouchDate: '2026-11-24' },
    { groupId: 'group-oldest-2@g.us', name: 'Grupa B', lastGroupTouchMs: 20, lastGroupTouchDate: '2026-11-23' },
    { groupId: 'group-oldest-3@g.us', name: 'Grupa C', lastGroupTouchMs: 30, lastGroupTouchDate: '2026-11-22' }
  ];
  const state = {
    waSentGroups: {
      'group-recent@g.us': { lastSentIso: '2026-11-20T10:00:00Z' }
    }
  };

  assert.equal(EXCLUDED_WA_JIDS.has('120363432900533490@g.us'), true);
  assert.equal(EXCLUDED_WA_JIDS.has(NAZIR_GROUP_JID), true);

  const picked = selectNextWaGroups(sampleGroups, state, { maxCount: 5, nowMs, minDays: 14, todayYmd: '2026-11-24' });
  assert.equal(picked.length, 2);
  assert.deepEqual(picked.map((g) => g.groupId), ['group-oldest-2@g.us', 'group-oldest-3@g.us']);
});

test('publiczna okładka kampanii istnieje w images/promo/the-best-of-christian-culture-2026.jpg', () => {
  const img = path.resolve(import.meta.dirname, '..', 'images/promo/the-best-of-christian-culture-2026.jpg');
  assert.equal(fs.existsSync(img), true);
  assert.ok(fs.statSync(img).size > 50000);
});

const forbiddenOrgRe = new RegExp('kato' + 'lick|msza|różaniec|czyściec|mission\\s+control|face' + 'book\\.com|fb\\.com', 'i');

test('plakaty Organizera 2027 (Kobieca + Męska) i baner prezentowy istnieją w images/promo', () => {
  for (const rel of [ORGANIZER_COVER_KOBIETA_REL_PATH, ORGANIZER_COVER_MEZCZYZNA_REL_PATH, 'images/promo/prezent-organizer-2027-baner.jpg']) {
    const img = path.resolve(import.meta.dirname, '..', rel);
    assert.equal(fs.existsSync(img), true, rel);
    assert.ok(fs.statSync(img).size > 50000, rel);
  }
});

test('posty X Organizera mieszczą się w 280 znakach i zawierają link oraz hashtagi', () => {
  for (let v = 0; v < 3; v++) {
    const post = buildOrganizerXPost(v);
    assert.ok(weightedXLength(post) <= 280, `wariant ${v}: ${weightedXLength(post)}`);
    assert.ok(post.includes(ORGANIZER_URL));
    assert.ok(post.includes('#BliżejBoga #ChristianCulture #Jezus #Biblia'));
    assert.equal(forbiddenOrgRe.test(post), false);
  }
});

test('wiadomość WhatsApp Organizera zawiera tekst Dowódcy, bez frazy Dzień N i słów zakazanych', () => {
  const wa = buildOrganizerWaMessage();
  assert.ok(wa.includes('BLIŻEJ BOGA — każdego dnia!'));
  assert.ok(wa.includes('https://polskieradio.cc/organizer/'));
  assert.ok(wa.includes('Zaplanuj swój dzień. Zadbaj o swoje życie duchowe. Bądź bliżej Boga.'));
  assert.ok(wa.includes('Podaj dalej!'));
  assert.equal(/\bDzie[nń]\s+\d+\b/i.test(wa), false);
  assert.equal(forbiddenOrgRe.test(wa), false);
});

test('wybór plakatu: Kobieca dla grup kobiecych, Męska dla męskich, naprzemiennie dla pozostałych', () => {
  assert.equal(pickOrganizerCoverRelPath({ groupName: 'Kobieta w Bożym Stylu' }), ORGANIZER_COVER_KOBIETA_REL_PATH);
  assert.equal(pickOrganizerCoverRelPath({ groupName: 'Mężczyzna w Bożym Stylu' }), ORGANIZER_COVER_MEZCZYZNA_REL_PATH);
  assert.equal(pickOrganizerCoverRelPath({ variantIndex: 0 }), ORGANIZER_COVER_KOBIETA_REL_PATH);
  assert.equal(pickOrganizerCoverRelPath({ variantIndex: 1 }), ORGANIZER_COVER_MEZCZYZNA_REL_PATH);
});

test('rotacja prezentów: naprzemiennie, maks. 2 grupy, 14 dni karencji i 5 dni odstępu między prezentami', () => {
  assert.equal(selectNextGift({}), 'organizer');
  assert.equal(selectNextGift({ lastGift: 'organizer' }), 'album');
  assert.equal(selectNextGift({ lastGift: 'album' }), 'organizer');
  assert.equal(selectNextGift({ lastGift: 'album' }, { forcedGift: 'album' }), 'album');

  const nowMs = Date.parse('2026-12-10T10:00:00Z');
  const daysAgo = (d) => new Date(nowMs - d * 86400000).toISOString();
  const groups = ['a', 'b', 'c', 'd', 'e'].map((id, i) => ({ groupId: `${id}@g.us`, name: id, lastGroupTouchMs: i }));
  groups.push({ groupId: NAZIR_GROUP_JID, name: 'Nazir', lastGroupTouchMs: 0 });
  const state = {
    waSentGroups: { 'a@g.us': { lastSentIso: daysAgo(2) }, 'b@g.us': { lastSentIso: daysAgo(10) } },
    organizerWaSentGroups: { 'c@g.us': { lastSentIso: daysAgo(3) } }
  };
  const picked = selectNextWaGroupsForGift(groups, state, 'organizer', { maxCount: 5, nowMs });
  assert.equal(picked.length, 2);
  assert.deepEqual(picked.map((g) => g.groupId), ['d@g.us', 'e@g.us']);
  const albumPicked = selectNextWaGroupsForGift(groups, state, 'album', { maxCount: 5, nowMs });
  assert.equal(albumPicked.some((g) => ['a@g.us', 'b@g.us', 'c@g.us', NAZIR_GROUP_JID].includes(g.groupId)), false);
});
