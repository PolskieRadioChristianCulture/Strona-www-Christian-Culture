#!/usr/bin/env node
/**
 * Wyrównuje wszystkie lekcje Kursu Codziennego „Z Biblią za Pan Brat” (Dni 1–63+)
 * do jedynego kanonicznego wzoru Dnia 1 (akademia/kurscodzienny/dzien-01.html):
 *  - #kontakt-duchowny wyłącznie Duchowny: Mariusz • +48 608 337 477 (Zadzwoń / Wyślij SMS)
 *  - zakaz obcej karty „Wsparcie Duszpasterskie / kontakt@polskieradio.cc”
 *  - brak statycznego <section id="ccDailyShare"> (panel dynamiczny z cc-daily-course-share.js)
 *  - sekcja „Zostań patronem tej lekcji” (z /tablica?share=dzien-NN) dokładnie między #kontakt-duchowny a #jutro
 *  - kanoniczna stopka <footer> za </main>
 *
 * Użycie: node scripts/repair-kc-lessons-to-day1.mjs [dni...]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const AKAD_DIR = path.join(ROOT, 'akademia/kurscodzienny');
const pad2 = (n) => String(n).padStart(2, '0');

const CANONICAL_DUCHOWNY = `<!-- ── POROZMAWIAJ Z DUCHOWNYM ── -->
    <section class="p-6 rounded-2xl bg-gradient-to-br from-[#121722] to-[#0E121A] border border-amber-500/30 text-zinc-300 shadow-xl" id="kontakt-duchowny">
      <div class="flex flex-col md:flex-row items-center justify-between gap-6">
        <div class="flex items-center gap-4 text-center sm:text-left">
          <div class="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-2xl text-amber-300 shrink-0 shadow-lg">
            <i class="fa-solid fa-hands-praying"></i>
          </div>
          <div>
            <span class="text-[11px] font-bold uppercase tracking-widest text-amber-400 block mb-1">Duchowe wsparcie • Rozmowa</span>
            <h3 class="font-serif text-lg sm:text-xl font-bold text-white mb-1">Możesz na ten temat porozmawiać z duchownym</h3>
            <p class="text-xs sm:text-sm text-zinc-300">Duchowny: <strong class="text-white font-semibold">Mariusz</strong> • <span class="text-amber-200 font-mono font-semibold">+48 608 337 477</span></p>
          </div>
        </div>
        <div class="flex items-center gap-3 w-full sm:w-auto justify-center shrink-0">
          <a href="tel:+48608337477" class="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 font-bold text-xs uppercase tracking-wider shadow-lg hover:from-amber-400 hover:to-amber-500 min-h-[44px] transition">
            <i class="fa-solid fa-phone"></i>
            <span>Zadzwoń</span>
          </a>
          <a href="sms:+48608337477" class="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-200 hover:text-white hover:border-amber-400 font-bold text-xs uppercase tracking-wider min-h-[44px] transition">
            <i class="fa-solid fa-comment-sms"></i>
            <span>Wyślij SMS</span>
          </a>
        </div>
      </div>
    </section>`;

function canonicalPatronat(d) {
  const nn = pad2(d);
  return `<!-- ── WEZWANIE DO DZIAŁANIA: ZOSTAŃ PATRONEM TEJ LEKCJI ── -->
    <section class="kc-card border-amber-500/30 bg-gradient-to-br from-[#12100a] via-[#0E121A] to-[#07090E] shadow-xl">
      <div class="text-xs font-bold text-amber-400 uppercase tracking-widest mb-2 flex items-center gap-2">
        <i class="fa-solid fa-crown text-amber-400" aria-hidden="true"></i>
        <span>Patronat nad Słowem • Wezwanie do działania</span>
      </div>
      <h2 class="text-xl sm:text-2xl font-bold text-white mb-2">Zostań patronem tej lekcji</h2>
      <p class="text-zinc-300 text-sm leading-relaxed mb-6">
        Wszystkie materiały i lekcje w Christian Culture są w 100% bezpłatne. Możesz jednak zostać patronem tej lekcji i ponieść Boże Słowo dalej na 3 proste sposoby:
      </p>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <!-- Filar 1: Udostępnij w mediach społecznościowych -->
        <div class="p-4 rounded-2xl bg-zinc-900/80 border border-amber-500/20 flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-2.5 mb-2">
              <span class="w-6 h-6 rounded-full bg-amber-400 text-black font-extrabold text-xs flex items-center justify-center shrink-0">1</span>
              <h3 class="font-bold text-white text-sm">Udostępnij w mediach</h3>
            </div>
            <p class="text-xs text-zinc-400 mb-4">Dotrzyj do swoich znajomych i społeczności w sieci.</p>
          </div>
          <a href="/tablica?share=dzien-${nn}" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold text-xs hover:bg-amber-500/30 transition min-h-[44px]">
            <img src="/images/lumina/lumina-icon-transparent.png" alt="LUMINA" class="w-5 h-5 object-contain shrink-0" width="20" height="20" aria-hidden="true" /> <span>Udostępnij na Tablicy</span>
          </a>
        </div>

        <!-- Filar 2: Wyślij kilku znajomym -->
        <div class="p-4 rounded-2xl bg-zinc-900/80 border border-amber-500/20 flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-2.5 mb-2">
              <span class="w-6 h-6 rounded-full bg-amber-400 text-black font-extrabold text-xs flex items-center justify-center shrink-0">2</span>
              <h3 class="font-bold text-white text-sm">Wyślij kilku znajomym</h3>
            </div>
            <p class="text-xs text-zinc-400 mb-4">Przekaż link bliskim, którzy potrzebują dziś zachęty.</p>
          </div>
          <a href="https://wa.me/?text=Z%20Bibli%C4%85%20za%20Pan%20Brat%20%E2%80%94%20Dzie%C5%84%20${d}%3A%20https%3A%2F%2Fpolskieradio.cc%2Fakademia%2Fkurscodzienny%2Fdzien-${nn}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs hover:bg-emerald-500/30 transition min-h-[44px]">
            <i class="fa-brands fa-whatsapp text-sm" aria-hidden="true"></i> Wyślij na WhatsApp
          </a>
        </div>

        <!-- Filar 3: Przekaż uznanie (finansowe) -->
        <div class="p-4 rounded-2xl bg-zinc-900/80 border border-amber-500/20 flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-2.5 mb-2">
              <span class="w-6 h-6 rounded-full bg-amber-400 text-black font-extrabold text-xs flex items-center justify-center shrink-0">3</span>
              <h3 class="font-bold text-white text-sm">Przekaż uznanie (finansowe)</h3>
            </div>
            <p class="text-xs text-zinc-400 mb-4">Wesprzyj nagrania lektora TTS, studio i technologię misji.</p>
          </div>
          <a href="https://patronite.pl/osobowoscplus" target="_blank" rel="noopener noreferrer" class="w-[38px] h-[38px] min-w-[38px] min-h-[38px] p-0 rounded-full border border-rose-500/30 text-rose-400 text-xs font-semibold hover:bg-rose-500/10 inline-flex items-center justify-center" title="Wspieraj Misję Christian Culture" aria-label="Wspieraj Misję Christian Culture"><span>❤️</span><span class="sr-only">Wspieraj</span></a>
        </div>
      </div>
    </section>`;
}

const CANONICAL_FOOTER = `  <!-- ── FOOTER ── -->
  <footer class="mt-auto border-t border-brand-line bg-[#07090E] py-8 px-4 text-center text-xs text-zinc-500">
    <div class="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
      <div>
        <span class="font-display font-bold text-brand-gold">LUMINA BIBLE ACADEMY</span>
        <span>• Z Biblią za Pan Brat © 2026</span>
      </div>
      <div class="flex items-center gap-4">
        <a href="/akademia" class="hover:text-amber-300">Akademia</a>
        <a href="/mojabiblia" class="hover:text-amber-300">Biblia Online</a>
        <a href="/lumina" class="hover:text-amber-300">Społeczność LUMINA</a>
      </div>
    </div>
  </footer>`;

/** Znajduje dokładny zbalansowany blok <section ...>...</section> zaczynając od pasującego tagu otwierającego. */
function findBalancedSection(html, openTagRegex) {
  const m = openTagRegex.exec(html);
  if (!m) return null;
  const start = m.index;
  const tokenRe = /<\/?section\b[^>]*>/gi;
  tokenRe.lastIndex = start;
  let depth = 0;
  let tk;
  while ((tk = tokenRe.exec(html)) !== null) {
    if (tk[0].startsWith('</')) {
      depth--;
      if (depth === 0) {
        return { start, end: tokenRe.lastIndex, text: html.slice(start, tokenRe.lastIndex) };
      }
    } else {
      depth++;
    }
  }
  return null;
}

