#!/usr/bin/env node
/**
 * Rejestracja i audyt strategicznych wymiarów niestandardowych (EVENT-scoped, RODO art. 9 safe)
 * oraz zdarzeń kluczowych na właściwości GA4 548623550 (G-Y4EFTVBPE3) przez GA4 Admin API.
 */
import fs from 'node:fs';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';

const PROPERTY_MAIN = '548623550';
const PROPERTY_LUMINA = '550097091';
const PROBE_PROPERTIES = [
  { id: '534305954', label: 'Dobrze, że jesteś (Firebase)' },
  { id: '518223715', label: 'cclite.pl' }
];

const DEFAULT_KEY_PATH = 'C:/Users/czark/Christian_Culture_Projekty/Wektor1_VideoFactory/luminaServiceAccountKey.json';

export const STRATEGIC_CUSTOM_DIMENSIONS = [
  { parameterName: 'service_group', displayName: 'Grupa usługi CC', scope: 'EVENT', description: 'Segment usługi EkoCC (radio, biblia_studium, sba_studium, akademia, ai_dla_jezusa, tv_vod, wsparcie, ewangelizacja, ccn_news, polonia, aplikacje)' },
  { parameterName: 'polonia_hub', displayName: 'Hub Polonii', scope: 'EVENT', description: 'Kod docelowego hubu Polonii (np. pl-us, pl-uk, pl-de, polonia)' },
  { parameterName: 'ui_lang', displayName: 'Język interfejsu', scope: 'EVENT', description: 'Kod języka interfejsu strony/aplikacji (pl, en, de, es, fr, uk, ru)' },
  { parameterName: 'course', displayName: 'Kurs Akademii', scope: 'EVENT', description: 'Identyfikator kursu w Akademii Biblijnej' },
  { parameterName: 'lesson', displayName: 'Lekcja Akademii', scope: 'EVENT', description: 'Identyfikator lekcji w kursie' },
  { parameterName: 'query_length', displayName: 'Długość zapytania', scope: 'EVENT', description: 'RODO art. 9: przedział długości zapytania (1-3, 4-10, 11-30, 31+) zamiast treści' },
  { parameterName: 'query_type', displayName: 'Typ zapytania biblijnego', scope: 'EVENT', description: 'Typ zapytania w MojaBiblia (strong, reference, text)' },
  { parameterName: 'support_method', displayName: 'Metoda wsparcia', scope: 'EVENT', description: 'Kanał wsparcia misji (patronite, wspieramto, revolut, bank_transfer, wspieraj)' },
  { parameterName: 'stage_id', displayName: 'Etap Głębokiego Studium', scope: 'EVENT', description: 'Numer etapu warsztatu Głębokiego studium (01-08)' },
  { parameterName: 'app_surface', displayName: 'Powierzchnia aplikacji', scope: 'EVENT', description: 'Powierzchnia aplikacji CC (np. ai_dla_jezusa)' },
  { parameterName: 'ai_mode', displayName: 'Tryb AI dla Jezusa', scope: 'EVENT', description: 'Aktywny tryb pracy asystenta AI dla Jezusa' }
];

export const STRATEGIC_KEY_EVENTS = [
  { eventName: 'sba_deep_study_open', countingMethod: 'ONCE_PER_EVENT' },
  { eventName: 'deep_study_stage_complete', countingMethod: 'ONCE_PER_EVENT' },
  { eventName: 'newsletter_confirmed', countingMethod: 'ONCE_PER_EVENT' },
  { eventName: 'app_apk_download', countingMethod: 'ONCE_PER_EVENT' },
  { eventName: 'ai_ecosystem_handoff', countingMethod: 'ONCE_PER_EVENT' }
];

