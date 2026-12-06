/**
 * APOKALIPSA: KSIĘGA NADZIEI — Odc. 35 (Armagedon i Siódma Plaga)
 * Publikator i harmonogram premiery na Spotify for Creators
 * Show ID: 6rSWpk7dO4TSQM0KXlcMXg
 * Docelowa premiera: 2026-12-05 21:00 (CET)
 */

import fs from 'node:fs';
import { launchStudio } from './yt_studio_session.mjs';

const SHOW_ID = '6rSWpk7dO4TSQM0KXlcMXg';
const EPISODES_URL = `https://creators.spotify.com/pod/show/${SHOW_ID}/episodes`;
const WIZARD_URL = `https://creators.spotify.com/pod/show/${SHOW_ID}/episode/wizard`;

const MP3_PATH = 'C:\\Users\\czark\\Desktop\\Apo 16 - Armagedon i siodma plaga (Odc. 35) - Spotify.mp3';
const SCRATCH_DIR = 'C:\\Users\\czark\\.gemini\\antigravity\\brain\\5c857e63-5f72-41d2-9880-a3b68b0a0163\\scratch';

const SPOTIFY_TITLE = 'Odc. 35 | Apokalipsa 16 – ARMAGEDON I SIÓDMA PLAGA: Ostateczny Bój Wiary | Wincenty Sieja';

const DESC_SECTIONS = [
  'Czym naprawdę jest Armagedon? Czy to militarny konflikt światowych mocarstw na Bliskim Wschodzie, czy może decydujący, duchowy bój o ludzkie sumienia i wierność Bogu?',
  'W tym odcinku z serii „Apokalipsa – Księga Nadziei” pastor Wincenty Sieja wraz z Mariuszem Adamczykiem (Studio Dobrego Słowa) zamykają studium siedmiu plag ostatecznych (Apokalipsa 15–16). Sięgając do proroctw Księgi Daniela (rozdziały 2 i 11), demaskują narosłe wokół Armagedonu mity i odsłaniają kulisy globalnego zwiedzenia czasów ostatecznych, w którym fałszywa trójca (smok, zwierzę i fałszywy prorok) jednoczy świat przeciwko Bogu.',
  'Gdy rozlega się donośny głos od tronu: „STAŁO SIĘ!”, następuje upadek wszelkich ludzkich systemów, a jedyną niewzruszoną ostoją okazuje się Królestwo Jezusa Chrystusa.',
  'Zapraszamy do słuchania i dzielenia się tym materiałem!',
  [
    '⏱️ OŚ CZASU / ROZDZIAŁY (Timestamps):',
    '00:00 – Powitanie i powtórka: szósta plaga',
    '00:50 – Eufrat wysycha – Cyrus zdobywa Babilon',
    '02:09 – Trzy duchy nieczyste jak żaby',
    '03:59 – Fałszywa trójca: smok, zwierzę, fałszywy prorok',
    '05:36 – Cytat: A. Godek, „Apokalipsa” – potrójne przymierze',
    '07:03 – Narastające zwiedzenie i komentarze widzów',
    '09:14 – „Wyjdźcie z niego, ludu mój” – zaproszenie Boga',
    '10:28 – Armagedon – mity i nieporozumienia',
    '12:25 – Literalnie czy symbolicznie? Klucz: Księga Daniela',
    '13:43 – Daniel 11:40–45 – czasy ostateczne',
    '17:44 – Król północy i król południa – od Aleksandra Wielkiego do Rzymu',
    '20:00 – Prześliczna ziemia, Edom, Moab, Ammon, Egipt – kto ocaleje',
    '23:48 – Wieści ze wschodu – powracający Jezus',
    '25:19 – Ostatnia wojna: bój wiary (Ap 17:13–14)',
    '27:35 – Har-Megiddo – góra Megiddo a „prześliczna święta góra”',
    '29:07 – Zachariasz 12:11 – Jeruzalem i równina Megiddo',
    '31:25 – Jerozolima jako symbol – Nowe Jeruzalem',
    '32:56 – Daniel 2 – kamień, który kruszy posąg',
    '35:12 – Ogólnoświatowa koalicja przeciw wierzącym – wieża Babel',
    '36:35 – SIÓDMA PLAGA – „Stało się!” (Ap 16:17–21)',
    '37:33 – Modlitwa niewierzących: „Góry, padnijcie na nas”',
    '38:18 – Trzęsienie ziemi – dosłownie i w przenośni',
    '39:49 – Wielkie miasto rozpada się na trzy części',
    '40:34 – Potop a ogień – 2 List Piotra 3',
    '42:06 – Arka czasów końca – zapowiedź rozdziału 20',
    '42:51 – Wieczne Królestwo Boże – „Przyjdź Królestwo Twoje”',
    '44:23 – Podsumowanie i zapowiedź ostatnich odcinków',
    '45:30 – Zachęta: słuchajcie serii od pierwszego odcinka',
    '47:10 – Pożegnanie'
  ].join('\n'),
  [
    '📖 KLUCZOWE WERSETY BIBLIJNE:',
    '▪ Objawienie św. Jana 16:12–21 (Szósta i siódma plaga, Armagedon, „Stało się!”)',
    '▪ Księga Daniela 11:40–45 (Król północy i król południa w czasie ostatecznym)',
    '▪ Księga Daniela 2:34–35, 44 (Kamień kruszący posąg ludzkich mocarstw)',
    '▪ Objawienie św. Jana 18:4 („Wyjdźcie z niego, ludu mój”)',
    '▪ Objawienie św. Jana 17:13–14 (Walka z Barankiem i zwycięstwo Chrystusa)',
    '▪ 1 List do Tymoteusza 6:12 (Dobry bój wiary)',
    '▪ Ewangelia Mateusza 6:10 („Przyjdź Królestwo Twoje”)'
  ].join('\n'),
  '🔗 HASZTAGI:\n#Apokalipsa #KsięgaNadziei #Armagedon #ProroctwaBiblijne #SiódmaPlaga #KsięgaDaniela #StudioDobregoSłowa #Ewangelia #Biblia'
];

