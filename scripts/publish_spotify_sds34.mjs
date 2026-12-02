/**
 * APOKALIPSA: KSIĘGA NADZIEI — Odc. 34 (Plagi ostateczne 1–6)
 * Publikator i harmonogram premiery na Spotify for Creators
 * Show ID: 6rSWpk7dO4TSQM0KXlcMXg
 * Docelowa premiera: 2026-11-28 21:00 (CET)
 */

import fs from 'node:fs';
import { launchStudio } from './yt_studio_session.mjs';

const SHOW_ID = '6rSWpk7dO4TSQM0KXlcMXg';
const EPISODES_URL = `https://creators.spotify.com/pod/show/${SHOW_ID}/episodes`;
const WIZARD_URL = `https://creators.spotify.com/pod/show/${SHOW_ID}/episode/wizard`;

const MP3_PATH = 'C:\\Users\\czark\\Desktop\\Apo 16 - Plagi ostateczne (Odc. 34) - Spotify.mp3';
const SCRATCH_DIR = 'C:\\Users\\czark\\.gemini\\antigravity\\brain\\5c857e63-5f72-41d2-9880-a3b68b0a0163\\scratch';

const SPOTIFY_TITLE = '#34 Plagi ostateczne 1–6: Czasze gniewu, wrzody, krew i duchy jak żaby | Wincenty Sieja & Mariusz Adamczyk';
const SPOTIFY_DESCRIPTION = [
  'Co dokładnie wydarzy się na ziemi, gdy aniołowie zaczną wylewać siedem złotych czasz Bożego gniewu? Czy złośliwe wrzody, morze zamienione w krew, żar słońca palący ludzi i wyschnięcie wód wielkiej rzeki Eufrat to poetycka metafora – czy może przerażająco realne, fizyczne wydarzenia, które dotkną zatwardziały w buncie świat?',
  '',
  'W 34. odcinku serii „Apokalipsa: Księga Nadziei” wykładowca biblijny Wincenty Sieja oraz prowadzący Mariusz Adamczyk ze Studia Dobrego Słowa (SDS) analizują 16. rozdział Księgi Objawienia – pierwsze sześć plag ostatecznych, ich bezpośrednie paralele z plagami egipskimi (Księga Wyjścia) oraz Bożą obietnicę ochrony dla wiernych.',
  '',
  'W TYM ODCINKU:',
  '• Donośny głos ze świątyni (Apo 16:1): dlaczego plagi ruszają po zamknięciu czasu wstawiennictwa i łaski.',
  '• Dosłowność vs symbolika czasz gniewu: paralele z fizycznymi plagami egipskimi (Wj 7 i 9).',
  '• Pierwsza plaga (wrzody złośliwe i bolesne): kogo dokładnie dotyka i czym jest znamię bestii.',
  '• Druga i trzecia plaga (morze i rzeki zamienione w krew): anioł wód ogłaszający sprawiedliwość Boga (Apo 16:5–6).',
  '• Czwarta i piąta plaga (żar słońca i ciemności na tronie bestii): zatwardziałość serc i brak pokuty.',
  '• Szósta plaga (wyschnięcie Eufratu): droga dla królów ze wschodu oraz trzy duchy nieczyste jak żaby (Apo 16:12–14).',
  '• Obietnica ocalenia dla ludu Bożego (Izajasz 41:17; Psalm 91).',
  '',
  'KLUCZOWE FRAGMENTY (UBG): Objawienie 16:1–14; Wyjścia 7:17–20; 9:9–11; Izajasza 41:17; Psalm 91.',
  '',
  'TWÓRCY: Wincenty Sieja (wykładowca) | Mariusz Adamczyk (prowadzący) | Studio Dobrego Słowa & Christian Culture.',
  '',
  'SPIS ROZDZIAŁÓW:',
  '00:00 Czołówka i wprowadzenie',
  '00:12 Przejście do rozdziału 16 Apokalipsy (Plagi)',
  '02:22 Siedem czasz gniewu – moment wylania po zamknięciu świątyni',
  '04:12 Znamię bestii a kwestia religijna: Kogo dotykają plagi?',
  '06:32 Czy plagi są fizyczne, czy symboliczne?',
  '08:32 Pierwsza plaga: Złośliwy i bolesny wrzód na czcicielach bestii',
  '10:57 Odniesienie do plag egipskich z Księgi Wyjścia (Wj 9)',
  '12:47 Druga plaga: Morze zamienia się w krew jakby zmarłego',
  '14:27 Przyszłość czy historia? Plagi czasu ostatecznego',
  '16:22 Trzecia plaga: Rzeki i źródła wód – Boża sprawiedliwość',
  '18:32 Czwarta plaga: Słońce palące ludzi wielkim żarem',
  '20:27 Zatwardziałość serca: Dlaczego ludzie nie chcą pokutować?',
  '22:22 Bóg jako sprawiedliwy Sędzia i Pan historii',
  '24:12 Piąta plaga: Tron bestii i królestwo ogarnięte ciemnością',
  '26:42 Gryzienie języków z bólu i brak opamiętania',
  '28:57 Szósta plaga: Wyschnięcie wód wielkiej rzeki Eufrat',
  '31:02 Przygotowanie drogi dla królów ze wschodu',
  '32:52 Trzy duchy nieczyste jak żaby – ostateczne zwiedzenie świata',
  '35:07 Postawa wierzących: Ochrona Bożego ludu (Iz 41:17)',
  '36:52 Siła modlitwy i zaufania w czasach próby',
  '38:47 Czy Bóg jest sędzią, czy ratownikiem?',
  '40:27 Biblijna wizja sądu a miłość Boża',
  '42:22 Czy można uciec przed gniewem Bożym bez nawrócenia?',
  '44:12 Ostateczny wybór: Pieczęć Boża kontra znamię bestii',
  '46:22 Nadzieja i pokój serca wierzących',
  '48:42 Dlaczego plagi są dopuszczone? Obnażenie natury grzechu',
  '50:32 Odczytywanie znaków czasu dzisiaj',
  '52:22 Podsumowanie sześciu plag i przesłanie nadziei',
  '54:12 Zakończenie, modlitwa i zapowiedź odcinka o Armagedonie',
  '',
  'LINKI CHRISTIAN CULTURE:',
  '• Radio i podcasty 24/7: https://polskieradio.cc',
  '• MojaBiblia (kody Stronga): https://polskieradio.cc/mojabiblia',
  '• Odtwarzacz audio: https://polskieradio.cc/player',
  '• Akademia Biblijna: https://polskieradio.cc/akademia',
  '• Społeczność LUMINA: https://polskieradio.cc/lumina',
  '• Wideo VOD: https://polskieradio.cc/vod'
].join('\n');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function dismissCookieBanner(page) {
  const acceptBtn = page.locator('#onetrust-accept-btn-handler, button:has-text("Akceptuję"), button:has-text("Accept All")').first();
  if (await acceptBtn.isVisible().catch(() => false)) {
    await acceptBtn.click({ force: true }).catch(() => {});
    await sleep(800);
  }
  await page.evaluate(() => {
    const sdk = document.querySelector('#onetrust-consent-sdk');
    if (sdk) sdk.remove();
  }).catch(() => {});
}

