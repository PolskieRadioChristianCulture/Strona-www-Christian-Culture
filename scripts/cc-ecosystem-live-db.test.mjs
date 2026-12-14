import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  resetLiveEcosystemCache,
  isPublicEcosystemSafe,
  getLiveEcosystemSnapshot,
  searchLiveEcosystem,
  buildAiEcosystemLiveBrief,
  handleEcosystemLiveApi
} from '../services/cc-ecosystem-db/live-ecosystem-service.js';
import { handleAiChatRequest } from '../services/ai-dla-jezusa/chat-service.js';
import { handleAiDlaJezusaApi } from '../services/ai-dla-jezusa/api-v1.js';

function createMockD1(tableRows) {
  return {
    prepare(sql) {
      return {
        bind() {
          return this;
        },
        async all() {
          for (const [key, rows] of Object.entries(tableRows)) {
            if (sql.includes(key)) return { results: rows };
          }
          return { results: [] };
        }
      };
    }
  };
}

function createMockEnv() {
  const luminaPosts = [
    {
      payload_json: JSON.stringify({
        id: 'post-live-1',
        authorName: 'Cezary Rogowski',
        authorSlug: 'cezaryrgowski',
        content: 'Dzisiaj premierowo uruchamiamy synchronizację bazy na żywo dla Rodziny i Biblii Audio!',
        createdAtTimestamp: Date.now() - 60_000,
        visibility: 'public'
      }),
      created_at_ms: Date.now() - 60_000
    },
    {
      payload_json: JSON.stringify({
        id: 'post-secret-leak',
        authorName: 'Internal Bot',
        content: 'Mission Control internal queue token check user@example.com',
        createdAtTimestamp: Date.now(),
        visibility: 'public'
      }),
      created_at_ms: Date.now()
    }
  ];

  const kazaniaRows = [
    {
      id: 'kaz-live-77',
      title: 'Zwycięstwo Baranka i nadzieja Nowego Jeruzalem',
      description: 'Świeże kazanie społeczności o nadziei w Księdze Objawienia.',
      category: 'Proroctwa biblijne',
      scripture_ref: 'Obj 21:1-5',
      author_name: 'Jan Kowalski',
      created_at: new Date().toISOString()
    },
    {
      id: 'kaz-private-leak',
      title: 'Panel Mission Control test@example.com',
      description: 'Do usunięcia przez filtr poufności',
      category: 'Admin',
      scripture_ref: '',
      author_name: 'Admin',
      created_at: new Date().toISOString()
    }
  ];

  const toptenRows = [
    {
      id: 'CC-TT-2026-0999',
      title: 'Światło Nadziei Live',
      artist: 'Zespół Chwały CC',
      genre: 'Uwielbienie',
      bible_ref: 'J 8:12',
      updated_at: new Date().toISOString()
    }
  ];

  return {
    CC_SUPPORT_DB: createMockD1({ lumina_posts_mirror: luminaPosts }),
    milion_db: createMockD1({ cc_kazania_submissions: kazaniaRows }),
    topten_db: createMockD1({ topten_tracks: toptenRows })
  };
}

beforeEach(() => {
  resetLiveEcosystemCache();
});

test('1. Confidentiality filter blocks Mission Control, admin paths, emails, and unpublished records', () => {
  assert.equal(isPublicEcosystemSafe({ title: 'Biblia Audio', url: 'https://polskieradio.cc/biblia-audio' }), true);
  assert.equal(isPublicEcosystemSafe({ title: 'Raport Mission Control', url: 'https://polskieradio.cc/mapa' }), false);
  assert.equal(isPublicEcosystemSafe({ title: 'CCMC Panel', url: 'https://polskieradio.cc/ccmc/app.js' }), false);
  assert.equal(isPublicEcosystemSafe({ title: 'Kontakt user@example.com', url: 'https://polskieradio.cc/tablica' }), false);
  assert.equal(isPublicEcosystemSafe({ title: 'Szkic', url: 'https://polskieradio.cc/news', status: 'pending' }), false);
});

