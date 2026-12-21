import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const FORBIDDEN_BLUE_NAVY = [
  '#0a1420',
  '#101d2c',
  '#7fe3f2',
  '#0a0f1d',
  '#090d18',
  '#070a12',
  '#070b14',
  '#0b101d',
  '#0d1322',
  '#0d1424',
  '#131b2e',
  '#141b2d',
  '#0a0a0f',
  '#12121a',
  '#38bdf8',
  '#0ea5e9',
  '#3b82f6',
  '#60a5fa',
  '#7dd3fc',
  '#bae6fd',
  '#e0f2fe',
  '#94a3b8',
  '#cbd5e1',
  '#00f0ff',
  '#4d9fff',
  'bg-blue-',
  'text-blue-',
  'border-blue-'
];

const WAVE1_FILES = [
  'index.html',
  'style.css',
  'player.html',
  'css/player-tailwind.css',
  'aplikacje/lumi-mess/index.html'
];

test('Standard Biel i Kinowa Czerń (Fala 1): brak wycofanych kolorów niebieskich, granatowych i cyjanowych', () => {
  for (const file of WAVE1_FILES) {
    const src = readFileSync(file, 'utf8').toLowerCase();
    for (const token of FORBIDDEN_BLUE_NAVY) {
      assert.ok(!src.includes(token), `${file}: wykryto wycofany token niebieski/granatowy: ${token}`);
    }
  }
});

test('Standard Biel i Kinowa Czerń (Fala 1): obecne bazowe kolory kinowe (#0A0A0A/#FFFFFF) i jedyne akcenty (#FF7A00, #C4A35A)', () => {
  const lumiMess = readFileSync('aplikacje/lumi-mess/index.html', 'utf8');
  assert.match(lumiMess, /#0A0A0A/i);
  assert.match(lumiMess, /#FF7A00/i);
  assert.match(lumiMess, /#C4A35A/i);

  const player = readFileSync('player.html', 'utf8');
  assert.match(player, /#0A0A0A/i);
  assert.match(player, /#FF7A00/i);
  assert.match(player, /#C4A35A/i);

  const home = readFileSync('index.html', 'utf8');
  assert.match(home, /style\.css\?v=(?:58|59)/);
  assert.match(home, /<meta name="theme-color" content="#FFFFFF">/);
  assert.match(home, /#4285F4/i, 'Zachowano oryginalny znak Google w przycisku logowania');

  const ds = readFileSync('css/christian-culture-design-system.css', 'utf8');
  assert.match(ds, /--cc-void:\s*#0A0A0A/i);
  assert.match(ds, /--cc-gold:\s*#C4A35A/i);
});
