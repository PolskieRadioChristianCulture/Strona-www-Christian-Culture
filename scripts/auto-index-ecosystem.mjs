#!/usr/bin/env node
/**
 * Automatyczne dopisywanie nowych publicznych stron ekosystemu Christian Culture
 * do kanonicznego katalogu `szukaj/catalog.json` i lustra `data/cc-search-index.json`
 * (wspólne źródło prawdy dla Wyszukiwarki CC @w, /szukaj oraz AI dla Jezusa).
 *
 * Użycie:
 *   node scripts/auto-index-ecosystem.mjs
 *   node scripts/auto-index-ecosystem.mjs --dry-run
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const DRY = process.argv.includes('--dry-run');
const BASE = 'https://polskieradio.cc';
const catalogPath = path.join(ROOT, 'szukaj', 'catalog.json');
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
if (!Array.isArray(catalog.items)) throw new Error('catalog.items is not an array');

const PRIVATE_RE = /(mission-control|ccmc|admin|owner|login|private|test\/|staging|backup)/i;

function decodeHtml(s) {
  return String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMeta(html) {
  const titleM = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const descM = html.match(/<meta\s+[^>]*name=["']description["'][^>]*content=["']([\s\S]*?)["']/i)
    || html.match(/<meta\s+[^>]*content=["']([\s\S]*?)["'][^>]*name=["']description["']/i);
  const noindex = /<meta\s+[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html);
  const title = decodeHtml(titleM ? titleM[1] : '').replace(/\s*\|\s*PolskieRadio\.cc\s*$/i, '').replace(/\s*\|\s*Christian Culture\s*$/i, '').trim();
  const description = decodeHtml(descM ? descM[1] : '').slice(0, 260);
  return { title, description, noindex };
}

function normUrl(u) {
  const s = String(u || '').trim().toLowerCase();
  return s
    .replace(/^https?:\/\/(www\.)?polskieradio\.cc/, '')
    .replace(/\/index\.html$/, '/')
    .replace(/\/+$/, '') || '/';
}

const existingUrls = new Set(catalog.items.map(i => normUrl(i.url)));

const scanTargets = [
  { rel: 'wiara-poza-scena/index.html', url: `${BASE}/wiara-poza-scena/`, category: 'Wiara poza sceną', type: 'section', tags: ['wiara poza sceną', 'świadectwa', 'wywiady', 'artykuły', 'gwiazdy'] },
  { rel: 'wiara-poza-scena/agnieszka-chylinska/index.html', url: `${BASE}/wiara-poza-scena/agnieszka-chylinska/`, category: 'Wiara poza sceną', type: 'article', tags: ['wiara poza sceną', 'agnieszka chylińska', 'artykuł', 'ewangelia'] },
  { rel: 'sylwestrowa-samotnosc/index.html', url: `${BASE}/sylwestrowa-samotnosc/`, category: 'Książki', type: 'book', tags: ['książka', 'sylwestrowa samotność', 'wioletta rogowska', 'ebook'] },
  { rel: 'news/podkowa-lesna/index.html', url: `${BASE}/news/podkowa-lesna/`, category: 'CCN News', type: 'page', tags: ['ccn news', 'wiadomości lokalne', 'podkowa leśna', 'mazowsze', 'miasto-ogród'] },
  { rel: 'news/dilbeek/index.html', url: `${BASE}/news/dilbeek/`, category: 'CCN News', type: 'page', tags: ['ccn news', 'wiadomości lokalne', 'dilbeek', 'belgia', 'polonia'] },
];

// Dynamically discover all /wiara-poza-scena/*/index.html and /news/*/index.html city hubs
const wpsRoot = path.join(ROOT, 'wiara-poza-scena');
if (fs.existsSync(wpsRoot)) {
  for (const ent of fs.readdirSync(wpsRoot, { withFileTypes: true })) {
    if (!ent.isDirectory() || ent.name === 'grafiki') continue;
    const rel = `wiara-poza-scena/${ent.name}/index.html`;
    if (fs.existsSync(path.join(ROOT, rel))) {
      scanTargets.push({
        rel,
        url: `${BASE}/wiara-poza-scena/${ent.name}/`,
        category: 'Wiara poza sceną',
        type: 'article',
        tags: ['wiara poza sceną', ent.name.replace(/-/g, ' '), 'świadectwo', 'artykuł']
      });
    }
  }
}

const CITY_SLUGS = ['amsterdam','berlin','bruksela','chicago','dilbeek','dublin','londyn','nowy-jork','oslo','podkowa-lesna','toronto','zakopane',
  'warszawa','krakow','lodz','wroclaw','poznan','gdansk','szczecin','bydgoszcz','lublin','bialystok','katowice','gdynia','czestochowa','radom','torun','kielce','rzeszow','olsztyn','opole','zielona-gora','gorzow-wielkopolski','ostrowiec-swietokrzyski','stalowa-wola'];
for (const slug of CITY_SLUGS) {
  const rel = `news/${slug}/index.html`;
  if (fs.existsSync(path.join(ROOT, rel))) {
    scanTargets.push({
      rel,
      url: `${BASE}/news/${slug}/`,
      category: 'CCN News',
      type: 'page',
      tags: ['ccn news', 'wiadomości lokalne', slug.replace(/-/g, ' '), 'miasto']
    });
  }
}

let added = 0;
const addedList = [];
for (const t of scanTargets) {
  if (PRIVATE_RE.test(t.rel) || PRIVATE_RE.test(t.url)) continue;
  const key = normUrl(t.url);
  if (existingUrls.has(key)) continue;
  const full = path.join(ROOT, t.rel);
  if (!fs.existsSync(full)) continue;
  const html = fs.readFileSync(full, 'utf8');
  const { title, description, noindex } = extractMeta(html);
  if (noindex || !title) continue;
  catalog.items.push({
    title,
    category: t.category,
    url: t.url,
    description: description || title,
    tags: Array.from(new Set(t.tags)),
    type: t.type,
    access: 'public',
    lang: 'pl'
  });
  existingUrls.add(key);
  added++;
  addedList.push(`${t.url} — ${title}`);
}

if (added > 0) {
  catalog.totalItems = catalog.items.length;
  catalog.updatedAt = new Date().toISOString();
  console.log(`Added ${added} new entries:`);
  for (const line of addedList) console.log('  +', line);
  if (!DRY) {
    fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2) + '\n', 'utf8');
    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'sync-search-index.mjs'), '--sync'], { stdio: 'inherit' });
  }
} else {
  console.log('Catalog already up to date (0 new entries).');
  if (!DRY) {
    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'sync-search-index.mjs'), '--sync'], { stdio: 'inherit' });
  }
}
