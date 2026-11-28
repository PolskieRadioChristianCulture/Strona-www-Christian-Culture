/**
 * CC ONE — Etap 04: AI dla Jezusa Everywhere — Cloud Conversation Sync & Privacy Gate
 *
 * Security & Privacy Invariants:
 * 1. Strictly requires verified Firebase Auth UID (`verifyToken`); every read/write scoped to `uid`.
 * 2. Hard Privacy Gate (`validateAiContextPayload`):
 *    - ALWAYS rejects `aiAllowed === false`, `sourceType === 'prayer_intention'`, `sourceType === 'kids_family'`.
 *    - REJECTS `sourceType === 'private_dm'` / `visibility === 'private_dm'` unless explicit `userConsentOptIn === true`.
 * 3. Bounded payload limits (DoS / resource exhaustion prevention): title <= 200 chars, content <= 16000 chars,
 *    selectedExcerpt <= 2000 chars, max 100 messages per upsert batch.
 * 4. Valid modes strictly match AI dla Jezusa real capabilities: cc_auto, bible_study, cc_creative, deep_research.
 */

export const VALID_AI_MODES = Object.freeze(['cc_auto', 'bible_study', 'cc_creative', 'deep_research']);
const MAX_TITLE_LEN = 200;
const MAX_MESSAGE_LEN = 16000;
const MAX_EXCERPT_LEN = 2000;
const MAX_BATCH_MESSAGES = 100;

function jsonResp(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Vary': 'Authorization'
    }
  });
}

function extractToken(request) {
  const auth = request.headers.get('Authorization') || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  const cookie = request.headers.get('Cookie') || '';
  const m = cookie.match(/(?:^|;\s*)__session=([^;]+)/);
  return m && m[1] ? decodeURIComponent(m[1]).trim() : '';
}

/**
 * Twarda bramka prywatności kontekstu AI (stosowana dla @AI i akcji kontekstowych).
 */
export function validateAiContextPayload(context) {
  if (!context) return { allowed: true, sanitized: null };
  if (typeof context !== 'object' || Array.isArray(context)) {
    return { allowed: false, code: 'INVALID_CONTEXT', reason: 'Context must be an object' };
  }
  if (context.aiAllowed === false) {
    return { allowed: false, code: 'AI_CONTEXT_FORBIDDEN', reason: 'Resource explicitly marks aiAllowed: false' };
  }
  const sourceType = String(context.sourceType || context.resourceType || '').toLowerCase();
  const visibility = String(context.visibility || 'public').toLowerCase();

  if (sourceType === 'prayer_intention' || sourceType === 'prayer' || context.isPrayerIntention === true) {
    return { allowed: false, code: 'AI_PRAYER_FORBIDDEN', reason: 'Private prayer intentions cannot be sent to AI' };
  }
  if (sourceType === 'kids_family' || context.kidsFamily === true) {
    return { allowed: false, code: 'AI_KIDS_FORBIDDEN', reason: 'LUMI KIDS family conversations cannot be sent to AI' };
  }
  if (sourceType === 'private_dm' || visibility === 'private_dm' || sourceType === 'dm') {
    if (context.userConsentOptIn !== true) {
      return {
        allowed: false,
        code: 'AI_DM_OPTIN_REQUIRED',
        reason: 'Private messages require explicit user @AI opt-in consent'
      };
    }
  }

  const canonicalUrl = context.canonicalUrl ? String(context.canonicalUrl).slice(0, 500) : null;
  const resourceId = context.resourceId ? String(context.resourceId).slice(0, 120) : null;
  const verseRef = context.verseRef ? String(context.verseRef).slice(0, 80) : null;
  const selectedExcerpt = context.selectedExcerpt ? String(context.selectedExcerpt).slice(0, MAX_EXCERPT_LEN) : null;

  return {
    allowed: true,
    sanitized: {
      canonicalUrl,
      resourceType: sourceType || 'page',
      resourceId,
      verseRef,
      selectedExcerpt,
      userConsentOptIn: context.userConsentOptIn === true
    }
  };
}

