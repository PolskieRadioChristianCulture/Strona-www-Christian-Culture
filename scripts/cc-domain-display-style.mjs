#!/usr/bin/env node
// Zapis adresu „PolskieRadio.cc” w tekście widocznym dla ludzi (@007, polecenie L0 01.12.2026).
//
// Domena jest nieczuła na wielkość liter, więc „PolskieRadio.cc” działa tak samo jak „polskieradio.cc”,
// ale jest czytelniejsze. Skrypt zmienia WYŁĄCZNIE tekst widoczny:
//   - węzły tekstowe HTML (poza <script>, <style>, <noscript>? — noscript też jest widoczny, zostaje),
//   - <title>,
//   - atrybuty opisowe: alt, title, aria-label, placeholder, data-share-text,
//   - <meta> z tekstem udostępniania: description, og:title, og:description, og:site_name,
//     og:image:alt, twitter:title, twitter:description, twitter:image:alt, application-name,
//     apple-mobile-web-app-title.
// Nigdy nie rusza: href, src, srcset, action, content=URL (og:url, og:image), canonical, JSON-LD,
// kodu JS/CSS, adresów e-mail (kontakt@polskieradio.cc), subdomen (x.polskieradio.cc)
// ani ścieżek po ukośniku (zmienia się tylko sama domena).
//
// Użycie:
//   node scripts/cc-domain-display-style.mjs --check  <pliki|katalogi>...   (spis, bez zapisu)
//   node scripts/cc-domain-display-style.mjs --write  <pliki|katalogi>...
//   node scripts/cc-domain-display-style.mjs --json   ...                   (wynik jako JSON)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DISPLAY_DOMAIN = 'PolskieRadio.cc';

// Sama domena (opcjonalnie z https:// i www.), nie część e-maila, subdomeny ani dłuższego słowa.
const DOMAIN_RE = /(?<![\w@.\-\/])((?:https?:\/\/)?(?:www\.)?)polskieradio\.cc(?![\w\-])/g;

const TEXT_ATTRS = new Set(['alt', 'title', 'aria-label', 'placeholder', 'data-share-text']);
const SHARE_META = new Set([
  'description', 'og:title', 'og:description', 'og:site_name', 'og:image:alt',
  'twitter:title', 'twitter:description', 'twitter:image:alt', 'application-name',
  'apple-mobile-web-app-title',
]);
const RAW_TEXT = new Set(['script', 'style', 'textarea', 'template', 'svg', 'code', 'pre']);

/** Zamiana w zwykłym tekście. Zwraca [nowyTekst, liczbaZamian]. */
export function styleDomainText(text) {
  let count = 0;
  const out = String(text).replace(DOMAIN_RE, (_m, prefix) => {
    count += 1;
    return `${prefix}${DISPLAY_DOMAIN}`;
  });
  return [out, count];
}

function attrValue(tag, name) {
  const re = new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i');
  const m = tag.match(re);
  return m ? (m[2] ?? m[3] ?? '') : null;
}

function styleTag(tag) {
  let count = 0;
  const lower = tag.slice(0, 6).toLowerCase();
  if (lower.startsWith('<meta')) {
    const key = (attrValue(tag, 'name') || attrValue(tag, 'property') || '').toLowerCase();
    if (!SHARE_META.has(key)) return [tag, 0];
    const out = tag.replace(/(\scontent\s*=\s*)("([^"]*)"|'([^']*)')/i, (m, lead, quoted, dq, sq) => {
      const value = dq ?? sq ?? '';
      if (/^\s*https?:\/\//i.test(value)) return m; // content będący adresem zostaje
      const [nv, c] = styleDomainText(value);
      count += c;
      const q = quoted[0];
      return `${lead}${q}${nv}${q}`;
    });
    return [out, count];
  }
  const out = tag.replace(/(\s)([a-zA-Z_:][-a-zA-Z0-9_:.]*)(\s*=\s*)("([^"]*)"|'([^']*)')/g, (m, sp, name, eq, quoted, dq, sq) => {
    if (!TEXT_ATTRS.has(name.toLowerCase())) return m;
    const [nv, c] = styleDomainText(dq ?? sq ?? '');
    count += c;
    const q = quoted[0];
    return `${sp}${name}${eq}${q}${nv}${q}`;
  });
  return [out, count];
}

