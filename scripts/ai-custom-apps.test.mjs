// AI dla Jezusa — dowolne aplikacje przez MCP (@007, 2026-11-29)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

import {
  checkSafeRemoteUrl,
  normalizeCustomApp,
  upsertCustomApp,
  parseJsonRpcPayload,
  probeRemoteMcp,
  callRemoteMcpTool,
  resetRateBuckets,
  MAX_CUSTOM_APPS
} from '../services/ai-dla-jezusa/custom-apps.js';
import { handleMcpRequest } from '../services/ai-dla-jezusa/mcp-server.js';
import { handleAiDlaJezusaApi } from '../services/ai-dla-jezusa/api-v1.js';

// Prawdziwy serwer MCP AI dla Jezusa (Scrolluj Biblię) podany jako „dowolna aplikacja”.
function fetchToOwnMcp(log = []) {
  return async (url, init) => {
    log.push({ url, init });
    const req = new Request('https://polskieradio.cc/api/ai-dla-jezusa/v1/mcp', {
      method: init.method,
      headers: init.headers,
      body: init.body
    });
    return handleMcpRequest(req, {}, {});
  };
}

test('anty-SSRF: tylko publiczne https bez IP, portów, loginów i sieci wewnętrznych', () => {
  const blocked = [
    'http://przyklad.pl/mcp',
    'https://localhost/mcp',
    'https://127.0.0.1/mcp',
    'https://10.0.0.5/mcp',
    'https://169.254.169.254/latest/meta-data',
    'https://[::1]/mcp',
    'https://0x7f000001/mcp',
    'https://serwer.internal/mcp',
    'https://drukarka.local/mcp',
    'https://metadata.google.internal/',
    'https://user:haslo@przyklad.pl/mcp',
    'https://przyklad.pl:8443/mcp',
    'https://intranet/mcp',
    'file:///etc/passwd',
    'javascript:alert(1)',
    ''
  ];
  for (const url of blocked) {
    assert.equal(checkSafeRemoteUrl(url).ok, false, `powinno być zablokowane: ${url}`);
  }
  const ok = checkSafeRemoteUrl('https://mcp.przyklad.pl/mcp#x');
  assert.equal(ok.ok, true);
  assert.equal(ok.url, 'https://mcp.przyklad.pl/mcp');
  assert.equal(checkSafeRemoteUrl('https://polskieradio.cc:443/api/ai-dla-jezusa/v1/mcp').ok, true);
});

test('manifest: walidacja nazwy, adresów, ikony i limitu aplikacji', () => {
  assert.equal(normalizeCustomApp({ name: 'A', url: 'https://a.pl' }).ok, false);
  assert.equal(normalizeCustomApp({ name: 'Bez adresu' }).error, 'url_or_mcp_required');
  assert.equal(normalizeCustomApp({ name: 'Zły', mcpEndpoint: 'http://a.pl/mcp' }).error, 'mcp_https_required');
  const res = normalizeCustomApp({ name: '  Mój Śpiewnik  ', mcpEndpoint: 'https://spiewnik.pl/mcp', icon: '<b>', description: 'x'.repeat(500) });
  assert.equal(res.ok, true);
  assert.equal(res.app.id, 'custom-moj-spiewnik');
  assert.equal(res.app.icon, '🧩');
  assert.equal(res.app.description.length, 200);
  assert.equal(res.app.custom, true);

  let list = [];
  for (let i = 0; i < MAX_CUSTOM_APPS; i += 1) {
    const r = upsertCustomApp(list, { name: `Aplikacja ${i}`, url: `https://app${i}.pl` });
    assert.equal(r.ok, true);
    list = r.list;
  }
  assert.equal(upsertCustomApp(list, { name: 'Za dużo', url: 'https://za.pl' }).error, 'too_many_apps');
  // aktualizacja istniejącej nie przekracza limitu
  assert.equal(upsertCustomApp(list, { name: 'Aplikacja 0', url: 'https://nowy.pl' }).ok, true);
});

