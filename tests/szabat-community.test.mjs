import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PARTICIPANT_TYPES,
  INTERESTS,
  validateApplicationPayload,
  handleSzabatCommunityApi,
  badgeForType,
} from '../services/szabat-community/szabat-service.js';

function createMockDb() {
  const tables = { apps: [], consents: [], profiles: [], events: [] };
  const stmt = (sql) => {
    let params = [];
    const obj = {
      bind(...args) { params = args; return obj; },
      async run() {
        if (sql.startsWith('INSERT INTO szabat_applications')) {
          const [id, type, name, denomination, country, region, city, email, public_venue, meeting_hours, website, language, interests_json, story, created_at, updated_at] = params;
          tables.apps.push({ id, type, name, denomination, country, region, city, email, public_venue, meeting_hours, website, language, interests_json, story, status: 'pending_review', created_at, updated_at });
        } else if (sql.startsWith('INSERT INTO szabat_consents')) {
          const [id, application_id, consent_type, granted, policy_version, granted_at] = params;
          tables.consents.push({ id, application_id, consent_type, granted, policy_version, granted_at });
        }
        return { success: true };
      },
      async all() {
        if (sql.includes('FROM szabat_public_profiles')) {
          return { results: tables.profiles.filter(p => p.status === 'active') };
        }
        if (sql.includes('FROM szabat_events')) {
          return { results: tables.events.filter(e => e.status === 'approved') };
        }
        return { results: [] };
      },
      async first() {
        if (sql.includes('FROM szabat_public_profiles')) {
          return tables.profiles.find(p => p.slug === params[0] && p.status === 'active') || null;
        }
        return null;
      },
    };
    return obj;
  };
  return {
    tables,
    prepare: stmt,
    async batch(stmts) {
      for (const s of stmts) await s.run();
    },
  };
}

test('all 9 participant types and 17 interests are accepted cleanly', () => {
  assert.equal(Object.keys(PARTICIPANT_TYPES).length, 9);
  assert.equal(INTERESTS.length, 17);
  for (const type of Object.keys(PARTICIPANT_TYPES)) {
    const res = validateApplicationPayload({
      type,
      name: 'Testowa Społeczność',
      country: 'Polska',
      city: 'Warszawa',
      email: 'test@example.org',
      publicVenue: 'ul. Testowa 1',
      meetingHours: 'Sobota 10:00',
      interests: [...INTERESTS],
      consents: { terms: true, publication: false, religiousData: false, newsletter: false },
    });
    assert.equal(res.ok, true, `type ${type} should validate`);
    // Venue kept only for church/community/organization
    if (['church', 'community', 'organization'].includes(type)) {
      assert.equal(res.data.publicVenue, 'ul. Testowa 1');
    } else {
      assert.equal(res.data.publicVenue, '');
    }
    assert.equal(res.data.interests.length, 17);
  }
});

test('missing terms consent or missing religiousData consent blocks submission', () => {
  const noTerms = validateApplicationPayload({
    type: 'person', name: 'Jan', country: 'Polska', city: 'Kraków', email: 'jan@example.org',
    consents: { terms: false },
  });
  assert.equal(noTerms.ok, false);

  const noRelConsent = validateApplicationPayload({
    type: 'church', name: 'Zbór Nadzieja', denomination: 'Adwentyści Dnia Siódmego',
    country: 'Polska', city: 'Łódź', email: 'zbor@example.org',
    consents: { terms: true, religiousData: false },
  });
  assert.equal(noRelConsent.ok, false);
});

test('POST /api/szabat/applications persists privately and returns 202 without leaking email to public GET', async () => {
  const db = createMockDb();
  const postRes = await handleSzabatCommunityApi(new Request('https://polskieradio.cc/api/szabat/applications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'church',
      name: 'Wspólnota Pokój',
      denomination: 'Chrześcijanie Dnia Sobotniego',
      country: 'Polska',
      city: 'Gdańsk',
      email: 'sekretny@example.org',
      publicVenue: 'ul. Długa 10',
      meetingHours: 'Sobota 10:00',
      interests: [INTERESTS[0]],
      consents: { terms: true, publication: true, religiousData: true, newsletter: false },
    }),
  }), db);
  assert.equal(postRes.status, 202);
  const body = await postRes.json();
  assert.equal(body.ok, true);
  assert.equal(body.status, 'pending_review');
  assert.equal(db.tables.apps.length, 1);
  assert.equal(db.tables.consents.length, 4);

  // Stats stay 0 until moderation approves profile
  const stats = await (await handleSzabatCommunityApi(new Request('https://polskieradio.cc/api/szabat/stats'), db)).json();
  assert.equal(stats.churches, 0);
  assert.equal(stats.countries, 0);

  // Simulate approved profile and ensure NO email leaks
  db.tables.profiles.push({
    id: 'p1', application_id: db.tables.apps[0].id, slug: 'wspolnota-pokoj', type: 'church',
    name: 'Wspólnota Pokój', badge: badgeForType('church'), country: 'Polska', region: 'Pomorskie',
    city: 'Gdańsk', public_venue: 'ul. Długa 10', meeting_hours: 'Sobota 10:00',
    website: '', language: 'pl', interests_json: JSON.stringify([INTERESTS[0]]), story: '',
    is_ambassador: 0, is_partner: 0, status: 'active', created_at: '2027-01-01T10:00:00Z',
  });
  const listJson = await (await handleSzabatCommunityApi(new Request('https://polskieradio.cc/api/szabat/profiles'), db)).text();
  assert.equal(listJson.includes('sekretny@example.org'), false, 'private email must never appear in public profiles');

  const statsAfter = await (await handleSzabatCommunityApi(new Request('https://polskieradio.cc/api/szabat/stats'), db)).json();
  assert.equal(statsAfter.churches, 1);
  assert.equal(statsAfter.countries, 1);
});

test('POST fails closed with 503 when D1 binding is missing', async () => {
  const res = await handleSzabatCommunityApi(new Request('https://polskieradio.cc/api/szabat/applications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  }), null);
  assert.equal(res.status, 503);
});
