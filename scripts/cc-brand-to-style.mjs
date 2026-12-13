#!/usr/bin/env node
// Kanoniczna pisownia akcji marki CC: wspieramTO, udostępniamTO, lubięTO, podbijTO, ogłośTO
// (Dyrektywa L0 13.12.2026: JOMA-STD-PISOWNIA-TO-20261213).
//
// Wzorowany na scripts/cc-domain-display-style.mjs: zmienia WYŁĄCZNIE tekst widoczny:
//   - węzły tekstowe HTML (poza <script>, <style>, <textarea>, <template>, <svg>, <code>, <pre>),
//   - <title>,
//   - atrybuty opisowe: alt, title, aria-label, placeholder, data-share-text,
//   - <meta> z tekstem udostępniania: description, og:title, og:description, og:site_name,
//     og:image:alt, twitter:title, twitter:description, twitter:image:alt, application-name,
//     apple-mobile-web-app-title.
// Nigdy nie rusza: URL-i (/wspieramto, /ogłośTo), href, src, srcset, action, id, class,
// canonical, og:url, JSON-LD, kodu JS/CSS, e-maili ani zwykłych zdań opisowych.
//
// Użycie:
//   node scripts/cc-brand-to-style.mjs --check  <pliki|katalogi>...
//   node scripts/cc-brand-to-style.mjs --write  <pliki|katalogi>...
//   node scripts/cc-brand-to-style.mjs --json   ...
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TEXT_ATTRS = new Set(['alt', 'title', 'aria-label', 'placeholder', 'data-share-text']);
const SHARE_META = new Set([
  'description', 'og:title', 'og:description', 'og:site_name', 'og:image:alt',
  'twitter:title', 'twitter:description', 'twitter:image:alt', 'application-name',
  'apple-mobile-web-app-title',
]);
const RAW_TEXT = new Set(['script', 'style', 'textarea', 'template', 'svg', 'code', 'pre']);

const FROZEN_OR_SKIPPED_PATH_RE = /(?:^|\/)(?:node_modules|\.git|\.pages-release|ccmc|obs|embed|admin|pilot|live|mission[._-]?control|test\/wspieraj|test\/analityka|lumi-kids\/app)(?:\/|$)|(?:^|\/)(?:cctv24[^/]*|bcm24[^/]*|obs[^/]*|embed[^/]*|admin[^/]*|pilot[^/]*|mission[._-]?control[^/]*|stream-scene[^/]*|snadaniowa-live[^/]*|zapolske-live[^/]*|[^/]*[-_.]live(?:[-_.][^/]*)?|live[-_][^/]*)\.html$/i;

