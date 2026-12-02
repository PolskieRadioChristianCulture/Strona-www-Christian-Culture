import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

function read(rel) {
  return fs.readFileSync(rel, 'utf8');
}

test('Fala 4 Biel + Kinowa Czerń: Kurs Codzienny HUB, portale CCN i wyszukiwarka @w', () => {
  for (const rel of [
    'akademia/kurscodzienny.html',
    'akademia/kurscodzienny/index.html',
    'kursy/kurscodzienny.html',
    'kursy/kurscodzienny/index.html',
  ]) {
    const html = read(rel);
    for (const bad of ['#0e121a', '#161b26', '#07090e']) {
      assert.ok(!html.toLowerCase().includes(bad), `${rel} nie może zawierać ${bad}`);
    }
  }

  for (const rel of [
    'news.html',
    'news/index.html',
    'prawo.html',
    'prawo/index.html',
    'historia.html',
    'historia/index.html',
    'nauka.html',
    'nauka/index.html',
    'finanse.html',
    'finanse/index.html',
  ]) {
    const html = read(rel);
    for (const bad of ['#0f172a', '#475569', '#64748b', '#e2e8f0', '#0284c7']) {
      assert.ok(!html.toLowerCase().includes(bad), `${rel} nie może zawierać ${bad}`);
    }
    assert.ok(html.toLowerCase().includes('#bb142e'), `${rel} musi zachować czerwień CCN #bb142e`);
  }

  const omni = read('components/cc-omni-search.js');
  for (const bad of ['#0f172a', '#475569', '#1e293b', '#38bdf8']) {
    assert.ok(!omni.toLowerCase().includes(bad), `components/cc-omni-search.js nie może zawierać ${bad}`);
  }
  assert.ok(omni.includes('#FF7A00'));
});

test('Fala 4 Biel + Kinowa Czerń: podstrony katalogowe, ccMC i statyczne profile LUMINA', () => {
  const checks = [
    ['wyszukiwarka.html', ['#0b1120', '#0a0a0f']],
    ['wspieraj/index.html', ['#040d15']],
    ['modlitwa.html', ['#0a0a0f']],
    ['swiadectwa.html', ['#0e121a', '#07090e', '#161b26']],
    ['rolki.html', ['#030712', '#0a0a0f', '#38bdf8']],
    ['widget.html', ['#0e121a', '#0f172a', '#1e293b']],
    ['smart-tv.html', ['#0f172a', '#1e293b', '#38bdf8']],
    ['ccMC/style.css', ['#0a0e17', '#111827', '#0f172a', '#38bdf8']],
  ];
  for (const [rel, badList] of checks) {
    const content = read(rel);
    for (const bad of badList) {
      assert.ok(!content.toLowerCase().includes(bad), `${rel} nie może zawierać ${bad}`);
    }
  }

  for (const rel of ['lumina.cezaryrgowski.html', 'lumina.wiolettarogowska.html', 'lumina.mariusz.html']) {
    const raw = read(rel);
    const head = raw.slice(0, raw.indexOf('</head>'));
    for (const bad of ['#0a0a0f', '#0b1120', '#38bdf8']) {
      assert.ok(!head.toLowerCase().includes(bad), `${rel} <head> nie może zawierać ${bad}`);
    }
    assert.ok(raw.includes('lumina-profile-standard.css'), `${rel} musi zachować lumina-profile-standard.css`);
  }
});
