import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  assertValidCommunityImage,
  buildPromoBank,
  loadTodayWiadomoscZNieba,
  validateCommunityPayload
} from './publish_yt_community_post.mjs';
import { TEMPLATE_PATH } from './generate_wiadomosc_z_nieba_card.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

test('publish_yt_community_post nie używa nigdzie szablon-1x1.jpg jako fallbacku do publikacji', () => {
  const src = fs.readFileSync(path.join(ROOT, 'scripts', 'publish_yt_community_post.mjs'), 'utf8');
  const afterGuard = src.split('export async function buildPromoBank')[1] || '';
  assert.equal(/szablon/i.test(afterGuard), false, 'buildPromoBank/main nie może odwoływać się do szablon-1x1');
  assert.equal(src.includes('(d.tenDays || [])[0]'), false, 'Zakaz cofania się do przestarzałego elementu [0] dla innej daty');
});

test('assertValidCommunityImage blokuje pusty szablon szablon-1x1.jpg oraz jego kopię pod inną nazwą', async () => {
  await assert.rejects(
    () => assertValidCommunityImage(TEMPLATE_PATH, { requireRenderedVerse: true }),
    /ZABLOKOWANO/
  );

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wzn-guard-'));
  try {
    const fakeCard = path.join(tmpDir, 'wiadomosc_z_nieba_2099-01-01.jpg');
    fs.copyFileSync(TEMPLATE_PATH, fakeCard);
    await assert.rejects(
      () => assertValidCommunityImage(fakeCard, { requireRenderedVerse: true }),
      /ZABLOKOWANO/
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('wiadomosc_z_nieba_2026-12-13.jpg zawiera wyrenderowany werset i przechodzi kontrolę pikseli', async () => {
  const card20261213 = path.join(ROOT, 'images', 'social', 'yt-community', 'wiadomosc_z_nieba_2026-12-13.jpg');
  assert.equal(fs.existsSync(card20261213), true, 'Brak karty wiadomosc_z_nieba_2026-12-13.jpg');

  const check = await assertValidCommunityImage(card20261213, { requireRenderedVerse: true });
  assert.equal(check.ok, true);
  assert.equal(check.width, 1080);
  assert.equal(check.height, 1080);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wzn-guard-data-'));
  try {
    const fixtureDataPath = path.join(tmpDir, 'data.json');
    fs.writeFileSync(
      fixtureDataPath,
      JSON.stringify({
        tenDays: [
          {
            runDate: '2026-12-13',
            verse: {
              referencePl: 'Księga Jeremiasza 33,3',
              text: 'Wołaj do mnie, a odpowiem ci i oznajmię ci rzeczy wielkie i ukryte, których nie znasz.'
            }
          }
        ]
      }),
      'utf8'
    );

    const bank = await buildPromoBank('2026-12-13', { allowRemoteFetch: false, dataPath: fixtureDataPath });
    const wznPromo = bank.find((p) => p.id === 'promo_wiadomosc_z_nieba_2026-12-13');
    assert.ok(wznPromo);
    assert.equal(path.resolve(wznPromo.image), path.resolve(card20261213));
    assert.match(wznPromo.text, /Jeremiasza/);
    await validateCommunityPayload(wznPromo);

    const akPromo = bank.find((p) => p.id === 'promo_mojabiblia_akademia');
    assert.ok(akPromo);
    assert.equal(path.basename(akPromo.image), 'akademia_biblijna_logo_gold.jpg');
    assert.equal(fs.existsSync(akPromo.image), true);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('brak wpisu dla przyszłej daty nie cofa się do [0] i blokuje pusty post Wiadomość z Nieba', async () => {
  const missing = await loadTodayWiadomoscZNieba('2099-12-31', { allowRemoteFetch: false });
  assert.equal(missing, null);

  const bank = await buildPromoBank('2099-12-31', { allowRemoteFetch: false });
  const wznPromo = bank.find((p) => p.id === 'promo_wiadomosc_z_nieba_2099-12-31');
  assert.equal(wznPromo.image, null);
  await assert.rejects(() => validateCommunityPayload(wznPromo));
});