test('2. getLiveEcosystemSnapshot aggregates D1 tables + Edge JSON catalogs without leaks', async () => {
  const env = createMockEnv();
  const snap = await getLiveEcosystemSnapshot(env, { fresh: true });
  assert.equal(snap.ok, true);
  assert.equal(snap.sourcesStatus.d1LuminaFeed, 'ok');
  assert.equal(snap.sourcesStatus.d1Kazania, 'ok');
  assert.equal(snap.sourcesStatus.d1TopTen, 'ok');
  assert.equal(snap.sourcesStatus.ecosystemMap, 'ok');
  assert.ok(snap.stats.d1LuminaPosts >= 1);
  assert.ok(snap.stats.d1KazaniaPublished >= 1);
  assert.ok(snap.stats.d1TopTenPublished >= 1);
  assert.ok(snap.stats.bibliaAudioPlPublished > 10);
  assert.ok(snap.stats.totalLiveItems > 30);

  const dump = JSON.stringify(snap);
  assert.equal(/mission[\s_-]?control/i.test(dump), false);
  assert.equal(/user@example\.com|test@example\.com/i.test(dump), false);
});

test('3. handleEcosystemLiveApi serves /api/cc-ecosystem/live and /search with safe headers', async () => {
  const env = createMockEnv();

  const resLive = await handleEcosystemLiveApi(new Request('https://polskieradio.cc/api/cc-ecosystem/live'), env);
  assert.equal(resLive.status, 200);
  assert.equal(resLive.headers.get('X-Content-Type-Options'), 'nosniff');
  const jsonLive = await resLive.json();
  assert.equal(jsonLive.ok, true);
  assert.ok(Array.isArray(jsonLive.liveItems) && jsonLive.liveItems.length > 0);

  const resSearch = await handleEcosystemLiveApi(new Request('https://polskieradio.cc/api/cc-ecosystem/search?q=Nowego%20Jeruzalem&limit=5'), env);
  assert.equal(resSearch.status, 200);
  const jsonSearch = await resSearch.json();
  assert.ok(jsonSearch.results.some((r) => r.title.includes('Nowego Jeruzalem')));

  const resPost = await handleEcosystemLiveApi(new Request('https://polskieradio.cc/api/cc-ecosystem/live', { method: 'POST' }), env);
  assert.equal(resPost.status, 405);
});

test('4. AI dla Jezusa chat & /v1/search see live D1 records immediately', async () => {
  const env = createMockEnv();

  const chatRes = await handleAiChatRequest(
    new Request('https://polskieradio.cc/api/ai-dla-jezusa/v1/chat', {
      method: 'POST',
      headers: {
        Origin: 'https://polskieradio.cc',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: 'Co nowego dzieje się dziś na Tablicy LUMINA i w Kazaniach o Nowym Jeruzalem?',
        preferredModel: 'cc-knowledge-hub'
      })
    }),
    env
  );
  assert.equal(chatRes.status, 200);
  const chatJson = await chatRes.json();
  assert.equal(chatJson.ok, true);
  assert.ok(chatJson.toolsUsed.includes('cc_ecosystem_live_db'));
  assert.ok(
    chatJson.sources.some((s) => /tablica|Nowego Jeruzalem|Rodziny/i.test(s.title + ' ' + s.url)) ||
    /Nowego Jeruzalem|Tablicy LUMINA/i.test(chatJson.reply)
  );

  const apiSearchRes = await handleAiDlaJezusaApi(
    new Request('https://polskieradio.cc/api/ai-dla-jezusa/v1/search?q=Nowego%20Jeruzalem&limit=8'),
    env
  );
  assert.equal(apiSearchRes.status, 200);
  const apiSearchJson = await apiSearchRes.json();
  assert.equal(apiSearchJson.live_synced, true);
  assert.ok(apiSearchJson.results.some((r) => /Nowego Jeruzalem/i.test(r.title)));
});

test('5. buildAiEcosystemLiveBrief produces bounded, leak-free promptBlock and cc-omni-search.js wires live sync', async () => {
  const env = createMockEnv();
  const brief = await buildAiEcosystemLiveBrief('Światło Nadziei topTEN', env, { fresh: true });
  assert.ok(brief.promptBlock.includes('Aktualny stan publicznej bazy Christian Culture'));
  assert.ok(brief.promptBlock.length <= 2200);
  assert.equal(/mission[\s_-]?control/i.test(brief.promptBlock), false);

  const searchJs = fs.readFileSync(path.join(process.cwd(), 'components', 'cc-omni-search.js'), 'utf8');
  assert.equal(searchJs.includes('/api/cc-ecosystem/live'), true);
  assert.equal(searchJs.includes('hydrateLiveEcosystem'), true);
  assert.equal(searchJs.includes('mergeLiveEcosystemItems'), true);
});
