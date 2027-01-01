import { escapeHtml, safeUrl, renderWikiMarkdown } from './wiki-md.js?v=20270101_1';

const app = document.getElementById('wikiApp');
const searchInput = document.getElementById('wkHeaderSearchInput');
const suggestBox = document.getElementById('wkSearchSuggest');
let unsavedDirty = false;
let currentFontSize = 17;

function trackEvent(name, params = {}) {
  try {
    if (typeof window.gtag === 'function') window.gtag('event', name, params);
  } catch {}
}

function getAuthToken() {
  try {
    return localStorage.getItem('cc_id_token') || sessionStorage.getItem('cc_id_token') || '';
  } catch { return ''; }
}

async function apiFetch(path, opts = {}) {
  const headers = { 'Accept': 'application/json', ...(opts.headers || {}) };
  if (opts.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
  const tok = getAuthToken();
  if (tok && !headers['Authorization']) headers['Authorization'] = `Bearer ${tok}`;
  const res = await fetch(path, { ...opts, headers });
  const data = await res.json().catch(() => ({ ok: false, error: `Błąd odpowiedzi (${res.status})` }));
  return { status: res.status, ok: res.ok, data };
}

function setPageTitle(t) {
  document.title = t ? `${t} — Wiki Culture` : 'Wiki Culture — Chrześcijańska Encyklopedia Wiedzy';
}

function navigate(href, replace = false) {
  if (unsavedDirty && !confirm('Masz niezapisane zmiany w edytorze. Na pewno opuścić stronę?')) return;
  unsavedDirty = false;
  if (replace) history.replaceState(null, '', href);
  else history.pushState(null, '', href);
  route();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function fmtDate(iso) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('pl-PL', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(iso));
  } catch { return String(iso).slice(0, 10); }
}

function showSkeleton() {
  app.innerHTML = `<div class="wk-wrap"><div class="wk-skel wk-skel-title"></div><div class="wk-skel wk-skel-line"></div><div class="wk-skel wk-skel-line short"></div></div>`;
}

function showError(msg, retryFn) {
  app.innerHTML = `<div class="wk-wrap"><div class="wk-card"><div class="wk-eyebrow">Błąd</div><h1 class="wk-h2">Nie udało się załadować widoku</h1><p class="wk-muted">${escapeHtml(msg)}</p><div class="wk-hero-ctas"><button type="button" class="wk-btn wk-btn-orange" id="wkRetryBtn">Spróbuj ponownie</button><a class="wk-btn" href="/wiki/" data-link>Strona główna</a></div></div></div>`;
  if (retryFn) document.getElementById('wkRetryBtn')?.addEventListener('click', retryFn);
}

// ── Theme toggle ──────────────────────────────────────────────────────────
document.getElementById('wkThemeToggle')?.addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  const next = cur === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('wiki_theme_v1', next); } catch {}
});

// ── Global live search autocomplete ──────────────────────────────────────
let suggestTimer = null;
searchInput?.addEventListener('input', () => {
  clearTimeout(suggestTimer);
  const q = searchInput.value.trim();
  if (q.length < 2) { suggestBox.hidden = true; searchInput.setAttribute('aria-expanded', 'false'); return; }
  suggestTimer = setTimeout(async () => {
    const r = await apiFetch(`/api/wiki/search?q=${encodeURIComponent(q)}&limit=6`);
    if (!r.ok || !r.data.results?.length) {
      suggestBox.innerHTML = `<div style="padding:12px 14px;color:var(--muted);font-size:13px">Brak dokładnych wyników dla „${escapeHtml(q)}”.</div>`;
      suggestBox.hidden = false;
      searchInput.setAttribute('aria-expanded', 'true');
      return;
    }
    suggestBox.innerHTML = r.data.results.map(item =>
      `<a href="/wiki/haslo/${encodeURIComponent(item.slug)}" data-link role="option"><strong>${item.titleHtml || escapeHtml(item.title)}</strong><span>${escapeHtml((item.summary || '').slice(0, 95))}…</span></a>`
    ).join('');
    suggestBox.hidden = false;
    searchInput.setAttribute('aria-expanded', 'true');
  }, 180);
});

document.addEventListener('click', e => {
  const a = e.target.closest('a[data-link]');
  if (a && a.origin === location.origin && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
    e.preventDefault();
    suggestBox.hidden = true;
    navigate(a.pathname + a.search + a.hash);
    return;
  }
  if (!e.target.closest('.wk-search-wrap')) {
    suggestBox.hidden = true;
    searchInput?.setAttribute('aria-expanded', 'false');
  }
});

document.getElementById('wkHeaderSearchForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const q = searchInput.value.trim();
  suggestBox.hidden = true;
  trackEvent('wiki_search', { query_len: q.length });
  navigate(`/wiki/szukaj?q=${encodeURIComponent(q)}`);
});

window.addEventListener('popstate', () => route());
window.addEventListener('beforeunload', e => { if (unsavedDirty) { e.preventDefault(); e.returnValue = ''; } });

// ── VIEWS ─────────────────────────────────────────────────────────────────

