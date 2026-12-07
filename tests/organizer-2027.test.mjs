import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { PDFDocument } from 'pdf-lib';

import {
  BIBLE_BOOKS_2027,
  ALL_BIBLE_CHAPTERS,
  getDaysInMonth2027,
  getMonthFirstWeekdaySunFirst,
  formatOrganizerDate,
  isValidOrganizerDate,
  isValidOrganizerMonth,
  parseOrganizerDate,
  getDateFromDayIndex2027,
  getDailyBiblePlanSlice,
  getSabbathNotice,
  getWarsawClockInfo,
  BIBLICAL_FEASTS_2027,
  BIBLICAL_FEASTS_DOCTRINE_NOTE,
  getBiblicalFeastsForDate,
  verifyBiblePlanIntegrity
} from '../organizer/organizer-plan.js';
import { ECOSYSTEM_QR_ITEMS, buildQrSvgString } from '../organizer/organizer-qr.js';
import { buildIcsContent, buildGoogleCalendarTemplateUrl, isTimeInQuietHours } from '../organizer/organizer-extensions.js';
import {
  ORGANIZER_DICT,
  ORGANIZER_MONTHS_I18N,
  ORGANIZER_WEEKDAYS_SUN_FIRST,
  ORGANIZER_HABITS_I18N
} from '../organizer/organizer-i18n.js';
import { handleOrganizerApi } from '../services/organizer/organizer-service.js';
import worker from '../_worker.js';

const ROOT = process.cwd();

function loadQrCtor() {
  const src = fs.readFileSync(path.join(ROOT, 'js', 'vendor-qrcode.min.js'), 'utf8');
  const ctx = {
    window: {},
    navigator: { userAgent: 'node' },
    document: { documentElement: { tagName: 'HTML' }, createElement: () => ({ style: {} }) }
  };
  vm.runInNewContext(src + '; globalThis.__QR = QRCode;', ctx);
  return ctx.__QR;
}

