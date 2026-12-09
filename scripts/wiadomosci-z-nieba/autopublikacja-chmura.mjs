#!/usr/bin/env node
/**
 * Chmurowa autopublikacja „Wiadomości z Nieba” (@wiadomosci_z_nieba) bez udziału PC Dowódcy.
 * Działa równolegle do scripts/kurs-codzienny/autopublikacja.mjs:
 *  - slot=morning (07:00 Europe/Warsaw): Tablica LUMINA + czat poranny Lumi Mess + data.json + push (origin/lumina-repo) + Cloudflare Pages + weryfikacja produkcji.
 *  - slot=evening (19:00 Europe/Warsaw): Czat wieczorny Lumi Mess (idempotentnie, bez ponownego wdrożenia Pages).
 *
 * Użycie:
 *   node scripts/wiadomosci-z-nieba/autopublikacja-chmura.mjs [--slot morning|evening] [--produkcja] [--data RRRR-MM-DD]
 */
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { getWarsawDateParts } from '../../wiadomosci-z-nieba/src/verse-source.mjs';
import { runDailyCycle, syncPublicSiteData } from '../../wiadomosci-z-nieba/src/pipeline.mjs';
import { broadcastDailyToPublicChat } from '../../wiadomosci-z-nieba/src/chat-broadcast.mjs';
import {
  createLuminaAdminFirestoreClient,
  syncEditorialProfileToFirestore,
} from '../../wiadomosci-z-nieba/src/publisher.mjs';
import { loadWznConfig } from '../../wiadomosci-z-nieba/src/db.mjs';

const ROOT = process.cwd();
const arg = (k) => {
  const i = process.argv.indexOf(k);
  return i === -1 ? undefined : process.argv[i + 1];
};
const PRODUKCJA = process.argv.includes('--produkcja');
const SLOT = arg('--slot') || 'morning';
if (!['morning', 'evening'].includes(SLOT)) {
  console.error(`❌ Nieznany slot: ${SLOT} (dozwolone: morning, evening)`);
  process.exit(1);
}

const BAZA = (!PRODUKCJA && arg('--baza')) || 'origin/main';
const TERAZ = new Date();
const DZISIAJ_PL = getWarsawDateParts(TERAZ).dateStr;
const DATA = arg('--data') || DZISIAJ_PL;
if (!/^\d{4}-\d{2}-\d{2}$/.test(DATA)) {
  console.error(`❌ Nieprawidłowy format --data: ${DATA} (wymagany RRRR-MM-DD)`);
  process.exit(1);
}
if (DATA > DZISIAJ_PL) {
  console.error(`❌ PRZED CZASEM: ${DATA} jeszcze nie nastał w Polsce (${DZISIAJ_PL}).`);
  process.exit(1);
}

const DOMENA = (process.env.CC_PRODUKCJA_URL || 'https://polskieradio.cc').replace(/\/$/, '');
const PROJEKT = 'polskieradio';
const LUSTRO = process.env.CC_LUSTRO_DIR ?? 'C:/Users/czark/Desktop/@ICC/LUMINA';
const NPX = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const NPM = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const DATA_DATE = new Date(`${DATA}T12:00:00Z`);
const BLOKADA = path.join(os.tmpdir(), 'cc-wzn-autopublikacja.lock');

function acquireProcessLock() {
  if (!PRODUKCJA) return false;
  if (fs.existsSync(BLOKADA)) {
    try {
      const info = JSON.parse(fs.readFileSync(BLOKADA, 'utf8'));
      const pid = Number(info?.pid);
      if (pid && pid !== process.pid) {
        try {
          process.kill(pid, 0);
          throw new Error(`Inna instancja autopublikacji WZN już działa (PID ${pid}, start ${info.startedAt || '?'}).`);
        } catch (err) {
          if (err.code !== 'ESRCH' && !String(err.message).includes('już działa')) {
            throw err;
          }
          if (String(err.message).includes('już działa')) throw err;
        }
      }
    } catch (err) {
      if (String(err.message).includes('już działa')) throw err;
    }
  }
  fs.writeFileSync(BLOKADA, JSON.stringify({ pid: process.pid, slot: SLOT, data: DATA, startedAt: new Date().toISOString() }), 'utf8');
  return true;
}

