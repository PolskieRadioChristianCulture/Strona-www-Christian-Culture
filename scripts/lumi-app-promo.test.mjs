// LUMI MESS Android: baner „Zainstaluj”, okienko „Dostępna nowa wersja”, spójność wydania (@007, L0 30.11.2026).
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { Window } from 'happy-dom';

const SRC = fs.readFileSync('components/lumi-app-promo.js', 'utf8');
const version = JSON.parse(fs.readFileSync('aplikacje/lumi-mess/version.json', 'utf8'));
const ANDROID = 'Mozilla/5.0 (Linux; Android 16; SM-S908B) AppleWebKit/537.36 Chrome/158.0 Mobile Safari/537.36';
const DESKTOP = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/158.0 Safari/537.36';
const windows = [];
after(async () => { for (const w of windows) await w.happyDOM.close(); });

function load() {
  const win = new Window({ url: 'https://polskieradio.cc/mess', settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true } });
  windows.push(win);
  win.__lumiAppPromoTest = true;
  vm.runInContext(SRC, vm.createContext(win));
  return { win, api: win.LumiAppPromo };
}

function memStore() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
const env = (o = {}) => ({ search: '', referrer: '', userAgent: ANDROID, localStorage: memStore(), sessionStorage: memStore(), now: Date.now(), ...o });

test('wersja aplikacji z adresu startowego: 1.0.0 → 1, 1.0.1 → 2, 1.0.2+ → app_v', () => {
  const { api } = load();
  assert.equal(api.appVersionFromUrl('?source=lumi_android'), 1);
  assert.equal(api.appVersionFromUrl('?room=public&source=lumi_android'), 2);
  assert.equal(api.appVersionFromUrl('?room=public&source=lumi_android&app_v=3'), 3);
  assert.equal(api.appVersionFromUrl('?room=public'), null);
});

test('baner: tylko Android w przeglądarce, nie po otwarciu aplikacji, nie przez 30 dni po zamknięciu', () => {
  const { api } = load();
  const e = env();
  assert.equal(api.shouldShowBanner(api.detect(e), e), true);
  const desk = env({ userAgent: DESKTOP });
  assert.equal(api.shouldShowBanner(api.detect(desk), desk), false);
  // aplikacja otwarta na tym telefonie (TWA dzieli pamięć z Chrome) → w przeglądarce baneru już nie ma
  const shared = env({ search: '?room=public&source=lumi_android&app_v=3' });
  api.detect(shared);
  const browserLater = { ...shared, search: '', sessionStorage: memStore() };
  assert.equal(api.shouldShowBanner(api.detect(browserLater), browserLater), false);
  const dismissed = env();
  dismissed.localStorage.setItem('lumi_app_banner_dismissed_at', String(Date.now() - 2 * 86400000));
  assert.equal(api.shouldShowBanner(api.detect(dismissed), dismissed), false);
});

test('okienko aktualizacji: tylko w aplikacji ze starszą wersją; „Później” odkłada o 24 h', () => {
  const { api } = load();
  const latest = { versionCode: 3, versionName: '1.0.2', apk: '/aplikacje/lumi-mess/LUMI-MESS-1.0.2.apk' };
  const old = env({ search: '?room=public&source=lumi_android' });
  const s = api.detect(old);
  assert.equal(s.inApp, true);
  assert.equal(s.appVersion, 2);
  assert.equal(api.shouldShowUpdate(s, latest, old), true);
  old.localStorage.setItem('lumi_app_update_later', JSON.stringify({ vc: 3, at: Date.now() }));
  assert.equal(api.shouldShowUpdate(s, latest, old), false);
  const fresh = env({ search: '?room=public&source=lumi_android&app_v=3' });
  assert.equal(api.shouldShowUpdate(api.detect(fresh), latest, fresh), false);
  const browser = env();
  assert.equal(api.shouldShowUpdate(api.detect(browser), latest, browser), false);
});

test('baner i okienko: przyciski pobierają APK, cele dotyku min. 44 px, bez wstrzyknięcia HTML', () => {
  const { win, api } = load();
  const e = env({ localStorage: win.localStorage });
  const banner = api.renderBanner(win.document, version, e);
  // lumi-standalone.css chowa elementy <body> poza wyjątkami (m.in. [role="dialog"]) — baner musi być widoczny
  assert.equal(banner.getAttribute('role'), 'dialog');
  assert.equal(banner.getAttribute('aria-modal'), 'false');
  const go = banner.querySelector('a.lap-go');
  assert.equal(go.getAttribute('href'), version.apk);
  assert.ok(go.hasAttribute('download'));
  banner.querySelector('.lap-x').click();
  assert.equal(win.document.getElementById('lumiAppPromo'), null);
  assert.ok(win.localStorage.getItem('lumi_app_banner_dismissed_at'));
  const dlg = api.renderUpdate(win.document, { ...version, notes: '<img src=x onerror=alert(1)>' }, e);
  assert.equal(dlg.getAttribute('role'), 'dialog');
  assert.equal(dlg.querySelector('a.lau-go').getAttribute('href'), version.apk);
  assert.equal(dlg.querySelector('img[src="x"]'), null);
  dlg.querySelector('.lau-later').click();
  assert.equal(win.document.getElementById('lumiAppUpdate'), null);
  const css = win.document.getElementById('lumiAppPromoCss').textContent;
  assert.match(css, /a\.lap-go\{[^}]*min-height:44px/);
  assert.match(css, /button\.lap-x\{min-width:44px;min-height:44px/);
  assert.match(css, /a\.lau-go\{[^}]*min-height:48px/);
});

test('wydanie: version.json zgadza się z plikiem APK, stroną i nagłówkami', () => {
  const apkPath = version.apk.replace(/^\//, '');
  assert.ok(fs.existsSync(apkPath), `brak ${apkPath}`);
  const buf = fs.readFileSync(apkPath);
  assert.equal(buf.length, version.sizeBytes);
  assert.equal(crypto.createHash('sha256').update(buf).digest('hex'), version.sha256);
  assert.equal(buf.subarray(0, 2).toString('latin1'), 'PK', 'APK to archiwum ZIP');
  assert.match(version.apk, new RegExp(`LUMI-MESS-${version.versionName.replace(/\./g, '\\.')}\\.apk$`));
  assert.equal(version.package, 'cc.polskieradio.lumimess');
  const page = fs.readFileSync('aplikacje/lumi-mess/index.html', 'utf8');
  assert.ok(page.includes(`href="${version.apk}"`), 'przycisk strony wskazuje bieżący APK');
  assert.ok(page.includes(version.sha256), 'strona pokazuje bieżącą sumę SHA-256');
  assert.match(page, /G-Y4EFTVBPE3/);
  const headers = fs.readFileSync('_headers', 'utf8');
  assert.match(headers, /\/aplikacje\/lumi-mess\/version\.json\s+Cache-Control: no-cache, no-store, must-revalidate/);
  assert.match(headers, /\/aplikacje\/lumi-mess\/\*\.apk\s+Content-Type: application\/vnd\.android\.package-archive/);
  assert.match(fs.readFileSync('scripts/lumi-page.mjs', 'utf8'), /\/components\/lumi-app-promo\.js\?v=/);
});
