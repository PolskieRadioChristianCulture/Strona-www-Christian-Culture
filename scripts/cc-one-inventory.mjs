#!/usr/bin/env node
/**
 * CC ONE — Etap 00 READ-ONLY Repository Inventory Scanner
 * Produces factual, evidence-based JSON inventory for docs/cc-one/AUDIT.md
 * and CC Integration Guardian (/test/cc-one/).
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const EXCLUDE_DIRS = new Set([
  'node_modules',
  '.git',
  '.pages-release',
  '.wrangler',
  '.cache',
  'dist',
  'build',
  '.venv',
  '__pycache__'
]);

const PROTECTED_LIVE_FILES = [
  'cctv24-worship.html',
  'cctv24-worship-live.html',
  'stream-scene.html',
  'cctv24.html',
  'snadaniowa-live-worship.html',
  'zapolske-live.html'
];

const AUDIT_AREAS = {
  search: [
    'components/cc-omni-search.js',
    'js/lumina-search.js',
    'js/cc-omni-search-v2-addon.js',
    'szukaj/index.html',
    'wyszukiwarka/index.html',
    'data/cc-search-index.json',
    'szukaj/catalog.json'
  ],
  messenger: [
    'js/cc-chat-integration.js',
    'components/cc-global-chat-button.js',
    'components/lumi-direct-dock-adapter.js',
    'js/lumina-messenger-composer.js',
    'mess.html',
    'lumina-mess.html',
    'services/lumi-chat'
  ],
  ai: [
    'ai/app.js',
    'ai/index.html',
    'ai/aplikacja/index.html',
    'js/cc-assistant.js',
    'components/lumi-agent-chat.js',
    'components/lumi-agent-client.js',
    'services/ai-dla-jezusa'
  ],
  identity: [
    'js/cc-global-auth.js',
    'js/lumina-identity-guard.js',
    'firebase-config.js',
    'lumina-login.html'
  ],
  pro_wspieramto: [
    'js/cc-pro-manager.js',
    'components/cc-wspieramto-modal.js',
    'wspieramto/panel/index.html',
    'wspieraj.html',
    'ai/app.js'
  ],
  media_player_tv: [
    'js/audio-master-director.js',
    'js/lumina-mini-player.js',
    'components/cc-media-mutex.js',
    'js/cc-radio-catalog.js',
    'player.html',
    'biblia-audio/index.html'
  ],
  navigation: [
    'js/cc-edge-plus.js',
    'js/cc-eco-bars.js',
    'js/cc-mobile-edge.js',
    'components/cc-global-nav.js'
  ],
  notifications: [
    'lumina-notifications.js',
    'js/lumina-notifications.js',
    'firebase-messaging-sw.js',
    'functions/lumina-chat-push-functions.js'
  ],
  tts: [
    'js/cc-universal-tts.js',
    'js/lumina-speech-reader.js',
    'js/lumina-reflection-tts.js'
  ],
  content_knowledge: [
    'js/content-registry.js',
    'content-registry.html',
    'cc-semantic-index'
  ],
  personalization: [
    'js/cc-favorites.js',
    'js/lumina-theme-manager.js',
    'js/ekocc-i18n-core.js',
    'js/lumina-share.js'
  ],
  bible_apps: [
    'mojabiblia.html',
    'sba/index.html',
    'sba/app.js',
    'spiewnik-biblijny/index.html',
    'test/sba/moj-kosciol/index.html',
    'services/moj-kosciol'
  ]
};

function walk(dir, results = []) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const entry of entries) {
    if (EXCLUDE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    const rel = path.relative(ROOT, full).replace(/\\/g, '/');
    if (entry.isDirectory()) {
      walk(full, results);
    } else if (entry.isFile()) {
      results.push({ full, rel, ext: path.extname(entry.name).toLowerCase() });
    }
  }
  return results;
}

function safeGit(cmd) {
  try {
    return execSync(cmd, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}

function readSafe(filePath, maxBytes = 1500000) {
  try {
    const stat = fs.statSync(filePath);
    if (stat.size > maxBytes) return null;
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return null;
  }
}

const files = walk(ROOT);
const extCounts = {};
const htmlFiles = [];
const codeFiles = [];
const sqlFiles = [];
const swFiles = [];
const manifestFiles = [];
const desktopClientFiles = [];

for (const f of files) {
  extCounts[f.ext || '(no-ext)'] = (extCounts[f.ext || '(no-ext)'] || 0) + 1;
  if (f.ext === '.html') htmlFiles.push(f);
  if (['.js', '.mjs', '.cjs', '.ts', '.tsx', '.vue'].includes(f.ext)) codeFiles.push(f);
  if (f.ext === '.sql') sqlFiles.push(f);
  const base = path.basename(f.rel).toLowerCase();
  if (base.includes('sw.js') || base.includes('service-worker') || base.includes('messaging-sw')) {
    swFiles.push(f.rel);
  }
  if (base.includes('manifest') && (f.ext === '.json' || f.ext === '.webmanifest')) {
    manifestFiles.push(f.rel);
  }
  if (
    f.rel.toLowerCase().includes('electron') ||
    f.rel.toLowerCase().includes('tauri') ||
    f.rel.toLowerCase().includes('windows-app') ||
    f.rel.toLowerCase().includes('desktop-app') ||
    f.ext === '.ps1' ||
    f.ext === '.exe' ||
    f.ext === '.msix'
  ) {
    desktopClientFiles.push(f.rel);
  }
}

// Track script references across all HTML files (including version query strings)
const scriptConsumers = new Map(); // normalized script path -> { pages: Set, versions: Map<version, count> }
const rootHtmlPages = htmlFiles.filter(f => !f.rel.includes('/')).map(f => f.rel);
const appHtmlEntrypoints = htmlFiles
  .filter(f => !f.rel.includes('/') || f.rel.endsWith('/index.html'))
  .map(f => f.rel);

const scriptTagRegex = /<script\b[^>]*\bsrc=["']([^"']+)["']/gi;

for (const hf of htmlFiles) {
  const content = readSafe(hf.full);
  if (!content) continue;
  let m;
  scriptTagRegex.lastIndex = 0;
  while ((m = scriptTagRegex.exec(content)) !== null) {
    const rawSrc = m[1].trim();
    if (/^https?:\/\//i.test(rawSrc) || rawSrc.startsWith('//')) continue;
    const [cleanPath, query] = rawSrc.split('?');
    let norm = cleanPath.replace(/^\/+/, '');
    if (norm.startsWith('./')) norm = norm.slice(2);
    if (norm.startsWith('../')) {
      const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(hf.rel), cleanPath));
      norm = resolved.replace(/^\/+/, '');
    }
    if (!scriptConsumers.has(norm)) {
      scriptConsumers.set(norm, { pages: new Set(), versions: new Map() });
    }
    const entry = scriptConsumers.get(norm);
    entry.pages.add(hf.rel);
    const ver = query || '(none)';
    entry.versions.set(ver, (entry.versions.get(ver) || 0) + 1);
  }
}

// Scan storage keys, API endpoints, BroadcastChannels, Firestore collections across JS/HTML
const localStorageKeys = new Map(); // key -> Set<file>
const sessionStorageKeys = new Map();
const apiEndpointsCalled = new Map(); // /api/... -> Set<file>
const broadcastChannels = new Map(); // name -> Set<file>
const customEvents = new Map(); // eventName -> Set<file>

const lsRegex = /localStorage\.(?:getItem|setItem|removeItem)\(\s*['"]([A-Za-z0-9_.:@/-]{2,90})['"]/g;
const ssRegex = /sessionStorage\.(?:getItem|setItem|removeItem)\(\s*['"]([A-Za-z0-9_.:@/-]{2,90})['"]/g;
const apiRegex = /['"`](\/api\/[A-Za-z0-9_./:-]{2,120})['"`]/g;
const bcRegex = /new\s+BroadcastChannel\(\s*['"]([^'"]{2,80})['"]/g;
const ceRegex = /new\s+CustomEvent\(\s*['"]([A-Za-z0-9_.:-]{2,80})['"]/g;

function addMapSet(map, key, val) {
  if (!map.has(key)) map.set(key, new Set());
  map.get(key).add(val);
}

for (const cf of [...codeFiles, ...htmlFiles]) {
  if (cf.rel.startsWith('scripts/') && cf.rel.endsWith('.test.mjs')) continue;
  const content = readSafe(cf.full, 800000);
  if (!content) continue;
  let m;
  lsRegex.lastIndex = 0;
  while ((m = lsRegex.exec(content)) !== null) addMapSet(localStorageKeys, m[1], cf.rel);
  ssRegex.lastIndex = 0;
  while ((m = ssRegex.exec(content)) !== null) addMapSet(sessionStorageKeys, m[1], cf.rel);
  apiRegex.lastIndex = 0;
  while ((m = apiRegex.exec(content)) !== null) {
    const ep = m[1].split('?')[0];
    addMapSet(apiEndpointsCalled, ep, cf.rel);
  }
  bcRegex.lastIndex = 0;
  while ((m = bcRegex.exec(content)) !== null) addMapSet(broadcastChannels, m[1], cf.rel);
  ceRegex.lastIndex = 0;
  while ((m = ceRegex.exec(content)) !== null) addMapSet(customEvents, m[1], cf.rel);
}

// Inspect _worker.js routes and functions/
const workerPath = path.join(ROOT, '_worker.js');
const workerRoutes = [];
const workerContent = readSafe(workerPath, 2000000);
if (workerContent) {
  const routeRegex = /['"`](\/api\/[A-Za-z0-9_./:-]+)['"`]/g;
  const seen = new Set();
  let m;
  while ((m = routeRegex.exec(workerContent)) !== null) {
    const r = m[1].split('?')[0];
    if (!seen.has(r)) {
      seen.add(r);
      workerRoutes.push(r);
    }
  }
}

// Inspect SQL migrations tables
const sqlTables = [];
for (const sf of sqlFiles) {
  const content = readSafe(sf.full);
  if (!content) continue;
  const tblRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([A-Za-z0-9_"`]+)/gi;
  const tables = [];
  let m;
  while ((m = tblRegex.exec(content)) !== null) {
    tables.push(m[1].replace(/["`]/g, ''));
  }
  sqlTables.push({ file: sf.rel, tables });
}

// Inspect directories: services/, functions/, components/, src/, js/
function listTop(dirRel) {
  const full = path.join(ROOT, dirRel);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full, { withFileTypes: true }).map(d => ({
    name: d.name,
    type: d.isDirectory() ? 'dir' : 'file'
  }));
}

// Build detailed audit areas summary
const auditAreasReport = {};
for (const [area, paths] of Object.entries(AUDIT_AREAS)) {
  auditAreasReport[area] = paths.map(p => {
    const full = path.join(ROOT, p);
    const exists = fs.existsSync(full);
    if (!exists) {
      return { path: p, exists: false };
    }
    const st = fs.statSync(full);
    if (st.isDirectory()) {
      const subFiles = walk(full).map(x => x.rel);
      return {
        path: p,
        exists: true,
        type: 'dir',
        fileCount: subFiles.length,
        files: subFiles.slice(0, 30)
      };
    }
    const content = readSafe(full, 1500000);
    const lines = content ? content.split(/\r?\n/).length : null;
    const consumers = scriptConsumers.get(p);
    const windowExports = [];
    if (content && (p.endsWith('.js') || p.endsWith('.mjs'))) {
      const winRe = /window\.([A-Za-z0-9_$]+)\s*=/g;
      const seenW = new Set();
      let m;
      while ((m = winRe.exec(content)) !== null) {
        if (!seenW.has(m[1])) {
          seenW.add(m[1]);
          windowExports.push(m[1]);
        }
      }
    }
    return {
      path: p,
      exists: true,
      type: 'file',
      bytes: st.size,
      lines,
      windowExports: windowExports.slice(0, 20),
      htmlConsumerCount: consumers ? consumers.pages.size : 0,
      htmlConsumersSample: consumers ? Array.from(consumers.pages).sort().slice(0, 15) : [],
      versionVariants: consumers ? Object.fromEntries(consumers.versions.entries()) : {}
    };
  });
}

// Top scripts across HTML pages (to see actual shared adoption)
const topSharedScripts = Array.from(scriptConsumers.entries())
  .map(([script, info]) => ({
    script,
    consumerCount: info.pages.size,
    versionCount: info.versions.size,
    versions: Object.fromEntries(info.versions.entries())
  }))
  .sort((a, b) => b.consumerCount - a.consumerCount)
  .slice(0, 60);

// Search/Chat/AI/Auth/PRO script coverage across main app entrypoints
const keyAppPages = [
  'index.html',
  'lumina.html',
  'lumina-tablica.html',
  'lumina-profile.html',
  'lumina-login.html',
  'mess.html',
  'player.html',
  'mojabiblia.html',
  'sba/index.html',
  'ai/index.html',
  'ai/aplikacja/index.html',
  'akademia.html',
  'akademia/kurscodzienny/index.html',
  'biblia-audio/index.html',
  'vod.html',
  'szukaj/index.html',
  'wyszukiwarka/index.html',
  'wspieraj.html',
  'wspieramto/panel/index.html',
  'mapa.html',
  'spiewnik-biblijny/index.html',
  'test/sba/moj-kosciol/index.html',
  'content-registry.html',
  'news.html'
];

const keyServicesScripts = {
  search_omni: 'components/cc-omni-search.js',
  search_lumina: 'js/lumina-search.js',
  search_v2: 'js/cc-omni-search-v2-addon.js',
  chat_integration: 'js/cc-chat-integration.js',
  chat_global_btn: 'components/cc-global-chat-button.js',
  chat_dock: 'components/lumi-direct-dock-adapter.js',
  auth_global: 'js/cc-global-auth.js',
  auth_guard: 'js/lumina-identity-guard.js',
  pro_manager: 'js/cc-pro-manager.js',
  wspieramto_modal: 'components/cc-wspieramto-modal.js',
  audio_director: 'js/audio-master-director.js',
  mini_player: 'js/lumina-mini-player.js',
  media_mutex: 'components/cc-media-mutex.js',
  edge_plus: 'js/cc-edge-plus.js',
  eco_bars: 'js/cc-eco-bars.js',
  mobile_edge: 'js/cc-mobile-edge.js',
  notifications: 'lumina-notifications.js',
  tts_universal: 'js/cc-universal-tts.js',
  favorites: 'js/cc-favorites.js',
  theme_manager: 'js/lumina-theme-manager.js',
  i18n_core: 'js/ekocc-i18n-core.js',
  share: 'js/lumina-share.js',
  ai_assistant: 'js/cc-assistant.js'
};

const pageMatrix = {};
for (const page of keyAppPages) {
  const full = path.join(ROOT, page);
  if (!fs.existsSync(full)) {
    pageMatrix[page] = { exists: false };
    continue;
  }
  const services = {};
  for (const [svcKey, scriptPath] of Object.entries(keyServicesScripts)) {
    const info = scriptConsumers.get(scriptPath);
    services[svcKey] = info ? info.pages.has(page) : false;
  }
  pageMatrix[page] = { exists: true, services };
}

const protectedStatus = PROTECTED_LIVE_FILES.map(f => ({
  file: f,
  exists: fs.existsSync(path.join(ROOT, f))
}));

const report = {
  generatedAt: new Date().toISOString(),
  git: {
    branch: safeGit('git rev-parse --abbrev-ref HEAD'),
    headCommit: safeGit('git rev-parse HEAD'),
    headShort: safeGit('git rev-parse --short HEAD'),
    headTree: safeGit('git rev-parse HEAD^{tree}'),
    headSubject: safeGit('git log -1 --pretty=%s')
  },
  counts: {
    totalFiles: files.length,
    htmlFiles: htmlFiles.length,
    rootHtmlPages: rootHtmlPages.length,
    appHtmlEntrypoints: appHtmlEntrypoints.length,
    codeFiles: codeFiles.length,
    sqlFiles: sqlFiles.length,
    serviceWorkers: swFiles.length,
    manifests: manifestFiles.length,
    extCounts
  },
  protectedLiveFiles: protectedStatus,
  directories: {
    services: listTop('services'),
    functions: listTop('functions'),
    components: listTop('components'),
    src: listTop('src'),
    migrations: listTop('migrations')
  },
  serviceWorkers: swFiles.sort(),
  manifests: manifestFiles.sort(),
  desktopClientFiles: desktopClientFiles.slice(0, 40),
  sqlTables,
  workerRoutes: workerRoutes.sort(),
  apiEndpointsCalled: Array.from(apiEndpointsCalled.entries())
    .map(([endpoint, set]) => ({ endpoint, callerCount: set.size, callers: Array.from(set).sort().slice(0, 10) }))
    .sort((a, b) => b.callerCount - a.callerCount),
  localStorageKeys: Array.from(localStorageKeys.entries())
    .map(([key, set]) => ({ key, fileCount: set.size, files: Array.from(set).sort().slice(0, 8) }))
    .sort((a, b) => b.fileCount - a.fileCount),
  sessionStorageKeys: Array.from(sessionStorageKeys.entries())
    .map(([key, set]) => ({ key, fileCount: set.size, files: Array.from(set).sort().slice(0, 8) }))
    .sort((a, b) => b.fileCount - a.fileCount),
  broadcastChannels: Array.from(broadcastChannels.entries())
    .map(([name, set]) => ({ name, files: Array.from(set).sort() })),
  customEvents: Array.from(customEvents.entries())
    .map(([name, set]) => ({ name, fileCount: set.size, files: Array.from(set).sort().slice(0, 8) }))
    .sort((a, b) => b.fileCount - a.fileCount)
    .slice(0, 80),
  auditAreas: auditAreasReport,
  topSharedScripts,
  pageMatrix
};

const outDir = path.join(ROOT, 'docs', 'cc-one');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'raw-inventory.json');
fs.writeFileSync(outFile, JSON.stringify(report, null, 2), 'utf8');

console.log(JSON.stringify({
  ok: true,
  outFile: 'docs/cc-one/raw-inventory.json',
  git: report.git,
  counts: report.counts,
  workerRoutesCount: report.workerRoutes.length,
  apiEndpointsCalledCount: report.apiEndpointsCalled.length,
  localStorageKeysCount: report.localStorageKeys.length,
  sessionStorageKeysCount: report.sessionStorageKeys.length,
  broadcastChannelsCount: report.broadcastChannels.length,
  customEventsCount: report.customEvents.length
}, null, 2));