async function renderPortal() {
  setPageTitle('');
  showSkeleton();
  const r = await apiFetch('/api/wiki/portal');
  if (!r.ok) return showError(r.data.error || 'Brak połączenia z bazą Wiki Culture.', renderPortal);
  const { stats, featured, categories, recent, popular, didYouKnow, historicalEvents } = r.data;

  app.innerHTML = `
    <section class="wk-hero">
      <div class="wk-hero-inner">
        <div>
          <div class="wk-eyebrow">Christian Culture • Encyklopedia</div>
          <h1>Wiki Culture</h1>
          <p class="wk-hero-motto">Poznawaj. Studiuj. Weryfikuj. Wzrastaj.</p>
          <p class="wk-hero-lead">Bezpłatna, ponadwyznaniowa Chrześcijańska Encyklopedia Wiedzy z 66 księgami biblijnymi jako kanonem redakcyjnym. Oddzielamy fakty historyczne, interpretacje, tradycje i zastosowanie duchowe.</p>
          <div class="wk-hero-ctas">
            <a class="wk-btn wk-btn-orange" href="/wiki/haslo/biblia" data-link>Zacznij od „Biblia” →</a>
            <a class="wk-btn" href="/wiki/haslo/indeks-66-ksiag-biblijnych" data-link>Indeks 66 ksiąg</a>
            <a class="wk-btn" href="/wiki/dolacz" data-link>Współtwórz</a>
            <a class="wk-btn" href="/wiki/losowy" data-link>Losowe hasło</a>
          </div>
        </div>
        <div class="wk-stats-box" aria-label="Rzeczywiste statystyki z bazy danych">
          <div class="wk-stat"><strong>${stats.articles}</strong><span>Opublikowane hasła</span></div>
          <div class="wk-stat"><strong>${stats.categories}</strong><span>Działy wiedzy</span></div>
          <div class="wk-stat"><strong>${stats.revisions}</strong><span>Zatwierdzone rewizje</span></div>
          <div class="wk-stat"><strong>${stats.verifiedSources}</strong><span>Zweryfikowane źródła</span></div>
        </div>
      </div>
    </section>

    <div class="wk-wrap">
      ${featured ? `
      <div class="wk-card" style="margin-bottom:28px;border-color:var(--line)">
        <div class="wk-eyebrow">Artykuł dnia</div>
        <h2 class="wk-h2" style="margin-bottom:8px"><a href="/wiki/haslo/${encodeURIComponent(featured.slug)}" data-link>${escapeHtml(featured.title)}</a></h2>
        <p class="wk-muted" style="margin:0 0 14px;max-width:74ch">${escapeHtml(featured.summary)}</p>
        <a class="wk-btn wk-btn-sm" href="/wiki/haslo/${encodeURIComponent(featured.slug)}" data-link>Czytaj pełne hasło →</a>
      </div>` : ''}

      <div class="wk-eyebrow">Taksonomia • ${categories.length} działów</div>
      <h2 class="wk-h2">Przeglądaj według działów</h2>
      <div class="wk-cat-grid">
        ${categories.map(c => `
          <a class="wk-cat-card" href="/wiki/kategoria/${encodeURIComponent(c.slug)}" data-link>
            <strong>${escapeHtml(c.name)}</strong>
            <span>${escapeHtml(c.description)}</span>
            <small>${c.article_count} ${c.article_count === 1 ? 'hasło' : 'haseł'} →</small>
          </a>
        `).join('')}
      </div>

      <div class="wk-portal-grid">
        <div class="wk-card">
          <div class="wk-eyebrow">Ciekawostki ze źródeł</div>
          <h3 class="wk-h2" style="font-size:26px">Czy wiesz, że…</h3>
          <ul class="wk-list-clean">
            ${didYouKnow.length ? didYouKnow.map(d => `<li><a href="/wiki/haslo/${encodeURIComponent(d.slug)}" data-link>${escapeHtml(d.title)}</a><small>${escapeHtml(d.did_you_know.replace(/\*/g, ''))}</small></li>`).join('') : '<li class="wk-muted">Brak pozycji.</li>'}
          </ul>
        </div>
        <div class="wk-card">
          <div class="wk-eyebrow">Z kroniki dziejów</div>
          <h3 class="wk-h2" style="font-size:26px">Wydarzenia historyczne</h3>
          <ul class="wk-list-clean">
            ${historicalEvents.length ? historicalEvents.map(h => `<li><strong>${escapeHtml(h.historical_event_date)}</strong> — <a href="/wiki/haslo/${encodeURIComponent(h.slug)}" data-link>${escapeHtml(h.title)}</a><small>${escapeHtml(h.historical_event_text)}</small></li>`).join('') : '<li class="wk-muted">Brak pozycji.</li>'}
          </ul>
        </div>
        <div class="wk-card">
          <div class="wk-eyebrow">Aktualizacje</div>
          <h3 class="wk-h2" style="font-size:26px">Nowe i poprawione hasła</h3>
          <ul class="wk-list-clean">
            ${recent.map(x => `<li><a href="/wiki/haslo/${encodeURIComponent(x.slug)}" data-link>${escapeHtml(x.title)}</a><small>${fmtDate(x.updated_at)}</small></li>`).join('')}
          </ul>
          <p style="margin:14px 0 0"><a href="/wiki/ostatnie-zmiany" data-link>Zobacz wszystkie zmiany →</a></p>
        </div>
        <div class="wk-card">
          <div class="wk-eyebrow">Statystyki z bazy</div>
          <h3 class="wk-h2" style="font-size:26px">Popularne hasła</h3>
          <ul class="wk-list-clean">
            ${popular.length ? popular.map(p => `<li><a href="/wiki/haslo/${encodeURIComponent(p.slug)}" data-link>${escapeHtml(p.title)}</a><small>${p.view_count} odsłon</small></li>`).join('') : '<li class="wk-muted">Statystyki odsłon zbierają się od pierwszych odwiedzin czytelników.</li>'}
          </ul>
        </div>
      </div>

      <div class="wk-card" style="margin-top:28px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px">
        <div>
          <div class="wk-eyebrow">Multimedia i zasoby CC</div>
          <h3 class="wk-h2" style="font-size:26px;margin-bottom:6px">Połącz wiedzę z Biblią, radiem i studium</h3>
          <p class="wk-muted" style="margin:0">Korzystaj bezpłatnie z Biblii Christian Culture, Centrum Studiowania, Radia CC, TV/VOD oraz Galerii Cytatów.</p>
        </div>
        <div class="wk-hero-ctas">
          <a class="wk-btn" href="/biblia-christian-culture/">Biblia CC</a>
          <a class="wk-btn" href="/biblia-christian-culture/studium/">Studium</a>
          <a class="wk-btn" href="/player/">Radio CC</a>
          <a class="wk-btn" href="/cytaty/">Cytaty</a>
          <a class="wk-btn wk-btn-orange" href="/wspieramto" id="wkSupportBtn">Wesprzyj misję</a>
        </div>
      </div>
    </div>
  `;
  document.getElementById('wkSupportBtn')?.addEventListener('click', () => trackEvent('wiki_support_click', { from: 'portal' }));
}