function createMemoryOrganizerD1() {
  const support = []; // { id, source, source_event_id, supporter_uid, evidence_ref, confirmed_by, confirmed_at, revoked }
  const grants = new Map();
  const trials = new Map();
  const prefs = new Map();
  const entries = new Map(); // `${uid}|${date}`
  const goals = new Map();
  const monthly = new Map(); // `${uid}|${month}`
  const supportPromo = new Map(); // uid -> { uid, last_shown_at, last_dismissed_at, updated_at }
  const events = new Map(); // `${uid}|${id}`
  const reminders = new Map(); // uid
  const featurePrefs = new Map(); // uid -> { uid, show_biblical_feasts, updated_at }
  const auditLogs = [];

  return {
    support,
    grants,
    trials,
    prefs,
    entries,
    goals,
    monthly,
    supportPromo,
    events,
    reminders,
    featurePrefs,
    auditLogs,
    prepare(sql) {
      return {
        bind(...args) {
          return {
            async first() {
              if (sql.includes('FROM organizer_patron_grants')) {
                return grants.get(args[0]) || null;
              }
              if (sql.includes('FROM organizer_user_prefs')) {
                return prefs.get(args[0]) || null;
              }
              if (sql.includes('FROM organizer_support_promo_state')) {
                return supportPromo.get(args[0]) || null;
              }
              if (sql.includes('FROM organizer_reminder_prefs')) {
                return reminders.get(args[0]) || null;
              }
              if (sql.includes('FROM organizer_feature_prefs')) {
                return featurePrefs.get(args[0]) || null;
              }
              if (sql.includes('FROM organizer_goals')) {
                return goals.get(args[0]) || null;
              }
              if (sql.includes('FROM organizer_monthly')) {
                return monthly.get(`${args[0]}|${args[1]}`) || null;
              }
              if (sql.includes('FROM organizer_entries') && sql.includes('entry_date = ?')) {
                return entries.get(`${args[0]}|${args[1]}`) || null;
              }
              if (sql.includes('FROM cc_pro_trials')) {
                return trials.get(args[0]) || null;
              }
              return null;
            },
            async all() {
              if (sql.includes('FROM cc_verified_support')) {
                const uid = args[0];
                return {
                  results: support.filter((r) => r.supporter_uid === uid).reverse()
                };
              }
              if (sql.includes('FROM organizer_entries') && sql.includes('LIKE ?')) {
                const uid = args[0];
                const prefix = String(args[1]).replace(/%$/, '');
                const res = [...entries.values()]
                  .filter((r) => r.uid === uid && r.entry_date.startsWith(prefix))
                  .sort((a, b) => a.entry_date.localeCompare(b.entry_date));
                return { results: res };
              }
              if (sql.includes('FROM organizer_entries')) {
                const uid = args[0];
                const res = [...entries.values()]
                  .filter((r) => r.uid === uid)
                  .sort((a, b) => a.entry_date.localeCompare(b.entry_date));
                return { results: res };
              }
              if (sql.includes('FROM organizer_monthly')) {
                const uid = args[0];
                const res = [...monthly.values()]
                  .filter((r) => r.uid === uid)
                  .sort((a, b) => a.month_key.localeCompare(b.month_key));
                return { results: res };
              }
              if (sql.includes('FROM organizer_events')) {
                const uid = args[0];
                let res = [...events.values()].filter((r) => r.uid === uid && !r.deleted);
                if (sql.includes('GROUP BY event_date')) {
                  const counts = new Map();
                  for (const r of res) counts.set(r.event_date, (counts.get(r.event_date) || 0) + 1);
                  return { results: [...counts.entries()].map(([event_date, cnt]) => ({ event_date, cnt })) };
                }
                if (sql.includes('event_date = ?')) {
                  res = res.filter((r) => r.event_date === args[1]);
                } else if (sql.includes('LIKE ?')) {
                  const prefix = String(args[1]).replace(/%$/, '');
                  res = res.filter((r) => r.event_date.startsWith(prefix));
                }
                res.sort((a, b) => `${a.event_date}|${a.start_time}`.localeCompare(`${b.event_date}|${b.start_time}`));
                return { results: res };
              }
              return { results: [] };
            },
            async run() {
              if (sql.includes('INSERT INTO organizer_user_prefs')) {
                const [uid, edition, theme, motion, onboarding_done, updated_at] = args;
                prefs.set(uid, { uid, edition, theme, motion, onboarding_done, updated_at });
                return { success: true };
              }
              if (sql.includes('INSERT INTO organizer_support_promo_state')) {
                const [uid, last_shown_at, last_dismissed_at, updated_at] = args;
                const prev = supportPromo.get(uid) || { last_shown_at: 0, last_dismissed_at: 0 };
                supportPromo.set(uid, {
                  uid,
                  last_shown_at: Math.max(prev.last_shown_at || 0, Number(last_shown_at) || 0),
                  last_dismissed_at: Math.max(prev.last_dismissed_at || 0, Number(last_dismissed_at) || 0),
                  updated_at
                });
                return { success: true };
              }
              if (sql.includes('INSERT INTO organizer_goals')) {
                const [uid, faith_god, family_relations, character_health, work_finance, mission_service, thanksgiving, updated_at] = args;
                goals.set(uid, { uid, faith_god, family_relations, character_health, work_finance, mission_service, thanksgiving, updated_at });
                return { success: true };
              }
              if (sql.includes('INSERT INTO organizer_monthly')) {
                const [uid, month_key, plan_goals, plan_prayer_service, plan_important_dates, summary_thanks, summary_word, summary_relations, summary_service, summary_next_month, updated_at] = args;
                monthly.set(`${uid}|${month_key}`, { uid, month_key, plan_goals, plan_prayer_service, plan_important_dates, summary_thanks, summary_word, summary_relations, summary_service, summary_next_month, updated_at });
                return { success: true };
              }
              if (sql.includes('INSERT INTO organizer_entries')) {
                const [uid, entry_date, bible_done, reflection, prayer, gratitude, task1, task1_done, task2, task2_done, task3, task3_done, habits_json, service_note, family_note, finance_note, growth_note, evening_note, updated_at] = args;
                entries.set(`${uid}|${entry_date}`, {
                  uid, entry_date, bible_done, reflection, prayer, gratitude,
                  task1, task1_done, task2, task2_done, task3, task3_done,
                  habits_json, service_note, family_note, finance_note, growth_note, evening_note, updated_at
                });
                return { success: true };
              }
              if (sql.includes('INSERT INTO cc_verified_support')) {
                const [source, source_event_id, supporter_uid, evidence_ref, confirmed_by, confirmed_at] = args;
                support.push({ id: support.length + 1, source, source_event_id, supporter_uid, evidence_ref, confirmed_by, confirmed_at, revoked: 0 });
                return { success: true };
              }
              if (sql.includes('UPDATE cc_verified_support SET revoked = 1')) {
                for (const row of support) {
                  if (row.supporter_uid === args[0]) row.revoked = 1;
                }
                return { success: true };
              }
              if (sql.includes('INSERT INTO organizer_patron_grants')) {
                const isRevoke = sql.includes('1, ?, ?, ?') || sql.includes('SET revoked = 1');
                const [uid, tier, source, expires_at, notes, granted_by, updated_at] = args;
                grants.set(uid, { uid, tier, source, expires_at, revoked: isRevoke ? 1 : 0, notes, granted_by, updated_at });
                return { success: true };
              }
              if (sql.includes('DELETE FROM organizer_entries')) {
                for (const k of [...entries.keys()]) if (k.startsWith(args[0] + '|')) entries.delete(k);
                return { success: true };
              }
              if (sql.includes('DELETE FROM organizer_monthly')) {
                for (const k of [...monthly.keys()]) if (k.startsWith(args[0] + '|')) monthly.delete(k);
                return { success: true };
              }
              if (sql.includes('DELETE FROM organizer_goals')) {
                goals.delete(args[0]);
                return { success: true };
              }
              if (sql.includes('DELETE FROM organizer_user_prefs')) {
                prefs.delete(args[0]);
                return { success: true };
              }
              if (sql.includes('DELETE FROM organizer_support_promo_state')) {
                supportPromo.delete(args[0]);
                return { success: true };
              }
              if (sql.includes('INSERT INTO organizer_events')) {
                const [uid, id, event_date, title, start_time, end_time, all_day, category, reminder_minutes, recurrence, notes, gcal_event_id, updated_at] = args;
                events.set(`${uid}|${id}`, { uid, id, event_date, title, start_time, end_time, all_day, category, reminder_minutes, recurrence, notes, gcal_event_id, updated_at, deleted: 0 });
                return { success: true };
              }
              if (sql.includes('UPDATE organizer_events')) {
                const [updated_at, uid, id] = args;
                const prev = events.get(`${uid}|${id}`);
                if (prev) events.set(`${uid}|${id}`, { ...prev, deleted: 1, updated_at });
                return { success: true };
              }
              if (sql.includes('DELETE FROM organizer_events')) {
                for (const k of [...events.keys()]) if (k.startsWith(args[0] + '|')) events.delete(k);
                return { success: true };
              }
              if (sql.includes('INSERT INTO organizer_reminder_prefs')) {
                const [uid, enabled, morning_time, evening_time, sabbath_reminder, sabbath_time, quiet_start, quiet_end, custom_habits_json, updated_at] = args;
                reminders.set(uid, { uid, enabled, morning_time, evening_time, sabbath_reminder, sabbath_time, quiet_start, quiet_end, custom_habits_json, updated_at });
                return { success: true };
              }
              if (sql.includes('DELETE FROM organizer_reminder_prefs')) {
                reminders.delete(args[0]);
                return { success: true };
              }
              if (sql.includes('INSERT INTO organizer_feature_prefs')) {
                const [uid, show_biblical_feasts, updated_at] = args;
                featurePrefs.set(uid, { uid, show_biblical_feasts: Number(show_biblical_feasts) || 0, updated_at });
                return { success: true };
              }
              if (sql.includes('DELETE FROM organizer_feature_prefs')) {
                featurePrefs.delete(args[0]);
                return { success: true };
              }
              if (sql.includes('INSERT INTO cc_pro_audit_log')) {
                auditLogs.push(args);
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

test('Calendar 2027 & 66-book / 1189-chapter Bible plan integrity (365 non-leap days, Nd–So)', () => {
  const integrity = verifyBiblePlanIntegrity();
  assert.equal(integrity.booksCount, 66);
  assert.equal(integrity.chaptersTotal, 1189);
  assert.equal(integrity.daysTotal, 365);
  assert.equal(integrity.is2027NonLeap, true);
  assert.equal(integrity.sequential1189Coverage, true);

  assert.equal(BIBLE_BOOKS_2027.length, 66);
  assert.equal(ALL_BIBLE_CHAPTERS.length, 1189);

  // Month lengths & day boundaries (Jan 31 -> Feb 1 -> Feb 28 -> Mar 1 -> Dec 31)
  assert.equal(getDaysInMonth2027(0), 31);
  assert.equal(getDaysInMonth2027(1), 28);
  assert.equal(getDaysInMonth2027(11), 31);
  assert.equal(isValidOrganizerDate('2027-02-28'), true);
  assert.equal(isValidOrganizerDate('2027-02-29'), false);
  assert.equal(isValidOrganizerDate('2027-04-31'), false);
  assert.equal(isValidOrganizerDate('2026-12-07'), true);
  assert.equal(isValidOrganizerDate('2026-12-31'), true);
  assert.equal(isValidOrganizerDate('2026-11-30'), false);
  assert.equal(isValidOrganizerDate('2028-01-01'), false);
  assert.equal(isValidOrganizerMonth('2026-12'), true);
  assert.equal(isValidOrganizerMonth('2026-11'), false);
  assert.equal(isValidOrganizerMonth('2027-01'), true);
  assert.equal(isValidOrganizerMonth('2027-13'), false);

  // Jan 1, 2027 is Friday (5) in Nd(0)..So(6)
  assert.equal(getMonthFirstWeekdaySunFirst(0), 5);
  assert.equal(parseOrganizerDate('2027-01-01').dayNumber, 1);
  assert.equal(parseOrganizerDate('2027-01-31').dayIndex + 1, 31);
  assert.equal(parseOrganizerDate('2027-02-01').dayNumber, 32);
  assert.equal(parseOrganizerDate('2027-12-31').dayNumber, 365);

  // Check all 365 days sequentially + Sabbath messages
  for (let i = 0; i < 365; i++) {
    const dStr = getDateFromDayIndex2027(i);
    assert.ok(isValidOrganizerDate(dStr), `Missing day ${i}`);
    const slice = getDailyBiblePlanSlice(i);
    assert.ok(slice && slice.chaptersCount >= 1 && slice.text.length > 0, `Empty slice on day ${i}`);
    const wd = parseOrganizerDate(dStr).weekday;
    const sab = getSabbathNotice(dStr);
    if (wd === 5) assert.match(sab, /przygotowanie do szabatu/i);
    else if (wd === 6) assert.match(sab, /szabat do zachodu/i);
    else assert.equal(sab, '');
  }

  assert.equal(getDailyBiblePlanSlice(0).text, 'Księga Rodzaju 1–3');
  assert.ok(getDailyBiblePlanSlice(364).text.includes('Apokalipsa Jana'));
  assert.ok(getDailyBiblePlanSlice(364).text.endsWith('22'));

  // Europe/Warsaw greeting windows
  assert.equal(getWarsawClockInfo(Date.parse('2027-01-15T01:00:00Z')).greeting, 'Spokojnej nocy.');
  assert.equal(getWarsawClockInfo(Date.parse('2027-01-15T07:00:00Z')).greeting, 'Dzień dobry.');
  assert.equal(getWarsawClockInfo(Date.parse('2027-01-15T13:00:00Z')).greeting, 'Dobrego popołudnia.');
  assert.equal(getWarsawClockInfo(Date.parse('2027-01-15T19:00:00Z')).greeting, 'Dobry wieczór.');
});

test('QR SVGs keep exact 4-module quiet zone and all 10 ecosystem URLs', () => {
  const QRCodeCtor = loadQrCtor();
  assert.equal(ECOSYSTEM_QR_ITEMS.length, 10);
  for (const item of ECOSYSTEM_QR_ITEMS) {
    const svg = buildQrSvgString(item.url, { QRCodeCtor, quietZone: 4 });
    const vb = /viewBox="0 0 (\d+) (\d+)"/.exec(svg);
    assert.ok(vb, `Missing viewBox on QR ${item.id}`);
    const total = Number(vb[1]);
    assert.equal(total, Number(vb[2]));
    const rects = [...svg.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="1"\/>/g)];
    assert.ok(rects.length > 20, `Empty QR rects for ${item.id}`);
    for (const [, xStr, yStr, wStr] of rects) {
      const x = Number(xStr), y = Number(yStr), w = Number(wStr);
      assert.ok(x >= 4 && x + w <= total - 4, `Quiet zone violated horizontally for ${item.id}`);
      assert.ok(y >= 4 && y + 1 <= total - 4, `Quiet zone violated vertically for ${item.id}`);
    }
  }
});

test('Security, auth, paywall, IDOR, CSRF, export, delete & expiry/revocation enforcement', async () => {
  const db = createMemoryOrganizerD1();
  const env = {
    AI_OWNER_UID: 'uid_owner_001',
    CC_PRO_SIGNING_SECRET: 'test-organizer-secret-2027'
  };

  // Seed a non-patron with a 7-day trial in cc_pro_trials to prove trial NEVER unlocks Feb–Dec
  db.trials.set('uid_free_trial', {
    uid: 'uid_free_trial',
    started_at: '2027-01-10T00:00:00Z',
    expires_at: '2027-01-17T00:00:00Z',
    source_app: 'wspieramto'
  });

  const verifyToken = async (tok) => {
    if (tok === 'tok_owner') return { sub: 'uid_owner_001', email: 'nazirczarkes@gmail.com', email_verified: true, aud: 'lumina-cc', iss: 'https://securetoken.google.com/lumina-cc', name: 'Cezary' };
    if (tok === 'tok_free') return { sub: 'uid_free_trial', email: 'free@example.com', email_verified: true, aud: 'lumina-cc', iss: 'https://securetoken.google.com/lumina-cc', name: 'Jan' };
    if (tok === 'tok_patron') return { sub: 'uid_patron_1', email: 'patron@example.com', email_verified: true, aud: 'lumina-cc', iss: 'https://securetoken.google.com/lumina-cc', name: 'Anna' };
    if (tok === 'tok_other_patron') return { sub: 'uid_patron_2', email: 'other@example.com', email_verified: true, aud: 'lumina-cc', iss: 'https://securetoken.google.com/lumina-cc', name: 'Piotr' };
    return null;
  };

  const rozwazaniaJson = fs.readFileSync(path.join(ROOT, 'rozwazania_baza.json'), 'utf8');
  const fetchAsset = async (assetUrl) => {
    const pathname = new URL(assetUrl).pathname;
    if (pathname === '/rozwazania_baza.json') {
      return new Response(rozwazaniaJson, { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
    }
    if (pathname === '/data/daily-course-push.json') {
      return new Response(JSON.stringify({ lessons: [] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (pathname === '/organizer/blizej-boga-2027-styczen-a5.pdf' || pathname === '/organizer/private-assets/blizej-boga-2027-pelny-a5.pdf') {
      return new Response('%PDF-1.4\n%test', { status: 200, headers: { 'Content-Type': 'application/pdf' } });
    }
    return new Response('Not Found', { status: 404 });
  };

  let nowMs = Date.parse('2026-12-07T10:00:00Z');
  const call = (req) => handleOrganizerApi(req, env, { db, verifyToken, fetchAsset, nowMs });

  // 1. Anonymous rules (Dec 2026 + Jan 2027 open; Feb–Dec 2027 locked; today's devotion live)
  const anonBoot = await (await call(new Request('https://polskieradio.cc/api/organizer/bootstrap'))).json();
  assert.equal(anonBoot.authenticated, false);
  assert.equal(anonBoot.access.hasYearAccess, false);
  assert.equal(anonBoot.csrfToken, '');

  const decDevRes = await call(new Request('https://polskieradio.cc/api/organizer/devotion?date=2026-12-07'));
  assert.equal(decDevRes.status, 200);
  const decDev = await decDevRes.json();
  assert.equal(decDev.published, true);
  assert.equal(decDev.lesson?.number, 68);
  assert.equal(decDev.lesson?.reading, 'Wj 38:1–31');

  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/entries?month=2026-12'))).status, 200);
  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/entries?month=2027-01'))).status, 200);
  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/entries?month=2027-02'))).status, 403);
  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/day?date=2027-12-31'))).status, 403);
  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/print-pdf?scope=january'))).status, 200);
  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/print-pdf?scope=year'))).status, 401);
  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/day?date=2027-01-01', {
    method: 'PUT',
    headers: { Origin: 'https://polskieradio.cc', 'Content-Type': 'application/json' },
    body: JSON.stringify({ reflection: 'x' })
  }))).status, 401);

  // 2. Direct worker protection against /organizer/private-assets/
  let assetReads = 0;
  const blockedRes = await worker.fetch(
    new Request('https://polskieradio.cc/organizer/private-assets/blizej-boga-2027-pelny-a5.pdf'),
    { ASSETS: { fetch() { assetReads++; return new Response('nope'); } } },
    {}
  );
  assert.equal(blockedRes.status, 404);
  assert.equal(assetReads, 0);

  // 3. Regular user with trial: January allowed, Feb–Dec & year PDF strictly 403
  const freeBoot = await (await call(new Request('https://polskieradio.cc/api/organizer/bootstrap', {
    headers: { Authorization: 'Bearer tok_free' }
  }))).json();
  assert.equal(freeBoot.authenticated, true);
  assert.equal(freeBoot.access.hasYearAccess, false);
  assert.equal(freeBoot.access.tier, 'free');

  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/day?date=2027-01-05', {
    method: 'PUT',
    headers: {
      Authorization: 'Bearer tok_free',
      Origin: 'https://polskieradio.cc',
      'X-CC-CSRF': freeBoot.csrfToken,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ reflection: 'Moja notatka ze stycznia' })
  }))).status, 200);

  // Cross-origin & invalid CSRF rejected
  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/day?date=2027-01-05', {
    method: 'PUT',
    headers: {
      Authorization: 'Bearer tok_free',
      Origin: 'https://evil.example',
      'X-CC-CSRF': freeBoot.csrfToken,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ reflection: 'evil' })
  }))).status, 403);

  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/day?date=2027-01-05', {
    method: 'PUT',
    headers: {
      Authorization: 'Bearer tok_free',
      Origin: 'https://polskieradio.cc',
      'X-CC-CSRF': 'forged_csrf_token_0000000000',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ reflection: 'evil' })
  }))).status, 403);

  // Non-patron cannot write or read Feb–Dec or download full year PDF
  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/day?date=2027-02-01', {
    method: 'PUT',
    headers: {
      Authorization: 'Bearer tok_free',
      Origin: 'https://polskieradio.cc',
      'X-CC-CSRF': freeBoot.csrfToken,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ reflection: 'bypass', tier: 'patron' })
  }))).status, 403);

  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/print-pdf?scope=year', {
    headers: { Authorization: 'Bearer tok_free' }
  }))).status, 403);

  // Non-owner cannot use admin patron grant endpoint
  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/admin/patron', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer tok_free',
      Origin: 'https://polskieradio.cc',
      'X-CC-CSRF': freeBoot.csrfToken,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ targetUid: 'uid_free_trial', action: 'grant' })
  }))).status, 403);

  // 4. Owner grants mecenas to uid_patron_1 with future expiration
  const ownerBoot = await (await call(new Request('https://polskieradio.cc/api/organizer/bootstrap', {
    headers: { Authorization: 'Bearer tok_owner' }
  }))).json();
  assert.equal(ownerBoot.isOwner, true);
  assert.equal(ownerBoot.access.hasYearAccess, true);

  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/admin/patron', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer tok_owner',
      Origin: 'https://polskieradio.cc',
      'X-CC-CSRF': ownerBoot.csrfToken,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      targetUid: 'uid_patron_1',
      action: 'grant',
      tier: 'mecenas',
      source: 'zrzutka',
      expiresAt: '2027-06-01T00:00:00Z'
    })
  }))).status, 200);

  const patronBoot = await (await call(new Request('https://polskieradio.cc/api/organizer/bootstrap', {
    headers: { Authorization: 'Bearer tok_patron' }
  }))).json();
  assert.equal(patronBoot.access.hasYearAccess, true);
  assert.equal(patronBoot.access.tier, 'mecenas');

  // Patron saves Feb 14 note + downloads full year PDF
  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/day?date=2027-02-14', {
    method: 'PUT',
    headers: {
      Authorization: 'Bearer tok_patron',
      Origin: 'https://polskieradio.cc',
      'X-CC-CSRF': patronBoot.csrfToken,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ prayer: 'Prywatna modlitwa z lutego', habits: [true, true, false, false, false, false] })
  }))).status, 200);
  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/print-pdf?scope=year', {
    headers: { Authorization: 'Bearer tok_patron' }
  }))).status, 200);

  // IDOR check: another patron gets 403/empty on uid_patron_1's Feb 14 without own access or sees only own records
  db.support.push({ id: 99, source: 'patronite', source_event_id: 'e99', supporter_uid: 'uid_patron_2', evidence_ref: 'ref', confirmed_by: 'uid_owner_001', confirmed_at: '2027-01-01T00:00:00Z', revoked: 0 });
  const otherDay = await (await call(new Request('https://polskieradio.cc/api/organizer/day?date=2027-02-14', {
    headers: { Authorization: 'Bearer tok_other_patron' }
  }))).json();
  assert.equal(otherDay.entry, null);

  // 5. After expiration: cannot write or open blank Feb days, CAN read/export previously saved note & delete own data
  nowMs = Date.parse('2027-07-01T00:00:00Z');
  const expiredBoot = await (await call(new Request('https://polskieradio.cc/api/organizer/bootstrap', {
    headers: { Authorization: 'Bearer tok_patron' }
  }))).json();
  assert.equal(expiredBoot.access.hasYearAccess, false);
  assert.equal(expiredBoot.access.expired, true);

  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/day?date=2027-02-15', {
    headers: { Authorization: 'Bearer tok_patron' }
  }))).status, 403);
  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/day?date=2027-02-14', {
    method: 'PUT',
    headers: {
      Authorization: 'Bearer tok_patron',
      Origin: 'https://polskieradio.cc',
      'X-CC-CSRF': expiredBoot.csrfToken,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ prayer: 'edytowane po wygasnieciu' })
  }))).status, 403);

  // Previously saved row IS readable read-only & exportable
  const savedReadResp = await call(new Request('https://polskieradio.cc/api/organizer/day?date=2027-02-14', {
    headers: { Authorization: 'Bearer tok_patron' }
  }));
  assert.equal(savedReadResp.status, 200);
  const savedRead = await savedReadResp.json();
  assert.equal(savedRead.readOnlyHistory, true);
  assert.equal(savedRead.editable, false);
  assert.equal(savedRead.entry.prayer, 'Prywatna modlitwa z lutego');

  const expResp = await call(new Request('https://polskieradio.cc/api/organizer/export', {
    headers: { Authorization: 'Bearer tok_patron' }
  }));
  assert.equal(expResp.status, 200);
  const expJson = await expResp.json();
  assert.equal(expJson.entries.length, 1);
  assert.equal(expJson.entries[0].prayer, 'Prywatna modlitwa z lutego');

  // Explicit delete removes user's own data cleanly
  const delResp = await call(new Request('https://polskieradio.cc/api/organizer/data', {
    method: 'DELETE',
    headers: {
      Authorization: 'Bearer tok_patron',
      Origin: 'https://polskieradio.cc',
      'X-CC-CSRF': expiredBoot.csrfToken,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ confirm: 'DELETE_MY_ORGANIZER_DATA' })
  }));
  assert.equal(delResp.status, 200);
  assert.equal((await call(new Request('https://polskieradio.cc/api/organizer/day?date=2027-02-14', {
    headers: { Authorization: 'Bearer tok_patron' }
  }))).status, 403);

  // 6. Devotion fallback honest state when missing/unavailable
  const devMissing = await (await call(new Request('https://polskieradio.cc/api/organizer/devotion?date=2027-05-10'))).json();
  assert.equal(devMissing.published, false);
  assert.equal(devMissing.status, 'not_published_yet');
});

