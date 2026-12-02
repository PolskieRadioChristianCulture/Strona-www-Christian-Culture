import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

function read(rel) {
  return fs.readFileSync(rel, 'utf8');
}

test('Fala 3 Biel + Kinowa Czerń: wspólne arkusze systemu projektowego (design-system, design-core, cc-assistant)', () => {
  const ds = read('css/christian-culture-design-system.css');
  for (const forbidden of ['#38bdf8', '#0f172a', '#0b1120', 'rgba(15, 23, 42', 'rgba(56, 189, 248']) {
    assert.ok(!ds.toLowerCase().includes(forbidden.toLowerCase()), `design-system nie może zawierać ${forbidden}`);
  }

  const core = read('css/cc-design-core.css');
  for (const forbidden of ['#040D15', '#081521', '#0C1D2D', '#050B14', '#0C1A2B', 'rgba(56, 189, 248']) {
    assert.ok(!core.toLowerCase().includes(forbidden.toLowerCase()), `cc-design-core nie może zawierać ${forbidden}`);
  }
  assert.ok(core.includes('--cc-bg-canvas: #0A0A0A;'));

  const asst = read('css/cc-assistant.css');
  for (const forbidden of ['#0d121d', '#0d1020', '#1d2235', 'rgba(15, 23, 42', 'rgba(59, 130, 246']) {
    assert.ok(!asst.toLowerCase().includes(forbidden.toLowerCase()), `cc-assistant nie może zawierać ${forbidden}`);
  }
});

test('Fala 3 Biel + Kinowa Czerń: LUMINA, widget Rut, LUMI MESS i theme-color', () => {
  const theme = read('css/lumina-theme.css');
  assert.ok(theme.includes('#0A0A0A'));
  assert.ok(!/#0a0a0f\b/i.test(theme), 'lumina-theme.css bez #0A0A0F');
  assert.ok(!/#12121a\b/i.test(theme), 'lumina-theme.css bez #12121A');

  const profStd = read('css/lumina-profile-standard.css');
  assert.ok(!/#17223b\b/i.test(profStd), 'lumina-profile-standard.css bez #17223b');
  assert.ok(!/#080d1a\b/i.test(profStd), 'lumina-profile-standard.css bez #080d1a');

  const messCss = read('css/lumi-messenger-design.css').split(/\r?\n/).slice(0, 600).join('\n');
  for (const forbidden of ['#050b1d', '#141c36', '#102345', '#4E65FF', '#060813', '#1E234A']) {
    assert.ok(!messCss.toLowerCase().includes(forbidden.toLowerCase()), `lumi-messenger-design.css (1..600) nie może zawierać ${forbidden}`);
  }

  const chatJs = read('components/cc-global-chat-button.js');
  for (const forbidden of ['#0D1020', '#15192B', '#1D2235', '#38bdf8', '{ r: 56, g: 189, b: 248 }', '{ r: 13, g: 16, b: 32 }']) {
    assert.ok(!chatJs.toLowerCase().includes(forbidden.toLowerCase()), `cc-global-chat-button.js nie może zawierać ${forbidden}`);
  }

  for (const page of ['lumina.html', 'lumina-tablica.html', 'lumina-profile.html']) {
    assert.ok(
      /<meta\s+name="theme-color"\s+content="#0A0A0A"\s*\/?>/i.test(read(page)),
      `${page} musi mieć meta theme-color="#0A0A0A"`
    );
  }
});
