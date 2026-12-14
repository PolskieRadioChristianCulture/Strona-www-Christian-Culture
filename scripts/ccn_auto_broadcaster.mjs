#!/usr/bin/env node
/**
 * CCN NEWS — AUTOMATYCZNY NADAJNIK NOWOŚCI EKOSYSTEMU NA PLATFORMĘ X
 *
 * Dyrektywy Dowódcy (31.10.2026):
 * 1. „publikuj nieregularnie mniej więcej co 30 minut krótkie info o nowościach
 *     z ekosystemu pod nazwą CCN NEWS | polskieradio.cc/news”
 * 2. „Na platformie X i na Facebooku muszą być bezwzględnie tematyczne dedykowane grafiki,
 *     bo jak teraz widzę na platformie X, to cały czas w każdym poście tylko logo CCN.”
 * 3. „mamy książki, z których można fragmenty cytować. Mamy książki moje, mojej żony.
 *     Mamy wizytówki różnych użytkowników, wizytówki muzyczne, portale muzyczne,
 *     nowości muzyczne z kanałów YouTube. Werset dnia bardzo dobrze, żeby się pojawiał
 *     przynajmniej raz na jakiś czas, co godzinę, co półtorej z dedykowaną grafiką.”
 *
 * Silnik: Playwright (100% Free Tier, zero opłat API X, auth_token z .env.local)
 * Standard: ZERO COST / JOMA-D005 / @SMCC / @matrix-cc / 28 Zasad Wiary
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import { chromium } from 'playwright';
import {
  ensureVerseGraphicSync,
  getVerseGraphicRelativePath,
  isForbiddenVerseImage
} from './generate-verse-graphic.mjs';
import {
  OFFICIAL_VOD_SOCIAL_GRAPHICS,
  pickOfficialVodGraphic,
  isImageAdequateForItem,
  ensureSocialTopicGraphicSync
} from './generate-social-topic-graphic.mjs';
import { loadCcPomocCandidates } from './cc-pomoc-promo.mjs';
import { loadEcosystemPublicPages } from './cc-ecosystem-promo.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

// Ścieżki
const ENV_LOCAL_PATH = path.join(ROOT, '.env.local');
const ENV_PATH = path.join(ROOT, '.env');
const PROFILE_DIR = path.join(ROOT, '.x_browser_profile');
const HISTORY_PATH = path.join(ROOT, 'data', 'x_published_history.json');
const BROADCASTER_STATE_PATH = path.join(ROOT, 'data', 'ccn_broadcaster_state.json');
const BROADCASTER_LOG_PATH = path.join(ROOT, 'data', 'ccn_broadcaster_log.json');
const CATALOG_PATH = path.join(ROOT, 'szukaj', 'catalog.json');
const ARTICLES_TS_PATH = path.join(ROOT, 'portals', 'ccn-news', 'src', 'data', 'articles.ts');
const VERSES_365_PATH = path.join(ROOT, 'data', 'werset_dnia_365_ubg.json');

// Załaduj zmienne środowiskowe
function loadEnv() {
  const envFiles = [ENV_LOCAL_PATH, ENV_PATH];
  for (const envFile of envFiles) {
    if (fs.existsSync(envFile)) {
      try {
        const content = fs.readFileSync(envFile, 'utf8');
        for (const line of content.split('\n')) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) continue;
          const idx = trimmed.indexOf('=');
          if (idx !== -1) {
            const key = trimmed.slice(0, idx).trim();
            const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
            if (!process.env[key]) {
              process.env[key] = val;
            }
          }
        }
      } catch (err) {
        console.warn(`[WARN] Nie udało się odczytać ${envFile}:`, err.message);
      }
    }
  }
}

loadEnv();

// Rejestry stanu i historii
function loadState() {
  try {
    if (fs.existsSync(BROADCASTER_STATE_PATH)) {
      return JSON.parse(fs.readFileSync(BROADCASTER_STATE_PATH, 'utf8'));
    }
  } catch (e) {}
  return { lastIndex: -1, lastPostedAt: null, totalBroadcasts: 0 };
}

function saveState(state) {
  try {
    const dir = path.dirname(BROADCASTER_STATE_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(BROADCASTER_STATE_PATH, JSON.stringify(state, null, 2), 'utf8');
  } catch (e) {
    console.error('[BŁĄD] Zapis stanu nadajnika:', e.message);
  }
}

function loadHistory() {
  try {
    if (fs.existsSync(HISTORY_PATH)) {
      const data = JSON.parse(fs.readFileSync(HISTORY_PATH, 'utf8'));
      return Array.isArray(data) ? data : (data.published || []);
    }
  } catch (err) {
    console.warn('[WARN] Błąd odczytu historii X:', err.message);
  }
  return [];
}

function saveHistory(history) {
  try {
    const dir = path.dirname(HISTORY_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(HISTORY_PATH, JSON.stringify({ version: '1.0', published: history }, null, 2), 'utf8');
  } catch (err) {
    console.error('[BŁĄD] Zapis historii X:', err.message);
  }
}

function appendLog(entry) {
  try {
    const dir = path.dirname(BROADCASTER_LOG_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    let logs = [];
    if (fs.existsSync(BROADCASTER_LOG_PATH)) {
      try { logs = JSON.parse(fs.readFileSync(BROADCASTER_LOG_PATH, 'utf8')); } catch (e) {}
    }
    logs.unshift(entry);
    if (logs.length > 500) logs = logs.slice(0, 500);
    fs.writeFileSync(BROADCASTER_LOG_PATH, JSON.stringify(logs, null, 2), 'utf8');
  } catch (e) {
    console.warn('[WARN] Zapis logu nadajnika:', e.message);
  }
}

// Inteligentny resolver dedykowanych grafik tematycznych na dysku
function resolveItemImage(item, rootDir, options = {}) {
  const titleLower = (item.title || '').toLowerCase();
  const pathLower = item.url ? (() => { try { return new URL(item.url).pathname.toLowerCase(); } catch (e) { return item.url.toLowerCase(); } })() : '';
  const cleanPathLower = pathLower.replace(/\/+$/, '') || '/';

  // 0. ŻELAZNA DYREKTYWA DOWÓDCY (14.11.2026):
  // Każdy Werset Dnia (X, Facebook, WhatsApp, Tablica) MUSI mieć własną wygenerowaną tematyczną grafikę!
  // Bezwzględny zakaz przypadkowych zdjęć (np. piosenkarz na scenie art-gerald-welch-the-call.jpg).
  if (item.type === 'verse' || pathLower.includes('werset-dnia') || titleLower.startsWith('werset dnia')) {
    const generatedVerseImg = ensureVerseGraphicSync(item, rootDir);
    if (generatedVerseImg && fs.existsSync(generatedVerseImg) && !isForbiddenVerseImage(generatedVerseImg)) {
      return generatedVerseImg;
    }
  }

  const accept = (p) => (p && fs.existsSync(p) && isImageAdequateForItem(p, item, rootDir) ? p : null);

  // 0b. Oficjalna rotacja 3 wzorców graficznych VOD Christian Culture (zero SDS, zero kadrowania)
  const isGenericVodPromo =
    cleanPathLower === '/vod' ||
    (item.type === 'vod' && (!item.image || /(kino-vod-christian-culture|vod-christian-culture|card-vod|vod_hity_kina)/i.test(String(item.image))));
  if (isGenericVodPromo) {
    let vodSeed = Number.isInteger(options?.vodRotationIndex) ? options.vodRotationIndex : null;
    if (vodSeed === null) {
      try {
        const hist = loadHistory();
        vodSeed = hist.filter((h) => String(h?.url || '').toLowerCase().includes('/vod')).length;
      } catch {
        vodSeed = 0;
      }
    }
    const rotatedVod = accept(pickOfficialVodGraphic(rootDir, vodSeed));
    if (rotatedVod) return rotatedVod;
  }

  // 0c. CC Pomoc / CC Help — karta 1280x720 JPG oparta na fotografii z danego tematu
  const helpCatLower = String(item.category || '').toLowerCase();
  if (item.type === 'help' || helpCatLower === 'cc pomoc' || helpCatLower === 'cc help') {
    const helpImg = ensureSocialTopicGraphicSync(item, rootDir);
    if (helpImg && fs.existsSync(helpImg)) return helpImg;
  }

  const resolveCandidate = (rawPath) => {
    if (!rawPath) return null;
    const cleanPath = rawPath.replace(/^https?:\/\/[^\/]+\//i, '').replace(/^\/+/, '');
    const p1 = path.join(rootDir, cleanPath);
    if (fs.existsSync(p1)) return p1;
    if (path.isAbsolute(rawPath) && fs.existsSync(rawPath)) return rawPath;
    return null;
  };

  // 1. Obsługa zdalnych URL (pobranie do lokalnego cache data/.image_cache)
  const remoteUrl = (typeof item.image === 'string' && item.image.startsWith('http'))
    ? item.image
    : ((typeof item.imageUrl === 'string' && item.imageUrl.startsWith('http')) ? item.imageUrl : null);

  if (remoteUrl) {
    const slug = (item.url ? item.url.split('/').filter(Boolean).pop() : 'remote_img').replace(/[^a-zA-Z0-9_-]/g, '_') + '.jpg';
    const cacheDir = path.join(rootDir, 'data', '.image_cache');
    if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });
    const cacheFile = path.join(cacheDir, slug);
    if (accept(cacheFile) && fs.statSync(cacheFile).size > 1000) {
      return cacheFile;
    }
    try {
      execSync(`curl.exe -s -L -o "${cacheFile}" "${remoteUrl}"`, { timeout: 10000 });
      if (accept(cacheFile) && fs.statSync(cacheFile).size > 1000) {
        return cacheFile;
      }
    } catch (e) {}
  }

  // 2. Bezpośrednia ścieżka do grafiki w obiekcie
  if (item.image) {
    const p = accept(resolveCandidate(item.image));
    if (p) return p;
  }
  if (item.imageUrl) {
    const p = accept(resolveCandidate(item.imageUrl));
    if (p) return p;
  }

  // 2. Dopasowanie ze sluga artykułu lub modułu
  const slug = item.url ? item.url.split('/').filter(Boolean).pop() : '';
  if (slug) {
    const candidateFiles = [
      path.join(rootDir, 'images', 'news', `art-${slug}.jpg`),
      path.join(rootDir, 'images', 'news', `${slug}.jpg`),
      path.join(rootDir, 'images', 'news', `art-${slug}.png`),
      path.join(rootDir, 'images', 'news', `${slug}.png`),
      path.join(rootDir, 'images', `${slug}.jpg`),
      path.join(rootDir, 'images', `${slug}.png`)
    ];
    for (const cand of candidateFiles) {
      const p = accept(cand);
      if (p) return p;
    }
  }

  // 3. Dopasowanie po kategorii / kontekście
  if (item.type === 'verse' || pathLower.includes('werset-dnia') || titleLower.includes('werset')) {
    const generatedVerseImg = ensureVerseGraphicSync(item, rootDir);
    if (generatedVerseImg && fs.existsSync(generatedVerseImg)) return generatedVerseImg;
    const p1 = accept(path.join(rootDir, 'images', 'player', 'sidebar-verse-bg.jpg'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'images', 'player', 'verse-pure-bg.jpg'));
    if (p2) return p2;
    const p3 = accept(path.join(rootDir, 'images', 'news', 'art-rdz15-abram-gwiazdy.jpg'));
    if (p3) return p3;
  }
  if (cleanPathLower === '/vod' || pathLower.startsWith('/vod/') || item.type === 'vod' || titleLower.includes('kino vod')) {
    const vodSeed = Number.isInteger(options?.vodRotationIndex) ? options.vodRotationIndex : null;
    const vodImg = accept(pickOfficialVodGraphic(rootDir, vodSeed));
    if (vodImg) return vodImg;
  }
  if (pathLower.includes('01-pismo-swiete') || (titleLower.includes('pismo święte') && pathLower.includes('kursy'))) {
    const p = accept(path.join(rootDir, 'images', 'news', 'art-kraj-czytelnictwo-biblii-polska-2026.jpg'));
    if (p) return p;
  }
  if (pathLower.includes('kursy/apokalipsa')) {
    const cleanApoPath = pathLower.replace(/\/+$/, '');
    if (cleanApoPath.endsWith('/kursy/apokalipsa')) {
      const p = accept(path.join(rootDir, 'images', 'courses', 'apokalipsa', 'banner-promo.jpg'));
      if (p) return p;
    }
    const topicImg = ensureSocialTopicGraphicSync(item, rootDir);
    if (topicImg && fs.existsSync(topicImg)) return topicImg;
  }
  if (pathLower.startsWith('/biblioteka') || cleanPathLower === '/bibleaudio-global') {
    const topicImg = ensureSocialTopicGraphicSync(item, rootDir);
    if (topicImg && fs.existsSync(topicImg)) return topicImg;
  }
  if (pathLower.includes('biblia-audio') || titleLower.includes('rodzaju')) {
    const p = accept(path.join(rootDir, 'biblia-audio', 'assets', 'rodzaju-hero.jpg'));
    if (p) return p;
  }
  const kursy28Match = pathLower.match(/\/kursy\/(\d{2})-/);
  if (kursy28Match) {
    const padNum = kursy28Match[1];
    const numNoPad = String(parseInt(padNum, 10));
    const pPng = accept(path.join(rootDir, 'images', 'lessons', `${numNoPad}.png`));
    const pWebp = accept(path.join(rootDir, 'images', 'lessons', `lesson-${padNum}.webp`));
    const pAltWebp = accept(path.join(rootDir, 'images', 'lessons', `${numNoPad}.webp`));
    if (pPng) return pPng;
    if (pWebp) return pWebp;
    if (pAltWebp) return pAltWebp;
  }
  if (pathLower.includes('akademia') || pathLower.includes('kurs')) {
    const dayMatch = pathLower.match(/dzien-(\d+)/);
    if (dayMatch) {
      const dayNum = dayMatch[1];
      const dailyDir = path.join(rootDir, 'images', 'academy', 'daily');
      if (fs.existsSync(dailyDir)) {
        const found = fs.readdirSync(dailyDir).find(f => f.startsWith(`kc_day_${dayNum}_`) && (f.endsWith('.jpg') || f.endsWith('.png')));
        if (found) {
          const p = accept(path.join(dailyDir, found));
          if (p) return p;
        }
      }
    }
    const p1 = accept(path.join(rootDir, 'images', 'academy', 'z_biblia_za_pan_brat_hero.jpg'));
    if (p1) return p1;
    const p = accept(path.join(rootDir, 'images', 'news', 'art-z-biblia-za-pan-brat-dzien-31-bog-obrocil-to-w-dobro.jpg'));
    if (p) return p;
  }
  if (pathLower.includes('mojabiblia')) {
    const topicImg = ensureSocialTopicGraphicSync(item, rootDir);
    if (topicImg && fs.existsSync(topicImg)) return topicImg;
  }
  if (pathLower.includes('biblijneuwielbienie') || pathLower.includes('biblijne-uwielbienie') || titleLower.includes('biblijne uwielbienie')) {
    const p1 = accept(path.join(rootDir, 'images', 'biblijne-uwielbienie', 'uwielbienie-w-blasku-krzyza-live.png'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'images', 'biblijne-uwielbienie', 'uwielbienie-w-blasku-krzyza-live.webp'));
    if (p2) return p2;
    const p3 = accept(path.join(rootDir, 'Logo_Biblia_Spiewana.jpg'));
    if (p3) return p3;
  }
  if (pathLower.includes('biblia') || titleLower.includes('biblia') || titleLower.includes('pismo święte')) {
    const p1 = accept(path.join(rootDir, 'images', 'ogloszenia-biblia-gdanska.jpg'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'images', 'news', 'art-kraj-czytelnictwo-biblii-polska-2026.jpg'));
    if (p2) return p2;
    const p3 = accept(path.join(rootDir, 'images', 'survival', 'filar-07-biblia.jpg'));
    if (p3) return p3;
  }
  if (pathLower.includes('mapa')) {
    const p1 = accept(path.join(rootDir, 'assets', 'mapa', 'planeta-poster.jpg'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'images', 'mapa-bg-earth.jpg'));
    if (p2) return p2;
  }
  if (pathLower.includes('cclite') || titleLower.includes('cclite')) {
    const p1 = accept(path.join(rootDir, 'reklamy', 'cclite.pl.png'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'reklamy', 'cclite.pl.webp'));
    if (p2) return p2;
  }
  if (pathLower.includes('skins') || pathLower.includes('skin')) {
    const p1 = accept(path.join(rootDir, 'assets', 'skin-earth.png'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'assets', 'skins', 'skin-earth-v2.webp'));
    if (p2) return p2;
  }
  if (pathLower.includes('badz-blisko')) {
    const p = accept(path.join(rootDir, 'badz-blisko', 'swiatlo.png'));
    if (p) return p;
  }
  if (pathLower.includes('rozwiaz')) {
    const p = accept(path.join(rootDir, 'rozwiaz-problem', 'assets', 'og-rozwiaz-problem.jpg'));
    if (p) return p;
  }
  if (pathLower.includes('arkoffire') || pathLower.includes('ark-of-fire') || pathLower.includes('ark_of_fire')) {
    const p = accept(path.join(rootDir, 'ArkOfFire', 'assets', 'ark-of-fire-hero.webp'));
    if (p) return p;
  }
  if (pathLower.includes('the-journal') || pathLower.includes('journal')) {
    const p1 = accept(path.join(rootDir, 'the-journal', 'assets', 'the-journal.png'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'the-journal', 'assets', 'pamietnik.png'));
    if (p2) return p2;
  }
  if (pathLower.includes('topten')) {
    const p1 = accept(path.join(rootDir, 'topTEN', 'assets', 'wspieramto-banner.png'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'images', 'brand', 'topten-logo.png'));
    if (p2) return p2;
  }
  if (pathLower.includes('mariusz')) {
    const p1 = accept(path.join(rootDir, 'avatar_mariusz.jpg'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'avatar_mariusz_sds.jpg'));
    if (p2) return p2;
    const p3 = accept(path.join(rootDir, 'images', 'team', 'mariusz-duszpasterz.jpg'));
    if (p3) return p3;
  }
  if (pathLower.includes('studium') || titleLower.includes('studio dobrego słowa') || titleLower.includes('sds')) {
    if (pathLower.endsWith('/studium') || pathLower.endsWith('/studium.html')) {
      const p1 = accept(path.join(rootDir, 'images', 'courses', 'apokalipsa', 'banner-promo.jpg'));
      if (p1) return p1;
      const p2 = accept(path.join(rootDir, 'avatar_mariusz_sds.jpg'));
      if (p2) return p2;
    }
    const topicImg = ensureSocialTopicGraphicSync(item, rootDir);
    if (topicImg && fs.existsSync(topicImg)) return topicImg;
  }
  if (pathLower.includes('/ewa') || pathLower.includes('ewa.') || /\b(ewa|ewy|ewie|ewę)\b/i.test(titleLower) || titleLower.includes('cc women')) {
    const p1 = accept(path.join(rootDir, 'images', 'news', 'art-ewa-cc-women.jpg'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'Ewa', 'assets', 'ewa-hero.webp'));
    if (p2) return p2;
    const p3 = accept(path.join(rootDir, 'Ewa', 'assets', 'cc-women.png'));
    if (p3) return p3;
  }
  if (pathLower.includes('/mess') || titleLower.includes('lumimess') || titleLower.includes('lumi mess')) {
    const p = accept(path.join(rootDir, 'images', 'chat', 'lumi-mess-bg.webp'));
    if (p) return p;
  }
  if (pathLower.includes('global') || titleLower.includes('global')) {
    const p1 = accept(path.join(rootDir, 'images', 'search', 'global-radio.jpg'));
    if (p1) return p1;
  }
  if (pathLower.includes('lumina') && !pathLower.includes('cezary') && !pathLower.includes('wioletta')) {
    const p1 = accept(path.join(rootDir, 'images', 'kultura', 'card-lumina.jpg'));
    if (p1) return p1;
  }
  if (pathLower.includes('lumina') || pathLower.includes('cezary') || pathLower.includes('wioletta')) {
    const p = accept(path.join(rootDir, 'images', 'brand', 'cezary-wioletta-radiocc.jpg'));
    if (p) return p;
  }
  if (pathLower.includes('/music') || pathLower.includes('music') || titleLower.includes('cc music') || titleLower.includes('muzyka chrześcijańska')) {
    const p1 = accept(path.join(rootDir, 'images', 'player', 'art-chan-muzyka.jpg'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'images', 'player', 'popular-muzyka-uwielbienie.jpg'));
    if (p2) return p2;
    const p3 = accept(path.join(rootDir, 'images', 'player', 'art-worship.jpg'));
    if (p3) return p3;
  }
  if (pathLower.includes('gerald-welch') || titleLower.includes('gerald welch')) {
    const p = accept(path.join(rootDir, 'images', 'news', 'art-gerald-welch-the-call.jpg'));
    if (p) return p;
  }
  if (pathLower.includes('worship') || titleLower.includes('worship')) {
    const p1 = accept(path.join(rootDir, 'worship_bg.jpg'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'images', 'player', 'art-worship.jpg'));
    if (p2) return p2;
    const p3 = accept(path.join(rootDir, 'images', 'biblijne-uwielbienie', 'worship-cross-fullscreen.jpg'));
    if (p3) return p3;
  }
  if (pathLower.includes('cctv24') || titleLower.includes('cctv24')) {
    const p1 = accept(path.join(rootDir, 'tv24 CC.png'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'tv24_master_live.png'));
    if (p2) return p2;
  }
  if (pathLower.includes('player') || pathLower.includes('/radio') || pathLower.includes('muzyka')) {
    const p = accept(path.join(rootDir, 'images', 'player', 'art-worship.jpg'));
    if (p) return p;
  }
  if (pathLower.includes('ambientsleep') || pathLower.includes('ambient') || titleLower.includes('ambient')) {
    const p1 = accept(path.join(rootDir, 'ambient_hero.jpg'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'ambient_hero.webp'));
    if (p2) return p2;
    const p3 = accept(path.join(rootDir, 'ambient_logo.jpg'));
    if (p3) return p3;
  }
  if (pathLower.includes('holistyczny') || titleLower.includes('murawski')) {
    const p = accept(path.join(rootDir, 'avatar_pawel_murawski.jpg'));
    if (p) return p;
  }
  if (pathLower.includes('heatfix') || titleLower.includes('heatfix')) {
    const p = accept(path.join(rootDir, 'images', 'ogloszenia-premier-heatfix.jpg'));
    if (p) return p;
  }
  if (pathLower.includes('podcast') || titleLower.includes('podcast')) {
    const p1 = accept(path.join(rootDir, 'images', 'podcasts', 'hero-podcasts.jpg'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'assets', 'podcasts', 'hero-podcasts.jpg'));
    if (p2) return p2;
  }
  if (pathLower.includes('dobroc') || titleLower.includes('dobroć') || titleLower.includes('dobroc')) {
    const p = accept(path.join(rootDir, 'images', 'news', 'art-dobroc-nie-jest-slaboscia-7-decyzji-ktore-zmieniaja-relacje.jpg'));
    if (p) return p;
  }
  if (pathLower.includes('epafraz') || titleLower.includes('epafraz')) {
    const p = accept(path.join(rootDir, 'tv_epafraz_thumb.png'));
    if (p) return p;
  }
  if (pathLower.includes('spiritualsounds') || titleLower.includes('spiritual sounds')) {
    const p1 = accept(path.join(rootDir, 'SpiritualSounds', 'img', 'ss-og-1200x630.jpg'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'SpiritualSounds', 'img', 'ss-emblem-720.webp'));
    if (p2) return p2;
  }
  if (pathLower.includes('/tv') || pathLower.includes('smart-tv') || titleLower.includes('smart tv') || titleLower.includes('telewizja') || pathLower.includes('/program')) {
    const p1 = accept(path.join(rootDir, 'tv24 CC.png'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'tv24_master_live.png'));
    if (p2) return p2;
    const p3 = accept(path.join(rootDir, 'tlo_tv_live2.png'));
    if (p3) return p3;
    const p4 = accept(path.join(rootDir, 'images', 'kultura', 'card-live.webp'));
    if (p4) return p4;
  }

  if (pathLower.includes('/holos') || titleLower.includes('holos')) {
    const p1 = accept(path.join(rootDir, 'images', 'holos', 'holos_emblem.jpg'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'images', 'holos', 'holos_hero_bg.jpg'));
    if (p2) return p2;
  }

  if (pathLower.includes('/ziu') || titleLower.includes('ccn ziu') || titleLower.includes('atlas ziół')) {
    const p1 = accept(path.join(rootDir, 'images', 'news', 'art-ccn-ziu-zdrowie-atlas-ziol.jpg'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'images', 'holos', 'holos_health.jpg'));
    if (p2) return p2;
  }

  if (pathLower.includes('/kalendarz') || titleLower.includes('kalendarz 2027')) {
    const p1 = accept(path.join(rootDir, 'og-kalendarz-v2.jpg'));
    if (p1) return p1;
    const p2 = accept(path.join(rootDir, 'og-kalendarz-2027.png'));
    if (p2) return p2;
  }

  // 4. Grafika założycieli wyłącznie dla tematów autorskich; w przeciwnym razie dedykowana karta tematyczna 16:9
  const founderFallback = accept(path.join(rootDir, 'images', 'brand', 'cezary-wioletta-radiocc.jpg'));
  if (founderFallback) return founderFallback;

  const generatedTopicImg = ensureSocialTopicGraphicSync(item, rootDir);
  if (generatedTopicImg && fs.existsSync(generatedTopicImg)) return generatedTopicImg;

  return null;
}

function normalizeCandidateKey(rawUrl = '') {
  try {
    const u = new URL(String(rawUrl || ''), 'https://polskieradio.cc');
    u.hash = '';
    const p = u.pathname.replace(/\/+$/, '').replace(/\.html$/i, '') || '';
    return `${u.origin}${p}${u.search}`.toLowerCase();
  } catch {
    return String(rawUrl || '').trim().toLowerCase().replace(/\/+$/, '').replace(/\.html$/i, '');
  }
}

// Baza treści całego ekosystemu Christian Culture
function getAllEcosystemCandidates() {
  const candidates = [];
  const seenUrls = new Set();

  function addCandidate(item) {
    if (!item.url) return;
    const canonicalKey = normalizeCandidateKey(item.url);
    if (seenUrls.has(canonicalKey)) return;

    // Zasada L0 (18.11.2026): zakaz promowania prywatnych profili LUMINA w social media
    let urlPathname = '';
    try {
      urlPathname = new URL(item.url, 'https://polskieradio.cc').pathname.toLowerCase();
    } catch (e) {
      urlPathname = (item.url || '').toLowerCase();
    }
    const isPrivateLuminaProfile =
      /\/lumina\.[^/]+/i.test(urlPathname) ||
      /\/lumina-profile(\.html)?$/i.test(urlPathname) ||
      /^\/(mariusz|jolawojcik|andrzejthiel|pawelmurawski|zofiadudek|magdalena|wiolettarogowska)(\.html)?\/?$/i.test(urlPathname);
    if (isPrivateLuminaProfile) {
      return;
    }

    const textToCheck = ((item.title || '') + ' ' + (item.url || '') + ' ' + (item.tag || '') + ' ' + (item.image || '') + ' ' + (item.imageUrl || '') + ' ' + (item.lead || '')).toLowerCase();

    // Blokada dokumentów prawnych, regulaminów i wycofanych przekierowań (np. snadaniowa-live.html -> cctv24-worship)
    const isLegalPolicyUrl =
      urlPathname.includes('regulamin') ||
      urlPathname.includes('polityka-prywatnosci') ||
      urlPathname.includes('polityka_prywatnosci') ||
      urlPathname.includes('privacy-policy') ||
      urlPathname === '/privacy';
    const isLegalOrPolicy =
      isLegalPolicyUrl ||
      (item.type !== 'help' &&
        (textToCheck.includes('regulamin') ||
          textToCheck.includes('polityka prywatności') ||
          textToCheck.includes('privacy')));
    if (isLegalOrPolicy || (item.url || '').toLowerCase().includes('snadaniowa-live')) {
      return;
    }

    // Blokada rocznicowa (Dyrektywa Dowódcy 01.11.2026):
    // Artykuły o Dniu Reformacji i Marcinie Lutrze publikowane wyłącznie w rocznicę (31 października).
    const isReformation = textToCheck.includes('reformacj') || textToCheck.includes('luter') || textToCheck.includes('lutr') || textToCheck.includes('95-tez');
    const isHalloween = textToCheck.includes('halloween') || textToCheck.includes('31 października') || textToCheck.includes('31 pazdziernika');
    if (isHalloween) {
      const today = new Date();
      const isOctober = today.getMonth() === 9;
      const isHalloweenPeriod = isOctober && today.getDate() >= 24 && today.getDate() <= 31;
      if (!isHalloweenPeriod) {
        return; // Pomiń poza okresem 24–31 października
      }
    }
    if (isReformation) {
      const today = new Date();
      const isAnniversaryDay = today.getMonth() === 9 && today.getDate() === 31; // 31 października (miesiące 0-11: 9 = październik)
      if (!isAnniversaryDay) {
        return; // Pomiń poza rocznicą 31 października
      }
    }

    seenUrls.add(canonicalKey);
    candidates.push(item);
  }

  // 1. KSIĄŻKI CEZAREGO ROGOWSKIEGO I WIOLETTY ROGOWSKIEJ
  const books = [
    {
      title: 'Książka: Pokonać Goliata — Cezary Rogowski. Twoja walka, Boże zwycięstwo',
      lead: '„Nie mierz problemu swoimi siłami, lecz mierz go potęgą Boga, który powołał cię do zwycięstwa.” Bestseller o pokonywaniu życiowych olbrzymów w oparciu o wierność Słowu Bożemu.',
      url: 'https://polskieradio.cc/pokonac-goliata',
      image: 'images/news/art-pokonac-goliata.jpg',
      category: 'Książki',
      type: 'book',
      tag: '#PokonacGoliata'
    },
    {
      title: 'Książka: Kod Źródłowy Duszy — Cezary Rogowski. Biblijna tożsamość i sens istnienia',
      lead: '„Twoja tożsamość nie została zapisana przez opinię świata ani algorytmy, lecz przez Stwórcę, który utkał cię w łonie matki.” Głęboka teologiczna podróż do źródeł ludzkiego ducha.',
      url: 'https://polskieradio.cc/news/kod-zrodlowy-duszy-jak-zresetowac-wewnetrzny-system-i-odrzucic-falszywy-blysk-sukcesu',
      image: 'images/news/art-kod-zrodlowy.jpg',
      category: 'Książki',
      type: 'book',
      tag: '#KodZrodlowyDuszy'
    },
    {
      title: 'Książka: U boku Diabła — Cezary Rogowski. Anatomia duchowej walki i zwycięstwa',
      lead: '„Największym sukcesem wroga jest przekonanie człowieka, że walka duchowa to tylko mit. Słowo Boże obnaża każdą strategię ciemności i daje oręż zwycięstwa w Chrystusie.”',
      url: 'https://polskieradio.cc/u-boku-diabla',
      image: 'assets/u-boku-diabla-og.jpg',
      category: 'Książki',
      type: 'book',
      tag: '#UbokuDiabla'
    },
    {
      title: 'Książka: Prawda Bez Filtra — Cezary Rogowski. Bezkompromisowe chrześcijaństwo',
      lead: '„Prawda Boża nie potrzebuje retuszu współczesnej poprawności. Tylko bezkompromisowa Ewangelia ma moc uwalniać z sideł zakłamania.”',
      url: 'https://polskieradio.cc/prawda-bez-filtra',
      image: 'images/news/art-prawda-bez-filtra.jpg',
      category: 'Książki',
      type: 'book',
      tag: '#PrawdaBezFiltra'
    },
    {
      title: 'Książka: Bóg jest MIŁOŚCIĄ? — Cezary Rogowski. Powieść dialogowa o charakterze Boga',
      lead: 'Wieczorami, przy otwartej Biblii, młody człowiek i Mistrz stawiają 38 najtrudniejszych pytań o charakter Boga. Czytaj online, słuchaj lektora lub pobierz za darmo!',
      url: 'https://polskieradio.cc/bog-jest-miloscia',
      image: 'assets/bog-jest-miloscia-og.jpg',
      category: 'Książki',
      type: 'book',
      tag: '#BogJestMiloscia'
    },
    {
      title: 'Półka z Książkami: Cezary Rogowski — Oficjalna Biblioteka Autorska',
      lead: 'Kompletny zbiór książek, powieści i publikacji formacyjnych Cezarego Rogowskiego. Czytaj online, słuchaj audiobooków i pobieraj bezpłatnie w ekosystemie CC.',
      url: 'https://polskieradio.cc/ksiazki-autora',
      image: 'assets/ksiazki-autora-og.jpg',
      category: 'Książki',
      type: 'book',
      tag: '#KsiazkiAutora'
    }
  ];
  for (const b of books) addCandidate(b);

  // 2. WERSET DNIA — 365 UNIKALNYCH WERSETÓW UBG (ZERO POWTÓRZEŃ)
  // Wczytujemy pełną bazę 365 wersetów z werset_dnia_365_ubg.json z priorytetem bieżącego dnia roku
  if (fs.existsSync(VERSES_365_PATH)) {
    try {
      const versesData = JSON.parse(fs.readFileSync(VERSES_365_PATH, 'utf8'));
      if (Array.isArray(versesData.verses)) {
        // Oblicz bieżący dzień roku (1-365)
        const now = new Date();
        const startOfYear = new Date(now.getFullYear(), 0, 0);
        const dayOfYear = Math.max(1, Math.min(365, Math.floor((now - startOfYear) / (1000 * 60 * 60 * 24))));

        // Sortowanie rotacyjne: dzisiejszy dzień roku na czele, a po nim kolejne
        const sortedVerses = [...versesData.verses].sort((a, b) => {
          const distA = (a.day - dayOfYear + 365) % 365;
          const distB = (b.day - dayOfYear + 365) % 365;
          return distA - distB;
        });

        for (const v of sortedVerses) {
          const cleanHook = (v.hook || '').replace(/[\.\?!]+$/, '').trim();
          addCandidate({
            day: v.day,
            reference: v.reference,
            text: v.text,
            theme: v.theme || '',
            hook: v.hook || '',
            title: `Werset Dnia: „${cleanHook}” (${v.reference}, UBG)`,
            lead: `„${v.text}” (${v.reference}, UBG)`,
            url: `https://polskieradio.cc/werset-dnia?day=${v.day}`,
            image: getVerseGraphicRelativePath(v, ROOT), // dedykowana wygenerowana grafika tematyczna dla każdego wersetu
            category: 'Werset Dnia',
            type: 'verse',
            tag: '#WersetDnia'
          });
        }
      }
    } catch (e) {
      console.warn('[WARN] Błąd wczytywania bazy 365 wersetów:', e.message);
    }
  }

  // Dodatkowe historyczne wersety z dedykowanymi grafikami
  const legacyVerses = [
    {
      title: 'Werset Dnia: „Ty jesteś Bogiem, który mnie widzi” (Rdz 16:13, UBG)',
      lead: '„I nazwała PANA, który mówił do niej: Ty jesteś Bogiem, który mnie widzi. Powiedziała bowiem: Czyż tu nie spoglądałam na tego, który widzi mnie?” (Rdz 16:13)',
      url: 'https://polskieradio.cc/mojabiblia?ref=GEN.16.13',
      image: 'images/news/art-rdz16-17-hagar-el-roi.jpg',
      category: 'Werset Dnia',
      type: 'verse',
      tag: '#WersetDnia'
    },
    {
      title: 'Werset Dnia: „Spójrz teraz na niebo i policz gwiazdy...” (Rdz 15:5, UBG)',
      lead: '„Spójrz teraz na niebo i policz gwiazdy, jeśli będziesz mógł je policzyć; i powiedział mu: Takie będzie twoje potomstwo.” (Rdz 15:5, UBG)',
      url: 'https://polskieradio.cc/mojabiblia?ref=GEN.15.5',
      image: 'images/news/art-rdz15-abram-gwiazdy.jpg',
      category: 'Werset Dnia',
      type: 'verse',
      tag: '#WersetDnia'
    },
    {
      title: 'Werset Dnia: „Czy Sędzia całej ziemi nie postąpi sprawiedliwie?” (Rdz 18:25, UBG)',
      lead: '„Niech to będzie dalekie od ciebie, by zabić sprawiedliwego z niegodziwym (...) Czy Sędzia całej ziemi nie postąpi sprawiedliwie?” (Rdz 18:25, UBG)',
      url: 'https://polskieradio.cc/mojabiblia?ref=GEN.18.25',
      image: 'images/news/art-rdz18-mamre-wstawiennictwo.jpg',
      category: 'Werset Dnia',
      type: 'verse',
      tag: '#WersetDnia'
    },
    {
      title: 'Werset Dnia: „Pamiętaj o dniu szabatu, aby go święcić” (Wj 20:8, UBG)',
      lead: '„Pamiętaj o dniu szabatu, aby go święcić. Sześć dni będziesz pracował, ale siódmy dzień jest szabatem PANA.” (Wj 20:8-10, UBG)',
      url: 'https://polskieradio.cc/prawo/dziesiec-przykazan-bozych-biblia-jakub-wujek-bjw-dekalog',
      image: 'images/news/art-dekalog-dziesiec-przykazan-wujek.jpg',
      category: 'Werset Dnia',
      type: 'verse',
      tag: '#Dekalog'
    },
    {
      title: 'Werset Dnia: „Wy myśleliście o złu przeciwko mnie, ale Bóg obrócił to w dobro” (Rdz 50:20, UBG)',
      lead: '„Wy wprawdzie myśleliście o złu przeciwko mnie, ale Bóg obrócił to w dobro, by zachować przy życiu liczny lud.” (Rdz 50:20, UBG)',
      url: 'https://polskieradio.cc/akademia/kurscodzienny/dzien-31',
      image: 'images/news/art-z-biblia-za-pan-brat-dzien-31-bog-obrocil-to-w-dobro.jpg',
      category: 'Werset Dnia',
      type: 'verse',
      tag: '#WersetDnia'
    }
  ];
  for (const v of legacyVerses) addCandidate(v);

  // 3. MUZYKA, PORTALE MUZYCZNE & YOUTUBE
  const musicItems = [
    {
      title: 'topTEN — Oficjalna Lista Przebojów i Notowania Muzyki Chrześcijańskiej',
      lead: 'Oficjalne notowania muzyki chrześcijańskiej Polskiego Radia CC. Cotygodniowe zestawienie, głosowanie na utwory i wsparcie artystów w programie wspieramTO.',
      url: 'https://polskieradio.cc/topTEN',
      image: 'topTEN/assets/wspieramto-banner.png',
      category: 'Notowania & Muzyka',
      type: 'music',
      tag: '#topTEN'
    },
    {
      title: 'Nowość Muzyczna: Cezary Rogowski — Cokolwiek na świecie (Rz 8:38-39 / CC Men)',
      lead: 'Cezary Rogowski — Cokolwiek na świecie (Rz 8:38-39). Premiera utworu z tekstem w odtwarzaczu CC Men.',
      url: 'https://polskieradio.cc/CezaryRogowski',
      image: 'images/cezaryrogowski/cezary-hero.jpg',
      category: 'Muzyka & Wizytówka',
      type: 'music',
      tag: '#CCMen'
    },
    {
      title: 'Nowość Muzyczna: Gerald Welch — THE CALL. Głębokie uwielbienie w Polskim Radiu CC',
      lead: 'Premiera utworu Geralda Welcha „The Call”. Posłuchaj przejmującego chrześcijańskiego uwielbienia i poznaj historię utworu w recenzji muzycznej CCN News.',
      url: 'https://polskieradio.cc/news/gerald-welch-the-call',
      image: 'images/news/art-gerald-welch-the-call.jpg',
      category: 'Muzyka',
      type: 'music',
      tag: '#CCNMuzyka'
    },
    {
      title: 'Polskie Radio CC — Odtwarzacz Muzyki Chrześcijańskiej Spotify-Style & Transmisje 24/7',
      lead: 'Nowoczesny odtwarzacz: krystaliczny dźwięk HD, teksty pieśni, nocny kanał Ambient Sleep oraz codzienne rozważania wprost w Twojej przeglądarce.',
      url: 'https://polskieradio.cc/player',
      image: 'images/player/art-worship.jpg',
      category: 'Radio & Muzyka',
      type: 'music',
      tag: '#PolskieRadioCC'
    },
    {
      title: 'Kino Chrześcijańskie VOD — Dobre Kino 24/7 i bezpłatne filmy z polskim lektorem',
      lead: 'Oglądaj bezpłatnie pełnometrażowe filmy fabularne, ekranizacje biblijne i poruszające dramaty wiary z polskim lektorem w Kinie VOD Christian Culture.',
      url: 'https://polskieradio.cc/vod',
      image: OFFICIAL_VOD_SOCIAL_GRAPHICS[0],
      category: 'Kino VOD',
      type: 'vod',
      tag: '#KinoVOD'
    },
    {
      title: 'Kanał Transmisyjny: Biblia Śpiewana Live — Słowo Boże ubrane w natchnioną muzykę',
      lead: 'Całodobowy kanał radiowo-wizualny z natchnionymi Psalmami i pieśniami biblijnymi. Ukojenie, pokój i skupienie na Bożej obecności o każdej porze dnia i nocy.',
      url: 'https://polskieradio.cc/biblia-spiewana',
      image: 'Logo_Biblia_Spiewana.jpg',
      category: 'Muzyka',
      type: 'music',
      tag: '#BibliaSpiewana'
    }
  ];
  for (const m of musicItems) addCandidate(m);

  // 4. SPOŁECZNOŚĆ LUMINA & PARTNERZY (bez prywatnych profili LUMINA — decyzja L0 18.11.2026)
  const profiles = [
    {
      title: 'Studio Dobrego Słowa — Cykl „Apokalipsa: Księga Nadziei”',
      lead: 'Systematyczne studium biblijnych proroctw Księgi Apokalipsy w cyklu „Apokalipsa: Księga Nadziei” realizowanym w Studio Dobrego Słowa. Oglądaj wykłady i badaj Pismo Święte werset po wersecie.',
      url: 'https://polskieradio.cc/kursy/apokalipsa/',
      image: 'images/courses/apokalipsa/banner-promo.jpg',
      category: 'Studio Dobrego Słowa',
      type: 'course',
      tag: '#StudioDobregoSlowa'
    },
    {
      title: 'LUMINA — Wolna od Algorytmów Przestrzeń Społeczności Chrześcijańskiej',
      lead: 'Dołącz do chrześcijańskiego portalu społecznościowego LUMINA. Dziel się wersetami, modlitwami, świadectwami i twórz wartościowe relacje w czystym środowisku.',
      url: 'https://polskieradio.cc/lumina-tablica',
      image: 'images/kultura/card-lumina.jpg',
      category: 'Społeczność',
      type: 'profile',
      tag: '#Lumina'
    }
  ];
  for (const p of profiles) addCandidate(p);

  // 5. NAJWAŻNIEJSZE DEDYKOWANE MODUŁY EKOSYSTEMU CC
  const coreModules = [
    {
      title: 'Ark of Fire — Chrześcijański Rock i Metal z Holandii w Polskim Radiu CC',
      lead: 'Oficjalna wizytówka artysty: potężne brzmienie, świadectwo wiary w Jezusa Chrystusa, przejrzystość AI i utwór It Is Finished.',
      url: 'https://polskieradio.cc/ArkOfFire/pl/',
      image: 'ArkOfFire/assets/ark-of-fire-hero.webp',
      category: 'Wizytówka & Rock',
      type: 'music',
      tag: '#ArkOfFire'
    },
    {
      title: 'THE JOURNAL — 90-Dniowy Przewodnik Rozwoju Osobistego i Wiary',
      lead: 'Zatrzymaj się na 5 minut dziennie. 90 dni, 9 etapów formacji, karta codzienna, bezpłatny pamiętnik PDF i pytania wieczorne.',
      url: 'https://polskieradio.cc/the-journal',
      image: 'the-journal/assets/the-journal.png',
      category: 'THE JOURNAL',
      type: 'module',
      tag: '#TheJournal'
    },
    {
      title: 'Rozwiąż problem: Rzuć palenie w 14 dni — Praktyczny kurs chrześcijański',
      lead: 'Nowy moduł w ekosystemie: 14 lekcji, plan na głód nikotynowy, podsumowanie audio i wolność w Chrystusie.',
      url: 'https://polskieradio.cc/rozwiaz-problem',
      image: 'rozwiaz-problem/assets/og-rozwiaz-problem.jpg',
      category: 'Kurs & Wolność',
      type: 'course',
      tag: '#RozwiazProblem'
    },
    {
      title: 'Bądź Blisko: 7 Dni ze Słowem — Spotkania ze Słowem dające pokój',
      lead: 'Siedem krótkich spotkań ze Słowem, które pomagają odnaleźć spokój i zrobić dobry krok. Prosty, bezpłatny plan biblijny Christian Culture.',
      url: 'https://polskieradio.cc/badz-blisko',
      image: 'badz-blisko/swiatlo.png',
      category: 'Słowo Boże',
      type: 'module',
      tag: '#BadzBlisko'
    },
    {
      title: 'Akademia Biblijna: Z Biblią za Pan Brat — Dzień 46 (Wj 16:1–36): Manna z nieba i świętość szabatu — Boże zaopatrzenie na pustyni',
      lead: 'Dzień 46 (14 listopada 2026): Próba zaufania na pustyni Sin, cud manny z nieba jako chleb powszedni, podwójna porcja w szósty dzień i dar odpocznienia w szabacie.',
      url: 'https://polskieradio.cc/akademia/kurscodzienny/dzien-46',
      image: 'images/academy/daily/kc_day_46_manna_z_nieba_chleb_zycia.jpg',
      category: 'Akademia Biblijna',
      type: 'module',
      tag: '#KursCodzienny'
    },
    {
      title: 'Akademia Biblijna: Z Biblią za Pan Brat — Dzień 45 (Wj 15:1–27): Pieśń zwycięstwa i gorzkie wody Mara — PAN twoim Lekarzem',
      lead: 'Dzień 45 (13 listopada 2026): Triumfalna pieśń Mojżesza i Miriam po wyjściu z morza, cud uzdrowienia gorzkich wód Mara i objawienie Boga jako Jahwe Rafa.',
      url: 'https://polskieradio.cc/akademia/kurscodzienny/dzien-45',
      image: 'images/academy/daily/kc_day_45_piesn_zwyciestwa_miriam_mara.jpg',
      category: 'Akademia Biblijna',
      type: 'module',
      tag: '#KursCodzienny'
    },
    {
      title: 'Akademia Biblijna: Z Biblią za Pan Brat — Dzień 44 (Wj 14:1–31): Przejście przez Morze Czerwone — PAN będzie za was walczył',
      lead: 'Dzień 44 (13 listopada 2026): Dramatyczna pułapka nad Morzem Czerwonym, pościg rydwanów faraona, słup obłoku chroniący Izraela i cudowne rozstąpienie wód.',
      url: 'https://polskieradio.cc/akademia/kurscodzienny/dzien-44',
      image: 'images/academy/daily/kc_day_44_przejscie_przez_morze_czerwone.jpg',
      category: 'Akademia Biblijna',
      type: 'module',
      tag: '#KursCodzienny'
    },
    {
      title: 'Akademia Biblijna: Z Biblią za Pan Brat — Dzień 43 (Wj 12:37–13:22): Wyjście z Egiptu — Bóg prowadzi swój lud',
      lead: 'Dzień 43 (12 listopada 2026): Triumfalne wyjście Izraela z Egiptu po 430 latach, poświęcenie pierworodnych i Boże prowadzenie w słupie obłoku i ognia.',
      url: 'https://polskieradio.cc/akademia/kurscodzienny/dzien-43',
      image: 'images/academy/daily/kc_day_43_slup_obloku_i_ognia.jpg',
      category: 'Akademia Biblijna',
      type: 'module',
      tag: '#KursCodzienny'
    },
    {
      title: 'Akademia Biblijna: Z Biblią za Pan Brat — Dzień 42 (Wj 11:1–12:36): Święto Paschy, Krew Baranka i Wykupienie Pierworodnych — Noc sądu i triumfalne wyjście z Egiptu',
      lead: 'Dzień 42 (11 listopada 2026): Ustanowienie Paschy, krew baranka bez skazy na odrzwiach w Goszen, sąd o północy nad bogami Egiptu i wykupienie pierworodnych.',
      url: 'https://polskieradio.cc/akademia/kurscodzienny/dzien-42',
      image: 'images/academy/daily/kc_day_42_swieto_paschy_krew_baranka.jpg',
      category: 'Akademia Biblijna',
      type: 'module',
      tag: '#KursCodzienny'
    },
    {
      title: 'Akademia Biblijna: Z Biblią za Pan Brat — Dzień 41 (Wj 10:1–29): Plagi szarańczy i ciemności egipskiej — Sąd nad fałszywym światłem i wolność bez kompromisów',
      lead: 'Dzień 41 (10 listopada 2026): Kolejne sądy nad Egiptem: niszczycielska plaga szarańczy oraz namacalna ciemność egipska trwająca trzy dni. Sąd nad bożkiem słońca Ra i nienaruszalne Boże światło w domach Izraela.',
      url: 'https://polskieradio.cc/akademia/kurscodzienny/dzien-41',
      image: 'images/academy/daily/kc_day_41_szarancza_ciemnosc.jpg',
      category: 'Akademia Biblijna',
      type: 'module',
      tag: '#KursCodzienny'
    },
    {
      title: 'Akademia Biblijna: Z Biblią za Pan Brat — Dzień 40 (Wj 9:1–35): Pomór bydła, wrzody i ogień z gradem — Boża moc ponad pychą faraona',
      lead: 'Dzień 40 (9 listopada 2026): Kolejne sądy nad Egiptem: pomór bydła, wrzody z popiołu pieca i niszczycielski grad z ogniem. Boża moc objawiona nad pychą faraona i bezpieczne schronienie w ziemi Goszen.',
      url: 'https://polskieradio.cc/akademia/kurscodzienny/dzien-40',
      image: 'images/academy/daily/kc_day_40_pomor_wrzody_grad.jpg',
      category: 'Akademia Biblijna',
      type: 'module',
      tag: '#KursCodzienny'
    },
    {
      title: 'Akademia Biblijna: Z Biblią za Pan Brat — Dzień 39 (Wj 8:1–32): Plagi żab, wszy i much — Boży palec i rozróżnienie ziemi Goszen',
      lead: 'Dzień 39 (8 listopada 2026): Trzy kolejne sądy nad bóstwami Egiptu, kapitulacja magów wyznających „To jest palec Boży” oraz nienaruszalna ochrona ziemi Goszen.',
      url: 'https://polskieradio.cc/akademia/kurscodzienny/dzien-39',
      image: 'images/academy/daily/kc_day_39_plagi_zaby_muchy_nil.jpg',
      category: 'Akademia Biblijna',
      type: 'module',
      tag: '#KursCodzienny'
    },
    {
      title: 'Akademia Biblijna: Z Biblią za Pan Brat — Dzień 38 (Wj 7:1–25): Laska połykająca węże i woda w krew',
      lead: 'Dzień 38 (7 listopada 2026): Pierwszy znak przed faraonem, laska Aarona połykająca węże i plaga na Nilu — Boża suwerenność nad bożkami Egiptu.',
      url: 'https://polskieradio.cc/akademia/kurscodzienny/dzien-38',
      image: 'images/academy/daily/kc_day_38_laska_woda_w_krew_nil.jpg',
      category: 'Akademia Biblijna',
      type: 'module',
      tag: '#KursCodzienny'
    },
    {
      title: 'Akademia Biblijna: Z Biblią za Pan Brat — Dzień 37 (Wj 6:1–30): Siedem obietnic odkupienia',
      lead: 'Dzień 37 (6 listopada 2026): Objawienie Imienia JAHWE, wieczne przymierze, 7 Bożych obietnic odkupienia wyciągniętym ramieniem i przezwyciężenie udręki ducha.',
      url: 'https://polskieradio.cc/akademia/kurscodzienny/dzien-37',
      image: 'images/academy/daily/kc_day_37_obietnice_odkupienia_ramie_pana.jpg',
      category: 'Akademia Biblijna',
      type: 'module',
      tag: '#KursCodzienny'
    },
    {
      title: 'Biblia Audio CC: Księga Rodzaju 15 (GEN-015) — Przymierze z Abramem i Boża obietnica',
      lead: 'Nowy rozdział w słuchowisku (6 listopada 2026)! Księga Rodzaju 15,1–21 (UBG): Przymierze Boga z Abramem, gwiazdy na niebie, usprawiedliwienie z wiary i obietnica dziedzictwa.',
      url: 'https://polskieradio.cc/biblia-audio',
      image: 'images/news/art-rdz15-abram-gwiazdy.jpg',
      category: 'Biblia Audio',
      type: 'module',
      tag: '#BibliaAudio'
    },
    {
      title: 'Biblia Audio CC — Księga Rodzaju w Kinowej Jakości Dźwięku i Słuchowiskach',
      lead: 'Trwa produkcja pierwszego kinowego słuchowiska Pisma Świętego od Księgi Rodzaju. Posłuchaj pierwszych rozdziałów lub wesprzyj nagranie!',
      url: 'https://polskieradio.cc/biblia-audio',
      image: 'biblia-audio/assets/rodzaju-hero.jpg',
      category: 'Biblia Audio',
      type: 'module',
      tag: '#BibliaAudio'
    },
    {
      title: 'Akademia Biblijna & Kurs Codzienny — Systematyczne Studium Słowa Bożego',
      lead: 'Codzienna dawka wiedzy biblijnej, komentarze werset po wersecie oraz bezpłatne kursy formacyjne dla każdego.',
      url: 'https://polskieradio.cc/akademia',
      image: 'images/academy/z_biblia_za_pan_brat_hero.jpg',
      category: 'Akademia',
      type: 'module',
      tag: '#AkademiaBiblijna'
    },
    {
      title: 'Interlinearna MojaBiblia — Kody Stronga, Greka, Hebrajski i Przekład UBG',
      lead: 'Nowoczesne cyfrowe narzędzie do wnikliwego badania tekstu Pisma Świętego w językach oryginalnych.',
      url: 'https://polskieradio.cc/mojabiblia',
      image: null,
      category: 'Pismo Święte',
      type: 'module',
      tag: '#MojaBiblia'
    },
    {
      title: '95 tez Marcina Lutra (Wittenberga, 1517) — Kompletny Tekst z Komentarzem',
      lead: 'Powrót do czystej Ewangelii i jedynego autorytetu Słowa Bożego. Przeczytaj kompletny polski przekład 95 tez z historycznym wstępem redakcyjnym.',
      url: 'https://polskieradio.cc/historia/95-tez-marcina-lutra-wittenberga-1517',
      image: 'images/news/95-tez-marcina-lutra-wittenberga-1517.jpg',
      category: 'Historia',
      type: 'news',
      tag: '#DzienReformacji'
    },
    {
      title: 'Żywa Interaktywna Mapa Ekosystemu Christian Culture',
      lead: 'Zobacz na żywo strukturę ponad 20 portali, platform edukacyjnych, odtwarzaczy i aplikacji tworzących zintegrowany ekosystem Christian Culture.',
      url: 'https://polskieradio.cc/mapa',
      image: 'assets/mapa/planeta-poster.jpg',
      category: 'Ekosystem',
      type: 'module',
      tag: '#MapaCC'
    }
  ];
  for (const m of coreModules) addCandidate(m);

  // 5b. CC POMOC — 200 STRON TEMATYCZNYCH (100 PL + 100 EN)
  const ccPomocItems = loadCcPomocCandidates(ROOT);
  for (const h of ccPomocItems) addCandidate(h);

  // 6. ARTYKUŁY Z ARTICLES.TS Z DEDYKOWANYMI GRAFIKAMI
  if (fs.existsSync(ARTICLES_TS_PATH)) {
    try {
      const tsContent = fs.readFileSync(ARTICLES_TS_PATH, 'utf8');
      const blocks = tsContent.split(/\{\s*["']?id["']?\s*:\s*['"`]/);
      for (const block of blocks.slice(1)) {
        const idMatch = block.match(/^([^'"`]+)/);
        const titleMatch = block.match(/["']?title["']?\s*:\s*['"`](.*?)['"`]/);
        const slugMatch = block.match(/["']?slug["']?\s*:\s*['"`](.*?)['"`]/);
        const leadMatch = block.match(/["']?lead["']?\s*:\s*['"`](.*?)['"`]/) || block.match(/["']?excerpt["']?\s*:\s*['"`](.*?)['"`]/);
        const portalMatch = block.match(/["']?portal["']?\s*:\s*['"`](.*?)['"`]/);
        const imgMatch = block.match(/["']?imageUrl["']?\s*:\s*['"`](.*?)['"`]/);

        if (titleMatch && (slugMatch || idMatch)) {
          const slug = slugMatch ? slugMatch[1] : idMatch[1];
          const portal = portalMatch ? portalMatch[1] : 'news';
          const title = titleMatch[1];
          const lead = leadMatch ? leadMatch[1] : '';
          const url = `https://polskieradio.cc/${portal}/${slug}`;
          const image = imgMatch ? imgMatch[1] : null;

          addCandidate({
            title,
            lead,
            url,
            image,
            category: `CCN ${portal.toUpperCase()}`,
            type: 'news',
            tag: `#${portal}`
          });
        }
      }
    } catch (e) {
      console.warn('[WARN] Błąd parsowania articles.ts:', e.message);
    }
  }

  // 7. POZYCJE Z CATALOG.JSON
  if (fs.existsSync(CATALOG_PATH)) {
    try {
      const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
      if (Array.isArray(catalog.items)) {
        for (const it of catalog.items) {
          if (it.url && it.title && !it.url.includes('#') && (it.url.includes('polskieradio.cc') || it.url.startsWith('/') || it.url.includes('cclite.pl'))) {
            const fullUrl = it.url.startsWith('http') ? it.url : `https://polskieradio.cc${it.url}`;
            let tag = '#CCNNews';
            let itemType = 'module';

            const cat = it.category || '';
            const uLower = fullUrl.toLowerCase();

            if (cat.includes('Artykuły') || uLower.includes('/news/')) {
              itemType = 'news';
              tag = '#CCNNews';
            } else if (uLower.includes('/akademia/kurscodzienny/dzien-') || uLower.includes('kurs')) {
              itemType = 'course';
              tag = '#KursCodzienny';
            } else if (cat.includes('Akademia') || uLower.includes('/akademia')) {
              itemType = 'module';
              tag = '#AkademiaBiblijna';
            } else if (cat.includes('Radio') || cat.includes('Muzyka') || uLower.includes('/player') || uLower.includes('/topten')) {
              itemType = 'music';
              tag = '#PolskieRadioCC';
            } else if (cat.includes('VOD') || uLower.includes('/vod')) {
              itemType = 'vod';
              tag = '#KinoVOD';
            } else if (uLower.endsWith('/help') || uLower.endsWith('/pomoc')) {
              itemType = 'help';
              tag = '#CCPomoc';
            } else if (cat.includes('Społeczność') || uLower.includes('lumina')) {
              itemType = 'profile';
              tag = '#Lumina';
            } else if (cat.includes('Wiedza') || uLower.includes('/historia/') || uLower.includes('/nauka/') || uLower.includes('/biologia/') || uLower.includes('/prawo/')) {
              itemType = 'news';
              if (uLower.includes('/historia/')) tag = '#HistoriaBiblijna';
              else if (uLower.includes('/nauka/')) tag = '#NaukaIBiblia';
              else if (uLower.includes('/prawo/')) tag = '#Dekalog';
              else tag = '#CCNNews';
            } else if (uLower.includes('/biblia-audio/')) {
              itemType = 'module';
              tag = '#BibliaAudio';
            }

            addCandidate({
              title: it.title,
              lead: it.description || it.subtitle || '',
              url: fullUrl,
              image: it.image || it.imageUrl || null,
              category: it.category || 'Ekosystem',
              type: itemType,
              tag
            });
          }
        }
      }
    } catch (e) {
      console.warn('[WARN] Błąd catalog.json:', e.message);
    }
  }

  // 8. PEŁNY EKOSYSTEM PUBLICZNYCH STRON POLSKIERADIO.CC (wszystkie portale CCN, Świadectwa Wiary, Biblioteka, Global, Muzyka, Pomogę Bo Mogę)
  const ecosystemPages = loadEcosystemPublicPages(ROOT);
  for (const pageItem of ecosystemPages) {
    addCandidate(pageItem);
  }

  return candidates;
}

// Formatowanie posta zgodnie z dyrektywą Dowódcy
function formatBroadcasterTweet(item) {
  let header = '🔴 CCN NEWS | polskieradio.cc/news';
  let subHeader = '';
  let callToAction = '👉 Sprawdź w ekosystemie:\n';
  const tagList = [];
  function addTags(...tags) {
    for (const t of tags) {
      if (t && !tagList.includes(t)) tagList.push(t);
    }
  }

  const uLower = String(item.url || '').toLowerCase();

  if (item.type === 'book') {
    if (uLower.includes('/biblioteka')) {
      header = '📚 BIBLIOTEKA CC | polskieradio.cc/biblioteka';
      subHeader = '📖 LEKTURY WIARY, AUDIOBOOKI I E-BOOKI';
      callToAction = '👉 Czytaj i pobieraj bezpłatnie:\n';
      addTags('#BibliotekaCC', '#LekturyWiary', '#ChristianCulture');
    } else if (uLower.includes('/wioletta')) {
      subHeader = '📚 POWIEŚĆ & WYDAWNICTWO CC | WIOLETTA ROGOWSKA';
      callToAction = '👉 Czytaj w ekosystemie:\n';
      addTags(item.tag || '#WiolettaRogowska', '#KsiazkiCC', '#ChristianCulture');
    } else {
      subHeader = '📚 KSIĄŻKA & WYDAWNICTWO CC';
      callToAction = '👉 Czytaj w ekosystemie:\n';
      addTags(item.tag || '#KsiazkiCC', '#CezaryRogowski', '#ChristianCulture');
    }
  } else if (item.type === 'verse') {
    subHeader = '📖 WERSET DNIA (UBG)';
    if ((item.url || '').includes('akademia')) {
      callToAction = '👉 Akademia Biblijna:\n';
    } else if ((item.url || '').includes('prawo')) {
      callToAction = '👉 Czytaj w serwisie:\n';
    } else {
      callToAction = '👉 MojaBiblia:\n';
    }
    addTags(item.tag || '#WersetDnia', '#SlowoBoze');
  } else if (item.type === 'vod' || (item.url || '').includes('/vod') || item.category === 'Kino VOD') {
    subHeader = '🎬 KINO CHRZEŚCIJAŃSKIE VOD | CHRISTIAN CULTURE';
    callToAction = '👉 Oglądaj bezpłatnie filmy chrześcijańskie:\n';
    addTags('#KinoVOD', '#FilmyChrzescijanskie', '#ChristianCulture');
  } else if (item.category === 'Studio Dobrego Słowa' || (item.url || '').includes('/kursy/apokalipsa') || (item.url || '').endsWith('/studium')) {
    subHeader = '📜 APOKALIPSA: KSIĘGA NADZIEI | STUDIO DOBREGO SŁOWA';
    callToAction = '👉 Oglądaj wykłady i studiuj:\n';
    addTags('#StudioDobregoSlowa', '#Apokalipsa', '#KsiegaNadziei', '#Biblia');
  } else if (item.type === 'music') {
    if ((item.url || '').includes('topTEN') || item.tag === '#topTEN') {
      subHeader = '🏆 TOPTEN | NOTOWANIA CC';
      callToAction = '👉 Głosuj i słuchaj:\n';
      addTags('#topTEN', '#PolskieRadioCC', '#MuzykaChrzescijanska');
    } else if ((item.url || '').includes('CezaryRogowski')) {
      subHeader = '🎵 PREMIERA AUTORSKA | CC MEN';
      callToAction = '👉 Słuchaj z tekstem:\n';
      addTags(item.tag || '#CCMen', '#CezaryRogowski', '#MuzykaChrzescijanska');
    } else if ((item.url || '').includes('ArkOfFire') || (item.title || '').includes('Ark of Fire')) {
      subHeader = '🎸 ARK OF FIRE | ROCK & METAL';
      callToAction = '👉 Odkryj wizytówkę i muzykę:\n';
      addTags('#ArkOfFire', '#ChristianRock', '#PolskieRadioCC');
    } else if ((item.url || '').includes('podcast') || (item.title || '').toLowerCase().includes('podcast')) {
      subHeader = '🎙️ OFICJALNE PODCASTY | CHRISTIAN CULTURE';
      callToAction = '👉 Słuchaj podcastów i audycji:\n';
      addTags('#PodcastyCC', '#PolskieRadioCC', '#ChristianCulture', '#Wiara');
    } else if ((item.url || '').includes('tv-epafraz') || (item.title || '').includes('TV Epafraz')) {
      subHeader = '📺 TV EPAFRAZ 24/7 | KANAŁ TELEWIZYJNY';
      callToAction = '👉 Oglądaj na żywo:\n';
      addTags('#TVEpafraz', '#TelewizjaCC', '#WorshipLive');
    } else if ((item.url || '').includes('ambient-sleep-live') || (item.title || '').toLowerCase().includes('ambient sleep live')) {
      subHeader = '🌙 AMBIENT SLEEP TV 24/7';
      callToAction = '👉 Włącz na żywo:\n';
      addTags('#AmbientSleep', '#PolskieRadioCC', '#ChristianCulture');
    } else if ((item.url || '').includes('czuwanie') || (item.title || '').toLowerCase().includes('nocne czuwanie')) {
      subHeader = '🌙 NOCNE CZUWANIE TV | MODLITWA 24/7';
      callToAction = '👉 Oglądaj i módl się na żywo:\n';
      addTags('#NocneCzuwanie', '#Modlitwa', '#ChristianCulture');
    } else if ((item.url || '').includes('/music') || (item.title || '').includes('CC MUSIC')) {
      subHeader = '🎵 CC MUSIC | CHRZEŚCIJAŃSKIE BRZMIENIA';
      callToAction = '👉 Odkryj muzykę i słuchaj online:\n';
      addTags('#CCMusic', '#PolskieRadioCC', '#MuzykaChrzescijanska', '#WorshipLive');
    } else if ((item.url || '').toLowerCase().includes('/ewa') || (item.url || '').toLowerCase().includes('ewa.') || /\b(ewa|ewy|ewie|ewę)\b/i.test(item.title || '') || (item.title || '').toLowerCase().includes('cc women')) {
      subHeader = '🌸 CC WOMEN | KĄCIK EWANGELIZACYJNY EWY';
      callToAction = '👉 Przeczytaj świadectwo i posłuchaj nagrań:\n';
      addTags('#CCWomen', '#Ewangelizacja', '#PolskieRadioCC', '#ChristianCulture');
    } else if ((item.url || '').includes('BiblijneUwielbienie') || (item.url || '').includes('biblia-spiewana') || (item.title || '').toLowerCase().includes('biblia śpiewana') || (item.title || '').toLowerCase().includes('rodzaju')) {
      subHeader = '🎶 BIBLIA ŚPIEWANA | ROZDZIAŁ 1';
      callToAction = '👉 Słuchaj z tekstem:\n';
      addTags('#BibliaSpiewana', '#SlowoBoze', '#ChristianCulture');
    } else {
      subHeader = '🎵 MUZYKA & KANAŁY LIVE';
      callToAction = '👉 Słuchaj na żywo:\n';
      addTags(item.tag || '#CCNMuzyka', '#PolskieRadioCC', '#WorshipLive', '#ChristianCulture');
    }
  } else if ((item.url || '').includes('/kursy/apokalipsa') && !(item.title || '').toLowerCase().includes('apokalipsa')) {
    subHeader = '📜 APOKALIPSA: KSIĘGA NADZIEI | STUDIO DOBREGO SŁOWA';
    callToAction = '👉 Oglądaj wykłady i studiuj:\n';
    addTags('#StudioDobregoSlowa', '#Apokalipsa', '#KsiegaNadziei', '#Biblia');
  } else if (item.type === 'course' || (item.url || '').toLowerCase().includes('rozwiaz')) {
    if ((item.url || '').includes('akademia') || (item.url || '').includes('kurscodzienny')) {
      subHeader = '🎓 AKADEMIA BIBLIJNA | KURS CODZIENNY';
      callToAction = '👉 Studiuj lekcję w serwisie:\n';
      addTags(item.tag || '#KursCodzienny', '#ZBibliaZaPanBrat', '#AkademiaBiblijna');
    } else if ((item.url || '').toLowerCase().includes('rozwiaz')) {
      subHeader = '🕊️ ROZWIĄŻ PROBLEM | NOWY KURS';
      callToAction = '👉 Rozpocznij kurs:\n';
      addTags(item.tag || '#RozwiazProblem', '#RzucPalenie', '#Wolnosc');
    } else if ((item.url || '').includes('/kursy/') && (item.title || '').includes('28 Kroków')) {
      subHeader = '📖 28 ZASAD WIARY | KURS BIBLIJNY';
      callToAction = '👉 Studiuj lekcję w serwisie:\n';
      addTags('#28ZasadWiary', '#KanonWiary', '#ChristianCulture');
    } else if ((item.url || '').includes('/kursy/apokalipsa')) {
      subHeader = '📜 APOKALIPSA: KSIĘGA NADZIEI | STUDIO DOBREGO SŁOWA';
      callToAction = '👉 Oglądaj wykłady i studiuj:\n';
      addTags('#StudioDobregoSlowa', '#Apokalipsa', '#KsiegaNadziei', '#Biblia');
    } else {
      subHeader = '🎓 KURSY BIBLIJNE | AKADEMIA CC';
      callToAction = '👉 Studiuj kurs w serwisie:\n';
      addTags('#KursyBiblijne', '#AkademiaBiblijna', '#ChristianCulture');
    }
  } else if (item.type === 'profile') {
    if ((item.url || '').includes('/mess') || (item.title || '').toLowerCase().includes('lumimess') || (item.title || '').toLowerCase().includes('lumi mess')) {
      subHeader = '💬 LUMI MESS | CHRZEŚCIJAŃSKI KOMUNIKATOR';
      callToAction = '👉 Czatuj i poznaj ludzi wiary:\n';
      addTags('#LumiMess', '#Lumina', '#KomunikatorCC', '#ChristianCulture');
    } else if ((item.url || '').toLowerCase().includes('premier-heatfix') || (item.title || '').toLowerCase().includes('premier heatfix')) {
      subHeader = '🤝 WIZYTÓWKA & MECENAS CC | PREMIER HEATFIX UK';
      callToAction = '👉 Zobacz wizytówkę i ofertę w Londynie:\n';
      addTags('#PremierHeatFix', '#WizytowkaCC', '#MecenasMisji', '#ChristianCulture');
    } else if ((item.url || '').toLowerCase().includes('holistyczny-coaching') || (item.title || '').toLowerCase().includes('holistyczny')) {
      subHeader = '🤝 WIZYTÓWKA PARTNERA | CHRISTIAN CULTURE';
      callToAction = '👉 Zobacz wizytówkę i ofertę:\n';
      addTags('#WizytowkaCC', '#ChristianCulture');
    } else {
      subHeader = '👤 SPOŁECZNOŚĆ CC | Portal LUMINA';
      callToAction = '👉 Dołącz do społeczności LUMINA:\n';
      addTags(item.tag || '#Lumina', '#LudzieMisji', '#ChristianCulture');
    }
  } else if (item.type === 'module') {
    if ((item.url || '').includes('biblia-audio')) {
      subHeader = '🎧 BIBLIA AUDIO & SŁUCHOWISKA CC';
      callToAction = '👉 Słuchaj bezpłatnie:\n';
      addTags(item.tag || '#BibliaAudio', '#SlowoBoze', '#ChristianCulture');
    } else if ((item.url || '').includes('badz-blisko')) {
      subHeader = '🌱 BĄDŹ BLISKO | 7 DNI ZE SŁOWEM';
      callToAction = '👉 Rozpocznij 7-dniową drogę:\n';
      addTags(item.tag || '#BadzBlisko', '#SlowoBoze', '#ChristianCulture');
    } else if ((item.url || '').includes('ArkOfFire') || (item.title || '').includes('Ark of Fire')) {
      subHeader = '🎸 ARK OF FIRE | ROCK & METAL';
      callToAction = '👉 Odkryj wizytówkę i muzykę:\n';
      addTags(item.tag || '#ArkOfFire', '#ChristianRock', '#ChristianCulture');
    } else if ((item.url || '').includes('the-journal') || (item.title || '').includes('THE JOURNAL')) {
      subHeader = '📔 THE JOURNAL | 90 DNI FORMACJI';
      callToAction = '👉 Odkryj i zacznij dziś:\n';
      addTags(item.tag || '#TheJournal', '#FormacjaDuchowa', '#ChristianCulture');
    } else if ((item.url || '').includes('akademia')) {
      subHeader = '🎓 AKADEMIA BIBLIJNA CC';
      callToAction = '👉 Studiuj bezpłatnie:\n';
      addTags(item.tag || '#AkademiaBiblijna', '#KursCodzienny', '#ChristianCulture');
    } else if ((item.url || '').includes('mojabiblia')) {
      subHeader = '📖 MOJA BIBLIA INTERLINEARNA';
      callToAction = '👉 Badaj Pismo Święte:\n';
      addTags(item.tag || '#MojaBiblia', '#Strong', '#UBG');
    } else if ((item.url || '').endsWith('/werset-dnia') || (item.url || '') === 'https://polskieradio.cc/werset-dnia' || (item.title || '').toLowerCase().includes('mój werset dnia')) {
      subHeader = '📖 MÓJ WERSET DNIA | GENERATOR KART';
      callToAction = '👉 Wyszukaj werset i stwórz kartę:\n';
      addTags('#WersetDnia', '#SlowoBoze', '#ChristianCulture');
    } else if ((item.url || '').includes('mapa')) {
      subHeader = '🗺️ ŻYWA MAPA EKOSYSTEMU CC';
      callToAction = '👉 Zobacz architekturę na żywo:\n';
      addTags(item.tag || '#MapaCC', '#EkosystemCC', '#ChristianCulture');
    } else if ((item.url || '').includes('moje-centrum') || (item.title || '').toLowerCase().includes('moje centrum')) {
      subHeader = '👑 MOJE CENTRUM CC | OSOBISTY PULPIT';
      callToAction = '👉 Otwórz swój prywatny pulpit w ekosystemie:\n';
      addTags('#MojeCentrumCC', '#PersonalHub', '#Lumina', '#ChristianCulture');
    } else if ((item.url || '').includes('cclite') || (item.title || '').toLowerCase().includes('cclite')) {
      subHeader = '📱 APLIKACJA PWA | CCLITE.PL';
      callToAction = '👉 Otwórz w przeglądarce:\n';
      addTags('#cclite', '#AplikacjaPWA', '#PolskieRadioCC', '#ChristianCulture');
    } else if ((item.url || '').toLowerCase().includes('spiritualsounds/tv')) {
      subHeader = '🎶 SPIRITUAL SOUNDS 24/7 | KANAŁ BIBLIJNY';
      callToAction = '👉 Włącz kanał non-stop:\n';
      addTags('#SpiritualSounds', '#Psalmy', '#SlowoBoze', '#ChristianCulture');
    } else if ((item.url || '').toLowerCase().includes('spiritualsounds')) {
      subHeader = '🎶 SPIRITUAL SOUNDS | PSALMY I SŁOWO BOŻE';
      callToAction = '👉 Odkryj muzykę biblijną:\n';
      addTags('#SpiritualSounds', '#Psalmy', '#MuzykaBiblijna', '#ChristianCulture');
    } else if ((item.url || '').includes('/tv') || (item.title || '').includes('Smart TV')) {
      subHeader = '📺 SMART TV CC | TELEWIZJA 24/7';
      callToAction = '👉 Oglądaj na żywo w przeglądarce:\n';
      addTags('#SmartTV', '#TelewizjaCC', '#WorshipLive', '#ChristianCulture');
    } else if ((item.url || '').includes('/program') || (item.title || '').includes('Program TV')) {
      subHeader = '📅 PROGRAM TV & RAMÓWKA CC';
      callToAction = '👉 Sprawdź ramówkę w serwisie:\n';
      addTags('#ProgramTV', '#RamowkaCC', '#TelewizjaCC', '#ChristianCulture');
    } else if ((item.url || '').includes('/holos') || (item.title || '').toLowerCase().includes('holos')) {
      subHeader = '⏳ HOLOS | ŻYCIE I SZAFARSTWO CZASU';
      callToAction = '👉 Odkryj w ekosystemie:\n';
      addTags('#HOLOS', '#SzafarstwoCzasu', '#ChristianCulture');
    } else if ((item.url || '').includes('/kalendarz') || (item.title || '').toLowerCase().includes('kalendarz 2027')) {
      subHeader = '📅 KALENDARZ BIBLIJNY 2027 | A4/PDF';
      callToAction = '👉 Stwórz i pobierz za darmo:\n';
      addTags('#Kalendarz2027', '#Szabat', '#ChristianCulture');
    } else if ((item.url || '').endsWith('/studium') || (item.title || '').includes('Studio Dobrego Słowa')) {
      subHeader = '🏛️ STUDIO DOBREGO SŁOWA | SDS';
      callToAction = '👉 Oglądaj wykłady i transmisje:\n';
      addTags('#StudioDobregoSlowa', '#Apokalipsa', '#Biblia', '#CCNNews');
    } else if ((item.url || '').toLowerCase().includes('/pomogebomoge')) {
      header = '🤝 POMOGĘ BO MOGĘ | polskieradio.cc/pomogebomoge';
      subHeader = '🌿 DARMOWE ZASOBY EWANGELII I WSPARCIE MISJI';
      callToAction = '👉 Poznaj i wesprzyj dzieło wiary:\n';
      addTags('#PomogeBoMoge', '#ChristianCulture', '#MisjaCC');
    } else if ((item.url || '').toLowerCase().includes('/bcm')) {
      subHeader = '🙏 BIBLIJNY CZAS MODLITWY | 24/7';
      callToAction = '👉 Módl się i słuchaj na żywo:\n';
      addTags('#BCM24', '#Modlitwa', '#ChristianCulture');
    } else if ((item.url || '').toLowerCase().includes('/tvw') || (item.url || '').toLowerCase().includes('/ccwomen')) {
      subHeader = '🌸 TVW • TELEWIZJA KOBIET 24/7 | CC WOMEN';
      callToAction = '👉 Oglądaj na żywo i odkrywaj:\n';
      addTags('#TVW', '#CCWomen', '#ChristianCulture');
    } else if ((item.url || '').toLowerCase().includes('/welch')) {
      subHeader = '🎸 GERALD WELCH | CHRISTIAN CULTURE NETWORK';
      callToAction = '👉 Listen & discover:\n';
      addTags('#GeraldWelch', '#ChristianRock', '#ChristianCulture');
    } else {
      subHeader = '🌐 EKOSYSTEM CHRISTIAN CULTURE';
      callToAction = '👉 Odkryj w ekosystemie:\n';
      addTags(item.tag || '#EkosystemCC', '#ChristianCulture', '#Prawda');
    }
  } else if (item.type === 'news') {
    const tLower = (item.title || '').toLowerCase();
    if (uLower.includes('/swiadectwa/')) {
      header = '🕊️ ŚWIADECTWA WIARY | polskieradio.cc/swiadectwa';
      subHeader = '✨ PRAWDZIWA HISTORIA PRZEMIANY ŻYCIA';
      callToAction = '👉 Przeczytaj pełne świadectwo:\n';
      addTags('#SwiadectwaWiary', '#ChristianCulture', '#Nadzieja');
    } else if (uLower.includes('/global/articles/') || uLower === 'https://polskieradio.cc/bibleaudio-global' || (item.lang === 'en' && item.type !== 'help')) {
      header = '🌍 CHRISTIAN CULTURE GLOBAL | polskieradio.cc/Global';
      subHeader = '✝️ SCRIPTURE, WORSHIP & GLOBAL TESTIMONY';
      callToAction = '👉 Read in Christian Culture Global:\n';
      addTags('#ChristianCulture', '#ChristianCultureGlobal', '#Gospel');
    } else if (uLower.includes('/si/') || uLower.endsWith('/si') || uLower.includes('/technologie')) {
      subHeader = '🤖 CCN TECHNOLOGIE & AI | ETYKA BIBLIJNA';
      callToAction = '👉 Czytaj analizę w serwisie:\n';
      addTags('#CCNTechnologie', '#SztucznaInteligencja', '#Prawda');
    } else if (uLower.endsWith('/survival')) {
      subHeader = '🛡️ SURVIVAL CC | SZKOŁA PRZETRWANIA';
      callToAction = '👉 Poznaj biblijne zasady gotowości:\n';
      addTags('#SurvivalCC', '#Bezpieczenstwo', '#ChristianCulture');
    } else if (uLower.endsWith('/motywacja')) {
      subHeader = '💡 eM • MOTYWACJA CHRISTIAN CULTURE';
      callToAction = '👉 Odkryj inspirację i odwagę:\n';
      addTags('#eMMotywacja', '#CCNNews', '#ChristianCulture');
    } else if (tLower.includes('z biblią za pan brat') || tLower.includes('kurs codzienny') || (item.url || '').includes('/akademia/')) {
      subHeader = '🎓 AKADEMIA BIBLIJNA | KURS CODZIENNY';
      callToAction = '👉 Studiuj w serwisie:\n';
      addTags('#KursCodzienny', '#AkademiaBiblijna', '#CCNNews');
    } else if (tLower.includes('sprawozdanie') || tLower.includes('raport')) {
      subHeader = '🌍 RAPORT MISYJNY CC';
      callToAction = '👉 Czytaj pełny raport:\n';
      addTags('#CCNNews', '#MisjaCC', '#ChristianCulture');
    } else if (tLower.includes('bioetyka') || tLower.includes('genom') || tLower.includes('crispr')) {
      subHeader = '🧬 NAUKA & BIOETYKA';
      callToAction = '👉 Czytaj w serwisie:\n';
      addTags('#CCNNews', '#Bioetyka', '#Prawda');
    } else if (tLower.includes('inwestor') || tLower.includes('finanse') || tLower.includes('złoto') || tLower.includes('szafarz') || (item.url || '').includes('/finanse/')) {
      subHeader = '💰 CCN FINANSE | BIBLIJNE SZAFARSTWO';
      callToAction = '👉 Czytaj bezpłatny poradnik w serwisie:\n';
      addTags('#CCNFinanse', '#FinansePoBozemu', '#CezaryRogowski', '#CCNNews');
    } else if (tLower.includes('blackout') || tLower.includes('survival') || tLower.includes('72 godziny')) {
      subHeader = '🛡️ SURVIVAL & BEZPIECZEŃSTWO CC';
      callToAction = '👉 Czytaj poradnik w serwisie:\n';
      addTags('#CCNNews', '#SurvivalCC', '#Prawda');
    } else if (tLower.includes('archeolog') || tLower.includes('kamienie') || tLower.includes('jerozolim') || tLower.includes('ezechiasz') || tLower.includes('tel dan')) {
      subHeader = '🏛️ ARCHEOLOGIA & HISTORIA BIBLIJNA';
      callToAction = '👉 Czytaj w serwisie:\n';
      addTags('#ArcheologiaBiblijna', '#CCNNews', '#Prawda');
    } else if (tLower.includes('amazing grace') || tLower.includes('cudowna boża łaska') || (item.url || '').includes('amazing-grace')) {
      subHeader = '🎵 HISTORIA MUZYKI & ŚWIADECTWO';
      callToAction = '👉 Czytaj w serwisie:\n';
      addTags('#AmazingGrace', '#JohnNewton', '#CCNNews', '#Prawda');
    } else if (tLower.includes('reformacj') || tLower.includes('lutr') || (item.url || '').includes('/historia/')) {
      subHeader = '📜 HISTORIA & REFORMACJA';
      callToAction = '👉 Czytaj w serwisie:\n';
      addTags('#CCNNews', '#DzienReformacji', '#Prawda');
    } else if (tLower.includes('newsletter')) {
      subHeader = '📬 OFICJALNY NEWSLETTER CC';
      callToAction = '👉 Dołącz bezpłatnie w serwisie:\n';
      addTags('#CCNNews', '#NewsletterCC', '#ChristianCulture');
    } else if (tLower.includes('detoks') || tLower.includes('rodzin') || tLower.includes('wychowan') || tLower.includes('nastolat')) {
      subHeader = '🏠 CHRZEŚCIJAŃSKI DOM & RODZINA';
      callToAction = '👉 Czytaj poradnik w serwisie:\n';
      addTags('#CCNNews', '#RodzinaCC', '#Wychowanie', '#Prawda');
    } else if (tLower.includes('tętno misji') || tLower.includes('przegląd ekosystemu')) {
      subHeader = '🔥 TĘTNO MISJI | CC INSIDE';
      callToAction = '👉 Sprawdź przegląd w serwisie:\n';
      addTags('#CCNNews', '#TetnoMisji', '#ChristianCulture');
    } else if (tLower.includes('halloween')) {
      subHeader = '✝️ DEKLARACJA REDAKCYJNA CC';
      callToAction = '👉 Czytaj analizę biblijną:\n';
      addTags('#CCNNews', '#ChristianCulture', '#Swiatlosc', '#Prawda');
    } else if (tLower.includes('charytat') || tLower.includes('diakoni') || tLower.includes('senior') || tLower.includes('milosierdzie') || tLower.includes('miłosierdzie')) {
      subHeader = '🤝 DIAKONIA & POMOC SPOŁECZNA';
      callToAction = '👉 Czytaj w serwisie:\n';
      addTags('#CCNNews', '#Diakonia', '#ChristianCulture');
    } else if (tLower.includes('dobroć') || tLower.includes('dobroc') || (item.url || '').includes('dobroc')) {
      subHeader = '🤝 ŚWIATOWY DZIEŃ DOBROCI | CEZARY ROGOWSKI';
      callToAction = '👉 Czytaj w serwisie:\n';
      addTags('#DzienDobroci', '#CezaryRogowski', '#CCNNews', '#Prawda');
    } else if (tLower.includes('telefon milczy') || tLower.includes('samotn') || tLower.includes('sąsiad') || tLower.includes('sasiad')) {
      subHeader = '🤝 SPOŁECZEŃSTWO & EMPATIA | CEZARY ROGOWSKI';
      callToAction = '👉 Czytaj w serwisie:\n';
      addTags('#CCNNews', '#Samotnosc', '#PomocSasiedzka', '#CezaryRogowski', '#Prawda');
    } else if (tLower.includes('życzliwość') || tLower.includes('zyczliwosc') || (item.url || '').includes('zyczliwosc') || tLower.includes('pomaganiu') || tLower.includes('sukces') || (item.url || '').includes('sukces')) {
      subHeader = '💡 eM • MOTYWACJA & ETYKA | CEZARY ROGOWSKI';
      callToAction = '👉 Czytaj w serwisie:\n';
      addTags('#CCNNews', '#eM', '#CezaryRogowski', '#Prawda');
    } else if (tLower.includes('pokonać goliata') || tLower.includes('pokonac goliata') || (item.url || '').includes('pokonac-goliata')) {
      subHeader = '🛡️ POKONAĆ GOLIATA | CEZARY ROGOWSKI';
      callToAction = '👉 Czytaj artykuł w serwisie:\n';
      addTags('#PokonacGoliata', '#CezaryRogowski', '#CCNNews', '#Prawda');
    } else if (tLower.includes('u boku diabła') || tLower.includes('u boku diabla') || (item.url || '').includes('u-boku-diabla')) {
      subHeader = '🛡️ U BOKU DIABŁA | CEZARY ROGOWSKI';
      callToAction = '👉 Czytaj artykuł w serwisie:\n';
      addTags('#UbokuDiabla', '#CezaryRogowski', '#CCNNews', '#Prawda');
    } else if (tLower.includes('pokój') || tLower.includes('pokoj') || tLower.includes('lęk') || tLower.includes('lek')) {
      subHeader = '🕊️ POKÓJ SERCA & NADZIEJA';
      callToAction = '👉 Czytaj artykuł w serwisie:\n';
      addTags('#CCNNews', '#PokojBozy', '#SlowoBoze', '#Prawda');
    } else if (tLower.includes('patriotyzm') || tLower.includes('niepodległość') || tLower.includes('niepodleglosc')) {
      subHeader = '🇵🇱 OJCZYZNA & SPOŁECZEŃSTWO | CEZARY ROGOWSKI';
      callToAction = '👉 Czytaj w serwisie:\n';
      addTags('#CCNNews', '#Patriotyzm', '#CezaryRogowski', '#Prawda');
    } else if (tLower.includes('kraków') || tLower.includes('krakow') || tLower.includes('strzelanin')) {
      subHeader = '🖤 KRAKÓW W ŻAŁOBIE | CEZARY ROGOWSKI';
      callToAction = '👉 Czytaj chrześcijański komentarz:\n';
      addTags('#Krakow', '#CCNNews', '#CezaryRogowski', '#Modlitwa', '#Prawda');
    } else if (tLower.includes('kryzys') || tLower.includes('kościele wolno')) {
      subHeader = '💡 eM • WIARA & AUTENTYCZNOŚĆ | CEZARY ROGOWSKI';
      callToAction = '👉 Czytaj w serwisie:\n';
      addTags('#KryzysWiary', '#CezaryRogowski', '#CCNNews', '#Prawda');
    } else if (tLower.includes('religia staje się') || tLower.includes('nienaganny wizerunek') || tLower.includes('pobożność') || tLower.includes('poboznosc') || tLower.includes('religijna maska') || (item.url || '').includes('gdy-religia-staje-sie-konkursem') || (item.url || '').includes('poboznosc')) {
      subHeader = '💡 eM • WIARA & AUTENTYCZNOŚĆ | CEZARY ROGOWSKI';
      callToAction = '👉 Czytaj w serwisie:\n';
      addTags('#ReligiaBezMaski', '#CezaryRogowski', '#CCNNews', '#Prawda');
    } else if (tLower.includes('świętość') || tLower.includes('swietosc') || tLower.includes('słabości') || tLower.includes('slabosci')) {
      subHeader = '✝️ FORMACJA & WIARA | CEZARY ROGOWSKI';
      callToAction = '👉 Czytaj artykuł w serwisie:\n';
      addTags('#Swietosc', '#CezaryRogowski', '#CCNNews', '#Prawda');
    } else if (tLower.includes('czy jezus') || tLower.includes('bóstw') || tLower.includes('boskoś') || tLower.includes('archanioł michał') || tLower.includes('co z tym michałem')) {
      subHeader = '📖 BIBLIA & TEOLOGIA | CEZARY ROGOWSKI';
      callToAction = '👉 Czytaj artykuł w serwisie:\n';
      addTags('#CezaryRogowski', '#Biblia', '#BostwoChrystusa', '#CCNNews');
    } else if (tLower.includes('czytelnictw') || tLower.includes('towarzystwo biblijne') || tLower.includes('cyfrowe studium') || tLower.includes('ekumeniczn') || tLower.includes('rada ekumeniczna') || tLower.includes('dni biblijne')) {
      subHeader = '📖 POLSKA & BIBLIA | RAPORT CCN';
      callToAction = '👉 Czytaj raport w serwisie:\n';
      addTags('#CCNNews', '#Biblia', '#SlowoBoze', '#ChristianCulture');
    } else if (tLower.includes('ccn ziu') || (item.url || '').includes('/ziu') || tLower.includes('atlas ziół')) {
      subHeader = '🌿 CCN ZIU | ZDROWIE, URODA & ATLAS ZIÓŁ';
      callToAction = '👉 Odkryj w serwisie:\n';
      addTags('#CCNZiu', '#Zdrowie', '#AtlasZiol', '#ChristianCulture');
    } else {
      subHeader = '📰 RAPORT & PUBLICYSTYKA CCN';
      callToAction = '👉 Czytaj w serwisie:\n';
      addTags('#CCNNews', '#ChristianCulture', '#Prawda');
    }
  } else if (item.type === 'help' || item.category === 'CC Pomoc' || item.category === 'CC Help') {
    const isEnHelp = item.lang === 'en' || (item.url || '').toLowerCase().includes('/en/');
    if (isEnHelp) {
      header = '🤝 CC HELP | polskieradio.cc/help';
      subHeader = `🤝 ${String(item.sectionTitle || 'PRACTICAL SUPPORT & FIRST STEPS').toUpperCase()}`;
      callToAction = '👉 First steps & trusted support sources:\n';
      addTags('#CCHelp', '#ChristianCulture', '#Hope');
    } else {
      header = '🤝 CC POMOC | polskieradio.cc/help';
      subHeader = `🤝 ${String(item.sectionTitle || 'WSPARCIE I PIERWSZY KROK').toUpperCase()}`;
      callToAction = '👉 Pierwsze kroki i sprawdzone źródła pomocy:\n';
      addTags('#CCPomoc', '#ChristianCulture', '#Wsparcie');
    }
  } else {
    if ((item.url || '').endsWith('/studium') || tLower.includes('studio dobrego słowa') || tLower.includes('sds')) {
      addTags('#StudioDobregoSlowa', '#Biblia', '#CCNNews', '#ChristianCulture');
    } else {
      addTags(item.tag || '#CCNNews', '#ChristianCulture', '#Prawda');
    }
  }

  const estimateXLength = (txt) => {
    const normalized = String(txt || '')
      .replace(/https?:\/\/[^\s]+/gi, 'X'.repeat(23))
      .replace(/\b(?:[a-z0-9-]+\.)+(?:cc|pl|com|org|net|eu|tv|fm|info|io|app|dev)(?:\/[^\s]*)?/gi, 'X'.repeat(23));
    return normalized.length;
  };

  let hashtags = tagList.join(' ');
  const url = item.url;
  const subLine = subHeader ? `\n${subHeader}\n` : '\n\n';
  let bodyText = '';

  if (item.type === 'verse') {
    if (item.text) {
      bodyText = item.reference ? `„${item.text}” (${item.reference}, UBG)` : `„${item.text}”`;
      const testTweet = `${header}${subLine}${bodyText}\n\n${callToAction}${url}\n\n${hashtags}`;
      if (estimateXLength(testTweet) > 276 && item.reference) {
        bodyText = `„${item.text}” (${item.reference})`;
        const testTweet2 = `${header}${subLine}${bodyText}\n\n${callToAction}${url}\n\n${hashtags}`;
        if (estimateXLength(testTweet2) > 276) {
          bodyText = `„${item.text}”`;
        }
      }
    } else if (item.lead) {
      bodyText = item.lead;
    }
  } else if ((item.url || '').includes('topTEN')) {
    bodyText = 'Oficjalna lista przebojów muzyki chrześcijańskiej. Głosuj na utwory i wspieraj artystów!';
  } else if ((item.url || '').includes('BiblijneUwielbienie') || (item.title || '').toLowerCase().includes('biblia śpiewana')) {
    bodyText = 'Księga Rodzaju 1: Słowo Boże ubrane w natchnioną muzykę uwielbienia. Słuchaj i czytaj z tekstem!';
  } else if ((item.url || '').includes('ArkOfFire') || (item.title || '').includes('Ark of Fire')) {
    bodyText = 'Ark of Fire — chrześcijański rock z Holandii. Świadectwo odkupienia i utwór „It Is Finished” w Polskim Radiu CC.';
  } else if ((item.url || '').includes('the-journal') || (item.title || '').includes('THE JOURNAL')) {
    bodyText = 'THE JOURNAL — 90-dniowy przewodnik formacji, wiary i nawyków. Karta dzienna, pytania wieczorne i bezpłatne PDF!';
  } else if ((item.url || '').includes('dobroc') || (item.title || '').toLowerCase().includes('dobroć')) {
    bodyText = 'Dobroć nie jest słabością: 7 decyzji, które uzdrawiają relacje i przynoszą Boży pokój.';
  } else if ((item.url || '').includes('gdy-religia-staje-sie-konkursem') || (item.title || '').toLowerCase().includes('nienaganny wizerunek')) {
    bodyText = 'Gdy religia staje się konkursem na nienaganny wizerunek — faryzejska presja pozorów a Boża łaska.';
  } else if ((item.url || '').includes('CezaryRogowski') && item.lead) {
    bodyText = item.lead;
  } else if ((item.url || '').includes('krakow') || (item.title || '').toLowerCase().includes('kraków')) {
    bodyText = 'Kraków w żałobie: 6 ofiar strzelaniny. Chrześcijański komentarz Cezarego Rogowskiego wobec zła, bólu i żałoby.';
  } else if ((item.url || '').includes('pokonac-goliata') || (item.title || '').toLowerCase().includes('pokonać goliata')) {
    bodyText = 'Pokonać Goliata — 8 kroków zwycięzcy z doliny lęku do pełnej wolności według Słowa Bożego.';
  } else if ((item.url || '').includes('ksiazki-autora')) {
    bodyText = 'Oficjalna biblioteka Cezarego Rogowskiego: czytaj online, słuchaj audiobooków i pobieraj książki bezpłatnie.';
  } else if ((item.url || '').toLowerCase().includes('rozwiaz')) {
    bodyText = 'Rzuć palenie w 14 dni — bezpłatny kurs, plan na głód nikotynowy, audio i biblijna nadzieja.';
  } else if ((item.url || '').includes('cclite') || (item.title || '').toLowerCase().includes('cclite')) {
    bodyText = 'cclite.pl — lekka aplikacja PWA ekosystemu Christian Culture. Radio 24/7, rozważania i modlitwy!';
  } else if ((item.url || '').endsWith('/werset-dnia') || (item.url || '') === 'https://polskieradio.cc/werset-dnia' || (item.title || '').toLowerCase().includes('mój werset dnia')) {
    bodyText = 'Wyszukiwarka Słowa Bożego i generator kart z wersetami. Wylosuj werset na dziś i podziel się nadzieją!';
  } else if ((item.url || '').includes('blackout') || (item.title || '').toLowerCase().includes('blackout')) {
    bodyText = 'Kryzys infrastrukturalny, blackout i 72 godziny w domu: Jak mądrze zabezpieczyć rodzinę według biblijnej roztropności.';
  } else if ((item.url || '').includes('badz-blisko')) {
    bodyText = '7 krótkich spotkań ze Słowem, które pomagają odnaleźć spokój i zrobić dobry krok. Bezpłatny 7-dniowy przewodnik!';
  } else if ((item.url || '').includes('amazing-grace') || (item.title || '').toLowerCase().includes('amazing grace')) {
    bodyText = 'Historia hymnu „Cudowna Boża Łaska” (Amazing Grace): Od handlarza niewolników do pieśni Bożego odkupienia.';
  } else if ((item.url || '').includes('tv-epafraz')) {
    bodyText = 'Całodobowy kanał TV: nabożeństwa, kazania biblijne, wykłady teologiczne i uwielbienie (Live 24/7).';
  } else if ((item.url || '').includes('ambient-sleep-live') || (item.title || '').toLowerCase().includes('ambient sleep live')) {
    bodyText = 'Kojące dźwięki deszczu, kominka, szum brązowy i wersety biblijne na spokojny sen pod Bożą opieką.';
  } else if ((item.url || '').includes('czuwanie') || (item.title || '').toLowerCase().includes('nocne czuwanie')) {
    bodyText = 'Nocny strumień modlitwy, łagodnego uwielbienia i obecności Bożej. Oaza pokoju na trudne noce.';
  } else if ((item.url || '').toLowerCase().includes('spiritualsounds/tv')) {
    bodyText = 'Spiritual Sounds 24/7: Psalmy i Słowo Boże w muzyce przez całą dobę — oficjalny kanał biblijny non-stop.';
  } else if ((item.url || '').toLowerCase().includes('spiritualsounds')) {
    bodyText = 'Spiritual Sounds — Christian Culture: Psalmy po polsku, muzyka biblijna 24/7 oraz oficjalne playlisty.';
  } else if ((item.url || '').includes('/tv') || (item.title || '').includes('Smart TV')) {
    bodyText = 'Wirtualny telewizor Christian Culture: 6 stacji TV na żywo, pilot online i pełny ekran na smartfony i Smart TV!';
  } else if ((item.url || '').includes('/program') || (item.title || '').includes('Program TV')) {
    bodyText = 'Oficjalny program telewizyjny ekosystemu CC: sprawdź ramówkę na dziś i nadchodzące transmisje na żywo.';
  } else if ((item.url || '').includes('01-pismo-swiete')) {
    bodyText = 'Lekcja 1: Pismo Święte — Źródło Prawdy i Boże Objawienie. Poznaj fundament wiary i autorytet Słowa Bożego.';
  } else if ((item.url || '').includes('dzien-46')) {
    bodyText = 'Dzień 46 (Wj 16:1–36): Manna z nieba, chleb powszedni, Boże zaopatrzenie na pustyni i nienaruszalna świętość szabatu.';
  } else if ((item.url || '').includes('dzien-45')) {
    bodyText = 'Dzień 45 (Wj 15:1–27): Pieśń zwycięstwa nad morzem, gorzkie wody Mara i obietnica Boga: „Ja jestem PAN, twój Lekarz”.';
  } else if ((item.url || '').includes('dzien-44')) {
    bodyText = 'Dzień 44 (Wj 14:1–31): Przejście przez Morze Czerwone — „PAN będzie walczył za was, a wy milczcie”. Boże ocalenie!';
  } else if ((item.url || '').includes('dzien-43')) {
    bodyText = 'Dzień 43 (Wj 12:37–13:22): Wyjście z Egiptu — Boże prowadzenie w słupie obłoku we dnie i w słupie ognia w nocy.';
  } else if ((item.url || '').includes('dzien-42')) {
    bodyText = 'Dzień 42 (Wj 11:1–12:36): Święto Paschy, krew Baranka na odrzwiach w Goszen, sąd nad bóstwami Egiptu i odkupienie ludu Bożego.';
  } else if ((item.url || '').includes('dzien-41')) {
    bodyText = 'Dzień 41 (Wj 10:1–29): Plagi szarańczy i ciemności egipskiej — Boża suwerenność, sąd nad fałszywym światłem i wolność bez kompromisów.';
  } else if ((item.url || '').includes('dzien-40')) {
    bodyText = 'Dzień 40 (Wj 9:1–35): Pomór bydła, wrzody i bezprecedensowy grad z ogniem. Boża moc ponad pychą faraona i ochrona ziemi Goszen.';
  } else if ((item.url || '').includes('dzien-39')) {
    bodyText = 'Dzień 39 (Wj 8:1–32): Plagi żab, wszy i much — bezsilność czarowników („To jest palec Boży!”) i ochrona ziemi Goszen.';
  } else if ((item.url || '').includes('dzien-38')) {
    bodyText = 'Dzień 38 (Wj 7:1–25): Laska Aarona połykająca węże czarnoksiężników i woda Nilu zamieniona w krew.';
  } else if ((item.url || '').includes('dzien-37')) {
    bodyText = 'Dzień 37 (Wj 6:1–30): Objawienie Imienia JAHWE, 7 Bożych obietnic odkupienia i wyciągnięte Boże ramię.';
  } else if ((item.url || '').includes('dzien-36')) {
    bodyText = 'Dzień 36 (Wj 5:1–23): Pierwsza konfrontacja z faraonem, próba wiary i Boża wierność.';
  } else if ((item.url || '').includes('dzien-35')) {
    bodyText = 'Dzień 35 (Wj 4:1–31): Znaki z laską na Horebie, powołanie Aarona jako rzecznika i posłuszeństwo Bożemu wezwaniu.';
  } else if ((item.url || '').includes('dzien-34')) {
    bodyText = 'Dzień 34 (Wj 3:1–22): Płonący krzak, Święte Imię Boga i Boże zstąpienie na ratunek ludu.';
  } else if ((item.url || '').includes('dzien-33')) {
    bodyText = 'Dzień 33 (Wj 2:1–25): Z wód Nilu do pustyni Madian — ocalenie Mojżesza i Boża pamięć o przymierzu.';
  } else if ((item.url || '').includes('dzien-32')) {
    bodyText = 'Start Księgi Wyjścia! Dzień 32 (Wj 1:1–22): Nowy król, ucisk i Boże ocalenie — heroiczna wiara położnych Szifry i Pui.';
  } else if ((item.url || '').includes('dzien-31')) {
    bodyText = 'Dzień 31 (Rdz 50:1–26): Bóg obrócił to w dobro — wiara Józefa, pochówek Jakuba i Boża Opatrzność.';
  } else if ((item.url || '').includes('dzien-30')) {
    bodyText = 'Dzień 30 (Rdz 48:1–49:33): Błogosławieństwo Jakuba, proroctwo o Lwie z pokolenia Judy i Boża obietnica.';
  } else if ((item.url || '').includes('dzien-29')) {
    bodyText = 'Dzień 29 (Rdz 46:1–47:31): Bóg prowadzi swój lud do Egiptu — spotkanie Jakuba z Józefem w Goszen.';
  } else if ((item.url || '').includes('dzien-28')) {
    bodyText = 'Dzień 28 (Rdz 44:1–45:28): „Ja jestem Józef!” — wzruszające przebaczenie braciom i Boża Opatrzność.';
  } else if ((item.url || '').includes('dzien-27')) {
    bodyText = 'Dzień 27 (Rdz 42:1–43:34): Gdy przeszłość wraca — bracia Józefa w Egipcie, wyrzuty sumienia i Boża łaska.';
  } else if ((item.url || '').includes('dzien-26')) {
    bodyText = 'Dzień 26 (Rdz 40:1–41:57): Od więzienia do pałacu — sny faraona, Boża mądrość i zaopatrzenie w czasie głodu.';
  } else if ((item.url || '').includes('dzien-25')) {
    bodyText = 'Dzień 25 (Rdz 38:1–39:23): Józef w domu Potifara i w więzieniu — czystość, wierność w próbie i Boża obecność.';
  } else if ((item.url || '').includes('dzien-24')) {
    bodyText = 'Dzień 24 (Rdz 36:1–37:36): Józef — marzenie, zdrada i Boża Opatrzność ponad ludzką nienawiścią.';
  } else if ((item.url || '').includes('dzien-23')) {
    bodyText = 'Dzień 23 (Rdz 33:1–35:29): Pojednanie z Ezawem, powrót do Betel i odnowienie przymierza z Bogiem.';
  } else if ((item.url || '').includes('dzien-22')) {
    bodyText = 'Dzień 22 (Rdz 31:1–32:32): Jakub walczy z Bogiem nad potokiem Jabbok — przemiana człowieka i imię Izrael.';
  } else if ((item.url || '').includes('dzien-21')) {
    bodyText = 'Dzień 21 (Rdz 29:1–30:43): Bóg działa pośród niedoskonałych rodzin — służba u Labana i Boże błogosławieństwo.';
  } else if ((item.url || '').includes('dzien-20')) {
    bodyText = 'Dzień 20 (Rdz 28:1–22): Drabina Jakuba w Betel — Bóg jest bliżej, niż myślisz, i dotrzymuje obietnic.';
  } else if ((item.url || '').endsWith('/lumina') || (item.url || '') === 'https://polskieradio.cc/lumina') {
    bodyText = 'LUMINA: Wolna od manipulacji i algorytmów przestrzeń społeczności ludzi wiary.';
  } else if ((item.url || '').endsWith('/mess') || (item.url || '') === 'https://polskieradio.cc/mess') {
    bodyText = 'LumiMess: Bezpieczny chrześcijański komunikator. Czatuj, rozmawiaj i bądź blisko.';
  } else if ((item.url || '').endsWith('/akademia')) {
    bodyText = 'Akademia Biblijna & Kurs Codzienny: Systematyczne studium Pisma Świętego i bezpłatne kursy dla każdego.';
  } else if ((item.url || '').endsWith('/studium') || (item.title || '').includes('Studio Dobrego Słowa')) {
    bodyText = 'Studio Dobrego Słowa (SDS): Wykłady biblijne, seria Apokalipsa i prawda Pisma Świętego.';
  } else if ((item.title || '').includes('GEN-015') || (item.title || '').includes('Rodzaju 15')) {
    bodyText = 'Nowy rozdział w słuchowisku! Księga Rodzaju 15 (UBG): Przymierze z Abramem, gwiazdy na niebie i wiara (Rdz 15,6).';
  } else if ((item.title || '').includes('GEN-012') || (item.title || '').includes('Rodzaju 12')) {
    bodyText = 'Nowy rozdział w słuchowisku! Księga Rodzaju 12 (UBG): Powołanie Abrama, wyjście z Haranu i obietnica wielkiego narodu.';
  } else if ((item.url || '').includes('/kalendarz') || (item.title || '').toLowerCase().includes('kalendarz 2027')) {
    bodyText = 'Bezpłatny generator kalendarza ściennego 2027 (A4/PDF) — oznaczone szabaty, wersety i miejsce na notatki!';
  } else if (item.type === 'vod' || (item.url || '').includes('/vod')) {
    bodyText = 'Kino Chrześcijańskie VOD — bezpłatne filmy fabularne, ekranizacje biblijne i historie wiary z polskim lektorem!';
  } else if ((item.url || '').includes('/kursy/apokalipsa') || (item.title || '').includes('Księga Nadziei')) {
    bodyText = 'Cykl „Apokalipsa: Księga Nadziei” w Studio Dobrego Słowa — wykłady biblijne o proroctwach Pisma Świętego.';
  } else if (item.type === 'help' || item.category === 'CC Pomoc' || item.category === 'CC Help') {
    const cleanTopic = String(item.rawTitle || item.title || '').replace(/^CC (?:Pomoc|Help)\s*[:—–-]\s*/i, '').trim();
    const leadSnippet = String(item.lead || '').trim();
    bodyText = leadSnippet && leadSnippet.toLowerCase() !== cleanTopic.toLowerCase()
      ? `${cleanTopic} — ${leadSnippet}`
      : cleanTopic;
  } else {
    bodyText = item.title.trim()
      .replace(/^CCN News\s*[-–—:]\s*/i, '')
      .replace(/^Nowość Muzyczna:\s*/i, '')
      .replace(/^Kanał Transmisyjny:\s*/i, '')
      .replace(/^Książka:\s*/i, '')
      .replace(/^Wizytówka:\s*/i, '')
      .replace(/^Kraj\s*[-–—:]\s*/i, '')
      .replace(/^Świat\s*[-–—:]\s*/i, '')
      .replace(/\s*•\s*Polskie Radio CC.*$/i, '')
      .replace(/\s*–\s*CCN Historia.*$/i, '')
      .replace(/\s*\(\/[a-z0-9_/-]+\)\s*$/i, '')
      .trim();

    if (bodyText === bodyText.toUpperCase() && bodyText.length > 30) {
      bodyText = bodyText.charAt(0).toUpperCase() + bodyText.slice(1).toLowerCase();
      bodyText = bodyText
        .replace(/christian culture/gi, 'Christian Culture')
        .replace(/halloween/gi, 'Halloween')
        .replace(/wycliffe global alliance/gi, 'Wycliffe Global Alliance')
        .replace(/global scripture access/gi, 'Global Scripture Access')
        .replace(/„nie”/gi, '„NIE”')
        .replace(/\bpolsce\b/gi, 'Polsce')
        .replace(/\bpolska\b/gi, 'Polska')
        .replace(/\bpolski\b/gi, 'Polski')
        .replace(/\bpolskiego\b/gi, 'Polskiego')
        .replace(/\bpolskich\b/gi, 'Polskich')
        .replace(/\bpisma świętego\b/gi, 'Pisma Świętego')
        .replace(/\bsłowa bożego\b/gi, 'Słowa Bożego')
        .replace(/\btowarzystwo biblijne\b/gi, 'Towarzystwo Biblijne')
        .replace(/\btowarzystwa biblijnego\b/gi, 'Towarzystwa Biblijnego')
        .replace(/\bpolska rada ekumeniczna\b/gi, 'Polska Rada Ekumeniczna')
        .replace(/\bpolskiej rady ekumenicznej\b/gi, 'Polskiej Rady Ekumenicznej')
        .replace(/\bpolską radę ekumeniczną\b/gi, 'Polską Radę Ekumeniczną')
        .replace(/\bdni biblijne\b/gi, 'Dni Biblijne')
        .replace(/\bdniach biblijnych\b/gi, 'Dniach Biblijnych')
        .replace(/\bchsch\b/gi, 'ChSCh')
        .replace(/\bkrakowie\b/gi, 'Krakowie')
        .replace(/\bkraków\b/gi, 'Kraków')
        .replace(/\bwarszawie\b/gi, 'Warszawie')
        .replace(/\bboga\b/gi, 'Boga')
        .replace(/\bbogu\b/gi, 'Bogu')
        .replace(/\bbóg\b/gi, 'Bóg')
        .replace(/\bbożego\b/gi, 'Bożego')
        .replace(/\bbożej\b/gi, 'Bożej')
        .replace(/\bboży\b/gi, 'Boży')
        .replace(/\bbożym\b/gi, 'Bożym')
        .replace(/\bjakuba\b/gi, 'Jakuba')
        .replace(/\bjakub\b/gi, 'Jakub')
        .replace(/\bizaaka\b/gi, 'Izaaka')
        .replace(/\bizaak\b/gi, 'Izaak')
        .replace(/\bezawa\b/gi, 'Ezawa')
        .replace(/\bezaw\b/gi, 'Ezaw')
        .replace(/\brebeki\b/gi, 'Rebeki')
        .replace(/\brebeka\b/gi, 'Rebeka')
        .replace(/\bksiędze rodzaju\b/gi, 'Księdze Rodzaju')
        .replace(/\bksięga rodzaju\b/gi, 'Księga Rodzaju')
        .replace(/\bksiędze wyjścia\b/gi, 'Księdze Wyjścia')
        .replace(/\bksięga wyjścia\b/gi, 'Księga Wyjścia')
        .replace(/\bjezus\b/gi, 'Jezus')
        .replace(/\bchrystus\b/gi, 'Chrystus')
        .replace(/\bopen doors\b/gi, 'Open Doors')
        .replace(/\bpkwp\b/gi, 'PKWP')
        .replace(/\bnigerii\b/gi, 'Nigerii')
        .replace(/\bazji\b/gi, 'Azji')
        .replace(/\bbliskim wschodzie\b/gi, 'Bliskim Wschodzie')
        .replace(/\bbliski wschód\b/gi, 'Bliski Wschód')
        .replace(/\bgoliata\b/gi, 'Goliata')
        .replace(/\bgoliath\b/gi, 'Goliath')
        .replace(/\bdawida\b/gi, 'Dawida')
        .replace(/\bdawid\b/gi, 'Dawid')
        .replace(/\bcezarego rogowskiego\b/gi, 'Cezarego Rogowskiego')
        .replace(/\bcezary rogowsk[a-z]*\b/gi, 'Cezary Rogowski')
        .replace(/\bwiolett[a-z]* rogowsk[a-z]*\b/gi, 'Wioletta Rogowska')
        .replace(/\?\s+([a-ząćęłńóśźż])/g, (m, c) => '? ' + c.toUpperCase());
    }
  }

  let tweet = `${header}${subLine}${bodyText}\n\n${callToAction}${url}\n\n${hashtags}`;

  // Limit 280 znaków (każdy link i domena polskieradio.cc/* liczone przez X jako 23 znaki t.co)
  const calcLen = () => estimateXLength(tweet);

  if (calcLen() > 276) {
    // 1. Zredukuj dodatkowe hashtagi, aby zachować pełne zdanie tekstu lub wersetu
    if (tagList.length > 1) {
      const currentTags = [...tagList];
      while (currentTags.length > 1 && calcLen() > 276) {
        currentTags.pop();
        hashtags = currentTags.join(' ');
        tweet = `${header}${subLine}${bodyText}\n\n${callToAction}${url}\n\n${hashtags}`;
        if (calcLen() <= 276) {
          return tweet;
        }
      }
    }

    // 2. Skróć treść, zachowując zamykający cudzysłów
    while (calcLen() > 276 && bodyText.includes(' ')) {
      bodyText = bodyText.replace(/\s+\S+$/, '').trim();
      const cleaned = bodyText.replace(/\s+(według|w|z|do|i|a|o|na|oraz|ze|od|po|dla|pod|nad|u|przez)\s*$/i, '').trim();
      const closing = (bodyText.startsWith('„') || bodyText.startsWith('"')) ? '…”' : '…';
      tweet = `${header}${subLine}${cleaned}${closing}\n\n${callToAction}${url}\n\n${hashtags}`;
    }
  }

  return tweet;
}