test('Generated A5 PDF files exist with exact page counts (40 & 396) and zero prototype leaks in organizer HTML', async () => {
  const janPdf = await PDFDocument.load(fs.readFileSync(path.join(ROOT, 'organizer/blizej-boga-2027-styczen-a5.pdf')));
  const fullPdf = await PDFDocument.load(fs.readFileSync(path.join(ROOT, 'organizer/private-assets/blizej-boga-2027-pelny-a5.pdf')));
  assert.equal(janPdf.getPageCount(), 40);
  assert.equal(fullPdf.getPageCount(), 396);
  assert.ok(Math.abs(fullPdf.getPage(0).getWidth() - 420) < 2);
  assert.ok(Math.abs(fullPdf.getPage(0).getHeight() - 595) < 2);

  const html = fs.readFileSync(path.join(ROOT, 'organizer/index.html'), 'utf8');
  assert.doesNotMatch(html, /demoBox|agentGuide|previewYear|Mission\s*Control/i);
  assert.ok(html.includes('Polskie Radio Christian Culture'));
  assert.ok(html.includes('polskieradio.cc'));
  assert.ok(html.includes('/app-christian-culture.png'));

  // Prevent stale CDN/browser ES-module mismatch: index.html and organizer-app.js sub-imports must share exact ?v= tag
  const cssVer = /\/organizer\/organizer\.css\?v=([A-Za-z0-9_]+)/.exec(html)?.[1];
  const jsVer = /\/organizer\/organizer-app\.js\?v=([A-Za-z0-9_]+)/.exec(html)?.[1];
  assert.ok(cssVer && jsVer, 'organizer/index.html must version organizer.css and organizer-app.js');
  assert.equal(cssVer, jsVer, 'organizer.css and organizer-app.js ?v= versions must match');
  const appJs = fs.readFileSync(path.join(ROOT, 'organizer/organizer-app.js'), 'utf8');
  const planVer = /from '\.\/organizer-plan\.js\?v=([A-Za-z0-9_]+)'/.exec(appJs)?.[1];
  const qrVer = /from '\.\/organizer-qr\.js\?v=([A-Za-z0-9_]+)'/.exec(appJs)?.[1];
  assert.equal(planVer, jsVer, 'organizer-plan.js ES import must carry matching ?v= tag to prevent 7-day CDN cache mismatch');
  assert.equal(qrVer, jsVer, 'organizer-qr.js ES import must carry matching ?v= tag to prevent 7-day CDN cache mismatch');
});