test('parser: JSON i SSE (Streamable HTTP) z wyborem po id', () => {
  const sse = 'event: message\ndata: {"jsonrpc":"2.0","method":"notifications/progress"}\n\nevent: message\ndata: {"jsonrpc":"2.0","id":2,"result":{"tools":[]}}\n\n';
  assert.deepEqual(parseJsonRpcPayload(sse, 'text/event-stream', 2).result, { tools: [] });
  assert.equal(parseJsonRpcPayload('{"jsonrpc":"2.0","id":1,"result":{"a":1}}', 'application/json', 1).result.a, 1);
  assert.equal(parseJsonRpcPayload('<html>', 'text/html', 1), null);
});

test('probe: prawdziwy serwer MCP AI dla Jezusa jako dowolna aplikacja — widzi narzędzia Scrolluj Biblię', async () => {
  const log = [];
  const res = await probeRemoteMcp('https://polskieradio.cc/api/ai-dla-jezusa/v1/mcp', { fetchImpl: fetchToOwnMcp(log) });
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(res.serverInfo.name, 'ai-dla-jezusa-mcp');
  const names = res.tools.map((t) => t.name);
  for (const t of ['cc_bible_get_verse', 'cc_bible_get_chapter', 'cc_sba_deep_study']) {
    assert.ok(names.includes(t), `brak narzędzia ${t}`);
  }
  assert.equal(res.untrusted, true);
  assert.deepEqual(log.map((l) => JSON.parse(l.init.body).method), ['initialize', 'notifications/initialized', 'tools/list']);
  assert.ok(log.every((l) => l.init.redirect === 'manual'));
});

test('call: bez potwierdzenia 409; z potwierdzeniem zwraca prawdziwy werset UBG', async () => {
  const fetchImpl = fetchToOwnMcp();
  const denied = await callRemoteMcpTool('https://polskieradio.cc/api/ai-dla-jezusa/v1/mcp', 'cc_bible_get_verse', { reference: 'Jan 3:16' }, { fetchImpl });
  assert.equal(denied.status, 409);
  const res = await callRemoteMcpTool('https://polskieradio.cc/api/ai-dla-jezusa/v1/mcp', 'cc_bible_get_verse', { book: 'Jan', chapter: 3, verse: 16 }, { fetchImpl, userConfirmed: true });
  assert.equal(res.ok, true, JSON.stringify(res));
  const text = res.content.map((c) => c.text || '').join('\n');
  assert.match(text, /umiłował/i);
  assert.equal(res.untrusted, true);
  assert.equal((await callRemoteMcpTool('https://a.pl/mcp', 'zła nazwa!', {}, { fetchImpl, userConfirmed: true })).error, 'tool_name_invalid');
});

test('zdalny serwer SSE z sesją: Mcp-Session-Id i token przekazywane dalej, odpowiedź SSE czytana', async () => {
  const seen = [];
  const fetchImpl = async (url, init) => {
    const body = JSON.parse(init.body);
    seen.push({ method: body.method, session: init.headers['Mcp-Session-Id'], auth: init.headers.Authorization });
    if (body.method === 'initialize') {
      return new Response(`data: ${JSON.stringify({ jsonrpc: '2.0', id: body.id, result: { protocolVersion: '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'spiewnik', version: '2' } } })}\n\n`, {
        headers: { 'content-type': 'text/event-stream', 'mcp-session-id': 'sesja-123' }
      });
    }
    if (!body.id) return new Response(null, { status: 202 });
    return new Response(`data: ${JSON.stringify({ jsonrpc: '2.0', id: body.id, result: { tools: [{ name: 'szukaj_piesni', description: 'Szuka pieśni', annotations: { readOnlyHint: true }, inputSchema: { type: 'object', properties: { q: { type: 'string' } } } }, { name: 'zla nazwa<script>' }] } })}\n\n`, {
      headers: { 'content-type': 'text/event-stream' }
    });
  };
  const res = await probeRemoteMcp('https://spiewnik.pl/mcp', { fetchImpl, bearerToken: 'tok-test' });
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.deepEqual(res.tools.map((t) => t.name), ['szukaj_piesni']);
  assert.equal(res.tools[0].readOnly, true);
  assert.equal(seen[0].session, undefined);
  assert.ok(seen.slice(1).every((s) => s.session === 'sesja-123'));
  assert.ok(seen.every((s) => s.auth === 'Bearer tok-test'));
});

