import test from 'node:test';
import assert from 'node:assert/strict';
import { handleBiblijniWojownicyApi, checkIntention, isPrayerMessage } from '../services/biblijni-wojownicy-modlitwy/bwm-service.js';

function makeMockD1() {
  const intentions = [];
  const warriors = new Set();
  const prayers = new Set();
  const accepted = new Set();

  function stmt(sql) {
    let args = [];
    const api = {
      bind(...a) { args = a; return api; },
      async run() {
        if (sql.includes('INSERT OR IGNORE INTO bwm_intentions') && sql.includes('source_ref')) {
          const [id, token, name, cat, text, status, created_at, source_ref] = args;
          if (source_ref && intentions.some(i => i.source_ref === source_ref)) return { success: true };
          if (!intentions.some(i => i.id === id)) intentions.push({ id, token, name, cat, text, status, created_at, source_ref });
          return { success: true };
        }
        if (sql.includes('INSERT OR IGNORE INTO bwm_intentions')) {
          const [id, name, cat, text] = args;
          if (!intentions.some(i => i.id === id)) intentions.push({ id, token: 'seed', name, cat, text, status: 'ok', created_at: 0, source_ref: null });
          return { success: true };
        }
        if (sql.includes('INSERT INTO bwm_intentions')) {
          const [id, token, name, cat, text, status, created_at] = args;
          intentions.push({ id, token, name, cat, text, status, created_at, source_ref: null });
          return { success: true };
        }
        return { success: true };
      },
      async first() {
        if (sql.includes('WHERE source_ref = ?')) {
          return intentions.find(i => i.source_ref === args[0]) || null;
        }
        if (sql.includes('COUNT(*) AS n FROM bwm_intentions')) {
          const [tok, since] = args;
          return { n: intentions.filter(i => i.token === tok && i.created_at >= since).length };
        }
        if (sql.includes('AS warriors')) {
          return { warriors: warriors.size, prayers: prayers.size, intentions: intentions.filter(i => i.status === 'ok').length };
        }
        return null;
      },
      async all() {
        const list = intentions
          .filter(i => i.status === 'ok')
          .sort((a, b) => b.created_at - a.created_at)
          .map(i => ({ ...i, accepted: 0, mine: false }));
        return { results: list };
      }
    };
    return api;
  }

  return {
    batch: async (stmts) => { for (const s of stmts) await s.run(); },
    prepare: (sql) => stmt(sql)
  };
}

const ORIGIN = 'https://polskieradio.cc';
const TOKEN = '11111111-1111-4111-8111-111111111111';

function post(body) {
  return new Request(`${ORIGIN}/api/biblijni-wojownicy-modlitwy`, {
    method: 'POST',
    headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: TOKEN, ...body })
  });
}

test('isPrayerMessage detects prayers and ignores ordinary chatter', () => {
  assert.equal(isPrayerMessage('Proszę o modlitwę za zdrowie mojej mamy w imieniu Jezusa.'), true);
  assert.equal(isPrayerMessage('Cześć wszystkim, ładna dzisiaj pogoda!'), false);
});

test('sync_prayer accepts biblical prayer, deduplicates repeat sourceId, and exposes source=lumi_mess', async () => {
  const db = makeMockD1();
  const r1 = await (await handleBiblijniWojownicyApi(post({
    action: 'sync_prayer',
    source: 'lumi_mess',
    sourceId: 'chat_msg_001',
    name: 'Marek',
    text: 'Proszę o modlitwę o pokój w rodzinie w imieniu Jezusa Chrystusa.'
  }), db)).json();
  assert.equal(r1.success, true);
  assert.equal(r1.verdict, 'ok');

  const r2 = await (await handleBiblijniWojownicyApi(post({
    action: 'sync_prayer',
    source: 'lumi_mess',
    sourceId: 'chat_msg_001',
    name: 'Marek',
    text: 'Proszę o modlitwę o pokój w rodzinie w imieniu Jezusa Chrystusa.'
  }), db)).json();
  assert.equal(r2.duplicate, true);
  assert.equal(r2.intentionId, r1.intentionId);

  const st = await (await handleBiblijniWojownicyApi(new Request(`${ORIGIN}/api/biblijni-wojownicy-modlitwy`), db)).json();
  const found = st.intentions.filter(i => i.sourceRef === 'lumi_mess:chat_msg_001');
  assert.equal(found.length, 1);
  assert.equal(found[0].source, 'lumi_mess');
});

test('sync_prayer enforces biblical filter and ignores non-prayer chatter', async () => {
  const db = makeMockD1();
  const rejected = await (await handleBiblijniWojownicyApi(post({
    action: 'sync_prayer',
    source: 'lumi_mess',
    sourceId: 'chat_msg_002',
    name: 'Test',
    text: 'Proszę o modlitwę przez wstawiennictwo świętego Antoniego.'
  }), db)).json();
  assert.equal(rejected.verdict, 'reject');

  const ignored = await (await handleBiblijniWojownicyApi(post({
    action: 'sync_prayer',
    source: 'lumi_mess',
    sourceId: 'chat_msg_003',
    name: 'Test',
    text: 'Czy ktoś wie o której zaczyna się audycja?'
  }), db)).json();
  assert.equal(ignored.ignored, true);

  assert.equal(checkIntention('Test', 'Proszę o modlitwę https://spam.example').status, 'moderation');
});
