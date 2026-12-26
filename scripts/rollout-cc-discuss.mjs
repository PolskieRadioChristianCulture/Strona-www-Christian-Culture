#!/usr/bin/env node
/**
 * Idempotent rollout of components/cc-discuss.js ("Dołącz do dyskusji" pill)
 * across Christian Culture content families:
 *   1. Akademia Apokalipsa lessons (all lekcja-*.html + lekcja-XX/index.html)
 *   2. CCN News articles (hero graphic overlay: ccn-media-box, ccn-hero-figure, .hero .frame)
 *   3. Core book pages (jak-sie-narobic-i-nie-zarobic, jak-znalezc-czas-na-wszystko, pokonac-goliata, bog-jest-miloscia, kod)
 *
 * Strictly NEVER touches protected live TV channels.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SCRIPT_TAG = '<script src="/components/cc-discuss.js" defer></script>';

function escAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function extractTitle(html, fallback) {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!m) return fallback;
  return m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 140) || fallback;
}

function ensureScript(html) {
  if (/cc-discuss\.js/i.test(html)) return html;
  return html.replace(/<\/body>/i, `${SCRIPT_TAG}\n</body>`);
}

let stats = { akademia: 0, news: 0, books: 0, skipped: 0 };

// 1. Akademia Apokalipsa lessons
const apoDir = path.join(ROOT, 'akademia', 'apokalipsa');
if (fs.existsSync(apoDir)) {
  const targets = [];
  for (const entry of fs.readdirSync(apoDir, { withFileTypes: true })) {
    if (entry.isFile() && /^lekcja-\d+\.html$/i.test(entry.name)) {
      targets.push({ file: path.join(apoDir, entry.name), slug: entry.name.replace(/\.html$/i, '') });
    } else if (entry.isDirectory() && /^lekcja-\d+$/i.test(entry.name)) {
      const idx = path.join(apoDir, entry.name, 'index.html');
      if (fs.existsSync(idx)) targets.push({ file: idx, slug: entry.name });
    }
  }
  for (const t of targets) {
    let html = fs.readFileSync(t.file, 'utf8');
    if (html.includes('data-cc-discuss')) { stats.skipped++; continue; }
    const m = html.match(/(allowfullscreen[^>]*>\s*<\/iframe>\s*<\/div>)/i);
    if (!m) { stats.skipped++; continue; }
    const title = extractTitle(html, `Apokalipsa ${t.slug}`);
    const tag = `<div style="margin:-24px 0 28px;" data-cc-discuss="lesson:apokalipsa-${escAttr(t.slug)}" data-cc-title="${escAttr(title)}" data-cc-url="/akademia/apokalipsa/${escAttr(t.slug)}"></div>`;
    html = html.replace(m[1], `${m[1]}\n    ${tag}`);
    html = ensureScript(html);
    fs.writeFileSync(t.file, html, 'utf8');
    stats.akademia++;
  }
}

// 2. CCN News articles (overlay pill inside hero graphic wrapper)
const newsDir = path.join(ROOT, 'news');
if (fs.existsSync(newsDir)) {
  const targets = [];
  for (const entry of fs.readdirSync(newsDir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith('.html') && entry.name !== 'index.html') {
      targets.push({ file: path.join(newsDir, entry.name), slug: entry.name.replace(/\.html$/i, '') });
    } else if (entry.isDirectory()) {
      const idx = path.join(newsDir, entry.name, 'index.html');
      if (fs.existsSync(idx)) targets.push({ file: idx, slug: entry.name });
    }
  }
  for (const t of targets) {
    let html = fs.readFileSync(t.file, 'utf8');
    if (html.includes('data-cc-discuss')) { stats.skipped++; continue; }
    const heroMatch = html.match(/(<(?:figure|div)[^>]*class="[^"]*(?:ccn-media-box|ccn-hero-figure)[^"]*"[^>]*>|<header class="hero">\s*<div class="frame">)/i);
    if (!heroMatch) { stats.skipped++; continue; }
    const title = extractTitle(html, t.slug);
    const tag = `<div data-cc-discuss="news:${escAttr(t.slug)}" data-cc-placement="overlay" data-cc-title="${escAttr(title)}" data-cc-url="/news/${escAttr(t.slug)}"></div>`;
    html = html.replace(heroMatch[1], `${heroMatch[1]}\n  ${tag}`);
    html = ensureScript(html);
    fs.writeFileSync(t.file, html, 'utf8');
    stats.news++;
  }
}

// 3. Core book pages
const bookFiles = [
  'jak-sie-narobic-i-nie-zarobic.html',
  'jak-znalezc-czas-na-wszystko.html',
  'pokonac-goliata.html',
  'bog-jest-miloscia.html',
  'kod.html'
];
for (const name of bookFiles) {
  const file = path.join(ROOT, name);
  if (!fs.existsSync(file)) continue;
  let html = fs.readFileSync(file, 'utf8');
  if (html.includes('data-cc-discuss')) { stats.skipped++; continue; }
  const slug = name.replace(/\.html$/i, '');
  const title = extractTitle(html, slug);
  const coverWrap = html.match(/(<div[^>]*class="[^"]*(?:hero-book-wrap|book-cover-wrap|cover-wrap)[^"]*"[^>]*>)/i);
  if (coverWrap) {
    const tag = `<div data-cc-discuss="book:${escAttr(slug)}" data-cc-placement="overlay" data-cc-title="${escAttr(title)}" data-cc-url="/${escAttr(slug)}"></div>`;
    html = html.replace(coverWrap[1], `${coverWrap[1]}\n  ${tag}`);
  } else if (/<\/main>/i.test(html)) {
    const tag = `<div data-cc-discuss="book:${escAttr(slug)}" data-cc-title="${escAttr(title)}" data-cc-url="/${escAttr(slug)}"></div>`;
    html = html.replace(/<\/main>/i, `${tag}\n</main>`);
  } else {
    stats.skipped++;
    continue;
  }
  html = ensureScript(html);
  fs.writeFileSync(file, html, 'utf8');
  stats.books++;
}

console.log('ROLLOUT COMPLETE:', JSON.stringify(stats));