// Publikacja przez Playwright w tle
async function publishToX(tweetText, imagePath, dryRun = false) {
  if (dryRun) {
    console.log('\n[DRY RUN CCN BROADCASTER] Podgląd wpisu:');
    console.log('───────────────────────────────────────────────────────');
    console.log(tweetText);
    console.log('───────────────────────────────────────────────────────');
    console.log('🖼️ Dedykowana grafika:', imagePath ? path.basename(imagePath) : 'Brak');
    return { success: true, dryRun: true };
  }

  const authToken = process.env.X_AUTH_TOKEN;
  if (!authToken) {
    throw new Error('Brak X_AUTH_TOKEN w .env.local. Zaloguj się lub wklej auth_token.');
  }

  if (!fs.existsSync(PROFILE_DIR)) fs.mkdirSync(PROFILE_DIR, { recursive: true });

  const context = await chromium.launchPersistentContext(PROFILE_DIR, {
    channel: 'chrome',
    headless: true,
    viewport: { width: 1280, height: 800 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
    args: ['--disable-blink-features=AutomationControlled', '--no-sandbox']
  }).catch(async () => {
    return await chromium.launchPersistentContext(PROFILE_DIR, {
      headless: true,
      viewport: { width: 1280, height: 800 },
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
      args: ['--disable-blink-features=AutomationControlled', '--no-sandbox']
    });
  });

  await context.addCookies([
    {
      name: 'auth_token',
      value: authToken,
      domain: '.x.com',
      path: '/',
      httpOnly: true,
      secure: true,
      sameSite: 'None'
    },
    {
      name: 'auth_token',
      value: authToken,
      domain: '.twitter.com',
      path: '/',
      httpOnly: true,
      secure: true,
      sameSite: 'None'
    }
  ]);

  let page = null;
  try {
    page = await context.newPage();
    console.log('🌐 [CCN Broadcaster] Otwieram x.com/home w tle...');
    await page.goto('https://x.com/home', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(3000);

    const currentUrl = page.url();
    if (currentUrl.includes('/login') || currentUrl.includes('/i/flow/login')) {
      throw new Error('[CCN Broadcaster BŁĄD AUTORYZACJI] Sesja X wygasła. Wymagane odświeżenie X_AUTH_TOKEN w .env.local.');
    }

    const dismissBlockingModals = async () => {
      const dialogs = page.locator('[role="dialog"]');
      const count = await dialogs.count().catch(() => 0);
      for (let i = count - 1; i >= 0; i--) {
        const dlg = dialogs.nth(i);
        const visible = await dlg.isVisible().catch(() => false);
        if (!visible) continue;
        const hasComposer = await dlg.locator('[data-testid="tweetTextarea_0"], [data-testid="tweetButton"], div[role="textbox"][contenteditable="true"]').count().catch(() => 0);
        if (hasComposer > 0) continue;
        const closeBtn = dlg.locator('[data-testid="app-bar-close"], button[aria-label="Close"], button[aria-label="Zamknij"], [role="button"][aria-label="Close"], [role="button"][aria-label="Zamknij"]').first();
        if (await closeBtn.isVisible({ timeout: 500 }).catch(() => false)) {
          console.log('🧹 [CCN Broadcaster] Zamykam wyskakujący baner/modal na X...');
          await closeBtn.click({ force: true }).catch(() => {});
          await page.waitForTimeout(600);
        } else {
          await page.keyboard.press('Escape').catch(() => {});
          await page.waitForTimeout(400);
        }
      }
    };

    await dismissBlockingModals();

    const composeDialog = page.locator('[role="dialog"][aria-modal="true"]').filter({
      has: page.locator('[data-testid="tweetTextarea_0"], [data-testid="tweetButton"], div[role="textbox"][contenteditable="true"]')
    }).last();
    const hasComposeDialog = (timeout = 1000) => composeDialog.isVisible({ timeout }).catch(() => false);

    const dialogTextareaSel = 'div[data-testid="tweetTextarea_0"], div[role="textbox"][contenteditable="true"], textarea';
    const inlineTextareaSel = 'div[data-testid="tweetTextarea_0"], div[role="textbox"][contenteditable="true"], main textarea, textarea[aria-label="What\'s happening?"], textarea[placeholder*="Co się dzieje"]';

    let isDialog = await hasComposeDialog(1000);
    let textarea = isDialog
      ? composeDialog.locator(dialogTextareaSel).first()
      : page.locator(inlineTextareaSel).first();

    const isReady = await textarea.isVisible({ timeout: 12000 }).catch(() => false);
    if (!isReady) {
      const sideNavBtn = page.locator('[data-testid="SideNav_NewTweet_Button"], a[href="/compose/post"]').first();
      if (await sideNavBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
        console.log('🔘 [CCN Broadcaster] Otwieram okno tworzenia posta (SideNav button)...');
        await sideNavBtn.click();
        await page.waitForTimeout(2000);
      } else {
        console.log('🌐 [CCN Broadcaster] Przechodzę bezpośrednio do x.com/compose/post...');
        await page.goto('https://x.com/compose/post', { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForTimeout(3000);
      }
      isDialog = await hasComposeDialog(2500);
      textarea = isDialog
        ? composeDialog.locator(dialogTextareaSel).first()
        : page.locator(inlineTextareaSel).last();
    }

    await textarea.waitFor({ state: 'visible', timeout: 25000 });
    await textarea.click({ timeout: 5000 }).catch(async () => {
      await textarea.focus().catch(() => {});
    });
    await page.waitForTimeout(500);

    // Wyczyść ewentualny stary szkic przed wpisaniem nowego posta
    const existingText = (await textarea.innerText().catch(() => '')).trim();
    if (existingText.length > 0) {
      await textarea.focus().catch(() => {});
      await page.keyboard.press('Control+A');
      await page.keyboard.press('Backspace');
      await page.waitForTimeout(400);
    }

    // 1. Wpisanie sformatowanego tekstu
    await page.keyboard.insertText(tweetText);
    console.log('📝 [CCN Broadcaster] Wpisano treść nowości...');
    await page.waitForTimeout(2000);

    // 2. Wgrywanie dedykowanej grafiki tematycznej
    if (imagePath && fs.existsSync(imagePath)) {
      console.log(`🖼️ [CCN Broadcaster] Załączam dedykowaną grafikę: ${path.basename(imagePath)}...`);
      isDialog = await hasComposeDialog(1000);
      const fileInput = isDialog
        ? composeDialog.locator('input[data-testid="fileInput"], input[type="file"]').first()
        : page.locator('input[data-testid="fileInput"], main input[type="file"], input[type="file"]').last();
      await fileInput.setInputFiles(imagePath);
      console.log('⏳ [CCN Broadcaster] Oczekuję na załadowanie podglądu załącznika...');
      try {
        await page.waitForSelector('div[data-testid="attachments"], div[aria-label*="Usuń"], div[aria-label*="Remove"], button[aria-label*="Remove"], button[aria-label*="Usuń"]', { timeout: 15000 });
        console.log('✅ [CCN Broadcaster] Dedykowana grafika została pomyślnie załączona!');
      } catch (e) {
        await page.waitForTimeout(4000);
      }
    }

    // 3. Wysłanie posta (przycisk TweetButton / Post z modalu lub inline + Control+Enter)
    console.log('🔘 [CCN Broadcaster] Wysyłam post...');
    await dismissBlockingModals();
    isDialog = await hasComposeDialog(1000);
    const layersPostBtn = page.locator('#layers [data-testid="tweetButton"]')
      .or(page.locator('#layers').getByRole('button', { name: /^(Post|Opublikuj|Wpis)$/i }))
      .last();
    const hasLayersComposer = !isDialog && (await layersPostBtn.isVisible({ timeout: 500 }).catch(() => false));
    const scope = isDialog ? composeDialog : (hasLayersComposer ? page.locator('#layers') : page.locator('main'));
    const postBtn = scope.locator('[data-testid="tweetButton"], [data-testid="tweetButtonInline"]')
      .or(scope.getByRole('button', { name: /^(Post|Opublikuj|Wpis)$/i }))
      .last();

    const btnVisible = await postBtn.isVisible({ timeout: 5000 }).catch(() => false);
    let btnDisabledBefore = btnVisible ? await postBtn.isDisabled().catch(() => false) : true;
    let ariaDisabledBefore = btnVisible ? await postBtn.getAttribute('aria-disabled').catch(() => 'false') : 'true';
    if (btnVisible && (btnDisabledBefore || ariaDisabledBefore === 'true')) {
      console.log('⏳ [CCN Broadcaster] Oczekuję na zakończenie wgrywania grafiki i aktywację przycisku Post...');
      for (let w = 0; w < 40; w++) {
        await page.waitForTimeout(500);
        btnDisabledBefore = await postBtn.isDisabled().catch(() => true);
        ariaDisabledBefore = await postBtn.getAttribute('aria-disabled').catch(() => 'false');
        if (!btnDisabledBefore && ariaDisabledBefore !== 'true') break;
      }
    }
    if (!btnVisible || btnDisabledBefore || ariaDisabledBefore === 'true') {
      await page.screenshot({ path: path.join(__dirname, '../x_debug_screen.png') }).catch(() => {});
      throw new Error(`[CCN Broadcaster BŁĄD PUBLIKACJI] Przycisk Post niedostępny lub nieaktywny (visible=${btnVisible}, disabled=${btnDisabledBefore}, ariaDisabled=${ariaDisabledBefore}).`);
    }
    await postBtn.click({ timeout: 10000 }).catch(async () => {
      console.log('⚠️ [CCN Broadcaster] Kliknięcie standardowe zablokowane — ponawiam kliknięciem DOM + force: true...');
      await postBtn.evaluate((el) => el.click()).catch(() => {});
      await page.waitForTimeout(800);
      if (await postBtn.isVisible({ timeout: 500 }).catch(() => false)) {
        await postBtn.click({ force: true }).catch(() => {});
      }
    });

    // Jeśli formularz nadal otwarty po 1.5s, ponów kliknięcie DOM oraz skrót Control+Enter
    await page.waitForTimeout(1500);
    const stillVisibleAfterClick = await postBtn.isVisible({ timeout: 1000 }).catch(() => false);
    const stillEnabledAfterClick = stillVisibleAfterClick
      ? !(await postBtn.isDisabled().catch(() => true)) && (await postBtn.getAttribute('aria-disabled').catch(() => 'false')) !== 'true'
      : false;
    if (stillEnabledAfterClick) {
      console.log('🔄 [CCN Broadcaster] Ponawiam próbę wysłania (DOM click + Control+Enter)...');
      await postBtn.evaluate((el) => el.click()).catch(() => {});
      await page.waitForTimeout(800);
      if (await postBtn.isVisible({ timeout: 500 }).catch(() => false)) {
        await textarea.focus().catch(() => {});
        await page.keyboard.press('Control+Enter');
      }
    }

    // Weryfikacja: powiadomienie o wysłaniu, zamknięcie modalu dialogowego lub wyczyszczenie pola inline
    const isSentMsg = (txt) => {
      const l = String(txt || '').toLowerCase();
      return l.includes('sent') || l.includes('wysłano') || l.includes('wysłany') || l.includes('opublikowano') || l.includes('post was sent');
    };

    const isInlineCleared = async () => {
      if (isDialog || hasLayersComposer) return false;
      const val = await textarea.inputValue().catch(async () => await textarea.innerText().catch(() => 'NONEMPTY'));
      return String(val || '').trim() === '';
    };

    let confirmed = isSentMsg(await page.locator('[role="alert"], div[data-testid="toast"]').first().innerText({ timeout: 1500 }).catch(() => ''));
    if (!confirmed) {
      for (let attempt = 0; attempt < 16; attempt++) {
        const alertTxt = await page.locator('[role="alert"], div[data-testid="toast"]').first().innerText({ timeout: 500 }).catch(() => '');
        if (isSentMsg(alertTxt)) {
          confirmed = true;
          break;
        }
        if (isDialog) {
          const dlgVisible = await composeDialog.isVisible().catch(() => false);
          if (!dlgVisible) {
            confirmed = true;
            break;
          }
        } else if (hasLayersComposer) {
          const layersBtnVisible = await layersPostBtn.isVisible().catch(() => false);
          if (!layersBtnVisible) {
            confirmed = true;
            break;
          }
        } else if (await isInlineCleared()) {
          confirmed = true;
          break;
        }
        await page.waitForTimeout(500);
      }
    }

    if (!confirmed) {
      const latestAlert = await page.locator('[role="alert"], div[data-testid="toast"]').first().innerText({ timeout: 1000 }).catch(() => '');
      const errorText = await page.locator('div[data-testid="error-detail"]').first().innerText({ timeout: 1000 }).catch(() => '');
      await page.screenshot({ path: path.join(__dirname, '../x_debug_screen.png') }).catch(() => {});
      throw new Error('[CCN Broadcaster BŁĄD PUBLIKACJI] Brak potwierdzenia wysłania posta na X. Treść komunikatu: "' + (errorText || latestAlert || 'brak alertu') + '". Zrzut ekranu zapisano w x_debug_screen.png');
    }

    await page.waitForTimeout(3000).catch(() => {});
    console.log('🎉 [CCN Broadcaster] Post został zweryfikowany i opublikowany na platformie X!');

    await page.close().catch(() => {});
    await Promise.race([context.close(), new Promise(r => setTimeout(r, 4000))]).catch(() => {});
    return { success: true };
  } catch (err) {
    if (page) await page.screenshot({ path: path.join(__dirname, '../x_debug_screen.png') }).catch(() => {});
    await Promise.race([context.close(), new Promise(r => setTimeout(r, 4000))]).catch(() => {});
    throw err;
  }
}

// Inteligentny wybór kandydata z zachowaniem zrównoważonej rotacji kategorii
function chooseNextCandidate(candidates, history, state, requestedType = null, requestedIndex = null) {
  if (requestedIndex !== null && candidates[requestedIndex]) {
    return { chosen: candidates[requestedIndex], nextIndex: requestedIndex };
  }

  const cleanUrl = (u) => (typeof u === 'string' ? u : (u?.url || '')).trim().toLowerCase().replace(/\/+$/, '');
  const recentUrls = new Set(history.slice(0, 15).map(h => cleanUrl(typeof h === 'string' ? h : h.url)));
  const lastItem = history[0] || {};
  const lastTitleLower = (lastItem.title || '').toLowerCase();
  const lastUrlLower = (lastItem.url || '').toLowerCase();

  const isTopicDuplicate = (cand) => {
    const candTitleLower = (cand.title || '').toLowerCase();
    const candUrlLower = (cand.url || '').toLowerCase();
    return (
      (lastTitleLower.includes('halloween') && candTitleLower.includes('halloween')) ||
      (lastTitleLower.includes('blackout') && candTitleLower.includes('blackout')) ||
      (lastTitleLower.includes('bioetyka') && candTitleLower.includes('bioetyka')) ||
      ((lastTitleLower.includes('studio dobrego słowa') || lastTitleLower.includes('sds')) &&
       (candTitleLower.includes('studio dobrego słowa') || candTitleLower.includes('sds'))) ||
      (lastItem.type === 'help' && cand.type === 'help') ||
      ((lastTitleLower.includes('z biblią za pan brat') || lastTitleLower.includes('kurs codzienny') || lastTitleLower.includes('akademia biblijna') || lastUrlLower.includes('kurscodzienny')) &&
       (candTitleLower.includes('z biblią za pan brat') || candTitleLower.includes('kurs codzienny') || candTitleLower.includes('akademia biblijna') || candUrlLower.includes('kurscodzienny')))
    );
  };

  // Ochrona przed powtarzaniem tego samego tematu kluczowego (np. książka i artykuł) w odstępie poniżej 10 postów
  const recentTopics = history.slice(0, 10).map(h => ((h.title || '') + ' ' + (h.url || '')).toLowerCase());
  const recentTopicIds = new Set(history.slice(0, 15).map(h => h?.topicId).filter(Boolean));
  const isTopicTooRecent = (cand) => {
    if (cand.topicId && recentTopicIds.has(cand.topicId)) return true;
    const cText = ((cand.title || '') + ' ' + (cand.url || '')).toLowerCase();
    const keywords = [
      'kod-zrodlowy', 'kod źródłowy',
      'pokonac-goliata', 'pokonać goliata',
      'prawda-bez-filtra', 'prawda bez filtra',
      'u-boku-diabla', 'u boku diabła',
      'bog-jest-miloscia', 'bóg jest miłością',
      'heatfix', 'mariusz'
    ];
    return keywords.some(kw => cText.includes(kw) && recentTopics.some(rt => rt.includes(kw)));
  };

  // Jeśli zażądano konkretnego typu
  if (requestedType) {
    const typeCandidates = candidates.filter(c => (c.type || 'news') === requestedType);
    if (typeCandidates.length > 0) {
      let cand = typeCandidates.find(c => !recentUrls.has(cleanUrl(c.url))) || typeCandidates[0];
      const idx = candidates.indexOf(cand);
      return { chosen: cand, nextIndex: idx };
    }
  }

  // Oblicz dystans od ostatniej publikacji każdego typu w historii
  const getDistanceSinceType = (t) => {
    const idx = history.findIndex(h => (h.type || 'news') === t);
    return idx === -1 ? 999 : idx;
  };

  const distVerse = getDistanceSinceType('verse');
  const distBook = getDistanceSinceType('book');
  const distMusic = getDistanceSinceType('music');
  const distProfile = getDistanceSinceType('profile');
  const distModule = getDistanceSinceType('module');
  const distVod = getDistanceSinceType('vod');
  const distHelp = getDistanceSinceType('help');
  const distCourse = getDistanceSinceType('course');
  const distNews = getDistanceSinceType('news');

  // Sprawdź priorytety filarów ekosystemu w kolejności najdłuższego braku publikacji
  // Dyrektywa Dowódcy: Werset dnia co ~1.5 - 2h (co 3-4 posty), książki, muzyka, profile regularnie
  const priorityTypes = [];
  if (distNews >= 5) priorityTypes.push({ type: 'news', dist: distNews });
  if (distHelp >= 5) priorityTypes.push({ type: 'help', dist: distHelp });
  if (distCourse >= 6) priorityTypes.push({ type: 'course', dist: distCourse });
  if (distBook >= 6) priorityTypes.push({ type: 'book', dist: distBook });
  if (distVerse >= 4) priorityTypes.push({ type: 'verse', dist: distVerse });
  if (distVod >= 6) priorityTypes.push({ type: 'vod', dist: distVod });
  if (distMusic >= 6) priorityTypes.push({ type: 'music', dist: distMusic });
  if (distProfile >= 8) priorityTypes.push({ type: 'profile', dist: distProfile });
  if (distModule >= 6) priorityTypes.push({ type: 'module', dist: distModule });

  priorityTypes.sort((a, b) => b.dist - a.dist);

  for (const p of priorityTypes) {
    const matching = candidates.filter(c => (c.type || 'news') === p.type);
    const available = matching.filter(c => !recentUrls.has(cleanUrl(c.url)) && !isTopicTooRecent(c) && !isTopicDuplicate(c));
    if (available.length > 0) {
      // Priorytet dla pozycji, które jeszcze nigdy nie były publikowane, a następnie o największym dystansie
      available.sort((a, b) => {
        const idxA = history.findIndex(h => (typeof h === 'string' ? h : h.url) === a.url);
        const idxB = history.findIndex(h => (typeof h === 'string' ? h : h.url) === b.url);
        const distA = idxA === -1 ? 9999 : idxA;
        const distB = idxB === -1 ? 9999 : idxB;
        return distB - distA;
      });
      const chosen = available[0];
      const nextIndex = candidates.indexOf(chosen);
      return { chosen, nextIndex };
    }
  }

  // Domyślna rotacja sekwencyjna z ochroną przed powtórzeniem tego samego tematu pod rząd
  let nextIndex = (state.lastIndex + 1) % candidates.length;
  let attempts = 0;
  while (attempts < candidates.length) {
    const cand = candidates[nextIndex];
    const candTitleLower = (cand.title || '').toLowerCase();
    const isRecent = recentUrls.has(cleanUrl(cand.url));

    // Ochrona przed dwoma postami o tym samym temacie pod rząd
    const isTopicDuplicate =
      (lastTitleLower.includes('halloween') && candTitleLower.includes('halloween')) ||
      (lastTitleLower.includes('blackout') && candTitleLower.includes('blackout')) ||
      (lastTitleLower.includes('bioetyka') && candTitleLower.includes('bioetyka')) ||
      ((lastTitleLower.includes('studio dobrego słowa') || lastTitleLower.includes('sds')) &&
       (candTitleLower.includes('studio dobrego słowa') || candTitleLower.includes('sds'))) ||
      (lastTitleLower.includes('dzień 33') && candTitleLower.includes('dzień 33')) ||
      (lastTitleLower.includes('dzien-33') && candTitleLower.includes('dzien-33')) ||
      (lastTitleLower.includes('dzień 34') && candTitleLower.includes('dzień 34')) ||
      (lastTitleLower.includes('dzien-34') && candTitleLower.includes('dzien-34')) ||
      (lastTitleLower.includes('płonący krzak') && candTitleLower.includes('płonący krzak')) ||
      ((lastTitleLower.includes('z biblią za pan brat') || lastTitleLower.includes('kurs codzienny') || lastTitleLower.includes('akademia biblijna')) &&
       (candTitleLower.includes('z biblią za pan brat') || candTitleLower.includes('kurs codzienny') || candTitleLower.includes('akademia biblijna')));

    // Ochrona przed dwoma postami tego samego typu pod rząd (np. 2x profile, 2x music, 2x help)
    const isTypeDuplicate = lastItem.type && cand.type === lastItem.type;
    const isSameTopicTwin = Boolean(cand.topicId && recentTopicIds.has(cand.topicId));

    if (!isRecent && !isTopicDuplicate && !isTypeDuplicate && !isSameTopicTwin) {
      break;
    }
    nextIndex = (nextIndex + 1) % candidates.length;
    attempts++;
  }

  return { chosen: candidates[nextIndex], nextIndex };
}

// Pojedynczy cykl publikacji
async function broadcastNext(dryRun = false, requestedType = null, requestedIndex = null) {
  const candidates = getAllEcosystemCandidates();
  if (candidates.length === 0) {
    throw new Error('Brak kandydatów do publikacji z ekosystemu.');
  }

  const history = loadHistory();
  const state = loadState();

  const { chosen, nextIndex } = chooseNextCandidate(candidates, history, state, requestedType, requestedIndex);

  const tweetText = formatBroadcasterTweet(chosen);
  const imagePath = resolveItemImage(chosen, ROOT);

  console.log(`\n📢 Wybrana pozycja z ekosystemu [${nextIndex + 1}/${candidates.length}]:`);
  console.log(`   Kategoria: ${chosen.category} (${chosen.type || 'standard'})`);
  console.log(`   Tytuł: "${chosen.title}"`);
  console.log(`   Link: ${chosen.url}`);
  console.log(`   Grafika: ${imagePath ? path.basename(imagePath) : 'BRAK'}`);

  await publishToX(tweetText, imagePath, dryRun);

  try {
    const { publishEcosystemItemToTablica } = await import('./publish-ecosystem-to-tablica.mjs');
    const tablicaRes = await publishEcosystemItemToTablica(chosen, { imagePath, dryRun });
    if (tablicaRes?.dryRun) {
      console.log(`📝 [DRY-RUN] Tablica LUMINA (${tablicaRes.author}): "${chosen.title}"`);
    } else if (tablicaRes?.ok) {
      console.log(`🕊️ Tablica LUMINA: opublikowano jako ${tablicaRes.author} (${tablicaRes.docId})`);
    } else if (tablicaRes?.skipped) {
      console.log(`ℹ Tablica LUMINA pominięta (${tablicaRes.reason})`);
    }
  } catch (err) {
    console.warn(`⚠ Tablica LUMINA ostrzeżenie: ${err.message}`);
  }

  if (!dryRun) {
    const publishedAt = new Date().toISOString();
    history.unshift({
      slug: chosen.url.split('/').filter(Boolean).pop(),
      title: chosen.title,
      url: chosen.url,
      type: chosen.type || 'news',
      topicId: chosen.topicId || null,
      image: imagePath ? path.basename(imagePath) : null,
      publishedAt,
      method: 'ccn_auto_broadcaster'
    });
    saveHistory(history);

    state.lastIndex = nextIndex;
    state.lastPostedAt = publishedAt;
    state.totalBroadcasts = (state.totalBroadcasts || 0) + 1;
    saveState(state);

    appendLog({
      timestamp: publishedAt,
      title: chosen.title,
      url: chosen.url,
      type: chosen.type || 'news',
      image: imagePath ? path.basename(imagePath) : null,
      status: 'PUBLISHED'
    });
  }

  return chosen;
}

// Losowy interwał: 24 do 36 minut (średnio 30 minut z nieregularnym rozkładem)
function getRandomNextDelayMinutes() {
  const minMin = 24;
  const maxMin = 36;
  return minMin + Math.random() * (maxMin - minMin);
}

// Pętla 24/7 (Daemon)
async function runDaemonLoop() {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('🚀 CCN NEWS BROADCASTER DAEMON 24/7 URUCHOMIONY');
  console.log('   Harmonogram: nieregularnie co ok. 30 minut (24–36 min)');
  console.log('   Kanał: platforma X (@csbwersetdnia)');
  console.log(`   Start: ${new Date().toISOString()}`);
  console.log('═══════════════════════════════════════════════════════════════\n');

  while (true) {
    try {
      console.log(`\n⏰ [${new Date().toLocaleTimeString('pl-PL')}] Rozpoczynam cykl publikacji...`);
      await broadcastNext(false);
    } catch (err) {
      console.error(`❌ [${new Date().toLocaleTimeString('pl-PL')}] Błąd publikacji:`, err.message);
      appendLog({
        timestamp: new Date().toISOString(),
        error: err.message,
        status: 'ERROR'
      });
    }

    const delayMinutes = getRandomNextDelayMinutes();
    const delayMs = Math.round(delayMinutes * 60 * 1000);
    const nextTime = new Date(Date.now() + delayMs);

    console.log(`⏳ Kolejna nieregularna publikacja za: ${delayMinutes.toFixed(1)} min (~${nextTime.toLocaleTimeString('pl-PL')})...`);
    await new Promise(resolve => setTimeout(resolve, delayMs));
  }
}

// CLI
async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const once = args.includes('--once');
  const loop = args.includes('--loop');
  const status = args.includes('--status');

  const typeIdx = args.indexOf('--type');
  const requestedType = typeIdx !== -1 && args[typeIdx + 1] ? args[typeIdx + 1].toLowerCase() : null;

  const indexIdx = args.indexOf('--index');
  const requestedIndex = indexIdx !== -1 && args[indexIdx + 1] ? parseInt(args[indexIdx + 1], 10) : null;

  if (status) {
    const s = loadState();
    const h = loadHistory();
    console.log('📊 STATUS CCN AUTO BROADCASTER:');
    console.log('   Łącznie publikacji:', s.totalBroadcasts || 0);
    console.log('   Ostatnia publikacja:', s.lastPostedAt || 'Brak');
    console.log('   Wpisów w historii:', h.length);
    process.exit(0);
  }

  if (loop) {
    await runDaemonLoop();
  } else {
    // Domyślnie lub z flagą --once
    await broadcastNext(dryRun, requestedType, requestedIndex);
    if (!dryRun) {
      console.log('✅ Pojedynczy cykl publikacji zakończony pomyślnie.');
      process.exit(0);
    } else {
      process.exit(0);
    }
  }
}

const isMainModule = process.argv[1] && (fileURLToPath(import.meta.url).toLowerCase() === path.resolve(process.argv[1]).toLowerCase() || process.argv[1].endsWith('ccn_auto_broadcaster.mjs'));
if (isMainModule) {
  main().catch(err => {
    console.error('BŁĄD KRYTYCZNY:', err.message);
    process.exit(1);
  });
}

// Wspólna rotacja dla Facebooka (Wektor1_VideoFactory/publish_facebook_ccn_news.js) — L0 04.11.2026: taka sama rotacja jak na X.
export { getAllEcosystemCandidates, chooseNextCandidate, resolveItemImage, formatBroadcasterTweet };

