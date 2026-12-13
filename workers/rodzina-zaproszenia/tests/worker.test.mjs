import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  verifyFirebaseIdToken, handleSend, buildInviteEmail, sha256Hex, dayKey,
  _resetJwksCache,
} from '../src/index.js';

const b64url = (buf) => Buffer.from(buf).toString('base64url');
const PROJECT = 'lumina-cc';
const NOW = Date.parse('2026-12-13T18:00:00Z');

async function makeKeys() {
  const pair = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true, ['sign', 'verify']);
  const jwk = await crypto.subtle.exportKey('jwk', pair.publicKey);
  return { pair, jwk: { ...jwk, kid: 'test-kid', alg: 'RS256', use: 'sig' } };
}
async function signToken(pair, payload, header = {}) {
  const h = b64url(JSON.stringify({ alg: 'RS256', kid: 'test-kid', typ: 'JWT', ...header }));
  const p = b64url(JSON.stringify(payload));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', pair.privateKey,
    new TextEncoder().encode(`${h}.${p}`));
  return `${h}.${p}.${b64url(sig)}`;
}
const basePayload = (over = {}) => ({
  iss: `https://securetoken.google.com/${PROJECT}`, aud: PROJECT,
  sub: 'owner-uid', email: 'czarek@example.pl', email_verified: true, name: 'Czarek',
  iat: Math.floor(NOW / 1000) - 60, auth_time: Math.floor(NOW / 1000) - 60,
  exp: Math.floor(NOW / 1000) + 3600,
  firebase: { sign_in_provider: 'google.com' }, ...over,
});
const jwksFetch = (jwk) => async (url) => {
  assert.match(String(url), /securetoken/);
  return new Response(JSON.stringify({ keys: [jwk] }),
    { headers: { 'cache-control': 'public, max-age=3600' } });
};

test('token ID: poprawny przechodzi, zły aud/iss/podpis/termin odrzucone', async () => {
  const { pair, jwk } = await makeKeys();
  _resetJwksCache();
  const good = await signToken(pair, basePayload());
  const payload = await verifyFirebaseIdToken(good, PROJECT,
    { fetchFn: jwksFetch(jwk), nowMs: NOW });
  assert.equal(payload.sub, 'owner-uid');

  for (const [over, reason] of [
    [{ aud: 'inny-projekt' }, 'bad-aud'],
    [{ iss: 'https://securetoken.google.com/inny' }, 'bad-iss'],
    [{ exp: Math.floor(NOW / 1000) - 1 }, 'expired'],
    [{ firebase: { sign_in_provider: 'anonymous' } }, 'anonymous'],
  ]) {
    _resetJwksCache();
    const bad = await signToken(pair, basePayload(over));
    await assert.rejects(
      verifyFirebaseIdToken(bad, PROJECT, { fetchFn: jwksFetch(jwk), nowMs: NOW }),
      new RegExp(reason));
  }
  _resetJwksCache();
  const tampered = good.slice(0, -2) + (good.endsWith('AA') ? 'BB' : 'AA');
  await assert.rejects(
    verifyFirebaseIdToken(tampered, PROJECT, { fetchFn: jwksFetch(jwk), nowMs: NOW }),
    /bad-signature/);
});

test('treść e-maila: przycisk DołączamTO, termin, sanityzacja', () => {
  const mail = buildInviteEmail({
    inviterName: 'Czarek<script>', familyName: 'Rogowscy',
    inviteUrl: 'https://polskieradio.cc/rodzina/?zaproszenie=abc',
    expiresAtMs: NOW + 7 * 86400000,
  });
  assert.match(mail.subject, /zaprasza Cię do Rodziny Christian Culture/);
  assert.match(mail.html, /DołączamTO/);
  assert.doesNotMatch(mail.html, /<script>/);
  assert.match(mail.text, /wspieramTO · udostępniamTO/);
});

test('dayKey: strefa Europe/Warsaw', () => {
  assert.equal(dayKey(Date.parse('2026-12-13T23:30:00Z')), '2026-12-14');
});

