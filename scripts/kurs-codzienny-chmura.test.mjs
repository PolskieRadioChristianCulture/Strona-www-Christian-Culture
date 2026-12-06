// Testy: rozważanie dnia → Firestore (chmurowa autopublikacja bez PC) — Antigravity, 2026-12-05.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { walidujPaczke, sprawdzCzas, zbudujDokumenty, wczytajPaczke, KOLEJKA_DIR } from './kurs-codzienny/rozwazanie-firestore.mjs';

const meta = { data: '2026-12-06', dzien: 67, zatwierdzil: '@001 + L0', zatwierdzono: '2026-12-05T20:00:00+01:00' };
const rz = { day: 67, date: '2026-12-06', dateFormatted: 'Sobota, 6 grudnia 2026', title: 'Tytuł', theme: 'Temat', fullText: 'Pełny tekst', contentApp: 'TTS', contentWeb: 'WWW 6 grudnia https://polskieradio.cc', contentSms: '', tvScript: 'TV', imageUrl: '/images/x.jpg', book: 'Wj', reading: 'Wj 37' };

test('paczka bez zatwierdzenia L0 jest odrzucana', () => {
  assert.throws(() => walidujPaczke({ ...meta, zatwierdzil: '' }, rz, '2026-12-06'), /BRAK_ZATWIERDZENIA_L0/);
});

test('niezgodna data lub numer dnia blokuje zapis', () => {
  assert.throws(() => walidujPaczke(meta, { ...rz, date: '2026-12-05' }, '2026-12-06'), /NIEZGODNA_DATA/);
  assert.throws(() => walidujPaczke(meta, { ...rz, day: 66 }, '2026-12-06'), /NIEZGODNY_DZIEN/);
  assert.throws(() => walidujPaczke(meta, { ...rz, contentWeb: ' ' }, '2026-12-06'), /PUSTE_POLE/);
});

test('blokada daty: nic przed 00:00 czasu polskiego, stare dni tylko jawnie', () => {
  // 22:59 UTC 5 grudnia = 23:59 w Warszawie (CET) → jeszcze 5 grudnia
  assert.equal(sprawdzCzas('2026-12-06', new Date('2026-12-05T22:59:00Z')).ok, false);
  // 23:01 UTC 5 grudnia = 00:01 6 grudnia w Warszawie
  assert.equal(sprawdzCzas('2026-12-06', new Date('2026-12-05T23:01:00Z')).ok, true);
  // lato (CEST): 22:01 UTC = 00:01 w Warszawie
  assert.equal(sprawdzCzas('2027-07-01', new Date('2027-06-30T22:01:00Z')).ok, true);
  assert.equal(sprawdzCzas('2026-12-05', new Date('2026-12-06T10:00:00Z')).ok, false);
  assert.equal(sprawdzCzas('2026-12-05', new Date('2026-12-06T10:00:00Z'), { jawnaData: true }).ok, true);
});

test('dokumenty mają stałe ID i pola zgodne z procedurą (WhatsApp/WWW = contentWeb)', () => {
  const { id, luminaId, zapisy } = zbudujDokumenty(rz);
  assert.equal(id, 'ref_day67_2026-12-06');
  assert.equal(luminaId, 'reflection_2026-12-06');
  const po = Object.fromEntries(zapisy.map((z) => [`${z.projekt}:${z.kolekcja}`, z]));
  assert.deepEqual(Object.keys(po).sort(), ['cuda:reflections', 'lumina:lumina_posts', 'mc:morning_inspirations', 'mc:web_inspirations']);
  assert.equal(po['cuda:reflections'].dane.fullText, 'Pełny tekst');
  assert.equal(po['mc:web_inspirations'].dane.contentWeb, rz.contentWeb);
  assert.equal(po['mc:web_inspirations'].dane.published, true);
  assert.equal(po['mc:morning_inspirations'].dane.contentApp, 'TTS');
  assert.equal(po['lumina:lumina_posts'].dane.authorSlug, 'cezaryrgowski');
  assert.match(po['lumina:lumina_posts'].dane.text, /kurscodzienny\/dzien-67$/);
  assert.match(po['lumina:lumina_posts'].dane.time, /^Niedziela • /);
});

test('brak paczki zwraca czytelny błąd BRAK_PACZKI', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-fs-'));
  assert.throws(() => wczytajPaczke(tmp, '2026-12-06'), /BRAK_PACZKI/);
  fs.mkdirSync(path.join(tmp, KOLEJKA_DIR, '2026-12-06'), { recursive: true });
  fs.writeFileSync(path.join(tmp, KOLEJKA_DIR, '2026-12-06', 'meta.json'), JSON.stringify(meta));
  fs.writeFileSync(path.join(tmp, KOLEJKA_DIR, '2026-12-06', 'rozwazanie.json'), JSON.stringify(rz));
  assert.equal(wczytajPaczke(tmp, '2026-12-06').rz.day, 67);
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('workflow chmurowy: 00:05/00:35 PL + zapasy, bramka 00–10 PL (odporna na opóźnienia), sekrety z GitHub Secrets', () => {
  const yml = fs.readFileSync(new URL('../.github/workflows/kc-autopublikacja-chmura.yml', import.meta.url), 'utf8');
  assert.match(yml, /cron: '5,35 22,23 \* \* \*'/);
  assert.match(yml, /cron: '15 0,1 \* \* \*'/);
  assert.match(yml, /cron: '10 7,8 \* \* \*'/);
  assert.match(yml, /"\$H" -le 10/);
  assert.match(yml, /workflow_dispatch/);
  assert.match(yml, /Europe\/Warsaw/);
  assert.match(yml, /secrets\.CLOUDFLARE_API_TOKEN/);
  assert.match(yml, /secrets\.FIREBASE_SA_CUDA/);
  assert.doesNotMatch(yml, /"private_key"|BEGIN PRIVATE KEY|ghp_[A-Za-z0-9]{20,}/);
});
