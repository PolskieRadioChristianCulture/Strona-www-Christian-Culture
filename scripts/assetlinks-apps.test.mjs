// Digital Asset Links: aplikacje Android powiązane z polskieradio.cc (@007, L0 30.11.2026).
// Usunięcie lub zmiana wpisu wyłącza pełny ekran (TWA) i otwieranie linków w aplikacji.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { isPublicFile } from './cc-release-files.mjs';

const FILE = '.well-known/assetlinks.json';
const APPS = {
  'com.aistudio.cclight.fkcjxp': '33:A0:0A:B4:2D:CE:25:B1:D0:AF:0E:05:58:37:D4:5E:B5:0E:13:CF:E8:DB:E6:11:1C:7A:81:B0:F9:DB:D6:A6',
  'pl.cclite.app': '4E:96:85:B4:11:49:9D:9F:3F:16:7A:8B:3C:0E:3B:76:22:E0:D0:97:70:60:E4:0B:29:78:0B:B2:39:C4:91:DD',
  // LUMI MESS (TWA) — klucz lokalnie w %USERPROFILE%\.cc-keys\lumi-mess-android
  'cc.polskieradio.lumimess': 'D6:EE:3B:0C:28:3B:5A:BE:92:1A:F3:45:7B:D0:DA:D9:F3:89:EA:38:50:33:C3:D0:49:2C:5C:2B:33:CC:DD:92',
  // Bliżej Boga 2027 Organizer (TWA) — klucz lokalnie w %USERPROFILE%\.cc-keys\lumi-mess-android
  'cc.polskieradio.organizer': 'D6:EE:3B:0C:28:3B:5A:BE:92:1A:F3:45:7B:D0:DA:D9:F3:89:EA:38:50:33:C3:D0:49:2C:5C:2B:33:CC:DD:92',
  // Fala 1 reaktywacji aplikacji Android CC (TWA v2.0.0)
  'cc.polskieradio.dobrzezejestes': 'D6:EE:3B:0C:28:3B:5A:BE:92:1A:F3:45:7B:D0:DA:D9:F3:89:EA:38:50:33:C3:D0:49:2C:5C:2B:33:CC:DD:92',
  'cc.polskieradio.lumina': 'D6:EE:3B:0C:28:3B:5A:BE:92:1A:F3:45:7B:D0:DA:D9:F3:89:EA:38:50:33:C3:D0:49:2C:5C:2B:33:CC:DD:92',
  'cc.polskieradio.bibliaaudio': 'D6:EE:3B:0C:28:3B:5A:BE:92:1A:F3:45:7B:D0:DA:D9:F3:89:EA:38:50:33:C3:D0:49:2C:5C:2B:33:CC:DD:92',
  'cc.polskieradio.player': 'D6:EE:3B:0C:28:3B:5A:BE:92:1A:F3:45:7B:D0:DA:D9:F3:89:EA:38:50:33:C3:D0:49:2C:5C:2B:33:CC:DD:92',
  'cc.polskieradio.mojabiblia': 'D6:EE:3B:0C:28:3B:5A:BE:92:1A:F3:45:7B:D0:DA:D9:F3:89:EA:38:50:33:C3:D0:49:2C:5C:2B:33:CC:DD:92',
  'cc.polskieradio.holos': 'D6:EE:3B:0C:28:3B:5A:BE:92:1A:F3:45:7B:D0:DA:D9:F3:89:EA:38:50:33:C3:D0:49:2C:5C:2B:33:CC:DD:92',
};

test('assetlinks.json: poprawny JSON z wpisami wszystkich aplikacji Android CC', () => {
  const list = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  assert.ok(Array.isArray(list));
  for (const [pkg, fp] of Object.entries(APPS)) {
    const entry = list.find((e) => e?.target?.package_name === pkg);
    assert.ok(entry, `brak wpisu ${pkg}`);
    assert.equal(entry.target.namespace, 'android_app');
    assert.ok(entry.relation.includes('delegate_permission/common.handle_all_urls'), `${pkg}: handle_all_urls`);
    assert.deepEqual(entry.target.sha256_cert_fingerprints, [fp], `${pkg}: odcisk klucza`);
  }
  for (const e of list) {
    for (const fp of e.target.sha256_cert_fingerprints) assert.match(fp, /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
  }
});

test('assetlinks.json trafia do paczki wydania', () => {
  assert.equal(isPublicFile(FILE), true);
});
