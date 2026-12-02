import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const FORBIDDEN_WAVE2_TOKENS = [
  '#080c18',
  '#0a0a0f',
  '#050811',
  '#0b0d13',
  '#0d1424',
  '#0f172a',
  '#12121a',
  '#1f2937',
  '#07090e',
  '#0b0e18',
  '#0c101d',
  '#0f1424',
  '#0e121a',
  '#161b26',
  '#080f20',
  '#0d162b',
  '#0d172e',
  '#121d32',
  '#182744',
  '#1f3256',
  '#38bdf8',
  '#06b6d4',
  '#7dd3fc',
  '#8e9bae',
  '#94a3b8',
  '#cbd5e1',
  '#c9d2e3',
  '#9ba3b4',
  '#5a6475'
];

const WAVE2_FILES = [
  'mojabiblia.html',
  'vod.html',
  'akademia.html',
  'akademia/index.html',
  'kursy.html',
  'kursy/index.html',
  'css/lumina-courses.css',
  'mapa.html',
  'mapa/index.html',
  'css/mapa-ekosystemu.css',
  'js/mapa-ekosystemu.js'
];

test('Standard Biel i Kinowa Czerń (Fala 2): brak wycofanych kolorów granatowych, niebieskich i slate', () => {
  for (const file of WAVE2_FILES) {
    const src = readFileSync(file, 'utf8').toLowerCase();
    for (const token of FORBIDDEN_WAVE2_TOKENS) {
      assert.ok(!src.includes(token), `${file}: wykryto wycofany token granatowy/niebieski: ${token}`);
    }
  }
});

test('Standard Biel i Kinowa Czerń (Fala 2): spójność luster Akademii i użycie kinowej czerni / złota #C4A35A', () => {
  const academyMirrors = ['akademia.html', 'akademia/index.html', 'kursy.html', 'kursy/index.html']
    .map((f) => readFileSync(f, 'utf8'));
  for (let i = 1; i < academyMirrors.length; i++) {
    assert.equal(academyMirrors[i], academyMirrors[0], 'Wszystkie 4 warianty Akademii/Kursów są identyczne');
  }
  assert.match(academyMirrors[0], /lumina-courses\.css\?v=20261202_cinema1/);
  assert.match(academyMirrors[0], /#0E0E0E/i);

  const mb = readFileSync('mojabiblia.html', 'utf8');
  assert.match(mb, /<meta name="theme-color" content="#0A0A0A">/);
  assert.match(mb, /#C4A35A/i);

  const vod = readFileSync('vod.html', 'utf8');
  assert.match(vod, /<meta name="theme-color" content="#0A0A0A">/);

  const mapa = readFileSync('mapa.html', 'utf8');
  assert.match(mapa, /mapa-ekosystemu\.css\?v=20261202_cinema1/);
  assert.match(mapa, /mapa-ekosystemu\.js\?v=20261202_cinema1/);
  assert.match(mapa, /#0A0A0A/i);

  const syncScript = readFileSync('scripts/sync-akademia-kurscodzienny.mjs', 'utf8');
  assert.doesNotMatch(syncScript, /#0E121A|#161B26/i);
});