async function getAccessToken(keyPath, scope) {
  const sa = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'RS256', typ: 'JWT' };
  const claimSet = {
    iss: sa.client_email,
    scope,
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now
  };
  const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const signInput = `${b64(header)}.${b64(claimSet)}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signInput);
  const jwt = `${signInput}.${signer.sign(sa.private_key, 'base64url')}`;

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt
    })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(`OAuth (${scope}) HTTP ${res.status}: ${data.error_description || data.error || 'unknown'}`);
  }
  return { token: data.access_token, email: sa.client_email, scope };
}

async function apiJson(url, token, method = 'GET', body = null) {
  const res = await fetch(url, {
    method,
    headers: {
      'Authorization': `Bearer ${token}`,
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  let data = null;
  try { data = await res.json(); } catch {}
  return { status: res.status, ok: res.ok, data };
}

export async function runSync({ dryRun = process.argv.includes('--dry-run'), keyPath = DEFAULT_KEY_PATH } = {}) {
  const summary = {
    property: PROPERTY_MAIN,
    dryRun,
    auth: null,
    customDimensions: { existing: [], created: [], skippedExisting: [], failed: [] },
    keyEvents: { existing: [], created: [], skippedExisting: [], failed: [] },
    retention: {},
    searchConsoleLinks: null,
    probes: []
  };

  if (!fs.existsSync(keyPath)) {
    throw new Error(`Missing service account key file: ${keyPath}`);
  }

  let auth;
  try {
    auth = await getAccessToken(keyPath, 'https://www.googleapis.com/auth/analytics.edit');
  } catch {
    auth = await getAccessToken(keyPath, 'https://www.googleapis.com/auth/analytics.readonly');
  }
  summary.auth = { email: auth.email, scope: auth.scope };
  const canEdit = auth.scope.endsWith('.edit');

  // 1. Custom Dimensions
  const cdList = await apiJson(`https://analyticsadmin.googleapis.com/v1beta/properties/${PROPERTY_MAIN}/customDimensions?pageSize=200`, auth.token);
  const existingDims = (cdList.data?.customDimensions || []).map((d) => d.parameterName);
  summary.customDimensions.existing = existingDims;
  const existingDimSet = new Set(existingDims);

  for (const dim of STRATEGIC_CUSTOM_DIMENSIONS) {
    if (existingDimSet.has(dim.parameterName)) {
      summary.customDimensions.skippedExisting.push(dim.parameterName);
      continue;
    }
    if (dryRun || !canEdit) {
      summary.customDimensions.failed.push({
        parameterName: dim.parameterName,
        status: dryRun ? 'DRY_RUN' : 'READONLY_SCOPE'
      });
      continue;
    }
    const created = await apiJson(`https://analyticsadmin.googleapis.com/v1beta/properties/${PROPERTY_MAIN}/customDimensions`, auth.token, 'POST', dim);
    if (created.ok) {
      summary.customDimensions.created.push(dim.parameterName);
      existingDimSet.add(dim.parameterName);
    } else {
      summary.customDimensions.failed.push({
        parameterName: dim.parameterName,
        status: created.status,
        error: created.data?.error?.status || 'HTTP_' + created.status,
        message: created.data?.error?.message || null
      });
    }
  }

  // 2. Key Events
  const keList = await apiJson(`https://analyticsadmin.googleapis.com/v1beta/properties/${PROPERTY_MAIN}/keyEvents?pageSize=200`, auth.token);
  const existingKeys = (keList.data?.keyEvents || []).map((k) => k.eventName);
  summary.keyEvents.existing = existingKeys;
  const existingKeySet = new Set(existingKeys);

  for (const ke of STRATEGIC_KEY_EVENTS) {
    if (existingKeySet.has(ke.eventName)) {
      summary.keyEvents.skippedExisting.push(ke.eventName);
      continue;
    }
    if (dryRun || !canEdit) {
      summary.keyEvents.failed.push({
        eventName: ke.eventName,
        status: dryRun ? 'DRY_RUN' : 'READONLY_SCOPE'
      });
      continue;
    }
    const created = await apiJson(`https://analyticsadmin.googleapis.com/v1beta/properties/${PROPERTY_MAIN}/keyEvents`, auth.token, 'POST', ke);
    if (created.ok) {
      summary.keyEvents.created.push(ke.eventName);
      existingKeySet.add(ke.eventName);
    } else {
      summary.keyEvents.failed.push({
        eventName: ke.eventName,
        status: created.status,
        error: created.data?.error?.status || created.data?.error?.message || 'HTTP_' + created.status
      });
    }
  }

  // 3. Data Retention & Search Console Links (read-only audit)
  const retMain = await apiJson(`https://analyticsadmin.googleapis.com/v1beta/properties/${PROPERTY_MAIN}/dataRetentionSettings`, auth.token);
  summary.retention[PROPERTY_MAIN] = { status: retMain.status, eventDataRetention: retMain.data?.eventDataRetention || null };

  const retLumina = await apiJson(`https://analyticsadmin.googleapis.com/v1beta/properties/${PROPERTY_LUMINA}/dataRetentionSettings`, auth.token);
  summary.retention[PROPERTY_LUMINA] = { status: retLumina.status, eventDataRetention: retLumina.data?.eventDataRetention || null };

  const gscLinks = await apiJson(`https://analyticsadmin.googleapis.com/v1alpha/properties/${PROPERTY_MAIN}/searchConsoleLinks`, auth.token);
  summary.searchConsoleLinks = {
    status: gscLinks.status,
    count: Array.isArray(gscLinks.data?.searchConsoleLinks) ? gscLinks.data.searchConsoleLinks.length : null,
    sites: (gscLinks.data?.searchConsoleLinks || []).map((l) => l.siteUri || l.name)
  };

  for (const p of PROBE_PROPERTIES) {
    const pr = await apiJson(`https://analyticsadmin.googleapis.com/v1beta/properties/${p.id}`, auth.token);
    summary.probes.push({ id: p.id, label: p.label, status: pr.status });
  }

  return summary;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runSync()
    .then((res) => {
      console.log(JSON.stringify(res, null, 2));
    })
    .catch((err) => {
      console.error(err.message || err);
      process.exitCode = 1;
    });
}
