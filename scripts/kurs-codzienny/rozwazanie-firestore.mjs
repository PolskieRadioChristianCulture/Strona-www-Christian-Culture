#!/usr/bin/env node
// Rozważanie dnia → Firestore (aplikacja „Dobrze, że jesteś”, Mission Control, LUMINA) — Antigravity, 2026-12-05.
// Uogólnienie jednorazowych skryptów narzedzia-a007/kc-rozwazanie/save_dayNN.cjs (@007), tak aby działało
// także w chmurze (GitHub Actions) bez komputera Dowódcy. Treść: zatwierdzona paczka
// kolejka-publikacji/kurs-codzienny/<RRRR-MM-DD>/rozwazanie.json (+ meta.json z zatwierdzeniem L0).
//
// Zasady:
//  - blokada daty: nic nie zapisuje przed 00:00 Europe/Warsaw dnia paczki; stare dni tylko jawnie (--data),
//  - idempotentnie: stałe ID (ref_day{N}_{data}, reflection_{data}); istniejący dokument z tą datą NIE jest nadpisywany,
//  - po każdym zapisie odczyt kontrolny; „zrobione” tylko po odczycie,
//  - poświadczenia wyłącznie ze zmiennych środowiskowych (GitHub Secrets) albo lokalnych plików poza repo; nigdy w logach.
//
// Użycie:
//   node scripts/kurs-codzienny/rozwazanie-firestore.mjs --proba            # bez zapisów: walidacja paczki i plan zapisów
//   node scripts/kurs-codzienny/rozwazanie-firestore.mjs                    # zapis dzisiejszego dnia (po 00:00 PL)
//   … --data 2026-12-05 [--tylko app|mc|lumina]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { dataPolska, czesciDaty, slugDnia } from './lib.mjs';

export const KOLEJKA_DIR = 'kolejka-publikacji/kurs-codzienny';
const WEKTOR1 = 'C:/Users/czark/Christian_Culture_Projekty/Wektor1_VideoFactory';

/** Wczytuje i waliduje zatwierdzoną paczkę dnia. Rzuca błąd z czytelnym opisem. */
export function wczytajPaczke(root, data) {
  const dir = path.join(root, KOLEJKA_DIR, data);
  const metaPath = path.join(dir, 'meta.json');
  const rzPath = path.join(dir, 'rozwazanie.json');
  if (!fs.existsSync(metaPath)) throw new Error(`BRAK_PACZKI: ${KOLEJKA_DIR}/${data}/meta.json`);
  if (!fs.existsSync(rzPath)) throw new Error(`BRAK_ROZWAZANIA: ${KOLEJKA_DIR}/${data}/rozwazanie.json`);
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  const rz = JSON.parse(fs.readFileSync(rzPath, 'utf8'));
  return { meta, rz: walidujPaczke(meta, rz, data) };
}

export function walidujPaczke(meta, rz, data) {
  if (!meta?.zatwierdzil || !meta?.zatwierdzono) throw new Error('BRAK_ZATWIERDZENIA_L0: meta.json bez „zatwierdzil”/„zatwierdzono”');
  if (meta.data !== data) throw new Error(`NIEZGODNA_DATA: meta.json ${meta.data} ≠ ${data}`);
  if (rz.date !== data) throw new Error(`NIEZGODNA_DATA: rozwazanie.json ${rz.date} ≠ ${data}`);
  if (Number(rz.day) !== Number(meta.dzien)) throw new Error(`NIEZGODNY_DZIEN: rozwazanie.json ${rz.day} ≠ meta ${meta.dzien}`);
  for (const k of ['title', 'fullText', 'contentWeb']) {
    if (!String(rz[k] || '').trim()) throw new Error(`PUSTE_POLE: rozwazanie.json „${k}”`);
  }
  return rz;
}

/** Blokada daty: zapis tylko w dniu paczki lub później; dzień z przeszłości wyłącznie jawnie. */
export function sprawdzCzas(data, teraz = new Date(), { jawnaData = false } = {}) {
  const dzis = dataPolska(teraz);
  if (data > dzis) return { ok: false, powod: `PRZED_CZASEM: ${data} jeszcze nie nastał w Polsce (dziś ${dzis})` };
  if (data < dzis && !jawnaData) return { ok: false, powod: `STARY_DZIEN: ${data} < ${dzis} — tylko z jawnym --data` };
  return { ok: true, dzis };
}