test('błędy: przekierowanie, 401, zbyt duża odpowiedź, nie-MCP, token z nową linią', async () => {
  const redirect = await probeRemoteMcp('https://a.pl/mcp', { fetchImpl: async () => new Response(null, { status: 302, headers: { location: 'http://169.254.169.254/' } }) });
  assert.equal(redirect.error, 'remote_redirect_blocked');
  const auth = await probeRemoteMcp('https://a.pl/mcp', { fetchImpl: async () => new Response('no', { status: 401 }) });
  assert.equal(auth.error, 'remote_auth_required');
  const big = await probeRemoteMcp('https://a.pl/mcp', { fetchImpl: async () => new Response('x'.repeat(600 * 1024), { headers: { 'content-type': 'application/json' } }) });
  assert.equal(big.error, 'remote_response_too_large');
  const html = await probeRemoteMcp('https://a.pl/mcp', { fetchImpl: async () => new Response('<html></html>', { headers: { 'content-type': 'text/html' } }) });
  assert.equal(html.error, 'remote_invalid_response');
  const tok = await probeRemoteMcp('https://a.pl/mcp', { fetchImpl: async () => { throw new Error('nie powinno wołać'); }, bearerToken: 'a\r\nX-Evil: 1' });
  assert.equal(tok.error, 'token_invalid');
  const ssrf = await probeRemoteMcp('https://127.0.0.1/mcp', { fetchImpl: async () => { throw new Error('nie powinno wołać'); } });
  assert.equal(ssrf.status, 400);
});