const fsDoc = (fields) => new Response(JSON.stringify({
  fields: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k,
    typeof v === 'string' ? { stringValue: v }
      : typeof v === 'number' ? { timestampValue: new Date(v).toISOString() }
        : { nullValue: null }])),
}), { status: 200 });

async function sendScenario({ inviteOver = {}, roomOver = {}, kv = {}, resendStatus = 200 } = {}) {
  const { pair, jwk } = await makeKeys();
  _resetJwksCache();
  const token = 'A'.repeat(43);
  const invite = {
    email: 'zona@example.pl', tokenHash: await sha256Hex(token), status: 'pending',
    expiresAt: NOW + 7 * 86400000, invitedByName: 'Czarek', familyName: 'Rogowscy',
    deliveryStatus: 'queued', ...inviteOver,
  };
  const room = { ownerUid: 'owner-uid', status: 'active', name: 'Rogowscy', ...roomOver };
  const store = new Map(Object.entries(kv));
  const sent = [];
  const fetchFn = async (url, opts = {}) => {
    const u = String(url);
    if (u.includes('securetoken')) return jwksFetch(jwk)(url);
    if (u.includes('/family_invites/')) return fsDoc(invite);
    if (u.includes('lumina_family_rooms/')) return fsDoc(room);
    if (u.includes('api.resend.com')) {
      sent.push({ headers: opts.headers, body: JSON.parse(opts.body) });
      return new Response(JSON.stringify({ id: 're_1' }), { status: resendStatus });
    }
    throw new Error(`nieoczekiwany fetch: ${u}`);
  };
  const env = {
    EMAIL_ENABLED: 'true', FIREBASE_PROJECT_ID: PROJECT, RESEND_API_KEY: 'test-key',
    INVITE_KV: {
      get: async (k) => store.get(k) ?? null,
      put: async (k, v) => store.set(k, v),
    },
  };
  const idToken = await signToken(pair, basePayload());
  const request = new Request('https://polskieradio.cc/api/rodzina-zaproszenia/send', {
    method: 'POST',
    headers: { authorization: `Bearer ${idToken}`, 'content-type': 'application/json' },
    body: JSON.stringify({ roomId: 'owner-uid', inviteId: 'inv1', token }),
  });
  const res = await handleSend(request, env, { fetchFn, nowMs: NOW });
  return { res, body: await res.json(), sent, store };
}

test('wysyłka: szczęśliwa ścieżka, liczniki KV rosną', async () => {
  const { res, body, sent, store } = await sendScenario();
  assert.equal(res.status, 200);
  assert.equal(body.status, 'sent');
  assert.equal(sent.length, 1);
  assert.deepEqual(sent[0].body.to, ['zona@example.pl']);
  assert.match(sent[0].body.html, /DołączamTO/);
  assert.equal(store.get(`global:${dayKey(NOW)}`), '1');
});

test('wysyłka: nie-właściciel, zły token, wygasłe, limity dzienne', async () => {
  let r = await sendScenario({ roomOver: { ownerUid: 'ktos-inny' } });
  assert.equal(r.body.error.reason, 'not-owner');
  assert.equal(r.sent.length, 0);

  r = await sendScenario({ inviteOver: { tokenHash: 'f'.repeat(64) } });
  assert.equal(r.body.error.reason, 'not-found');

  r = await sendScenario({ inviteOver: { expiresAt: NOW - 1000 } });
  assert.equal(r.body.error.reason, 'expired');

  r = await sendScenario({ kv: { [`family:owner-uid:${dayKey(NOW)}`]: '20' } });
  assert.equal(r.body.error.reason, 'daily-limit');

  r = await sendScenario({ kv: { [`global:${dayKey(NOW)}`]: '100' } });
  assert.equal(r.body.error.reason, 'rate-limited');

  r = await sendScenario({
    inviteOver: { deliveryStatus: 'sent', lastSentAt: NOW - 10 * 60000 },
  });
  assert.equal(r.body.error.reason, 'resend-too-soon');

  r = await sendScenario({ resendStatus: 422 });
  assert.equal(r.body.error.reason, 'bounced');
});
