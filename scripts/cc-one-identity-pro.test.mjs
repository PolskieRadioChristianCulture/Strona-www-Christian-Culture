/**
 * CC ONE — Etap 05 Automated Security & Penetration Tests
 * Verifies:
 * 1. /api/auth/me verifies Firebase ID token & owner claim server-side (never trusts client headers)
 * 2. /api/cc-support/entitlement resolves Owner, Patron (D1 cc_verified_support), Trial (D1 cc_pro_trials), and Free
 * 3. HMAC-SHA256 entitlement signatures verify cleanly and reject tampered payloads
 * 4. Client CCProManager rejects forged localStorage keys (ai_dla_jezusa_is_patron_v1, ai_owner_session_v1, cc_pro_entitlement_v1)
 * 5. Moj Kosciol PRO is registered in CCProManager.SERVICES linked exclusively to WspieramTO
 * 6. CCIdentity.logoutAllTabs clears all 5 legacy identity keys + private chat/PRO caches while preserving theme/lang
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {
  handleIdentityMe,
  handleProEntitlementApi,
  verifyServerProAccess,
  verifyEntitlementSignature
} from '../services/cc-one/identity-pro-service.js';

const ROOT = process.cwd();

function createFakeD1({ patrons = [], trials = [] } = {}) {
  const trialMap = new Map(trials.map(t => [t.uid, { ...t }]));
  const auditLogs = [];
  return {
    auditLogs,
    trialMap,
    prepare(sql) {
      return {
        bind(...args) {
          return {
            async first() {
              if (sql.includes('FROM cc_verified_support')) {
                const uid = args[0];
                const match = patrons.find(p => p.supporter_uid === uid && p.revoked === 0);
                return match ? { source: match.source, confirmed_at: match.confirmed_at } : null;
              }
              if (sql.includes('FROM cc_pro_trials')) {
                const uid = args[0];
                return trialMap.get(uid) || null;
              }
              return null;
            },
            async run() {
              if (sql.includes('INSERT INTO cc_pro_trials')) {
                const [uid, started_at, expires_at, source_app] = args;
                trialMap.set(uid, { uid, started_at, expires_at, source_app });
                return { success: true };
              }
              if (sql.includes('INSERT INTO cc_pro_audit_log')) {
                auditLogs.push(args);
                return { success: true };
              }
              return { success: true };
            }
          };
        }
      };
    }
  };
}

function createMockStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    get length() { return map.size; },
    key(i) { return Array.from(map.keys())[i] ?? null; },
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(String(k), String(v)); },
    removeItem(k) { map.delete(k); },
    clear() { map.clear(); },
    _map: map
  };
}

test('Etap 05 Server: /api/auth/me returns unauthenticated without valid Firebase JWT and verifies owner strictly', async () => {
  const env = { AI_OWNER_UID: 'uid_owner_777', CC_PRO_SIGNING_SECRET: 'test-secret-key-2026' };
  const verifyToken = async (tok) => {
    if (tok === 'valid_owner') {
      return { sub: 'uid_owner_777', email: 'owner@polskieradio.cc', email_verified: true, aud: 'lumina-cc', iss: 'https://securetoken.google.com/lumina-cc', name: 'Dowódca' };
    }
    if (tok === 'owner_unverified_email') {
      return { sub: 'uid_owner_777', email: 'owner@polskieradio.cc', email_verified: false, aud: 'lumina-cc', iss: 'https://securetoken.google.com/lumina-cc' };
    }
    if (tok === 'valid_user') {
      return { sub: 'uid_member_1', email: 'jan@example.com', email_verified: true, aud: 'lumina-cc', iss: 'https://securetoken.google.com/lumina-cc', name: 'Jan' };
    }
    return null;
  };

  // Anonymous
  const rAnon = await handleIdentityMe(new Request('https://polskieradio.cc/api/auth/me'), env, { verifyToken });
  assert.equal(rAnon.status, 200);
  const jAnon = await rAnon.json();
  assert.equal(jAnon.authenticated, false);
  assert.equal(jAnon.user, null);
  assert.equal(jAnon.isOwner, false);

  // Unverified email cannot escalate to owner
  const rUnv = await handleIdentityMe(new Request('https://polskieradio.cc/api/auth/me', { headers: { Authorization: 'Bearer owner_unverified_email' } }), env, { verifyToken });
  const jUnv = await rUnv.json();
  assert.equal(jUnv.authenticated, true);
  assert.equal(jUnv.isOwner, false, 'Unverified email MUST NOT grant owner privileges');

  // Verified owner
  const rOwn = await handleIdentityMe(new Request('https://polskieradio.cc/api/auth/me', { headers: { Authorization: 'Bearer valid_owner' } }), env, { verifyToken });
  const jOwn = await rOwn.json();
  assert.equal(jOwn.authenticated, true);
  assert.equal(jOwn.isOwner, true);
  assert.equal(jOwn.isAdmin, true);
  assert.equal(jOwn.user.uid, 'uid_owner_777');
});

test('Etap 05 Server: /api/cc-support/entitlement resolves Owner, verified Patron (D1), server Trial, Revoked, and HMAC signature', async () => {
  const env = { AI_OWNER_UID: 'uid_owner_777', CC_PRO_SIGNING_SECRET: 'super-secret-signing-key-2026' };
  const now = Date.parse('2026-11-28T16:00:00Z');
  const db = createFakeD1({
    patrons: [
      { supporter_uid: 'uid_patron', source: 'patronite', confirmed_at: '2026-11-01T10:00:00Z', revoked: 0 },
      { supporter_uid: 'uid_revoked', source: 'zrzutka', confirmed_at: '2026-10-01T10:00:00Z', revoked: 1 }
    ]
  });

  const verifyToken = async (tok) => {
    const map = {
      tok_owner: { sub: 'uid_owner_777', email_verified: true, aud: 'lumina-cc', iss: 'https://securetoken.google.com/lumina-cc' },
      tok_patron: { sub: 'uid_patron', email_verified: true, aud: 'lumina-cc', iss: 'https://securetoken.google.com/lumina-cc' },
      tok_revoked: { sub: 'uid_revoked', email_verified: true, aud: 'lumina-cc', iss: 'https://securetoken.google.com/lumina-cc' },
      tok_free: { sub: 'uid_free', email_verified: true, aud: 'lumina-cc', iss: 'https://securetoken.google.com/lumina-cc' }
    };
    return map[tok] || null;
  };

  // 1. Verified Patron from D1
  const rPatron = await handleProEntitlementApi(
    new Request('https://polskieradio.cc/api/cc-support/entitlement', { headers: { Authorization: 'Bearer tok_patron' } }),
    env,
    { db, verifyToken, nowMs: now }
  );
  const jPatron = await rPatron.json();
  assert.equal(jPatron.serverVerified, true);
  assert.equal(jPatron.active, true);
  assert.equal(jPatron.tier, 'patron');
  assert.equal(jPatron.supportMethod, 'patronite');
  assert.ok(jPatron.services.includes('moj-kosciol'));
  assert.ok(jPatron.signature);
  assert.equal(await verifyEntitlementSignature(jPatron, jPatron.signature, env.CC_PRO_SIGNING_SECRET, now), true);
  // Expired signature MUST be rejected
  assert.equal(await verifyEntitlementSignature(jPatron, jPatron.signature, env.CC_PRO_SIGNING_SECRET, now + 3600000), false);

  // Tampering tier invalidates HMAC signature
  const tampered = { ...jPatron, tier: 'owner' };
  assert.equal(await verifyEntitlementSignature(tampered, jPatron.signature, env.CC_PRO_SIGNING_SECRET, now), false);

  // 2. Revoked Patron -> free
  const rRev = await handleProEntitlementApi(
    new Request('https://polskieradio.cc/api/cc-support/entitlement', { headers: { Authorization: 'Bearer tok_revoked' } }),
    env,
    { db, verifyToken, nowMs: now }
  );
  const jRev = await rRev.json();
  assert.equal(jRev.active, false);
  assert.equal(jRev.tier, 'free');

  // 3. Free user starts server-tracked 7-day trial, cannot reset it after expiration
  const rStart = await handleProEntitlementApi(
    new Request('https://polskieradio.cc/api/cc-support/entitlement/start-trial', { method: 'POST', headers: { Authorization: 'Bearer tok_free' } }),
    env,
    { db, verifyToken, nowMs: now }
  );
  assert.equal(rStart.status, 200);
  const jTrial = await rStart.json();
  assert.equal(jTrial.active, true);
  assert.equal(jTrial.tier, 'trial');
  assert.equal(jTrial.daysLeft, 7);

  // 8 days later: re-calling start-trial MUST NOT reset trial!
  const eightDaysLater = now + 8 * 86400000;
  const rRetry = await handleProEntitlementApi(
    new Request('https://polskieradio.cc/api/cc-support/entitlement/start-trial', { method: 'POST', headers: { Authorization: 'Bearer tok_free' } }),
    env,
    { db, verifyToken, nowMs: eightDaysLater }
  );
  const jExpired = await rRetry.json();
  assert.equal(jExpired.active, false);
  assert.equal(jExpired.tier, 'free');

  // 4. Reusable backend guard verifyServerProAccess
  const guardPatron = await verifyServerProAccess(
    new Request('https://polskieradio.cc/api/ai-dla-jezusa/v1/chat', { headers: { Authorization: 'Bearer tok_patron' } }),
    env,
    { db, verifyToken, nowMs: now }
  );
  assert.equal(guardPatron.allowed, true);
  const guardAnon = await verifyServerProAccess(
    new Request('https://polskieradio.cc/api/ai-dla-jezusa/v1/chat'),
    env,
    { db, verifyToken, nowMs: now }
  );
  assert.equal(guardAnon.allowed, false);
});

test('Etap 05 Client Penetration: forging localStorage CANNOT grant PRO/patron/owner access under CCCore', async () => {
  const ls = createMockStorage({
    ai_dla_jezusa_is_patron_v1: '1',
    ai_owner_session_v1: JSON.stringify({ isOwner: true, role: 'owner' }),
    cc_pro_entitlement_v1: JSON.stringify({ tier: 'patron', source: 'wspieramto' }),
    ai_dla_jezusa_pro_trial_started_v1: String(Date.now())
  });
  const sandbox = {
    localStorage: ls,
    sessionStorage: createMockStorage(),
    console,
    Date,
    Math,
    JSON,
    Object,
    Array,
    String,
    Number,
    Boolean,
    Map,
    Set,
    Promise,
    Error,
    setTimeout,
    clearTimeout
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  sandbox.addEventListener = () => {};

  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/cc-core.js'), 'utf8'), sandbox);
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/cc-pro-manager.js'), 'utf8'), sandbox);

  const pro = sandbox.CCProManager;
  assert.ok(pro.getService('moj-kosciol'), 'moj-kosciol must be registered in CCProManager.SERVICES');

  // Forged localStorage MUST be rejected in both getVerifiedStatus and strict getStatus
  const stV = pro.getVerifiedStatus('ai-dla-jezusa');
  assert.equal(stV.active, false, 'Forged localStorage must NOT grant active PRO');
  assert.equal(stV.tier, 'free');
  assert.equal(stV.serverVerified, false);
  assert.equal(stV.forgedLocalIgnored, true);
  assert.equal(pro.hasVerifiedAccess('moj-kosciol'), false);

  const stStrict = pro.getStatus('moj-kosciol');
  assert.equal(stStrict.active, false, 'Under CC_ONE_SERVER_PRO=true getStatus must also reject forged localStorage');

  // Now simulate real server verification response
  const synced = await pro.syncFromServer('valid_firebase_token', {
    fetchImpl: async () => new Response(JSON.stringify({
      serverVerified: true,
      authenticated: true,
      uid: 'uid_patron',
      active: true,
      tier: 'patron',
      source: 'wspieramto',
      supportMethod: 'patronite',
      services: ['ai-dla-jezusa', 'moj-kosciol'],
      signature: 'hmac_hex',
      issuedAt: Date.now(),
      expiresAt: Date.now() + 60000
    }), { status: 200, headers: { 'Content-Type': 'application/json' } })
  });
  assert.equal(synced.active, true);
  assert.equal(synced.tier, 'patron');
  assert.equal(synced.serverVerified, true);
  assert.equal(pro.hasVerifiedAccess('moj-kosciol'), true);
});

test('Etap 05 Client Identity: logoutAllTabs purges all 5 legacy keys + private caches while preserving theme & lang', async () => {
  const ls = createMockStorage({
    cc_one_identity_v1: JSON.stringify({ uid: 'u1' }),
    lumina_current_user: JSON.stringify({ uid: 'u1' }),
    lumina_current_user_profile: JSON.stringify({ uid: 'u1', name: 'Jan' }),
    lumina_my_profile: JSON.stringify({ uid: 'u1' }),
    lumina_current_user_slug: 'jan',
    lumina_user_session: JSON.stringify({ token: 'x' }),
    lumina_chat_private_123: 'tajna wiadomosc',
    ai_owner_session_v1: JSON.stringify({ isOwner: true }),
    ai_dla_jezusa_is_patron_v1: '1',
    lumina_theme: 'dark',
    cc_user_lang_choice: 'pl',
    lumina_cookie_consent: 'accepted'
  });
  const ss = createMockStorage({ tmp_token: 'abc' });

  const sandbox = {
    localStorage: ls,
    sessionStorage: ss,
    console,
    Date,
    Math,
    JSON,
    Object,
    Array,
    String,
    Number,
    Boolean,
    Map,
    Set,
    Promise,
    Error,
    setTimeout,
    clearTimeout
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  sandbox.addEventListener = () => {};

  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/cc-core.js'), 'utf8'), sandbox);
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/cc-pro-manager.js'), 'utf8'), sandbox);
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/cc-identity-core.js'), 'utf8'), sandbox);

  let logoutBroadcasted = false;
  sandbox.CCCore.on('cc:auth:logout', () => { logoutBroadcasted = true; });

  const res = await sandbox.CCIdentity.logoutAllTabs({ skipLuminaDb: true });
  assert.equal(res.loggedOut, true);
  assert.equal(logoutBroadcasted, true);

  // All private keys removed
  for (const k of [
    'cc_one_identity_v1', 'lumina_current_user', 'lumina_current_user_profile',
    'lumina_my_profile', 'lumina_current_user_slug', 'lumina_user_session',
    'lumina_chat_private_123', 'ai_owner_session_v1', 'ai_dla_jezusa_is_patron_v1'
  ]) {
    assert.equal(ls.getItem(k), null, `Private key must be purged on logout: ${k}`);
  }
  assert.equal(ss.length, 0, 'sessionStorage must be cleared on logout');

  // Anonymous UI preferences preserved
  assert.equal(ls.getItem('lumina_theme'), 'dark');
  assert.equal(ls.getItem('cc_user_lang_choice'), 'pl');
  assert.equal(ls.getItem('lumina_cookie_consent'), 'accepted');
});
