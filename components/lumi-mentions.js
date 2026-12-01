/*!
 * LUMI MESS — wywołania „@” (@007, polecenie L0 29.11.2026)
 *
 * W polu wiadomości wpisz „@”, aby wywołać rozmówcę:
 *   @AI dla Jezusa  @Rut  @Lea  @Noemi  @Miriam   — odpowiada AI w bieżącej rozmowie
 *   @Wioletta Rogowska, @Cezary Rogowski …        — otwiera rozmowę 1:1 z tą osobą
 *
 * Moduł jest niezależny od UI czatu: cc-global-chat-button.js podaje listę rozmówców
 * i decyduje, co zrobić z wybranym. Tu są: rozpoznawanie wzmianki, podpowiedzi i obsługa
 * klawiatury/dotyku (cele dotyku min. 44 px).
 */
(function (root) {
  'use strict';

  // Litera po literze (zachowuje długość tekstu — pozycje w oryginale = pozycje po normalizacji).
  const EXTRA = { ł: 'l', Ł: 'l' };
  function normalize(str) {
    let out = '';
    for (const ch of String(str || '')) {
      if (EXTRA[ch]) { out += EXTRA[ch]; continue; }
      const base = ch.normalize('NFD').replace(/[̀-ͯ]/g, '');
      out += (base.length === 1 ? base : ch).toLowerCase();
    }
    return out;
  }

  function labelsOf(target) {
    return [target.name, ...(Array.isArray(target.aliases) ? target.aliases : [])].filter(Boolean);
  }

  const BOUNDARY_AFTER = /^($|[\s,.:;!?–—-])/;

  /**
   * Znajduje pierwszą wzmiankę „@Nazwa” pasującą do rozmówcy (najdłuższa nazwa wygrywa).
   * Zwraca { target, label, start, end, rest } albo null.
   */
  function parseMention(text, targets) {
    const src = String(text || '');
    const norm = normalize(src);
    const list = (targets || []).flatMap((t) => labelsOf(t).map((label) => ({ t, label, n: normalize(label) })))
      .sort((a, b) => b.n.length - a.n.length);
    for (let i = 0; i < src.length; i += 1) {
      if (src[i] !== '@') continue;
      if (i > 0 && !/\s/.test(src[i - 1])) continue;
      for (const cand of list) {
        if (!cand.n || norm.slice(i + 1, i + 1 + cand.n.length) !== cand.n) continue;
        const after = src.slice(i + 1 + cand.n.length);
        if (!BOUNDARY_AFTER.test(after)) continue;
        const end = i + 1 + cand.n.length;
        const rest = `${src.slice(0, i)} ${after.replace(/^[\s,:;–—-]+/, '')}`.replace(/\s+/g, ' ').trim();
        return { target: cand.t, label: src.slice(i, end), start: i, end, rest };
      }
    }
    return null;
  }

  /** Fragment „@zapytanie” kończący się na kursorze (do podpowiedzi) albo null. */
  function mentionQueryAt(text, caret) {
    const src = String(text || '').slice(0, caret);
    const at = src.lastIndexOf('@');
    if (at === -1) return null;
    if (at > 0 && !/\s/.test(src[at - 1])) return null;
    const query = src.slice(at + 1);
    if (query.length > 30 || /[\n@]/.test(query) || /\s{2,}/.test(query)) return null;
    return { start: at, query };
  }

  function suggest(query, targets, limit = 8) {
    const q = normalize(query).trim();
    const scored = [];
    (targets || []).forEach((t, order) => {
      let best = -1;
      for (const label of labelsOf(t)) {
        const n = normalize(label);
        if (!q) best = Math.max(best, 1);
        else if (n.startsWith(q)) best = Math.max(best, 3);
        else if (n.split(/\s+/).some((w) => w.startsWith(q))) best = Math.max(best, 2);
        else if (n.includes(q)) best = Math.max(best, 1);
      }
      if (best > -1) scored.push({ t, best, order, ai: t.type === 'ai' ? 1 : 0 });
    });
    scored.sort((a, b) => (b.best - a.best) || (b.ai - a.ai) || (a.order - b.order));
    return scored.slice(0, limit).map((s) => s.t);
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /** Bezpieczny HTML wiadomości z wyróżnioną wzmianką. */
  function highlightHtml(text, targets) {
    const m = parseMention(text, targets);
    if (!m) return escapeHtml(text);
    const src = String(text);
    return `${escapeHtml(src.slice(0, m.start))}<span class="lumi-mention-pill">${escapeHtml(m.label)}</span>${escapeHtml(src.slice(m.end))}`;
  }

  const STYLE_ID = 'lumiMentionsStyle';
  const CSS = `
    .lumi-mention-pop{position:absolute;left:8px;right:8px;bottom:calc(100% + 6px);z-index:30;max-height:min(50vh,360px);overflow-y:auto;
      background:var(--lumi-mention-bg,#0f172a);color:var(--lumi-mention-fg,#e2e8f0);border:1px solid rgba(216,173,87,.45);
      border-radius:16px;box-shadow:0 14px 36px rgba(0,0,0,.45);padding:6px;-webkit-overflow-scrolling:touch}
    .lumi-mention-pop[hidden]{display:none}
    .lumi-mention-head{font-size:.7rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;opacity:.7;padding:6px 10px 2px}
    .lumi-mention-opt{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:6px 10px;border:0;border-radius:12px;
      background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
    .lumi-mention-opt[aria-selected="true"],.lumi-mention-opt:hover{background:rgba(216,173,87,.18)}
    .lumi-mention-opt img{width:30px;height:30px;border-radius:50%;object-fit:cover;flex:0 0 30px}
    .lumi-mention-name{font-weight:700;font-size:.9rem}
    .lumi-mention-sub{display:block;font-size:.72rem;opacity:.72;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .lumi-mention-txt{min-width:0;flex:1}
    .lumi-mention-pill{display:inline-block;padding:0 6px;border-radius:8px;background:rgba(216,173,87,.22);font-weight:700}
    @media (prefers-color-scheme: light){.lumi-mention-pop{--lumi-mention-bg:#fff;--lumi-mention-fg:#1e293b}}
  `;

  /**
   * Podpina podpowiedzi „@” do pola tekstowego.
   * opts.getTargets(): rozmówcy; opts.container: element z position:relative (domyślnie rodzic pola).
   */
  function attach(textarea, opts = {}) {
    if (!textarea || textarea.dataset.lumiMentions === '1') return null;
    textarea.dataset.lumiMentions = '1';
    const doc = textarea.ownerDocument;
    if (!doc.getElementById(STYLE_ID)) {
      const st = doc.createElement('style');
      st.id = STYLE_ID;
      st.textContent = CSS;
      doc.head.appendChild(st);
    }
    const container = opts.container || textarea.parentElement;
    if (container && doc.defaultView.getComputedStyle(container).position === 'static') container.style.position = 'relative';
    const pop = doc.createElement('div');
    pop.className = 'lumi-mention-pop';
    pop.id = `lumiMentionPop_${Math.random().toString(36).slice(2, 8)}`;
    pop.setAttribute('role', 'listbox');
    pop.setAttribute('aria-label', 'Wywołaj rozmówcę');
    pop.hidden = true;
    container.appendChild(pop);
    textarea.setAttribute('aria-autocomplete', 'list');
    textarea.setAttribute('aria-controls', pop.id);

    let items = [];
    let active = 0;
    let ctx = null;

    function close() {
      pop.hidden = true;
      items = [];
      ctx = null;
      textarea.setAttribute('aria-expanded', 'false');
      textarea.removeAttribute('aria-activedescendant');
    }

    function render() {
      const groups = [['ai', 'AI'], ['person', 'Ludzie']];
      let html = '';
      let idx = 0;
      for (const [type, title] of groups) {
        const part = items.filter((t) => t.type === type);
        if (!part.length) continue;
        html += `<div class="lumi-mention-head" aria-hidden="true">${title}</div>`;
        for (const t of part) {
          const i = items.indexOf(t);
          html += `<button type="button" class="lumi-mention-opt" role="option" id="${pop.id}_o${i}" data-i="${i}" aria-selected="${i === active}">`
            + `<img src="${escapeHtml(t.avatar || '/images/chat/cc-chat-button-120.webp')}" alt="" loading="lazy" decoding="async">`
            + `<span class="lumi-mention-txt"><span class="lumi-mention-name">@${escapeHtml(t.name)}</span>`
            + `${t.sub ? `<span class="lumi-mention-sub">${escapeHtml(t.sub)}</span>` : ''}</span></button>`;
          idx += 1;
        }
      }
      pop.innerHTML = html;
      pop.hidden = !idx;
      textarea.setAttribute('aria-expanded', idx ? 'true' : 'false');
      if (idx) textarea.setAttribute('aria-activedescendant', `${pop.id}_o${active}`);
    }

    let suppressNext = false;
    function update() {
      if (suppressNext) { suppressNext = false; return close(); }
      const caret = typeof textarea.selectionStart === 'number' ? textarea.selectionStart : textarea.value.length;
      ctx = mentionQueryAt(textarea.value, caret);
      if (!ctx) return close();
      items = suggest(ctx.query, typeof opts.getTargets === 'function' ? opts.getTargets() : []);
      active = 0;
      if (!items.length) return close();
      render();
    }

    function pick(i) {
      const t = items[i];
      if (!t || !ctx) return;
      const caret = typeof textarea.selectionStart === 'number' ? textarea.selectionStart : textarea.value.length;
      const before = textarea.value.slice(0, ctx.start);
      const after = textarea.value.slice(caret).replace(/^\s+/, '');
      const insert = `@${t.name} `;
      textarea.value = before + insert + after;
      const pos = (before + insert).length;
      try { textarea.setSelectionRange(pos, pos); } catch (_) {}
      close();
      // Powiadom czat (np. autodopasowanie wysokości), ale nie otwieraj listy ponownie.
      suppressNext = true;
      textarea.dispatchEvent(new doc.defaultView.Event('input', { bubbles: true }));
      suppressNext = false;
      textarea.focus();
      if (typeof opts.onPick === 'function') opts.onPick(t);
    }

    textarea.addEventListener('input', update);
    textarea.addEventListener('click', update);
    textarea.addEventListener('blur', () => setTimeout(close, 150));
    // capture: działa przed obsługą Enter→wyślij w czacie
    textarea.addEventListener('keydown', (e) => {
      if (pop.hidden || !items.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        active = (active + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length;
        render();
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        e.stopImmediatePropagation();
        pick(active);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        close();
      }
    }, true);
    pop.addEventListener('mousedown', (e) => e.preventDefault());
    pop.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-i]');
      if (btn) pick(Number(btn.getAttribute('data-i')));
    });

    return { close, update, pop };
  }

  const api = { normalize, parseMention, mentionQueryAt, suggest, highlightHtml, attach };
  root.LumiMentions = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