export async function handleAiConversationsApi(request, env = {}, deps = {}) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '');
  const basePrefix = '/api/ai-dla-jezusa/v1/conversations';
  if (path !== basePrefix && !path.startsWith(basePrefix + '/')) return null;

  const verifyToken = deps.verifyToken;
  const token = extractToken(request);
  let verified = null;
  if (token && typeof verifyToken === 'function') {
    try { verified = await verifyToken(token); } catch { verified = null; }
  }
  if (!verified || !verified.sub) {
    return jsonResp({ error: 'Authentication required for synced AI conversations', code: 'AUTH_REQUIRED' }, 401);
  }
  const uid = String(verified.sub);
  const db = deps.db || env.AI_COST_DB || env.CC_SUPPORT_DB || env.milion_db || null;
  if (!db) {
    return jsonResp({ error: 'Conversation storage unavailable', code: 'DB_UNAVAILABLE' }, 503);
  }

  // GET /api/ai-dla-jezusa/v1/conversations — list user's conversations
  if (path === basePrefix && request.method === 'GET') {
    const limitParam = Math.max(1, Math.min(50, parseInt(url.searchParams.get('limit') || '25', 10) || 25));
    const res = await db.prepare(`
      SELECT id, title, mode, context_json, created_at, updated_at
      FROM ai_conversations
      WHERE uid = ? AND deleted = 0
      ORDER BY updated_at DESC
      LIMIT ?
    `).bind(uid, limitParam).all();
    const items = (res?.results || []).map(r => ({
      id: r.id,
      title: r.title,
      mode: r.mode,
      context: r.context_json ? JSON.parse(r.context_json) : null,
      createdAt: r.created_at,
      updatedAt: r.updated_at
    }));
    return jsonResp({ ok: true, uid, items }, 200);
  }

  // POST /api/ai-dla-jezusa/v1/conversations — idempotent create/upsert conversation + messages
  if (path === basePrefix && request.method === 'POST') {
    let body;
    try { body = await request.json(); } catch { return jsonResp({ error: 'Invalid JSON' }, 400); }
    if (!body || typeof body !== 'object') return jsonResp({ error: 'Invalid payload' }, 400);

    const ctxCheck = validateAiContextPayload(body.context);
    if (!ctxCheck.allowed) {
      return jsonResp({ error: ctxCheck.reason, code: ctxCheck.code }, 403);
    }

    const convId = String(body.id || ('conv_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8))).trim().slice(0, 96);
    if (!/^[A-Za-z0-9_.:-]{3,96}$/.test(convId)) {
      return jsonResp({ error: 'Invalid conversation id format' }, 400);
    }
    const mode = VALID_AI_MODES.includes(body.mode) ? body.mode : 'cc_auto';
    const title = String(body.title || 'Rozmowa z AI dla Jezusa').trim().slice(0, MAX_TITLE_LEN) || 'Rozmowa z AI dla Jezusa';
    const nowIso = new Date().toISOString();

    // Prevent overwriting another user's conversation ID
    const existing = await db.prepare('SELECT id, uid FROM ai_conversations WHERE id = ? LIMIT 1').bind(convId).first();
    if (existing && existing.uid !== uid) {
      return jsonResp({ error: 'Forbidden conversation ownership mismatch', code: 'FORBIDDEN' }, 403);
    }

    const ctxJson = ctxCheck.sanitized ? JSON.stringify(ctxCheck.sanitized) : null;
    if (!existing) {
      await db.prepare(`
        INSERT INTO ai_conversations (id, uid, title, mode, context_json, created_at, updated_at, deleted)
        VALUES (?, ?, ?, ?, ?, ?, ?, 0)
      `).bind(convId, uid, title, mode, ctxJson, nowIso, nowIso).run();
    } else {
      await db.prepare(`
        UPDATE ai_conversations
        SET title = ?, mode = ?, context_json = COALESCE(?, context_json), updated_at = ?, deleted = 0
        WHERE id = ? AND uid = ?
      `).bind(title, mode, ctxJson, nowIso, convId, uid).run();
    }

    const incomingMessages = Array.isArray(body.messages) ? body.messages.slice(0, MAX_BATCH_MESSAGES) : [];
    let savedMessages = 0;
    for (let i = 0; i < incomingMessages.length; i++) {
      const m = incomingMessages[i];
      if (!m || typeof m !== 'object') continue;
      const role = m.role === 'assistant' ? 'assistant' : (m.role === 'user' ? 'user' : null);
      if (!role) continue;
      const msgCtx = validateAiContextPayload(m.context);
      if (!msgCtx.allowed) {
        return jsonResp({ error: msgCtx.reason, code: msgCtx.code }, 403);
      }
      const content = String(m.content || '').trim().slice(0, MAX_MESSAGE_LEN);
      if (!content) continue;
      const msgId = String(m.id || (convId + '_m_' + i + '_' + Date.now().toString(36))).trim().slice(0, 120);
      const sourcesJson = Array.isArray(m.sources) ? JSON.stringify(m.sources.slice(0, 20)) : null;
      const msgCtxJson = msgCtx.sanitized ? JSON.stringify(msgCtx.sanitized) : null;
      const createdAt = typeof m.createdAt === 'string' && m.createdAt ? m.createdAt : nowIso;

      await db.prepare(`
        INSERT OR IGNORE INTO ai_messages (id, conversation_id, uid, role, content, sources_json, context_json, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(msgId, convId, uid, role, content, sourcesJson, msgCtxJson, createdAt).run();
      savedMessages++;
    }

    return jsonResp({
      ok: true,
      conversation: {
        id: convId,
        uid,
        title,
        mode,
        context: ctxCheck.sanitized,
        updatedAt: nowIso
      },
      savedMessages
    }, 200);
  }

  // Specific conversation ID routes: GET or DELETE /api/ai-dla-jezusa/v1/conversations/:id
  const convId = decodeURIComponent(path.slice(basePrefix.length + 1));
  if (!convId || convId.includes('/')) {
    return jsonResp({ error: 'Invalid conversation route' }, 404);
  }

  const owned = await db.prepare(`
    SELECT id, uid, title, mode, context_json, created_at, updated_at, deleted
    FROM ai_conversations
    WHERE id = ? AND deleted = 0
    LIMIT 1
  `).bind(convId).first();

  if (!owned) return jsonResp({ error: 'Conversation not found' }, 404);
  if (owned.uid !== uid) return jsonResp({ error: 'Forbidden', code: 'FORBIDDEN' }, 403);

  if (request.method === 'GET') {
    const msgsRes = await db.prepare(`
      SELECT id, role, content, sources_json, context_json, created_at
      FROM ai_messages
      WHERE conversation_id = ? AND uid = ?
      ORDER BY created_at ASC
    `).bind(convId, uid).all();
    const messages = (msgsRes?.results || []).map(m => ({
      id: m.id,
      role: m.role,
      content: m.content,
      sources: m.sources_json ? JSON.parse(m.sources_json) : [],
      context: m.context_json ? JSON.parse(m.context_json) : null,
      createdAt: m.created_at
    }));
    return jsonResp({
      ok: true,
      conversation: {
        id: owned.id,
        title: owned.title,
        mode: owned.mode,
        context: owned.context_json ? JSON.parse(owned.context_json) : null,
        createdAt: owned.created_at,
        updatedAt: owned.updated_at,
        messages
      }
    }, 200);
  }

  if (request.method === 'DELETE') {
    await db.prepare('UPDATE ai_conversations SET deleted = 1, updated_at = ? WHERE id = ? AND uid = ?')
      .bind(new Date().toISOString(), convId, uid)
      .run();
    return jsonResp({ ok: true, deleted: true, id: convId }, 200);
  }

  return jsonResp({ error: 'Method not allowed' }, 405);
}