function includeLeadingComment(html, start, commentRe) {
  const head = html.slice(Math.max(0, start - 200), start);
  const m = commentRe.exec(head);
  if (!m) return start;
  return start - (head.length - m.index);
}

export function repairLessonHtml(rawHtml, d) {
  let html = rawHtml;
  const eol = html.includes('\r\n') ? '\r\n' : '\n';
  const nn = pad2(d);

  // 1. Naprawa #kontakt-duchowny
  const duchBlock = findBalancedSection(html, /<section\b[^>]*\bid=["']kontakt-duchowny["'][^>]*>/i);
  if (!duchBlock) {
    throw new Error(`Dzień ${nn}: brak sekcji #kontakt-duchowny`);
  }
  const duchBad =
    /Wsparcie Duszpasterskie|kontakt@polskieradio\.cc|nasi duszpasterze/i.test(duchBlock.text) ||
    !/Mariusz/.test(duchBlock.text) ||
    !/\+48\s*608\s*337\s*477/.test(duchBlock.text) ||
    !/tel:\+48608337477/.test(duchBlock.text) ||
    !/sms:\+48608337477/.test(duchBlock.text);
  if (duchBad) {
    const startWithComment = includeLeadingComment(
      html,
      duchBlock.start,
      /<!--[^>]*(?:ROZMOWA Z DUCHOWNYM|POROZMAWIAJ Z DUCHOWNYM|DUCHOWNY)[^>]*-->\s*$/i
    );
    html =
      html.slice(0, startWithComment) +
      CANONICAL_DUCHOWNY.replace(/\n/g, eol) +
      html.slice(duchBlock.end);
  }

  // 2. Usunięcie statycznego <section ... id="ccDailyShare">...</section>
  const shareBlock = findBalancedSection(html, /<section\b[^>]*\bid=["']ccDailyShare["'][^>]*>/i);
  if (shareBlock) {
    const startWithComment = includeLeadingComment(
      html,
      shareBlock.start,
      /<!--[^>]*UDOSTĘPNIANIE[^>]*-->\s*$/i
    );
    html = html.slice(0, startWithComment).replace(/[ \t]+$/, '') + html.slice(shareBlock.end);
  }

  // 3. Sekcja „Zostań patronem tej lekcji” dokładnie przed #jutro
  const jutroBlock = findBalancedSection(html, /<section\b[^>]*\bid=["']jutro["'][^>]*>/i);
  if (!jutroBlock) {
    throw new Error(`Dzień ${nn}: brak sekcji #jutro`);
  }
  const hasPatronat = /Zostań patronem tej lekcji/.test(html);
  const patronIdx = html.indexOf('Zostań patronem tej lekcji');
  if (!hasPatronat || patronIdx > jutroBlock.start) {
    if (hasPatronat) {
      const existingPat = findBalancedSection(html, /<section\b[^>]*>(?=[\s\S]{0,600}Zostań patronem tej lekcji)/i);
      if (existingPat) {
        const s0 = includeLeadingComment(html, existingPat.start, /<!--[^>]*PATRONEM TEJ LEKCJI[^>]*-->\s*$/i);
        html = html.slice(0, s0) + html.slice(existingPat.end);
      }
    }
    const jutroNow = findBalancedSection(html, /<section\b[^>]*\bid=["']jutro["'][^>]*>/i);
    const insertAt = includeLeadingComment(
      html,
      jutroNow.start,
      /<!--[^>]*ZAPOWIEDŹ:\s*JUTRO[^>]*-->\s*$/i
    );
    const indentMatch = html.slice(Math.max(0, insertAt - 20), insertAt).match(/(?:^|\n)([ \t]*)$/);
    const indent = indentMatch ? indentMatch[1] : '    ';
    const patBlock = canonicalPatronat(d).replace(/\n/g, eol);
    html =
      html.slice(0, insertAt) +
      patBlock +
      eol + eol + indent +
      html.slice(insertAt);
  }

  // 4. Kanoniczna stopka <footer> po #jutro (jak w Dniu 1: LUMINA BIBLE ACADEMY)
  const jutroEndIdx = html.indexOf('id="jutro"');
  const tailAfterJutro = html.slice(jutroEndIdx);
  const existingFooter = tailAfterJutro.match(/<footer\b[\s\S]*?<\/footer>/i);
  if (!existingFooter) {
    const mainClose = html.search(/<\/main>/i);
    if (mainClose === -1) {
      throw new Error(`Dzień ${nn}: brak </main> do wstawienia stopki`);
    }
    const afterMainIdx = mainClose + '</main>'.length;
    html =
      html.slice(0, afterMainIdx) +
      eol + eol + CANONICAL_FOOTER.replace(/\n/g, eol) +
      html.slice(afterMainIdx);
  } else if (!/LUMINA BIBLE ACADEMY/i.test(existingFooter[0])) {
    const absFooterStart = jutroEndIdx + existingFooter.index;
    const startWithComment = includeLeadingComment(html, absFooterStart, /<!--[^>]*FOOTER[^>]*-->\s*$/i);
    html =
      html.slice(0, startWithComment) +
      CANONICAL_FOOTER.replace(/\n/g, eol) +
      html.slice(absFooterStart + existingFooter[0].length);
  }

  // 5. Kontrole integralności przed zapisem
  const mainStart = html.search(/<main\b/i);
  const mainEnd = html.search(/<\/main>/i);
  const mainSlice = html.slice(mainStart, mainEnd);
  const opens = (mainSlice.match(/<section\b/gi) || []).length;
  const closes = (mainSlice.match(/<\/section>/gi) || []).length;
  if (opens !== closes) {
    throw new Error(`Dzień ${nn}: niezbalansowane <section> w <main> (${opens} != ${closes})`);
  }

  const iComp = html.indexOf('id="btn-complete-day"');
  const iDuch = html.indexOf('id="kontakt-duchowny"');
  const iPat = html.indexOf('Zostań patronem tej lekcji');
  const iJutro = html.indexOf('id="jutro"');
  const iFoot = html.search(/<footer\b/i);
  if (!(iComp > 0 && iDuch > iComp && iPat > iDuch && iJutro > iPat && iFoot > iJutro)) {
    throw new Error(`Dzień ${nn}: nieprawidłowa kolejność dołu strony (${iComp},${iDuch},${iPat},${iJutro},${iFoot})`);
  }
  if (/Wsparcie Duszpasterskie|kontakt@polskieradio\.cc|id=["']ccDailyShare["']/i.test(html)) {
    throw new Error(`Dzień ${nn}: pozostał niedozwolony blok po naprawie`);
  }

  return html;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argDays = process.argv.slice(2).map(Number).filter(Boolean);
  const allDays = argDays.length
    ? argDays
    : fs.readdirSync(AKAD_DIR)
        .map((f) => /^dzien-(\d+)\.html$/.exec(f)?.[1])
        .filter(Boolean)
        .map(Number)
        .sort((a, b) => a - b);

  let updatedFiles = 0;
  let repairedDays = 0;
  for (const d of allDays) {
    const nn = pad2(d);
    const srcPath = path.join(AKAD_DIR, `dzien-${nn}.html`);
    const raw = fs.readFileSync(srcPath, 'utf8');
    const fixed = repairLessonHtml(raw, d);

    const targets = [
      path.join(ROOT, `akademia/kurscodzienny/dzien-${nn}.html`),
      path.join(ROOT, `akademia/kurscodzienny/dzien-${nn}/index.html`),
      path.join(ROOT, `kursy/kurscodzienny/dzien-${nn}.html`),
      path.join(ROOT, `kursy/kurscodzienny/dzien-${nn}/index.html`),
    ];
    let dayChanged = false;
    for (const t of targets) {
      fs.mkdirSync(path.dirname(t), { recursive: true });
      const prev = fs.existsSync(t) ? fs.readFileSync(t, 'utf8') : null;
      if (prev !== fixed) {
        fs.writeFileSync(t, fixed, 'utf8');
        updatedFiles++;
        dayChanged = true;
      }
    }
    if (dayChanged) repairedDays++;
  }

  // Synchronizacja pakietów kolejki (Dzień 62 i Dzień 63)
  const queueMap = [
    { day: 62, qFile: path.join(ROOT, 'kolejka-publikacji/kurs-codzienny/2026-12-01/lekcja.html') },
    { day: 63, qFile: path.join(ROOT, 'kolejka-publikacji/kurs-codzienny/2026-12-02/lekcja.html') },
  ];
  for (const { day, qFile } of queueMap) {
    if ((!argDays.length || argDays.includes(day)) && fs.existsSync(qFile)) {
      const canonical = fs.readFileSync(path.join(AKAD_DIR, `dzien-${pad2(day)}.html`), 'utf8');
      if (fs.readFileSync(qFile, 'utf8') !== canonical) {
        fs.writeFileSync(qFile, canonical, 'utf8');
        updatedFiles++;
      }
    }
  }

  console.log(`✅ Wyrównano ${repairedDays} dni (${allDays.length} sprawdzonych), zaktualizowano ${updatedFiles} plików Clean URL / kolejki.`);
}