test('Attractive organizer aliases (including /Organizer2027) 301-redirect cleanly without colliding with /kalendarz-2027', async () => {
  const aliases = [
    '/Organizer2027',
    '/organizer2027',
    '/organizer2027/',
    '/Organizer',
    '/organizer-2027',
    '/organizer-biblijny',
    '/biblijny-organizer',
    '/biblijny-organizer-2027',
    '/blizej-boga',
    '/bli%C5%BCej-boga',
    '/blizejboga',
    '/blizej-boga-2027',
    '/blizejboga2027',
    '/rok-z-jezusem',
    '/rok-z-bogiem',
    '/365-z-bogiem',
    '/planer-2027',
    '/moj-planer-2027',
    '/moj-2027',
    '/closer-to-god',
    '/bible-organizer'
  ];

  const env = { ASSETS: { async fetch() { return new Response('Not Found', { status: 404 }); } } };
  for (const pathAlias of aliases) {
    const res = await worker.fetch(new Request(`https://polskieradio.cc${pathAlias}?utm_source=alias`), env, {});
    assert.equal(res.status, 301, `Expected 301 for ${pathAlias}`);
    assert.equal(res.headers.get('location'), 'https://polskieradio.cc/organizer?utm_source=alias', `Unexpected target for ${pathAlias}`);
  }

  // Ensure existing /kalendarz-2027 still resolves to /kalendarz (NOT /organizer)
  const calEnv = { ASSETS: { async fetch() { return new Response('ok', { status: 200 }); } } };
  const calRes = await worker.fetch(new Request('https://polskieradio.cc/kalendarz-2027'), calEnv, {});
  assert.ok([301, 302].includes(calRes.status), '/kalendarz-2027 should use existing calendar redirect');
  assert.equal(calRes.headers.get('location'), 'https://polskieradio.cc/kalendarz');
});

