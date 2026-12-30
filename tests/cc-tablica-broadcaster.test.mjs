import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  TABLICA_VOICES,
  selectTablicaVoice,
  normalizeCategory,
  isSdsItem,
  isFutureDatedItem,
  resolveTablicaImageUrl,
  formatTablicaPost,
  publishEcosystemItemToTablica,
  saveTablicaState,
  appendItemToTablicaFeed,
  loadTablicaFeed,
  mapBroadcasterCategoryToTablicaFilter
} from '../scripts/publish-ecosystem-to-tablica.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_CC = path.resolve(__dirname, '..');

test('Tablica LUMINA: rotacja bez powtórzeń przez 3 oficjalne głosy (radiocc, cezaryrgowski, wiolettarogowska)', () => {
  assert.deepEqual(
    TABLICA_VOICES.map((v) => v.slug),
    ['radiocc', 'cezaryrgowski', 'wiolettarogowska']
  );

  const state = {
    lastVoiceSlug: null,
    voiceCounts: { radiocc: 0, cezaryrgowski: 0, wiolettarogowska: 0 }
  };

  const sequence = [];
  for (let i = 0; i < 6; i += 1) {
    const voice = selectTablicaVoice({ title: `Pozycja ${i}`, category: 'news' }, state);
    assert.notEqual(voice.slug, state.lastVoiceSlug, 'Ten sam głos nie powinien publikować dwóch wpisów pod rząd');
    sequence.push(voice.slug);
    state.lastVoiceSlug = voice.slug;
    state.voiceCounts[voice.slug] += 1;
  }

  assert.deepEqual(sequence, [
    'radiocc',
    'cezaryrgowski',
    'wiolettarogowska',
    'radiocc',
    'cezaryrgowski',
    'wiolettarogowska'
  ]);
  assert.deepEqual(state.voiceCounts, { radiocc: 2, cezaryrgowski: 2, wiolettarogowska: 2 });
});

test('Tablica LUMINA: wpisy całodniowe nigdy nie przejmują slotu CKD (isDevotion=false, category!=ckd)', () => {
  assert.equal(normalizeCategory('ckd'), 'module');
  assert.equal(normalizeCategory('Radio & Live'), 'music');
  assert.equal(normalizeCategory('Werset Dnia'), 'verse');
  const musicPost = formatTablicaPost(
    {
      title: 'Podcasty CC',
      url: 'https://polskieradio.cc/podcasty',
      category: 'Radio & Live',
      type: 'music'
    },
    TABLICA_VOICES[1],
    null
  );
  assert.equal(musicPost.category, 'music');
  const post = formatTablicaPost(
    {
      title: 'Testowy materiał z ekosystemu',
      url: 'https://polskieradio.cc/news',
      category: 'ckd',
      summary: 'Budujący artykuł biblijny.'
    },
    TABLICA_VOICES[1],
    'https://polskieradio.cc/avatar_cezary_official.jpg'
  );

  assert.equal(post.isDevotion, false);
  assert.equal(post._isCkdDaily, false);
  assert.notEqual(post.category, 'ckd');
  assert.equal(post.authorSlug, 'cezaryrgowski');
  assert.equal(post.sourceUrl, 'https://polskieradio.cc/news');
  assert.ok(post.text.includes('https://polskieradio.cc/news'));
});

test('Tablica LUMINA: zachowanie atrybucji Studia Dobrego Słowa (Mariusz Adamczyk)', () => {
  const sdsItem = {
    title: 'Apokalipsa: Czas Końca - Wykład SDS',
    url: 'https://polskieradio.cc/kursy/apokalipsa/',
    category: 'course',
    subtitle: 'Studio Dobrego Słowa'
  };
  assert.equal(isSdsItem(sdsItem), true);

  const post = formatTablicaPost(sdsItem, TABLICA_VOICES[2], null);
  assert.ok(post.text.includes('Mariusz Adamczyk'));
  assert.ok(post.text.includes('Studio Dobrego Słowa'));

  assert.equal(
    isSdsItem({
      title: 'Kino Chrześcijańskie VOD — Dobre Kino 24/7',
      url: 'https://polskieradio.cc/vod',
      category: 'Kino VOD',
      type: 'vod'
    }),
    false
  );
  assert.equal(
    isSdsItem({
      title: 'Apokalipsa — Jonatan Dunkel | Rozdział 11',
      url: 'https://polskieradio.cc/bank-tresci',
      category: 'wykład',
      type: 'news'
    }),
    false
  );
  assert.equal(
    isSdsItem({
      title: 'Cyfrowy pieniądz, prawo niedzielne i Apokalipsa 13',
      url: 'https://polskieradio.cc/news/cbdc-prawo-niedzielne-apokalipsa-13',
      category: 'news',
      type: 'news'
    }),
    false
  );
});