// Chronimy adresy URL, ścieżki zaczynające się od / oraz adresy e-mail przed jakąkolwiek podmianą.
const PROTECTED_SPAN_RE = /https?:\/\/[^\s"'<>)\]]+|(?:www\.)?polskieradio\.cc\/[^\s"'<>)\]]*|(?<=^|[\s("'„,;:=])\/[A-Za-z0-9_%\-ąćęłńóśźżĄĆĘŁŃÓŚŹŻ/.?#=&+]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/gi;

const PROSE_NEUTER_CONTINUATION = '(?![ \\t\\u00A0]+(?:dzieło|dzielo|dzieła|dziela|miejsce|miejsca|radio|radia|wydawnictwo|nagranie|nagrania|świadectwo|swiadectwo|pismo|spotkanie|słowo|slowo|wszystko|wydarzenie|kazanie|projektu|każdego|kazdego|co|któr|ktor|dalej)\\b)';

const RULES = [
  // wspieramTO — formy łączne (zawsze marka; czyste małe „wspieramto” pomijamy poza jawnym kontekstem, by nie ruszać slugów/kluczy)
  {
    re: /(?<![\p{L}\p{N}_-])(?:WspieramTO|WspieramTo|Wspieramto|wspieramTo|WSPIERAMTO)(?![\p{L}\p{N}_-])/gu,
    to: 'wspieramTO',
  },
  // wspieramTO — formy rozdzielne z wielkim TO/To
  {
    re: /(?<![\p{L}\p{N}_-])(?:Wspieram|WSPIERAM|wspieram)[ \t\u00A0]+(?:TO|To)(?![\p{L}\p{N}_-])/gu,
    to: 'wspieramTO',
  },
  // wspieramTO — „Wspieram to” / „WSPIERAM to” poza zwykłą frazą z dopełnieniem
  {
    re: new RegExp(`(?<![\\p{L}\\p{N}_-])(?:Wspieram|WSPIERAM)[ \\t\\u00A0]+to(?![\\p{L}\\p{N}_-])${PROSE_NEUTER_CONTINUATION}`, 'gu'),
    to: 'wspieramTO',
  },
  // udostępniamTO — formy łączne lub z wielkim TO/To
  {
    re: /(?<![\p{L}\p{N}_-])(?:UdostępniamTO|UdostępniamTo|Udostępniamto|udostępniamTo|UDOSTĘPNIAMTO)(?![\p{L}\p{N}_-])/gu,
    to: 'udostępniamTO',
  },
  {
    re: /(?<![\p{L}\p{N}_-])(?:Udostępniam|UDOSTĘPNIAM|udostępniam)[ \t\u00A0]+(?:TO|To)(?![\p{L}\p{N}_-])/gu,
    to: 'udostępniamTO',
  },
  {
    re: new RegExp(`(?<![\\p{L}\\p{N}_-])(?:Udostępniam|UDOSTĘPNIAM)[ \\t\\u00A0]+to(?![\\p{L}\\p{N}_-])${PROSE_NEUTER_CONTINUATION}`, 'gu'),
    to: 'udostępniamTO',
  },
  // lubięTO — wyłącznie formy łączne lub z wielkim TO (nigdy zwykłe „lubię to” w prozie)
  {
    re: /(?<![\p{L}\p{N}_-])(?:LubięTO|LubięTo|Lubięto|lubięTo|LUBIĘTO)(?![\p{L}\p{N}_-])/gu,
    to: 'lubięTO',
  },
  {
    re: /(?<![\p{L}\p{N}_-])(?:Lubię|LUBIĘ|lubię)[ \t\u00A0]+(?:TO|To)(?![\p{L}\p{N}_-])/gu,
    to: 'lubięTO',
  },
  // podbijTO
  {
    re: /(?<![\p{L}\p{N}_-])(?:PodbijTO|PodbijTo|Podbijto|podbijTo|PODBIJTO)(?![\p{L}\p{N}_-])/gu,
    to: 'podbijTO',
  },
  {
    re: /(?<![\p{L}\p{N}_-])(?:Podbij|PODBIJ|podbij)[ \t\u00A0]+(?:TO|To)(?![\p{L}\p{N}_-])/gu,
    to: 'podbijTO',
  },
  {
    re: new RegExp(`(?<![\\p{L}\\p{N}_-])(?:Podbij|PODBIJ)[ \\t\\u00A0]+to(?![\\p{L}\\p{N}_-])${PROSE_NEUTER_CONTINUATION}`, 'gu'),
    to: 'podbijTO',
  },
  // ogłośTO
  {
    re: /(?<![\p{L}\p{N}_-])(?:OgłośTO|OgłośTo|Ogłośto|ogłośTo|OGŁOŚTO)(?![\p{L}\p{N}_-])/gu,
    to: 'ogłośTO',
  },
  {
    re: /(?<![\p{L}\p{N}_-])(?:Ogłoś|OGŁOŚ|ogłoś)[ \t\u00A0]+(?:TO|To)(?![\p{L}\p{N}_-])/gu,
    to: 'ogłośTO',
  },
];

export function shouldSkipBrandToFile(relPath) {
  const norm = String(relPath || '').replaceAll('\\', '/').replace(/^\.\//, '');
  return FROZEN_OR_SKIPPED_PATH_RE.test(norm);
}

function applyRulesToSegment(segment) {
  let count = 0;
  let cur = segment;
  for (const rule of RULES) {
    cur = cur.replace(rule.re, (match) => {
      if (match === rule.to) return match;
      count += 1;
      return rule.to;
    });
  }
  return [cur, count];
}

/** Zamiana w zwykłym tekście (z ochroną URL-i, ścieżek i e-maili). Zwraca [nowyTekst, liczbaZamian]. */
export function styleBrandToText(text) {
  const src = String(text);
  let out = '';
  let count = 0;
  let lastIdx = 0;
  PROTECTED_SPAN_RE.lastIndex = 0;
  let m;
  while ((m = PROTECTED_SPAN_RE.exec(src)) !== null) {
    if (m.index > lastIdx) {
      const [part, c] = applyRulesToSegment(src.slice(lastIdx, m.index));
      out += part;
      count += c;
    }
    out += m[0];
    lastIdx = m.index + m[0].length;
  }
  if (lastIdx < src.length) {
    const [part, c] = applyRulesToSegment(src.slice(lastIdx));
    out += part;
    count += c;
  }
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
      if (/^\s*https?:\/\//i.test(value)) return m;
      const [nv, c] = styleBrandToText(value);
      count += c;
      const q = quoted[0];
      return `${lead}${q}${nv}${q}`;
    });
    return [out, count];
  }
  const out = tag.replace(/(\s)([a-zA-Z_:][-a-zA-Z0-9_:.]*)(\s*=\s*)("([^"]*)"|'([^']*)')/g, (m, sp, name, eq, quoted, dq, sq) => {
    if (!TEXT_ATTRS.has(name.toLowerCase())) return m;
    const [nv, c] = styleBrandToText(dq ?? sq ?? '');
    count += c;
    const q = quoted[0];
    return `${sp}${name}${eq}${q}${nv}${q}`;
  });
  return [out, count];
}