function releaseProcessLock(locked) {
  if (!locked) return;
  try {
    if (fs.existsSync(BLOKADA)) {
      const info = JSON.parse(fs.readFileSync(BLOKADA, 'utf8'));
      if (Number(info?.pid) === process.pid) {
        fs.unlinkSync(BLOKADA);
      }
    }
  } catch {
    // ignoruj błąd sprzątania blokady
  }
}

const TRACKED_WZN_FILES = [
  'wiadomosc-z-nieba/data.json',
  'wiadomosci-z-nieba/state/latest-status.json',
  'wiadomosci-z-nieba/state/openbot-schedule-proposal.json',
];

const logLines = [];
function log(msg) {
  const line = `${new Date().toISOString()} ${msg}`;
  logLines.push(line);
  console.log(line);
}

function git(...args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', windowsHide: true }).trim();
}

function runStep(label, cmd, args, { limitMs = 15 * 60_000 } = {}) {
  log(`▶ ${label}`);
  const r = spawnSync(cmd, args, {
    cwd: ROOT,
    encoding: 'utf8',
    windowsHide: true,
    timeout: limitMs,
    shell: process.platform === 'win32' && /\.cmd$/i.test(cmd),
    maxBuffer: 64 * 1024 * 1024,
  });
  const tail = `${r.stdout || ''}\n${r.stderr || ''}`.trim().split('\n').slice(-10).join('\n');
  if (r.status !== 0) {
    throw new Error(`${label} (kod ${r.status ?? r.error?.code}):\n${tail}`);
  }
  log(`✔ ${label}`);
  return r.stdout || '';
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJsonWithBrowserFallback(url) {
  const sep = url.includes('?') ? '&' : '?';
  const target = `${url}${sep}wzn_auto=${Date.now()}`;
  const r = await fetch(target, { redirect: 'follow', headers: { 'cache-control': 'no-cache' } });
  const text = await r.text();
  if (r.status !== 403) {
    return { status: r.status, text };
  }
  let chromium;
  try {
    ({ chromium } = await import('playwright'));
  } catch {
    return { status: r.status, text };
  }
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const res = await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 45_000 });
    const body = await page.evaluate(() => document.body?.innerText || document.documentElement?.innerText || '');
    await page.close();
    return { status: res ? res.status() : 0, text: body };
  } finally {
    await browser.close();
  }
}

async function checkProductionSnapshot(expectedDate) {
  const dataUrl = `${DOMENA}/wiadomosc-z-nieba/data.json`;
  const pageUrl = `${DOMENA}/wiadomosc-z-nieba/`;
  const [dRes, pRes] = await Promise.all([
    fetchJsonWithBrowserFallback(dataUrl),
    fetchJsonWithBrowserFallback(pageUrl),
  ]);
  let parsed = null;
  try {
    parsed = JSON.parse(dRes.text);
  } catch {
    parsed = null;
  }
  const dayEntry = Array.isArray(parsed?.tenDays)
    ? parsed.tenDays.find((d) => d.runDate === expectedDate)
    : null;
  const dataOk =
    dRes.status === 200 &&
    Array.isArray(parsed?.tenDays) &&
    parsed.tenDays.length === 10 &&
    dayEntry?.status === 'PUBLISHED_LIVE';
  const pageOk = pRes.status === 200 && /Wiadomość z Nieba/i.test(pRes.text);
  const info = `data.json HTTP ${dRes.status} (${dayEntry ? dayEntry.status : 'brak wpisu'}), strona HTTP ${pRes.status} (${pageOk ? 'OK' : 'BRAK'})`;
  return { ok: Boolean(dataOk && pageOk), info, dataUrl, pageUrl };
}

async function verifyProductionData(expectedDate) {
  let last = { ok: false, info: '', dataUrl: `${DOMENA}/wiadomosc-z-nieba/data.json`, pageUrl: `${DOMENA}/wiadomosc-z-nieba/` };
  for (let attempt = 1; attempt <= 6; attempt++) {
    last = await checkProductionSnapshot(expectedDate);
    if (last.ok) {
      return last;
    }
    log(`… produkcja jeszcze nieaktualna (próba ${attempt}/6): ${last.info}`);
    await wait(15_000);
  }
  return last;
}

