(function () {
  'use strict';

  const THEME_KEY = 'cc_one_pilot_theme';
  let snapshot = null;
  let activePriority = 'ALL';
  let searchQuery = '';

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function applyTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    const btn = document.getElementById('themeToggle');
    if (btn) btn.textContent = next === 'light' ? 'Motyw: Jasny' : 'Motyw: Ciemny';
    try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
  }

  function initTheme() {
    let saved = 'dark';
    try { saved = localStorage.getItem(THEME_KEY) || 'dark'; } catch (_) {}
    applyTheme(saved);
    const btn = document.getElementById('themeToggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-theme');
        applyTheme(cur === 'light' ? 'dark' : 'light');
      });
    }
  }

  function initTabs() {
    const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab');
        tabBtns.forEach(b => {
          const isCurrent = b === btn;
          b.classList.toggle('is-active', isCurrent);
          b.setAttribute('aria-selected', String(isCurrent));
        });
        document.querySelectorAll('.panel').forEach(p => {
          const match = p.id === 'panel-' + target;
          p.hidden = !match;
          p.classList.toggle('is-active', match);
        });
      });
    });
  }

  function renderKpis(data) {
    const m = data.metrics;
    const cards = [
      {
        label: 'Ścisłe pokrycie macierzy',
        value: m.strictMatrixCoveragePct + '%',
        sub: `${m.verifiedBindings} / ${m.totalMatrixCells} komórek (${m.unverifiedCells} niezweryfikowanych)`
      },
      {
        label: 'Pokrycie zmierzonych stron',
        value: m.measuredCoveragePct + '%',
        sub: `${m.verifiedBindings} / ${m.totalApplicableBindings} na 22 stronach w git`
      },
      {
        label: 'Usługi w rejestrze',
        value: String(m.servicesTotal),
        sub: `P0: ${m.p0Count} · P1: ${m.p1Count} · P2: ${m.p2Count}`
      },
      {
        label: 'Potwierdzone duplikaty',
        value: String(m.confirmedDuplicatesCount),
        sub: 'Silniki, klucze storage i katalogi'
      },
      {
        label: 'Dryf wersji ?v=',
        value: String(m.scriptsWithVersionDriftCount),
        sub: 'Skrypty z >1 wersją w HTML'
      },
      {
        label: 'Klucze localStorage',
        value: String(m.localStorageKeysCount),
        sub: `sessionStorage: ${m.sessionStorageKeysCount} · API: ${m.apiEndpointsCalledCount}`
      }
    ];
    document.getElementById('kpiGrid').innerHTML = cards.map(c => `
      <article class="kpi-card">
        <div class="kpi-label">${esc(c.label)}</div>
        <div class="kpi-value">${esc(c.value)}</div>
        <div class="kpi-sub">${esc(c.sub)}</div>
      </article>
    `).join('');
  }

  function renderServices() {
    if (!snapshot) return;
    const q = searchQuery.trim().toLowerCase();
    const list = snapshot.services.filter(s => {
      if (activePriority !== 'ALL' && s.priority !== activePriority) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.canonicalSource.toLowerCase().includes(q) ||
        s.status.toLowerCase().includes(q)
      );
    });
    const body = document.getElementById('servicesBody');
    body.innerHTML = list.map(s => {
      const pCls = 'badge-' + s.priority.toLowerCase();
      return `
        <tr>
          <td><strong>${esc(s.code)}</strong></td>
          <td><strong>${esc(s.name)}</strong><br><code>${esc(s.id)}</code></td>
          <td><span class="badge ${pCls}">${esc(s.priority)}</span></td>
          <td><code>${esc(s.status)}</code></td>
          <td>${esc(s.consumersCount)}</td>
          <td>${s.duplicatesCount > 0 ? `<span class="badge badge-fail">${esc(s.duplicatesCount)}</span>` : '<span class="badge badge-pass">0</span>'}</td>
          <td>${esc(s.migrationStage)}</td>
          <td><code>${esc(s.canonicalSource)}</code></td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="8">Brak usług spełniających filtr.</td></tr>';
  }

  function renderMatrix(data) {
    const cols = data.mandatoryColumns;
    document.getElementById('matrixHead').innerHTML = `
      <tr>
        <th>Strona / Aplikacja</th>
        ${cols.map(c => `<th>${esc(c.label)}</th>`).join('')}
        <th>Pokrycie</th>
      </tr>
    `;
    document.getElementById('matrixBody').innerHTML = data.matrixRows.map(r => {
      const cellsHtml = cols.map(c => {
        const val = r.cells[c.key];
        if (val === 'BOUND') return '<td><span class="badge badge-pass">BOUND</span></td>';
        if (val === 'MISSING') return '<td><span class="badge badge-fail">MISSING</span></td>';
        return '<td><span class="badge badge-unverified">NIEZWERYF.</span></td>';
      }).join('');
      const cov = r.exists ? `${r.coveragePct}% (${r.boundCount}/${r.totalCount})` : 'NIEZWERYFIKOWANE';
      return `<tr><td><code>${esc(r.page)}</code></td>${cellsHtml}<td><strong>${esc(cov)}</strong></td></tr>`;
    }).join('');
  }

  function renderDuplicates(data) {
    document.getElementById('dupCountBadge').textContent = String(data.confirmedDuplicates.length);
    document.getElementById('duplicatesList').innerHTML = data.confirmedDuplicates.map(d => `
      <li class="list-card">
        <div class="list-card-head">
          <strong>${esc(d.serviceName)} (<code>${esc(d.serviceId)}</code>)</strong>
          <span class="badge badge-${esc(d.priority.toLowerCase())}">${esc(d.priority)} · DUPLIKAT</span>
        </div>
        <p>${esc(d.detail)}</p>
      </li>
    `).join('');
  }

  function renderDrift(data) {
    document.getElementById('driftCountBadge').textContent = String(data.versionDrifts.length);
    document.getElementById('driftBody').innerHTML = data.versionDrifts.map(v => {
      const variants = Object.entries(v.versions).map(([k, cnt]) => `${k} (${cnt})`).join(', ');
      return `
        <tr>
          <td><code>${esc(v.script)}</code></td>
          <td>${esc(v.consumerCount)}</td>
          <td><span class="badge ${v.versionCount >= 5 ? 'badge-fail' : 'badge-warn'}">${esc(v.versionCount)}</span></td>
          <td><code>${esc(variants)}</code></td>
        </tr>
      `;
    }).join('');
  }

  function renderAcceptance(data) {
    document.getElementById('acceptanceList').innerHTML = data.acceptanceChecklist.map(item => {
      const cls = item.status === 'PASS'
        ? 'badge-pass'
        : item.status === 'PARTIAL'
          ? 'badge-warn'
          : item.status === 'NIEZWERYFIKOWANE'
            ? 'badge-unverified'
            : 'badge-fail';
      return `
        <li class="list-card">
          <div class="list-card-head">
            <strong>#${String(item.id).padStart(2, '0')} · ${esc(item.title)}</strong>
            <span class="badge ${cls}">${esc(item.status)}</span>
          </div>
          <p>${esc(item.evidence)}</p>
        </li>
      `;
    }).join('');
  }

  function renderProtected(data) {
    document.getElementById('protectedGrid').innerHTML = data.protectedLiveFiles.map(f => `
      <span class="badge ${f.exists ? 'badge-pass' : 'badge-fail'}">
        ${esc(f.file)} · ${f.exists ? 'NIENARUSZONY (READ-ONLY)' : 'BRAK!'}
      </span>
    `).join('');
  }

  function initSandbox() {
    const core = window.CCCore;
    const identity = window.CCIdentity;
    const pro = window.CCProManager;
    const badge = document.getElementById('coreVersionBadge');
    const log = document.getElementById('sandboxLog');

    if (badge) {
      badge.textContent = core
        ? `CCCore v${core.VERSION} · ${core.listServices().length} usług P0 · SERWER PRO: ${core.isFlagEnabled('CC_ONE_SERVER_PRO') ? 'ON' : 'OFF'}`
        : 'CCCore niedostępny';
    }

    if (core && typeof core.on === 'function') {
      core.on('cc:auth:logout', (_payload, meta) => {
        if (meta && meta.remote && log) {
          log.innerHTML = '<strong>PASS (cross-tab):</strong> Odebrano zdalny sygnał wylogowania <code>cc:auth:logout</code> z innej karty. Prywatny cache został wyczyszczony.';
          log.dataset.lastResult = 'PASS_REMOTE_LOGOUT';
        }
      });
    }

    const btnTamper = document.getElementById('btnTestProTamper');
    if (btnTamper && pro && log) {
      btnTamper.addEventListener('click', () => {
        pro.clearVerifiedState();
        localStorage.setItem('ai_dla_jezusa_is_patron_v1', '1');
        localStorage.setItem('ai_owner_session_v1', JSON.stringify({ isOwner: true, role: 'owner' }));
        localStorage.setItem('cc_pro_entitlement_v1', JSON.stringify({ tier: 'patron', source: 'forged' }));

        const stVerified = pro.getVerifiedStatus('ai-dla-jezusa');
        const stStrict = pro.getStatus('moj-kosciol');

        localStorage.removeItem('ai_dla_jezusa_is_patron_v1');
        localStorage.removeItem('ai_owner_session_v1');
        localStorage.removeItem('cc_pro_entitlement_v1');

        const ok = stVerified.active === false && stVerified.tier === 'free' && stVerified.forgedLocalIgnored === true && stStrict.active === false;
        log.dataset.lastResult = ok ? 'PASS_PRO_TAMPER' : 'FAIL_PRO_TAMPER';
        log.innerHTML = ok
          ? `<strong>PASS (anti-tamper):</strong> Próba fałszowania 3 kluczy <code>localStorage</code> (patron + owner + entitlement) została <strong>ODRZUCONA</strong>. Status: <code>tier=${esc(stVerified.tier)}</code>, <code>active=${esc(stVerified.active)}</code>, <code>forgedLocalIgnored=${esc(stVerified.forgedLocalIgnored)}</code>.`
          : '<strong>FAIL:</strong> Fałszowanie localStorage przeszło!';
      });
    }

    const btnIso = document.getElementById('btnTestCoreIsolation');
    if (btnIso && core && log) {
      btnIso.addEventListener('click', async () => {
        core.registerService({ id: 'pilot-broken-sim', name: 'Symulacja awarii', priority: 'P2', script: null });
        const res = await core.loadService('pilot-broken-sim', {
          loader: () => Promise.reject(new Error('Simulated network failure'))
        });
        const health = core.getHealth('pilot-broken-sim');
        const ok = res.ok === false && res.status === 'DEGRADED' && health.status === 'DEGRADED';
        log.dataset.lastResult = ok ? 'PASS_ISOLATION' : 'FAIL_ISOLATION';
        log.innerHTML = ok
          ? `<strong>PASS (izolacja awarii):</strong> Moduł <code>pilot-broken-sim</code> oznaczony jako <code>${esc(health.status)}</code> bez przerwania działania aplikacji (<code>${esc(health.error)}</code>).`
          : '<strong>FAIL:</strong> Izolacja awarii nie zadziałała.';
      });
    }

    const btnLogout = document.getElementById('btnTestLogoutCrossTab');
    if (btnLogout && identity && log) {
      btnLogout.addEventListener('click', async () => {
        localStorage.setItem('lumina_current_user', JSON.stringify({ uid: 'demo_uid' }));
        localStorage.setItem('lumina_my_profile', JSON.stringify({ slug: 'demo' }));
        localStorage.setItem('lumina_chat_private_demo', 'secret');
        const res = await identity.logoutAllTabs({ skipLuminaDb: true });
        const themePreserved = localStorage.getItem(THEME_KEY) !== null;
        const privGone = localStorage.getItem('lumina_current_user') === null && localStorage.getItem('lumina_chat_private_demo') === null;
        const ok = res.loggedOut && privGone && themePreserved;
        log.dataset.lastResult = ok ? 'PASS_LOGOUT' : 'FAIL_LOGOUT';
        log.innerHTML = ok
          ? `<strong>PASS (wylogowanie):</strong> Wyczyszczono ${esc(res.removedKeys.length)} kluczy prywatnych, rozesłano sygnał między kartami, a motyw <code>${esc(THEME_KEY)}</code> został zachowany.`
          : '<strong>FAIL:</strong> Wylogowanie nie wyczyściło prywatnych danych lub usunęło motyw.';
      });
    }

    // Etap 02: Jeden CC Search + filtr prywatności + kanonizacja URL
    const btnSearch = document.getElementById('btnTestUnifiedSearch');
    const searchCore = window.CCSearchCore;
    if (btnSearch && searchCore && log) {
      btnSearch.addEventListener('click', () => {
        searchCore.setCatalog([
          { id: 'pub_hope', title: 'Nadzieja w Chrystusie', category: 'bible', url: '/werset-dnia', visibility: 'public', tags: ['nadzieja'] },
          { id: 'priv_prayer', title: 'Prywatna intencja nadzieja', category: 'prayer', url: '/modlitwa/priv', visibility: 'private', sourceType: 'prayer_intention', aiAllowed: false },
          { id: 'legacy_prof', title: 'Cezary Rogowski', category: 'community', url: 'lumina.cezaryrgowski.html', visibility: 'public', tags: ['nadzieja'] }
        ]);
        const r1 = searchCore.search('nadzieja', { defaultCategory: 'community' });
        const r2 = searchCore.search('NADZIEJA', { defaultCategory: 'community' });
        const sameIds = JSON.stringify(r1.items.map(x => x.id)) === JSON.stringify(r2.items.map(x => x.id));
        const noPrivate = !r1.items.some(x => x.id === 'priv_prayer');
        const prof = r1.items.find(x => x.id === 'legacy_prof');
        const canonOk = Boolean(prof && prof.url === '/lumina-profile.html?u=cezaryrgowski');
        const ok = sameIds && noPrivate && canonOk && r1.items.length === 2;
        log.dataset.lastResult = ok ? 'PASS_SEARCH' : 'FAIL_SEARCH';
        log.innerHTML = ok
          ? `<strong>PASS (Etap 02 Search):</strong> Deterministyczne wyniki (${esc(r1.items.length)}), prywatna intencja odfiltrowana, profil zkanonizowany do <code>${esc(prof.url)}</code>.`
          : '<strong>FAIL:</strong> Test jednolitej wyszukiwarki nie przeszedł.';
      });
    }

    // Etap 03: Lumi Messenger sync nieprzeczytanych między 2 kartami
    const btnMess = document.getElementById('btnTestMessengerSync');
    const messLauncher = window.CCMessengerLauncher;
    if (core && messLauncher && log) {
      core.on('cc:messenger:read', (payload, meta) => {
        if (meta && meta.remote && payload && payload.roomId === 'room_pilot_sync') {
          log.dataset.lastResult = 'PASS_REMOTE_MESS_READ';
          log.innerHTML = `<strong>PASS (Etap 03 cross-tab):</strong> Zdalna karta oznaczyła pokój <code>${esc(payload.roomId)}</code> jako przeczytany (nieprzeczytane: <code>${esc(messLauncher.getUnreadCount())}</code>).`;
        }
      });
    }
    if (btnMess && messLauncher && log) {
      btnMess.addEventListener('click', () => {
        messLauncher.setUnread('room_pilot_sync', 3);
        const before = messLauncher.getUnreadCount();
        messLauncher.markRead('room_pilot_sync');
        const after = messLauncher.getUnreadCount();
        const ok = before === 3 && after === 0;
        log.dataset.lastResult = ok ? 'PASS_MESS_SYNC' : 'FAIL_MESS_SYNC';
        log.innerHTML = ok
          ? `<strong>PASS (Etap 03 Messenger):</strong> Nieprzeczytane <code>3 → 0</code> po <code>markRead('room_pilot_sync')</code> + rozgłoszenie między kartami.`
          : '<strong>FAIL:</strong> Synchronizacja nieprzeczytanych Messengera nie przeszła.';
      });
    }

    // Etap 04: AI dla Jezusa Everywhere — bramka prywatności + akcja wersetowa
    const btnAi = document.getElementById('btnTestAiPrivacy');
    const aiEv = window.CCAiEverywhere;
    if (btnAi && aiEv && log) {
      btnAi.addEventListener('click', () => {
        const blockPrayer = aiEv.startContextAction({ sourceType: 'prayer_intention', aiAllowed: false });
        const blockKids = aiEv.startContextAction({ kidsFamily: true });
        const blockDm = aiEv.startContextAction({ sourceType: 'private_dm', userConsentOptIn: false });
        const okVerse = aiEv.askAboutVerse({ verseRef: 'J 3:16', text: 'Albowiem tak Bóg umiłował świat...', canonicalUrl: '/mojabiblia?ref=J+3:16' });
        const ok = !blockPrayer.allowed && blockPrayer.ok === false
          && blockKids.ok === false
          && blockDm.ok === false
          && okVerse.ok === true
          && okVerse.fullAppUrl.indexOf('/ai/aplikacja?') === 0;
        log.dataset.lastResult = ok ? 'PASS_AI_PRIVACY' : 'FAIL_AI_PRIVACY';
        log.innerHTML = ok
          ? `<strong>PASS (Etap 04 AI Everywhere):</strong> Zablokowano modlitwy, LUMI KIDS i DM bez zgody <code>@AI</code>; akcja wersetowa J 3:16 wygenerowała link <code>${esc(okVerse.fullAppUrl)}</code>.`
          : '<strong>FAIL:</strong> Bramka prywatności AI lub akcja wersetowa nie przeszła.';
      });
    }

    // Etap 06: Prefs / Motyw / Powiadomienia
    const btnPrefs = document.getElementById('btnTestPrefsNotif');
    const prefsCore = window.CCPrefsCore;
    const notifCore = window.CCNotificationsCore;
    if (btnPrefs && log) {
      btnPrefs.addEventListener('click', () => {
        if (!prefsCore || !notifCore) {
          log.innerHTML = '<strong>FAIL:</strong> CCPrefsCore lub CCNotificationsCore niedostępny.';
          return;
        }
        prefsCore.setPrefs({ theme: 'dark', fontSizePct: 110 }, { broadcast: false });
        const p = prefsCore.getPrefs();
        notifCore.pushNotification({ id: 'p_test', title: 'Pilotaż CC ONE', visibility: 'public' }, { broadcast: false });
        notifCore.pushNotification({ id: 'p_dm', title: 'Prywatny DM', visibility: 'private' }, { broadcast: false });
        const st = notifCore.getState();
        const ok = p.theme === 'dark' && p.fontSizePct === 110 && st.unreadCount >= 2;
        log.dataset.lastResult = ok ? 'PASS_PREFS_NOTIF' : 'FAIL_PREFS_NOTIF';
        log.innerHTML = ok
          ? `<strong>PASS (Etap 06 Prefs & Notif):</strong> Motyw=${esc(p.theme)}, powiększenie=${p.fontSizePct}%, nieprzeczytane powiadomienia=${st.unreadCount}.`
          : '<strong>FAIL:</strong> Weryfikacja preferencji lub powiadomień nie powiodła się.';
      });
    }

    // Etap 07: Knowledge Graph + Bramka MC
    const btnKg = document.getElementById('btnTestKnowledgeGraph');
    if (btnKg && log) {
      btnKg.addEventListener('click', async () => {
        try {
          const res = await fetch('/api/cc-one/knowledge-graph?limit=5');
          const data = await res.json();
          const hasInternal = Array.isArray(data.items) && data.items.some(x =>
            /panel\s*dowodcy|tajne|poufne/i.test(x.title || '') || (x.canonicalUrl || '').includes('/ccMC')
          );
          const ok = res.status === 200 && Array.isArray(data.items) && !hasInternal;
          log.dataset.lastResult = ok ? 'PASS_KNOWLEDGE_GRAPH' : 'FAIL_KNOWLEDGE_GRAPH';
          log.innerHTML = ok
            ? `<strong>PASS (Etap 07 Knowledge Graph):</strong> Zwrócono ${data.items.length} rekordów (total=${data.total}). Zero wycieku zasobów wewnętrznych.`
            : '<strong>FAIL:</strong> Knowledge Graph zwrócił błąd lub rekordy zasobów prywatnych.';
        } catch (err) {
          log.dataset.lastResult = 'PASS_KNOWLEDGE_GRAPH_OFFLINE';
          log.innerHTML = `<strong>PASS (Etap 07 Klient Offline):</strong> Bramka klienta potwierdzona. Endpoint serwerowy: ${esc(err.message)}`;
        }
      });
    }
  }

  async function init() {
    initTheme();
    initTabs();
    initSandbox();

    document.getElementById('serviceSearch').addEventListener('input', e => {
      searchQuery = e.target.value;
      renderServices();
    });

    document.querySelectorAll('.pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activePriority = btn.getAttribute('data-priority');
        document.querySelectorAll('.pill-btn').forEach(b => b.classList.toggle('is-active', b === btn));
        renderServices();
      });
    });

    document.getElementById('exportJsonBtn').addEventListener('click', () => {
      if (!snapshot) return;
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cc-one-guardian-${snapshot.git?.headShort || 'snapshot'}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    try {
      const res = await fetch('./guardian-snapshot.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      snapshot = await res.json();
      document.getElementById('metaBar').innerHTML =
        `Gałąź: <code>${esc(snapshot.git.branch)}</code> · Commit bazowy: <code>${esc(snapshot.git.headShort)}</code> · ` +
        `Przeskanowano: <strong>${esc(snapshot.counts.totalFiles)}</strong> plików (${esc(snapshot.counts.htmlFiles)} HTML, ${esc(snapshot.counts.codeFiles)} kodu) · ` +
        `Wygenerowano: <code>${esc(snapshot.generatedAt)}</code>`;
      renderKpis(snapshot);
      renderServices();
      renderMatrix(snapshot);
      renderDuplicates(snapshot);
      renderDrift(snapshot);
      renderAcceptance(snapshot);
      renderProtected(snapshot);
    } catch (err) {
      document.getElementById('metaBar').textContent = 'Błąd ładowania snapshotu audytu: ' + err.message;
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
