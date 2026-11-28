/**
 * CC ONE — Etap 05: Server-Side Identity & WspieramTO PRO Entitlement Authority
 *
 * Security invariants:
 * 1. NEVER trusts localStorage, request body tier claims, or client headers for PRO/owner status.
 * 2. Identity is derived ONLY from verified Firebase ID Token (project lumina-cc).
 * 3. Owner status requires env.AI_OWNER_UID match + email_verified === true.
 * 4. Patron status requires non-revoked record in D1 `cc_verified_support`.
 * 5. 7-day PRO trial is tracked server-side in D1 `cc_pro_trials` per UID.
 * 6. Issues HMAC-SHA256 signed short-lived entitlement proof (15 min TTL) via Web Crypto API.
 */

export const PRO_TRIAL_DAYS = 7;
export const ENTITLEMENT_TTL_SEC = 900; // 15 minutes

export const PRO_SERVICE_IDS = Object.freeze([
  'ai-dla-jezusa',
  'cc-connect',
  'cc-bible-scholar',
  'mojabiblia',
  'akademia',
  'cc-studio',
  'player',
  'lumina',
  'moj-kosciol'
]);

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Vary': 'Authorization, Cookie'
    }
  });
}

export function extractBearerOrSessionToken(request) {
  const auth = request.headers.get('Authorization') || '';
  if (auth.startsWith('Bearer ')) {
    const tok = auth.slice(7).trim();
    if (tok) return tok;
  }
  const cookie = request.headers.get('Cookie') || '';
  const match = cookie.match(/(?:^|;\s*)__session=([^;]+)/);
  if (match && match[1]) {
    try {
      return decodeURIComponent(match[1]).trim();
    } catch {
      return match[1].trim();
    }
  }
  return '';
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function signEntitlementPayload(payload, secret) {
  if (!secret || typeof secret !== 'string') return null;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const canonical = JSON.stringify({
    uid: payload.uid,
    tier: payload.tier,
    active: payload.active,
    source: payload.source,
    issuedAt: payload.issuedAt,
    expiresAt: payload.expiresAt
  });
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(canonical));
  return toHex(sig);
}

export async function verifyEntitlementSignature(payload, signature, secret, nowMs = Date.now()) {
  if (!payload || !signature || !secret) return false;
  if (typeof payload.expiresAt === 'number' && nowMs > payload.expiresAt) return false;
  const expected = await signEntitlementPayload(payload, secret);
  if (!expected || expected.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  }
  return diff === 0;
}

export async function resolveVerifiedIdentity(request, env, deps = {}) {
  const verifyToken = deps.verifyToken;
  if (typeof verifyToken !== 'function') {
    return { authenticated: false, user: null, isOwner: false };
  }
  const token = extractBearerOrSessionToken(request);
  if (!token) {
    return { authenticated: false, user: null, isOwner: false };
  }
  let payload = null;
  try {
    payload = await verifyToken(token);
  } catch {
    payload = null;
  }
  if (!payload || typeof payload.sub !== 'string' || !payload.sub.trim()) {
    return { authenticated: false, user: null, isOwner: false };
  }
  const ownerUid = typeof env?.AI_OWNER_UID === 'string' ? env.AI_OWNER_UID.trim() : '';
  const isOwner = Boolean(
    ownerUid &&
    payload.sub === ownerUid &&
    payload.email_verified === true &&
    (!payload.aud || payload.aud === 'lumina-cc') &&
    (!payload.iss || payload.iss === 'https://securetoken.google.com/lumina-cc')
  );

  return {
    authenticated: true,
    isOwner,
    user: {
      uid: payload.sub,
      email: typeof payload.email === 'string' ? payload.email : '',
      emailVerified: payload.email_verified === true,
      name: typeof payload.name === 'string' ? payload.name : '',
      picture: typeof payload.picture === 'string' ? payload.picture : ''
    }
  };
}

export async function handleIdentityMe(request, env, deps = {}) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }
  const identity = await resolveVerifiedIdentity(request, env, deps);
  return jsonResponse({
    authenticated: identity.authenticated,
    user: identity.user,
    isOwner: identity.isOwner,
    isAdmin: identity.isOwner,
    firebaseAdminReady: true
  }, 200);
}

