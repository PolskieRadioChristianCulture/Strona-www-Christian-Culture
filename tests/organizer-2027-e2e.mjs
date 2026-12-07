import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import worker from '../_worker.js';

const ROOT = process.cwd();
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
  '.apk': 'application/vnd.android.package-archive'
};

function createLocalAssetsEnv() {
  return {
    AI_OWNER_UID: 'uid_owner_e2e',
    CC_PRO_SIGNING_SECRET: 'e2e-organizer-secret',
    ASSETS: {
      async fetch(req) {
        const u = new URL(req.url);
        let rel = decodeURIComponent(u.pathname).replace(/^\/+/, '');
        if (!rel || rel.endsWith('/')) rel += 'index.html';
        let full = path.join(ROOT, rel);
        if (!fs.existsSync(full) || fs.statSync(full).isDirectory()) {
          const withIdx = path.join(ROOT, rel, 'index.html');
          if (fs.existsSync(withIdx)) full = withIdx;
          else if (rel === 'data/daily-course-push.json') {
            return new Response(JSON.stringify({ lessons: [{ number: 67, title: 'Dzień 67', availableAt: '2026-12-07T00:00:00Z', url: 'https://polskieradio.cc/akademia/kurscodzienny/dzien-67' }] }), {
              status: 200,
              headers: { 'Content-Type': 'application/json; charset=utf-8' }
            });
          } else {
            return new Response('Not Found', { status: 404 });
          }
        }
        const ext = path.extname(full).toLowerCase();
        return new Response(fs.readFileSync(full), {
          status: 200,
          headers: { 'Content-Type': MIME[ext] || 'application/octet-stream' }
        });
      }
    }
  };
}