test('Tablica LUMINA: rozwiązywanie obrazów webowych i blokowanie plików wewnętrznych', () => {
  const validAvatar = path.join(ROOT_CC, 'avatar_wioletta_official.jpg');
  const resolvedValid = resolveTablicaImageUrl({}, validAvatar, ROOT_CC);
  assert.equal(resolvedValid, 'https://polskieradio.cc/avatar_wioletta_official.jpg');

  const internalScript = path.join(ROOT_CC, 'scripts', 'ccn_auto_broadcaster.mjs');
  const resolvedInternal = resolveTablicaImageUrl({}, internalScript, ROOT_CC);
  assert.equal(resolvedInternal, null);
});

test('Tablica LUMINA: blokada przyszłych dat (Date-Lock) oraz bezpieczny tryb dry-run i deduplikacja', async () => {
  const tempStatePath = path.join(os.tmpdir(), `cc_tablica_state_test_${Date.now()}.json`);
  try {
    const futureCheck = isFutureDatedItem({ date: '2099-12-31' });
    assert.equal(futureCheck.future, true);

    const blocked = await publishEcosystemItemToTablica(
      {
        title: 'Lekcja z przyszłości',
        url: 'https://polskieradio.cc/akademia/kurscodzienny/dzien-99',
        date: '2099-12-31'
      },
      { dryRun: true, statePath: tempStatePath }
    );
    assert.equal(blocked.ok, false);
    assert.equal(blocked.reason, 'future_date_locked');

    const dry = await publishEcosystemItemToTablica(
      {
        title: 'Dzisiejszy artykuł testowy',
        url: 'https://polskieradio.cc/news',
        category: 'news'
      },
      {
        dryRun: true,
        imagePath: path.join(ROOT_CC, 'avatar_christian_culture_hq_2026.jpg'),
        statePath: tempStatePath
      }
    );
    assert.equal(dry.ok, true);
    assert.equal(dry.dryRun, true);
    assert.equal(dry.voice, 'radiocc');
    assert.equal(dry.imageUrl, 'https://polskieradio.cc/avatar_christian_culture_hq_2026.jpg');
    assert.equal(fs.existsSync(tempStatePath), false, 'dryRun nie może zapisywać stanu na dysku');

    saveTablicaState(
      {
        lastVoiceSlug: 'radiocc',
        voiceCounts: { radiocc: 1, cezaryrgowski: 0, wiolettarogowska: 0 },
        recentUrls: { 'https://polskieradio.cc/news': new Date().toISOString() },
        lastPublishedAt: new Date().toISOString(),
        totalPublished: 1
      },
      tempStatePath
    );

    const dup = await publishEcosystemItemToTablica(
      {
        title: 'Duplikat w oknie czasowym',
        url: 'https://polskieradio.cc/news/'
      },
      { dryRun: true, statePath: tempStatePath }
    );
    assert.equal(dup.ok, false);
    assert.equal(dup.reason, 'duplicate_local_window');
  } finally {
    if (fs.existsSync(tempStatePath)) {
      fs.unlinkSync(tempStatePath);
    }
  }
});