async function renderArticle(slug) {
  showSkeleton();
  const r = await apiFetch(`/api/wiki/articles/${encodeURIComponent(slug)}`);
  if (!r.ok) return showError(r.status === 404 ? `Nie znaleziono opublikowanego hasła „${slug}”.` : r.data.error, () => renderArticle(slug));
  const { article, categories, sources, aliases, bibleReferences, related, redirectedFrom } = r.data;
  setPageTitle(article.title);
  trackEvent('wiki_article_view', { slug: article.slug });

  const { html: bodyHtml, toc } = renderWikiMarkdown(article.content_markdown);
  const infoboxEntries = Object.entries(article.infobox || {});
  const tocLinks = toc.map(t => `<a class="lvl-${t.level}" href="#${t.id}">${escapeHtml(t.text)}</a>`).join('');

  app.innerHTML = `
    <div class="wk-wrap">
      <nav class="wk-crumbs" aria-label="Ścieżka nawigacji">
        <a href="/wiki/" data-link>Wiki Culture</a> <span>/</span>
        ${categories[0] ? `<a href="/wiki/kategoria/${encodeURIComponent(categories[0].slug)}" data-link>${escapeHtml(categories[0].name)}</a> <span>/</span>` : ''}
        <span>${escapeHtml(article.title)}</span>
      </nav>
      ${redirectedFrom ? `<div class="wk-alert">Przekierowano z hasła „${escapeHtml(redirectedFrom)}”.</div>` : ''}

      <header class="wk-article-head">
        <h1>${escapeHtml(article.title)}</h1>
        <div class="wk-article-meta">
          <span class="wk-badge wk-badge-ok">✓ Opublikowane • Zweryfikowane P0</span>
          ${article.is_ai_assisted ? `<span class="wk-badge wk-badge-warn" title="Opracowanie wspierane przez AI, zatwierdzane redakcyjnie">Wsparcie AI (jawne)</span>` : ''}
          <span>Aktualizacja: ${fmtDate(article.updated_at)}</span>
          <span>Odsłony: ${article.view_count}</span>
          <span>Rewizje: ${article.revision_count}</span>
        </div>
        <div class="wk-article-toolbar">
          <a class="wk-btn wk-btn-sm" href="/wiki/haslo/${encodeURIComponent(article.slug)}/edycja" data-link>Zaproponuj edycję</a>
          <a class="wk-btn wk-btn-sm" href="/wiki/haslo/${encodeURIComponent(article.slug)}/historia" data-link>Historia (${article.revision_count})</a>
          <a class="wk-btn wk-btn-sm" href="/wiki/haslo/${encodeURIComponent(article.slug)}/dyskusja" data-link>Dyskusja (${article.comment_count})</a>
          <button type="button" class="wk-btn wk-btn-sm" id="wkReadModeBtn">Tryb czytania</button>
          <button type="button" class="wk-btn wk-btn-sm" id="wkFontDown" aria-label="Zmniejsz czcionkę">A−</button>
          <button type="button" class="wk-btn wk-btn-sm" id="wkFontUp" aria-label="Powiększ czcionkę">A+</button>
          <button type="button" class="wk-btn wk-btn-sm" id="wkPrintBtn">Druk / PDF</button>
          <button type="button" class="wk-btn wk-btn-sm" id="wkShareBtn">Udostępnij</button>
          <button type="button" class="wk-btn wk-btn-sm" id="wkReportBtn">Zgłoś błąd</button>
          <button type="button" class="wk-btn wk-btn-sm" id="wkBookmarkBtn">Zakładka</button>
        </div>
      </header>

      <div class="wk-article-grid">
        <aside class="wk-toc" aria-label="Spis treści">
          <h3>Spis treści</h3>
          ${tocLinks || '<span class="wk-muted">Brak sekcji</span>'}
        </aside>

        <article>
          ${toc.length ? `<details class="wk-card wk-toc-mobile"><summary>Spis treści (${toc.length})</summary><div class="wk-toc" style="display:block;position:static;border:none;padding:8px 0">${tocLinks}</div></details>` : ''}
          <div class="wk-lead-box">${escapeHtml(article.summary)}</div>
          ${aliases.length ? `<p class="wk-muted" style="font-size:13px;margin:-10px 0 18px"><strong>Synonimy:</strong> ${aliases.map(escapeHtml).join(', ')}</p>` : ''}
          <div class="wk-prose">${bodyHtml}</div>

          ${sources.length ? `
          <section class="wk-card" style="margin-top:32px" id="bibliografia">
            <h2 class="wk-h2" style="font-size:26px">Bibliografia i źródła</h2>
            <ol style="padding-left:20px;margin:0;font-size:14px">
              ${sources.map(s => `<li style="margin-bottom:8px">
                <strong>${escapeHtml(s.title)}</strong>${s.author ? ` — ${escapeHtml(s.author)}` : ''}${s.publisher ? `, ${escapeHtml(s.publisher)}` : ''}${s.locator ? ` (${escapeHtml(s.locator)})` : ''}
                ${s.url && safeUrl(s.url) !== '#' ? ` <a href="${escapeHtml(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer" data-wiki-ref="1">[źródło ↗]</a>` : ''}
                <span class="wk-badge" style="margin-left:6px;font-size:11px">${escapeHtml(s.verification_status)}</span>
              </li>`).join('')}
            </ol>
          </section>` : ''}

          ${related.length ? `
          <section style="margin-top:28px">
            <h2 class="wk-h2" style="font-size:26px">Powiązane hasła</h2>
            <div style="display:flex;flex-wrap:wrap;gap:8px">
              ${related.map(rel => `<a class="wk-btn wk-btn-sm" href="/wiki/haslo/${encodeURIComponent(rel.slug)}" data-link>${escapeHtml(rel.title)}</a>`).join('')}
            </div>
          </section>` : ''}
        </article>

        <aside class="wk-aside">
          ${infoboxEntries.length ? `
          <div class="wk-infobox">
            <div class="wk-infobox-title">${escapeHtml(article.title)}</div>
            <table><tbody>
              ${infoboxEntries.map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(String(v))}</td></tr>`).join('')}
            </tbody></table>
          </div>` : ''}

          ${bibleReferences.length ? `
          <div class="wk-card" style="margin-bottom:16px">
            <div class="wk-eyebrow">Biblia Christian Culture</div>
            <h3 style="margin:0 0 10px;font-family:var(--font-display);font-size:22px;color:var(--ink)">Odnośniki biblijne</h3>
            <ul class="wk-list-clean" style="margin:0">
              ${bibleReferences.map(br => `<li><a href="${escapeHtml(safeUrl(br.url))}" target="_blank" rel="noopener" data-wiki-bible="1">${escapeHtml(br.label || `${br.book_id} ${br.chapter}`)} ↗</a></li>`).join('')}
            </ul>
          </div>` : ''}

          <div class="wk-card">
            <div class="wk-eyebrow">Kategorie</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">
              ${categories.map(c => `<a class="wk-badge" href="/wiki/kategoria/${encodeURIComponent(c.slug)}" data-link>${escapeHtml(c.name)}</a>`).join('')}
            </div>
          </div>
        </aside>
      </div>
    </div>
  `;

  document.getElementById('wkReadModeBtn')?.addEventListener('click', () => document.body.classList.toggle('wk-reading-mode'));
  document.getElementById('wkFontUp')?.addEventListener('click', () => { currentFontSize = Math.min(24, currentFontSize + 1); document.documentElement.style.setProperty('--wk-read-size', `${currentFontSize}px`); });
  document.getElementById('wkFontDown')?.addEventListener('click', () => { currentFontSize = Math.max(14, currentFontSize - 1); document.documentElement.style.setProperty('--wk-read-size', `${currentFontSize}px`); });
  document.getElementById('wkPrintBtn')?.addEventListener('click', () => window.print());
  document.getElementById('wkShareBtn')?.addEventListener('click', async () => {
    const shareData = { title: `${article.title} — Wiki Culture`, url: location.href };
    if (navigator.share) { try { await navigator.share(shareData); } catch {} }
    else { try { await navigator.clipboard.writeText(location.href); alert('Skopiowano link do hasła.'); } catch {} }
  });
  document.getElementById('wkReportBtn')?.addEventListener('click', () => openReportModal(article.slug, article.title));
  document.getElementById('wkBookmarkBtn')?.addEventListener('click', async () => {
    const res = await apiFetch('/api/wiki/bookmarks', { method: 'POST', body: JSON.stringify({ slug: article.slug }) });
    if (res.status === 401) { alert('Zaloguj się w ekosystemie CC, aby zapisywać zakładki.'); return; }
    alert(res.ok ? 'Zapisano w zakładkach!' : (res.data.error || 'Nie udało się zapisać.'));
  });
  app.querySelectorAll('[data-wiki-bible]').forEach(el => el.addEventListener('click', () => trackEvent('wiki_bible_click', { slug: article.slug })));
  app.querySelectorAll('[data-wiki-ref]').forEach(el => el.addEventListener('click', () => trackEvent('wiki_reference_click', { slug: article.slug })));
}

function openReportModal(slug, title) {
  const wrap = document.createElement('div');
  wrap.className = 'wk-modal-backdrop';
  wrap.innerHTML = `<div class="wk-modal" role="dialog" aria-modal="true" aria-labelledby="wkRepTitle">
    <div class="wk-modal-head"><h3 id="wkRepTitle">Zgłoś błąd lub uwagę</h3><button type="button" class="wk-btn wk-btn-sm" id="wkCloseModal">Zamknij</button></div>
    <p class="wk-muted" style="font-size:13.5px;margin-top:0">Hasło: <strong>${escapeHtml(title)}</strong></p>
    <form id="wkRepForm">
      <div class="wk-field"><label for="wkRepType">Rodzaj zgłoszenia</label><select id="wkRepType"><option value="error">Błąd merytoryczny</option><option value="source">Brak lub błędne źródło</option><option value="copyright">Prawa autorskie</option><option value="outdated">Treść nieaktualna</option><option value="abuse">Nadużycie</option><option value="other">Inne</option></select></div>
      <div class="wk-field"><label for="wkRepDesc">Opis (min. 10 znaków)</label><textarea id="wkRepDesc" required minlength="10" placeholder="Opisz dokładnie problem i w miarę możliwości podaj źródło…"></textarea></div>
      <button type="submit" class="wk-btn wk-btn-orange">Wyślij zgłoszenie</button>
      <div id="wkRepStatus"></div>
    </form>
  </div>`;
  document.body.appendChild(wrap);
  wrap.querySelector('#wkCloseModal').onclick = () => wrap.remove();
  wrap.onclick = e => { if (e.target === wrap) wrap.remove(); };
  wrap.querySelector('#wkRepForm').onsubmit = async e => {
    e.preventDefault();
    const res = await apiFetch('/api/wiki/reports', {
      method: 'POST',
      body: JSON.stringify({ slug, report_type: wrap.querySelector('#wkRepType').value, description: wrap.querySelector('#wkRepDesc').value })
    });
    const st = wrap.querySelector('#wkRepStatus');
    st.innerHTML = `<div class="wk-alert ${res.ok ? 'wk-alert-ok' : 'wk-alert-err'}">${escapeHtml(res.ok ? res.data.message : res.data.error)}</div>`;
    if (res.ok) setTimeout(() => wrap.remove(), 1400);
  };
}

async function renderHistory(slug) {
  setPageTitle(`Historia: ${slug}`);
  showSkeleton();
  const r = await apiFetch(`/api/wiki/articles/${encodeURIComponent(slug)}/revisions`);
  if (!r.ok) return showError(r.data.error, () => renderHistory(slug));
  const { article, revisions } = r.data;
  app.innerHTML = `<div class="wk-wrap">
    <nav class="wk-crumbs"><a href="/wiki/" data-link>Wiki Culture</a> / <a href="/wiki/haslo/${encodeURIComponent(slug)}" data-link>${escapeHtml(article.title)}</a> / <span>Historia</span></nav>
    <h1 class="wk-h2">Historia zmian: ${escapeHtml(article.title)}</h1>
    <p class="wk-muted">Każda rewizja jest niezmienna. Wycofanie zmian tworzy nową rewizję z zachowaniem pełnej historii.</p>
    <div class="wk-card">
      <ul class="wk-list-clean">
        ${revisions.map(rev => `<li>
          <strong>${escapeHtml(rev.change_summary || 'Aktualizacja')}</strong>
          <span class="wk-badge" style="margin-left:8px">${escapeHtml(rev.status)}</span>
          ${rev.is_ai_assisted ? '<span class="wk-badge wk-badge-warn" style="margin-left:6px">AI</span>' : ''}
          <small>${escapeHtml(rev.author_name)} • ${fmtDate(rev.created_at)} • ID: <code>${escapeHtml(rev.id)}</code></small>
        </li>`).join('')}
      </ul>
    </div>
    ${revisions.length >= 2 ? `<div style="margin-top:18px"><button type="button" class="wk-btn" id="wkCompareBtn">Porównaj dwie najnowsze rewizje (diff)</button><div id="wkDiffOut" style="margin-top:14px"></div></div>` : ''}
  </div>`;
  document.getElementById('wkCompareBtn')?.addEventListener('click', async () => {
    const d = await apiFetch(`/api/wiki/articles/${encodeURIComponent(slug)}/revisions?from=${encodeURIComponent(revisions[1].id)}&to=${encodeURIComponent(revisions[0].id)}`);
    if (!d.ok) return;
    document.getElementById('wkDiffOut').innerHTML = `<div class="wk-diff">${d.data.diff.map(l => `<div class="wk-diff-line ${l.type === 'add' ? 'wk-diff-add' : l.type === 'del' ? 'wk-diff-del' : ''}">${l.type === 'add' ? '+ ' : l.type === 'del' ? '- ' : '  '}${escapeHtml(l.text)}</div>`).join('')}</div>`;
  });
}

async function renderDiscussion(slug) {
  setPageTitle(`Dyskusja: ${slug}`);
  showSkeleton();
  const r = await apiFetch(`/api/wiki/articles/${encodeURIComponent(slug)}/comments`);
  if (!r.ok) return showError(r.data.error, () => renderDiscussion(slug));
  const { article, comments } = r.data;
  app.innerHTML = `<div class="wk-wrap">
    <nav class="wk-crumbs"><a href="/wiki/" data-link>Wiki Culture</a> / <a href="/wiki/haslo/${encodeURIComponent(slug)}" data-link>${escapeHtml(article.title)}</a> / <span>Dyskusja</span></nav>
    <h1 class="wk-h2">Dyskusja hasła: ${escapeHtml(article.title)}</h1>
    <div class="wk-card" style="margin-bottom:22px">
      ${comments.length ? `<ul class="wk-list-clean">${comments.map(c => `<li><strong>${escapeHtml(c.author_name)}</strong> <small>${fmtDate(c.created_at)}</small><p style="margin:6px 0 0">${escapeHtml(c.body)}</p></li>`).join('')}</ul>` : '<p class="wk-muted" style="margin:0">Brak zatwierdzonych komentarzy. Możesz rozpocząć rzeczową dyskusję poniżej.</p>'}
    </div>
    <div class="wk-card">
      <h2 class="wk-h2" style="font-size:24px">Dodaj głos w dyskusji</h2>
      <form id="wkCommentForm">
        <div class="wk-field"><label for="wkComAuthor">Nazwa wyświetlana (bez e-maila)</label><input id="wkComAuthor" maxlength="50" placeholder="np. Czytelnik CC" /></div>
        <div class="wk-field"><label for="wkComBody">Treść (podlega moderacji)</label><textarea id="wkComBody" required minlength="5" placeholder="Zaproponuj źródło, doprecyzowanie lub pytanie redakcyjne…"></textarea></div>
        <button type="submit" class="wk-btn wk-btn-orange">Wyślij komentarz</button>
        <div id="wkComStatus"></div>
      </form>
    </div>
  </div>`;
  document.getElementById('wkCommentForm').onsubmit = async e => {
    e.preventDefault();
    const res = await apiFetch('/api/wiki/comments', {
      method: 'POST',
      body: JSON.stringify({ slug, author_name: document.getElementById('wkComAuthor').value, body: document.getElementById('wkComBody').value })
    });
    document.getElementById('wkComStatus').innerHTML = `<div class="wk-alert ${res.ok ? 'wk-alert-ok' : 'wk-alert-err'}">${escapeHtml(res.ok ? res.data.message : res.data.error)}</div>`;
    if (res.ok) e.target.reset();
  };
}

async function renderEditor(slug = null) {
  setPageTitle(slug ? `Edycja: ${slug}` : 'Nowe hasło');
  let existing = null;
  if (slug) {
    const r = await apiFetch(`/api/wiki/articles/${encodeURIComponent(slug)}`);
    if (r.ok) existing = r.data.article;
  }
  const draftKey = `wiki_draft_${slug || 'new'}`;
  let savedDraft = null;
  try { savedDraft = JSON.parse(localStorage.getItem(draftKey) || 'null'); } catch {}

  const initTitle = savedDraft?.title ?? existing?.title ?? '';
  const initSummary = savedDraft?.summary ?? existing?.summary ?? '';
  const initMd = savedDraft?.content_markdown ?? existing?.content_markdown ?? '## Wprowadzenie\n\nWpisz treść opartą o zweryfikowane źródła...\n\n## Bibliografia\n- Tytuł źródła, autor, lokalizator';

  app.innerHTML = `<div class="wk-wrap">
    <nav class="wk-crumbs"><a href="/wiki/" data-link>Wiki Culture</a> / ${existing ? `<a href="/wiki/haslo/${encodeURIComponent(existing.slug)}" data-link>${escapeHtml(existing.title)}</a> / ` : ''}<span>${slug ? 'Zaproponuj edycję' : 'Zaproponuj nowe hasło'}</span></nav>
    <h1 class="wk-h2">${slug ? `Zaproponuj edycję: ${escapeHtml(initTitle)}` : 'Zaproponuj nowe hasło do Wiki Culture'}</h1>
    <p class="wk-muted">Zmiany nie są publikowane automatycznie — trafiają do kolejki recenzji i redakcji. Szkic zapisuje się automatycznie w przeglądarce.</p>
    ${savedDraft ? `<div class="wk-alert">Przywrócono lokalny szkic z przeglądarki. <button type="button" class="wk-btn wk-btn-sm" id="wkDiscardDraft">Odrzuć szkic</button></div>` : ''}
    <form id="wkEditorForm">
      <div class="wk-field"><label for="wkEdTitle">Tytuł hasła</label><input id="wkEdTitle" required value="${escapeHtml(initTitle)}" /></div>
      <div class="wk-field"><label for="wkEdSummary">Krótkie streszczenie (lead)</label><input id="wkEdSummary" maxlength="420" value="${escapeHtml(initSummary)}" /></div>
      <div class="wk-editor-toolbar">
        <button type="button" class="wk-btn wk-btn-sm" data-ins="## Nagłówek sekcji\n">H2</button>
        <button type="button" class="wk-btn wk-btn-sm" data-ins="**pogrubienie**">B</button>
        <button type="button" class="wk-btn wk-btn-sm" data-ins="*kursywa*">I</button>
        <button type="button" class="wk-btn wk-btn-sm" data-ins="[[biblia|Biblia]]">Link Wiki</button>
        <button type="button" class="wk-btn wk-btn-sm" data-ins="[^1]">Przypis</button>
        <button type="button" class="wk-btn wk-btn-sm" data-ins="> Cytat źródłowy">Cytat</button>
        <button type="button" class="wk-btn wk-btn-sm" data-ins="| Kolumna A | Kolumna B |\n|---|---|\n| Wartość | Wartość |">Tabela</button>
      </div>
      <div class="wk-editor-grid">
        <div class="wk-field"><label for="wkEdMd">Treść (Markdown)</label><textarea id="wkEdMd" style="min-height:420px" required>${escapeHtml(initMd)}</textarea></div>
        <div><label style="display:block;font-size:13.5px;font-weight:600;color:var(--ink);margin-bottom:6px">Podgląd na żywo (sanitowany)</label><div class="wk-preview-pane wk-prose" id="wkEdPreview"></div></div>
      </div>
      <div class="wk-field"><label for="wkEdChange">Opis wprowadzonej zmiany (wymagane)</label><input id="wkEdChange" required minlength="5" placeholder="np. Dodanie źródła i doprecyzowanie kontekstu historycznego" /></div>
      <div class="wk-field"><label for="wkEdAuthor">Nazwa wyświetlana (bez e-maila)</label><input id="wkEdAuthor" maxlength="60" placeholder="Współtwórca CC" /></div>
      <label style="display:flex;gap:8px;align-items:center;margin-bottom:16px;font-size:14px"><input type="checkbox" id="wkEdAi" style="width:auto;min-height:auto" /> Oznacz, że propozycja powstała z udziałem narzędzi AI (ujawniane w metadanych redakcyjnych)</label>
      <button type="submit" class="wk-btn wk-btn-orange">Wyślij propozycję do recenzji</button>
      <div id="wkEdStatus"></div>
    </form>
  </div>`;

  const mdEl = document.getElementById('wkEdMd');
  const prevEl = document.getElementById('wkEdPreview');
  const titleEl = document.getElementById('wkEdTitle');
  const sumEl = document.getElementById('wkEdSummary');
  const refresh = () => { prevEl.innerHTML = renderWikiMarkdown(mdEl.value).html; };
  const autosave = () => {
    unsavedDirty = true;
    try { localStorage.setItem(draftKey, JSON.stringify({ title: titleEl.value, summary: sumEl.value, content_markdown: mdEl.value })); } catch {}
    refresh();
  };
  refresh();
  mdEl.addEventListener('input', autosave);
  titleEl.addEventListener('input', autosave);
  sumEl.addEventListener('input', autosave);
  document.getElementById('wkDiscardDraft')?.addEventListener('click', () => {
    try { localStorage.removeItem(draftKey); } catch {}
    unsavedDirty = false;
    renderEditor(slug);
  });
  app.querySelectorAll('[data-ins]').forEach(btn => btn.addEventListener('click', () => {
    const start = mdEl.selectionStart;
    const val = btn.dataset.ins.replace(/\\n/g, '\n');
    mdEl.value = mdEl.value.slice(0, start) + val + mdEl.value.slice(mdEl.selectionEnd);
    mdEl.focus();
    autosave();
  }));
  document.getElementById('wkEditorForm').onsubmit = async e => {
    e.preventDefault();
    const res = await apiFetch('/api/wiki/proposals', {
      method: 'POST',
      body: JSON.stringify({
        target_slug: slug || titleEl.value,
        title: titleEl.value,
        summary: sumEl.value,
        content_markdown: mdEl.value,
        change_summary: document.getElementById('wkEdChange').value,
        author_name: document.getElementById('wkEdAuthor').value,
        base_revision_id: existing?.published_revision_id || null,
        is_ai_assisted: document.getElementById('wkEdAi').checked
      })
    });
    const st = document.getElementById('wkEdStatus');
    st.innerHTML = `<div class="wk-alert ${res.ok ? 'wk-alert-ok' : 'wk-alert-err'}">${escapeHtml(res.ok ? res.data.message : res.data.error)}</div>`;
    if (res.ok) {
      trackEvent('wiki_proposal_submit', { is_new: !slug });
      unsavedDirty = false;
      try { localStorage.removeItem(draftKey); } catch {}
    }
  };
}

async function renderCategory(slug) {
  showSkeleton();
  const r = await apiFetch(`/api/wiki/categories/${encodeURIComponent(slug)}`);
  if (!r.ok) return showError(r.data.error, () => renderCategory(slug));
  const { category, articles } = r.data;
  setPageTitle(`Dział: ${category.name}`);
  app.innerHTML = `<div class="wk-wrap">
    <nav class="wk-crumbs"><a href="/wiki/" data-link>Wiki Culture</a> / <span>${escapeHtml(category.name)}</span></nav>
    <h1 class="wk-h2">${escapeHtml(category.name)}</h1>
    <p class="wk-muted" style="max-width:68ch">${escapeHtml(category.description)}</p>
    ${category.cc_link ? `<p><a class="wk-btn wk-btn-sm" href="${escapeHtml(safeUrl(category.cc_link))}">Powiązany portal Christian Culture →</a></p>` : ''}
    <div class="wk-card" style="margin-top:20px">
      ${articles.length ? `<ul class="wk-list-clean">${articles.map(a => `<li><a href="/wiki/haslo/${encodeURIComponent(a.slug)}" data-link>${escapeHtml(a.title)}</a><small>${escapeHtml(a.summary)}</small></li>`).join('')}</ul>` : '<p class="wk-muted" style="margin:0">Ten dział czeka na pierwsze zatwierdzone hasła. <a href="/wiki/nowe" data-link>Zaproponuj nowe hasło →</a></p>'}
    </div>
  </div>`;
}

async function renderSearch(q) {
  setPageTitle(q ? `Szukaj: ${q}` : 'Wyszukiwarka');
  searchInput.value = q || '';
  showSkeleton();
  const r = await apiFetch(`/api/wiki/search?q=${encodeURIComponent(q || '')}`);
  const results = r.data?.results || [];
  app.innerHTML = `<div class="wk-wrap">
    <h1 class="wk-h2">Wyniki wyszukiwania${q ? `: „${escapeHtml(q)}”` : ''}</h1>
    <p class="wk-muted">${q ? `Znaleziono: ${results.length}` : 'Wpisz frazę w wyszukiwarkę powyżej.'}</p>
    <div class="wk-card">
      ${results.length ? `<ul class="wk-list-clean">${results.map(x => `<li><a href="/wiki/haslo/${encodeURIComponent(x.slug)}" data-link>${x.titleHtml || escapeHtml(x.title)}</a><small>${x.summaryHtml || escapeHtml(x.summary)}</small></li>`).join('')}</ul>` : `<p class="wk-muted" style="margin:0">Brak pasujących haseł w opublikowanej encyklopedii. <a href="/wiki/nowe" data-link>Zaproponuj nowe hasło →</a></p>`}
    </div>
  </div>`;
}

async function renderIndex() {
  setPageTitle('Indeks A–Z');
  showSkeleton();
  const r = await apiFetch('/api/wiki/index');
  if (!r.ok) return showError(r.data.error, renderIndex);
  const letters = Object.keys(r.data.groups || {}).sort((a, b) => a.localeCompare(b, 'pl'));
  app.innerHTML = `<div class="wk-wrap">
    <h1 class="wk-h2">Indeks alfabetyczny (${r.data.total})</h1>
    <p><a class="wk-btn wk-btn-sm" href="/wiki/haslo/indeks-66-ksiag-biblijnych" data-link>Indeks 66 ksiąg biblijnych →</a></p>
    <div style="display:grid;gap:14px;margin-top:20px">
      ${letters.map(l => `<div class="wk-card"><div class="wk-eyebrow">${escapeHtml(l)}</div><ul class="wk-list-clean" style="margin:0">${r.data.groups[l].map(a => `<li><a href="/wiki/haslo/${encodeURIComponent(a.slug)}" data-link>${escapeHtml(a.title)}</a><small>${escapeHtml(a.summary)}</small></li>`).join('')}</ul></div>`).join('')}
    </div>
  </div>`;
}

async function renderRecent() {
  setPageTitle('Ostatnie zmiany');
  showSkeleton();
  const r = await apiFetch('/api/wiki/recent');
  if (!r.ok) return showError(r.data.error, renderRecent);
  app.innerHTML = `<div class="wk-wrap">
    <h1 class="wk-h2">Ostatnie zmiany</h1>
    <div class="wk-card"><ul class="wk-list-clean">${(r.data.changes || []).map(c => `<li><a href="/wiki/haslo/${encodeURIComponent(c.slug)}" data-link>${escapeHtml(c.title)}</a><small>${escapeHtml(c.change_summary)} • ${escapeHtml(c.author_name)} • ${fmtDate(c.created_at)}${c.is_ai_assisted ? ' • AI' : ''}</small></li>`).join('')}</ul></div>
  </div>`;
}

function renderRules() {
  setPageTitle('Zasady redakcyjne i licencja');
  app.innerHTML = `<div class="wk-wrap"><article class="wk-card wk-prose">
    <div class="wk-eyebrow">Konstytucja redakcyjna Wiki Culture</div>
    <h1>Zasady, licencja i prywatność</h1>
    <h2>1. Misja i kanon redakcyjny</h2>
    <p>Wiki Culture jest bezpłatną, ponadwyznaniową encyklopedią chrześcijańską. Kanon redakcyjny obejmuje 66 ksiąg Pisma Świętego. Inne tradycje i poglądy opisujemy rzetelnie jako przedmiot badań historycznych i porównawczych.</p>
    <h2>2. Oddzielanie faktów od interpretacji</h2>
    <p>Każdy artykuł wyraźnie odróżnia fakty historyczne, sporne hipotezy, stanowiska poszczególnych denominacji oraz zastosowanie duchowe lub komentarz Christian Culture. Zakazane są zmyślone źródła, plagiat i ataki osobiste.</p>
    <h2>3. Udział AI i weryfikacja</h2>
    <p>Wsparcie narzędzi AI jest jawnie oznaczane w metadanych redakcyjnych. Żaden agent AI nie publikuje zmian samodzielnie — publikacja wymaga zatwierdzenia przez uprawnionego redaktora lub recenzenta.</p>
    <h2>4. Licencja treści (zatwierdzona)</h2>
    <p>Własne artykuły tekstowe Wiki Culture są udostępniane na otwartej licencji <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.pl" target="_blank" rel="noopener noreferrer"><strong>Creative Commons BY-SA 4.0</strong></a> (<em>zatwierdzone przez Prezesa Christian Culture — Cezarego Rogowskiego dnia 1 stycznia 2027 r.</em>). Można je bezpłatnie udostępniać i rozwijać z podaniem źródła oraz linku do Wiki Culture na tych samych zasadach. Logo, nazwa, Biblia Christian Culture, zdjęcia i nagrania audio zachowują odrębne prawa autorskie.</p>
    <h2>5. Prywatność (RODO) i zgłoszenia</h2>
    <p>Minimalizujemy dane: nie publikujemy adresów e-mail współtwórców. Zgłoszenia błędów i naruszeń praw autorskich przyjmujemy poprzez przycisk „Zgłoś błąd” przy każdym haśle lub przez <a href="/biblia-christian-culture/zglos-uwage/">formularz CC</a>.</p>
  </article></div>`;
}

function renderHelp() {
  setPageTitle('Pomoc');
  app.innerHTML = `<div class="wk-wrap"><article class="wk-card wk-prose">
    <h1>Pomoc Wiki Culture</h1>
    <h2>Jak szukać?</h2><p>Wpisz słowo kluczowe, synonim lub imię biblijne w górnym pasku wyszukiwania. Silnik obsługuje polskie znaki i podpowiedzi na żywo.</p>
    <h2>Jak zgłosić poprawkę?</h2><p>Otwórz dowolne hasło i wybierz <strong>Zaproponuj edycję</strong>. Twoja propozycja trafi do kolejki recenzji — nic nie zmienia się automatycznie.</p>
    <h2>Jak wydrukować artykuł jako PDF?</h2><p>Użyj przycisku <strong>Druk / PDF</strong> na stronie hasła i wybierz zapis do PDF w oknie drukowania przeglądarki.</p>
  </article></div>`;
}

function renderJoin() {
  setPageTitle('Dołącz do współtwórców');
  app.innerHTML = `<div class="wk-wrap"><div class="wk-card" style="max-width:720px;margin:0 auto">
    <div class="wk-eyebrow">Społeczność redakcyjna</div>
    <h1 class="wk-h2">Dołącz do Wiki Culture</h1>
    <p class="wk-muted">Zgłoszenie nie upublicznia Twojego adresu e-mail. Redakcja przydziela role ręcznie po weryfikacji.</p>
    <form id="wkJoinForm">
      <div class="wk-field"><label for="wkJName">Nazwa wyświetlana</label><input id="wkJName" required minlength="2" maxlength="60" /></div>
      <div class="wk-field"><label for="wkJRole">Preferowana rola</label><select id="wkJRole"><option value="author">Autor haseł</option><option value="translator">Tłumacz</option><option value="editor">Redaktor językowy</option><option value="reviewer">Recenzent źródeł</option><option value="expert">Ekspert tematyczny</option></select></div>
      <div class="wk-field"><label for="wkJLang">Języki (po przecinku)</label><input id="wkJLang" value="pl" /></div>
      <div class="wk-field"><label for="wkJExp">Obszary wiedzy (po przecinku)</label><input id="wkJExp" placeholder="np. Biblia, historia, greka koine" /></div>
      <div class="wk-field"><label for="wkJBio">Krótka informacja o doświadczeniu</label><textarea id="wkJBio" maxlength="600" placeholder="W jakich tematach chcesz pomóc?"></textarea></div>
      <label style="display:flex;gap:8px;align-items:center;margin-bottom:16px;font-size:14px"><input type="checkbox" id="wkJConsent" required style="width:auto;min-height:auto" /> Akceptuję <a href="/wiki/zasady" data-link>zasady redakcyjne i politykę prywatności</a>.</label>
      <button type="submit" class="wk-btn wk-btn-orange">Wyślij zgłoszenie</button>
      <div id="wkJStatus"></div>
    </form>
  </div></div>`;
  document.getElementById('wkJoinForm').onsubmit = async e => {
    e.preventDefault();
    const res = await apiFetch('/api/wiki/join', {
      method: 'POST',
      body: JSON.stringify({
        display_name: document.getElementById('wkJName').value,
        role: document.getElementById('wkJRole').value,
        languages: document.getElementById('wkJLang').value.split(',').map(s => s.trim()).filter(Boolean),
        expertise: document.getElementById('wkJExp').value.split(',').map(s => s.trim()).filter(Boolean),
        bio: document.getElementById('wkJBio').value,
        consent_terms: document.getElementById('wkJConsent').checked
      })
    });
    document.getElementById('wkJStatus').innerHTML = `<div class="wk-alert ${res.ok ? 'wk-alert-ok' : 'wk-alert-err'}">${escapeHtml(res.ok ? res.data.message : res.data.error)}</div>`;
    if (res.ok) e.target.reset();
  };
}

async function renderEditorial() {
  setPageTitle('Panel redakcyjny');
  showSkeleton();
  const r = await apiFetch('/api/wiki/editorial/queue');
  if (r.status === 401 || r.status === 403) {
    app.innerHTML = `<div class="wk-wrap"><div class="wk-card"><div class="wk-eyebrow">Strefa chroniona</div><h1 class="wk-h2">Panel redakcyjny Wiki Culture</h1><p class="wk-muted">${escapeHtml(r.data.error || 'Dostęp wyłącznie dla zalogowanych redaktorów, recenzentów i administratora.')}</p><a class="wk-btn" href="/wiki/" data-link>Wróć do encyklopedii</a></div></div>`;
    return;
  }
  const { proposals, reports, pendingComments, audit } = r.data;
  app.innerHTML = `<div class="wk-wrap">
    <h1 class="wk-h2">Panel redakcyjny Wiki Culture</h1>
    <div class="wk-portal-grid">
      <div class="wk-card"><h2 class="wk-h2" style="font-size:24px">Kolejka propozycji (${proposals.length})</h2>
        <ul class="wk-list-clean">${proposals.map(p => `<li><strong>${escapeHtml(p.proposed_title)}</strong> <span class="wk-badge">${escapeHtml(p.status)}</span><small>${escapeHtml(p.change_summary)} • ${escapeHtml(p.author_name)}</small></li>`).join('') || '<li class="wk-muted">Brak propozycji.</li>'}</ul>
      </div>
      <div class="wk-card"><h2 class="wk-h2" style="font-size:24px">Zgłoszenia (${reports.length})</h2>
        <ul class="wk-list-clean">${reports.map(rep => `<li><strong>${escapeHtml(rep.report_type)}</strong> — ${escapeHtml(rep.slug)} <span class="wk-badge">${escapeHtml(rep.status)}</span><small>${escapeHtml(rep.description)}</small></li>`).join('') || '<li class="wk-muted">Brak zgłoszeń.</li>'}</ul>
      </div>
      <div class="wk-card"><h2 class="wk-h2" style="font-size:24px">Komentarze do moderacji (${pendingComments.length})</h2>
        <ul class="wk-list-clean">${pendingComments.map(c => `<li><strong>${escapeHtml(c.title)}</strong><small>${escapeHtml(c.author_name)}: ${escapeHtml(c.body)}</small></li>`).join('') || '<li class="wk-muted">Brak oczekujących komentarzy.</li>'}</ul>
      </div>
      <div class="wk-card"><h2 class="wk-h2" style="font-size:24px">Dziennik audytu (${audit.length})</h2>
        <ul class="wk-list-clean">${audit.map(a => `<li><code>${escapeHtml(a.action)}</code> • ${escapeHtml(a.entity_type)}<small>${escapeHtml(a.actor_role)} • ${fmtDate(a.created_at)}</small></li>`).join('')}</ul>
      </div>
    </div>
  </div>`;
}

async function renderProfile() {
  setPageTitle('Profil i zakładki');
  showSkeleton();
  const r = await apiFetch('/api/wiki/me');
  if (!r.ok) {
    app.innerHTML = `<div class="wk-wrap"><div class="wk-card"><div class="wk-eyebrow">Konto czytelnika</div><h1 class="wk-h2">Twoje konto w Wiki Culture</h1><p class="wk-muted">Publiczne czytanie i wyszukiwanie nie wymaga logowania. Zaloguj się w ekosystemie Christian Culture, aby zarządzać zakładkami i śledzić status swoich propozycji.</p><div class="wk-hero-ctas"><a class="wk-btn wk-btn-orange" href="/wiki/dolacz" data-link>Dołącz jako współtwórca</a><a class="wk-btn" href="/wiki/" data-link>Wróć do encyklopedii</a></div></div></div>`;
    return;
  }
  const { user, bookmarks, proposals } = r.data;
  app.innerHTML = `<div class="wk-wrap">
    <h1 class="wk-h2">${escapeHtml(user.displayName)}</h1>
    <p><span class="wk-badge">Rola: ${escapeHtml(user.role)}</span></p>
    <div class="wk-portal-grid">
      <div class="wk-card"><h2 class="wk-h2" style="font-size:24px">Zakładki (${bookmarks.length})</h2><ul class="wk-list-clean">${bookmarks.map(b => `<li><a href="/wiki/haslo/${encodeURIComponent(b.slug)}" data-link>${escapeHtml(b.title)}</a></li>`).join('') || '<li class="wk-muted">Brak zapisanych zakładek.</li>'}</ul></div>
      <div class="wk-card"><h2 class="wk-h2" style="font-size:24px">Twoje propozycje (${proposals.length})</h2><ul class="wk-list-clean">${proposals.map(p => `<li><strong>${escapeHtml(p.proposed_title)}</strong> <span class="wk-badge">${escapeHtml(p.status)}</span><small>${escapeHtml(p.change_summary)}</small></li>`).join('') || '<li class="wk-muted">Brak zgłoszeń.</li>'}</ul></div>
    </div>
  </div>`;
}

async function route() {
  const path = location.pathname.replace(/\/+$/, '') || '/wiki';
  const params = new URLSearchParams(location.search);

  if (path === '/wiki') return renderPortal();
  if (path === '/wiki/indeks') return renderIndex();
  if (path === '/wiki/ostatnie-zmiany') return renderRecent();
  if (path === '/wiki/szukaj') return renderSearch(params.get('q') || '');
  if (path === '/wiki/zasady') return renderRules();
  if (path === '/wiki/pomoc') return renderHelp();
  if (path === '/wiki/dolacz') return renderJoin();
  if (path === '/wiki/nowe') return renderEditor(null);
  if (path === '/wiki/redakcja') return renderEditorial();
  if (path === '/wiki/profil') return renderProfile();
  if (path === '/wiki/losowy') {
    const r = await apiFetch('/api/wiki/random');
    if (r.ok && r.data.article?.slug) return navigate(`/wiki/haslo/${encodeURIComponent(r.data.article.slug)}`, true);
    return renderPortal();
  }
  const mCat = path.match(/^\/wiki\/kategoria\/([^/]+)$/);
  if (mCat) return renderCategory(decodeURIComponent(mCat[1]));
  const mHist = path.match(/^\/wiki\/haslo\/([^/]+)\/historia$/);
  if (mHist) return renderHistory(decodeURIComponent(mHist[1]));
  const mDisc = path.match(/^\/wiki\/haslo\/([^/]+)\/dyskusja$/);
  if (mDisc) return renderDiscussion(decodeURIComponent(mDisc[1]));
  const mEdit = path.match(/^\/wiki\/haslo\/([^/]+)\/edycja$/);
  if (mEdit) return renderEditor(decodeURIComponent(mEdit[1]));
  const mArt = path.match(/^\/wiki\/haslo\/([^/]+)$/);
  if (mArt) return renderArticle(decodeURIComponent(mArt[1]));
  return renderPortal();
}

route();