test('Organizer 2027 is registered in CC Analytics, Google Analytics, Ecosystem Search, Knowledge Graph, Sitemaps, Robots, and AI SEO/llms.txt', async () => {
  const html = fs.readFileSync(path.join(ROOT, 'organizer/index.html'), 'utf8');
  assert.match(html, /G-Y4EFTVBPE3/);
  assert.match(html, /\/js\/cc-analytics\.js\?v=20261026_1/);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /"@type":\s*"WebApplication"/);
  assert.match(html, /"@type":\s*"FAQPage"/);
  assert.match(html, /"@type":\s*"BreadcrumbList"/);
  assert.match(html, /https:\/\/polskieradio\.cc\/organizer\/llms\.txt/);
  assert.match(html, /id="organizerPromoBannerSlot"[^>]*hidden/);

  // cc-analytics detectServiceGroup classifies /organizer and aliases as 'organizer'
  const analyticsSrc = fs.readFileSync(path.join(ROOT, 'js/cc-analytics.js'), 'utf8');
  const ctx = {
    window: { gtag: () => {} },
    document: { addEventListener: () => {}, getElementById: () => null },
    location: { pathname: '/organizer', origin: 'https://polskieradio.cc', href: 'https://polskieradio.cc/organizer' },
    navigator: {},
    URL,
    Date
  };
  vm.runInNewContext(analyticsSrc, ctx);
  assert.equal(ctx.window.CCAnalyticsMC.detectServiceGroup('/organizer'), 'organizer');
  assert.equal(ctx.window.CCAnalyticsMC.detectServiceGroup('/Organizer2027'), 'organizer');

  // organizer/llms.txt and root llms files include /organizer & /Organizer2027
  const orgLlms = fs.readFileSync(path.join(ROOT, 'organizer/llms.txt'), 'utf8');
  assert.match(orgLlms, /https:\/\/polskieradio\.cc\/organizer/);
  assert.match(orgLlms, /https:\/\/polskieradio\.cc\/Organizer2027/);
  const rootLlms = fs.readFileSync(path.join(ROOT, 'llms.txt'), 'utf8');
  assert.match(rootLlms, /https:\/\/polskieradio\.cc\/organizer/);
  const fullLlms = fs.readFileSync(path.join(ROOT, 'llms-full.txt'), 'utf8');
  assert.match(fullLlms, /https:\/\/polskieradio\.cc\/organizer\/llms\.txt/);

  // Sitemaps, Robots & Search Catalog
  const pagesSitemap = fs.readFileSync(path.join(ROOT, 'sitemaps/pages.xml'), 'utf8');
  assert.match(pagesSitemap, /<loc>https:\/\/polskieradio\.cc\/organizer<\/loc>/);
  const robots = fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8');
  assert.match(robots, /Disallow:\s*\/api\/organizer\//);
  assert.match(robots, /Disallow:\s*\/organizer\/private-assets\//);

  const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'szukaj/catalog.json'), 'utf8'));
  const searchIdx = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/cc-search-index.json'), 'utf8'));
  assert.ok(catalog.items.some((x) => x.url === 'https://polskieradio.cc/organizer'));
  assert.ok(searchIdx.items.some((x) => x.url === 'https://polskieradio.cc/organizer'));
});