async function main() {
  if (!fs.existsSync(MP3_PATH)) throw new Error(`Brak pliku MP3: ${MP3_PATH}`);
  if (SPOTIFY_TITLE.length > 200) throw new Error(`Tytul > 200 znakow: ${SPOTIFY_TITLE.length}`);
  if (SPOTIFY_DESCRIPTION.length > 3950) throw new Error(`Opis > 3950 znakow: ${SPOTIFY_DESCRIPTION.length}`);
  fs.mkdirSync(SCRATCH_DIR, { recursive: true });

  const dryRun = process.argv.includes('--dry-run');
  const mp3SizeMb = (fs.statSync(MP3_PATH).size / (1024 * 1024)).toFixed(2);
  console.log(`Tytul (${SPOTIFY_TITLE.length}/200): ${SPOTIFY_TITLE}`);
  console.log(`Opis (${SPOTIFY_DESCRIPTION.length}/4000 znakow)`);
  console.log(`MP3: ${MP3_PATH} (${mp3SizeMb} MB)`);
  if (dryRun) return;

  const { ctx, page } = await launchStudio({ headless: true });
  try {
    // 1. Check /episodes for existing #34 (draft vs already published/scheduled)
    await page.goto(EPISODES_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(4500);
    await dismissCookieBanner(page);
    if (page.url().includes('accounts.spotify.com') || page.url().includes('login')) {
      throw new Error('NEEDS_LOGIN: Sesja Spotify wygasla w .youtube_browser_profile');
    }

    const existingRows = await page.evaluate(() => [...document.querySelectorAll('tr')].slice(0, 8).map(r => ({
      text: r.innerText.replace(/\s+/g, ' ').trim(),
      href: r.querySelector('a[href*="/episode/"]')?.getAttribute('href') || null
    })));

    let draftHref = null;
    for (const r of existingRows) {
      if (r.text.includes('#34') || r.text.includes('Plagi ostateczne 1')) {
        if (/Wersja robocza|Draft/i.test(r.text) && r.href) {
          draftHref = r.href.startsWith('http') ? r.href : `https://creators.spotify.com${r.href}`;
          console.log(`Znaleziono istniejacy szkic #34: ${draftHref}`);
          break;
        }
        throw new Error(`DUPLICATE_GUARD: Odcinek #34 juz opublikowany/zaplanowany: ${r.text}`);
      }
    }

    // 2. Open Wizard (resume draft or new) & upload MP3 STRICTLY ONCE if needed
    await page.goto(draftHref || WIZARD_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(4500);
    await dismissCookieBanner(page);

    let uploadedNow = false;
    const fileInput = page.locator('input[type="file"]').first();
    const bodyNow = await page.evaluate(() => document.body.innerText || '');
    const hasDuration56 = /56:44|56:43|56 min/.test(bodyNow);

    if ((await fileInput.count()) > 0 && !hasDuration56) {
      await fileInput.setInputFiles(MP3_PATH);
      uploadedNow = true;
      console.log(`Wgrano MP3 (${mp3SizeMb} MB), czekam na formularz szczegolow...`);
      await sleep(5000);
      await dismissCookieBanner(page);
    }

    // Wait for Details form OR Review form
    const titleInput = page
      .locator('input#title-input[name="title"], input[name="title"], input[placeholder*="Nazwij swój odcinek" i]')
      .first();
    const schedRadioInitial = page.locator('input#publish-date-schedule').first();
    await Promise.race([
      titleInput.waitFor({ state: 'visible', timeout: 30000 }).catch(() => {}),
      schedRadioInitial.waitFor({ state: 'attached', timeout: 30000 }).catch(() => {})
    ]);

    // Ensure Title & Description on Details step
    if (await titleInput.isVisible().catch(() => false)) {
      const curTitle = await titleInput.inputValue().catch(() => '');
      if (curTitle !== SPOTIFY_TITLE) {
        await titleInput.fill(SPOTIFY_TITLE);
      }
      const descEditor = page
        .locator('[contenteditable="true"][name="description"], [contenteditable="true"][role="textbox"], textarea[name="description"]')
        .first();
      await descEditor.waitFor({ state: 'visible', timeout: 15000 });
      const curDescLen = await descEditor.evaluate(el => (el.value || el.innerText || '').trim().length);
      if (curDescLen < 2500) {
        await descEditor.click();
        await page.keyboard.press('Control+A');
        await page.keyboard.insertText(SPOTIFY_DESCRIPTION);
        await sleep(1200);
      }

      if (!uploadedNow && (await fileInput.count()) > 0) {
        const b = await page.evaluate(() => document.body.innerText || '');
        if (!/Przesyłanie|Przetwarzanie|56:44|56 min/.test(b)) {
          await fileInput.setInputFiles(MP3_PATH);
          uploadedNow = true;
          console.log(`Wgrano MP3 (${mp3SizeMb} MB) w kroku szczegolow...`);
          await sleep(4000);
        }
      }

      const nextBtn = page.locator('button[form="details-form"], button[data-encore-id="buttonPrimary"]:has-text("Dalej"), button:has-text("Dalej")').first();
      await nextBtn.waitFor({ state: 'visible', timeout: 30000 });
      for (let i = 0; i < 120; i++) {
        if (!(await nextBtn.isDisabled().catch(() => false))) break;
        await sleep(2000);
      }
      await dismissCookieBanner(page);
      await nextBtn.click();
      await sleep(4500);
    }

    await dismissCookieBanner(page);

    // 3. Select "Zaplanuj" radio (#publish-date-schedule)
    const schedRadio = page.locator('input#publish-date-schedule, input[name="wizardPublishDateSelection"]:not(#publish-date-now)').first();
    await schedRadio.waitFor({ state: 'attached', timeout: 30000 });
    const schedLabel = page.locator('label[for="publish-date-schedule"], label:has-text("Zaplanuj")').first();
    if (!(await schedRadio.isChecked().catch(() => false))) {
      if (await schedLabel.isVisible().catch(() => false)) {
        await schedLabel.click({ force: true });
      } else {
        await schedRadio.check({ force: true });
      }
      await sleep(1500);
    }

    // 4. Click Date button ("27.11.2026") and select day 28 in the calendar popover
    const dateBtn = page.locator('button:has-text(".11.2026"), button:has-text("27.11.2026"), button:has-text("28.11.2026")').first();
    await dateBtn.waitFor({ state: 'visible', timeout: 20000 }).catch(async (e) => {
      await page.screenshot({ path: `${SCRATCH_DIR}\\spotify_sds34_no_datebtn.png`, fullPage: true });
      throw e;
    });
    const curDateBtnText = (await dateBtn.innerText()).trim();
    console.log(`Aktualny przycisk daty: "${curDateBtnText}"`);

    if (!curDateBtnText.includes('28.11.2026')) {
      await dateBtn.scrollIntoViewIfNeeded().catch(() => {});
      await dateBtn.click();
      await sleep(1200);
      await page.screenshot({ path: `${SCRATCH_DIR}\\spotify_calendar_open.png`, fullPage: false });

      // Inspect ANY visible leaf element with text '28' (works for Encore/react-aria Calendar)
      const dayCandidates = await page.evaluate(() => {
        const all = [...document.querySelectorAll('*')];
        return all
          .filter(el => el.offsetParent !== null && el.children.length === 0 && (el.textContent || '').trim() === '28')
          .map(el => {
            const p = el.closest('button, [role="button"], [role="gridcell"], td') || el;
            return {
              tag: p.tagName,
              text: (p.textContent || '').trim(),
              aria: p.getAttribute('aria-label') || '',
              role: p.getAttribute('role') || '',
              disabled: !!p.disabled || p.getAttribute('aria-disabled') === 'true',
              cls: String(p.className || '').slice(0, 60)
            };
          });
      });
      console.log('DAY_28_CANDIDATES:', JSON.stringify(dayCandidates));

      const day28Btn = page
        .locator('td[role="button"][aria-label*="28 listopada 2026"], td[role="button"][aria-label*="November 28, 2026"]')
        .first();
      await day28Btn.waitFor({ state: 'visible', timeout: 10000 });
      await day28Btn.click();
      await sleep(1000);
    }

    const updatedDateText = (await dateBtn.innerText()).trim();
    console.log(`Przycisk daty po wyborze: "${updatedDateText}"`);
    if (!updatedDateText.includes('28.11.2026')) {
      await page.screenshot({ path: `${SCRATCH_DIR}\\spotify_sds34_date_failed.png`, fullPage: true });
      throw new Error(`Nie udalo sie ustawic daty 28.11.2026 (otrzymano "${updatedDateText}")`);
    }

    // 6. Set Time: Hour = 21, Minute = 00
    const hourInput = page.locator('input[aria-label="Hour picker"]').first();
    const minInput = page.locator('input[aria-label="Minute picker"]').first();
    await hourInput.waitFor({ state: 'visible', timeout: 10000 });

    await hourInput.click();
    await page.keyboard.press('Control+A');
    await page.keyboard.type('21', { delay: 30 });
    await page.keyboard.press('Tab');
    await sleep(300);

    await minInput.click();
    await page.keyboard.press('Control+A');
    await page.keyboard.type('00', { delay: 30 });
    await page.keyboard.press('Tab');
    await sleep(800);

    const hVal = await hourInput.inputValue();
    const mVal = await minInput.inputValue();
    const nowChecked = await page.locator('input#publish-date-now').isChecked().catch(() => false);
    const schedChecked = await schedRadio.isChecked().catch(() => false);
    console.log(`Po ustawieniu czasu: schedChecked=${schedChecked}, nowChecked=${nowChecked}, date="${updatedDateText}", time="${hVal}:${mVal}"`);

    if (!schedChecked || nowChecked || !updatedDateText.includes('28.11.2026') || hVal !== '21' || mVal !== '00') {
      await page.screenshot({ path: `${SCRATCH_DIR}\\spotify_sds34_guard_abort.png`, fullPage: true });
      throw new Error(`SAFETY_ABORT przed publikacja: sched=${schedChecked}, now=${nowChecked}, date=${updatedDateText}, time=${hVal}:${mVal}`);
    }

    // 7. Wait until MP3 upload & processing finishes and submit button ("Zaplanuj") enables
    const submitBtn = page.locator('button[type="submit"]:has-text("Zaplanuj"), button[data-encore-id="buttonPrimary"]:has-text("Zaplanuj")').first();
    for (let i = 0; i < 450; i++) {
      const vis = await submitBtn.isVisible().catch(() => false);
      const dis = await submitBtn.isDisabled().catch(() => true);
      if (vis && !dis) break;
      if (i % 15 === 0) {
        const statusLine = await page.evaluate(() => {
          const m = (document.body.innerText || '').match(/Przesyłanie[^\n]*|Przetwarzanie[^\n]*/);
          return m ? m[0] : 'Oczekiwanie...';
        });
        console.log(`  [${i * 2}s] ${statusLine}`);
      }
      await sleep(2000);
    }

    await page.screenshot({ path: `${SCRATCH_DIR}\\spotify_sds34_before_schedule.png`, fullPage: false });

    const btnText = (await submitBtn.innerText().catch(() => '')).trim();
    if (!/^Zaplanuj$/i.test(btnText)) {
      throw new Error(`SAFETY_ABORT: Tekst przycisku "${btnText}" nie jest "Zaplanuj"`);
    }

    await dismissCookieBanner(page);
    await submitBtn.click();
    console.log('Kliknieto "Zaplanuj"! Oczekiwanie na potwierdzenie...');
    await sleep(8000);

    // 8. Verify on /episodes list
    await page.goto(EPISODES_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(4500);
    const firstRow = await page.locator('tr').nth(1).innerText().catch(() => '');
    console.log('EPISODES_FIRST_ROW:', firstRow.replace(/\s+/g, ' '));
    await page.screenshot({ path: `${SCRATCH_DIR}\\spotify_sds34_episodes_list.png`, fullPage: false });

    if (!firstRow.includes('#34') || !/Zaplanowano|Scheduled/i.test(firstRow) || !firstRow.includes('28.11.2026')) {
      throw new Error(`VERIFY_FAILED na liscie odcinkow: ${firstRow.replace(/\s+/g, ' ')}`);
    }

    // Open /details page and capture verification screenshot
    const epHref = await page.evaluate(() => {
      const a = document.querySelector('tbody tr a[href*="/episode/"]');
      return a ? a.getAttribute('href') : null;
    });
    if (epHref) {
      const full = epHref.startsWith('http') ? epHref : `https://creators.spotify.com${epHref}`;
      await page.goto(full, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await sleep(3500);
      const detailsText = await page.evaluate(() => (document.body.innerText || '').slice(0, 1200));
      console.log('EP34_DETAILS_URL:', page.url());
      console.log('EP34_DETAILS_TEXT:\n', detailsText);
      await page.screenshot({ path: `${SCRATCH_DIR}\\spotify_sds34_verified.png`, fullPage: false });
    }
  } finally {
    await ctx.close();
  }
}

main().catch((err) => {
  console.error('BLAD:', err.message);
  process.exit(1);
});
