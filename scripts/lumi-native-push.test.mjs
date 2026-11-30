// LUMI MESS 1.1.0: token powiadomień aplikacji Android zapisany przy koncie, bez dubli z przeglądarką (@007, L0 30.11.2026).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

globalThis.__lumiNativePushTest = true;
await import('../components/lumi-native-push.js');
const api = globalThis.LumiNativePush;

function mem(init = {}) { const m = new Map(Object.entries(init)); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; }

test('zapis tokenu aplikacji + oznaczenie tokenu przeglądarki jako zastąpionego', async () => {
  const calls = [];
  const env = {
    sessionStorage: mem({ lumi_native_fcm: 'NATIVE:token-abc_123' }),
    localStorage: mem({ lumina_fcm_token: 'WEB:token-xyz', lumina_current_user_slug: 'anna' }),
    fetch: async (url, opts) => { calls.push({ url, body: JSON.parse(opts.body), auth: opts.headers.authorization }); return { ok: true }; },
    now: () => 1_000_000,
    appVersion: '4',
    getUser: async () => ({ uid: 'UID1', isAnonymous: false, getIdToken: async () => 'ID' }),
  };
  assert.equal(await api.register(env), 'saved');
  assert.equal(calls.length, 2);
  assert.match(calls[0].url, /LuminaDeviceTokens\/NATIVEtoken-abc_123\?/);
  assert.equal(calls[0].body.fields.platform.stringValue, 'android_native');
  assert.equal(calls[0].body.fields.uid.stringValue, 'UID1');
  assert.equal(calls[0].body.fields.enabled.booleanValue, true);
  assert.equal(calls[0].auth, 'Bearer ID');
  assert.match(calls[1].url, /LuminaDeviceTokens\/WEBtoken-xyz\?updateMask\.fieldPaths=uid&updateMask\.fieldPaths=nativeApp/);
  assert.equal(calls[1].body.fields.nativeApp.booleanValue, true);
  assert.equal(await api.register(env), 'fresh', 'raz na dobę wystarczy');
  assert.equal(calls.length, 2);
});

test('bez logowania lub bez tokenu nic nie zapisuje', async () => {
  const base = { localStorage: mem(), fetch: async () => { throw new Error('nie powinno'); }, now: () => 1, appVersion: '' };
  assert.equal(await api.register({ ...base, sessionStorage: mem(), getUser: async () => null }), 'no_token');
  assert.equal(await api.register({ ...base, sessionStorage: mem({ lumi_native_fcm: 't' }), getUser: async () => ({ isAnonymous: true }) }), 'no_user');
});

test('/mess: token z fragmentu adresu trafia do sesji, a adres jest czyszczony; skrypt podpięty', () => {
  const page = fs.readFileSync('scripts/lumi-page.mjs', 'utf8');
  assert.match(page, /lumi_native=\(\[\^&\]\+\)/);
  assert.match(page, /history\.replaceState\(history\.state, '', location\.pathname \+ location\.search\)/);
  assert.match(page, /\/components\/lumi-native-push\.js\?v=\d+_\d+/);
  const worker = fs.readFileSync('cloudflare-worker/lumina-push/src/index.js', 'utf8');
  assert.match(worker, /doc\.nativeApp !== true/);
});