test('Organizer wspieramTO support promo syncs per UID in D1, resets on erase, and includes CC-ONE integration without cross symbols', async () => {
  const db = createMemoryOrganizerD1();
  const env = { AI_OWNER_UID: 'uid_owner_001', CC_PRO_SIGNING_SECRET: 'test-promo-secret-2027' };
  const verifyToken = async (tok) => {
    if (tok === 'tok_u1') return { sub: 'uid_promo_1', email: 'u1@example.com', email_verified: true, aud: 'lumina-cc', iss: 'https://securetoken.google.com/lumina-cc', name: 'Ewa' };
    if (tok === 'tok_u2') return { sub: 'uid_promo_2', email: 'u2@example.com', email_verified: true, aud: 'lumina-cc', iss: 'https://securetoken.google.com/lumina-cc', name: 'Adam' };
    return null;
  };
  const nowMs = Date.parse('2026-12-07T15:00:00Z');
  const call = (req) => handleOrganizerApi(req, env, { db, verifyToken, fetchAsset: async () => new Response('ok', { status: 200 }), nowMs });

  const boot1 = await (await call(new Request('https://polskieradio.cc/api/organizer/bootstrap', {
    headers: { Authorization: 'Bearer tok_u1' }
  }))).json();
  assert.deepEqual(boot1.supportPromo, { lastShownAt: 0, lastDismissedAt: 0 });

  const shownTs = nowMs - 60_000;
  const dismissedTs = nowMs - 30_000;
  const putRes = await call(new Request('https://polskieradio.cc/api/organizer/preferences', {
    method: 'PUT',
    headers: {
      Authorization: 'Bearer tok_u1',
      Origin: 'https://polskieradio.cc',
      'X-CC-CSRF': boot1.csrfToken,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      edition: 'kobieta',
      theme: 'light',
      motion: 'auto',
      onboardingDone: true,
      supportPromoLastShownAt: shownTs,
      supportPromoLastDismissedAt: dismissedTs
    })
  }));
  assert.equal(putRes.status, 200);
  const putJson = await putRes.json();
  assert.equal(putJson.supportPromo.lastShownAt, shownTs);
  assert.equal(putJson.supportPromo.lastDismissedAt, dismissedTs);

  // Isolated per UID
  const boot1After = await (await call(new Request('https://polskieradio.cc/api/organizer/bootstrap', {
    headers: { Authorization: 'Bearer tok_u1' }
  }))).json();
  const boot2After = await (await call(new Request('https://polskieradio.cc/api/organizer/bootstrap', {
    headers: { Authorization: 'Bearer tok_u2' }
  }))).json();
  assert.deepEqual(boot1After.supportPromo, { lastShownAt: shownTs, lastDismissedAt: dismissedTs });
  assert.deepEqual(boot2After.supportPromo, { lastShownAt: 0, lastDismissedAt: 0 });

  // Erasing user data also wipes promo timestamps
  const delRes = await call(new Request('https://polskieradio.cc/api/organizer/data', {
    method: 'DELETE',
    headers: {
      Authorization: 'Bearer tok_u1',
      Origin: 'https://polskieradio.cc',
      'X-CC-CSRF': boot1.csrfToken,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ confirm: 'DELETE_MY_ORGANIZER_DATA' })
  }));
  assert.equal(delRes.status, 200);
  const boot1Erased = await (await call(new Request('https://polskieradio.cc/api/organizer/bootstrap', {
    headers: { Authorization: 'Bearer tok_u1' }
  }))).json();
  assert.deepEqual(boot1Erased.supportPromo, { lastShownAt: 0, lastDismissedAt: 0 });

  // HTML contract: CC-ONE scripts, required Polish copy, links, zero cross symbols
  const html = fs.readFileSync(path.join(ROOT, 'organizer/index.html'), 'utf8');
  assert.match(html, /\/js\/cc-pro-manager\.js\?v=20261128_ccone5/);
  assert.match(html, /\/components\/cc-wspieramto-modal\.js\?v=20261127_wt4/);
  const promoSection = /<section id="organizerPromoBannerSlot"[\s\S]*?<\/section>/.exec(html)?.[0] || '';
  assert.ok(promoSection.length > 400);
  assert.match(promoSection, /RAZEM TWORZYMY DOBRE DZIEŁO/);
  assert.match(promoSection, /Wzrastaj z Bogiem przez cały rok!/);
  assert.match(promoSection, /Pomóż nam pomagać innym\./);
  assert.match(promoSection, /https:\/\/patronite\.pl\/z\/fundacja-christian-culture/);
  assert.match(promoSection, /https:\/\/zrzutka\.pl\/rs4g4v/);
  assert.doesNotMatch(promoSection, /[✝†✟✠✚➕]/u);
});