/** Zmienia tekst widoczny w dokumencie HTML. Zwraca { html, count }. */
export function styleDomainHtml(html) {
  const src = String(html);
  let out = '';
  let count = 0;
  let i = 0;
  while (i < src.length) {
    const lt = src.indexOf('<', i);
    if (lt === -1) {
      const [t, c] = styleDomainText(src.slice(i));
      out += t; count += c; break;
    }
    if (lt > i) {
      const [t, c] = styleDomainText(src.slice(i, lt));
      out += t; count += c;
    }
    if (src.startsWith('<!--', lt)) {
      const end = src.indexOf('-->', lt + 4);
      const stop = end === -1 ? src.length : end + 3;
      out += src.slice(lt, stop); i = stop; continue;
    }
    if (/^<[!?]/.test(src.slice(lt, lt + 2))) {
      const end = src.indexOf('>', lt);
      const stop = end === -1 ? src.length : end + 1;
      out += src.slice(lt, stop); i = stop; continue;
    }
    // Koniec tagu z uwzględnieniem cudzysłowów w atrybutach.
    let j = lt + 1; let quote = null;
    for (; j < src.length; j += 1) {
      const ch = src[j];
      if (quote) { if (ch === quote) quote = null; continue; }
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '>') break;
    }
    const tag = src.slice(lt, Math.min(j + 1, src.length));
    const nameMatch = tag.match(/^<\/?\s*([a-zA-Z][a-zA-Z0-9-]*)/);
    if (!nameMatch) { out += '<'; i = lt + 1; continue; }
    const name = nameMatch[1].toLowerCase();
    const closing = tag[1] === '/';
    const [newTag, c] = closing ? [tag, 0] : styleTag(tag);
    out += newTag; count += c; i = lt + tag.length;
    if (!closing && RAW_TEXT.has(name) && !tag.endsWith('/>')) {
      const endRe = new RegExp(`</\\s*${name}\\s*>`, 'i');
      const rest = src.slice(i);
      const m = rest.match(endRe);
      const stop = m ? i + m.index : src.length;
      out += src.slice(i, stop); i = stop;
    }
  }
  return { html: out, count };
}

function walk(target, files) {
  const st = fs.statSync(target);
  if (st.isDirectory()) {
    for (const entry of fs.readdirSync(target)) {
      if (entry === 'node_modules' || entry.startsWith('.')) continue;
      walk(path.join(target, entry), files);
    }
  } else if (/\.html?$/i.test(target)) files.push(target);
}

function main(argv) {
  const write = argv.includes('--write');
  const asJson = argv.includes('--json');
  const targets = argv.filter((a) => !a.startsWith('--'));
  const files = [];
  for (const t of targets) walk(t, files);
  const report = [];
  let total = 0;
  for (const file of files) {
    const raw = fs.readFileSync(file);
    const bom = raw[0] === 0xef && raw[1] === 0xbb && raw[2] === 0xbf;
    const text = raw.toString('utf8');
    const { html, count } = styleDomainHtml(text);
    if (!count) continue;
    total += count;
    report.push({ file: file.replace(/\\/g, '/'), count });
    if (write) fs.writeFileSync(file, html, 'utf8'); // BOM zachowany: jest częścią tekstu (﻿)
    void bom;
  }
  if (asJson) console.log(JSON.stringify({ files: report.length, replacements: total, report }, null, 2));
  else {
    for (const r of report) console.log(`${String(r.count).padStart(4)}  ${r.file}`);
    console.log(`${write ? 'ZMIENIONO' : 'DO ZMIANY'}: ${report.length} plików, ${total} zamian`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2));
}
