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

  async function init() {
    initTheme();
    initTabs();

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
