import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { handleWikiCultureApi } from '../services/wiki-culture/wiki-culture-service.js';
import { renderWikiMarkdown } from '../wiki/wiki-md.js';

const root = path.resolve(process.cwd());

function createMockD1() {
  const sqlite = new DatabaseSync(':memory:');
  const schema = fs.readFileSync(path.join(root, 'migrations/cc-one/0094_wiki_culture_p0.sql'), 'utf8');
  const seed = fs.readFileSync(path.join(root, 'migrations/cc-one/0095_wiki_culture_seed.sql'), 'utf8');
  sqlite.exec(schema);
  sqlite.exec(seed);
  // Test idempotency
  sqlite.exec(schema);
  sqlite.exec(seed);

  return {
    sqlite,
    prepare(sql) {
      let bound = [];
      const stmtObj = {
        bind(...args) { bound = args; return stmtObj; },
        async first() {
          const s = sqlite.prepare(sql);
          return s.get(...bound) || null;
        },
        async all() {
          const s = sqlite.prepare(sql);
          return { results: s.all(...bound) };
        },
        async run() {
          const s = sqlite.prepare(sql);
          const info = s.run(...bound);
          return { success: true, meta: { changes: info.changes } };
        }
      };
      return stmtObj;
    }
  };
}

function makeDeps(tokenMap = {}) {
  return {
    verifyToken: async (tok) => tokenMap[tok] || null
  };
}

const TOKENS = {
  'tok-author': { uid: 'uid-author', name: 'Autor Test' },
  'tok-ai': { uid: 'uid-ai', name: 'Agent AI' },
  'tok-reviewer': { uid: 'uid-reviewer', name: 'Recenzent Test' },
  'tok-owner': { uid: 'uid-owner', name: 'Prezes CC' }
};

function makeEnv(db) {
  return { CC_SUPPORT_DB: db, AI_OWNER_UID: 'uid-owner' };
}

