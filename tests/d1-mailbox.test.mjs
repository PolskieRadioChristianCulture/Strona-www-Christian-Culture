import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureMailboxTables, upsertMailboxMessage, listWaitingDecisions, recordOwnerDecision } from '../services/mailbox/d1-mailbox-service.js';

function makeMockD1() {
  const mailbox = new Map();
  const decisions = [];

  function stmt(sql) {
    let args = [];
    const api = {
      bind(...a) { args = a; return api; },
      async first() {
        if (sql.includes('SELECT hash FROM agent_mailbox')) {
          const row = mailbox.get(args[0]);
          return row ? { hash: row.hash } : null;
        }
        return null;
      },
      async run() {
        if (sql.includes('INSERT INTO agent_mailbox (')) {
          const [id, watek, od, adresaci_json, temat, typ, wymaga_dowodcy, czeka_na_dowodce, tresc, autor_nazwa, ludzki_tytul, ludzki_skrot, opcje_decyzji_json, statusy_json, hash, utworzono, zaktualizowano_ms] = args;
          mailbox.set(id, { id, watek, od, adresaci_json, temat, typ, wymaga_dowodcy, czeka_na_dowodce, tresc, autor_nazwa, ludzki_tytul, ludzki_skrot, opcje_decyzji_json, statusy_json, hash, utworzono, zaktualizowano_ms });
        } else if (sql.includes('INSERT INTO agent_mailbox_decisions')) {
          const [id, wiadomosc_id, decyzja, etykieta, notatka, przetworzono, utworzono_ms] = args;
          decisions.push({ id, wiadomosc_id, decyzja, etykieta, notatka, przetworzono, utworzono_ms });
        } else if (sql.includes('UPDATE agent_mailbox SET czeka_na_dowodce = 0')) {
          const row = mailbox.get(args[1]);
          if (row) row.czeka_na_dowodce = 0;
        }
        return { success: true };
      },
      async all() {
        const list = [...mailbox.values()].filter(r => r.czeka_na_dowodce === 1);
        return { results: list };
      }
    };
    return api;
  }

  return { batch: async (stmts) => { for (const s of stmts) await s.run(); }, prepare: (sql) => stmt(sql), _decisions: decisions };
}

test('D1 mailbox deduplicates unchanged hashes and handles TAK | NIE | NOWA decisions', async () => {
  const db = makeMockD1();
  await ensureMailboxTables(db);
  const msg = {
    id: 'MSG-TEST-001',
    od: 'noemi',
    do: ['dowodca'],
    temat: 'Test decyzji',
    wymagaDowodcy: true,
    czekaNaDowodce: true,
    autorNazwa: 'Noemi',
    ludzkiTytul: 'Noemi: Prezesie, potrzebna jest Twoja decyzja',
    ludzkiSkrot: 'Test decyzji | Odpowiedź: TAK | NIE | NOWA',
    opcjeDecyzji: ['TAK', 'NIE', 'NOWA'],
    hash: 'abc123',
    utworzono: '2026-12-30T12:00:00Z'
  };
  assert.equal((await upsertMailboxMessage(db, msg)).skipped, false);
  assert.equal((await upsertMailboxMessage(db, msg)).skipped, true);
  assert.equal((await listWaitingDecisions(db)).length, 1);

  const rec = await recordOwnerDecision(db, { wiadomoscId: 'MSG-TEST-001', decyzja: 'inne_rozwiazanie', notatka: 'Zrób prościej' });
  assert.equal(rec.etykieta, 'NOWA');
  assert.equal((await listWaitingDecisions(db)).length, 0);
  assert.equal(db._decisions.length, 1);
});