test('Tablica /Tablica: dynamiczny feed data/tablica-feed.json, zachowanie 11 wpisów i brak base64 w Tablica.html', async () => {
  const html = fs.readFileSync(path.join(ROOT_CC, 'Tablica.html'), 'utf8');
  assert.equal(/data:image\/[a-zA-Z0-9+.-]+;base64,/.test(html), false, 'Tablica.html nie może zawierać grafik base64');
  assert.ok(html.includes('/data/tablica-feed.json'), 'Tablica.html musi ładować /data/tablica-feed.json');
  assert.ok(Buffer.byteLength(html, 'utf8') < 160 * 1024, 'Tablica.html musi być lekki (<160 KB)');
  assert.equal(/geniuszek/i.test(html), false, 'Tablica.html nie może zawierać etykiety Geniuszek');
  assert.ok(html.includes('/components/cc-global-chat-button.js'), 'Tablica.html musi ładować przycisk LUMI Mess');
  assert.ok(html.includes('/api/lumina/feed'), 'Tablica.html musi łączyć feed z wtyczką Luminy');

  const liveFeed = loadTablicaFeed(path.join(ROOT_CC, 'data', 'tablica-feed.json'));
  // Dynamic posts may be added alongside the original eleven.
  const preserved = liveFeed.items.filter(item => item.preserved === true);
  assert.deepEqual(preserved.map(item => item.id).sort(), [
    'post-akademia','post-biblia','post-fundacja','post-kartki','post-nioseto',
    'post-podziekowania','post-radio','post-rozrywka','post-swiadectwo','post-wigilia','post-zdrowie'
  ]);
  assert.equal(new Set(liveFeed.items.map(item => item.id)).size, liveFeed.items.length);
  const pinnedPodziekowania = liveFeed.items.find(item => item.id === 'post-podziekowania');
  assert.ok(pinnedPodziekowania, 'post-podziekowania musi znajdować się w tablica-feed.json');
  assert.equal(pinnedPodziekowania.pinned, true);

  for (const item of liveFeed.items) {

    if (item.media && typeof item.media.img === 'string' && item.media.img.startsWith('/images/tablica/')) {
      const assetPath = path.join(ROOT_CC, item.media.img.replace(/^\//, ''));
      assert.equal(fs.existsSync(assetPath), true, `Brak pliku grafiki: ${item.media.img}`);
    }
  }

  assert.equal(mapBroadcasterCategoryToTablicaFilter('verse', {}), 'biblia');
  assert.equal(mapBroadcasterCategoryToTablicaFilter('vod', {}), 'live');
  assert.equal(mapBroadcasterCategoryToTablicaFilter('news', {}), 'akademia');
  assert.equal(mapBroadcasterCategoryToTablicaFilter('profile', {}), 'swiadectwa');

  const tempFeedPath = path.join(os.tmpdir(), `cc_tablica_feed_test_${Date.now()}.json`);
  const tempStatePath = path.join(os.tmpdir(), `cc_tablica_state_feed_${Date.now()}.json`);
  try {
    fs.copyFileSync(path.join(ROOT_CC, 'data', 'tablica-feed.json'), tempFeedPath);

    const dryFeed = appendItemToTablicaFeed(
      {
        title: 'Testowy news dry-run',
        url: 'https://polskieradio.cc/news/test-dry-run/',
        category: 'news',
        summary: '<b>Krótki opis</b> testowy.'
      },
      { feedPath: tempFeedPath, dryRun: true, voice: TABLICA_VOICES[0] }
    );
    assert.equal(dryFeed.ok, true);
    assert.equal(dryFeed.dryRun, true);
    assert.equal(loadTablicaFeed(tempFeedPath).items.length, liveFeed.items.length, 'dryRun nie może zapisywać feedu');

    const added = await publishEcosystemItemToTablica(
      {
        title: 'Nowy artykuł testowy',
        url: 'https://polskieradio.cc/news/nowy-artykul-testowy/?utm_source=test',
        category: 'news',
        summary: 'Opis bez HTML.'
      },
      {
        feedOnly: true,
        feedPath: tempFeedPath,
        statePath: tempStatePath,
        imagePath: path.join(ROOT_CC, 'avatar_christian_culture_hq_2026.jpg')
      }
    );
    assert.equal(added.ok, true);
    assert.equal(added.feedOnly, true);

    const updated = loadTablicaFeed(tempFeedPath);
    const pinnedCount = liveFeed.items.filter(item => item.pinned === true).length;
    const staticCount = liveFeed.items.filter(item => item.pinned === true || item.preserved === true).length;
    const dynamicCount = liveFeed.items.filter(item => !item.pinned && !item.preserved).length;
    const expectedAfterAdd = staticCount + Math.min(200, dynamicCount + 1);
    assert.equal(updated.items.length, expectedAfterAdd);
    assert.ok(pinnedCount >= 1);
    assert.equal(updated.items[0].pinned, true, 'Przypięty post musi pozostać pierwszy');
    assert.ok(updated.items.slice(0, pinnedCount).some(item => item.id === 'post-podziekowania'));
    assert.equal(updated.items[pinnedCount].sourceUrl, 'https://polskieradio.cc/news/nowy-artykul-testowy?utm_source=test', 'Brak ukośnika przed ?');
    assert.equal(updated.items[pinnedCount].body.includes('<'), false, 'Treść feedu powinna być czystym tekstem');

    const dup = appendItemToTablicaFeed(
      {
        title: 'Ten sam artykuł ponownie',
        url: 'https://polskieradio.cc/news/nowy-artykul-testowy?utm_source=test',
        category: 'news'
      },
      { feedPath: tempFeedPath, voice: TABLICA_VOICES[1] }
    );
    assert.equal(dup.skipped, true);
    assert.equal(dup.reason, 'duplicate_feed_item');
    assert.equal(loadTablicaFeed(tempFeedPath).items.length, expectedAfterAdd);
  } finally {
    if (fs.existsSync(tempFeedPath)) fs.unlinkSync(tempFeedPath);
    if (fs.existsSync(tempStatePath)) fs.unlinkSync(tempStatePath);
  }
});
