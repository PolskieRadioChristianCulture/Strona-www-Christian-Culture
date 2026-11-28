/**
 * CC ONE — Etap 02 (Jeden CC Search), Etap 03 (Jeden Lumi Messenger),
 * and Etap 04 (AI dla Jezusa Everywhere) Automated Contract & Security Tests
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import {
  validateAiContextPayload,
  handleAiConversationsApi
} from '../services/ai-dla-jezusa/conversation-sync-service.js';
import { handleAiDlaJezusaApi } from '../services/ai-dla-jezusa/api-v1.js';

const ROOT = process.cwd();

function createMockStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    get length() { return map.size; },
    key(i) { return Array.from(map.keys())[i] ?? null; },
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(String(k), String(v)); },
    removeItem(k) { map.delete(k); },
    clear() { map.clear(); }
  };
}

function createSandbox(extra = {}) {
  const sandbox = {
    localStorage: createMockStorage(),
    sessionStorage: createMockStorage(),
    URLSearchParams,
    console, Date, Math, JSON, Object, Array, String, Number, Boolean,
    Map, Set, Promise, Error, setTimeout, clearTimeout,
    ...extra
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  sandbox.addEventListener = () => {};
  return sandbox;
}

function createFakeAiD1() {
  const convs = new Map();
  const msgs = new Map();
  return {
    convs,
    msgs,
    prepare(sql) {
      return {
        bind(...args) {
          return {
            async first() {
              const normSql = sql.replace(/\s+/g, ' ').trim();
              if (normSql.includes('FROM ai_conversations WHERE id = ?')) {
                const c = convs.get(args[0]);
                if (!c) return null;
                if (normSql.includes('deleted = 0') && c.deleted === 1) return null;
                return c;
              }
              return null;
            },
            async all() {
              if (sql.includes('FROM ai_conversations')) {
                const [uid, limit] = args;
                const results = Array.from(convs.values())
                  .filter(c => c.uid === uid && c.deleted === 0)
                  .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
                  .slice(0, limit);
                return { results };
              }
              if (sql.includes('FROM ai_messages')) {
                const [convId, uid] = args;
                const results = Array.from(msgs.values())
                  .filter(m => m.conversation_id === convId && m.uid === uid)
                  .sort((a, b) => a.created_at.localeCompare(b.created_at));
                return { results };
              }
              return { results: [] };
            },
            async run() {
              if (sql.includes('INSERT INTO ai_conversations')) {
                const [id, uid, title, mode, context_json, created_at, updated_at] = args;
                convs.set(id, { id, uid, title, mode, context_json, created_at, updated_at, deleted: 0 });
                return { success: true };
              }
              if (sql.includes('UPDATE ai_conversations') && sql.includes('deleted = 1')) {
                const [updated_at, id, uid] = args;
                const c = convs.get(id);
                if (c && c.uid === uid) { c.deleted = 1; c.updated_at = updated_at; }
                return { success: true };
              }
              if (sql.includes('UPDATE ai_conversations')) {
                const [title, mode, context_json, updated_at, id, uid] = args;
                const c = convs.get(id);
                if (c && c.uid === uid) {
                  c.title = title;
                  c.mode = mode;
                  if (context_json) c.context_json = context_json;
                  c.updated_at = updated_at;
                  c.deleted = 0;
                }
                return { success: true };
              }
              if (sql.includes('INSERT OR IGNORE INTO ai_messages')) {
                const [id, conversation_id, uid, role, content, sources_json, context_json, created_at] = args;
                if (!msgs.has(id)) {
                  msgs.set(id, { id, conversation_id, uid, role, content, sources_json, context_json, created_at });
                }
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

// ── ETAP 02: JEDEN CC SEARCH ──

test('Etap 02: CCSearchCore returns identical deterministic ranking across surfaces, filters private/prayer/MC items, and canonicalizes profile URLs', () => {
  const sb = createSandbox();
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/cc-core.js'), 'utf8'), sb);
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/cc-search-core.js'), 'utf8'), sb);

  const searchCore = sb.CCSearchCore;
  searchCore.setCatalog([
    { id: 'v_nadzieja', title: 'Nadzieja w Chrystusie', category: 'bible', url: '/werset-dnia', visibility: 'public', tags: ['nadzieja'] },
    { id: 'sermon_nadzieja', title: 'Kazanie o nadziei', category: 'media', url: '/kazania/nadzieja', visibility: 'public', tags: ['nadzieja'] },
    { id: 'priv_doc', title: 'Prywatna notatka nadzieja', category: 'notes', url: '/priv/1', visibility: 'private', ownerUid: 'uid_alice' },
    { id: 'prayer_doc', title: 'Intencja modlitewna o nadzieję', category: 'prayer', url: '/modlitwa/p1', sourceType: 'prayer_intention', aiAllowed: false },
    { id: 'withdrawn_prof', title: 'Wycofany profil nadzieja', category: 'community', url: '/lumina-profile.html?u=old', withdrawn: true },
    { id: 'mc_leak', title: 'Mission Control panel nadzieja', category: 'internal', url: '/ccMC', visibility: 'public' }
  ]);

  searchCore.registerAdapter('lumina-profiles', {
    category: 'community',
    search(normQ) {
      if (!normQ.includes('nadzieja') && !normQ.includes('cezary')) return [];
      return [{
        id: 'profile:cezaryrgowski',
        slug: 'cezaryrgowski',
        title: 'Cezary Rogowski',
        url: 'lumina.cezaryrgowski.html',
        tags: ['nadzieja', 'założyciel'],
        visibility: 'public'
      }];
    }
  });

  // Same parameters on two surfaces -> identical IDs and order
  const resWyszukiwarka = searchCore.search('Nadzieja', { defaultCategory: 'all' });
  const resSzukaj = searchCore.search('  nadzieja  ', { defaultCategory: 'all' });
  assert.deepEqual(resWyszukiwarka.items.map(i => i.id), resSzukaj.items.map(i => i.id));

  // Private, prayer_intention, withdrawn, and Mission Control MUST be excluded for anonymous viewer
  const ids = resWyszukiwarka.items.map(i => i.id);
  assert.ok(ids.includes('v_nadzieja'));
  assert.ok(ids.includes('sermon_nadzieja'));
  assert.ok(ids.includes('profile:cezaryrgowski'));
  assert.equal(ids.includes('priv_doc'), false);
  assert.equal(ids.includes('prayer_doc'), false);
  assert.equal(ids.includes('withdrawn_prof'), false);
  assert.equal(ids.includes('mc_leak'), false);

  // Legacy profile URL must be canonicalized to /lumina-profile.html?u=<slug>
  const prof = resWyszukiwarka.items.find(i => i.id === 'profile:cezaryrgowski');
  assert.equal(prof.url, '/lumina-profile.html?u=cezaryrgowski');

  // Context defaultCategory boosts community without cutting off bible/media
  const resLumina = searchCore.search('nadzieja', { defaultCategory: 'community' });
  assert.ok(resLumina.items.some(i => i.category === 'bible'), 'defaultCategory must NOT cut off other categories');

  // Authenticated owner sees own private doc, other user does NOT
  const resAlice = searchCore.search('nadzieja', { viewer: { authenticated: true, uid: 'uid_alice' } });
  assert.equal(resAlice.items.some(i => i.id === 'priv_doc'), true);
  const resBob = searchCore.search('nadzieja', { viewer: { authenticated: true, uid: 'uid_bob' } });
  assert.equal(resBob.items.some(i => i.id === 'priv_doc'), false);
});

test('Etap 02: szukaj/catalog.json and data/cc-search-index.json are in sync (single source of truth)', () => {
  const c1 = fs.readFileSync(path.join(ROOT, 'szukaj/catalog.json'));
  const c2 = fs.readFileSync(path.join(ROOT, 'data/cc-search-index.json'));
  assert.equal(Buffer.compare(c1, c2), 0, 'szukaj/catalog.json and data/cc-search-index.json must be byte-identical');
});

// ── ETAP 03: JEDEN LUMI MESSENGER ──

test('Etap 03: CCMessengerLauncher stays lightweight (<8 KB raw / <3 KB gzip), uses canonical /mess, and syncs unread/read state + logout', () => {
  const full = path.join(ROOT, 'js/cc-messenger-launcher.js');
  const rawBuf = fs.readFileSync(full);
  const gzBuf = zlib.gzipSync(rawBuf);
  assert.ok(rawBuf.length < 8192, `Launcher should be <8 KB raw (got ${rawBuf.length})`);
  assert.ok(gzBuf.length < 3072, `Launcher should be <3 KB gzip (got ${gzBuf.length})`);

  const sb = createSandbox();
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/cc-core.js'), 'utf8'), sb);
  vm.runInNewContext(rawBuf.toString('utf8'), sb);

  const launcher = sb.CCMessengerLauncher;
  assert.equal(launcher.CANONICAL_PATH, '/mess');
  assert.equal(launcher.buildEmbedUrl({ tab: 'ai', aiDlaJezusa: true, conversationId: 'c1' }), '/mess?embed=1&tab=ai&ai=1&conv=c1');

  launcher.setUnread('room_general', 2);
  launcher.setUnread('dm_jan', 4);
  assert.equal(launcher.getUnreadCount(), 6);

  launcher.markRead('dm_jan');
  assert.equal(launcher.getUnreadCount(), 2);

  // Logout clears unread state and closes messenger
  launcher.openRoom('room_general');
  assert.equal(launcher.getState().isOpen, true);
  sb.CCCore.emit('cc:auth:logout', {}, { crossTab: false });
  assert.equal(launcher.getUnreadCount(), 0);
  assert.equal(launcher.getState().isOpen, false);
});

// ── ETAP 04: AI DLA JEZUSA EVERYWHERE ──

test('Etap 04 Privacy Gate: blocks prayer_intention, aiAllowed:false, kidsFamily, and private_dm without @AI opt-in', () => {
  assert.equal(validateAiContextPayload({ aiAllowed: false }).allowed, false);
  assert.equal(validateAiContextPayload({ sourceType: 'prayer_intention', userConsentOptIn: true }).allowed, false);
  assert.equal(validateAiContextPayload({ kidsFamily: true, userConsentOptIn: true }).allowed, false);
  assert.equal(validateAiContextPayload({ sourceType: 'private_dm', userConsentOptIn: false }).allowed, false);
  assert.equal(validateAiContextPayload({ sourceType: 'private_dm', userConsentOptIn: true }).allowed, true);
  assert.equal(validateAiContextPayload({ resourceType: 'bible_verse', verseRef: 'J 3:16', canonicalUrl: '/mojabiblia' }).allowed, true);
});

test('Etap 04 Cloud Conversation Sync: syncs across Messenger -> /ai/aplikacja -> 2nd device with strict UID isolation', async () => {
  const db = createFakeAiD1();
  const verifyUserToken = async (tok) => {
    if (tok === 'tok_alice') return { sub: 'uid_alice', email_verified: true };
    if (tok === 'tok_bob') return { sub: 'uid_bob', email_verified: true };
    return null;
  };

  // Unauthenticated rejected 401
  const rUnauth = await handleAiDlaJezusaApi(
    new Request('https://polskieradio.cc/api/ai-dla-jezusa/v1/conversations', { method: 'GET' }),
    {},
    { db, verifyUserToken }
  );
  assert.equal(rUnauth.status, 401);

  // Prayer intention rejected 403
  const rPrayer = await handleAiDlaJezusaApi(
    new Request('https://polskieradio.cc/api/ai-dla-jezusa/v1/conversations', {
      method: 'POST',
      headers: { Authorization: 'Bearer tok_alice', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: 'conv_prayer_bad',
        title: 'Intencja',
        context: { sourceType: 'prayer_intention', aiAllowed: false },
        messages: [{ role: 'user', content: 'Prywatna modlitwa' }]
      })
    }),
    {},
    { db, verifyUserToken }
  );
  assert.equal(rPrayer.status, 403);

  // Alice starts Bible Study conversation from Messenger
  const rCreate = await handleAiDlaJezusaApi(
    new Request('https://polskieradio.cc/api/ai-dla-jezusa/v1/conversations', {
      method: 'POST',
      headers: { Authorization: 'Bearer tok_alice', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: 'conv_j316',
        title: 'Studium J 3:16',
        mode: 'bible_study',
        context: { canonicalUrl: '/mojabiblia?ref=J+3:16', resourceType: 'bible_verse', verseRef: 'J 3:16' },
        messages: [
          { id: 'm1', role: 'user', content: 'Wyjaśnij kontekst J 3:16' },
          { id: 'm2', role: 'assistant', content: 'Rozmowa Jezusa z Nikodemem...', sources: [{ title: 'MojaBiblia UBG', url: '/mojabiblia' }] }
        ]
      })
    }),
    {},
    { db, verifyUserToken }
  );
  assert.equal(rCreate.status, 200);
  const jCreate = await rCreate.json();
  assert.equal(jCreate.savedMessages, 2);

  // Alice loads the EXACT same conversation on /ai/aplikacja / 2nd device
  const rLoad = await handleAiConversationsApi(
    new Request('https://polskieradio.cc/api/ai-dla-jezusa/v1/conversations/conv_j316', {
      method: 'GET',
      headers: { Authorization: 'Bearer tok_alice' }
    }),
    {},
    { db, verifyToken: verifyUserToken }
  );
  assert.equal(rLoad.status, 200);
  const jLoad = await rLoad.json();
  assert.equal(jLoad.conversation.id, 'conv_j316');
  assert.equal(jLoad.conversation.messages.length, 2);
  assert.equal(jLoad.conversation.mode, 'bible_study');

  // Bob CANNOT read or overwrite Alice's conversation (403 FORBIDDEN)
  const rBobRead = await handleAiConversationsApi(
    new Request('https://polskieradio.cc/api/ai-dla-jezusa/v1/conversations/conv_j316', {
      method: 'GET',
      headers: { Authorization: 'Bearer tok_bob' }
    }),
    {},
    { db, verifyToken: verifyUserToken }
  );
  assert.equal(rBobRead.status, 403);

  const rBobWrite = await handleAiConversationsApi(
    new Request('https://polskieradio.cc/api/ai-dla-jezusa/v1/conversations', {
      method: 'POST',
      headers: { Authorization: 'Bearer tok_bob', 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: 'conv_j316', title: 'Hijack' })
    }),
    {},
    { db, verifyToken: verifyUserToken }
  );
  assert.equal(rBobWrite.status, 403);
});

test('Etap 04 Client CCAiEverywhere: contextual verse handoff & privacy guard', () => {
  const sb = createSandbox();
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/cc-core.js'), 'utf8'), sb);
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/cc-ai-everywhere.js'), 'utf8'), sb);

  const ai = sb.CCAiEverywhere;
  assert.equal(ai.startContextAction({ sourceType: 'prayer_intention' }).ok, false);
  assert.equal(ai.startContextAction({ sourceType: 'private_dm', userConsentOptIn: false }).ok, false);

  const verseRes = ai.askAboutVerse({ verseRef: 'Ps 23:1', text: 'Pan jest moim pasterzem', canonicalUrl: '/mojabiblia?ref=Ps+23:1' });
  assert.equal(verseRes.ok, true);
  assert.equal(verseRes.mode, 'bible_study');
  assert.match(verseRes.fullAppUrl, /^\/ai\/aplikacja\?conv=conv_.*&mode=bible_study/);
});