test('Organizer events & reminders API enforces Dec/Jan free access, Feb+ patron gate, UID isolation, export & delete', async () => {
  const db = createMemoryOrganizerD1();
  const env = { AI_OWNER_UID: 'uid_owner_001', CC_PRO_SIGNING_SECRET: 'test-events-secret-2027' };
  const verifyToken = async (tok) => {
    if (tok === 'tok_ev_1') return { sub: 'uid_ev_1', email: 'ev1@example.com', email_verified: true, aud: 'lumina-cc', iss: 'https://securetoken.google.com/lumina-cc', name: 'Jan' };
    if (tok === 'tok_ev_2') return { sub: 'uid_ev_2', email: 'ev2@example.com', email_verified: true, aud: 'lumina-cc', iss: 'https://securetoken.google.com/lumina-cc', name: 'Maria' };
    return null;
  };
  const nowMs = Date.parse('2026-12-07T16:00:00Z');
  const call = (req) => handleOrganizerApi(req, env, { db, verifyToken, fetchAsset: async () => new Response('ok', { status: 200 }), nowMs });

  const boot1 = await (await call(new Request('https://polskieradio.cc/api/organizer/bootstrap', { headers: { Authorization: 'Bearer tok_ev_1' } }))).json();
  const h1 = { Authorization: 'Bearer tok_ev_1', Origin: 'https://polskieradio.cc', 'X-CC-CSRF': boot1.csrfToken, 'Content-Type': 'application/json' };

  // Save reminder prefs & custom habits
  const remRes = await call(new Request('https://polskieradio.cc/api/organizer/reminders', {
    method: 'PUT',
    headers: h1,
    body: JSON.stringify({ enabled: true, morningTime: '06:45', eveningTime: '21:00', sabbathReminder: true, sabbathTime: '15:30', quietStart: '22:00', quietEnd: '06:00', customHabits: ['Słowo Boże', 'Modlitwa 15m', 'Woda', 'Spacer', 'Post', 'Wspólnota'] })
  }));
  assert.equal(remRes.status, 200);
  const remJson = await remRes.json();
  assert.equal(remJson.reminderPrefs.enabled, true);
  assert.equal(remJson.reminderPrefs.morningTime, '06:45');
  assert.equal(remJson.reminderPrefs.customHabits[1], 'Modlitwa 15m');

  // Create Dec 2026 event free (without Patron)
  const evDec = await call(new Request('https://polskieradio.cc/api/organizer/events', {
    method: 'PUT',
    headers: h1,
    body: JSON.stringify({ id: 'ev_dec_1', eventDate: '2026-12-12', title: 'Spotkanie modlitewne', startTime: '18:00', endTime: '19:30', category: 'modlitwa', recurrence: 'weekly', reminderMinutes: 30, notes: 'Psalm 23' })
  }));
  assert.equal(evDec.status, 200);
  const evDecJson = await evDec.json();
  assert.equal(evDecJson.event.title, 'Spotkanie modlitewne');

  // Feb 2027 event requires Patron for free user
  const evFebForbidden = await call(new Request('https://polskieradio.cc/api/organizer/events', {
    method: 'PUT',
    headers: h1,
    body: JSON.stringify({ eventDate: '2027-02-05', title: 'Wyjazd' })
  }));
  assert.equal(evFebForbidden.status, 403);

  // User 2 cannot see User 1 events
  const listU2 = await (await call(new Request('https://polskieradio.cc/api/organizer/events?month=2026-12', {
    headers: { Authorization: 'Bearer tok_ev_2' }
  }))).json();
  assert.equal(listU2.events.length, 0);

  // Bootstrap summarizes events per date + reminderPrefs
  const boot1After = await (await call(new Request('https://polskieradio.cc/api/organizer/bootstrap', { headers: { Authorization: 'Bearer tok_ev_1' } }))).json();
  assert.equal(boot1After.reminderPrefs.morningTime, '06:45');
  assert.equal(boot1After.eventsSummary['2026-12-12'], 1);

  // Soft-delete works and delete-all erases everything
  const delEv = await call(new Request('https://polskieradio.cc/api/organizer/events?id=ev_dec_1', { method: 'DELETE', headers: h1 }));
  assert.equal(delEv.status, 200);
  const listAfterDel = await (await call(new Request('https://polskieradio.cc/api/organizer/events?month=2026-12', { headers: { Authorization: 'Bearer tok_ev_1' } }))).json();
  assert.equal(listAfterDel.events.length, 0);

  const eraseAll = await call(new Request('https://polskieradio.cc/api/organizer/data', { method: 'DELETE', headers: h1, body: JSON.stringify({ confirm: 'DELETE_MY_ORGANIZER_DATA' }) }));
  assert.equal(eraseAll.status, 200);
  const bootErased = await (await call(new Request('https://polskieradio.cc/api/organizer/bootstrap', { headers: { Authorization: 'Bearer tok_ev_1' } }))).json();
  assert.equal(bootErased.reminderPrefs.enabled, false);
});

test('Organizer calendar helpers (ICS export, Google Calendar template URL, quiet hours)', () => {
  const ics = buildIcsContent([
    { id: 'ev1', eventDate: '2027-01-10', startTime: '08:30', endTime: '09:30', title: 'Nabożeństwo, Rodzina', category: 'sluzba', recurrence: 'weekly', reminderMinutes: 15, notes: 'Plan A' }
  ]);
  assert.match(ics, /BEGIN:VCALENDAR/);
  assert.match(ics, /SUMMARY:Nabożeństwo\\, Rodzina/);
  assert.match(ics, /DTSTART;TZID=Europe\/Warsaw:20270110T083000/);
  assert.match(ics, /RRULE:FREQ=WEEKLY/);
  assert.match(ics, /TRIGGER:-PT15M/);

  const gcalUrl = buildGoogleCalendarTemplateUrl({ eventDate: '2027-01-10', startTime: '08:30', title: 'Modlitwa' });
  assert.match(gcalUrl, /^https:\/\/calendar\.google\.com\/calendar\/render\?/);
  assert.match(gcalUrl, /ctz=Europe%2FWarsaw/);

  assert.equal(isTimeInQuietHours('23:15', '22:00', '06:30'), true);
  assert.equal(isTimeInQuietHours('05:50', '22:00', '06:30'), true);
  assert.equal(isTimeInQuietHours('12:00', '22:00', '06:30'), false);
});

test('Organizer PWA manifest, Service Worker, Android APK SHA-256 & zero cross symbols contract', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest-organizer.json'), 'utf8'));
  assert.equal(manifest.start_url, '/organizer/?source=pwa');
  assert.equal(manifest.scope, '/organizer/');
  assert.equal(manifest.display, 'standalone');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 3);

  const swSrc = fs.readFileSync(path.join(ROOT, 'organizer/sw.js'), 'utf8');
  assert.match(swSrc, /SHOW_REMINDER/);
  assert.match(swSrc, /notificationclick/);

  const ver = JSON.parse(fs.readFileSync(path.join(ROOT, 'aplikacje/organizer/version.json'), 'utf8'));
  const apkBuf = fs.readFileSync(path.join(ROOT, 'aplikacje/organizer', ver.apkFile));
  const actualSha = crypto.createHash('sha256').update(apkBuf).digest('hex');
  assert.equal(ver.package, 'cc.polskieradio.organizer');
  assert.equal(apkBuf.length, ver.sizeBytes);
  assert.equal(actualSha, ver.sha256);

  for (const rel of [
    'manifest-organizer.json',
    'organizer/index.html',
    'organizer/organizer-app.js',
    'organizer/organizer-extensions.js',
    'organizer/organizer-i18n.js',
    'organizer/sw.js',
    'aplikacje/organizer/index.html',
    'components/cc-gift-organizer-banner.js'
  ]) {
    const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.doesNotMatch(txt, /[✝†✟✠✚➕]/u, `Zakazany symbol krzyża w ${rel}`);
  }
});

test('Organizer PL/EN/DE dictionaries, info-registry /organizer route & LUMI prayer chat helpers are complete without cross symbols', () => {
  const plKeys = Object.keys(ORGANIZER_DICT.pl).sort();
  for (const loc of ['en', 'de']) {
    assert.deepEqual(Object.keys(ORGANIZER_DICT[loc]).sort(), plKeys, `Dictionary keys mismatch for ${loc}`);
    assert.equal(ORGANIZER_MONTHS_I18N[loc].length, 13);
    assert.equal(ORGANIZER_WEEKDAYS_SUN_FIRST[loc].length, 7);
    assert.equal(ORGANIZER_HABITS_I18N[loc].length, 6);
  }
  const infoReg = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/info-registry.json'), 'utf8'));
  const orgInfo = infoReg.routes['/organizer'];
  assert.ok(orgInfo && orgInfo.pl && orgInfo.en && orgInfo.de, 'info-registry must include /organizer in pl, en, de');
  assert.doesNotMatch(JSON.stringify(orgInfo), /[✝†✟✠✚➕]/u, 'Zero cross symbols in /organizer info card');

  const extSrc = fs.readFileSync(path.join(ROOT, 'organizer/organizer-extensions.js'), 'utf8');
  assert.ok(extSrc.includes('engine.syncEvents(true)'), 'Must call holosCalendar.syncEvents(true)');
  assert.doesNotMatch(extSrc, /engine\.fullSync/, 'Must not call nonexistent engine.fullSync');
  assert.ok(extSrc.includes('ensureDbReady'), 'Must bootstrap Firebase Auth before holosCalendar.init');
  assert.ok(extSrc.includes('drawerShareAppBanner') && extSrc.includes('btnGcalQuickAddToday'));
});