/** Dokumenty do zapisu — te same pola co save_day63.cjs (wzór reflections/ref_day60_2026-11-29). */
export function zbudujDokumenty(rz) {
  const n = Number(rz.day);
  const data = rz.date;
  const id = `ref_day${n}_${data}`;
  const lessonUrl = `https://polskieradio.cc/akademia/kurscodzienny/${slugDnia(n)}`;
  const { tydzien } = czesciDaty(data);
  const app = {
    date: data, dayOfWeek: rz.dateFormatted || tydzien, title: rz.title, teaser: rz.theme || '',
    fullText: rz.fullText, contentWeb: rz.contentWeb, imageUrl: rz.imageUrl || '', dayNumber: n,
    reading: rz.reading || '', book: rz.book || '',
  };
  const morning = {
    date: data, dayNumber: n, title: rz.title, teaser: rz.theme || '', fullText: rz.fullText,
    contentApp: rz.contentApp || rz.fullText, contentWeb: rz.contentWeb, contentSms: rz.contentSms || '',
    imageUrl: rz.imageUrl || '',
  };
  const web = {
    date: data, dayNumber: n, title: rz.title, teaser: rz.theme || '', fullText: rz.contentWeb,
    contentWeb: rz.contentWeb, content: rz.contentWeb, contentSms: rz.contentSms || '', tvScript: rz.tvScript || '',
    imageUrl: rz.imageUrl || '', published: true,
  };
  const luminaId = `reflection_${data}`;
  const lumina = {
    id: luminaId, type: 'post', category: 'z_biblia_za_pan_brat', title: rz.title,
    text: `${String(rz.contentWeb).trim()}\n\n📖 Pełna lekcja dnia ${n}: ${lessonUrl}`,
    image: rz.imageUrl || '', author: 'Cezary Rogowski', authorSlug: 'cezaryrgowski',
    authorRole: 'Założyciel Christian Culture ✨', authorAvatar: 'avatar_cezary_official.jpg',
    time: `${tydzien} • ☀️ Z Biblią za Pan Brat — Dzień ${n}`, dayNumber: n, reflectionDate: data, lessonUrl,
    isPinned: false, likes: 0, amen: 0,
  };
  return {
    id, luminaId,
    zapisy: [
      { cel: 'app', projekt: 'cuda', kolekcja: 'reflections', docId: id, dane: app, znacznikCzasu: ['createdAt'], dataPole: 'date' },
      { cel: 'mc', projekt: 'mc', kolekcja: 'morning_inspirations', docId: id, dane: morning, znacznikCzasu: ['createdAt', 'timestamp'], dataPole: 'date' },
      { cel: 'mc', projekt: 'mc', kolekcja: 'web_inspirations', docId: id, dane: web, znacznikCzasu: ['createdAt', 'timestamp'], dataPole: 'date' },
      { cel: 'lumina', projekt: 'lumina', kolekcja: 'lumina_posts', docId: luminaId, dane: lumina, znacznikCzasu: ['createdAtTimestamp'], dataPole: 'reflectionDate' },
    ],
  };
}

// ── Poświadczenia (nigdy nie są wypisywane) ─────────────────────────────────
const ZRODLA = {
  mc: { env: 'FIREBASE_SA_MC', plik: `${WEKTOR1}/serviceAccountKey.json` },
  cuda: { env: 'FIREBASE_SA_CUDA', plik: `${WEKTOR1}/cudaServiceAccountKey.json` },
  lumina: { env: 'FIREBASE_SA_LUMINA', plik: `${WEKTOR1}/luminaServiceAccountKey.json` },
};
function klucz(projekt) {
  const z = ZRODLA[projekt];
  const surowy = process.env[z.env];
  if (surowy && surowy.trim()) return JSON.parse(surowy);
  if (fs.existsSync(z.plik)) return JSON.parse(fs.readFileSync(z.plik, 'utf8'));
  throw new Error(`BRAK_POSWIADCZEN: ${z.env}`);
}

