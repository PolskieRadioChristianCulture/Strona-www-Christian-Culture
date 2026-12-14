import assert from 'node:assert';
import { handle, validateSubmission, normalize } from '../src/index.js';

function mockKv() {
  const store = new Map();
  return {
    store,
    async get(k, type) { const v = store.get(k); if (!v) return null; return type === 'json' ? JSON.parse(v.value) : v.value; },
    async put(k, value, opts = {}) { store.set(k, { value, metadata: opts.metadata }); },
    async delete(k) { store.delete(k); },
    async list({ prefix }) {
      const keys = [...store.entries()].filter(([k]) => k.startsWith(prefix))
        .map(([name, v]) => ({ name, metadata: v.metadata }));
      return { keys, list_complete: true };
    },
  };
}
const env = () => ({ NIOSE_KV: mockKv() });
const noFetch = async () => { throw new Error('offline'); };
const req = (method, path, body, origin = 'https://polskieradio.cc') =>
  new Request('https://polskieradio.cc' + path, {
    method, headers: { 'Content-Type': 'application/json', Origin: origin, 'CF-Connecting-IP': '203.0.113.7' },
    body: body ? JSON.stringify(body) : undefined,
  });

assert.equal(normalize('Łódź'), 'lodz');
assert.ok(validateSubmission({ name: 'Anna www.zlo.pl', city: 'Lublin' }).error);
assert.ok(validateSubmission({ name: 'A', city: 'Lublin' }).error);
assert.ok(validateSubmission({ name: 'Anna', city: 'Lublin', nomName: 'a@b.pl' }).error);

const e = env();
let r = await handle(req('GET', '/api/niose-to/stats'), e, { fetchFn: noFetch });
let j = await r.json();
assert.equal(j.today.carriers, 0); assert.deepEqual(j.atlas, []);

r = await handle(req('POST', '/api/niose-to/zgloszenie',
  { name: 'Anna', city: 'Lublin', country: 'Polska', consent: true, nomName: 'Marek', nomCity: 'Toronto', website: '' }),
  e, { fetchFn: noFetch });
j = await r.json();
assert.equal(r.status, 201, JSON.stringify(j));
assert.equal(j.entry.lat, 51.25);
assert.equal(j.stats.today.carriers, 1);
assert.equal(j.stats.today.cities, 1);
assert.equal(j.stats.today.nominations, 1);
assert.equal(j.stats.today.recent[0].city, 'Lublin');
const { id, day, token } = j;

// honeypot nie zapisuje
r = await handle(req('POST', '/api/niose-to/zgloszenie',
  { name: 'Bot', city: 'Lublin', consent: true, website: 'http://spam' }), e, { fetchFn: noFetch });
assert.equal((await r.json()).honeypot, true);

// obcy origin odrzucony
r = await handle(req('POST', '/api/niose-to/zgloszenie',
  { name: 'Ewa', city: 'Kraków', consent: true }, 'https://zla.example'), e, { fetchFn: noFetch });
assert.equal(r.status, 403);

// bez zgody: liczone anonimowo, bez imienia na mapie
r = await handle(req('POST', '/api/niose-to/zgloszenie',
  { name: 'Piotr', city: 'Warszawa', consent: false }), e, { fetchFn: noFetch });
j = await r.json();
assert.equal(j.stats.today.carriers, 2);
assert.equal(j.stats.today.recent.length, 1);

// zły token nie usuwa, dobry usuwa
r = await handle(req('DELETE', '/api/niose-to/zgloszenie', { id, day, token: 'x'.repeat(40) }), e, { fetchFn: noFetch });
assert.equal(r.status, 403);
r = await handle(req('DELETE', '/api/niose-to/zgloszenie', { id, day, token }), e, { fetchFn: noFetch });
j = await r.json();
assert.equal(j.deleted, true);
assert.equal(j.stats.today.carriers, 1);
assert.equal(j.stats.today.recent.length, 0);

// limit per IP: 5 na godzinę (użyto już 2 poprawnych)
for (let i = 0; i < 3; i++) {
  r = await handle(req('POST', '/api/niose-to/zgloszenie',
    { name: 'Osoba' + 'abc'[i], city: 'Gdańsk', consent: true }), e, { fetchFn: noFetch });
  assert.equal(r.status, 201);
}
r = await handle(req('POST', '/api/niose-to/zgloszenie',
  { name: 'Szosta', city: 'Gdańsk', consent: true }), e, { fetchFn: noFetch });
assert.equal(r.status, 429);

console.log('OK: wszystkie testy Workera #NiosęTO przeszły');
