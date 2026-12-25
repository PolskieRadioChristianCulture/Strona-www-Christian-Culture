#!/usr/bin/env node
/**
 * BIBLIA AUDIO CC -> YOUTUBE STUDIO PLAYWRIGHT PUBLISHER
 *
 * 100% BEZPŁATNA AUTOMATYZACJA (0 PLN, BEZ LIMITÓW API)
 *
 * Silnik: Playwright Persistent Browser Context
 * Profil sesji: C:\Users\czark\.youtube_browser_profile
 * Standard: ZERO COST / JOMA-D005 / @A001 / CC Studio DAW
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openChannelStudio, CHANNELS, launchStudio } from './yt_studio_session.mjs';
import { ensureYoutubeSupportFooter } from './publish_perfect.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

// Stały katalog profilu użytkownika (poza gitem)
const PROFILE_DIR = path.join(process.env.USERPROFILE || 'C:\\Users\\czark', '.youtube_browser_profile');
const HISTORY_FILE = path.join(ROOT, 'data', 'youtube_published_history.json');

// Rejestr historii publikacji
function loadHistory() {
  try {
    if (fs.existsSync(HISTORY_FILE)) {
      return JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf8'));
    }
  } catch (err) {
    console.warn('[WARN] Błąd odczytu historii YouTube:', err.message);
  }
  return { version: '1.0', published: [] };
}

function saveHistory(history) {
  try {
    const dir = path.dirname(HISTORY_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2), 'utf8');
  } catch (err) {
    console.error('[BŁĄD] Nie udało się zapisać historii YouTube:', err.message);
  }
}

// Uruchomienie kontekstu przeglądarki (wyłącznie Chrome z profilu — bez fallbacku na Chromium bez ABE)
async function getBrowserContext(headless = true) {
  if (!fs.existsSync(PROFILE_DIR)) {
    fs.mkdirSync(PROFILE_DIR, { recursive: true });
  }
  const { ctx } = await launchStudio({ headless });
  return ctx;
}

// Sprawdzenie stanu logowania
async function checkLoginState(page) {
  await page.goto('https://studio.youtube.com', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(3000);

  const url = page.url();
  if (url.includes('accounts.google.com') || url.includes('signin')) {
    return false;
  }

  // Sprawdź czy widzimy elementy YouTube Studio
  const isStudio = await page.evaluate(() => {
    return !!(document.querySelector('#create-icon') || document.querySelector('ytcp-button#create-icon') || document.querySelector('button[aria-label*="Utwórz"]') || document.querySelector('button[aria-label*="Create"]'));
  });

  return isStudio || url.includes('studio.youtube.com/channel/');
}

const KNOWN_CHANNELS = {
  'Biblia Audio Christian Culture': 'UCCqHRCEuSDhlRcvcQ6qM1Kw',
  'Bible Audio EN': 'UCDwxp128D0b5GdH1qD0P2Zw',
  'Christian Culture TV': 'UCG5Y4dwJi5436Gu6QH3nNUQ',
  'Osobowość +': 'UCHmPxDM2zzlUAf5ZvlotPLw',
  'Polskie Radio CHRISTIAN CULTURE': 'UCNnCdsJ-K6FXulZzXZHWkjQ',
  'CC Women': 'UC-LPFt-vmJCeap746DOWMgw'
};

// Domyślne playlisty dla automatycznego przypisywania pełnych odcinków (bez #Shorts / 9x16)
const DEFAULT_CHANNEL_PLAYLISTS = {
  'Bible Audio EN': {
    id: 'PLPxUYOBu38Mg',
    title: 'Bible Audio (KJV) — Dramatic Audio Bible | Christian Culture',
    skipShorts: true
  },
  'UCDwxp128D0b5GdH1qD0P2Zw': {
    id: 'PLPxUYOBu38Mg',
    title: 'Bible Audio (KJV) — Dramatic Audio Bible | Christian Culture',
    skipShorts: true
  }
};

function resolveTargetPlaylist({ channel, title, videoPath, explicitPlaylist }) {
  if (explicitPlaylist) return explicitPlaylist;
  const cfg = DEFAULT_CHANNEL_PLAYLISTS[channel];
  if (!cfg) return null;
  if (cfg.skipShorts && (/#shorts\b/i.test(title || '') || /9x16|shorts/i.test(path.basename(videoPath || '')))) {
    return null;
  }
  return cfg.title;
}

async function assignPlaylistInUploadDialog(page, playlistName) {
  if (!playlistName) return false;
  try {
    console.log(`  -> Przypisywanie do playlisty: "${playlistName}"...`);
    const picker = page.locator('ytcp-video-metadata-playlists ytcp-text-dropdown-trigger, ytcp-video-metadata-playlists [test-id="playlists-picker"], ytcp-video-metadata-playlists').first();
    await picker.scrollIntoViewIfNeeded().catch(() => {});
    await picker.waitFor({ state: 'visible', timeout: 10000 });
    await picker.click();
    await page.waitForTimeout(1200);

    const dialog = page.locator('ytcp-playlist-dialog, tp-yt-paper-dialog:has(ytcp-checkbox-group)').first();
    const row = dialog.locator('ytcp-checkbox-group ytcp-ve, ytcp-checkbox-group li, ytcp-checkbox-group .row, tp-yt-paper-checkbox').filter({ hasText: playlistName }).first();
    if (!(await row.count())) {
      console.warn(`  [Ostrzeżenie] Nie znaleziono playlisty "${playlistName}" w oknie wyboru.`);
      const cancelBtn = dialog.locator('ytcp-button:has-text("Gotowe"), ytcp-button:has-text("Done"), ytcp-button:has-text("Anuluj"), ytcp-button:has-text("Cancel")').first();
      if (await cancelBtn.isVisible().catch(() => false)) await cancelBtn.click().catch(() => {});
      return false;
    }

    const checkbox = row.locator('ytcp-checkbox-lit, tp-yt-paper-checkbox, [role="checkbox"]').first();
    const isChecked = await (await checkbox.count() ? checkbox : row).getAttribute('aria-checked').catch(() => null);
    if (isChecked !== 'true') {
      await (await checkbox.count() ? checkbox : row).click();
      await page.waitForTimeout(700);
    }

    const doneBtn = dialog.locator('ytcp-button.done-button, ytcp-button:has-text("Gotowe"), ytcp-button:has-text("Done"), button:has-text("Gotowe")').first();
    if (await doneBtn.isVisible().catch(() => false)) {
      await doneBtn.click();
      await page.waitForTimeout(1000);
    }
    console.log(`  -> Dodano do playlisty "${playlistName}".`);
    return true;
  } catch (err) {
    console.warn(`  [Ostrzeżenie] Automatyczne przypisanie playlisty nie powiodło się:`, err.message);
    return false;
  }
}

// Przełączanie kanału w ramach sesji YouTube Studio
async function switchChannelInStudio(page, targetChannel) {
  if (!targetChannel) return;
  console.log(`[Kanał] Przełączam sesję na wskazany kanał: "${targetChannel}"...`);

  const expectedId = KNOWN_CHANNELS[targetChannel] || (CHANNELS[targetChannel] && CHANNELS[targetChannel].id) || (targetChannel.startsWith('UC') ? targetChannel : null);
  const currentUrl = page.url();
  const hasCreateBtn = await page.locator('#create-icon, ytcp-button#create-icon').first().isVisible().catch(() => false);
  const bodyHasError = await page.evaluate(() => /nie masz uprawnień|oops|ups,/i.test((document.body && document.body.innerText) || '')).catch(() => false);
  if (expectedId && currentUrl.includes(expectedId) && hasCreateBtn && !bodyHasError) {
    console.log(`[Kanał] Już jesteśmy w aktywnym Studio kanału ${targetChannel} (${expectedId}).`);
    return;
  }

  if (CHANNELS[targetChannel]) {
    // Spróbuj bezpiecznego przełączenia przez YouTube Avatar Switcher lub channel_switcher z weryfikacją bez ?approve_browser_access=true
    const ch = CHANNELS[targetChannel];
    try {
      await page.goto('https://www.youtube.com/channel_switcher', { waitUntil: 'domcontentloaded', timeout: 45000 });
      await page.locator('ytd-account-item-renderer').first().waitFor({ timeout: 30000 });
      await page.waitForTimeout(1500);
      const item = page.locator('ytd-account-item-renderer', { hasText: ch.via }).first();
      if (await item.count()) {
        await item.scrollIntoViewIfNeeded().catch(() => {});
        await item.click();
        await page.waitForTimeout(5000);
      }
      const targetId = ch.id || expectedId;
      if (targetId) {
        await page.goto(`https://studio.youtube.com/channel/${targetId}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
        await page.waitForTimeout(4000);
        const okBtn = await page.locator('#create-icon, ytcp-button#create-icon').first().isVisible().catch(() => false);
        const errTxt = await page.evaluate(() => /nie masz uprawnień|oops|ups,/i.test((document.body && document.body.innerText) || '')).catch(() => false);
        if (okBtn && !errTxt && page.url().includes(targetId)) {
          console.log(`[Kanał] Otwarto Studio kanału ${targetChannel} (${targetId}).`);
          return;
        }
      }
    } catch (e) {
      console.warn('[Kanał] Próba bezpośredniego przełączenia nie powiodła się, przechodzę do openChannelStudio:', e.message);
    }
    await openChannelStudio(page, targetChannel);
    return;
  }

  // Jeśli kanał ma znany stały identyfikator, przechodzimy bezpośrednio
  const channelId = KNOWN_CHANNELS[targetChannel] || (targetChannel.startsWith('UC') ? targetChannel : null);
  if (channelId) {
    const directUrl = `https://studio.youtube.com/channel/${channelId}`;
    await page.goto(directUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(3000);

    // Obsłuż ewentualny przycisk "PRZEJDŹ DO YOUTUBE STUDIO"
    const proceedBtn = page.locator('text="PRZEJDŹ DO YOUTUBE STUDIO", text="PROCEED TO YOUTUBE STUDIO"').first();
    if (await proceedBtn.count() > 0) {
      await proceedBtn.click().catch(() => {});
      await page.waitForTimeout(2000);
    }

    if (page.url().includes(channelId)) {
      console.log(`[Kanał] Pomyślnie otwarto Studio kanału ${targetChannel} (${directUrl})`);
      return;
    }
  }

  // W przeciwnym razie przełączamy przez channel_switcher
  await page.goto('https://www.youtube.com/channel_switcher', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2500);

  const item = page.locator('ytd-account-item-renderer', { hasText: targetChannel }).first();
  const count = await item.count();
  if (count === 0) {
    console.warn(`[OSTRZEŻENIE] Nie znaleziono kanału "${targetChannel}" na liście switcher. Sprawdzam bieżący panel.`);
    await page.goto('https://studio.youtube.com', { waitUntil: 'domcontentloaded', timeout: 30000 });
    return;
  }

  await item.click();
  await page.waitForNavigation({ waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(2000);
  await page.goto('https://studio.youtube.com', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(2000);
  console.log(`[Kanał] Pomyślnie ustawiono aktywny kanał.`);
}

// Tryb interaktywnego logowania (zaloguj_do_youtube.bat)
async function runLogin() {
  console.log('\n========================================================');
  console.log('🔴 YOUTUBE STUDIO — JEDNORAZOWE LOGOWANIE DO KONTA');
  console.log('   Standard: ZERO COST (Playwright Persistent Session)');
  console.log('========================================================\n');
  console.log('Otwieram przeglądarkę Chrome z panelem YouTube Studio...');
  console.log('Profil sesji:', PROFILE_DIR);
  console.log('\nINSTRUKCJA DLA DOWÓDCY:');
  console.log('1. Zaloguj się na oficjalne konto Google / kanał YouTube.');
  console.log('2. Upewnij się, że widzisz pulpit YouTube Studio (studio.youtube.com).');
  console.log('3. Po zalogowaniu możesz po prostu zamknąć okno przeglądarki.\n');

  const context = await getBrowserContext(false);
  const page = context.pages()[0] || await context.newPage();

  await page.goto('https://studio.youtube.com', { waitUntil: 'domcontentloaded' });

  console.log('Oczekuję na zalogowanie (okno otwarte)...');

  // Pętla sprawdzająca stan sesji co 5s
  let loggedIn = false;
  for (let i = 0; i < 120; i++) {
    await page.waitForTimeout(5000);
    try {
      const url = page.url();
      if (!url.includes('accounts.google.com') && (url.includes('studio.youtube.com/channel') || await page.$('#create-icon'))) {
        loggedIn = true;
        break;
      }
    } catch {
      // Okno mogło zostać zamknięte przez użytkownika
      break;
    }
  }

  if (loggedIn) {
    console.log('\n✅ SUKCES! Zalogowano pomyślnie do YouTube Studio!');
    console.log('Sesja została trwale zapisana w profilu. Kolejne publikacje będą wykonywać się w 100% automatycznie w tle.');
  } else {
    console.log('\n[INFO] Zakończono sesję logowania. Stan profilu zaktualizowany.');
  }

  await context.close();
}

// Główna funkcja publikująca wideo
async function uploadToYouTube({ videoPath, metaPath, visibility = 'public', headed = false, channel = null, playlist = null }) {
  console.log('\n========================================================');
  console.log('🚀 YOUTUBE STUDIO AUTO-PUBLISHER (PLAYWRIGHT)');
  console.log('========================================================\n');

  if (!fs.existsSync(videoPath)) {
    throw new Error(`Nie znaleziono pliku wideo: ${videoPath}`);
  }

  // Wczytaj metadane (z pliku .json lub .txt)
  let meta = {};
  let rawText = '';
  if (metaPath && fs.existsSync(metaPath)) {
    try {
      meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    } catch {
      rawText = fs.readFileSync(metaPath, 'utf8').trim();
    }
  }

  let title = meta.title;
  let description = meta.description || meta.full_description || rawText;

  if (!title) {
    const baseName = path.basename(videoPath, path.extname(videoPath));
    const m = baseName.match(/Short_Day_(\d+)_(.+)/);
    if (m) {
      const refClean = m[2].replace(/_/g, ' ');
      title = `${refClean} — Werset Dnia | Christian Culture #Shorts`;
    } else {
      title = baseName;
    }
  }
  title = title.slice(0, 100);
  description = ensureYoutubeSupportFooter(description || title, {
    lang: meta.titleDescriptionLanguage || meta.videoLanguage || (/Personality Plus|International|Praise & Worship/i.test(channel || '') ? 'en' : 'pl')
  });
  const tags = Array.isArray(meta.tags) ? meta.tags.join(', ') : (meta.tags || 'Shorts, Biblia, Werset Dnia, UBG, Christian Culture, Wiara, Jezus');

  console.log('Parametry publikacji:');
  console.log('• Wideo:', path.basename(videoPath));
  console.log('• Tytuł:', title);
  console.log('• Kanał docelowy:', channel || '(aktywny domyślny)');
  console.log('• Widoczność:', visibility);
  console.log('• Długość opisu:', description.length, 'znaków');
  console.log('• Tagi:', tags.slice(0, 80) + '...');

  const context = await getBrowserContext(!headed);
  const page = context.pages()[0] || await context.newPage();

  try {
    console.log('\n[1/7] Otwieram YouTube Studio...');
    const isLoggedIn = await checkLoginState(page);
    if (!isLoggedIn) {
      throw new Error(
        'Brak aktywnej sesji Google w YouTube Studio!\n' +
        'Uruchom najpierw jednorazowo: scripts/zaloguj_do_youtube.bat aby zalogować konto.'
      );
    }
    console.log('  -> Sesja aktywna, zalogowano do YouTube Studio.');

    if (channel) {
      await switchChannelInStudio(page, channel);
    }

    // 2. Kliknij przycisk "Utwórz" / "Create"
    console.log('[2/7] Otwieram okno przesyłania filmów...');
    const createBtn = await page.waitForSelector(
      '#create-icon, ytcp-button#create-icon, button[aria-label*="Utwórz"], button[aria-label*="Create"]',
      { timeout: 15000 }
    );
    await createBtn.click();
    await page.waitForTimeout(1000);

    // Wybierz "Prześlij filmy" / "Upload videos"
    const uploadMenuItem = await page.waitForSelector(
      'tp-yt-paper-item:has-text("Prześlij filmy"), tp-yt-paper-item:has-text("Upload videos"), ytcp-text-menu-item:has-text("Prześlij"), ytcp-text-menu-item:has-text("Upload")',
      { timeout: 10000 }
    );
    await uploadMenuItem.click();
    await page.waitForTimeout(1500);

    // 3. Wgraj plik wideo
    console.log('[3/7] Przesyłanie pliku wideo do formularza...');
    const fileInput = await page.waitForSelector('input[type="file"]', { state: 'attached', timeout: 20000 });
    await fileInput.setInputFiles(path.resolve(videoPath));
    console.log('  -> Plik przekazany do formularza YouTube.');

    // 4. Ustaw Tytuł i Opis (oczekiwanie bezpośrednio na pole tytułu)
    console.log('[4/7] Oczekiwanie na formularz szczegółów i uzupełnianie tytułu/opisu...');
    const titleBox = page.locator('#title-textarea #textbox, div#textbox[contenteditable="true"]').first();
    await titleBox.waitFor({ state: 'visible', timeout: 45000 });
    await page.waitForTimeout(2000);

    await titleBox.click();
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Backspace');
    await titleBox.fill(title);
    await page.waitForTimeout(1000);

    const descBox = await page.waitForSelector(
      '#description-textarea #textbox, ytcp-social-suggestions-textbox#description-textarea div[contenteditable="true"]',
      { timeout: 15000 }
    );
    await descBox.click();
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Backspace');
    await descBox.fill(description);
    await page.waitForTimeout(1000);

    // 4b. Opcjonalne wgranie dedykowanej miniatury 1920x1080 (jeśli podano w meta.thumbnailPath)
    if (meta.thumbnailPath && fs.existsSync(meta.thumbnailPath)) {
      try {
        const thumbInput = await page.$('ytcp-thumbnail-uploader input[type="file"], input#file-loader[accept*="image"]');
        if (thumbInput) {
          await thumbInput.setInputFiles(path.resolve(meta.thumbnailPath));
          console.log(`  -> Wgrano dedykowaną miniaturę: ${path.basename(meta.thumbnailPath)}`);
          await page.waitForTimeout(2000);
        }
      } catch (err) {
        console.warn('  [Ostrzeżenie] Nie udało się wgrać miniatury:', err.message);
      }
    }

    // 4c. Automatyczne przypisanie do playlisty (np. Bible Audio EN -> PLPxUYOBu38Mg, z pominięciem #Shorts)
    const targetPlaylist = resolveTargetPlaylist({
      channel,
      title,
      videoPath,
      explicitPlaylist: playlist || meta.playlist || null
    });
    if (targetPlaylist) {
      await assignPlaylistInUploadDialog(page, targetPlaylist);
    }

    // 5. Oznaczenie: "Nie, ten film nie jest przeznaczony dla dzieci" (wymóg prawny COPPA)
    console.log('[5/7] Konfiguracja opcji widowni (COPPA: nie dla dzieci)...');
    const notForKidsRadio = await page.waitForSelector(
      'tp-yt-paper-radio-button[name="VIDEO_MADE_FOR_KIDS_NOT_MFK"], [name="VIDEO_MADE_FOR_KIDS_NOT_MFK"]',
      { timeout: 15000 }
    );
    await notForKidsRadio.click();
    await page.waitForTimeout(1000);

    // Dodanie tagów jeśli są dostępne (rozwinięcie "Pokaż więcej" / "Show more")
    if (tags) {
      try {
        const showMoreBtn = await page.$(
          'ytcp-button#toggle-button:has-text("Pokaż więcej"), ytcp-button#toggle-button:has-text("Show more"), button:has-text("Pokaż więcej")'
        );
        if (showMoreBtn) {
          await showMoreBtn.click();
          await page.waitForTimeout(1000);
          const tagsInput = await page.$('input[aria-label*="Tagi"], input[aria-label*="Tags"], #tags-container input');
          if (tagsInput) {
            await tagsInput.fill(tags);
            await page.keyboard.press('Enter');
          }
        }
      } catch (err) {
        console.warn('  [Ostrzeżenie] Nie udało się wprowadzić tagów, kontynuuję:', err.message);
      }
    }

    // Odczytaj wygenerowany link do wideo (np. https://youtu.be/xyz)
    let videoUrl = '';
    try {
      const linkElem = await page.waitForSelector(
        'span.video-url-fadeable a, a.ytcp-video-info, a[href*="youtu.be"]',
        { timeout: 10000 }
      );
      videoUrl = await linkElem.getAttribute('href') || await linkElem.innerText();
      console.log(`  -> Przypisany stały URL filmu: ${videoUrl}`);
    } catch {
      console.log('  -> Oczekuję na link w końcowym oknie...');
    }

    // 6. Przejście przez kolejne kroki (Szczegóły -> [Zarabianie / Zgodność] -> Elementy -> Kontrole -> Widoczność)
    console.log('[6/7] Przechodzenie do ustawień widoczności...');
    for (let step = 1; step <= 6; step++) {
      const publicVisible = await page.locator('tp-yt-paper-radio-button[name="PUBLIC"], [name="PUBLIC"]').first().isVisible().catch(() => false);
      if (publicVisible) break;

      // Jeśli na ekranie jest przełącznik Zarabianie / Monetization (dla kanałów monetyzowanych), ustaw je automatycznie
      try {
        const isMonStep = await page.locator('ytcp-video-monetization-basics, :text("Reklamy na stronie odtwarzania filmu"):visible, :text("Określ, jak chcesz zarabiać"):visible, :text("Choose how you want to monetize"):visible').first().isVisible().catch(() => false);
        const monDropdown = isMonStep
          ? page.locator('ytcp-dropdown-trigger:has-text("Wybierz"):visible, ytcp-dropdown-trigger:has-text("Select"):visible, ytcp-video-monetization-basics ytcp-dropdown-trigger:visible').first()
          : null;
        if (monDropdown && await monDropdown.isVisible().catch(() => false)) {
          await monDropdown.click({ force: true }).catch(() => {});
          await page.waitForTimeout(1000);
          const onOpt = page.locator('tp-yt-paper-radio-button:has-text("Włącz"):visible, tp-yt-paper-item:has-text("Włącz"):visible, [role="radio"]:has-text("Włącz"):visible, tp-yt-paper-radio-button:has-text("Wyłącz"):visible').first();
          if (await onOpt.isVisible({ timeout: 4000 }).catch(() => false)) {
            await onOpt.click({ force: true }).catch(() => {});
            await page.waitForTimeout(800);
            const doneMon = page.locator('#save-button:visible, ytcp-button:has-text("Gotowe"):visible, ytcp-button:has-text("Done"):visible').first();
            if (await doneMon.isVisible().catch(() => false)) await doneMon.click({ force: true }).catch(() => {});
            await page.waitForTimeout(1500);
          }
        }
        // Zgodność z wymogami reklamodawców (Ad suitability): "Żadne z powyższych" + "Prześlij ocenę"
        const noneAbove = page.locator('tp-yt-paper-checkbox:has-text("Żadne z powyższych"), tp-yt-paper-checkbox:has-text("None of the above")').first();
        if (await noneAbove.isVisible().catch(() => false)) {
          await noneAbove.click().catch(() => {});
          await page.waitForTimeout(600);
          const submitRating = page.locator('#submit-questionnaire-button, ytcp-button:has-text("Prześlij ocenę"), ytcp-button:has-text("Submit rating")').first();
          if (await submitRating.isVisible().catch(() => false)) {
            await submitRating.click().catch(() => {});
            await page.waitForTimeout(2000);
          }
        }
      } catch {}

      const nextBtn = page.locator('#next-button:not([aria-disabled="true"]), button#next-button:not([disabled])').first();
      if (await nextBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
        await nextBtn.click();
        await page.waitForTimeout(1800);
      } else {
        const visStep = page.locator('#step-badge-3, ytcp-stepper button:has-text("Widoczność"), ytcp-stepper button:has-text("Visibility")').first();
        if (await visStep.isVisible().catch(() => false)) {
          await visStep.click().catch(() => {});
          await page.waitForTimeout(1500);
        } else {
          break;
        }
      }
    }

    // Ustawienie widoczności
    if (visibility === 'unlisted') {
      const unlistedRadio = await page.waitForSelector(
        'tp-yt-paper-radio-button[name="UNLISTED"], [name="UNLISTED"]',
        { timeout: 10000 }
      );
      await unlistedRadio.click();
    } else if (visibility === 'private') {
      const privateRadio = await page.waitForSelector(
        'tp-yt-paper-radio-button[name="PRIVATE"], [name="PRIVATE"]',
        { timeout: 10000 }
      );
      await privateRadio.click();
    } else {
      // Domyślnie publiczny
      const publicRadio = await page.waitForSelector(
        'tp-yt-paper-radio-button[name="PUBLIC"], [name="PUBLIC"]',
        { timeout: 10000 }
      );
      await publicRadio.click();
    }
    await page.waitForTimeout(1500);

    // 7. Poczekaj na zakończenie przesyłania pliku MP4 (dla pełnych albumów ~65-75 MB) zanim zamkniemy okno
    console.log('[7/7] Weryfikacja postępu uploadu i zatwierdzanie publikacji...');
    const uploadWaitStart = Date.now();
    while (Date.now() - uploadWaitStart < 240000) {
      const progressTxt = await page.evaluate(() => {
        const el = document.querySelector('ytcp-video-upload-progress, span.progress-label');
        return el ? (el.innerText || '').trim() : '';
      }).catch(() => '');
      if (!progressTxt || !/przesyłan|uploading|\d+%/i.test(progressTxt) || /zakończono|100%|przetwarz|checks|processing|sprawdz/i.test(progressTxt)) {
        if (progressTxt) console.log(`  -> Status uploadu: ${progressTxt}`);
        break;
      }
      console.log(`  -> Upload w toku: ${progressTxt}`);
      await page.waitForTimeout(4000);
    }

    const doneBtn = await page.waitForSelector(
      '#done-button:not([aria-disabled="true"]), button#done-button:not([disabled]), ytcp-button#done-button:not([aria-disabled="true"])',
      { timeout: 60000 }
    );
    await doneBtn.click();

    // Czekaj na okno potwierdzenia lub zakończenie zapisu przez YouTube
    console.log('Oczekiwanie na potwierdzenie przyjęcia i zapisu filmu przez YouTube...');
    await page.waitForTimeout(8000);

    // Sprawdź końcowy URL w oknie "Przesłano film" jeśli wcześniej nie udało się pobrać
    if (!videoUrl) {
      try {
        const finalLink = await page.$('a.ytcp-video-share-dialog, a[href*="youtu.be"]');
        if (finalLink) {
          videoUrl = await finalLink.getAttribute('href');
        }
      } catch {}
    }

    console.log('\n========================================================');
    console.log('🎉 SUKCES! Wideo zostało przesłane do YouTube Studio!');
    if (videoUrl) {
      console.log(`🔗 Link do filmu: ${videoUrl}`);
    }
    console.log('========================================================\n');

    // Zapisz do historii
    const history = loadHistory();
    history.published.push({
      videoFile: path.basename(videoPath),
      title: title,
      videoUrl: videoUrl || 'https://studio.youtube.com',
      visibility: visibility,
      publishedAt: new Date().toISOString()
    });
    saveHistory(history);

    await context.close();
    return { success: true, title, videoUrl, visibility };
  } catch (err) {
    console.error('\n❌ BŁĄD PUBLIKACJI DO YOUTUBE:', err.message);
    try {
      await page.screenshot({ path: path.join(ROOT, 'youtube_upload_error.png'), fullPage: true });
      console.log('Zapisano zrzut błędu do: youtube_upload_error.png');
    } catch {}
    await context.close();
    throw err;
  }
}

// Obsługa wywołania z wiersza poleceń
async function main() {
  const args = process.argv.slice(2);

  if (args.includes('--login')) {
    await runLogin();
    return;
  }

  let videoPath = null;
  let metaPath = null;
  let visibility = 'public';
  let channel = null;
  let playlist = null;
  let headed = args.includes('--headed');

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--video' && args[i + 1]) {
      videoPath = args[i + 1];
    } else if (args[i] === '--meta' && args[i + 1]) {
      metaPath = args[i + 1];
    } else if (args[i] === '--visibility' && args[i + 1]) {
      visibility = args[i + 1];
    } else if (args[i] === '--channel' && args[i + 1]) {
      channel = args[i + 1];
    } else if (args[i] === '--playlist' && args[i + 1]) {
      playlist = args[i + 1];
    }
  }

  if (!videoPath) {
    console.log('Użycie:');
    console.log('  node scripts/publish_to_youtube_playwright.mjs --login');
    console.log('  node scripts/publish_to_youtube_playwright.mjs --video <plik.mp4> [--meta <meta.json>] [--channel "<Nazwa kanału>"] [--playlist "<Nazwa playlisty>"] [--visibility public|unlisted|private] [--headed]');
    process.exit(1);
  }

  await uploadToYouTube({ videoPath, metaPath, visibility, headed, channel, playlist });
}

export { uploadToYouTube, runLogin, getBrowserContext, checkLoginState, resolveTargetPlaylist, DEFAULT_CHANNEL_PLAYLISTS };

if (process.argv[1] && process.argv[1].endsWith('publish_to_youtube_playwright.mjs')) {
  main().catch((err) => {
    console.error('[BŁĄD FATALNY]', err?.message || err);
    process.exit(1);
  });
}