function zaladujFirebaseAdmin(root) {
  for (const baza of [path.join(root, 'package.json'), `${WEKTOR1}/package.json`]) {
    try { return createRequire(baza)('firebase-admin'); } catch { /* następne źródło */ }
  }
  throw new Error('BRAK_MODULU: firebase-admin (w chmurze: npm install --no-save firebase-admin)');
}

const zLimitem = (p, ms = 20000) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error(`timeout ${ms / 1000}s`)), ms))]);

async function glowna() {
  const argv = process.argv.slice(2);
  const arg = (k) => { const i = argv.indexOf(k); return i === -1 ? undefined : argv[i + 1]; };
  const PROBA = argv.includes('--proba');
  const TYLKO = arg('--tylko');
  const DATA = arg('--data') || dataPolska();
  const root = process.cwd();

  const czas = sprawdzCzas(DATA, new Date(), { jawnaData: Boolean(arg('--data')) });
  if (!czas.ok && !PROBA) { console.log(JSON.stringify({ status: 'POMINIETO', powod: czas.powod })); return 0; }

  let paczka;
  try { paczka = wczytajPaczke(root, DATA); } catch (e) {
    // Brak paczki na dziś to nie awaria automatu — dzień mógł zostać opublikowany ręcznie przez agenta.
    console.log(JSON.stringify({ status: 'BRAK_PACZKI', data: DATA, powod: e.message }));
    return e.message.startsWith('BRAK_PACZKI') ? 0 : 1;
  }
  const { zapisy } = zbudujDokumenty(paczka.rz);
  const wybrane = zapisy.filter((z) => !TYLKO || z.cel === TYLKO);

  if (PROBA) {
    console.log(JSON.stringify({ status: 'PROBA_OK', data: DATA, dzien: paczka.rz.day, czas: czas.ok ? 'w oknie' : czas.powod, plan: wybrane.map((z) => `${z.projekt}:${z.kolekcja}/${z.docId}`) }, null, 2));
    return 0;
  }

  const admin = zaladujFirebaseAdmin(root);
  const aplikacje = {};
  const db = (projekt) => {
    if (!aplikacje[projekt]) aplikacje[projekt] = admin.initializeApp({ credential: admin.credential.cert(klucz(projekt)) }, `cc-rozwazanie-${projekt}`);
    return aplikacje[projekt].firestore();
  };

  const wynik = [];
  let bledy = 0;
  for (const z of wybrane) {
    const etykieta = `${z.projekt}:${z.kolekcja}/${z.docId}`;
    try {
      const ref = db(z.projekt).collection(z.kolekcja).doc(z.docId);
      const przed = await zLimitem(ref.get());
      if (przed.exists && przed.data()[z.dataPole] === DATA) { wynik.push(`${etykieta}: JUŻ ISTNIEJE (bez nadpisania)`); continue; }
      const ts = admin.firestore.FieldValue.serverTimestamp();
      const dane = { ...z.dane };
      for (const k of z.znacznikCzasu) dane[k] = ts;
      if (z.projekt === 'lumina') dane.createdAtDateStr = new Date().toISOString();
      await zLimitem(ref.set(dane, { merge: true }));
      const po = await zLimitem(ref.get());
      if (po.exists && po.data()[z.dataPole] === DATA) wynik.push(`${etykieta}: ZAPISANE + ODCZYT OK`);
      else { bledy++; wynik.push(`${etykieta}: BŁĄD ODCZYTU KONTROLNEGO`); }
    } catch (e) {
      bledy++;
      wynik.push(`${etykieta}: BŁĄD ${String(e.message).slice(0, 120)}`);
    }
  }
  await Promise.all(Object.values(aplikacje).map((a) => a.delete().catch(() => {})));
  console.log(JSON.stringify({ status: bledy ? 'BLAD' : 'OK', data: DATA, dzien: paczka.rz.day, wynik }, null, 2));
  return bledy ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  glowna().then((kod) => { process.exitCode = kod; }).catch((e) => { console.error(`✖ ${e.message}`); process.exitCode = 1; });
}