function mirrorFiles(relPaths) {
  if (!LUSTRO || !fs.existsSync(LUSTRO)) return 0;
  let count = 0;
  for (const rel of relPaths) {
    const src = path.join(ROOT, rel);
    if (!fs.existsSync(src)) continue;
    const dest = path.join(LUSTRO, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
    count++;
  }
  return count;
}

async function runProbe() {
  const cfg = loadWznConfig(ROOT);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wzn-cloud-probe-'));
  try {
    if (SLOT === 'morning') {
      const simDb = path.join(tmpDir, 'wzn.sqlite');
      const simDrafts = path.join(tmpDir, 'drafts');
      const simAlerts = path.join(tmpDir, 'ALERTS.md');
      const res = await runDailyCycle({
        date: DATA_DATE,
        mode: 'TEST_SIMULATION',
        rootDir: ROOT,
        dbPath: simDb,
        draftsDir: simDrafts,
        alertsPath: simAlerts,
        actorContext: { authenticated: true, role: 'test_operator', provider: 'cloud_probe' },
      });
      if (!res.ok) {
        throw new Error(`Próba poranna nie powiodła się: ${res.code} ${res.reason}`);
      }
      log(`✅ Próba poranna OK: ${res.runDate} | ${res.verse.referencePl} | temat=${res.composed.themeId}`);
      return { ok: true, mode: 'proba', slot: 'morning', runDate: res.runDate, ref: res.verse.referencePl };
    }

    const fakeChat = new Map();
    const res = await runDailyCycle({
      date: DATA_DATE,
      mode: 'TEST_SIMULATION',
      rootDir: ROOT,
      dbPath: path.join(tmpDir, 'wzn.sqlite'),
      draftsDir: path.join(tmpDir, 'drafts'),
      alertsPath: path.join(tmpDir, 'ALERTS.md'),
      actorContext: { authenticated: true, role: 'test_operator', provider: 'cloud_probe' },
    });
    if (!res.ok) throw new Error(`Próba przygotowania dla wieczoru nie powiodła się: ${res.reason}`);

    const chatRes = await broadcastDailyToPublicChat({
      slot: 'evening',
      date: DATA_DATE,
      rootDir: ROOT,
      config: cfg,
      firestoreClient: {
        async getPost() {
          return { exists: true, data: res.composed.luminaPostPayload };
        },
        async getPublicChatMessage(id) {
          return fakeChat.has(id) ? { exists: true, data: fakeChat.get(id) } : { exists: false };
        },
        async createPublicChatMessage(id, doc) {
          fakeChat.set(id, doc);
          return { messageId: id };
        },
      },
    });
    if (!chatRes.ok) throw new Error(`Próba wieczorna czatu nie powiodła się: ${chatRes.reason}`);
    log(`✅ Próba wieczorna OK: ${chatRes.id} (${chatRes.status})`);
    return { ok: true, mode: 'proba', slot: 'evening', id: chatRes.id, status: chatRes.status };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function getChangedWznPaths() {
  const changedRaw = execFileSync('git', ['status', '--porcelain', '-z', '--', ...TRACKED_WZN_FILES], {
    cwd: ROOT,
    encoding: 'utf8',
    windowsHide: true,
  });
  return changedRaw
    .split('\0')
    .filter(Boolean)
    .map((entry) => entry.replace(/^..\s+/, '').trim())
    .filter(Boolean);
}

function deployPagesFromCommit(commit) {
  const deployListRaw = runStep(
    'lista wdrożeń Pages',
    NPX,
    ['--no-install', 'wrangler', 'pages', 'deployment', 'list', '--project-name', PROJEKT, '--environment', 'production', '--json'],
    { limitMs: 3 * 60_000 }
  );
  const jsonStart = deployListRaw.indexOf('[');
  const deploys = JSON.parse(jsonStart === -1 ? deployListRaw : deployListRaw.slice(jsonStart));
  const prodSource = deploys[0]?.Source;
  if (prodSource) {
    try {
      git('merge-base', '--is-ancestor', prodSource, commit);
    } catch {
      throw new Error(`Produkcja (${prodSource}) nie jest przodkiem ${commit.slice(0, 8)} — wstrzymano wdrożenie.`);
    }
  }

  runStep('build-pages-release', 'node', ['scripts/build-pages-release.mjs'], { limitMs: 10 * 60_000 });
  runStep(
    'wrangler pages deploy',
    NPX,
    ['--no-install', 'wrangler', 'pages', 'deploy', '.pages-release', '--project-name', PROJEKT, '--branch', 'main', '--commit-hash', commit, '--commit-dirty=false'],
    { limitMs: 15 * 60_000 }
  );
}

function pushLuminaRemoteIfPresent() {
  const remotes = git('remote').split(/\r?\n/);
  if (remotes.includes('lumina-repo')) {
    runStep('git push lumina-repo', 'git', ['push', 'lumina-repo', 'HEAD:main'], { limitMs: 5 * 60_000 });
  }
}

async function runEveningLive() {
  const cfg = loadWznConfig(ROOT);
  const firestoreClient = createLuminaAdminFirestoreClient(ROOT);
  const existingPost = await firestoreClient.getPost(`wzn_post_${DATA}`);
  if (!existingPost?.exists) {
    log(`⚠️ Brak porannego wpisu wzn_post_${DATA} — uruchamiam automatyczne odzyskanie poranka przed czatem wieczornym...`);
    await runMorningLive();
  }
  const res = await broadcastDailyToPublicChat({
    slot: 'evening',
    date: DATA_DATE,
    rootDir: ROOT,
    firestoreClient,
    config: cfg,
  });
  log(`🌙 Czat wieczorny (${DATA}): ${JSON.stringify(res)}`);
  if (!res.ok) {
    throw new Error(`Wieczorna publikacja czatu WZN nie powiodła się (${res.status}): ${res.reason || ''}`);
  }
  return res;
}

async function runMorningLive() {
  if (git('rev-parse', '--abbrev-ref', 'HEAD') !== 'HEAD') {
    throw new Error('Automat produkcyjny działa wyłącznie w odłączonej kopii HEAD (detached HEAD / CI runner).');
  }
  if (git('status', '--porcelain', '--untracked-files=no')) {
    throw new Error('Kopia robocza ma niezatwierdzone zmiany w plikach śledzonych przed startem.');
  }

  git('fetch', 'origin', '--quiet');
  git('checkout', '--quiet', '--detach', 'origin/main');
  log(`Bazowy origin/main: ${git('rev-parse', '--short', 'HEAD')}`);

  const cfg = loadWznConfig(ROOT);
  const firestoreClient = createLuminaAdminFirestoreClient(ROOT);

  // Zadbaj, by profil redakcyjny istniał w LUMINA (bez zbędnego zapisu przy każdym uruchomieniu)
  const existingProfile = await firestoreClient.getProfile(cfg.profile?.slug || 'wiadomosci_z_nieba');
  if (!existingProfile?.exists) {
    await syncEditorialProfileToFirestore({ rootDir: ROOT, firestoreClient, config: cfg });
    log('✔ Utworzono profil redakcyjny wiadomosci_z_nieba w Firestore.');
  }

  // 1. Dzienna publikacja (Tablica LUMINA + idempotentna kontrola Firestore + SQLite)
  const daily = await runDailyCycle({
    date: DATA_DATE,
    mode: 'PRODUCTION_LIVE',
    rootDir: ROOT,
    actorContext: { authenticated: true, role: 'server_admin', provider: 'github_actions' },
  });
  log(`📩 runDailyCycle(${DATA}): status=${daily.status}, ok=${daily.ok}, postId=${daily.postId || daily.existingPostId || '-'}`);
  if (!daily.ok) {
    throw new Error(`runDailyCycle zakończył się błędem (${daily.code || daily.status}): ${daily.reason}`);
  }

  // 2. Odśwież publiczny wiadomosc-z-nieba/data.json oraz poranny czat Lumi Mess
  const sitePayload = syncPublicSiteData({ rootDir: ROOT });
  log(`📰 syncPublicSiteData: ${sitePayload.tenDays.length} dni (ostatni: ${sitePayload.tenDays.at(-1)?.runDate})`);

  const chatRes = await broadcastDailyToPublicChat({
    slot: 'morning',
    date: DATA_DATE,
    rootDir: ROOT,
    firestoreClient,
    config: cfg,
  });
  log(`💬 Czat poranny (${DATA}): status=${chatRes.status}, ok=${chatRes.ok}`);
  if (!chatRes.ok) {
    log(`⚠️ Ostrzeżenie czatu porannego (nie cofa publikacji dnia): ${chatRes.reason || chatRes.status}`);
  }

  // 3. Jeśli pliki publiczne data.json / state uległy zmianie → test → commit → rebase w razie wyścigu → push → deploy Pages → lumina-repo
  let changedPaths = getChangedWznPaths();
  let commit = git('rev-parse', 'HEAD');

  if (changedPaths.length > 0) {
    runStep('wzn:chat-broadcast.test', 'node', ['--test', 'wiadomosci-z-nieba/tests/chat-broadcast.test.mjs']);
    runStep('test:guardian', NPM, ['run', 'test:guardian']);

    git('add', '--', ...changedPaths);
    execFileSync(
      'git',
      ['commit', '--quiet', '-m', `feat(wzn): autopublikacja Wiadomości z Nieba (${DATA})\n\nAutomat chmurowy (07:00 Europe/Warsaw).`],
      { cwd: ROOT, windowsHide: true }
    );
    commit = git('rev-parse', 'HEAD');
    log(`✔ Commit ${commit.slice(0, 8)} (${changedPaths.join(', ')})`);

    git('fetch', 'origin', '--quiet');
    let needsRebase = false;
    try {
      git('merge-base', '--is-ancestor', 'origin/main', 'HEAD');
    } catch {
      needsRebase = true;
    }
    if (needsRebase) {
      log('↻ origin/main przesunęło się w trakcie testów — wykonuję bezpieczny rebase...');
      try {
        git('rebase', 'origin/main');
      } catch {
        try {
          git('rebase', '--abort');
        } catch {
          // ignoruj jeśli brak trwającego rebase
        }
        git('reset', '--hard', 'origin/main');
        syncPublicSiteData({ rootDir: ROOT });
        changedPaths = getChangedWznPaths();
        if (changedPaths.length > 0) {
          git('add', '--', ...changedPaths);
          execFileSync(
            'git',
            ['commit', '--quiet', '-m', `feat(wzn): autopublikacja Wiadomości z Nieba (${DATA})\n\nAutomat chmurowy (07:00 Europe/Warsaw).`],
            { cwd: ROOT, windowsHide: true }
          );
        }
      }
      commit = git('rev-parse', 'HEAD');
      log(`✔ Commit po rebase: ${commit.slice(0, 8)}`);
    }

    let pushOk = false;
    try {
      git('merge-base', '--is-ancestor', commit, 'origin/main');
      pushOk = true;
    } catch {
      pushOk = false;
    }
    if (!pushOk) {
      runStep('git push origin', 'git', ['push', 'origin', 'HEAD:main'], { limitMs: 5 * 60_000 });
    }

    deployPagesFromCommit(commit);
    pushLuminaRemoteIfPresent();
    const mirrored = mirrorFiles(changedPaths);
    if (mirrored > 0) log(`✔ Zsynchronizowano do lustra: ${mirrored} plików`);
  } else {
    log('ℹ️ Pliki wiadomości na WWW są już aktualne na origin/main — sprawdzam żywą produkcję...');
    const snap = await checkProductionSnapshot(DATA);
    if (!snap.ok) {
      log(`⚠️ Produkcja nie ma jeszcze aktualnego wpisu (${snap.info}) — uruchamiam brakujące wdrożenie Pages...`);
      deployPagesFromCommit(commit);
      pushLuminaRemoteIfPresent();
    }
  }

  // 4. Sprawdzenie żywej produkcji
  const prodCheck = await verifyProductionData(DATA);
  log(`🌐 Produkcja WWW: ${prodCheck.info}`);
  if (!prodCheck.ok) {
    throw new Error(`Produkcja nie potwierdziła aktualizacji ${DATA}: ${prodCheck.info}`);
  }

  return { ok: true, slot: 'morning', data: DATA, commit: commit.slice(0, 8), prodCheck };
}

(async () => {
  const locked = acquireProcessLock();
  try {
    log(`🚀 Start WZN Autopublikacja w chmurze | data=${DATA} | slot=${SLOT} | tryb=${PRODUKCJA ? 'PRODUKCJA' : 'PRÓBA'}`);
    if (!PRODUKCJA) {
      await runProbe();
    } else if (SLOT === 'evening') {
      await runEveningLive();
    } else {
      await runMorningLive();
    }
    log('✅ Zakończono pomyślnie.');
  } finally {
    releaseProcessLock(locked);
  }
})().catch((err) => {
  console.error('❌ Błąd autopublikacji Wiadomości z Nieba:', err.message);
  process.exit(1);
});
