(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  let DATA = null;
  let lastFocus = null;
  let toastTimer = null;

  function showToast(msg) {
    const t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 3000);
  }

  function populateSelect(sel, values, labelFn) {
    for (const v of values) {
      const opt = document.createElement('option');
      if (typeof v === 'string') {
        opt.value = v;
        opt.textContent = v;
      } else {
        opt.value = String(v.value);
        opt.textContent = labelFn ? labelFn(v) : v.label;
      }
      sel.appendChild(opt);
    }
  }

  function populateStylesDropdown(categories, styles) {
    const sel = $('fStyle');
    for (const c of categories) {
      const og = document.createElement('optgroup');
      og.label = c.name;
      for (const s of styles.filter((x) => x.categoryId === c.id)) {
        const opt = document.createElement('option');
        opt.value = String(s.id);
        opt.textContent = `${s.id}. ${s.name}`;
        og.appendChild(opt);
      }
      sel.appendChild(og);
    }
  }

  function getFilters() {
    return {
      q: ($('fSearch').value || '').trim().toLocaleLowerCase('pl-PL'),
      cat: $('fCategory').value,
      styleId: $('fStyle').value,
      topic: $('fTopic').value,
      audience: $('fAudience').value,
      source: $('fSource').value,
      format: $('fFormat').value
    };
  }

  function quoteMatches(q, f) {
    if (f.topic !== 'all' && !(q.topics || []).includes(f.topic)) return false;
    if (f.audience !== 'all' && !(q.audiences || []).includes(f.audience)) return false;
    if (f.source !== 'all' && q.sourceType !== f.source) return false;
    if (f.q) {
      const hay = [q.text, q.artworkTextNote || '', q.reference, q.translation, q.sourceType, ...(q.topics || [])]
        .join(' ').toLocaleLowerCase('pl-PL');
      if (!hay.includes(f.q)) return false;
    }
    return true;
  }

  function assetMatches(a, q, f) {
    if (!q) return false;
    if (f.cat !== 'all' && a.categoryId !== f.cat) return false;
    if (f.styleId !== 'all' && String(a.styleId) !== f.styleId) return false;
    if (f.format !== 'all' && a.format !== f.format) return false;
    if (f.topic !== 'all' && !(q.topics || []).includes(f.topic)) return false;
    if (f.audience !== 'all' && !(q.audiences || []).includes(f.audience)) return false;
    if (f.source !== 'all' && q.sourceType !== f.source) return false;
    if (f.q) {
      const hay = [q.text, q.artworkTextNote || '', q.reference, a.styleName, a.format, ...(q.topics || [])]
        .join(' ').toLocaleLowerCase('pl-PL');
      if (!hay.includes(f.q)) return false;
    }
    return true;
  }

  function shareText(text, ref) {
    const url = 'https://polskieradio.cc/galeria-cytatow';
    const payload = `„${text}” — ${ref} (Biblia Christian Culture)\n${url}`;
    if (navigator.share) {
      navigator.share({ title: `Christian Culture — ${ref}`, text: payload, url }).catch(() => {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(payload).then(() => showToast('Skopiowano cytat i link do udostępnienia!')).catch(() => showToast('Nie udało się skopiować automatycznie.'));
    } else {
      showToast('Skopiuj link z paska przeglądarki.');
    }
  }

  function openPreview(asset, quote, trigger) {
    lastFocus = trigger || document.activeElement;
    $('modalTitle').textContent = `${quote.reference} — ${asset.styleName}`;
    $('modalBody').innerHTML = `
      <img class="modal-img" src="${esc(asset.file)}" alt="${esc(asset.alt)}" />
      <p class="quote-text" style="margin-top:14px;">„${esc(quote.text)}”</p>
      <p class="quote-ref">${esc(quote.reference)} · ${esc(quote.translation)}</p>
      ${quote.artworkTextNote ? `<p class="quote-note" style="margin-top:6px;">${esc(quote.artworkTextNote)}</p>` : ''}
      <p class="quote-note" style="margin-top:8px;">Format: ${esc(asset.format)} · Licencja: ${esc(asset.license)}</p>
      <div class="card-actions" style="margin-top:14px;">
        <a class="btn btn-primary" href="${esc(asset.file)}" download>Pobierz grafikę (${esc(asset.format)})</a>
        <button type="button" class="btn btn-ghost" id="modalShare">Udostępnij</button>
      </div>
    `;
    const shareBtn = $('modalShare');
    if (shareBtn) shareBtn.addEventListener('click', () => shareText(quote.text, quote.reference));
    const dlg = $('previewModal');
    if (typeof dlg.showModal === 'function') {
      dlg.showModal();
      $('modalClose').focus();
    }
  }

  function closeModal() {
    const dlg = $('previewModal');
    if (dlg && dlg.open) dlg.close();
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  function renderResults() {
    if (!DATA) return;
    const f = getFilters();
    const quotesMap = new Map(DATA.quotes.map((q) => [q.id, q]));

    const matchedAssets = DATA.assets.filter((a) => assetMatches(a, quotesMap.get(a.quoteId), f));
    const matchedQuotes = DATA.quotes.filter((q) => quoteMatches(q, f));

    $('resultsInfo').textContent = `Grafiki: ${matchedAssets.length} · Cytaty: ${matchedQuotes.length}`;

    const aGrid = $('assetsGrid');
    aGrid.replaceChildren();
    $('assetsEmpty').hidden = matchedAssets.length > 0;
    for (const a of matchedAssets) {
      const q = quotesMap.get(a.quoteId);
      const card = document.createElement('article');
      card.className = 'card';
      card.innerHTML = `
        <div class="card-media">
          <img src="${esc(a.file)}" alt="${esc(a.alt)}" loading="lazy" decoding="async" />
        </div>
        <div class="card-body">
          <div class="badges">
            <span class="badge badge-ok">Gotowe do pobrania</span>
            <span class="badge">${esc(a.styleId)}. ${esc(a.styleName)}</span>
            <span class="badge">${esc(a.format)}</span>
          </div>
          <p class="quote-ref">${esc(q.reference)} · ${esc(q.translation)}</p>
          <p class="quote-text">„${esc(q.text)}”</p>
          ${q.artworkTextNote ? `<p class="quote-note">${esc(q.artworkTextNote)}</p>` : ''}
          <div class="card-actions">
            <a class="btn btn-primary" href="${esc(a.file)}" download>Pobierz</a>
            <button type="button" class="btn btn-ghost" data-preview="${esc(a.id)}">Podgląd</button>
            <button type="button" class="btn btn-ghost" data-share-q="${esc(q.id)}">Udostępnij</button>
          </div>
        </div>
      `;
      aGrid.appendChild(card);
    }

    aGrid.querySelectorAll('[data-preview]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const a = DATA.assets.find((x) => x.id === btn.dataset.preview);
        if (a) openPreview(a, quotesMap.get(a.quoteId), btn);
      });
    });
    aGrid.querySelectorAll('[data-share-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = quotesMap.get(btn.dataset.shareQ);
        if (q) shareText(q.text, q.reference);
      });
    });

    const qGrid = $('quotesGrid');
    qGrid.replaceChildren();
    $('quotesEmpty').hidden = matchedQuotes.length > 0;
    for (const q of matchedQuotes) {
      const card = document.createElement('article');
      card.className = 'card';
      card.innerHTML = `
        <div class="card-body">
          <div class="badges">
            <span class="badge badge-plan">Grafika w przygotowaniu</span>
            <span class="badge">${esc(q.sourceType)}</span>
          </div>
          <p class="quote-text">„${esc(q.text)}”</p>
          <p class="quote-ref">${esc(q.reference)} · ${esc(q.translation)}</p>
          <p class="quote-note">Tematy: ${esc((q.topics || []).join(', '))}</p>
          <div class="card-actions">
            <button type="button" class="btn btn-primary" data-copy-q="${esc(q.id)}">Skopiuj cytat</button>
            <button type="button" class="btn btn-ghost" data-share-q2="${esc(q.id)}">Udostępnij</button>
          </div>
        </div>
      `;
      qGrid.appendChild(card);
    }

    qGrid.querySelectorAll('[data-copy-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = quotesMap.get(btn.dataset.copyQ);
        if (!q) return;
        const txt = `„${q.text}” — ${q.reference} (${q.translation})`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(() => showToast('Skopiowano cytat!')).catch(() => {});
        }
      });
    });
    qGrid.querySelectorAll('[data-share-q2]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = quotesMap.get(btn.dataset.shareQ2);
        if (q) shareText(q.text, q.reference);
      });
    });
  }

  function renderStylesGrid(term) {
    if (!DATA) return;
    const t = (term || '').trim().toLocaleLowerCase('pl-PL');
    const selectedStyle = $('fStyle').value;
    const grid = $('stylesGrid');
    grid.replaceChildren();
    const list = DATA.styles.filter((s) => !t || `${s.id} ${s.name} ${s.categoryName}`.toLocaleLowerCase('pl-PL').includes(t));
    for (const s of list) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'style-chip' + (selectedStyle === String(s.id) ? ' active' : '');
      btn.innerHTML = `<strong>${s.id}. ${esc(s.name)}</strong><small>${esc(s.categoryName)}</small>`;
      btn.addEventListener('click', () => {
        $('fCategory').value = s.categoryId;
        $('fStyle').value = String(s.id);
        renderResults();
        renderStylesGrid($('styleQuickSearch').value);
        document.getElementById('galeria').scrollIntoView({ behavior: 'smooth' });
        showToast(`Wybrano styl: ${s.id}. ${s.name}`);
      });
      grid.appendChild(btn);
    }
  }

  function pickRandomQuote() {
    if (!DATA || !DATA.quotes.length) return;
    const q = DATA.quotes[Math.floor(Math.random() * DATA.quotes.length)];
    showToast(`${q.reference}: „${q.text.slice(0, 80)}${q.text.length > 80 ? '…' : ''}”`);
    $('fSearch').value = q.reference.split(' ')[q.reference.split(' ').length - 1];
    renderResults();
    document.getElementById('galeria').scrollIntoView({ behavior: 'smooth' });
  }

  function resetFilters() {
    $('fSearch').value = '';
    $('fCategory').value = 'all';
    $('fStyle').value = 'all';
    $('fTopic').value = 'all';
    $('fAudience').value = 'all';
    $('fSource').value = 'all';
    $('fFormat').value = 'all';
    renderResults();
    renderStylesGrid($('styleQuickSearch').value);
  }

  function init() {
    fetch('/data/galeria-cytatow.json')
      .then((r) => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then((json) => {
        DATA = json;
        $('statStyles').textContent = String(json.styles.length);
        $('statCategories').textContent = String(json.categories.length);
        $('statQuotes').textContent = String(json.quotes.length);
        $('statAssets').textContent = String(json.assets.length);

        populateSelect($('fCategory'), json.categories.map((c) => ({ value: c.id, label: `${c.name} (${c.count})` })));
        populateStylesDropdown(json.categories, json.styles);
        populateSelect($('fTopic'), json.topics);
        populateSelect($('fAudience'), json.audiences);
        populateSelect($('fSource'), json.sources);
        populateSelect($('fFormat'), json.formats.map((x) => ({ value: x.id, label: x.label })));

        renderResults();
        renderStylesGrid('');
      })
      .catch(() => {
        $('resultsInfo').textContent = 'Nie udało się wczytać katalogu. Odśwież stronę.';
      });

    $('btnApply').addEventListener('click', renderResults);
    $('btnReset').addEventListener('click', resetFilters);
    $('btnRandom').addEventListener('click', pickRandomQuote);
    $('btnRandomHero').addEventListener('click', pickRandomQuote);
    $('fSearch').addEventListener('input', renderResults);
    ['fCategory', 'fStyle', 'fTopic', 'fAudience', 'fSource', 'fFormat'].forEach((id) => {
      $(id).addEventListener('change', () => {
        if (id === 'fStyle') renderStylesGrid($('styleQuickSearch').value);
        renderResults();
      });
    });
    $('styleQuickSearch').addEventListener('input', (e) => renderStylesGrid(e.target.value));
    $('modalClose').addEventListener('click', closeModal);
    $('previewModal').addEventListener('click', (e) => {
      if (e.target === $('previewModal')) closeModal();
    });
    $('previewModal').addEventListener('close', () => {
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
