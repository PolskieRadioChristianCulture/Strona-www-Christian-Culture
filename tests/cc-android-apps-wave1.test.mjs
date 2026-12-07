import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { isPublicFile } from '../scripts/cc-release-files.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const EXPECTED_FINGERPRINT = 'D6:EE:3B:0C:28:3B:5A:BE:92:1A:F3:45:7B:D0:DA:D9:F3:89:EA:38:50:33:C3:D0:49:2C:5C:2B:33:CC:DD:92';

const WAVE1_APPS = [
  { slug: 'dobrze-ze-jestes', pkg: 'cc.polskieradio.dobrzezejestes', manifest: 'manifest-dobrze.json' },
  { slug: 'lumina', pkg: 'cc.polskieradio.lumina', manifest: 'manifest-lumina.json' },
  { slug: 'biblia-audio', pkg: 'cc.polskieradio.bibliaaudio', manifest: 'manifest-biblia-audio.json' },
  { slug: 'player', pkg: 'cc.polskieradio.player', manifest: 'manifest-player.json' },
  { slug: 'mojabiblia', pkg: 'cc.polskieradio.mojabiblia', manifest: 'manifest-mojabiblia.json' },
  { slug: 'holos', pkg: 'cc.polskieradio.holos', manifest: 'manifest-holos.json' }
];

test('Wave 1 Android APKs, SHA-256, icons, landing pages & manifests meet FULL PREMIUM & Zero-QA contract', () => {
  const assetlinks = JSON.parse(fs.readFileSync(path.join(ROOT, '.well-known/assetlinks.json'), 'utf8'));

  for (const app of WAVE1_APPS) {
    const verRel = `aplikacje/${app.slug}/version.json`;
    const landingRel = `aplikacje/${app.slug}/index.html`;
    const icon192Rel = `aplikacje/${app.slug}/icon-192.png`;
    const icon512Rel = `aplikacje/${app.slug}/icon-512.png`;
    const iconMaskRel = `aplikacje/${app.slug}/icon-maskable-512.png`;

    for (const rel of [verRel, landingRel, icon192Rel, icon512Rel, iconMaskRel, app.manifest]) {
      assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing file: ${rel}`);
      assert.equal(isPublicFile(rel), true, `Must be included in release: ${rel}`);
    }

    const ver = JSON.parse(fs.readFileSync(path.join(ROOT, verRel), 'utf8'));
    assert.equal(ver.package, app.pkg);
    assert.equal(ver.versionName, '2.0.0');
    assert.equal(ver.versionCode, 20);

    const apkRel = `aplikacje/${app.slug}/${ver.apkFile}`;
    assert.ok(fs.existsSync(path.join(ROOT, apkRel)), `Missing APK: ${apkRel}`);
    assert.equal(isPublicFile(apkRel), true, `APK must pass isPublicFile: ${apkRel}`);

    const apkBuf = fs.readFileSync(path.join(ROOT, apkRel));
    assert.equal(apkBuf.length, ver.sizeBytes, `${apkRel} byte size mismatch`);
    const actualSha = crypto.createHash('sha256').update(apkBuf).digest('hex');
    assert.equal(actualSha, ver.sha256, `${apkRel} SHA-256 mismatch`);

    // Check ZIP APK header & AndroidManifest.xml + RSA/DSA/EC signature entry inside APK
    assert.equal(apkBuf[0], 0x50);
    assert.equal(apkBuf[1], 0x4b);
    assert.ok(apkBuf.includes(Buffer.from('AndroidManifest.xml')), `${apkRel} missing AndroidManifest.xml`);
    assert.ok(apkBuf.includes(Buffer.from('META-INF/')), `${apkRel} missing signing META-INF`);

    // Check Digital Asset Links entry
    const dal = assetlinks.find((x) => x?.target?.package_name === app.pkg);
    assert.ok(dal, `Missing assetlinks.json entry for ${app.pkg}`);
    assert.deepEqual(dal.target.sha256_cert_fingerprints, [EXPECTED_FINGERPRINT]);

    // Check landing page hygiene
    const landingHtml = fs.readFileSync(path.join(ROOT, landingRel), 'utf8');
    assert.ok(landingHtml.includes(`/aplikacje/${app.slug}/${ver.apkFile}`));
    assert.ok(landingHtml.includes(`/${app.manifest}`));
    assert.doesNotMatch(landingHtml, /[✝†✟✠✚➕]/u, `No cross symbols in ${landingRel}`);
    assert.doesNotMatch(landingHtml, /Mission\s*Control/i, `No Mission Control in ${landingRel}`);
    const visibleText = landingHtml.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
    assert.doesNotMatch(visibleText, /\blive\b|na żywo|on air/i, `No forbidden LIVE claim in ${landingRel}`);
  }
});

test('Dobrze, że jesteś web app (/dobrze-ze-jestes/) & PWA manifests are valid and free of forbidden tokens', () => {
  const dzjHtml = fs.readFileSync(path.join(ROOT, 'dobrze-ze-jestes/index.html'), 'utf8');
  assert.ok(fs.existsSync(path.join(ROOT, 'dobrze-ze-jestes/sw.js')));
  assert.equal(isPublicFile('dobrze-ze-jestes/index.html'), true);
  assert.equal(isPublicFile('dobrze-ze-jestes/sw.js'), true);
  assert.ok(dzjHtml.includes('/manifest-dobrze.json'));
  assert.ok(dzjHtml.includes('/rozwazania_baza.json'));
  assert.doesNotMatch(dzjHtml, /[✝†✟✠✚➕]/u);
  assert.doesNotMatch(dzjHtml, /Mission\s*Control/i);

  for (const app of WAVE1_APPS) {
    const mf = JSON.parse(fs.readFileSync(path.join(ROOT, app.manifest), 'utf8'));
    assert.ok(mf.name && mf.short_name && mf.start_url);
    assert.ok(Array.isArray(mf.icons) && mf.icons.length >= 3);
    for (const ic of mf.icons) {
      const p = ic.src.replace(/^\//, '');
      assert.ok(fs.existsSync(path.join(ROOT, p)), `Manifest icon missing: ${ic.src} in ${app.manifest}`);
    }
  }
});