export async function resolveServerEntitlement(identity, env, db, nowMs = Date.now()) {
  const issuedAt = nowMs;
  const expiresAt = nowMs + ENTITLEMENT_TTL_SEC * 1000;
  const signingSecret = (env && (env.CC_PRO_SIGNING_SECRET || env.AI_OWNER_UID)) || '';

  const buildResult = async (fields) => {
    const base = {
      serverVerified: true,
      authenticated: Boolean(identity && identity.authenticated),
      uid: identity?.user?.uid || null,
      active: Boolean(fields.active),
      tier: fields.tier,
      source: fields.source,
      supportMethod: fields.supportMethod || null,
      confirmedAt: fields.confirmedAt || null,
      daysLeft: typeof fields.daysLeft === 'number' ? fields.daysLeft : null,
      trialExpiresAt: fields.trialExpiresAt || null,
      services: fields.active ? [...PRO_SERVICE_IDS] : [],
      servicesCount: PRO_SERVICE_IDS.length,
      supportUrl: '/wspieramto',
      panelUrl: '/wspieramto/panel',
      issuedAt,
      expiresAt
    };
    base.signature = signingSecret ? await signEntitlementPayload(base, signingSecret) : null;
    return base;
  };

  if (!identity || !identity.authenticated || !identity.user?.uid) {
    return buildResult({
      active: false,
      tier: 'free',
      source: 'unauthenticated',
      daysLeft: 0
    });
  }

  // 1. Server-verified Owner
  if (identity.isOwner) {
    return buildResult({
      active: true,
      tier: 'owner',
      source: 'owner',
      supportMethod: 'owner',
      daysLeft: null
    });
  }

  const uid = identity.user.uid;

  // 2. Server-verified Patron from D1 `cc_verified_support`
  if (db) {
    try {
      const patronRow = await db.prepare(`
        SELECT source, confirmed_at
        FROM cc_verified_support
        WHERE supporter_uid = ? AND revoked = 0
        ORDER BY confirmed_at DESC
        LIMIT 1
      `).bind(uid).first();

      if (patronRow && patronRow.source) {
        return buildResult({
          active: true,
          tier: 'patron',
          source: 'wspieramto',
          supportMethod: patronRow.source,
          confirmedAt: patronRow.confirmed_at || null,
          daysLeft: null
        });
      }
    } catch {
      // Table not yet initialized — fail closed (never grant patron on DB error)
    }

    // 3. Server-tracked 7-day Trial from D1 `cc_pro_trials`
    try {
      const trialRow = await db.prepare(`
        SELECT started_at, expires_at
        FROM cc_pro_trials
        WHERE uid = ?
        LIMIT 1
      `).bind(uid).first();

      if (trialRow && trialRow.expires_at) {
        const expMs = Date.parse(trialRow.expires_at);
        if (Number.isFinite(expMs) && expMs > nowMs) {
          const daysLeft = Math.max(1, Math.min(PRO_TRIAL_DAYS, Math.ceil((expMs - nowMs) / 86400000)));
          return buildResult({
            active: true,
            tier: 'trial',
            source: 'server_trial',
            daysLeft,
            trialExpiresAt: trialRow.expires_at
          });
        }
      }
    } catch {
      // Fail closed if trial table missing
    }
  }

  // 4. Default: free (server-verified)
  return buildResult({
    active: false,
    tier: 'free',
    source: 'none',
    daysLeft: 0
  });
}

export async function handleProEntitlementApi(request, env, deps = {}) {
  const url = new URL(request.url);
  const db = deps.db || env?.CC_SUPPORT_DB || env?.milion_db || null;
  const nowMs = typeof deps.nowMs === 'number' ? deps.nowMs : Date.now();
  const identity = await resolveVerifiedIdentity(request, env, deps);

  if (url.pathname === '/api/cc-support/entitlement' && request.method === 'GET') {
    const entitlement = await resolveServerEntitlement(identity, env, db, nowMs);
    return jsonResponse(entitlement, 200);
  }

  if (url.pathname === '/api/cc-support/entitlement/start-trial' && request.method === 'POST') {
    if (!identity.authenticated || !identity.user?.uid) {
      return jsonResponse({ error: 'Authentication required to start PRO trial', authenticated: false }, 401);
    }
    if (!db) {
      return jsonResponse({ error: 'Entitlement database unavailable' }, 503);
    }
    const uid = identity.user.uid;
    try {
      const existing = await db.prepare('SELECT started_at, expires_at FROM cc_pro_trials WHERE uid = ? LIMIT 1')
        .bind(uid)
        .first();
      if (!existing) {
        const startedAt = new Date(nowMs).toISOString();
        const expiresAt = new Date(nowMs + PRO_TRIAL_DAYS * 86400000).toISOString();
        await db.prepare('INSERT INTO cc_pro_trials (uid, started_at, expires_at, source_app) VALUES (?, ?, ?, ?)')
          .bind(uid, startedAt, expiresAt, 'wspieramto')
          .run();
        try {
          await db.prepare('INSERT INTO cc_pro_audit_log (uid, action, tier, source, created_at) VALUES (?, ?, ?, ?, ?)')
            .bind(uid, 'trial_started', 'trial', 'server_trial', startedAt)
            .run();
        } catch {}
      }
    } catch {
      return jsonResponse({ error: 'Trial persistence unavailable' }, 503);
    }
    const entitlement = await resolveServerEntitlement(identity, env, db, nowMs);
    return jsonResponse(entitlement, 200);
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}

/**
 * Reusable server-side guard for backend services (AI PRO, Scholar PRO, Moj Kosciol PRO).
 */
export async function verifyServerProAccess(request, env, deps = {}) {
  const db = deps.db || env?.CC_SUPPORT_DB || env?.milion_db || null;
  const identity = await resolveVerifiedIdentity(request, env, deps);
  const entitlement = await resolveServerEntitlement(identity, env, db, deps.nowMs);
  return {
    allowed: entitlement.active === true,
    identity,
    entitlement
  };
}