/** Zmienia tekst widoczny w dokumencie HTML. Zwraca { html, count }. */
export function styleBrandToHtml(html) {
  const src = String(html);
  let out = '';
  let count = 0;
  let i = 0;
  while (i < src.length) {
    const lt = src.indexOf('<', i);
    if (lt === -1) {
      const [t, c] = styleBrandToText(src.slice(i));
      out += t; count += c; break;
    }
    if (lt > i) {
      const [t, c] = styleBrandToText(src.slice(i, lt));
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

function walk(target, files, rootDir) {
  const st = fs.statSync(target);
  if (st.isDirectory()) {
    const base = path.basename(target);
    if (base === 'node_modules' || base.startsWith('.')) return;
    for (const entry of fs.readdirSync(target)) {
      if (entry === 'node_modules' || entry.startsWith('.')) continue;
      walk(path.join(target, entry), files, rootDir);
    }
  } else if (/\.html?$/i.test(target)) {
    const rel = path.relative(rootDir, target).replaceAll('\\', '/');
    if (!shouldSkipBrandToFile(rel)) files.push(target);
  }
}

function main(argv) {
  const write = argv.includes('--write');
  const asJson = argv.includes('--json');
  const targets = argv.filter((a) => !a.startsWith('--'));
  const rootDir = process.cwd();
  const scanTargets = targets.length ? targets : ['.'];
  const files = [];
  for (const t of scanTargets) walk(path.resolve(rootDir, t), files, rootDir);
  const report = [];
  let total = 0;
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const { html, count } = styleBrandToHtml(text);
    if (!count) continue;
    total += count;
    const rel = path.relative(rootDir, file).replaceAll('\\', '/');
    report.push({ file: rel, count });
    if (write) fs.writeFileSync(file, html, 'utf8');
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
