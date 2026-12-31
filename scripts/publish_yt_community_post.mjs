/**
 * ============================================================================
 * CHRISTIAN CULTURE — YOUTUBE COMMUNITY ENGINE (POSTY, ANKIETY, QUIZY, GRAFIKI)
 * Automatycznie podtrzymuje kontakt z widzami na 7 głównych kanałach YouTube CC.
 *
 * Harmonogram tygodniowy (--daily, codziennie o 12:00 Europe/Warsaw):
 *   • Poniedziałek / Czwartek -> Quiz biblijny z bieżącej lekcji Kursu Codziennego
 *   • Wtorek / Piątek         -> Ankieta tekstowa dla widzów (rotacja tematów)
 *   • Środa / Sobota          -> Post z grafiką 1:1 (Wiadomość z Nieba, Apokalipsa, Biblia Audio, MojaBiblia, LUMINA, WspieramTO)
 *   • Niedziela               -> Post z grafiką 1:1 i wersetem na nowy tydzień
 *
 * Użycie:
 *   node scripts/publish_yt_community_post.mjs --daily
 *   node scripts/publish_yt_community_post.mjs --daily --channel "Osobowość +"
 *   node scripts/publish_yt_community_post.mjs --type poll --daily
 * ============================================================================
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { launchStudio } from './yt_studio_session.mjs';
import {
  generateWiadomoscZNiebaCard,
  findWiadomoscZNiebaEntry,
  TEMPLATE_PATH
} from './generate_wiadomosc_z_nieba_card.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const STATE_PATH = path.join(ROOT, 'data', 'yt_community_posts_state.json');

export const COMMUNITY_CHANNELS = [
  { name: 'Osobowość +', id: 'UCHmPxDM2zzlUAf5ZvlotPLw', handle: '@osobowośćPLUS' },
  { name: 'Christian Culture TV', id: 'UCG5Y4dwJi5436Gu6QH3nNUQ', handle: '@ChristianCultureTV' },
  { name: 'Polskie Radio CHRISTIAN CULTURE', id: 'UCNnCdsJ-K6FXulZzXZHWkjQ', handle: '@RadioChristianCulture' },
  { name: 'CC Women', id: 'UC-LPFt-vmJCeap746DOWMgw', handle: '@CCWomen7' },
  { name: 'CC Men', id: 'UCUpuq9JS7jitIcm9iBn0jnA', handle: '@CCMen7' },
  { name: 'Werset Dnia - Chrześcijański Serwis Biblijny', id: 'UCyOvW5DuDLVq5XWFyijgtbw', handle: '@wersetdnia_ChSB' },
  { name: 'Biblia Audio Christian Culture', id: 'UCCqHRCEuSDhlRcvcQ6qM1Kw', handle: '@bibliaaudiocc' }
];

const POLL_BANK = [
  {
    id: 'poll_morning_habit',
    question: 'O której porze najchętniej sięgasz po Słowo Boże lub słuchasz Biblii Audio? 📖☀️',
    options: ['Wcześnie rano (przed pracą)', 'W drodze / w samochodzie', 'Po południu w przerwie', 'Wieczorem przed snem']
  },
  {
    id: 'poll_prayer_focus',
    question: 'O co najbardziej potrzebujesz dziś modlitwy? Zaznacz w ankiecie lub napisz w komentarzu — modlimy się razem! 🙏',
    options: ['Pokój serca i uwolnienie od stresu', 'Zdrowie dla mnie lub bliskich', 'Mądrość w ważnej decyzji', 'Wzmocnienie wiary i rodziny']
  },
  {
    id: 'poll_favorite_format',
    question: 'Która seria z naszego ekosystemu Christian Culture najbardziej pomaga Ci na co dzień? ✨',
    options: ['Biblia Audio (słuchowisko)', 'Apokalipsa Dzień po Dniu', 'Kurs Codzienny „Z Biblią za Pan Brat”', 'Wiadomość z Nieba i Radio 24/7']
  },
  {
    id: 'poll_bible_book',
    question: 'Jaką księgę Biblii najchętniej studiujesz razem z nami w tym miesiącu? 📖',
    options: ['Księga Rodzaju i Wyjścia', 'Psalmy i Przypowieści', 'Ewangelie (Jana, Mateusza)', 'Księga Apokalipsy i proroctwa']
  }
];

export async function loadTodayWiadomoscZNieba(
  ymd,
  {
    allowRemoteFetch = true,
    dataPath = path.join(ROOT, 'wiadomosc-z-nieba', 'data.json'),
    cardDir = path.join(ROOT, 'images', 'social', 'yt-community')
  } = {}
) {
  try {
    const entry = await findWiadomoscZNiebaEntry(ymd, { allowRemoteFetch, dataPath, syncLocal: false });
    if (!entry?.verse?.text || !(entry?.verse?.referencePl || entry?.verse?.reference)) return null;
    const datedCard = path.join(cardDir, `wiadomosc_z_nieba_${ymd}.jpg`);
    return {
      ref: String(entry.verse.referencePl || entry.verse.reference).trim(),
      text: String(entry.verse.text).trim(),
      translation: String(entry.verse.translation || 'BCC').trim(),
      image: fs.existsSync(datedCard) ? datedCard : null,
      expectedCard: datedCard
    };
  } catch {
    return null;
  }
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

export async function assertValidCommunityImage(
  imagePath,
  { requireRenderedVerse = false, templatePath = TEMPLATE_PATH } = {}
) {
  if (!imagePath || typeof imagePath !== 'string') {
    throw new Error('Brak ścieżki grafiki do publikacji na YouTube Community.');
  }
  const absPath = path.resolve(imagePath);
  if (!fs.existsSync(absPath)) {
    throw new Error(`Plik grafiki nie istnieje: ${absPath}`);
  }
  const stat = fs.statSync(absPath);
  if (stat.size < 5000) {
    throw new Error(`Plik grafiki jest podejrzanie mały (${stat.size} B): ${absPath}`);
  }

  const baseLower = path.basename(absPath).toLowerCase();
  if (baseLower.includes('szablon-1x1') || baseLower.includes('szablon')) {
    throw new Error(`ZABLOKOWANO publikację pustego szablonu graficznego (${baseLower}) na YouTube Community!`);
  }

  if (templatePath && fs.existsSync(templatePath)) {
    if (sha256File(absPath) === sha256File(templatePath)) {
      throw new Error(`ZABLOKOWANO publikację grafiki identycznej z pustym szablonem szablon-1x1.jpg (${absPath})!`);
    }
  }

  const meta = await sharp(absPath).metadata();
  if (!meta.width || !meta.height || meta.width < 400 || meta.height < 400) {
    throw new Error(`Nieprawidłowe wymiary grafiki (${meta.width}x${meta.height}): ${absPath}`);
  }

  const isWznCard = requireRenderedVerse || baseLower.startsWith('wiadomosc_z_nieba_');
  if (isWznCard) {
    if (!templatePath || !fs.existsSync(templatePath)) {
      throw new Error(`Brak szablonu referencyjnego do weryfikacji karty Wiadomość z Nieba: ${templatePath}`);
    }
    const extractRect = { left: 475, top: 238, width: 560, height: 690 };
    const [tplBuf, imgBuf] = await Promise.all([
      sharp(templatePath).resize(1080, 1080).extract(extractRect).removeAlpha().raw().toBuffer(),
      sharp(absPath).resize(1080, 1080).extract(extractRect).removeAlpha().raw().toBuffer()
    ]);
    let changedPixels = 0;
    let brightTextPixels = 0;
    for (let i = 0; i < tplBuf.length; i += 3) {
      const diff =
        Math.abs(imgBuf[i] - tplBuf[i]) +
        Math.abs(imgBuf[i + 1] - tplBuf[i + 1]) +
        Math.abs(imgBuf[i + 2] - tplBuf[i + 2]);
      if (diff > 45) changedPixels++;
      if (
        (imgBuf[i] > 160 || imgBuf[i + 1] > 160 || imgBuf[i + 2] > 160) &&
        tplBuf[i] < 80 &&
        tplBuf[i + 1] < 80 &&
        tplBuf[i + 2] < 80
      ) {
        brightTextPixels++;
      }
    }
    if (changedPixels < 2500 || brightTextPixels < 1500) {
      throw new Error(
        `ZABLOKOWANO kartę Wiadomość z Nieba bez wersetu! (changedPixels=${changedPixels}, brightTextPixels=${brightTextPixels}, file=${absPath})`
      );
    }
  }

  return { ok: true, path: absPath, width: meta.width, height: meta.height };
}

export async function validateCommunityPayload(payload, opts = {}) {
  if (!payload) {
    throw new Error('Brak ładunku posta YouTube Community.');
  }
  if (payload.type === 'poll' || payload.type === 'quiz') return payload;
  const imgPath = payload.image || payload.imagePath;
  if (!payload.text || !String(payload.text).trim()) {
    throw new Error(`Post obrazkowy (${payload.id || 'unknown'}) nie zawiera treści tekstowej.`);
  }
  if (String(payload.id || '').startsWith('promo_wiadomosc_z_nieba_')) {
    const txt = String(payload.text);
    if (!txt.includes('„') || (!txt.includes('Biblia Christian Culture') && !txt.includes('BCC') && !txt.includes('UBG'))) {
      throw new Error(`Post Wiadomość z Nieba (${payload.id}) nie zawiera pełnego wersetu dnia ze źródłem — publikacja zablokowana!`);
    }
  }
  await assertValidCommunityImage(imgPath, {
    ...opts,
    requireRenderedVerse: Boolean(payload.requiresRenderedVerse || String(payload.id || '').startsWith('promo_wiadomosc_z_nieba_'))
  });
  return payload;
}

export async function buildPromoBank(ymd, opts = {}) {
  const wzn = await loadTodayWiadomoscZNieba(ymd, opts);
  const wznSourceLabel = wzn && wzn.translation === 'BCC' ? 'Biblia Christian Culture' : 'Biblia Christian Culture (BCC)';
  const wznText = wzn
    ? [
        `📩 Masz dziś nową Wiadomość z Nieba:`,
        '',
        `„${wzn.text}”`,
        `— ${wzn.ref} (${wznSourceLabel})`,
        '',
        `Każdego dnia o 07:00 czeka na Ciebie świeży werset ze Słowa Bożego i chwila refleksji na dobry dzień.`,
        '',
        `📖 Otwórz dzisiejszą Wiadomość z Nieba:`,
        `https://polskieradio.cc/wiadomosc-z-nieba/`,
        '',
        `📻 Radio 24/7, Biblia Audio, MojaBiblia i Kurs Codzienny (zawsze bezpłatnie):`,
        `https://polskieradio.cc`,
        '',
        `Napisz w komentarzu, jak ten werset przemawia dziś do Ciebie! 💛`,
        `#WiadomośćZNieba #Biblia #SłowoBoże #ChristianCulture #Wiara`
      ].join('\n')
    : null;

  return [
    {
      id: 'promo_organizer_2027',
      image: path.join(ROOT, 'images', 'promo', 'blizej-boga-organizer-2027-kobieta.jpg'),
      text: [
        '📖 BLIŻEJ BOGA — każdego dnia!',
        '',
        'A gdyby technologia pomagała Ci budować głębszą relację z Jezusem?',
        '',
        'Poznaj chrześcijański organizer Christian Culture, który łączy codzienne planowanie, Biblię, rozwój duchowy, zadania i radio chrześcijańskie w jednym miejscu.',
        '',
        'Nie musisz czekać do nowego roku. Zacznij już dziś!',
        '',
        '👉 https://polskieradio.cc/organizer/',
        '',
        'Zaplanuj swój dzień. Zadbaj o swoje życie duchowe. Bądź bliżej Boga.',
        '',
        'Podaj dalej! ❤️',
        '',
        '#BliżejBoga #ChristianCulture #Jezus #Biblia'
      ].join('\n'),
      resolveForChannel(ch) {
        const name = String(ch?.name || '');
        const kobieta = path.join(ROOT, 'images', 'promo', 'blizej-boga-organizer-2027-kobieta.jpg');
        const mezczyzna = path.join(ROOT, 'images', 'promo', 'blizej-boga-organizer-2027-mezczyzna.jpg');
        let image;
        if (/women/i.test(name)) image = kobieta;
        else if (/\bmen\b/i.test(name)) image = mezczyzna;
        else image = COMMUNITY_CHANNELS.findIndex((c) => c.name === name) % 2 === 0 ? kobieta : mezczyzna;
        return { ...this, image };
      }
    },
    {
      id: `promo_wiadomosc_z_nieba_${ymd}`,
      image: wzn?.image || null,
      requiresRenderedVerse: true,
      text: wznText
    },
    {
      id: 'promo_apokalipsa_dpd',
      image: 'H:\\Mój dysk\\Apokalipsa Dzień po Dniu\\cover_spotify_3000x3000.jpg',
      text: [
        '📖 „Apokalipsa Dzień po Dniu” — 365 krótkich rozważań, werset po wersecie przez wszystkie 22 rozdziały Księgi Objawienia!',
        '',
        'Każdego dnia publikujemy nowy odcinek na YouTube oraz na Spotify, aby proroctwa Biblii były jasne, praktyczne i pełne nadziei w Jezusie Chrystusie.',
        '',
        '🎧 Słuchaj na Spotify: https://open.spotify.com/show/4gzexFk8sksSCFCkFb769E',
        '🌐 Pełny ekosystem i Kurs Codzienny: https://polskieradio.cc/akademia',
        '',
        'Słuchasz już z nami codziennie? Daj znać w komentarzu! 👇',
        '#ApokalipsaDzieńPoDniu #Apokalipsa #Biblia #ChristianCulture'
      ].join('\n')
    },
    {
      id: 'promo_mojabiblia_akademia',
      image: path.join(ROOT, 'images', 'academy', 'akademia_biblijna_logo_gold.jpg'),
      text: [
        '📖 Czy znasz już bezpłatną interlinearną MojaBiblia i Kurs Codzienny „Z Biblią za Pan Brat”?',
        '',
        'Codziennie nowa lekcja z komentarzem, kodami Stronga (hebrajski / grecki) i 20 pytaniami quizu — krok po kroku przez wszystkie 66 ksiąg Pisma Świętego!',
        '',
        '👉 Dzisiejsza lekcja: https://polskieradio.cc/akademia',
        '👉 Czytaj Biblię (UBG + interlinia): https://polskieradio.cc/mojabiblia',
        '',
        'Który dzień kursu masz już za sobą? Napisz poniżej! ✨',
        '#ZBibliąZaPanBrat #MojaBiblia #AkademiaBiblijna #ChristianCulture'
      ].join('\n')
    }
  ];
}

function loadState() {
  if (fs.existsSync(STATE_PATH)) {
    try { return JSON.parse(fs.readFileSync(STATE_PATH, 'utf8')); } catch {}
  }
  return { version: '1.0', postsByDate: {}, promoIndex: 0, pollIndex: 0 };
}

function saveState(state) {
  fs.mkdirSync(path.dirname(STATE_PATH), { recursive: true });
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2), 'utf8');
}

function getWarsawDateInfo() {
  const now = new Date();
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw' }).format(now);
  const dowStr = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Warsaw', weekday: 'short' }).format(now);
  const dowMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const [y, m, d] = ymd.split('-').map(Number);
  let kcDay = 56;
  if (y === 2026 && m === 10) kcDay = d;
  else if (y === 2026 && m === 11) kcDay = 31 + d;
  else if (y === 2026 && m === 12) kcDay = 61 + d;
  return { ymd, dow: dowMap[dowStr] ?? 3, kcDay };
}

function loadQuizFromKcDay(kcDay) {
  const p = path.join(ROOT, 'akademia', 'kurscodzienny', `dzien-${kcDay}.html`);
  if (!fs.existsSync(p)) return null;
  const html = fs.readFileSync(p, 'utf8');
  const m = html.match(/const QUIZ_DATA = (\[[\s\S]*?\]);/);
  if (!m) return null;
  try {
    const arr = JSON.parse(m[1]);
    if (!Array.isArray(arr) || arr.length === 0) return null;
    const item = arr[0];
    const cleanQ = item.q.replace(/^\d+\.\s*/, '');
    return {
      question: `📖 Quiz Biblijny (Dzień ${kcDay} Kursu Codziennego): ${cleanQ}\n\nPełna lekcja i 20 pytań 👉 https://polskieradio.cc/akademia/kurscodzienny/dzien-${kcDay}`,
      options: item.a.slice(0, 4).map(o => o.slice(0, 80)),
      correctIndex: item.c ?? 0
    };
  } catch {
    return null;
  }
}