function startLocalServer() {
  const env = createLocalAssetsEnv();
  const server = http.createServer(async (req, res) => {
    try {
      const origin = `http://${req.headers.host || '127.0.0.1'}`;
      const fullUrl = new URL(req.url || '/', origin).toString();
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const bodyBuf = Buffer.concat(chunks);
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) {
        if (v !== undefined) headers.set(k, Array.isArray(v) ? v.join(', ') : String(v));
      }
      const webReq = new Request(fullUrl, {
        method: req.method,
        headers,
        body: req.method === 'GET' || req.method === 'HEAD' ? undefined : bodyBuf
      });
      const webRes = await worker.fetch(webReq, env, {});
      res.statusCode = webRes.status;
      webRes.headers.forEach((v, k) => {
        if (k.toLowerCase() !== 'content-encoding') res.setHeader(k, v);
      });
      if (req.method === 'HEAD') {
        res.end();
      } else {
        const ab = await webRes.arrayBuffer();
        res.end(Buffer.from(ab));
      }
    } catch (err) {
      res.statusCode = 500;
      res.end(String(err));
    }
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function run() {
  const { server, baseUrl } = await startLocalServer();
  const browser = await chromium.launch({ headless: true });
  const shotDir = 'C:/Users/czark/.gemini/antigravity/brain/db144fde-c11f-407d-ac06-6b4bec418097/scratch/e2e_preview_v2';
  fs.mkdirSync(shotDir, { recursive: true });

  const results = [];
  const openDrawerPanel = async (p, key) => {
    if (!(await p.isVisible('#rightOrganizerDrawer'))) {
      await p.click('#openRightOrganizerBtn');
      await p.waitForTimeout(160);
    }
    if (!(await p.isVisible('#drawerMenuView'))) {
      await p.click('#drawerBackToMenuBtn');
      await p.waitForTimeout(120);
    }
    assert.equal(await p.isVisible('#drawerMenuView'), true, 'Drawer must open to 7-button launcher menu first');
    const keys = await p.evaluate(() => [...document.querySelectorAll('#drawerMenuView [data-drawer-open]')].map((b) => b.dataset.drawerOpen));
    assert.deepEqual(keys, ['calendar', 'habits', 'pages', 'account', 'data', 'reminders', 'tools']);
    await p.click(`#drawerMenuView [data-drawer-open="${key}"]`);
    await p.waitForTimeout(150);
    const vis = await p.evaluate((k) => {
      const menuVis = !document.getElementById('drawerMenuView').hidden;
      const views = [...document.querySelectorAll('#drawerPanelView .drawer-subpanel')].map((s) => ({ k: s.dataset.drawerView, hidden: s.hidden }));
      const targetVisible = views.some((v) => v.k === k && !v.hidden);
      const othersHidden = views.filter((v) => v.k !== k).every((v) => v.hidden);
      return { menuVis, targetVisible, othersHidden };
    }, key);
    assert.equal(vis.menuVis, false);
    assert.equal(vis.targetVisible, true, `Dedicated drawer subpanel ${key} must be visible`);
    assert.equal(vis.othersHidden, true, `All other drawer subpanels must remain hidden when ${key} is open`);
  };
  try {
    // 1. Desktop flow (1440x900)
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const consoleErrors = [];
    const pageErrors = [];
    const badResponses = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (text.includes('127.0.0.1') && !text.includes('403')) consoleErrors.push(text);
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('response', (res) => {
      if (res.url().startsWith(baseUrl) && res.status() >= 500) {
        badResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.route('https://**/*', (route) => {
      const u = route.request().url();
      if (u.includes('fonts.googleapis.com') || u.includes('fonts.gstatic.com') || u.includes('googletagmanager.com')) {
        return route.abort();
      }
      return route.continue();
    });

    const mainResp = await page.goto(`${baseUrl}/organizer`, { waitUntil: 'domcontentloaded' });
    assert.equal(mainResp.status(), 200);
    assert.doesNotMatch(mainResp.headers()['x-robots-tag'] || '', /noindex/i);
    assert.match(mainResp.headers()['content-security-policy'] || '', /default-src 'self'/);

    // Onboarding modal: select Kobieca
    await page.waitForSelector('#preferencesModal[open]', { timeout: 5000 });
    await page.check('input[name="edition"][value="kobieta"]');
    await page.click('#prefForm button[type="submit"]');
    await page.waitForTimeout(150);

    // Distinct Kobieca class & copy + Horizontal book layout (1 tile per page, Strona 1 / 12 = rules)
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('edition-kobieta')), true);
    assert.match(await page.textContent('#welcomeHeading'), /Uczennico Jezusa/);
    assert.equal(await page.textContent('#heroYearLabel'), '2026');
    assert.match(await page.textContent('#activeDatePill'), /2026/);
    assert.equal(await page.isVisible('#organizerBookStage'), true);
    assert.equal(await page.locator('#organizerBookTrack .organizer-page-slide').count(), 12);
    assert.match(await page.textContent('#focusedTileIndicator'), /Strona 1 \/ 12/);

    // Habit progress strip & two-level drawer views stay inside closed drawer; redundant .book-nav-bar / #bookTabsStrip are removed
    assert.equal(await page.isVisible('#progressText'), false, '.app-top-strip must be hidden inside closed drawer');
    assert.equal(await page.locator('.book-nav-bar, #bookTabsStrip').count(), 0, 'Redundant horizontal page tab strip must be removed');
    assert.equal(await page.evaluate(() => Boolean(document.querySelector('#rightOrganizerDrawer .app-top-strip') && document.querySelectorAll('#drawerPanelView .drawer-subpanel').length === 7)), true);

    assert.equal(await page.locator('#rightEdgeTabBtn').count(), 0, 'Duplicate #rightEdgeTabBtn must be removed');
    assert.equal((await page.textContent('#openRightOrganizerBtn')).trim(), '', '#openRightOrganizerBtn must be icon-only without Opcje text');

    // Verify circle-free + button, ring-free fav star, header radio toggle, rounded floating dock with outline SVGs, full-screen book shell, inward footer clearance
    const layoutMetricsDesktop = await page.evaluate(() => {
      const plus = document.getElementById('leftEdgeTriggerBtn');
      const plusStyle = getComputedStyle(plus);
      const fav = document.getElementById('ccTopBarFavBtn');
      const favStyle = fav ? getComputedStyle(fav) : null;
      const radioBtn = document.getElementById('headerRadioToggleBtn');
      const radioRect = radioBtn ? radioBtn.getBoundingClientRect() : null;
      const dock = document.getElementById('bottomDockNav');
      const dockStyle = getComputedStyle(dock);
      const dockSvgCount = dock.querySelectorAll('svg').length;
      const track = document.getElementById('organizerBookTrack');
      const shell = document.getElementById('bookShell');
      const footerChildren = [...document.querySelectorAll('.org-footer > *')];
      const firstFooterRect = footerChildren[0]?.getBoundingClientRect();
      const lastFooterRect = footerChildren[footerChildren.length - 1]?.getBoundingClientRect();
      const slides = [...track.querySelectorAll('.organizer-page-slide')];
      const maxSlideDelta = Math.max(...slides.map((s) => Math.abs(s.getBoundingClientRect().width - track.getBoundingClientRect().width)));
      const headerControlIds = ['btnEditionKobieta', 'btnEditionMezczyzna', 'openPreferences', 'themeToggle'];
      const leftoverHeaderControls = headerControlIds.filter((id) => document.getElementById(id) !== null);
      const bookSpineCount = document.querySelectorAll('.book-spine').length;
      const singleCardOverflow = getComputedStyle(document.querySelector('[data-tile-panel="rules"] .single-tile-card')).overflowY;
      const cardZoneOverflow = getComputedStyle(document.querySelector('[data-tile-panel="rules"] .mock-card-zone')).overflowY;
      const htmlScrollbar = getComputedStyle(document.documentElement).scrollbarWidth;
      const trackScrollbar = getComputedStyle(track).scrollbarWidth;
      const footerText = document.querySelector('.org-footer')?.textContent || '';
      const outlineSvgCount = document.querySelectorAll('[data-tile-panel="rules"] .mock-date-icon svg, [data-tile-panel="rules"] .mock-app-badge svg, [data-tile-panel="rules"] .mock-row-ico svg, [data-tile-panel="biblePlan"] .mock-row-ico svg, [data-tile-panel="yearCal"] .mock-dark-row svg').length;
      const startFolioCount = document.querySelectorAll('.mock-hero-zone .mock-folio-chip').length;
      const heroZones = [...document.querySelectorAll('.organizer-page-slide .mock-hero-zone')];
      const heroImgs = [...document.querySelectorAll('.organizer-page-slide .mock-hero-img')];
      const heroImgsCount = heroImgs.length;
      const uniqueHeroCount = new Set(heroImgs.map((i) => i.getAttribute('src'))).size;
      const heroZoneRects = heroZones.map((z) => {
        const r = z.getBoundingClientRect();
        return { w: r.width, h: r.height };
      });
      const baseHero = heroZoneRects[0] || { w: 0, h: 0 };
      const maxHeroWidthDelta = heroZoneRects.length ? Math.max(...heroZoneRects.map((r) => Math.abs(r.w - baseHero.w))) : 999;
      const maxHeroHeightDelta = heroZoneRects.length ? Math.max(...heroZoneRects.map((r) => Math.abs(r.h - baseHero.h))) : 999;
      const startHeroZoneRect = document.querySelector('[data-tile-panel="rules"] .mock-hero-zone')?.getBoundingClientRect();
      const startHeroTitleRect = document.querySelector('[data-tile-panel="rules"] .mock-hero-title')?.getBoundingClientRect();
      const startHeroSubRect = document.querySelector('[data-tile-panel="rules"] .mock-hero-sub')?.getBoundingClientRect();
      const startHeroOffsetRatio = (startHeroZoneRect && startHeroTitleRect && startHeroZoneRect.height > 0)
        ? (startHeroTitleRect.top - startHeroZoneRect.top) / startHeroZoneRect.height
        : 1;
      const startHeroSubRatio = (startHeroZoneRect && startHeroSubRect && startHeroZoneRect.height > 0)
        ? (startHeroSubRect.top - startHeroZoneRect.top) / startHeroZoneRect.height
        : 0;
      return {
        plusBorderWidth: parseFloat(plusStyle.borderTopWidth || '0'),
        plusBorderRadius: plusStyle.borderRadius,
        favBorderWidth: favStyle ? parseFloat(favStyle.borderTopWidth || '0') : 0,
        favBg: favStyle ? favStyle.backgroundColor : 'rgba(0, 0, 0, 0)',
        radioVisible: Boolean(radioRect && radioRect.width >= 42 && radioRect.height >= 42),
        dockRadius: parseFloat(dockStyle.borderTopLeftRadius || '0'),
        dockSvgCount,
        maxSlideDelta,
        bookShellWidthDelta: Math.abs(shell.getBoundingClientRect().width - window.innerWidth),
        footerLeft: firstFooterRect ? Math.round(firstFooterRect.left) : 0,
        footerRightGap: lastFooterRect ? Math.round(window.innerWidth - lastFooterRect.right) : 0,
        leftoverHeaderControls,
        bookSpineCount,
        singleCardOverflow,
        cardZoneOverflow,
        htmlScrollbar,
        trackScrollbar,
        footerText,
        outlineSvgCount,
        startFolioCount,
        heroZonesCount: heroZones.length,
        heroImgsCount,
        uniqueHeroCount,
        maxHeroWidthDelta,
        maxHeroHeightDelta,
        startHeroOffsetRatio,
        startHeroSubRatio
      };
    });
    assert.equal(layoutMetricsDesktop.heroZonesCount, 12, 'All 12 organizer pages must have .mock-hero-zone');
    assert.equal(layoutMetricsDesktop.heroImgsCount, 12, 'All 12 organizer pages must have .mock-hero-img');
    assert.equal(layoutMetricsDesktop.uniqueHeroCount, 12, 'Kobieca edition must use 12 unique hero graphics (zero duplicates)');
    assert.ok(layoutMetricsDesktop.maxHeroWidthDelta <= 1, `All 12 hero zones must share equal desktop width, delta=${layoutMetricsDesktop.maxHeroWidthDelta}`);
    assert.ok(layoutMetricsDesktop.maxHeroHeightDelta <= 1, `All 12 hero zones must share equal desktop height, delta=${layoutMetricsDesktop.maxHeroHeightDelta}`);
    assert.equal(layoutMetricsDesktop.plusBorderWidth, 0, 'Top-left + should have no circular border');
    assert.notEqual(layoutMetricsDesktop.plusBorderRadius, '50%', 'Top-left + should not be a circle');
    assert.equal(layoutMetricsDesktop.favBorderWidth, 0, 'Top-bar star should have no circular border');
    assert.equal(layoutMetricsDesktop.favBg, 'rgba(0, 0, 0, 0)', 'Top-bar star should have transparent background');
    assert.equal(layoutMetricsDesktop.radioVisible, true, 'Header radio Play/Stop button must be visible on desktop');
    assert.ok(layoutMetricsDesktop.dockRadius >= 24, `Bottom dock should have premium rounded corners, got ${layoutMetricsDesktop.dockRadius}`);
    assert.equal(layoutMetricsDesktop.dockSvgCount, 5, 'Bottom dock should render 5 outline SVG icons');
    assert.ok(layoutMetricsDesktop.maxSlideDelta <= 2, `Each slide must match track width (1 tile/page), delta=${layoutMetricsDesktop.maxSlideDelta}`);
    assert.ok(layoutMetricsDesktop.bookShellWidthDelta <= 2, `Full-screen book shell width delta=${layoutMetricsDesktop.bookShellWidthDelta}`);
    assert.ok(layoutMetricsDesktop.footerLeft >= 90, `Footer left item should clear floating + button (left=${layoutMetricsDesktop.footerLeft})`);
    assert.ok(layoutMetricsDesktop.footerRightGap >= 90, `Footer right item should clear floating right button (rightGap=${layoutMetricsDesktop.footerRightGap})`);
    assert.deepEqual(layoutMetricsDesktop.leftoverHeaderControls, [], 'Edition/settings/theme must be moved out of header into drawer');
    assert.equal(layoutMetricsDesktop.bookSpineCount, 0, 'Left dotted binder strip (.book-spine) must be removed');
    assert.equal(layoutMetricsDesktop.singleCardOverflow, 'visible', 'Card must allow natural page vertical scroll');
    assert.equal(layoutMetricsDesktop.cardZoneOverflow, 'visible', 'Card zone must allow natural page vertical scroll');
    assert.equal(layoutMetricsDesktop.htmlScrollbar, 'none', 'HTML scrollbar must be hidden');
    assert.equal(layoutMetricsDesktop.trackScrollbar, 'none', 'Book track scrollbar must be hidden');
    assert.doesNotMatch(layoutMetricsDesktop.footerText, /llms\.txt|Organizer2027/i, 'Footer must omit AI llms.txt & alias links');
    assert.ok(layoutMetricsDesktop.outlineSvgCount >= 12, `Expected >= 12 outline SVG icons across Strona 1/3/9, got ${layoutMetricsDesktop.outlineSvgCount}`);
    assert.equal(layoutMetricsDesktop.startFolioCount, 0, 'STRONA 01 / 12 • START chip must be removed from hero graphic');
    assert.ok(layoutMetricsDesktop.startHeroOffsetRatio < 0.35, `Start hero title must sit in upper area of graphic (ratio=${layoutMetricsDesktop.startHeroOffsetRatio})`);
    assert.ok(layoutMetricsDesktop.startHeroSubRatio > 0.58, `Start hero subtitle must sit in lower area below face (ratio=${layoutMetricsDesktop.startHeroSubRatio})`);
    const footerLinkDecoration = await page.evaluate(() => getComputedStyle(document.querySelector('.org-footer a')).textDecorationLine);
    assert.equal(footerLinkDecoration, 'none', 'Footer polskieradio.cc link must not be underlined');

    // Verify themed #backToTopBtn in Kobieca (pink) vs Męska (orange) when attached
    await page.waitForSelector('#backToTopBtn[data-cc-back-to-top]', { state: 'attached', timeout: 4000 });
    const bttPink = await page.evaluate(() => {
      const b = document.getElementById('backToTopBtn');
      const st = getComputedStyle(b);
      return { bg: st.backgroundImage + ' ' + st.backgroundColor, border: st.borderTopColor };
    });
    assert.match(bttPink.border.toLowerCase(), /rgb\(251,\s*207,\s*232\)/, `Kobieca #backToTopBtn must use pink border, got ${bttPink.border}`);
    assert.match(await page.getAttribute('#heroImgStart', 'src'), /hero-kobieta-start\.webp/);

    // Verify Mission button toggles bottom mission support panel cleanly
    assert.equal(await page.getAttribute('#btnToggleMissionSupport', 'aria-expanded'), 'false');
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('show-mission-support')), false);
    await page.click('#btnToggleMissionSupport');
    assert.equal(await page.getAttribute('#btnToggleMissionSupport', 'aria-expanded'), 'true');
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('show-mission-support')), true);
    await page.click('#btnToggleMissionSupport');
    assert.equal(await page.getAttribute('#btnToggleMissionSupport', 'aria-expanded'), 'false');
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('show-mission-support')), false);

    // Verify header Radio Play/Stop button toggles computed display from Play SVG to Stop SVG cleanly
    await page.evaluate(() => {
      HTMLMediaElement.prototype.play = () => Promise.resolve();
      HTMLMediaElement.prototype.pause = () => {};
    });
    await page.click('#headerRadioToggleBtn');
    assert.equal(await page.getAttribute('#headerRadioToggleBtn', 'aria-pressed'), 'true');
    const radioPlayingIcons = await page.evaluate(() => ({
      playDisplay: getComputedStyle(document.querySelector('#headerRadioToggleBtn .radio-ico-play')).display,
      stopDisplay: getComputedStyle(document.querySelector('#headerRadioToggleBtn .radio-ico-stop')).display
    }));
    assert.equal(radioPlayingIcons.playDisplay, 'none');
    assert.equal(radioPlayingIcons.stopDisplay, 'block');
    await page.click('#headerRadioToggleBtn');
    assert.equal(await page.getAttribute('#headerRadioToggleBtn', 'aria-pressed'), 'false');
    const radioStoppedIcons = await page.evaluate(() => ({
      playDisplay: getComputedStyle(document.querySelector('#headerRadioToggleBtn .radio-ico-play')).display,
      stopDisplay: getComputedStyle(document.querySelector('#headerRadioToggleBtn .radio-ico-stop')).display
    }));
    assert.equal(radioStoppedIcons.playDisplay, 'block');
    assert.equal(radioStoppedIcons.stopDisplay, 'none');

    await page.screenshot({ path: `${shotDir}/desktop_kobieta_16x9.png`, fullPage: false });
    await page.evaluate(() => document.querySelector('.org-footer')?.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(120);
    await page.screenshot({ path: `${shotDir}/desktop_footer_check.png`, fullPage: false });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(80);

    // Verify single fixed desktop < | > page-switching arrows beside #bottomDockNav & constant position across variable-height slides
    const desktopArrowsMetrics = await page.evaluate(() => {
      const arrows = [...document.querySelectorAll('.desktop-page-arrows')];
      const group = document.getElementById('desktopPageArrows');
      const dock = document.getElementById('bottomDockNav');
      const gRect = group?.getBoundingClientRect();
      const dRect = dock?.getBoundingClientRect();
      const steps = [...(group?.querySelectorAll('[data-page-step]') || [])].map((b) => b.dataset.pageStep);
      return {
        count: arrows.length,
        visible: Boolean(gRect && gRect.width >= 96 && gRect.height >= 44),
        besideDock: Boolean(gRect && dRect && gRect.left >= dRect.right - 1 && gRect.right <= window.innerWidth - 8),
        steps
      };
    });
    assert.equal(desktopArrowsMetrics.count, 1, 'Expected exactly one fixed #desktopPageArrows controller');
    assert.equal(desktopArrowsMetrics.visible, true, 'Desktop < | > page arrows must be visible beside #bottomDockNav');
    assert.equal(desktopArrowsMetrics.besideDock, true, 'Desktop < | > arrows must sit beside #bottomDockNav inside viewport');
    assert.deepEqual(desktopArrowsMetrics.steps, ['-1', '1']);
    await page.click('#desktopPageArrows [data-page-step="1"]');
    await page.waitForTimeout(450);
    assert.match(await page.textContent('#focusedTileIndicator'), /Strona 2 \/ 12/);
    await page.click('#desktopPageArrows [data-page-step="-1"]');
    await page.waitForTimeout(450);
    assert.match(await page.textContent('#focusedTileIndicator'), /Strona 1 \/ 12/);

    const arrowPositions = [];
    for (const tileId of ['rules', 'devotion', 'prayer', 'monthPlan', 'radio']) {
      await openDrawerPanel(page, 'pages');
      await page.click(`#drawerAllTilesGrid button:nth-child(${tileId === 'rules' ? 1 : tileId === 'devotion' ? 2 : tileId === 'prayer' ? 4 : tileId === 'monthPlan' ? 7 : 11})`);
      await page.waitForTimeout(350);
      const pos = await page.evaluate(() => {
        const r = document.getElementById('desktopPageArrows').getBoundingClientRect();
        return { top: Math.round(r.top * 10) / 10, left: Math.round(r.left * 10) / 10 };
      });
      arrowPositions.push({ tileId, ...pos });
    }
    const maxArrowTopDelta = Math.max(...arrowPositions.map((p) => Math.abs(p.top - arrowPositions[0].top)));
    const maxArrowLeftDelta = Math.max(...arrowPositions.map((p) => Math.abs(p.left - arrowPositions[0].left)));
    assert.ok(maxArrowTopDelta <= 1, `Desktop < | > arrows must stay at fixed vertical position, got ${JSON.stringify(arrowPositions)}`);
    assert.ok(maxArrowLeftDelta <= 1, `Desktop < | > arrows must stay at fixed horizontal position, got ${JSON.stringify(arrowPositions)}`);
    await page.click('#bottomDockNav [data-open-tile="rules"]');
    await page.waitForTimeout(350);

    // Check Bottom Dock jump -> Biblia ring & enlarged animated progress ring calculation
    await page.click('#bottomDockNav [data-open-tile="biblePlan"]');
    await page.waitForTimeout(450);
    assert.match(await page.textContent('#focusedTileIndicator'), /Strona 3 \/ 12/);
    assert.equal(await page.textContent('#bibleProgressPct'), '0%');
    assert.equal((await page.textContent('#bibleProgressDays')).trim(), '0 / 365 dni');
    const desktopRingSize = await page.evaluate(() => {
      const r = document.getElementById('bibleProgressRingBox')?.getBoundingClientRect();
      return { w: Math.round(r?.width || 0), h: Math.round(r?.height || 0) };
    });
    assert.ok(desktopRingSize.w >= 200 && desktopRingSize.h >= 200, `Desktop Bible progress ring must be enlarged >=200px, got ${JSON.stringify(desktopRingSize)}`);
    await page.check('#fieldBibleDone');
    await page.waitForTimeout(650);
    assert.equal((await page.textContent('#bibleProgressDays')).trim(), '1 / 365 dni');
    assert.equal((await page.textContent('#bibleProgressPct')).trim(), '1%');
    await page.screenshot({ path: `${shotDir}/desktop_bible_ring_16x9.png`, fullPage: false });
    await page.uncheck('#fieldBibleDone');
    await page.waitForTimeout(600);

    // Open Right Drawer ("Więcej") -> verify 5-button launcher, open Habits, then open Pages -> Strona 2 (devotion for TODAY 2026-12-07)
    await openDrawerPanel(page, 'habits');
    assert.equal(await page.isVisible('#progressText'), true);
    await openDrawerPanel(page, 'pages');
    await page.click('#drawerAllTilesGrid button:has-text("Z Biblią za pan brat")');
    await page.waitForTimeout(450);
    assert.match(await page.textContent('#focusedTileIndicator'), /Strona 2 \/ 12/);
    await page.waitForFunction(() => /Dzień\s*68/i.test(document.getElementById('devotionStatusText')?.textContent || ''), { timeout: 5000 });
    await page.screenshot({ path: `${shotDir}/desktop_devotion_16x9.png`, fullPage: false });

    // Open single page: Prayer (via Więcej -> Nawigacja po stronach)
    await openDrawerPanel(page, 'pages');
    await page.click('#drawerAllTilesGrid button:has-text("Modlitwa i wdzięczność")');
    await page.waitForTimeout(450);
    assert.match(await page.textContent('#focusedTileIndicator'), /Strona 4 \/ 12/);
    await page.fill('#fieldPrayer', 'Panie, prowadź każdy krok w 2027 roku.');
    await page.click('[data-tile-panel="prayer"] [data-save-day-btn]');
    await page.waitForTimeout(180);

    // Swipe/next page -> Habits & Tasks slide (via drawer Pages -> #btnNextTile), check 3 habits
    await openDrawerPanel(page, 'pages');
    await page.click('#btnNextTile');
    await page.click('#closeRightOrganizerBtn');
    await page.waitForTimeout(450);
    assert.match(await page.textContent('#focusedTileIndicator'), /Strona 5 \/ 12/);
    await page.screenshot({ path: `${shotDir}/desktop_tasks_16x9.png`, fullPage: false });
    await page.click('input[data-habit-index="0"]');
    await page.click('input[data-habit-index="1"]');
    await page.click('input[data-habit-index="2"]');
    await page.click('[data-tile-panel="tasksHabits"] [data-save-day-btn]');
    await page.waitForTimeout(180);
    await openDrawerPanel(page, 'habits');
    assert.match(await page.textContent('#progressText'), /3 z 6/);
    await page.click('#closeRightOrganizerBtn');

    // Verify LUMINA login personalization in Polish vocative ("Dzień dobry, Czarku!" / "Dzień dobry, Ewo!") + logout fallback
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('lumina-auth-state', {
        detail: { user: { uid: 'u_ewa', displayName: 'Ewa Kowalska' }, profile: { displayName: 'Ewa Kowalska' } }
      }));
    });
    await page.waitForTimeout(100);
    assert.equal((await page.textContent('#welcomeHeading')).trim(), 'Dzień dobry, Ewo!');

    await openDrawerPanel(page, 'account');
    await page.click('#drawerEdMezczyzna');
    await page.click('#closeRightOrganizerBtn');
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('lumina-auth-state', {
        detail: { user: { uid: 'u_czarek', displayName: 'Cezary Rogowski' }, profile: { displayName: 'Cezary Rogowski' } }
      }));
    });
    await page.waitForTimeout(100);
    assert.equal((await page.textContent('#welcomeHeading')).trim(), 'Dzień dobry, Czarku!');

    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('lumina-auth-state', { detail: { user: null, profile: null } }));
    });
    await page.waitForTimeout(100);
    assert.match(await page.textContent('#welcomeHeading'), /Uczniu Jezusa/);

    // Switch to Masculine edition hero check
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('edition-mezczyzna')), true);
    const maleHeroCheck = await page.evaluate(() => {
      const startImg = document.getElementById('heroImgStart');
      const objPos = getComputedStyle(startImg).objectPosition;
      const horizPct = parseFloat(objPos.split(/\s+/)[0] || '0');
      const allStartSrcMatch = [...document.querySelectorAll('img[data-hero-kind="start"]')].every((img) =>
        (img.getAttribute('src') || '').includes('hero-mezczyzna-start.webp')
      );
      const tasksSrc = document.querySelector('img[data-hero-kind="tasks"]')?.getAttribute('src') || '';
      const lifeSrc = document.querySelector('img[data-hero-kind="life"]')?.getAttribute('src') || '';
      const uniqueHeroCount = new Set([...document.querySelectorAll('.organizer-page-slide .mock-hero-img')].map((i) => i.getAttribute('src'))).size;
      return { objPos, horizPct, allStartSrcMatch, tasksSrc, lifeSrc, uniqueHeroCount };
    });
    assert.ok(maleHeroCheck.horizPct >= 90, `Masculine hero framing must shift >=90% right so backpack is not clipped, got ${maleHeroCheck.objPos}`);
    assert.equal(maleHeroCheck.allStartSrcMatch, true, 'All start hero images across slides must switch to hero-mezczyzna-start.webp');
    assert.match(maleHeroCheck.tasksSrc, /hero-mezczyzna-nawyki\.webp/);
    assert.match(maleHeroCheck.lifeSrc, /hero-mezczyzna-wieczor\.webp/);
    assert.equal(maleHeroCheck.uniqueHeroCount, 12, 'Mezczyzna edition must use 12 unique hero graphics (zero duplicates)');
    assert.match(await page.getAttribute('#heroImgStart', 'src'), /hero-mezczyzna-start\.webp/);
    await page.click('#bottomDockNav [data-open-tile="rules"]');
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${shotDir}/desktop_mezczyzna_16x9.png`, fullPage: false });

    // Verify Strona 9 interactive page calendar
    await page.click('#bottomDockNav [data-open-tile="yearCal"]');
    await page.waitForTimeout(450);
    assert.equal(await page.locator('#pageCalendarGrid .cal-day').count(), 31);

    // Verify Strona 11 (Radio CC): themed native player open by default & synced with #headerRadioToggleBtn
    await openDrawerPanel(page, 'pages');
    await page.click('#drawerAllTilesGrid button:has-text("Radio Christian Culture 24/7")');
    await page.waitForTimeout(450);
    assert.match(await page.textContent('#focusedTileIndicator'), /Strona 11 \/ 12/);
    const radioMaleState = await page.evaluate(() => {
      const panel = document.querySelector('[data-tile-panel="radio"]');
      const player = document.getElementById('organizerRadioPlayer');
      const pill = getComputedStyle(document.documentElement).getPropertyValue('--radio-pill-active').trim();
      const text = panel ? panel.textContent : '';
      const playerRect = player ? player.getBoundingClientRect() : null;
      const clippedControls = player
        ? [...player.querySelectorAll('button, input')].filter((el) => {
          const r = el.getBoundingClientRect();
          return r.bottom > playerRect.bottom + 1 || r.right > playerRect.right + 1 || r.top < playerRect.top - 1 || r.left < playerRect.left - 1;
        }).map((el) => el.id || el.className)
        : ['missing-player'];
      const waveBars = player ? player.querySelectorAll('.org-radio-wave i').length : 0;
      const playRect = document.getElementById('radioMainPlayBtn')?.getBoundingClientRect();
      const prevRect = document.getElementById('radioPrevStationBtn')?.getBoundingClientRect();
      const nextRect = document.getElementById('radioNextStationBtn')?.getBoundingClientRect();
      const tabRects = [...document.querySelectorAll('#organizerRadioPlayer .org-radio-tab')].map((t) => t.getBoundingClientRect());
      const tabTopDelta = tabRects.length === 3 ? Math.max(...tabRects.map((r) => Math.abs(r.top - tabRects[0].top))) : 999;
      return {
        loadBtnCount: document.querySelectorAll('#btnLoadRadioBar').length,
        toggleBtnCount: document.querySelectorAll('#btnToggleRadioBar').length,
        hasForbiddenCopy: /uruchamiany po kliknięciu|Odtwarzacz uruchomiony poniżej|Zwiń odtwarzacz/i.test(text),
        playerVisible: Boolean(player && playerRect.height >= 90),
        noPlayerOverflow: Boolean(player && player.scrollHeight <= player.clientHeight + 2),
        clippedControls,
        waveBars,
        playBigCentered: Boolean(playRect && prevRect && nextRect && playRect.width >= 74 && playRect.height >= 74 && prevRect.right < playRect.left && playRect.right < nextRect.left),
        tabTopDelta,
        pill
      };
    });
    assert.equal(radioMaleState.loadBtnCount, 0);
    assert.equal(radioMaleState.toggleBtnCount, 0);
    assert.equal(radioMaleState.hasForbiddenCopy, false);
    assert.equal(radioMaleState.playerVisible, true);
    assert.equal(radioMaleState.noPlayerOverflow, true, 'Desktop radio player must not clip vertically');
    assert.deepEqual(radioMaleState.clippedControls, [], 'All desktop radio controls must fit inside #organizerRadioPlayer');
    assert.equal(radioMaleState.waveBars, 17, 'Radio player must render 17 wave equalizer bars');
    assert.equal(radioMaleState.playBigCentered, true, 'Large Play/Stop button (>=74px) must sit between Prev and Next');
    assert.ok(radioMaleState.tabTopDelta <= 2, `3 station tabs must sit in 1 row, delta=${radioMaleState.tabTopDelta}`);
    assert.equal(radioMaleState.pill.toLowerCase(), '#ff7a00');

    // Bi-directional Play/Stop sync + Mute toggle & slider --vol-pct check
    await page.click('#headerRadioToggleBtn');
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(() => document.getElementById('organizerRadioPlayer').classList.contains('is-playing')), true);
    assert.equal(await page.getAttribute('#radioMainPlayBtn', 'aria-pressed'), 'true');
    assert.equal((await page.textContent('#radioLiveStatus')).trim(), 'NA ŻYWO');
    await page.screenshot({ path: `${shotDir}/desktop_radio_mezczyzna.png`, fullPage: false });

    await page.click('#radioMuteBtn');
    await page.waitForTimeout(80);
    const muteOn = await page.evaluate(() => ({
      pressed: document.getElementById('radioMuteBtn').getAttribute('aria-pressed'),
      volPct: document.getElementById('radioVolumeSlider').style.getPropertyValue('--vol-pct').trim(),
      icoMutedVis: !document.querySelector('#radioMuteBtn .vol-ico-muted').hasAttribute('hidden')
    }));
    assert.equal(muteOn.pressed, 'true');
    assert.equal(muteOn.volPct, '0%');
    assert.equal(muteOn.icoMutedVis, true);
    await page.click('#radioMuteBtn');
    await page.waitForTimeout(80);
    assert.equal(await page.getAttribute('#radioMuteBtn', 'aria-pressed'), 'false');

    await page.click('#radioMainPlayBtn');
    await page.waitForTimeout(100);
    assert.equal(await page.getAttribute('#headerRadioToggleBtn', 'aria-pressed'), 'false');
    assert.equal(await page.evaluate(() => document.getElementById('organizerRadioPlayer').classList.contains('is-playing')), false);

    await page.click('[data-radio-station="2"]');
    await page.waitForTimeout(80);
    assert.equal((await page.textContent('#radioActiveTitle')).trim(), 'Biblia Audio');

    // Open Left standard + drawer trigger (Kobieca = różowy) -> verify pink theme & capture radio Kobieca screenshot
    await openDrawerPanel(page, 'account');
    await page.click('#drawerEdKobieta');
    await page.click('#closeRightOrganizerBtn');
    await page.waitForTimeout(120);
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--radio-pill-active').trim().toLowerCase()), '#db2777');
    await page.screenshot({ path: `${shotDir}/desktop_radio_kobieta.png`, fullPage: false });
    await page.waitForSelector('#cc-mobile-edge-dialog', { state: 'attached', timeout: 4000 });
    await page.click('#leftEdgeTriggerBtn');
    await page.waitForTimeout(180);
    const leftEdgePink = await page.evaluate(() => {
      const dlg = document.getElementById('cc-mobile-edge-dialog');
      const rightDrawer = document.getElementById('rightOrganizerDrawer');
      return {
        open: dlg?.open === true,
        edgeBgCss: getComputedStyle(dlg).getPropertyValue('--edge-bg').trim(),
        rightBg: getComputedStyle(rightDrawer).backgroundImage + ' ' + getComputedStyle(rightDrawer).backgroundColor
      };
    });
    assert.equal(leftEdgePink.open, true);
    assert.equal(leftEdgePink.edgeBgCss.toLowerCase(), '#be185d');
    await page.screenshot({ path: `${shotDir}/desktop_kobieta_left_edge.png`, fullPage: false });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);

    // Switch back to Męska -> Open Left standard + drawer trigger (pomarańczowy) & capture screenshot
    await openDrawerPanel(page, 'account');
    await page.click('#drawerEdMezczyzna');
    await page.click('#closeRightOrganizerBtn');
    await page.waitForTimeout(120);
    await page.click('#leftEdgeTriggerBtn');
    await page.waitForTimeout(180);
    const leftEdgeOrange = await page.evaluate(() => {
      const dlg = document.getElementById('cc-mobile-edge-dialog');
      return {
        open: dlg?.open === true,
        edgeBgCss: getComputedStyle(dlg).getPropertyValue('--edge-bg').trim()
      };
    });
    assert.equal(leftEdgeOrange.open, true);
    assert.equal(leftEdgeOrange.edgeBgCss.toLowerCase(), '#ea580c');
    await page.screenshot({ path: `${shotDir}/desktop_mezczyzna_left_edge.png`, fullPage: false });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);

    // Open Right Organizer Drawer -> capture 5-button launcher menu -> open Pages (12 outline SVG shortcuts) -> Print & QR page
    await page.click('#openRightOrganizerBtn');
    await page.waitForTimeout(180);
    assert.equal(await page.isVisible('#rightOrganizerDrawer'), true);
    assert.equal(await page.isVisible('#drawerMenuView'), true);
    await page.screenshot({ path: `${shotDir}/desktop_mezczyzna_drawer.png`, fullPage: false });
    await openDrawerPanel(page, 'pages');
    assert.equal(await page.locator('#drawerAllTilesGrid button').count(), 12);
    assert.equal(await page.locator('#drawerAllTilesGrid button svg').count(), 12);

    // Jump to Print & QR page from Right Drawer -> closes drawer & renders 10 QRs cleanly
    await page.click('#drawerAllTilesGrid button:has-text("Edycja A5")');
    await page.waitForTimeout(500);
    assert.equal(await page.isVisible('#rightOrganizerDrawer'), false);
    assert.match(await page.textContent('#focusedTileIndicator'), /Strona 10 \/ 12/);
    assert.equal(await page.locator('#qrGrid svg').count(), 10);

    // Reload preserves saved prayer & habits
    await page.reload({ waitUntil: 'domcontentloaded' });
    await openDrawerPanel(page, 'pages');
    await page.click('#drawerAllTilesGrid button:has-text("Modlitwa i wdzięczność")');
    await page.waitForTimeout(450);
    assert.equal(await page.inputValue('#fieldPrayer'), 'Panie, prowadź każdy krok w 2027 roku.');
    await openDrawerPanel(page, 'habits');
    assert.match(await page.textContent('#progressText'), /3 z 6/);
    await page.click('#closeRightOrganizerBtn');

    // Real LUMINA session + localStorage survives full page reload with Polish vocative ("Dzień dobry, Czarku!")
    const luminaMockBody = `
      const mockUser = { uid: 'u_czarek_real', displayName: 'Cezary Rogowski', email: 'czarek@example.com', isAnonymous: false, getIdToken: async () => '' };
      const mockProfile = { uid: 'u_czarek_real', name: 'Cezary Rogowski', displayName: 'Cezary Rogowski', email: 'czarek@example.com' };
      export const auth = { currentUser: mockUser };
      export function getCurrentUser() { return mockUser; }
      export function getCurrentProfile() { return mockProfile; }
      export function getFirebaseAuthUser() { return mockUser; }
      export async function waitForAuthReady() { return mockUser; }
      export async function ensureDbReady() { return { auth }; }
      export function onAuthChange(cb) { cb(mockUser, mockProfile); return () => {}; }
      export async function loginWithGoogle() { return { user: mockUser, profile: mockProfile }; }
      export async function syncUserAuthProfile() { return mockProfile; }
      if (typeof window !== 'undefined') {
        window.LuminaDB = { auth, getCurrentUser, getCurrentProfile, getFirebaseAuthUser, waitForAuthReady, ensureDbReady, onAuthChange };
      }
    `;
    const luminaMockHandler = (route) => route.fulfill({
      status: 200,
      contentType: 'application/javascript; charset=utf-8',
      body: luminaMockBody
    });
    await page.route('**/lumina-db.js*', luminaMockHandler);
    await page.evaluate(() => {
      localStorage.setItem('lumina_user_session', 'active');
      localStorage.setItem('lumina_current_user', JSON.stringify({ uid: 'u_czarek_real', displayName: 'Cezary Rogowski', email: 'czarek@example.com' }));
    });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(200);
    assert.equal((await page.textContent('#welcomeHeading')).trim(), 'Dzień dobry, Czarku!');
    await page.unroute('**/lumina-db.js*', luminaMockHandler);
    await page.evaluate(() => {
      localStorage.removeItem('lumina_user_session');
      localStorage.removeItem('lumina_current_user');
    });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await openDrawerPanel(page, 'pages');
    await page.click('#drawerAllTilesGrid button:has-text("Modlitwa i wdzięczność")');
    await page.waitForTimeout(450);

    // Check Feb 2027 gate via Right Drawer -> Calendar (Dec 2026 -> Jan 2027 -> Feb 2027) + selecting day 1 -> tile-lock-box visible inside prayer slide
    await openDrawerPanel(page, 'calendar');
    await page.click('#nextMonthBtn');
    await page.click('#nextMonthBtn');
    await page.click('#calendarGrid button.cal-day:first-of-type');
    await page.waitForTimeout(200);
    assert.equal(await page.isVisible('#rightOrganizerDrawer'), false);
    assert.equal(await page.isVisible('[data-tile-panel="prayer"] .tile-lock-box'), true);
    await page.click('[data-tile-panel="prayer"] [data-action="back-to-january"]');
    await page.waitForTimeout(180);
    assert.equal(await page.isVisible('[data-tile-panel="prayer"] .tile-protected-body'), true);

    assert.deepEqual(pageErrors, []);
    assert.deepEqual(badResponses, []);
    assert.deepEqual(consoleErrors, []);
    await context.close();
    results.push({ check: 'desktop_tiles_drawers_editions', status: 'PASS' });

    // 2. Multi-viewport responsive check (320, 360, 390, 412, 768, 1440)
    const viewports = [
      { w: 320, h: 568 },
      { w: 360, h: 800 },
      { w: 390, h: 844 },
      { w: 412, h: 915 },
      { w: 768, h: 1024 },
      { w: 1440, h: 900 }
    ];
    for (const vp of viewports) {
      const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
      const p = await ctx.newPage();
      await p.addInitScript(() => {
        localStorage.setItem('cc-organizer-2027:prefs', JSON.stringify({ edition: 'kobieta', theme: 'light', motion: 'auto', onboardingDone: true }));
      });
      await p.route('https://**/*', (route) => {
        const u = route.request().url();
        if (u.includes('fonts.googleapis.com') || u.includes('fonts.gstatic.com') || u.includes('googletagmanager.com')) {
          return route.abort();
        }
        return route.continue();
      });
      await p.goto(`${baseUrl}/organizer`, { waitUntil: 'domcontentloaded' });
      await p.waitForTimeout(250);
      const metrics = await p.evaluate(() => {
        const doc = document.documentElement;
        const btns = [...document.querySelectorAll('button, .btn-link, .cal-day')].filter((el) => {
          const st = getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          return st.display !== 'none' && st.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
        });
        const smallBtns = btns
          .map((el) => ({ id: el.id || el.className, h: Math.round(el.getBoundingClientRect().height) }))
          .filter((b) => b.h < 42);
        const track = document.getElementById('organizerBookTrack');
        const shell = document.getElementById('bookShell');
        const firstSlide = track.querySelector('.organizer-page-slide');
        const slideWidthDelta = Math.abs(firstSlide.getBoundingClientRect().width - track.getBoundingClientRect().width);
        const bookShellWidthDelta = Math.abs(shell.getBoundingClientRect().width - window.innerWidth);
        const rightBtn = document.getElementById('openRightOrganizerBtn');
        const rightVisible = getComputedStyle(rightBtn).display !== 'none' && rightBtn.getBoundingClientRect().width >= 42;
        const radioBtn = document.getElementById('headerRadioToggleBtn');
        const radioVisible = getComputedStyle(radioBtn).display !== 'none' && radioBtn.getBoundingClientRect().width >= 42;
        return {
          scrollWidth: doc.scrollWidth,
          innerWidth: window.innerWidth,
          overflowX: doc.scrollWidth > window.innerWidth,
          smallBtns,
          slideWidthDelta,
          bookShellWidthDelta,
          rightVisible,
          radioVisible
        };
      });
      assert.equal(metrics.overflowX, false, `Horizontal overflow at ${vp.w}x${vp.h}: scroll=${metrics.scrollWidth} > inner=${metrics.innerWidth}`);
      assert.equal(metrics.smallBtns.length, 0, `Touch target <42px at ${vp.w}px: ${JSON.stringify(metrics.smallBtns)}`);
      assert.ok(metrics.slideWidthDelta <= 2, `One tile per page at ${vp.w}px failed: delta=${metrics.slideWidthDelta}`);
      assert.ok(metrics.bookShellWidthDelta <= 2, `Full-screen book shell at ${vp.w}px failed: delta=${metrics.bookShellWidthDelta}`);
      assert.equal(metrics.rightVisible, true, `Mobile/desktop 3-bar right drawer trigger must be visible at ${vp.w}px`);
      assert.equal(metrics.radioVisible, true, `Header Radio Play/Stop button must be visible at ${vp.w}px`);

      if (vp.w === 360) {
        const mobHeroMetrics = await p.evaluate(() => {
          const heroZones = [...document.querySelectorAll('.organizer-page-slide .mock-hero-zone')];
          const heroImgsCount = document.querySelectorAll('.organizer-page-slide .mock-hero-img').length;
          const folioInHeroCount = document.querySelectorAll('.mock-hero-zone .mock-folio-chip').length;
          const rects = heroZones.map((el) => el.getBoundingClientRect());
          const base = rects[0] || { width: 0, height: 0 };
          const maxWDelta = rects.length ? Math.max(...rects.map((r) => Math.abs(r.width - base.width))) : 999;
          const maxHDelta = rects.length ? Math.max(...rects.map((r) => Math.abs(r.height - base.height))) : 999;
          const z = document.querySelector('[data-tile-panel="rules"] .mock-hero-zone').getBoundingClientRect();
          const t = document.querySelector('[data-tile-panel="rules"] .mock-hero-title').getBoundingClientRect();
          const s = document.querySelector('[data-tile-panel="rules"] .mock-hero-sub').getBoundingClientRect();
          return {
            heroZonesCount: heroZones.length,
            heroImgsCount,
            folioInHeroCount,
            maxWDelta,
            maxHDelta,
            scrollHeight: document.documentElement.scrollHeight,
            titleRatio: (t.top - z.top) / z.height,
            subRatio: (s.top - z.top) / z.height
          };
        });
        assert.equal(mobHeroMetrics.heroZonesCount, 12, 'All 12 mobile pages must have .mock-hero-zone');
        assert.equal(mobHeroMetrics.heroImgsCount, 12, 'All 12 mobile pages must have .mock-hero-img');
        assert.equal(mobHeroMetrics.folioInHeroCount, 0, 'No .mock-folio-chip allowed inside any hero zone on mobile');
        assert.ok(mobHeroMetrics.maxWDelta <= 1, `All 12 mobile hero zones must have identical width, delta=${mobHeroMetrics.maxWDelta}`);
        assert.ok(mobHeroMetrics.maxHDelta <= 1, `All 12 mobile hero zones must have identical height, delta=${mobHeroMetrics.maxHDelta}`);
        assert.ok(mobHeroMetrics.scrollHeight <= 1300, `Mobile Strona 1 should have no large blank gap, scrollHeight=${mobHeroMetrics.scrollHeight}`);
        assert.ok(mobHeroMetrics.titleRatio < 0.2, `Mobile title must sit at top, ratio=${mobHeroMetrics.titleRatio}`);
        assert.ok(mobHeroMetrics.subRatio > 0.58, `Mobile subtitle must sit below face at bottom, ratio=${mobHeroMetrics.subRatio}`);
        assert.equal(await p.isVisible('#desktopPageArrows'), false, 'Desktop < | > page arrows must stay hidden on mobile');
        const assertMobileRightAligned = async (btnSel, containerSel, label) => {
          const m = await p.evaluate(({ bs, cs }) => {
            const b = document.querySelector(bs);
            const c = b ? b.closest(cs) : null;
            if (!b || !c) return { ok: false, reason: 'missing element' };
            const br = b.getBoundingClientRect();
            const cr = c.getBoundingClientRect();
            const rightGap = Math.round((cr.right - br.right) * 10) / 10;
            const leftGap = Math.round((br.left - cr.left) * 10) / 10;
            const nearFull = br.width >= cr.width - 36;
            return {
              ok: rightGap <= 24 && (nearFull || leftGap >= rightGap),
              rightGap,
              leftGap,
              btnW: Math.round(br.width),
              contW: Math.round(cr.width)
            };
          }, { bs: btnSel, cs: containerSel });
          assert.equal(m.ok, true, `${label} must be right-aligned on mobile: ${JSON.stringify(m)}`);
        };

        await p.screenshot({ path: `${shotDir}/mobile_360_kobieta_9x16.png`, fullPage: false });
        // Z Biblią za pan brat (Strona 2) on 9:16 phone + right-aligned action buttons
        await openDrawerPanel(p, 'pages');
        await p.click('#drawerAllTilesGrid button:has-text("Z Biblią za pan brat")');
        await p.waitForTimeout(450);
        assert.match(await p.textContent('#focusedTileIndicator'), /Strona 2 \/ 12/);
        await assertMobileRightAligned('#devotionLinksWrap a.btn-link', '#devotionLinksWrap', 'Strona 2 Otwórz lekcję');
        await assertMobileRightAligned('[data-tile-panel="devotion"] [data-save-day-btn]', '.status-bar', 'Strona 2 Zapisz');
        await p.screenshot({ path: `${shotDir}/mobile_360_devotion_9x16.png`, fullPage: false });

        // Modlitwa (Strona 4), Priorytety (Strona 5), Miesiąc (Strona 7), Cele (Strona 8), Ekosystem (Strona 12) right-aligned action buttons
        await openDrawerPanel(p, 'pages');
        await p.click('#drawerAllTilesGrid button:has-text("Modlitwa i wdzięczność")');
        await p.waitForTimeout(400);
        await assertMobileRightAligned('[data-tile-panel="prayer"] [data-save-day-btn]', '.status-bar', 'Strona 4 Zapisz modlitwę');
        await p.screenshot({ path: `${shotDir}/mobile_360_prayer_9x16.png`, fullPage: false });

        await openDrawerPanel(p, 'pages');
        await p.click('#drawerAllTilesGrid button:has-text("Priorytety i 6 nawyków")');
        await p.waitForTimeout(400);
        await assertMobileRightAligned('[data-tile-panel="tasksHabits"] [data-save-day-btn]', '.status-bar', 'Strona 5 Zapisz priorytety i nawyki');

        await openDrawerPanel(p, 'pages');
        await p.click('#drawerAllTilesGrid button:has-text("Plan i refleksja miesiąca")');
        await p.waitForTimeout(400);
        await assertMobileRightAligned('#btnSaveMonthNow', '.status-bar', 'Strona 7 Zapisz miesiąc');

        await openDrawerPanel(p, 'pages');
        await p.click('#drawerAllTilesGrid button:has-text("Cele roczne 2026/2027")');
        await p.waitForTimeout(400);
        await assertMobileRightAligned('#btnSaveGoalsNow', '.status-bar', 'Strona 8 Zapisz cele roczne');

        await openDrawerPanel(p, 'pages');
        await p.click('#drawerAllTilesGrid button:has-text("Ekosystem, prywatność i wsparcie")');
        await p.waitForTimeout(400);
        await assertMobileRightAligned('#btnExportData', '.quick', 'Strona 12 Eksportuj moje dane');

        // Biblia ring page on 9:16 phone
        await p.click('#bottomDockNav [data-open-tile="biblePlan"]');
        await p.waitForTimeout(450);
        assert.match(await p.textContent('#focusedTileIndicator'), /Strona 3 \/ 12/);
        const mobRingSize = await p.evaluate(() => {
          const r = document.getElementById('bibleProgressRingBox')?.getBoundingClientRect();
          return { w: Math.round(r?.width || 0), h: Math.round(r?.height || 0) };
        });
        assert.ok(mobRingSize.w >= 126 && mobRingSize.h >= 126, `Mobile Bible progress ring must be enlarged >=126px, got ${JSON.stringify(mobRingSize)}`);
        await p.screenshot({ path: `${shotDir}/mobile_360_bible_ring_9x16.png`, fullPage: false });
        // Switch back to Start & verify fullscreen Right Drawer + fullscreen Left Drawer + Męska edition in 9:16 mobile
        await p.click('#bottomDockNav [data-open-tile="rules"]');
        await p.waitForTimeout(350);
        await p.click('#openRightOrganizerBtn');
        await p.waitForTimeout(180);
        assert.equal(await p.isVisible('#rightOrganizerDrawer'), true);
        const rightFullscreen = await p.evaluate(() => {
          const r = document.getElementById('rightOrganizerDrawer').getBoundingClientRect();
          return { w: Math.round(r.width), h: Math.round(r.height) };
        });
        assert.ok(rightFullscreen.w >= 358 && rightFullscreen.h >= 798, `Mobile right drawer must be fullscreen, got ${JSON.stringify(rightFullscreen)}`);
        await p.screenshot({ path: `${shotDir}/mobile_360_drawer_fullscreen.png`, fullPage: false });
        await p.click('#drawerMenuView [data-drawer-open="calendar"]');
        await p.waitForTimeout(160);
        await p.screenshot({ path: `${shotDir}/mobile_360_drawer_calendar.png`, fullPage: false });
        await p.click('#drawerBackToMenuBtn');
        await p.waitForTimeout(120);
        await p.click('#drawerMenuView [data-drawer-open="account"]');
        await p.waitForTimeout(120);
        await p.click('#drawerEdMezczyzna');
        await p.click('#closeRightOrganizerBtn');
        await p.waitForTimeout(200);
        await p.waitForSelector('#cc-mobile-edge-dialog', { state: 'attached', timeout: 4000 });
        await p.click('#leftEdgeTriggerBtn');
        await p.waitForTimeout(180);
        const leftFullscreen = await p.evaluate(() => {
          const r = document.getElementById('cc-mobile-edge-dialog').getBoundingClientRect();
          return { w: Math.round(r.width), h: Math.round(r.height) };
        });
        assert.ok(leftFullscreen.w >= 358 && leftFullscreen.h >= 798, `Mobile left edge drawer must be fullscreen, got ${JSON.stringify(leftFullscreen)}`);
        await p.keyboard.press('Escape');
        await p.waitForTimeout(150);
        await p.screenshot({ path: `${shotDir}/mobile_360_mezczyzna_9x16.png`, fullPage: false });
        await openDrawerPanel(p, 'pages');
        await p.click('#drawerAllTilesGrid button:has-text("Radio Christian Culture 24/7")');
        await p.waitForTimeout(450);
        await p.evaluate(() => {
          HTMLMediaElement.prototype.play = () => Promise.resolve();
          HTMLMediaElement.prototype.pause = () => {};
        });
        await p.click('#organizerRadioPlayer [data-radio-station="1"]');
        await p.click('#radioMainPlayBtn');
        await p.waitForTimeout(140);
        const mobRadioCheck = await p.evaluate(() => {
          const player = document.getElementById('organizerRadioPlayer');
          const pr = player.getBoundingClientRect();
          const clipped = [...player.querySelectorAll('button, input')].filter((el) => {
            const r = el.getBoundingClientRect();
            return r.bottom > pr.bottom + 1 || r.right > pr.right + 1 || r.top < pr.top - 1 || r.left < pr.left - 1;
          }).map((el) => el.id || el.className);
          const waveBars = player.querySelectorAll('.org-radio-wave i').length;
          const playRect = document.getElementById('radioMainPlayBtn').getBoundingClientRect();
          const prevRect = document.getElementById('radioPrevStationBtn').getBoundingClientRect();
          const nextRect = document.getElementById('radioNextStationBtn').getBoundingClientRect();
          const tabRects = [...player.querySelectorAll('.org-radio-tab')].map((t) => t.getBoundingClientRect());
          const tabTopDelta = tabRects.length === 3 ? Math.max(...tabRects.map((r) => Math.abs(r.top - tabRects[0].top))) : 999;
          return {
            noOverflow: player.scrollHeight <= player.clientHeight + 2,
            clipped,
            waveBars,
            playBigCentered: playRect.width >= 74 && playRect.height >= 74 && prevRect.right < playRect.left && playRect.right < nextRect.left,
            tabTopDelta
          };
        });
        assert.equal(mobRadioCheck.noOverflow, true, 'Mobile radio player must not clip vertically');
        assert.deepEqual(mobRadioCheck.clipped, [], 'All mobile radio controls must fit inside #organizerRadioPlayer');
        assert.equal(mobRadioCheck.waveBars, 17);
        assert.equal(mobRadioCheck.playBigCentered, true);
        assert.ok(mobRadioCheck.tabTopDelta <= 2, `Mobile tabs must stay in 1 row, delta=${mobRadioCheck.tabTopDelta}`);
        await p.screenshot({ path: `${shotDir}/mobile_360_radio_mezczyzna.png`, fullPage: false });
        await p.click('#radioMuteBtn');
        await p.waitForTimeout(80);
        assert.equal(await p.getAttribute('#radioMuteBtn', 'aria-pressed'), 'true');
        await p.click('#radioMuteBtn');
        await p.waitForTimeout(80);
        assert.equal(await p.getAttribute('#radioMuteBtn', 'aria-pressed'), 'false');
        await openDrawerPanel(p, 'account');
        await p.click('#drawerEdKobieta');
        await p.click('#closeRightOrganizerBtn');
        await p.waitForTimeout(160);
        await p.screenshot({ path: `${shotDir}/mobile_360_radio_kobieta.png`, fullPage: false });
        await openDrawerPanel(p, 'account');
        await p.click('#drawerEdMezczyzna');
        await p.click('#drawerThemeBtn');
        await p.click('#closeRightOrganizerBtn');
        await p.waitForTimeout(200);
        await p.screenshot({ path: `${shotDir}/mobile_360_radio_dark.png`, fullPage: false });
      }
      if (vp.w === 768) {
        await p.click('#openRightOrganizerBtn');
        await p.waitForTimeout(150);
        await p.screenshot({ path: `${shotDir}/tablet_768_drawer.png`, fullPage: false });
      }
      await ctx.close();
      results.push({ viewport: `${vp.w}x${vp.h}`, status: 'PASS', scrollWidth: metrics.scrollWidth });
    }

    // 2b. Local notes import banner persistence across reloads
    {
      const impCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await impCtx.addInitScript(() => {
        window.__CC_ORGANIZER_TEST_TOKEN = 'test-token';
      });
      const impPage = await impCtx.newPage();
      await impPage.route('https://**/*', (route) => {
        const u = route.request().url();
        if (u.includes('fonts.googleapis.com') || u.includes('fonts.gstatic.com') || u.includes('googletagmanager.com')) {
          return route.abort();
        }
        return route.continue();
      });
      await impPage.route('**/api/organizer/**', (route) => {
        const urlObj = new URL(route.request().url());
        const json = (obj, status = 200) => route.fulfill({
          status,
          contentType: 'application/json; charset=utf-8',
          body: JSON.stringify(obj)
        });
        if (urlObj.pathname === '/api/organizer/bootstrap') {
          return json({
            authenticated: true,
            user: { uid: 'u_test_local', name: 'Cezary Rogowski', email: 'test@polskieradio.cc' },
            access: { hasYearAccess: false, tier: 'free', revoked: false, expired: false },
            csrfToken: 'csrf_test',
            preferences: { edition: 'mezczyzna', onboardingDone: true }
          });
        }
        if (urlObj.pathname === '/api/organizer/import-local') {
          return json({ ok: true, importedCount: 1 });
        }
        if (urlObj.pathname === '/api/organizer/month') {
          return json({ ok: true, entries: [], month: null, editable: true });
        }
        if (urlObj.pathname === '/api/organizer/goals') {
          return json({ ok: true, goals: {} });
        }
        if (urlObj.pathname === '/api/organizer/devotion') {
          return json({ ok: true, published: false });
        }
        return json({ ok: true });
      });

      // (a) Empty local entry must NOT trigger #localImportBanner
      await impPage.goto(`${baseUrl}/organizer`, { waitUntil: 'domcontentloaded' });
      await impPage.evaluate(() => {
        localStorage.setItem('cc-organizer-2027:day:2027-01-05', JSON.stringify({ reflection: '   ', bibleDone: false }));
      });
      await impPage.reload({ waitUntil: 'domcontentloaded' });
      await impPage.waitForTimeout(350);
      assert.equal(await impPage.isVisible('#localImportBanner'), false, 'Empty local entry must not show #localImportBanner');

      // (b) Meaningful entry triggers banner -> "Pomiń" hides it permanently across reload
      await impPage.evaluate(() => {
        localStorage.setItem('cc-organizer-2027:day:2027-01-05', JSON.stringify({ reflection: 'Notatka ze stycznia', bibleDone: true }));
      });
      await impPage.reload({ waitUntil: 'domcontentloaded' });
      await impPage.waitForSelector('#localImportBanner:not([hidden])', { timeout: 5000 });
      await impPage.click('#btnDismissImportLocal');
      await impPage.waitForTimeout(150);
      assert.equal(await impPage.isVisible('#localImportBanner'), false);
      await impPage.reload({ waitUntil: 'domcontentloaded' });
      await impPage.waitForTimeout(350);
      assert.equal(await impPage.isVisible('#localImportBanner'), false, 'Dismissed import banner must stay hidden after reload');

      // (c) "Przenieś na konto" imports, deletes local key & stays hidden after reload
      await impPage.evaluate(() => {
        localStorage.removeItem('cc-organizer-2027:import-dismissed');
      });
      await impPage.reload({ waitUntil: 'domcontentloaded' });
      await impPage.waitForSelector('#localImportBanner:not([hidden])', { timeout: 5000 });
      await impPage.click('#btnConfirmImportLocal');
      await impPage.waitForTimeout(300);
      assert.equal(await impPage.isVisible('#localImportBanner'), false);
      assert.equal(await impPage.evaluate(() => localStorage.getItem('cc-organizer-2027:day:2027-01-05')), null, 'Imported local note key must be cleared from localStorage');
      await impPage.reload({ waitUntil: 'domcontentloaded' });
      await impPage.waitForTimeout(350);
      assert.equal(await impPage.isVisible('#localImportBanner'), false, 'Imported local note banner must not reappear after reload');

      await impCtx.close();
      results.push({ check: 'local_import_banner_persistence', status: 'PASS' });
    }

    // 2c. CC-ONE Organizer Support Promo Module (wspieramTO): non-interruption, 24h cap, modal/sheet, dual editions & themes, Lumina sync, 6 analytics events
    {
      // (a) Immediate check + quiet guards (prayer / biblePlan / radio) + desktop modal + ESC dismiss + reload 24h cap
      const promoCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await promoCtx.addInitScript(() => {
        window.__CC_ORGANIZER_TEST_PROMO_DELAY_MS = 850;
        HTMLMediaElement.prototype.play = () => Promise.resolve();
        HTMLMediaElement.prototype.pause = () => {};
        localStorage.setItem('cc-organizer-2027:prefs', JSON.stringify({
          edition: 'kobieta',
          theme: 'light',
          motion: 'auto',
          onboardingDone: true
        }));
      });
      const promoPage = await promoCtx.newPage();
      await promoPage.route('https://**/*', (route) => {
        const u = route.request().url();
        if (u.includes('fonts.googleapis.com') || u.includes('fonts.gstatic.com') || u.includes('googletagmanager.com')) {
          return route.abort();
        }
        return route.continue();
      });
      await promoPage.goto(`${baseUrl}/organizer`, { waitUntil: 'domcontentloaded' });
      // Must NOT show immediately on entry (0s)
      assert.equal(await promoPage.isVisible('#organizerPromoBannerSlot'), false, 'Promo banner must never show immediately on entry');

      // Must NOT interrupt prayer, Bible reading, or active radio playback
      await openDrawerPanel(promoPage, 'pages');
      await promoPage.click('#drawerAllTilesGrid button:has-text("Modlitwa i wdzięczność")');
      await promoPage.waitForTimeout(950);
      assert.equal(await promoPage.isVisible('#organizerPromoBannerSlot'), false, 'Promo must not interrupt prayer');

      await promoPage.click('#bottomDockNav [data-open-tile="biblePlan"]');
      await promoPage.waitForTimeout(950);
      assert.equal(await promoPage.isVisible('#organizerPromoBannerSlot'), false, 'Promo must not interrupt Bible reading');

      await promoPage.click('#headerRadioToggleBtn');
      await promoPage.click('#bottomDockNav [data-open-tile="rules"]');
      await promoPage.waitForTimeout(950);
      assert.equal(await promoPage.isVisible('#organizerPromoBannerSlot'), false, 'Promo must not interrupt live radio playback');

      // Stop radio on calm Start tile -> appears after delay
      await promoPage.click('#headerRadioToggleBtn');
      await promoPage.waitForSelector('#organizerPromoBannerSlot:not([hidden])', { timeout: 4000 });
      const desktopPromoCheck = await promoPage.evaluate(() => {
        const slot = document.getElementById('organizerPromoBannerSlot');
        const dlg = slot.querySelector('.support-promo-dialog');
        const cta = document.getElementById('supportPromoCtaBtn');
        const txt = slot.textContent || '';
        return {
          role: dlg.getAttribute('role'),
          ariaModal: dlg.getAttribute('aria-modal'),
          hasCopy: txt.includes('RAZEM TWORZYMY DOBRE DZIEŁO') && txt.includes('Wzrastaj z Bogiem przez cały rok!') && txt.includes('Pomóż nam pomagać innym.'),
          ctaOrange: getComputedStyle(cta).backgroundImage.includes('249, 115, 22') || getComputedStyle(cta).backgroundColor.includes('249, 115, 22'),
          noCrossSymbol: !/[✝†✟✠✚➕]/u.test(slot.innerHTML),
          dialogWidth: Math.round(dlg.getBoundingClientRect().width)
        };
      });
      assert.equal(desktopPromoCheck.role, 'dialog');
      assert.equal(desktopPromoCheck.ariaModal, 'true');
      assert.equal(desktopPromoCheck.hasCopy, true);
      assert.equal(desktopPromoCheck.ctaOrange, true);
      assert.equal(desktopPromoCheck.noCrossSymbol, true);
      assert.ok(desktopPromoCheck.dialogWidth <= 580, 'Desktop promo should render as centered modal');

      // Keyboard focus trap (Tab wraps within modal) & Escape dismiss + 24h persistence across reload
      await promoPage.waitForTimeout(380);
      await promoPage.keyboard.press('Tab');
      const focusInsideAfterTab = await promoPage.evaluate(() => document.querySelector('#organizerPromoBannerSlot .support-promo-dialog').contains(document.activeElement));
      assert.equal(focusInsideAfterTab, true, 'Tab focus must remain inside promo dialog');
      const desktopTopVisible = await promoPage.evaluate(() => {
        const dlg = document.querySelector('#organizerPromoBannerSlot .support-promo-dialog');
        const closeBtn = document.getElementById('supportPromoCloseBtn');
        return dlg.scrollTop === 0 && closeBtn.getBoundingClientRect().top >= 0;
      });
      assert.equal(desktopTopVisible, true, 'Desktop promo close button must stay visible without downward scroll');
      await promoPage.screenshot({ path: `${shotDir}/desktop_promo_kobieta_light.png`, fullPage: false });
      await promoPage.keyboard.press('Escape');
      await promoPage.waitForTimeout(150);
      assert.equal(await promoPage.isVisible('#organizerPromoBannerSlot'), false, 'Escape must close promo immediately');
      const desktopEvNames = await promoPage.evaluate(() =>
        (window.dataLayer || []).filter((item) => item && item[0] === 'event').map((item) => item[1])
      );
      assert.ok(desktopEvNames.includes('organizer_support_banner_view'), `Expected view event in ${JSON.stringify(desktopEvNames)}`);
      assert.ok(desktopEvNames.includes('organizer_support_banner_dismiss'), `Expected dismiss event in ${JSON.stringify(desktopEvNames)}`);

      // Reload must NOT re-show banner within 24h
      await promoPage.reload({ waitUntil: 'domcontentloaded' });
      await promoPage.waitForTimeout(550);
      assert.equal(await promoPage.isVisible('#organizerPromoBannerSlot'), false, 'Reload within 24h must keep promo hidden');

      // (b) Mobile bottom sheet (390x844), CTA click -> 3 choices, links + analytics + dark masculine theme
      await promoCtx.close();
      const mobPromoCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
      await mobPromoCtx.addInitScript(() => {
        window.__CC_ORGANIZER_TEST_PROMO_DELAY_MS = 220;
        localStorage.setItem('cc-organizer-2027:prefs', JSON.stringify({
          edition: 'kobieta',
          theme: 'light',
          motion: 'auto',
          onboardingDone: true
        }));
      });
      const mobPromoPage = await mobPromoCtx.newPage();
      await mobPromoPage.route('https://**/*', (route) => {
        const u = route.request().url();
        if (u.includes('fonts.googleapis.com') || u.includes('fonts.gstatic.com') || u.includes('googletagmanager.com')) {
          return route.abort();
        }
        return route.continue();
      });
      await mobPromoPage.goto(`${baseUrl}/organizer`, { waitUntil: 'domcontentloaded' });
      await mobPromoPage.waitForSelector('#organizerPromoBannerSlot:not([hidden])', { timeout: 4000 });
      await mobPromoPage.waitForTimeout(380);
      const sheetRect = await mobPromoPage.evaluate(() => {
        const dlg = document.querySelector('#organizerPromoBannerSlot .support-promo-dialog');
        const hero = document.querySelector('#organizerPromoBannerSlot .support-promo-hero');
        const closeBtn = document.getElementById('supportPromoCloseBtn');
        const r = dlg.getBoundingClientRect();
        const hr = hero.getBoundingClientRect();
        const cr = closeBtn.getBoundingClientRect();
        return {
          bottom: Math.round(r.bottom),
          vh: window.innerHeight,
          width: Math.round(r.width),
          heroTop: Math.round(hr.top),
          closeTop: Math.round(cr.top),
          scrollTop: Math.round(dlg.scrollTop)
        };
      });
      assert.ok(sheetRect.bottom >= sheetRect.vh - 4 && sheetRect.width >= 386, `Mobile promo must be bottom sheet, got ${JSON.stringify(sheetRect)}`);
      assert.ok(sheetRect.heroTop >= 0 && sheetRect.closeTop >= 0 && sheetRect.scrollTop === 0, `Mobile promo header/close must remain visible at top, got ${JSON.stringify(sheetRect)}`);
      await mobPromoPage.screenshot({ path: `${shotDir}/mobile_360_promo_invite_light.png`, fullPage: false });

      // Click wspieramTO CTA -> choices view -> switch theme/edition to Mezczyzna Dark for screenshot & check all links + events
      await mobPromoPage.click('#supportPromoCtaBtn');
      await mobPromoPage.waitForSelector('#supportPromoStepChoices:not([hidden])', { timeout: 2000 });
      await mobPromoPage.evaluate(() => {
        document.documentElement.classList.remove('edition-kobieta');
        document.documentElement.classList.add('edition-mezczyzna', 'dark');
        const img = document.getElementById('supportPromoHeroImg');
        if (img) img.setAttribute('src', '/organizer/assets/hero-mezczyzna-start.webp');
      });
      await mobPromoPage.waitForTimeout(380);
      const choicesScrollState = await mobPromoPage.evaluate(() => {
        const dlg = document.querySelector('#organizerPromoBannerSlot .support-promo-dialog');
        const hero = document.querySelector('#organizerPromoBannerSlot .support-promo-hero');
        const closeBtn = document.getElementById('supportPromoCloseBtn');
        return {
          scrollTop: Math.round(dlg.scrollTop),
          heroTop: Math.round(hero.getBoundingClientRect().top),
          closeTop: Math.round(closeBtn.getBoundingClientRect().top)
        };
      });
      assert.ok(choicesScrollState.scrollTop === 0 && choicesScrollState.heroTop >= 0 && choicesScrollState.closeTop >= 0, `Choices view must keep hero & close visible, got ${JSON.stringify(choicesScrollState)}`);
      await mobPromoPage.screenshot({ path: `${shotDir}/mobile_360_promo_choices_dark.png`, fullPage: false });

      assert.equal(await mobPromoPage.getAttribute('#supportChoicePatronite', 'href'), 'https://patronite.pl/z/fundacja-christian-culture');
      assert.equal(await mobPromoPage.getAttribute('#supportChoiceZrzutka', 'href'), 'https://zrzutka.pl/rs4g4v');

      // Prevent external tab opening / OAuth redirect during click telemetry test
      await mobPromoPage.evaluate(() => {
        window.ccLoginWithGoogle = async (redirectPath) => {
          window.__mockGoogleRedirect = redirectPath;
        };
        document.getElementById('supportChoicePatronite').addEventListener('click', (e) => e.preventDefault());
        document.getElementById('supportChoiceZrzutka').addEventListener('click', (e) => e.preventDefault());
      });
      await mobPromoPage.click('#supportChoicePatronite');
      await mobPromoPage.click('#supportChoiceZrzutka');
      await mobPromoPage.click('#supportChoiceAlreadyBtn');
      await mobPromoPage.waitForTimeout(100);

      const trackedSummary = await mobPromoPage.evaluate(() => {
        const promoEvs = (window.dataLayer || [])
          .filter((item) => item && item[0] === 'event' && String(item[1] || '').startsWith('organizer_'))
          .map((item) => ({ name: item[1], params: item[2] }));
        return {
          events: promoEvs.map((e) => e.name),
          json: JSON.stringify(promoEvs),
          redirect: window.__mockGoogleRedirect
        };
      });
      for (const expectedEv of [
        'organizer_support_banner_view',
        'organizer_support_cta_click',
        'organizer_patronite_click',
        'organizer_zrzutka_click',
        'organizer_support_activation'
      ]) {
        assert.ok(trackedSummary.events.includes(expectedEv), `Missing analytics event ${expectedEv}`);
      }
      assert.doesNotMatch(trackedSummary.json, /prayer|reflection|amount|kwota|email/i, 'Analytics must never carry private/financial fields');
      assert.equal(trackedSummary.redirect, '/wspieramto/panel#zarzadzanie-mecenatem');
      await mobPromoCtx.close();

      // (c) Patron with active full-year access never sees banner; free Lumina user syncs timestamps via server preferences
      for (const mode of ['patron', 'free_synced', 'free_triggers_put']) {
        const srvCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        let putCalledWithPromo = false;
        await srvCtx.addInitScript(() => {
          window.__CC_ORGANIZER_TEST_TOKEN = 'test-token';
          window.__CC_ORGANIZER_TEST_PROMO_DELAY_MS = 220;
        });
        const srvPage = await srvCtx.newPage();
        await srvPage.route('https://**/*', (route) => {
          const u = route.request().url();
          if (u.includes('fonts.googleapis.com') || u.includes('fonts.gstatic.com') || u.includes('googletagmanager.com')) {
            return route.abort();
          }
          return route.continue();
        });
        await srvPage.route('**/api/organizer/**', async (route) => {
          const u = new URL(route.request().url());
          const json = (obj, status = 200) => route.fulfill({ status, contentType: 'application/json; charset=utf-8', body: JSON.stringify(obj) });
          if (u.pathname === '/api/organizer/bootstrap') {
            return json({
              authenticated: true,
              user: { uid: `u_${mode}`, name: 'Cezary Rogowski', email: 'czarek@example.com' },
              access: { hasYearAccess: mode === 'patron', tier: mode === 'patron' ? 'patron' : 'free', revoked: false, expired: false },
              csrfToken: 'csrf_srv',
              preferences: { edition: 'mezczyzna', theme: 'dark', onboardingDone: true },
              supportPromo: mode === 'free_synced' ? { lastShownAt: Date.now() - 1000, lastDismissedAt: 0 } : { lastShownAt: 0, lastDismissedAt: 0 }
            });
          }
          if (u.pathname === '/api/organizer/preferences' && route.request().method() === 'PUT') {
            const body = route.request().postDataJSON();
            if (body && body.supportPromoLastShownAt > 0) putCalledWithPromo = true;
            return json({ saved: true, supportPromo: { lastShownAt: body?.supportPromoLastShownAt || 0, lastDismissedAt: 0 } });
          }
          return json({ ok: true, entries: [], published: false });
        });
        await srvPage.goto(`${baseUrl}/organizer`, { waitUntil: 'domcontentloaded' });
        if (mode === 'free_triggers_put') {
          await srvPage.waitForSelector('#organizerPromoBannerSlot:not([hidden])', { timeout: 4000 });
          await srvPage.waitForTimeout(380);
          await srvPage.click('#supportPromoCtaBtn');
          await srvPage.waitForTimeout(380);
          const desktopChoicesTopVisible = await srvPage.evaluate(() => {
            const dlg = document.querySelector('#organizerPromoBannerSlot .support-promo-dialog');
            const closeBtn = document.getElementById('supportPromoCloseBtn');
            return dlg.scrollTop === 0 && closeBtn.getBoundingClientRect().top >= 0;
          });
          assert.equal(desktopChoicesTopVisible, true, 'Desktop choices view must keep hero & close button visible at top');
          await srvPage.screenshot({ path: `${shotDir}/desktop_promo_choices_mezczyzna_dark.png`, fullPage: false });
          for (let w = 0; w < 30 && !putCalledWithPromo; w += 1) {
            await srvPage.waitForTimeout(100);
          }
          assert.equal(putCalledWithPromo, true, 'Free authenticated user must sync supportPromoLastShownAt to server');
        } else {
          await srvPage.waitForTimeout(550);
          assert.equal(await srvPage.isVisible('#organizerPromoBannerSlot'), false, `Promo must remain hidden for ${mode}`);
        }
        await srvCtx.close();
      }

      results.push({ check: 'support_promo_wspieramto', status: 'PASS' });
    }

    // 3. Direct asset block check
    const privRes = await fetch(`${baseUrl}/organizer/private-assets/blizej-boga-2027-pelny-a5.pdf`);
    assert.equal(privRes.status, 404);
    results.push({ check: 'private_pdf_direct_blocked_404', status: 'PASS' });

    // 4. v2 PWA / Calendar Events & Week View / Reminders / Search / Sharing / Dual Install Banner
    {
      // (a) Desktop Organizer v2 interactive flows
      const v2Ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await v2Ctx.addInitScript(() => {
        localStorage.setItem('cc-organizer-2027:prefs', JSON.stringify({
          edition: 'kobieta',
          theme: 'light',
          motion: 'auto',
          onboardingDone: true
        }));
      });
      const v2Page = await v2Ctx.newPage();
      const v2Errs = [];
      v2Page.on('pageerror', (e) => v2Errs.push(e.message));
      await v2Page.route('https://**/*', (route) => {
        const u = route.request().url();
        if (u.includes('fonts.googleapis.com') || u.includes('fonts.gstatic.com') || u.includes('googletagmanager.com')) {
          return route.abort();
        }
        return route.continue();
      });
      await v2Page.goto(`${baseUrl}/organizer`, { waitUntil: 'domcontentloaded' });
      await v2Page.waitForSelector('#bottomDockNav [data-open-tile="yearCal"]', { timeout: 15000 });
      await v2Page.waitForTimeout(350);

      // PWA manifest & SW links present
      const manifestHref = await v2Page.getAttribute('link[rel="manifest"]', 'href');
      assert.match(manifestHref || '', /^\/manifest-organizer\.json(\?v=|$)/);

      // Open Tile 9: add timed event, verify calendar dot & Week grid
      await v2Page.click('#bottomDockNav [data-open-tile="yearCal"]');
      await v2Page.waitForSelector('#btnToggleAddEvent', { timeout: 5000 });
      await v2Page.click('#btnToggleAddEvent');
      await v2Page.fill('#orgEvTitle', 'Nabożeństwo E2E');
      await v2Page.fill('#orgEvStart', '18:30');
      await v2Page.fill('#orgEvEnd', '20:00');
      await v2Page.click('#btnSaveEvent');
      await v2Page.waitForFunction(() => document.getElementById('dayEventsList')?.textContent?.includes('Nabożeństwo E2E'));
      const dotCount = await v2Page.locator('#pageCalendarGrid .cal-day.has-event').count();
      assert.ok(dotCount >= 1, 'Calendar month grid should display event indicator dot');
      await v2Page.click('[data-cal-view-btn="week"]');
      await v2Page.waitForSelector('#orgWeekGridWrap:not([hidden])');
      const weekCells = await v2Page.locator('#orgWeekGrid .cal-week-cell').count();
      assert.equal(weekCells, 7);
      assert.ok(await v2Page.isVisible('#gcalSyncBar'));
      await v2Page.screenshot({ path: `${shotDir}/desktop_v2_week_events.png`, fullPage: false });

      // Bible Share Card (Tile 3)
      await v2Page.click('#bottomDockNav [data-open-tile="biblePlan"]');
      await v2Page.waitForSelector('#btnShareBibleCard');
      await v2Page.click('#btnShareBibleCard');
      await v2Page.waitForFunction(() => (document.getElementById('bibleShareStatus')?.textContent || '').length > 4);

      // Answered Prayer & Request Box (Tile 4)
      await openDrawerPanel(v2Page, 'pages');
      await v2Page.click('#drawerAllTilesGrid button:has-text("Modlitwa i wdzięczność")');
      await v2Page.waitForSelector('#btnMarkPrayerAnswered');
      await v2Page.click('#btnMarkPrayerAnswered');
      const ansText = await v2Page.textContent('#answeredPrayerCountPill');
      assert.match(ansText || '', /1/);
      await v2Page.click('#btnOpenPrayerRequest');
      assert.equal(await v2Page.isVisible('#prayerShareBox'), true);
      await v2Page.fill('#prayerShareInput', 'Proszę o pokój serca dla całej rodziny.');
      await v2Page.click('#btnSendPrayerLumiChat');
      await v2Page.waitForSelector('#btnPrayerLumiLogin', { timeout: 5000 });
      await v2Page.evaluate(() => {
        window.__mockPublicChatSent = [];
        window.LuminaDB = {
          getFirebaseAuthUser: () => ({ uid: 'u_e2e_prayer', isAnonymous: false, displayName: 'Jan Kowalski' }),
          sendPublicChatMessage: async (msg) => {
            window.__mockPublicChatSent.push(msg);
            return 'msg_e2e_1';
          }
        };
      });
      await v2Page.click('#btnSendPrayerLumiChat');
      await v2Page.waitForSelector('#btnPrayerOpenPublicChat', { timeout: 5000 });
      const sentPublic = await v2Page.evaluate(() => window.__mockPublicChatSent);
      assert.equal(sentPublic.length, 1);
      assert.match(sentPublic[0].text, /Proszę o pokój serca dla całej rodziny\./);
      await v2Page.screenshot({ path: `${shotDir}/prayer_lumi_chat_box.png`, fullPage: false });

      // Editable 6 Habits (Tile 5)
      await v2Page.click('#bottomDockNav [data-open-tile="tasksHabits"]');
      await v2Page.waitForSelector('#btnEditHabitLabels');
      await v2Page.click('#btnEditHabitLabels');
      await v2Page.fill('#customHabitsEditor input[data-custom-habit-idx="0"]', 'Poranne Słowo E2E');
      await v2Page.click('#customHabitsEditor button.primary');
      await v2Page.waitForFunction(() => document.getElementById('habitsContainer')?.textContent?.includes('Poranne Słowo E2E'));

      // Right Drawer -> Reminders & Tools/Search/Install
      await v2Page.click('#openRightOrganizerBtn');
      await v2Page.click('#drawerMenuView [data-drawer-open="reminders"]');
      assert.match((await v2Page.textContent('#rightDrawerTitle')) || '', /Przypomnienia i Kalendarz Google/);
      await v2Page.click('#btnSaveReminders');
      await v2Page.click('#btnTestReminder');
      await v2Page.waitForFunction(() => (document.getElementById('reminderTestStatus')?.textContent || '').length > 5);
      await v2Page.screenshot({ path: `${shotDir}/desktop_v2_drawer_reminders.png`, fullPage: false });

      await v2Page.click('#drawerBackToMenuBtn');
      await v2Page.click('#drawerMenuView [data-drawer-open="tools"]');
      assert.match((await v2Page.textContent('#rightDrawerTitle')) || '', /Szukaj i Zainstaluj/);
      await v2Page.fill('#orgPrivateSearchInput', 'Nabożeństwo E2E');
      await v2Page.waitForSelector('#orgPrivateSearchResults .org-search-hit');
      await v2Page.screenshot({ path: `${shotDir}/desktop_v2_drawer_tools.png`, fullPage: false });
      await v2Page.click('#orgPrivateSearchResults .org-search-hit');
      await v2Page.waitForFunction(() => document.getElementById('rightOrganizerDrawer')?.hidden === true);
      assert.deepEqual(v2Errs, []);
      await v2Ctx.close();

      // (b) Mobile Organizer + /aplikacje/organizer/ + Dual Install Banner on Desktop & Mobile Dark
      const mobCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
      const mobPage = await mobCtx.newPage();
      await mobPage.route('https://**/*', (route) => {
        const u = route.request().url();
        if (u.includes('fonts.googleapis.com') || u.includes('fonts.gstatic.com') || u.includes('googletagmanager.com')) {
          return route.abort();
        }
        return route.continue();
      });
      await mobPage.goto(`${baseUrl}/aplikacje/organizer/`, { waitUntil: 'domcontentloaded' });
      await mobPage.waitForSelector('#btnInstallWindows');
      const hubMetrics = await mobPage.evaluate(() => {
        const winR = document.getElementById('btnInstallWindows').getBoundingClientRect();
        const andEl = document.getElementById('btnInstallAndroid');
        const andR = andEl.getBoundingClientRect();
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          winH: winR.height,
          andH: andR.height,
          andHref: andEl.getAttribute('href')
        };
      });
      assert.ok(hubMetrics.scrollWidth <= hubMetrics.innerWidth, 'Mobile /aplikacje/organizer must not overflow');
      assert.ok(hubMetrics.winH >= 44 && hubMetrics.andH >= 44, 'Install buttons >= 44px');
      assert.match(hubMetrics.andHref || '', /Blizej-Boga-Organizer-1\.0\.0\.apk$/);
      await mobPage.screenshot({ path: `${shotDir}/mobile_390_aplikacje_organizer.png`, fullPage: false });

      // Ecosystem Gift Banner dual install check (Mobile Dark)
      await mobPage.addInitScript(() => { window.__CC_GIFT_BANNER_DELAY_MS = 0; });
      await mobPage.goto(`${baseUrl}/akademia`, { waitUntil: 'domcontentloaded' });
      await mobPage.evaluate(() => {
        localStorage.removeItem('cc_gift_organizer_2027');
        document.documentElement.classList.add('dark');
        document.querySelector('#ccGlobalChatFab .cc-chat-teaser-close')?.click();
        const t = document.querySelector('#ccGlobalChatFab .cc-chat-teaser-bubble');
        if (t) t.style.display = 'none';
        delete window.__ccGiftOrganizerBanner;
        document.getElementById('ccGiftOrg')?.remove();
        document.querySelectorAll('.lumi-app-promo').forEach((n) => n.remove());
        window.__CC_GIFT_BANNER_DELAY_MS = 0;
        const s = document.createElement('script');
        s.src = '/components/cc-gift-organizer-banner.js?v=test_dual';
        document.body.appendChild(s);
      });
      await mobPage.waitForSelector('#ccGiftOrg.cc-on', { timeout: 5000 });
      await mobPage.waitForTimeout(380);
      const bannerMob = await mobPage.evaluate(() => {
        const win = document.querySelector('#ccGiftOrg .cc-gift-win');
        const and = document.querySelector('#ccGiftOrg .cc-gift-and');
        const wR = win.getBoundingClientRect();
        const aR = and.getBoundingClientRect();
        return {
          winText: win.textContent.trim(),
          andText: and.textContent.trim(),
          andHref: and.getAttribute('href'),
          winH: wR.height,
          andH: aR.height,
          overlap: !(wR.right <= aR.left + 1 || aR.right <= wR.left + 1) && !(wR.bottom <= aR.top + 1 || aR.bottom <= wR.top + 1)
        };
      });
      assert.equal(bannerMob.winText, 'Zainstaluj na Windows');
      assert.equal(bannerMob.andText, 'Zainstaluj na Androida');
      assert.equal(bannerMob.andHref, '/aplikacje/organizer/#android');
      assert.ok(bannerMob.winH >= 44 && bannerMob.andH >= 44);
      assert.equal(bannerMob.overlap, false);
      await mobPage.screenshot({ path: `${shotDir}/mobile_390_banner_dual_install.png`, fullPage: false });
      await mobCtx.close();

      // Ecosystem Gift Banner (Desktop 1440x900 Light)
      const deskBanCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await deskBanCtx.addInitScript(() => {
        localStorage.removeItem('cc_gift_organizer_2027');
        window.__CC_GIFT_BANNER_DELAY_MS = 0;
      });
      const deskBanPage = await deskBanCtx.newPage();
      await deskBanPage.route('https://**/*', (route) => {
        const u = route.request().url();
        if (u.includes('fonts.googleapis.com') || u.includes('fonts.gstatic.com') || u.includes('googletagmanager.com')) {
          return route.abort();
        }
        return route.continue();
      });
      await deskBanPage.goto(`${baseUrl}/akademia`, { waitUntil: 'domcontentloaded' });
      await deskBanPage.evaluate(() => {
        if (!document.getElementById('ccGiftOrg')) {
          const s = document.createElement('script');
          s.src = '/components/cc-gift-organizer-banner.js?v=test_dual_desk';
          document.body.appendChild(s);
        }
      });
      await deskBanPage.waitForSelector('#ccGiftOrg.cc-on', { timeout: 5000 });
      await deskBanPage.waitForTimeout(380);
      await deskBanPage.screenshot({ path: `${shotDir}/desktop_banner_dual_install.png`, fullPage: false });
      await deskBanCtx.close();

      // (c) Left edge (+) panel: high-contrast PL/EN/DE + lazy Info modal + edition-themed right-edge chat tab & toast
      {
        const edgeCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
        await edgeCtx.addInitScript(() => {
          localStorage.setItem('cc-organizer-2027:prefs', JSON.stringify({
            edition: 'mezczyzna',
            theme: 'dark',
            motion: 'auto',
            onboardingDone: true
          }));
          localStorage.setItem('cc_lumi_fab_hidden', '1');
        });
        const ep = await edgeCtx.newPage();
        const epErrs = [];
        ep.on('pageerror', (e) => epErrs.push(e.message));
        await ep.route('https://**/*', (route) => {
          const u = route.request().url();
          if (u.includes('fonts.googleapis.com') || u.includes('fonts.gstatic.com') || u.includes('googletagmanager.com')) {
            return route.abort();
          }
          return route.continue();
        });
        await ep.goto(`${baseUrl}/organizer`, { waitUntil: 'domcontentloaded' });
        await ep.waitForSelector('#ccChatEdgeRestoreBtn.is-visible', { timeout: 10000 });

        // Trigger real hide + toast via window.CCGlobalChat API (non-immediate shows toast + docks edge tab)
        await ep.evaluate(() => {
          window.CCGlobalChat.revealOnMessage({ source: 'e2e_reset', force: true, quiet: true });
          window.CCGlobalChat.hideFab({ immediate: false });
        });
        await ep.waitForSelector('#ccFabHiddenToast', { timeout: 5000 });
        await ep.waitForTimeout(320);
        const tabCheck = await ep.evaluate(() => {
          const btn = document.getElementById('ccChatEdgeRestoreBtn');
          const r = btn.getBoundingClientRect();
          return {
            top: Math.round(r.top),
            hasDot: Boolean(btn.querySelector('.cc-chat-edge-restore-dot')),
            pathCount: btn.querySelectorAll('svg path').length,
            toastTxt: document.getElementById('ccFabHiddenToast')?.textContent || ''
          };
        });
        assert.equal(tabCheck.top, 126);
        assert.equal(tabCheck.hasDot, false);
        assert.equal(tabCheck.pathCount, 1);
        assert.match(tabCheck.toastTxt, /Przyciśnij przycisk krawędziowy/);
        await ep.screenshot({ path: `${shotDir}/edge_tab_mezczyzna_toast_mobile.png`, fullPage: false });

        // Switch to Kobieta dark to verify feminine edition styling on tab + toast
        await ep.evaluate(() => {
          document.documentElement.classList.remove('edition-mezczyzna');
          document.documentElement.classList.add('edition-kobieta');
        });
        await ep.waitForTimeout(100);
        await ep.screenshot({ path: `${shotDir}/edge_tab_kobieta_toast_mobile.png`, fullPage: false });

        // Open Left Edge (+) Panel, verify PL button legibility, switch to EN -> DE -> PL
        await ep.click('#leftEdgeTriggerBtn');
        await ep.waitForSelector('#cc-mobile-edge-dialog[open]', { timeout: 5000 });
        const plBtnStyle = await ep.evaluate(() => {
          const b = document.querySelector('#cc-mobile-edge-dialog .cc-edge-lang-btn[data-ekocc-lang-choice="pl"]');
          const s = getComputedStyle(b);
          return { active: b.classList.contains('is-active'), bg: s.backgroundColor, color: s.color };
        });
        assert.equal(plBtnStyle.active, true);
        assert.equal(plBtnStyle.bg, 'rgb(255, 255, 255)');
        assert.equal(plBtnStyle.color, 'rgb(157, 23, 77)');

        await ep.click('#cc-mobile-edge-dialog .cc-edge-lang-btn[data-ekocc-lang-choice="en"]');
        await ep.waitForFunction(() => document.getElementById('brandEditionTag')?.textContent?.includes('Closer to God'));
        await ep.waitForTimeout(240);
        const enBtnStyle = await ep.evaluate(() => {
          const b = document.querySelector('#cc-mobile-edge-dialog .cc-edge-lang-btn[data-ekocc-lang-choice="en"]');
          const s = getComputedStyle(b);
          return { active: b.classList.contains('is-active'), bg: s.backgroundColor, color: s.color };
        });
        assert.equal(enBtnStyle.active, true);
        assert.equal(enBtnStyle.bg, 'rgb(255, 255, 255)');
        assert.equal(enBtnStyle.color, 'rgb(154, 52, 18)');
        assert.match((await ep.textContent('#bottomDockNav')) || '', /Calendar.*Bible.*Tasks.*More/s);
        assert.match((await ep.textContent('#focusedTileIndicator')) || '', /^Page /);
        await ep.screenshot({ path: `${shotDir}/left_panel_lang_en_mobile.png`, fullPage: false });

        await ep.click('#cc-mobile-edge-dialog .cc-edge-lang-btn[data-ekocc-lang-choice="de"]');
        await ep.waitForFunction(() => document.getElementById('brandEditionTag')?.textContent?.includes('Näher bei Gott'));
        assert.match((await ep.textContent('#bottomDockNav')) || '', /Kalender.*Bibel.*Aufgaben.*Mehr/s);

        await ep.click('#cc-mobile-edge-dialog .cc-edge-lang-btn[data-ekocc-lang-choice="pl"]');
        await ep.waitForFunction(() => document.getElementById('brandEditionTag')?.textContent?.includes('Bliżej Boga'));

        // Click Info (i) icon inside Left Edge Panel -> lazy-loads ekocc-info.js and opens Organizer card
        await ep.click('#cc-mobile-edge-dialog [data-edge-key="info"]');
        await ep.waitForSelector('#ekoccInfoBackdrop.is-active', { timeout: 8000 });
        await ep.waitForTimeout(420);
        const infoCheck = await ep.evaluate(() => ({
          title: document.getElementById('ekoccInfoTitle')?.textContent || '',
          floatingCount: document.querySelectorAll('#ekoccInfoTriggerBtn').length
        }));
        assert.match(infoCheck.title, /Bliżej Boga 2027/);
        assert.equal(infoCheck.floatingCount, 0);
        await ep.screenshot({ path: `${shotDir}/organizer_info_modal.png`, fullPage: false });
        await ep.click('#ekoccInfoCloseBtn');

        // Verify Right Drawer bottom App Share Banner (light mode preview) + Reminders/Google Calendar panel
        await ep.evaluate(() => {
          document.documentElement.classList.remove('dark');
          document.getElementById('ccFabHiddenToast')?.remove?.();
        });
        await ep.click('#openRightOrganizerBtn');
        await ep.waitForSelector('#drawerShareAppBanner', { timeout: 5000 });
        await ep.evaluate(() => {
          document.getElementById('drawerShareAppBanner')?.scrollIntoView({ block: 'end' });
        });
        await ep.waitForTimeout(160);
        const shareBannerCheck = await ep.evaluate(() => {
          const menu = document.getElementById('drawerMenuView');
          const b = document.getElementById('drawerShareAppBanner');
          return {
            isLastChild: menu?.lastElementChild === b,
            hasWa: Boolean(document.getElementById('btnDrawerShareAppWa')?.getAttribute('href')?.startsWith('https://wa.me/')),
            hasShare: Boolean(document.getElementById('btnDrawerShareApp')),
            hasCopy: Boolean(document.getElementById('btnDrawerCopyAppLink')),
            noOverflow: menu ? (menu.scrollWidth <= menu.clientWidth + 1) : false
          };
        });
        assert.equal(shareBannerCheck.isLastChild, true);
        assert.equal(shareBannerCheck.hasWa, true);
        assert.equal(shareBannerCheck.hasShare, true);
        assert.equal(shareBannerCheck.hasCopy, true);
        assert.equal(shareBannerCheck.noOverflow, true);
        await ep.click('#btnDrawerCopyAppLink');
        await ep.waitForSelector('#drawerShareAppStatus:not([hidden])', { timeout: 3000 });
        await ep.screenshot({ path: `${shotDir}/drawer_menu_share_banner_light.png`, fullPage: false });

        await ep.click('#drawerMenuView [data-drawer-open="reminders"]');
        await ep.waitForSelector('#btnDrawerGcalQuickAdd', { timeout: 4000 });
        const drawerGcalCheck = await ep.evaluate(() => ({
          quickAdd: Boolean(document.getElementById('btnDrawerGcalQuickAdd')),
          ics: Boolean(document.getElementById('btnDrawerDownloadIcs')),
          apiSync: Boolean(document.getElementById('btnDrawerGcalSync')),
          hintText: document.getElementById('drawerGcalVerifyHint')?.textContent || ''
        }));
        assert.equal(drawerGcalCheck.quickAdd, true);
        assert.equal(drawerGcalCheck.ics, true);
        assert.equal(drawerGcalCheck.apiSync, true);
        assert.match(drawerGcalCheck.hintText, /Zaawansowane/);
        await ep.screenshot({ path: `${shotDir}/drawer_reminders_gcal_mobile.png`, fullPage: false });

        assert.deepEqual(epErrs, []);
        await edgeCtx.close();
      }

      results.push({ check: 'v2_pwa_apk_calendar_banner', status: 'PASS' });
    }

    // 7 Biblical Feasts (Leviticus 23) — locked for free users, opt-in PREMIUM for Patrons
    {
      const fCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const fp = await fCtx.newPage();
      const fErrs = [];
      fp.on('pageerror', (e) => fErrs.push(e.message));
      let serverPatron = false;
      let serverShowFeasts = false;
      let putShowFeastsSeen = null;

      await fp.route('**/*', (route) => {
        const u = new URL(route.request().url());
        if (u.hostname !== '127.0.0.1' && u.hostname !== 'localhost') {
          return route.abort();
        }
        if (u.pathname === '/api/organizer/bootstrap') {
          return route.fulfill({
            status: 200,
            contentType: 'application/json; charset=utf-8',
            body: JSON.stringify({
              authenticated: serverPatron,
              user: serverPatron ? { uid: 'uid_patron_feast_e2e', name: 'Patron Jan', email: 'patron@example.com' } : null,
              access: { hasYearAccess: serverPatron, tier: serverPatron ? 'patron' : 'free', revoked: false, expired: false },
              csrfToken: 'csrf_feasts_e2e',
              preferences: { edition: 'kobieta', theme: 'light', motion: 'auto', onboardingDone: true, showBiblicalFeasts: serverPatron ? serverShowFeasts : false },
              supportPromo: { lastShownAt: 0, lastDismissedAt: 0 }
            })
          });
        }
        if (u.pathname === '/api/organizer/preferences' && route.request().method() === 'PUT') {
          let payload = {};
          try { payload = JSON.parse(route.request().postData() || '{}'); } catch {}
          putShowFeastsSeen = payload.showBiblicalFeasts;
          serverShowFeasts = Boolean(serverPatron && payload.showBiblicalFeasts === true);
          return route.fulfill({
            status: 200,
            contentType: 'application/json; charset=utf-8',
            body: JSON.stringify({
              ok: true,
              preferences: { edition: 'kobieta', theme: 'light', motion: 'auto', onboardingDone: true, showBiblicalFeasts: serverShowFeasts }
            })
          });
        }
        return route.continue();
      });

      await fp.goto(`${baseUrl}/organizer`, { waitUntil: 'domcontentloaded' });
      await fp.waitForSelector('#preferencesModal[open]', { timeout: 10000 });
      const modalFreeCheck = await fp.evaluate(() => ({
        disabled: Boolean(document.getElementById('biblicalFeastsPref')?.disabled),
        checked: Boolean(document.getElementById('biblicalFeastsPref')?.checked),
        badge: document.getElementById('prefsFeastsBadge')?.textContent || ''
      }));
      assert.equal(modalFreeCheck.disabled, true);
      assert.equal(modalFreeCheck.checked, false);
      assert.match(modalFreeCheck.badge, /PREMIUM/);
      await fp.click('#closePrefsBtn');
      await fp.waitForFunction(() => !document.getElementById('preferencesModal')?.open, { timeout: 5000 });

      await fp.waitForSelector('#openRightOrganizerBtn', { timeout: 10000 });
      await fp.click('#openRightOrganizerBtn');
      await fp.click('#drawerMenuView [data-drawer-open="account"]');
      await fp.waitForSelector('#drawerFeastsSettingCard', { timeout: 5000 });

      const freeCheck = await fp.evaluate(() => ({
        disabled: Boolean(document.getElementById('drawerBiblicalFeastsPref')?.disabled),
        checked: Boolean(document.getElementById('drawerBiblicalFeastsPref')?.checked),
        unlockVisible: !document.getElementById('btnUnlockFeastsPromo')?.hidden,
        badge: document.getElementById('drawerFeastsBadge')?.textContent || ''
      }));
      assert.equal(freeCheck.disabled, true);
      assert.equal(freeCheck.checked, false);
      assert.equal(freeCheck.unlockVisible, true);
      assert.match(freeCheck.badge, /PREMIUM/);
      await fp.screenshot({ path: `${shotDir}/drawer_account_feasts_locked.png`, fullPage: false });

      // Clicking Unlock CTA opens Promo modal
      await fp.click('#btnUnlockFeastsPromo');
      await fp.waitForSelector('#organizerPromoBannerSlot:not([hidden])', { timeout: 5000 });

      // Now verify Patron default OFF -> explicit toggle ON -> 2027-04-21 Pascha UI via overview jump
      serverPatron = true;
      await fp.evaluate(() => { localStorage.clear(); });
      await fp.goto(`${baseUrl}/organizer`, { waitUntil: 'domcontentloaded' });
      await fp.waitForSelector('#openRightOrganizerBtn', { timeout: 10000 });
      const patronDefaultCheck = await fp.evaluate(() => ({
        pillHidden: Boolean(document.getElementById('startBiblicalFeastPill')?.hidden),
        dayCardHidden: Boolean(document.getElementById('biblicalFeastDayCard')?.hidden),
        overviewHidden: Boolean(document.getElementById('biblicalFeastsOverview')?.hidden)
      }));
      assert.equal(patronDefaultCheck.pillHidden, true, 'Feasts must start OFF even for Patron until enabled');
      assert.equal(patronDefaultCheck.dayCardHidden, true);
      assert.equal(patronDefaultCheck.overviewHidden, true);

      await fp.click('#openRightOrganizerBtn');
      await fp.click('#drawerMenuView [data-drawer-open="account"]');
      await fp.waitForSelector('#drawerBiblicalFeastsPref:not([disabled])', { timeout: 5000 });
      assert.equal(await fp.evaluate(() => Boolean(document.getElementById('btnUnlockFeastsPromo')?.hidden)), true);
      await fp.click('#drawerBiblicalFeastsPref');
      await fp.waitForTimeout(180);
      await fp.click('#closeRightOrganizerBtn');
      await fp.waitForTimeout(200);

      // Open Strona 9 calendar, verify overview collapsed, expand & click 1-click jump to Pascha (2027-04-21)
      await fp.click('#bottomDockNav [data-open-tile="yearCal"]');
      await fp.waitForFunction(() => !document.getElementById('biblicalFeastsOverview')?.hidden, { timeout: 5000 });
      assert.equal(await fp.evaluate(() => Boolean(document.getElementById('biblicalFeastsOverview')?.open)), false);
      await fp.click('#biblicalFeastsOverviewSummary');
      await fp.waitForSelector('#biblicalFeastsOverviewBody .org-feasts-row button', { timeout: 3000 });
      await fp.click('#biblicalFeastsOverviewBody .org-feasts-row button');
      await fp.waitForFunction(() => !document.getElementById('biblicalFeastDayCard')?.hidden, { timeout: 5000 });
      await fp.waitForTimeout(260);

      // Verify Strona 1 pill also activated for 2027-04-21
      const pillText = await fp.evaluate(() => ({
        hidden: Boolean(document.getElementById('startBiblicalFeastPill')?.hidden),
        text: document.getElementById('startBiblicalFeastPill')?.textContent || ''
      }));
      assert.equal(pillText.hidden, false);
      assert.match(pillText.text, /Pascha/);

      const patronFeastCheck = await fp.evaluate(() => {
        const card = document.getElementById('biblicalFeastDayCard');
        const ov = document.getElementById('biblicalFeastsOverview');
        if (ov) ov.open = false;
        card?.scrollIntoView({ block: 'center' });
        const feastDays = document.querySelectorAll('#pageCalendarGrid .cal-day.has-feast').length;
        return {
          cardText: card?.textContent || '',
          overviewVisible: ov ? !ov.hidden : false,
          overviewCollapsed: ov ? !ov.open : false,
          feastDaysCount: feastDays
        };
      });
      assert.match(patronFeastCheck.cardText, /Pascha Pana/);
      assert.match(patronFeastCheck.cardText, /1 Kor 5:7, UBG/);
      assert.match(patronFeastCheck.cardText, /Kol 2:17/);
      assert.doesNotMatch(patronFeastCheck.cardText, /[✝†✟✠✚➕]/u);
      assert.equal(patronFeastCheck.overviewVisible, true);
      assert.equal(patronFeastCheck.overviewCollapsed, true);
      assert.ok(patronFeastCheck.feastDaysCount >= 8, 'April 2027 should mark Passover + Unleavened Bread days');
      await fp.screenshot({ path: `${shotDir}/feast_pascha_patron_active.png`, fullPage: false });

      assert.deepEqual(fErrs, []);
      await fCtx.close();
      results.push({ check: 'biblical_feasts_patron_only', status: 'PASS', putShowFeastsSeen });
    }

    console.log(JSON.stringify({ ok: true, results }, null, 2));
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