const SPOTIFY_DESCRIPTION_PLAIN = DESC_SECTIONS.join('\n\n');
const SPOTIFY_DESCRIPTION_HTML = DESC_SECTIONS
  .map(sec => `<p>${sec.replace(/\n/g, '<br>')}</p>`)
  .join('<p><br></p>');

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

async function fillDescriptionViaHtmlToggle(page) {
  const htmlLabel = page.locator('label:has-text("HTML"), span:text-is("HTML")').first();
  if (await htmlLabel.isVisible().catch(() => false)) {
    await htmlLabel.click({ force: true });
    await sleep(900);
    const ta = page.locator('textarea[name="description"], textarea').first();
    if (!(await ta.isVisible().catch(() => false))) {
      const sw = page.locator('input[type="checkbox"], button[role="switch"]').first();
      await sw.click({ force: true }).catch(() => {});
      await sleep(900);
    }
    if (await ta.isVisible().catch(() => false)) {
      await ta.fill(SPOTIFY_DESCRIPTION_HTML);
      await sleep(700);
      await htmlLabel.click({ force: true }).catch(() => {});
      await sleep(900);
      return true;
    }
  }
  return false;
}

async function main() {
  if (!fs.existsSync(MP3_PATH)) throw new Error(`Brak pliku MP3: ${MP3_PATH}`);
  if (SPOTIFY_TITLE.length > 200) throw new Error(`Tytul > 200 znakow: ${SPOTIFY_TITLE.length}`);
  if (SPOTIFY_DESCRIPTION_HTML.length > 3950) throw new Error(`Opis HTML > 3950 znakow: ${SPOTIFY_DESCRIPTION_HTML.length}`);
  fs.mkdirSync(SCRATCH_DIR, { recursive: true });

  const mp3SizeMb = (fs.statSync(MP3_PATH).size / (1024 * 1024)).toFixed(2);
  console.log(`Tytul (${SPOTIFY_TITLE.length}/200): ${SPOTIFY_TITLE}`);
  console.log(`Opis plain=${SPOTIFY_DESCRIPTION_PLAIN.length}, HTML=${SPOTIFY_DESCRIPTION_HTML.length}/4000`);
  console.log(`MP3: ${MP3_PATH} (${mp3SizeMb} MB)`);

  const { ctx, page } = await launchStudio({ headless: true });
  try {
    // 1. Check /episodes for existing Odc. 35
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
    console.log('EXISTING_TOP_ROWS:', JSON.stringify(existingRows.slice(0, 5), null, 2));

    let draftHref = null;
    for (const r of existingRows) {
      if (/(odc\.?\s*35|#35|armagedon|siódma plaga|siodma plaga)/i.test(r.text)) {
        if (/Wersja robocza|Draft/i.test(r.text) && r.href) {
          draftHref = r.href.startsWith('http') ? r.href : `https://creators.spotify.com${r.href}`;
          console.log(`Znaleziono istniejacy szkic Odc. 35: ${draftHref}`);
          break;
        }
        console.log(`ALREADY_PUBLISHED_OR_SCHEDULED: ${r.text}`);
        if (r.href) {
          const detUrl = (r.href.startsWith('http') ? r.href : `https://creators.spotify.com${r.href}`).replace('/wizard', '/details');
          await page.goto(detUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
          await sleep(3500);
          console.log('EXISTING_DETAILS:', await page.evaluate(() => (document.body.innerText || '').slice(0, 900)));
          await page.screenshot({ path: `${SCRATCH_DIR}\\spotify_sds35_existing.png`, fullPage: false });
        }
        return;
      }
    }

    // 2. Open Wizard (resume draft or new) & upload MP3 STRICTLY ONCE
    await page.goto(draftHref || WIZARD_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(4500);
    await dismissCookieBanner(page);

    let uploadedNow = false;
    const fileInput = page.locator('input[type="file"]').first();
    const bodyNow = await page.evaluate(() => document.body.innerText || '');
    const hasDuration47 = /47:5[012]|47 min/.test(bodyNow);

    if ((await fileInput.count()) > 0 && !hasDuration47) {
      await fileInput.setInputFiles(MP3_PATH);
      uploadedNow = true;
      console.log(`Wgrano MP3 (${mp3SizeMb} MB), czekam na formularz szczegolow...`);
      await sleep(5000);
      await dismissCookieBanner(page);
    }

    const titleInput = page
      .locator('input#title-input[name="title"], input[name="title"], input[placeholder*="Nazwij swój odcinek" i]')
      .first();
    const schedRadioInitial = page.locator('input#publish-date-schedule').first();
    await Promise.race([
      titleInput.waitFor({ state: 'visible', timeout: 30000 }).catch(() => {}),
      schedRadioInitial.waitFor({ state: 'attached', timeout: 30000 }).catch(() => {})
    ]);

    // 3. Fill Title & HTML Description on Details step
    if (await titleInput.isVisible().catch(() => false)) {
      await titleInput.fill(SPOTIFY_TITLE);
      const htmlOk = await fillDescriptionViaHtmlToggle(page);
      console.log(`Opis wpisany przez HTML toggle: ${htmlOk}`);
      if (!htmlOk) {
        const descEditor = page
          .locator('[contenteditable="true"][name="description"], [contenteditable="true"][role="textbox"], textarea[name="description"]')
          .first();
        await descEditor.waitFor({ state: 'visible', timeout: 15000 });
        await descEditor.click();
        await page.keyboard.press('Control+A');
        await page.keyboard.insertText(SPOTIFY_DESCRIPTION_PLAIN);
        await sleep(1200);
      }

      if (!uploadedNow && (await fileInput.count()) > 0) {
        const b = await page.evaluate(() => document.body.innerText || '');
        if (!/Przesyłanie|Przetwarzanie|47:5|47 min/.test(b)) {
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

    // 4. Select "Zaplanuj" radio (#publish-date-schedule) for TODAY 05.12.2026 21:00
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

    // 5. Verify Date = 05.12.2026 (today!)
    const dateBtn = page.locator('button:has-text(".12.2026")').first();
    await dateBtn.waitFor({ state: 'visible', timeout: 20000 });
    let dateText = (await dateBtn.innerText()).trim();
    console.log(`Aktualny przycisk daty: "${dateText}"`);

    if (!/^0?5\.12\.2026$/.test(dateText)) {
      await dateBtn.click();
      await sleep(1200);
      const day5Btn = page
        .locator('td[role="button"][aria-label*="5 grudnia 2026"], td[role="button"][aria-label*="December 5, 2026"]')
        .first();
      await day5Btn.waitFor({ state: 'visible', timeout: 10000 });
      await day5Btn.click();
      await sleep(1000);
      dateText = (await dateBtn.innerText()).trim();
      console.log(`Przycisk daty po wyborze: "${dateText}"`);
    }

    if (!/0?5\.12\.2026/.test(dateText)) {
      await page.screenshot({ path: `${SCRATCH_DIR}\\spotify_sds35_date_failed.png`, fullPage: true });
      throw new Error(`Nie udalo sie ustawic daty 05.12.2026 (otrzymano "${dateText}")`);
    }

    // 6. Set Time: 21:00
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
    console.log(`Po ustawieniu: sched=${schedChecked}, now=${nowChecked}, date="${dateText}", time="${hVal}:${mVal}"`);

    if (!schedChecked || nowChecked || !/0?5\.12\.2026/.test(dateText) || hVal !== '21' || mVal !== '00') {
      await page.screenshot({ path: `${SCRATCH_DIR}\\spotify_sds35_guard_abort.png`, fullPage: true });
      throw new Error(`SAFETY_ABORT przed publikacja: sched=${schedChecked}, now=${nowChecked}, date=${dateText}, time=${hVal}:${mVal}`);
    }

    // 7. Wait until MP3 upload & processing finishes and "Zaplanuj" enables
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

    await page.screenshot({ path: `${SCRATCH_DIR}\\spotify_sds35_before_schedule.png`, fullPage: false });
    const btnText = (await submitBtn.innerText().catch(() => '')).trim();
    if (!/^Zaplanuj$/i.test(btnText)) {
      throw new Error(`SAFETY_ABORT: Tekst przycisku "${btnText}" nie jest "Zaplanuj"`);
    }

    await dismissCookieBanner(page);
    await submitBtn.click();
    console.log('Kliknieto "Zaplanuj"! Oczekiwanie na potwierdzenie...');
    await sleep(8000);

    // 8. Verify on /episodes
    await page.goto(EPISODES_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(4500);
    const firstRow = await page.locator('tr').nth(1).innerText().catch(() => '');
    console.log('EPISODES_FIRST_ROW:', firstRow.replace(/\s+/g, ' '));
    await page.screenshot({ path: `${SCRATCH_DIR}\\spotify_sds35_episodes_list.png`, fullPage: false });

    if (!/35|ARMAGEDON/i.test(firstRow) || !/Zaplanowano|Scheduled/i.test(firstRow) || !/0?5\.12\.2026/.test(firstRow)) {
      throw new Error(`VERIFY_FAILED na liscie odcinkow: ${firstRow.replace(/\s+/g, ' ')}`);
    }

    // 9. Verify /details page (and format HTML if plain fallback was used)
    const epHref = await page.evaluate(() => {
      const a = document.querySelector('tbody tr a[href*="/episode/"]');
      return a ? a.getAttribute('href') : null;
    });
    if (epHref) {
      const detUrl = (epHref.startsWith('http') ? epHref : `https://creators.spotify.com${epHref}`).replace('/wizard', '/details');
      await page.goto(detUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await sleep(4000);
      await dismissCookieBanner(page);

      const detText = await page.evaluate(() => (document.body.innerText || '').slice(0, 1200));
      if (!detText.includes('Timestamps detected') && !detText.includes('Wykryto znaczniki')) {
        console.log('Brak wykrytych znacznikow czasu — formatuje opis przez HTML toggle na /details...');
        if (await fillDescriptionViaHtmlToggle(page)) {
          const saveBtn = page.locator('button:has-text("Zapisz")').first();
          if (await saveBtn.isVisible().catch(() => false) && !(await saveBtn.isDisabled().catch(() => true))) {
            await saveBtn.click();
            await sleep(4500);
            await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
            await sleep(4000);
          }
        }
      }

      const finalText = await page.evaluate(() => (document.body.innerText || '').slice(0, 1400));
      console.log('EP35_DETAILS_URL:', page.url());
      console.log('EP35_DETAILS_TEXT:\n', finalText);
      await page.screenshot({ path: `${SCRATCH_DIR}\\spotify_sds35_details_verified.png`, fullPage: false });
    }
  } finally {
    await ctx.close();
  }
}

main().catch((err) => {
  console.error('BLAD:', err.message);
  process.exit(1);
});