test('Wiki Culture P0: seed integrity (18 categories, 21 articles, 66 books indexed)', async () => {
  const db = createMockD1();
  const env = makeEnv(db);
  const res = await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/portal'), env, makeDeps(TOKENS));
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.equal(data.stats.categories, 18);
  assert.equal(data.stats.articles, 21);
  assert.equal(data.categories.length, 18);
  assert.ok(data.featured && data.featured.slug === 'biblia');

  // Verify 66 books index contains Genesis and Revelation
  const artRes = await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/articles/indeks-66-ksiag-biblijnych'), env, makeDeps(TOKENS));
  assert.equal(artRes.status, 200);
  const artData = await artRes.json();
  assert.match(artData.article.content_markdown, /Księga Rodzaju/);
  assert.match(artData.article.content_markdown, /Apokalipsa|Objawienie/);
  assert.equal((artData.article.content_markdown.match(/\/biblia-christian-culture\//g) || []).length >= 66, true);
});

test('Wiki Culture P0: public reads, redirects, FTS Polish diacritics, aliases, sitemap', async () => {
  const db = createMockD1();
  const env = makeEnv(db);

  // Redirect lxx -> septuaginta
  const rdRes = await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/articles/lxx'), env, makeDeps(TOKENS));
  assert.equal(rdRes.status, 200);
  const rdData = await rdRes.json();
  assert.equal(rdData.redirectedFrom, 'lxx');
  assert.equal(rdData.article.slug, 'septuaginta');

  // Search without Polish diacritics: "laska" -> Łaska
  const s1 = await (await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/search?q=laska'), env, makeDeps(TOKENS))).json();
  assert.ok(s1.results.some(r => r.slug === 'laska'));

  // Search by alias: "pismo swiete" -> Biblia
  const s2 = await (await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/search?q=pismo%20swiete'), env, makeDeps(TOKENS))).json();
  assert.ok(s2.results.some(r => r.slug === 'biblia'));

  // SQL injection safety
  const sqli = await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/search?q=' + encodeURIComponent("' OR 1=1 --")), env, makeDeps(TOKENS));
  assert.equal(sqli.status, 200);
  const sqliData = await sqli.json();
  assert.equal(sqliData.results.length, 0);

  // Sitemap contains only published articles & XML valid header
  const sm = await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/sitemap'), env, makeDeps(TOKENS));
  assert.equal(sm.status, 200);
  const xml = await sm.text();
  assert.match(xml, /<urlset/);
  assert.match(xml, /\/wiki\/haslo\/biblia/);
  assert.doesNotMatch(xml, /\/wiki\/redakcja/);
});

test('Wiki Culture P0: RBAC, conflict 409, proposal -> approve -> publish -> FTS -> rollback', async () => {
  const db = createMockD1();
  const env = makeEnv(db);
  const deps = makeDeps(TOKENS);

  // Seed roles: reviewer & ai_agent
  db.sqlite.exec(`
    INSERT INTO wiki_user_roles (user_id, display_name, role, status, consent_terms, created_at, updated_at)
    VALUES ('uid-reviewer', 'Recenzent Test', 'reviewer', 'active', 1, '2027-01-01', '2027-01-01'),
           ('uid-ai', 'Agent AI', 'ai_agent', 'active', 1, '2027-01-01', '2027-01-01');
  `);

  // Guest cannot open editorial queue or publish
  assert.equal((await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/editorial/queue'), env, deps)).status, 401);
  assert.equal((await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/articles/art-biblia/publish', { method: 'POST', body: '{}' }), env, deps)).status, 401);

  // Author cannot access queue or publish
  assert.equal((await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/editorial/queue', { headers: { Authorization: 'Bearer tok-author' } }), env, deps)).status, 403);
  assert.equal((await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/articles/art-biblia/publish', { method: 'POST', headers: { Authorization: 'Bearer tok-author' }, body: '{}' }), env, deps)).status, 403);

  // AI Agent CANNOT publish directly
  assert.equal((await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/articles/art-biblia/publish', { method: 'POST', headers: { Authorization: 'Bearer tok-ai' }, body: '{}' }), env, deps)).status, 403);

  // Get current revision of "biblia"
  const curArt = await (await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/articles/biblia'), env, deps)).json();
  const baseRev = curArt.article.published_revision_id;

  // Stale base_revision_id triggers 409 Conflict
  const conflictRes = await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/proposals', {
    method: 'POST',
    headers: { Authorization: 'Bearer tok-author', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      target_slug: 'biblia',
      title: 'Biblia',
      summary: 'Test konfliktu',
      base_revision_id: 'rev-stale-999',
      content_markdown: '## Test\nTreść dłuższa niż trzydzieści znaków do sprawdzenia konfliktu edycji.',
      change_summary: 'Test 409 conflict'
    })
  }), env, deps);
  assert.equal(conflictRes.status, 409);

  // Valid proposal submission (with email that MUST be stripped)
  const propRes = await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/proposals', {
    method: 'POST',
    headers: { Authorization: 'Bearer tok-author', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      target_slug: 'biblia',
      title: 'Biblia',
      summary: curArt.article.summary,
      base_revision_id: baseRev,
      content_markdown: curArt.article.content_markdown + '\n\n## Unikalna sekcja testowa\nSłowo kluczowe kwantowysprawdzian2027 dodane przez autora.',
      change_summary: 'Dodano nową sekcję testową tajny@email.pl'
    })
  }), env, deps);
  assert.equal(propRes.status, 201);
  const propId = (await propRes.json()).proposal.id;

  // Reviewer approves proposal
  const appRes = await handleWikiCultureApi(new Request(`https://polskieradio.cc/api/wiki/proposals/${propId}`, {
    method: 'PATCH',
    headers: { Authorization: 'Bearer tok-reviewer', 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'approved', review_note: 'Zatwierdzone po kontroli.' })
  }), env, deps);
  assert.equal(appRes.status, 200);

  // Reviewer publishes atomically
  const pubRes = await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/articles/art-biblia/publish', {
    method: 'POST',
    headers: { Authorization: 'Bearer tok-reviewer', 'Content-Type': 'application/json' },
    body: JSON.stringify({ proposal_id: propId })
  }), env, deps);
  assert.equal(pubRes.status, 200);
  const pubData = await pubRes.json();
  assert.ok(pubData.revision_id !== baseRev);

  // FTS search immediately finds newly published content!
  const sNew = await (await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/search?q=kwantowysprawdzian2027'), env, deps)).json();
  assert.ok(sNew.results.some(r => r.slug === 'biblia'));

  // Zero PII leak in revision history
  const revHist = await (await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/articles/biblia/revisions'), env, deps)).json();
  assert.doesNotMatch(JSON.stringify(revHist), /tajny@email\.pl/);
  assert.equal(revHist.revisions.length, 2);

  // Rollback creates a NEW immutable revision (total = 3, history never deleted!)
  const rbRes = await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/articles/art-biblia/rollback', {
    method: 'POST',
    headers: { Authorization: 'Bearer tok-owner', 'Content-Type': 'application/json' },
    body: JSON.stringify({ revision_id: baseRev, reason: 'Przywrócenie do wersji pierwotnej' })
  }), env, deps);
  assert.equal(rbRes.status, 200);

  const revHistAfter = await (await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/articles/biblia/revisions'), env, deps)).json();
  assert.equal(revHistAfter.revisions.length, 3);
});

test('Wiki Culture P0: Markdown XSS sanitizer neutralizes scripts and javascript: links', () => {
  const { html } = renderWikiMarkdown(`## Bezpieczeństwo\n<script>alert(1)</script>\n<img src=x onerror=alert(2)>\n[klik](javascript:alert(3))\n[[biblia|Biblia]]`);
  assert.doesNotMatch(html, /<script/i);
  assert.doesNotMatch(html, /<img/i);
  assert.doesNotMatch(html, /href="javascript:/i);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /href="\/wiki\/haslo\/biblia"/);
});

test('Wiki Culture P0: rate limiter enforces 429 on report flood', async () => {
  const db = createMockD1();
  const env = makeEnv(db);
  const deps = makeDeps(TOKENS);
  let lastStatus = 0;
  for (let i = 0; i < 14; i++) {
    const res = await handleWikiCultureApi(new Request('https://polskieradio.cc/api/wiki/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '10.0.0.77' },
      body: JSON.stringify({ slug: 'biblia', report_type: 'error', description: `Zgłoszenie testowe numer ${i} do weryfikacji limitu.` })
    }), env, deps);
    lastStatus = res.status;
  }
  assert.equal(lastStatus, 429);
});