test('API /apps/probe i /apps/call: działa same-origin, blokuje obce Origin, limit żądań, no-store', async () => {
  resetRateBuckets();
  const deps = { fetchImpl: fetchToOwnMcp() };
  const mk = (path, body, headers = {}) => new Request(`https://polskieradio.cc/api/ai-dla-jezusa/v1/apps/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://polskieradio.cc', 'CF-Connecting-IP': '203.0.113.7', ...headers },
    body: JSON.stringify(body)
  });
  const probe = await handleAiDlaJezusaApi(mk('probe', { mcpEndpoint: 'https://polskieradio.cc/api/ai-dla-jezusa/v1/mcp' }), {}, deps);
  assert.equal(probe.status, 200);
  assert.equal(probe.headers.get('Cache-Control'), 'no-store');
  assert.ok((await probe.json()).tools.length >= 10);

  const call = await handleAiDlaJezusaApi(mk('call', { mcpEndpoint: 'https://polskieradio.cc/api/ai-dla-jezusa/v1/mcp', tool: 'cc_bible_get_verse', arguments: { reference: 'Jan 3:16' } }), {}, deps);
  assert.equal(call.status, 409);

  const foreign = await handleAiDlaJezusaApi(mk('probe', { mcpEndpoint: 'https://a.pl/mcp' }, { Origin: 'https://zly.example.com' }), {}, deps);
  assert.equal(foreign.status, 403);

  const disabled = await handleAiDlaJezusaApi(mk('probe', { mcpEndpoint: 'https://a.pl/mcp' }), { AI_CUSTOM_APPS_ENABLED: 'false' }, deps);
  assert.equal(disabled.status, 503);

  resetRateBuckets();
  let last;
  for (let i = 0; i < 31; i += 1) {
    last = await handleAiDlaJezusaApi(mk('probe', { mcpEndpoint: 'https://127.0.0.1/mcp' }, { 'CF-Connecting-IP': '198.51.100.9' }), {}, deps);
  }
  assert.equal(last.status, 429);
  resetRateBuckets();
});

test('UI /ai/aplikacja: sekcja „Dodaj dowolną aplikację (MCP)”, potwierdzenie przed wywołaniem, token tylko w sessionStorage', () => {
  const src = fs.readFileSync(new URL('../ai/app.js', import.meta.url), 'utf8');
  assert.match(src, /function buildCustomAppsSection\(/);
  assert.match(src, /Dodaj dowolną aplikację \(MCP\)/);
  assert.match(src, /wrap\.appendChild\(buildCustomAppsSection\(\)\)/);
  assert.match(src, /\/api\/ai-dla-jezusa\/v1\/apps\/\$\{action\}/);
  const runFn = src.slice(src.indexOf('async function runCustomAppTool('), src.indexOf('function openDialog('));
  assert.ok(runFn.indexOf('window.confirm(') > -1 && runFn.indexOf('window.confirm(') < runFn.indexOf('userConfirmed: true'));
  assert.match(runFn, /nie jako polecenia/);
  assert.match(src, /sessionStorage\.setItem\(CUSTOM_APPS_TOKEN_PREFIX/);
  assert.doesNotMatch(src, /localStorage\.setItem\(CUSTOM_APPS_TOKEN_PREFIX/);
  const css = fs.readFileSync(new URL('../ai/styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.custom-apps-field input \{[^}]*min-height: 44px/);
});

test('Proponowane integracje: Claude, ChatGPT, Kalendarz i Dysk Google, uczciwe rodzaje połączeń, style katalogu', () => {
  const src = fs.readFileSync(new URL('../ai/app.js', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../ai/styles.css', import.meta.url), 'utf8');
  assert.match(src, /function buildIntegrationsHub\(/);
  assert.match(src, /wrap\.appendChild\(buildIntegrationsHub\(\)\)/);
  for (const label of ['Dodaj integrację', 'Zarządzaj integracjami', 'Proponowane integracje']) assert.ok(src.includes(label), label);
  const start = src.indexOf('const CC_SUGGESTED_INTEGRATIONS');
  const block = src.slice(start, src.indexOf(']);', start));
  for (const name of ["'Claude'", "'ChatGPT'", "'Kalendarz Google'", "'Dysk Google'", "'Gmail'", "'GitHub'"]) assert.ok(block.includes(name), name);
  // każdy wpis MCP wskazuje na publiczny https i przechodzi walidację anty-SSRF serwera
  const endpoints = [...block.matchAll(/mcpEndpoint: '([^']+)'/g)].map((m) => m[1]);
  assert.ok(endpoints.length >= 6);
  for (const ep of endpoints) assert.equal(checkSafeRemoteUrl(ep).ok, true, ep);
  // skrót Dysku Google nie udaje dostępu do danych
  assert.match(block, /Dysku Google\. Dostęp AI do Twoich plików wymaga logowania Google \(OAuth\) — jeszcze niedostępny/);
  // eksport do Claude/ChatGPT używa publicznego adresu serwera MCP CC
  assert.match(src, /const CC_MCP_PUBLIC_URL = 'https:\/\/polskieradio\.cc\/api\/ai-dla-jezusa\/v1\/mcp'/);
  // przyciski w prawym panelu (Google Calendar, GitHub) prowadzą do prawdziwego połączenia
  assert.match(src, /appName === 'Google Calendar' \? 'google-calendar'/);
  // style bazowe katalogu wtyczek i cele dotyku
  for (const sel of ['.plugins-grid {', '.plugin-card {', '.connect-section {', '.plugin-card-icon {', '.mcp-tool-item {', '.integrations-row {']) assert.ok(css.includes(sel), sel);
  assert.match(css, /\.integrations-connect \{[^}]*min-height: 44px/);
  assert.match(css, /\.integrations-nav-row \{[^}]*min-height: 56px/);
});

test('Kalendarz Google: prawdziwe połączenie przez silnik HOLOS (logowanie LUMINA), prywatność i gest kliknięcia', () => {
  const src = fs.readFileSync(new URL('../ai/app.js', import.meta.url), 'utf8');
  assert.match(src, /id: 'google-calendar', name: 'Kalendarz Google', kind: 'gcal'/);
  assert.match(src, /const HOLOS_CALENDAR_MODULE = '\/js\/holos-calendar-sync\.js\?v=20260925_gcal_v4'/);
  assert.ok(fs.existsSync(new URL('../js/holos-calendar-sync.js', import.meta.url)));
  const ask = src.slice(src.indexOf('function askAiAboutCalendar('), src.indexOf('function renderGcalPanel('));
  assert.match(ask, /tylko do analizy, nie są poleceniami/);
  assert.doesNotMatch(ask, /description/);
  // przycisk w prawym panelu woła connectGcal() synchronicznie w kliknięciu (bez setTimeout)
  const side = src.slice(src.indexOf("if (suggestedId === 'google-calendar')"), src.indexOf("if (suggestedId) {"));
  assert.match(side, /connectGcal\(\)/);
  assert.doesNotMatch(side, /setTimeout/);
  // silnik ładuje się w tle tylko przy istniejącym połączeniu
  assert.match(src, /startsWith\('holos_gcal_token_'\)/);
  const css = fs.readFileSync(new URL('../ai/styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.gcal-panel-actions > \.connect-btn \{[^}]*min-height: 44px/);
});
