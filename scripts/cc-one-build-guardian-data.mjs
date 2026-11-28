#!/usr/bin/env node
/**
 * CC ONE — Builds factual, evidence-based snapshot for CC Integration Guardian (/test/cc-one/)
 * Zero invented metrics: computes coverage strictly from verified bindings in raw-inventory.json
 * and canonical service definitions in docs/cc-one/SHARED-SERVICES.json.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const rawPath = path.join(ROOT, 'docs', 'cc-one', 'raw-inventory.json');
const servicesPath = path.join(ROOT, 'docs', 'cc-one', 'SHARED-SERVICES.json');

const raw = JSON.parse(fs.readFileSync(rawPath, 'utf8'));
const registry = JSON.parse(fs.readFileSync(servicesPath, 'utf8'));

// Mandatory bindings per key app entrypoint (explicitly defined contract matrix)
// Core columns evaluated for public interactive surfaces:
const MANDATORY_BINDINGS = [
  { key: 'search_omni', label: 'CC Search (Omni)', serviceId: 'cc-search' },
  { key: 'chat_or_integration', label: 'Lumi Messenger', serviceId: 'lumi-messenger', anyOf: ['chat_integration', 'chat_global_btn'] },
  { key: 'auth_global', label: 'CC Identity (Auth)', serviceId: 'cc-identity' },
  { key: 'pro_or_wspieramto', label: 'PRO / wspieramTO', serviceId: 'wspieramto', anyOf: ['pro_manager', 'wspieramto_modal'] },
  { key: 'nav_edge', label: 'CC Navigation (+)', serviceId: 'cc-navigation', anyOf: ['mobile_edge', 'edge_plus', 'eco_bars'] },
  { key: 'favorites', label: 'CC Favorites', serviceId: 'cc-favorites' },
  { key: 'theme_manager', label: 'CC Theme', serviceId: 'cc-theme' },
  { key: 'share', label: 'CC Share', serviceId: 'cc-share' }
];

const matrixRows = [];
let verifiedBindings = 0;
let totalApplicableBindings = 0;
let unverifiedCells = 0;

for (const [page, info] of Object.entries(raw.pageMatrix)) {
  if (!info.exists) {
    matrixRows.push({
      page,
      exists: false,
      status: 'MISSING_OR_BUILD_GENERATED',
      cells: Object.fromEntries(MANDATORY_BINDINGS.map(b => [b.key, 'NIEZWERYFIKOWANE']))
    });
    unverifiedCells += MANDATORY_BINDINGS.length;
    continue;
  }
  const cells = {};
  let pageBound = 0;
  for (const b of MANDATORY_BINDINGS) {
    totalApplicableBindings++;
    const isBound = b.anyOf
      ? b.anyOf.some(k => Boolean(info.services[k]))
      : Boolean(info.services[b.key]);
    cells[b.key] = isBound ? 'BOUND' : 'MISSING';
    if (isBound) {
      verifiedBindings++;
      pageBound++;
    }
  }
  matrixRows.push({
    page,
    exists: true,
    status: pageBound === MANDATORY_BINDINGS.length ? 'FULL' : pageBound > 0 ? 'PARTIAL' : 'ISOLATED',
    boundCount: pageBound,
    totalCount: MANDATORY_BINDINGS.length,
    coveragePct: Math.round((pageBound / MANDATORY_BINDINGS.length) * 1000) / 10,
    cells
  });
}

const totalMatrixCells = totalApplicableBindings + unverifiedCells;
const measuredCoveragePct = totalApplicableBindings > 0
  ? Math.round((verifiedBindings / totalApplicableBindings) * 1000) / 10
  : 0;
const strictMatrixCoveragePct = totalMatrixCells > 0
  ? Math.round((verifiedBindings / totalMatrixCells) * 1000) / 10
  : 0;

// Version drift detection (>1 ?v= query variant across HTML pages)
const versionDrifts = raw.topSharedScripts
  .filter(s => s.versionCount > 1)
  .map(s => ({
    script: s.script,
    consumerCount: s.consumerCount,
    versionCount: s.versionCount,
    versions: s.versions
  }))
  .sort((a, b) => b.versionCount - a.versionCount);

// Duplicates summary from SHARED-SERVICES.json
const confirmedDuplicates = [];
for (const svc of registry.services) {
  for (const dup of svc.confirmedDuplicates || []) {
    confirmedDuplicates.push({
      serviceId: svc.id,
      serviceName: svc.name,
      priority: svc.priority,
      detail: dup
    });
  }
}

const p0Services = registry.services.filter(s => s.priority === 'P0');
const p1Services = registry.services.filter(s => s.priority === 'P1');
const p2Services = registry.services.filter(s => s.priority === 'P2');

const snapshot = {
  schemaVersion: '1.0.0',
  generatedAt: raw.generatedAt,
  git: raw.git,
  environment: 'ISOLATED_PILOT_READ_ONLY',
  counts: raw.counts,
  protectedLiveFiles: raw.protectedLiveFiles,
  metrics: {
    servicesTotal: registry.services.length,
    p0Count: p0Services.length,
    p1Count: p1Services.length,
    p2Count: p2Services.length,
    verifiedBindings,
    totalApplicableBindings,
    unverifiedCells,
    totalMatrixCells,
    measuredCoveragePct,
    strictMatrixCoveragePct,
    confirmedDuplicatesCount: confirmedDuplicates.length,
    scriptsWithVersionDriftCount: versionDrifts.length,
    localStorageKeysCount: raw.localStorageKeys.length,
    sessionStorageKeysCount: raw.sessionStorageKeys.length,
    workerRoutesCount: raw.workerRoutes.length,
    apiEndpointsCalledCount: raw.apiEndpointsCalled.length
  },
  mandatoryColumns: MANDATORY_BINDINGS.map(b => ({ key: b.key, label: b.label, serviceId: b.serviceId })),
  matrixRows,
  versionDrifts,
  confirmedDuplicates,
  services: registry.services.map(s => ({
    code: s.code,
    id: s.id,
    name: s.name,
    priority: s.priority,
    status: s.status,
    canonicalUrl: s.canonicalUrl,
    canonicalSource: s.canonicalSource,
    owner: s.owner,
    version: s.version,
    consumersCount: s.consumersCount,
    authMode: s.authMode,
    duplicatesCount: (s.confirmedDuplicates || []).length,
    unverifiedCount: (s.unverified || []).length,
    migrationStage: s.migrationStage,
    testContract: s.testContract
  })),
  acceptanceChecklist: [
    { id: 1, title: 'Wszystkie punkty wyszukiwania używają wspólnego silnika', status: 'FAIL', evidence: 'js/lumina-search.js (6 stron) działa równolegle obok components/cc-omni-search.js (227 stron); /sba i /ai nie ładują Omni Search.' },
    { id: 2, title: 'Identyczne wyniki przy tych samych parametrach i uprawnieniach', status: 'NIEZWERYFIKOWANE', evidence: 'Brak testu E2E porównującego wyniki /wyszukiwarka, /szukaj, LUMINA i /api/search-rag.' },
    { id: 3, title: 'Wszystkie instancje Lumi Messenger korzystają z tych samych rozmów i wiadomości', status: 'FAIL', evidence: '140 stron używa cc-global-chat-button.js (413 KB), 4 strony cc-chat-integration.js (/mess iframe), a src/features/chat/* ma osobny Vue klient.' },
    { id: 4, title: 'AI dla Jezusa dostępne z komunikatora i akcji kontekstowych', status: 'FAIL', evidence: 'Zakładka asystenta w cc-chat-integration.js otwiera deterministyczny js/cc-assistant.js (GEN_AI=false), nie AI dla Jezusa (/api/ai-dla-jezusa/v1/chat).' },
    { id: 5, title: 'Historia AI zsynchronizowana między powierzchniami i zalogowanymi urządzeniami', status: 'FAIL', evidence: 'ai/app.js przechowuje historię rozmów wyłącznie w localStorage.' },
    { id: 6, title: 'Jedno logowanie, poprawna autoryzacja, skuteczne wylogowanie', status: 'PARTIAL', evidence: 'Etap 05 (pilotaż): /api/auth/me weryfikuje Firebase JWT + owner; js/cc-identity-core.js czyści 5 kluczy legacy i propaguje wylogowanie między kartami (test 2-kartowy PASS). Czeka na rollout na 748 stronach po zgodzie L0.' },
    { id: 7, title: 'Jeden status wspieramTO i uprawnienia PRO, bez możliwości fałszowania przez localStorage', status: 'PARTIAL', evidence: 'Etap 05 (pilotaż): /api/cc-support/entitlement (D1 cc_verified_support + cc_pro_trials + HMAC-SHA256) oraz CCProManager.getVerifiedStatus odrzucają fałszowanie localStorage (test penetracyjny PASS). Czeka na migrację D1 i rollout po zgodzie L0.' },
    { id: 8, title: 'Wspólny odtwarzacz, kolejka i postęp słuchania; ciągłość zgodna z możliwościami platformy', status: 'FAIL', evidence: '4 osobne odtwarzacze: lumina-mini-player.js, audio-master-director.js, cc-chat-radio.js, player.html.' },
    { id: 9, title: 'Zsynchronizowane ulubione, ustawienia i preferencje', status: 'FAIL', evidence: '326 rozproszonych kluczy localStorage; rozjazd motywów (lumina_theme vs cc_theme) i języków (lumina_lang vs cc_user_lang_choice).' },
    { id: 10, title: 'Jednolity system powiadomień i stan przeczytania', status: 'FAIL', evidence: 'lumina-notifications.js tylko na 7 stronach; 4 odrębne rejestry push; duplikat firebase_functions/ vs functions/.' },
    { id: 11, title: 'Wspólny indeks treści dla AI i wyszukiwarki', status: 'FAIL', evidence: '5 odrębnych katalogów (cc-search-index.json, szukaj/catalog.json, go/catalog.json, ecosystem-map.json, knowledge-hub.js).' },
    { id: 12, title: 'Testy prywatności, bezpieczeństwa, dostępności, offline i obsługi awarii', status: 'PARTIAL', evidence: 'Istnieją testy phase0-security, release-files, mobile-premium, chat-persistence; brak pełnej baterii CC ONE.' },
    { id: 13, title: 'Testy mobilne, desktopowe, między kartami i urządzeniami', status: 'NIEZWERYFIKOWANE', evidence: 'Brak testów cross-tab/cross-device dla CC Shared Core (planowane w Etapach 01–08).' },
    { id: 14, title: 'Brak regresji, utraty danych oraz niezatwierdzonych kosztów', status: 'PASS', evidence: 'Etap 00 READ ONLY: zero zmian na produkcji, 6/6 plików LIVE nienaruszonych, zero nowych kosztów.' },
    { id: 15, title: 'Guardian wykrywa nieautoryzowane duplikaty; raport oparty na dowodach', status: 'PASS', evidence: 'scripts/cc-one-inventory.mjs + scripts/cc-one-build-guardian-data.mjs + test/cc-one/ + scripts/cc-one-guardian.test.mjs.' }
  ]
};

const outDir = path.join(ROOT, 'test', 'cc-one');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'guardian-snapshot.json'), JSON.stringify(snapshot, null, 2), 'utf8');

console.log(JSON.stringify(snapshot.metrics, null, 2));