export async function buildDailyPostPayload(state, forcedType = null, opts = {}) {
  const { ymd, dow, kcDay } = getWarsawDateInfo();
  let type = forcedType;
  if (!type) {
    if (dow === 1 || dow === 4) type = 'quiz';
    else if (dow === 2 || dow === 5) type = 'poll';
    else type = 'image';
  }

  if (type === 'quiz') {
    const quiz = loadQuizFromKcDay(kcDay);
    if (quiz) return { ymd, type: 'quiz', id: `quiz_kc_${kcDay}`, ...quiz };
    type = 'poll';
  }

  if (type === 'poll') {
    const idx = (state.pollIndex || 0) % POLL_BANK.length;
    const poll = POLL_BANK[idx];
    return { ymd, type: 'poll', ...poll, nextPollIndex: idx + 1 };
  }

  const promoBank = await buildPromoBank(ymd, opts);
  const idx = (state.promoIndex || 0) % promoBank.length;
  const promo = promoBank[idx];
  return { ymd, type: 'image', ...promo, nextPromoIndex: idx + 1 };
}

async function switchYouTubeChannel(page, ch) {
  await page.goto('https://www.youtube.com/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(2500);

  const avatarBtn = page.locator('button#avatar-btn').first();
  await avatarBtn.waitFor({ state: 'visible', timeout: 20000 });
  await avatarBtn.click();
  await page.waitForTimeout(1500);

  const switchItem = page.locator('ytd-compact-link-renderer, tp-yt-paper-item').filter({ hasText: /Przełącz konto|Switch account/i }).first();
  await switchItem.waitFor({ state: 'visible', timeout: 10000 });
  await switchItem.click();
  await page.waitForTimeout(2500);

  // Match by handle first (most precise), fallback to channel name
  const accountItems = page.locator('ytd-account-item-renderer');
  let target = accountItems.filter({ hasText: ch.handle }).first();
  if ((await target.count()) === 0) {
    target = accountItems.filter({ hasText: ch.name }).first();
  }
  await target.waitFor({ state: 'attached', timeout: 10000 });
  await target.evaluate((el) => {
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    el.click();
  });
  await page.waitForTimeout(5500);

  // Navigate to this channel's Posts tab
  await page.goto(`https://www.youtube.com/channel/${ch.id}/posts`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(5000);
}

async function publishPostOnCurrentChannel(page, payload) {
  // Confirm visible composer container
  const postBtn = page.locator('button[aria-label="Opublikuj"]:visible, button[aria-label="Post"]:visible').first();
  const visibleComposer = await postBtn.isVisible({ timeout: 10000 }).catch(() => false);
  if (!visibleComposer) {
    throw new Error('Brak formularza tworzenia posta na karcie /posts (kanał może wymagać włączenia zakładki Posty lub nie przełączył konta).');
  }

  const composer = page.locator('ytd-backstage-post-dialog-renderer').filter({ has: page.locator('button[aria-label="Opublikuj"]:visible, button[aria-label="Post"]:visible') }).first();

  async function focusAndTypeText(str) {
    // Click directly on the visible text input area inside the active composer (above the Obraz/Ankieta toolbar)
    const imgBtn = composer.locator('button[aria-label="Dodaj grafikę"]:visible, button[aria-label="Add image"]:visible').first();
    const ceVis = composer.locator('[contenteditable="true"]:visible, textarea:visible').first();
    if (await ceVis.isVisible().catch(() => false)) {
      await ceVis.click();
    } else if (await imgBtn.isVisible().catch(() => false)) {
      const box = await imgBtn.boundingBox();
      if (box) {
        // Click 45px above the "Obraz" button — right inside "Napisz coś do swoich fanów"
        await page.mouse.click(box.x + 40, box.y - 45);
        await page.waitForTimeout(500);
      }
    }
    await page.keyboard.insertText(str);
    await page.waitForTimeout(800);
  }

  if (payload.type === 'image') {
    const imageFile = payload.image || payload.imagePath;
    await validateCommunityPayload({ ...payload, image: imageFile });
    await focusAndTypeText(payload.text);

    const imgBtn = composer.locator('button[aria-label="Dodaj grafikę"]:visible, button[aria-label="Add image"]:visible').first();
    await imgBtn.click();
    await page.waitForTimeout(1500);

    // Click "Wybierz z komputera" / file input
    const fileChooserPromise = page.waitForEvent('filechooser', { timeout: 8000 }).catch(() => null);
    const selectFromPc = composer.locator('button:has-text("Wybierz z komputera"), button:has-text("Select from your computer"), button:has-text("Wybierz")').first();
    if (await selectFromPc.isVisible().catch(() => false)) {
      await selectFromPc.click();
      const chooser = await fileChooserPromise;
      if (chooser) {
        await chooser.setFiles(path.resolve(imageFile));
      } else {
        const fileInput = page.locator('input[type="file"]').last();
        await fileInput.setInputFiles(path.resolve(imageFile));
      }
    } else {
      const fileInput = page.locator('input[type="file"]').last();
      await fileInput.setInputFiles(path.resolve(imageFile));
    }

    // Wait for image preview to finish uploading
    await page.waitForTimeout(6000);
  } else if (payload.type === 'poll') {
    const pollBtn = composer.locator('button[aria-label="Dodaj ankietę tekstową"]:visible, button[aria-label="Add text poll"]:visible').first();
    await pollBtn.click();
    await page.waitForTimeout(1500);

    await focusAndTypeText(payload.question);

    const opts = payload.options || [];
    for (let i = 0; i < opts.length; i++) {
      if (i >= 2) {
        const addOpt = composer.locator('button:has-text("Dodaj kolejną opcję"), button:has-text("Add another option")').first();
        if (await addOpt.isVisible().catch(() => false)) {
          await addOpt.click();
          await page.waitForTimeout(500);
        }
      }
      const optInputs = composer.locator('ytd-poll-choice-input-renderer input, input[placeholder*="Dodaj opcję"], input[placeholder*="Add option"]');
      const inp = optInputs.nth(i);
      await inp.waitFor({ state: 'visible', timeout: 8000 });
      await inp.fill(opts[i]);
      await page.waitForTimeout(300);
    }
  } else if (payload.type === 'quiz') {
    const quizBtn = composer.locator('button[aria-label="Dodaj quiz"]:visible, button[aria-label="Add quiz"]:visible').first();
    await quizBtn.click();
    await page.waitForTimeout(1500);

    await focusAndTypeText(payload.question);

    const opts = payload.options || [];
    for (let i = 0; i < opts.length; i++) {
      if (i >= 2) {
        const addOpt = composer
          .locator(
            'button:has-text("Dodaj odpowiedź"):visible, button:has-text("Add answer"):visible, button:has-text("Dodaj kolejną opcję"):visible, button:has-text("Add another option"):visible'
          )
          .first();
        if (await addOpt.isVisible().catch(() => false)) {
          await addOpt.click();
          await page.waitForTimeout(500);
        }
      }
      const optInputs = composer.locator(
        'ytd-backstage-quiz-editor-renderer textarea[placeholder*="Odpowiedź"]:visible, ytd-backstage-quiz-editor-renderer textarea[placeholder*="Answer"]:visible, textarea[placeholder*="Odpowiedź"]:visible, textarea[placeholder*="Answer"]:visible, ytd-quiz-choice-input-renderer input:visible, input[placeholder*="Odpowiedź"]:visible, input[placeholder*="Answer"]:visible'
      );
      const inp = optInputs.nth(i);
      await inp.waitFor({ state: 'visible', timeout: 8000 });
      await inp.fill(opts[i]);
      await page.waitForTimeout(300);
    }

    // Mark correct answer (only click if not already aria-pressed="true")
    const correctChecks = composer.locator(
      'button[aria-label*="poprawn" i]:visible, button[aria-label*="correct" i]:visible, ytd-quiz-choice-input-renderer tp-yt-paper-checkbox:visible'
    );
    const cBtn = correctChecks.nth(payload.correctIndex || 0);
    if (await cBtn.isVisible().catch(() => false)) {
      const pressed = await cBtn.getAttribute('aria-pressed').catch(() => null);
      if (pressed !== 'true') {
        await cBtn.click();
        await page.waitForTimeout(400);
      }
    }
  }

  // Wait until Opublikuj button is enabled, then click
  for (let i = 0; i < 20; i++) {
    const disabled = await postBtn.isDisabled().catch(() => true);
    if (!disabled) break;
    await page.waitForTimeout(1000);
  }
  if (await postBtn.isDisabled().catch(() => true)) {
    throw new Error('Przycisk Opublikuj pozostał nieaktywny (tekst lub obraz nie został zatwierdzony w formularzu).');
  }
  await postBtn.click();
  await page.waitForTimeout(5500);

  return { ok: true, url: page.url() };
}

async function main() {
  const args = process.argv.slice(2);
  let forcedType = null;
  let onlyChannel = null;
  let customTextFile = null;
  let customImage = null;
  const forcePost = args.includes('--force');
  const headless = !args.includes('--headed');

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--type' && args[i + 1]) forcedType = args[++i];
    if (args[i] === '--channel' && args[i + 1]) onlyChannel = args[++i];
    if (args[i] === '--custom-text-file' && args[i + 1]) customTextFile = args[++i];
    if (args[i] === '--custom-image' && args[i + 1]) customImage = args[++i];
  }

  const state = loadState();
  const { ymd } = getWarsawDateInfo();

  // Automatyczne wygenerowanie oficjalnej karty 1:1 „Wiadomość z Nieba” na dziś (jeśli jeszcze nie istnieje lub była pusta)
  const expectedCard = path.join(ROOT, 'images', 'social', 'yt-community', `wiadomosc_z_nieba_${ymd}.jpg`);
  let wznGenError = null;
  if (!customTextFile) {
    let needsRegen = !fs.existsSync(expectedCard);
    if (!needsRegen) {
      try {
        await assertValidCommunityImage(expectedCard, { requireRenderedVerse: true });
      } catch {
        needsRegen = true;
      }
    }
    if (needsRegen) {
      try {
        await generateWiadomoscZNiebaCard(ymd, { outPath: expectedCard });
      } catch (err) {
        wznGenError = err;
        console.warn(`⚠️ Nie udało się wygenerować karty Wiadomość z Nieba dla ${ymd}: ${err.message}`);
      }
    }
  }

  const payload = customTextFile
    ? {
        type: 'image',
        id: `custom_${path.basename(customTextFile, path.extname(customTextFile))}`,
        text: fs.readFileSync(customTextFile, 'utf8').trim(),
        image: customImage || null
      }
    : await buildDailyPostPayload(state, forcedType);

  if (payload.type === 'image') {
    if (wznGenError && String(payload.id || '').startsWith('promo_wiadomosc_z_nieba_')) {
      throw new Error(`ZABLOKOWANO publikację Wiadomość z Nieba (${ymd}): ${wznGenError.message}`);
    }
    await validateCommunityPayload(payload);
  }

  if (!state.postsByDate[ymd]) {
    state.postsByDate[ymd] = { type: payload.type, id: payload.id, channels: {} };
  }

  const targets = onlyChannel
    ? COMMUNITY_CHANNELS.filter(c => c.name.toLowerCase().includes(onlyChannel.toLowerCase()))
    : COMMUNITY_CHANNELS;

  console.log(`\n========================================================`);
  console.log(`📣 YT COMMUNITY ENGINE — ${ymd} | Typ: ${payload.type.toUpperCase()} (${payload.id})`);
  console.log(`   Kanały docelowe (${targets.length}): ${targets.map(t => t.name).join(', ')}`);
  console.log(`========================================================\n`);

  const { ctx, page } = await launchStudio({ headless });
  let okCount = 0;
  try {
    for (const ch of targets) {
      if (!forcePost && state.postsByDate[ymd].channels[ch.name]?.status === 'ok') {
        console.log(`⏭️  [${ch.name}] Już opublikowano dziś (${ymd}) — pomijam.`);
        okCount++;
        continue;
      }

      try {
        console.log(`>>> [${ch.name}] Przełączam konto i publikuję post (${payload.type})...`);
        await switchYouTubeChannel(page, ch);
        const channelPayload = typeof payload.resolveForChannel === 'function' ? payload.resolveForChannel(ch) : payload;
        const res = await publishPostOnCurrentChannel(page, channelPayload);
        state.postsByDate[ymd].channels[ch.name] = {
          status: 'ok',
          channelId: ch.id,
          type: payload.type,
          url: res.url,
          publishedAt: new Date().toISOString()
        };
        saveState(state);
        okCount++;
        console.log(`✅ [${ch.name}] Opublikowano pomyślnie!`);
      } catch (err) {
        console.error(`❌ [${ch.name}] Błąd:`, err.message);
        state.postsByDate[ymd].channels[ch.name] = {
          status: 'error',
          channelId: ch.id,
          error: err.message,
          failedAt: new Date().toISOString()
        };
        saveState(state);
      }
    }

    if (okCount > 0) {
      if (payload.nextPromoIndex != null) state.promoIndex = payload.nextPromoIndex;
      if (payload.nextPollIndex != null) state.pollIndex = payload.nextPollIndex;
      saveState(state);
    }
  } finally {
    await ctx.close();
  }

  console.log(`\n🎉 Podsumowanie YT Community (${ymd}): ${okCount}/${targets.length} kanałów OK.`);
}

const isMainModule = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMainModule) {
  main().catch(err => {
    console.error('❌ Fatal error:', err.message);
    process.exit(1);
  });
}