test('7 Biblical Feasts (Leviticus 23) catalog, 2027 dates, Christ/Col 2:17 notes & Patron-only opt-in gate', async () => {
  assert.equal(BIBLICAL_FEASTS_2027.length, 7);
  const ids = BIBLICAL_FEASTS_2027.map((f) => f.id);
  assert.deepEqual(ids, ['pascha', 'prasniki', 'pierwociny', 'piecdziesiatnica', 'traby', 'pojednanie', 'namioty']);
  for (const feast of BIBLICAL_FEASTS_2027) {
    assert.ok(feast.verseUbg && feast.verseUbg.includes('('), `${feast.id} must cite Scripture`);
    for (const loc of ['pl', 'en', 'de']) {
      assert.ok(feast.title[loc] && feast.hebrewDate[loc] && feast.meaning[loc], `Missing ${loc} fields for ${feast.id}`);
    }
    assert.doesNotMatch(JSON.stringify(feast), /[✝†✟✠✚➕]/u, `No cross symbols in ${feast.id}`);
  }
  assert.doesNotMatch(JSON.stringify(BIBLICAL_FEASTS_DOCTRINE_NOTE), /[✝†✟✠✚➕]/u);
  assert.match(BIBLICAL_FEASTS_DOCTRINE_NOTE.pl, /Kol 2:17/);

  assert.equal(getBiblicalFeastsForDate('2027-04-21').map((f) => f.id).join(','), 'pascha');
  assert.equal(getBiblicalFeastsForDate('2027-04-23').map((f) => f.id).join(','), 'prasniki,pierwociny');
  assert.equal(getBiblicalFeastsForDate('2027-06-11').map((f) => f.id).join(','), 'piecdziesiatnica');
  assert.equal(getBiblicalFeastsForDate('2027-10-02').map((f) => f.id).join(','), 'traby');
  assert.equal(getBiblicalFeastsForDate('2027-10-11').map((f) => f.id).join(','), 'pojednanie');
  assert.equal(getBiblicalFeastsForDate('2027-10-16').map((f) => f.id).join(','), 'namioty');

  // Server gate: free user is forced false; patron defaults false and can opt-in
  const db = createMemoryOrganizerD1();
  const env = { AI_OWNER_UID: 'uid_owner_feasts', CC_PRO_SIGNING_SECRET: 'feasts-secret-2027' };
  const verifyToken = async (tok) => {
    if (tok === 'tok_free') return { sub: 'uid_free_feast', email: 'free@example.com', email_verified: true, aud: 'lumina-cc', iss: 'https://securetoken.google.com/lumina-cc', name: 'Free' };
    if (tok === 'tok_patron') return { sub: 'uid_patron_feast', email: 'patron@example.com', email_verified: true, aud: 'lumina-cc', iss: 'https://securetoken.google.com/lumina-cc', name: 'Patron' };
    return null;
  };
  const nowMs = Date.parse('2026-12-07T18:00:00Z');
  db.grants.set('uid_patron_feast', {
    uid: 'uid_patron_feast',
    tier: 'patron',
    source: 'patronite_verified',
    expires_at: Date.parse('2028-01-31T23:59:59Z'),
    revoked: 0,
    notes: 'test',
    granted_by: 'test',
    updated_at: '2026-12-07T18:00:00Z'
  });
  const call = (req) => handleOrganizerApi(req, env, { db, verifyToken, fetchAsset: async () => new Response('ok', { status: 200 }), nowMs });

  const bootFree = await (await call(new Request('https://polskieradio.cc/api/organizer/bootstrap', { headers: { Authorization: 'Bearer tok_free' } }))).json();
  assert.equal(bootFree.access.hasYearAccess, false);
  assert.equal(bootFree.preferences.showBiblicalFeasts, false);

  const putFreeRes = await call(new Request('https://polskieradio.cc/api/organizer/preferences', {
    method: 'PUT',
    headers: { Authorization: 'Bearer tok_free', Origin: 'https://polskieradio.cc', 'X-CC-CSRF': bootFree.csrfToken, 'Content-Type': 'application/json' },
    body: JSON.stringify({ edition: 'kobieta', theme: 'light', motion: 'auto', onboardingDone: true, showBiblicalFeasts: true })
  }));
  assert.equal(putFreeRes.status, 200);
  const putFreeJson = await putFreeRes.json();
  assert.equal(putFreeJson.preferences.showBiblicalFeasts, false, 'Non-patron cannot enable biblical feasts');

  const bootPatronInit = await (await call(new Request('https://polskieradio.cc/api/organizer/bootstrap', { headers: { Authorization: 'Bearer tok_patron' } }))).json();
  assert.equal(bootPatronInit.access.hasYearAccess, true);
  assert.equal(bootPatronInit.preferences.showBiblicalFeasts, false, 'Must default OFF even for Patron');

  const putPatronOn = await (await call(new Request('https://polskieradio.cc/api/organizer/preferences', {
    method: 'PUT',
    headers: { Authorization: 'Bearer tok_patron', Origin: 'https://polskieradio.cc', 'X-CC-CSRF': bootPatronInit.csrfToken, 'Content-Type': 'application/json' },
    body: JSON.stringify({ edition: 'kobieta', theme: 'light', motion: 'auto', onboardingDone: true, showBiblicalFeasts: true })
  }))).json();
  assert.equal(putPatronOn.preferences.showBiblicalFeasts, true);

  const expPatron = await (await call(new Request('https://polskieradio.cc/api/organizer/export', { headers: { Authorization: 'Bearer tok_patron' } }))).json();
  assert.equal(expPatron.preferences.showBiblicalFeasts, true);

  await call(new Request('https://polskieradio.cc/api/organizer/data', {
    method: 'DELETE',
    headers: { Authorization: 'Bearer tok_patron', Origin: 'https://polskieradio.cc', 'X-CC-CSRF': bootPatronInit.csrfToken, 'Content-Type': 'application/json' },
    body: JSON.stringify({ confirm: 'DELETE_MY_ORGANIZER_DATA' })
  }));
  const bootPatronAfterDel = await (await call(new Request('https://polskieradio.cc/api/organizer/bootstrap', { headers: { Authorization: 'Bearer tok_patron' } }))).json();
  assert.equal(bootPatronAfterDel.preferences.showBiblicalFeasts, false);
});
