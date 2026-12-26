/**
 * Christian Culture — Uniwersalny moduł dyskusji kontekstowych (@kluby / cc-discuss.js)
 *
 * Wzorzec zatwierdzony przez Prezesa Christian Culture (2026-12-26):
 *  - Pod produktem/artykułem/książką/wersetem/piosenką pojawia się WYŁĄCZNIE jeden mały przycisk „Dołącz do dyskusji”.
 *  - Kluby dyskusyjne są dostępne TYLKO dla zalogowanych użytkowników (CC ID).
 *  - Dopiero po kliknięciu otwiera się panel:
 *      • niezalogowany → „Zaloguj się, aby kontynuować”
 *      • zalogowany    → karta tematu z wejściem do odpowiedniego klubu (/kluby) i na Tablicę (/Tablica).
 *
 * Użycie:
 *   <div data-cc-discuss="news:slug" data-cc-title="Tytuł" data-cc-url="/news/slug" data-cc-prompt="..."></div>
 *   <script src="/components/cc-discuss.js" defer></script>
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.CCDiscuss = api;
    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => api.mountAll(document));
      } else {
        api.mountAll(document);
      }
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const CLUBS = [
    {
      slug: 'klub-biblijny',
      groupId: 'group_bible_study',
      name: 'Klub Biblijny i Świadectwa',
      icon: '📖',
      desc: 'Wspólne czytanie Pisma Świętego, pytania o trudne fragmenty, rozważania i świadectwa działania Boga.',
      leader: 'Zespół Christian Culture',
      defaultPrompt: 'Co najbardziej poruszyło Cię w tym fragmencie i jak odnieść go do codziennego życia?'
    },
    {
      slug: 'klub-ksiazki',
      groupId: 'group_book_club',
      name: 'Klub Książki',
      icon: '📚',
      desc: 'Rozmowy o książkach wydawnictwa Christian Culture, literaturze duchowej i wartościowych lekturach.',
      leader: 'Redakcja Wydawnictwa CC',
      defaultPrompt: 'Która myśl albo rozdział z tej książki został z Tobą najdłużej?'
    },
    {
      slug: 'klub-muzyczny',
      groupId: 'group_music_club',
      name: 'Klub Muzyczny',
      icon: '🎵',
      desc: 'Dyskusje o Biblii Śpiewanej, utworach uwielbieniowych, tekstach i notowaniach topTEN.',
      leader: 'Zespół Radio Christian Culture',
      defaultPrompt: 'Jaki wers albo fragment tego utworu najbardziej do Ciebie przemawia?'
    },
    {
      slug: 'klub-filmowy',
      groupId: 'group_film_club',
      name: 'Klub Filmowy VOD',
      icon: '🎬',
      desc: 'Komentarze po filmach fabularnych, dokumentach i wykładach z kina chrześcijańskiego VOD.',
      leader: 'Kino VOD Christian Culture',
      defaultPrompt: 'Która scena albo decyzja bohatera skłoniła Cię do największej refleksji?'
    },
    {
      slug: 'cc-women',
      groupId: 'group_cc_women',
      name: 'CC Women – Kobiety Wiary',
      icon: '🌸',
      desc: 'Modlitwa, wsparcie i rozmowy dla kobiet o wierze, rodzinie, małżeństwie i codzienności.',
      leader: 'Wioletta Rogowska',
      defaultPrompt: 'Jak możemy Cię dziś wesprzeć modlitwą albo dobrą myślą?'
    },
    {
      slug: 'cc-men',
      groupId: 'group_cc_men',
      name: 'CC Men – Mężczyźni Wiary',
      icon: '🛡️',
      desc: 'Męska odpowiedzialność, małżeństwo, ojcostwo, praca i odwaga w codziennych wyborach.',
      leader: 'Cezary Rogowski',
      defaultPrompt: 'Jak wygląda to wyzwanie w praktyce z perspektywy odpowiedzialności i wiary?'
    },
    {
      slug: 'single-z-wartosciami',
      groupId: 'group_singles',
      name: 'Single z Wartościami',
      icon: '💍',
      desc: 'Przestrzeń dla singli szukających czystych relacji, wartościowych przyjaźni i mądrej drogi.',
      leader: 'Moderatorzy LUMINA',
      defaultPrompt: 'Co pomaga Ci budować zdrowe i szczere relacje?'
    },
    {
      slug: 'biznes-i-praca',
      groupId: 'group_business',
      name: 'Chrześcijanin w Biznesie i Pracy',
      icon: '💼',
      desc: 'Etyka w pracy, przedsiębiorczość, finanse, zarządzanie czasem i służba w miejscu pracy.',
      leader: 'Przedsiębiorcy CC',
      defaultPrompt: 'Jak zastosować tę zasadę uczciwie w pracy, biznesie albo domowym budżecie?'
    },
    {
      slug: 'tablica',
      groupId: 'group_tablica',
      name: 'Tablica Christian Culture',
      icon: '💬',
      desc: 'Otwarta rozmowa wokół artykułów CCN News, spraw społecznych, nauki, prawa i codziennych tematów.',
      leader: 'Redakcja CCN News',
      defaultPrompt: 'Co sądzisz o tym temacie? Podziel się spokojną, rzeczową opinią.'
    }
  ];

  const TYPE_TO_CLUB = {
    bible: 'klub-biblijny',
    verse: 'klub-biblijny',
    werset: 'klub-biblijny',
    lesson: 'klub-biblijny',
    akademia: 'klub-biblijny',
    sermon: 'klub-biblijny',
    kazanie: 'klub-biblijny',
    book: 'klub-ksiazki',
    ksiazka: 'klub-ksiazki',
    song: 'klub-muzyczny',
    album: 'klub-muzyczny',
    muzyka: 'klub-muzyczny',
    piosenka: 'klub-muzyczny',
    vod: 'klub-filmowy',
    film: 'klub-filmowy',
    video: 'klub-filmowy',
    news: 'tablica',
    article: 'tablica',
    artykul: 'tablica',
    general: 'tablica'
  };

  const TYPE_LABELS = {
    bible: 'Werset biblijny',
    verse: 'Werset biblijny',
    werset: 'Werset biblijny',
    lesson: 'Lekcja Akademii',
    akademia: 'Lekcja Akademii',
    sermon: 'Kazanie',
    kazanie: 'Kazanie',
    book: 'Książka',
    ksiazka: 'Książka',
    song: 'Piosenka / Audio',
    album: 'Album / Muzyka',
    muzyka: 'Muzyka',
    piosenka: 'Piosenka',
    vod: 'Film VOD',
    film: 'Film',
    video: 'Wideo',
    news: 'Artykuł CCN News',
    article: 'Artykuł',
    artykul: 'Artykuł',
    general: 'Temat dyskusji'
  };

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(raw) {
    if (!raw) return '';
    const trimmed = String(raw).trim();
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
    } catch (_) {
      return '';
    }
    return '';
  }

  function parseKey(rawKey) {
    const clean = String(rawKey || '').trim();
    const idx = clean.indexOf(':');
    if (idx === -1) {
      return {
        raw: clean ? 'general:' + clean : 'general:dyskusja',
        type: 'general',
        id: clean || 'dyskusja'
      };
    }
    const type = clean.slice(0, idx).toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'general';
    const id = clean.slice(idx + 1).trim() || 'dyskusja';
    return {
      raw: type + ':' + id,
      type,
      id
    };
  }

  function getClubForType(type, explicitSlug) {
    if (explicitSlug) {
      const foundExplicit = CLUBS.find((c) => c.slug === explicitSlug || c.groupId === explicitSlug);
      if (foundExplicit) return foundExplicit;
    }
    const mappedSlug = TYPE_TO_CLUB[String(type || '').toLowerCase()] || 'tablica';
    return CLUBS.find((c) => c.slug === mappedSlug) || CLUBS[CLUBS.length - 1];
  }

  function getTypeLabel(type) {
    return TYPE_LABELS[String(type || '').toLowerCase()] || 'Temat dyskusji';
  }

  function buildClubUrl({ key, title, url, club, quote }) {
    const parsed = parseKey(key);
    const targetClub = getClubForType(parsed.type, club);
    const params = new URLSearchParams();
    params.set('club', targetClub.slug);
    params.set('topic', parsed.raw);
    if (title) params.set('title', String(title).slice(0, 140));
    const verifiedUrl = safeUrl(url);
    if (verifiedUrl) params.set('url', verifiedUrl);
    if (quote) params.set('quote', String(quote).slice(0, 220));
    return '/kluby/?' + params.toString();
  }

  function buildTablicaUrl({ key, title, url, club }) {
    const parsed = parseKey(key);
    const targetClub = getClubForType(parsed.type, club);
    const params = new URLSearchParams();
    params.set('discuss', parsed.raw);
    params.set('club', targetClub.slug);
    if (title) params.set('share_title', String(title).slice(0, 140));
    const verifiedUrl = safeUrl(url);
    if (verifiedUrl) params.set('share_url', verifiedUrl);
    return '/Tablica?' + params.toString();
  }

  function buildLoginUrl(nextUrl) {
    const target = safeUrl(nextUrl) || '/kluby/';
    return '/lumina?next=' + encodeURIComponent(target);
  }

  function isUserLoggedIn(win) {
    const w = win || (typeof window !== 'undefined' ? window : null);
    if (!w) return false;
    try {
      if (w.ccGlobalAuth && typeof w.ccGlobalAuth.isLoggedIn === 'function') {
        return !!w.ccGlobalAuth.isLoggedIn();
      }
      if (w.ccGlobalAuth && w.ccGlobalAuth.currentUser) {
        return true;
      }
      if (w.firebase && typeof w.firebase.auth === 'function') {
        const auth = w.firebase.auth();
        if (auth && auth.currentUser) return true;
      }
      if (w.luminaUser && w.luminaUser.uid) {
        return true;
      }
      if (w.localStorage) {
        const raw = w.localStorage.getItem('cc_auth_user') || w.localStorage.getItem('lumina_current_user');
        if (raw && raw !== 'null' && raw !== 'false') {
          const parsed = JSON.parse(raw);
          if (parsed && (parsed.uid || parsed.email || parsed.id)) return true;
        }
      }
    } catch (_) {
      return false;
    }
    return false;
  }

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById('ccDiscussStyles')) return;
    const style = document.createElement('style');
    style.id = 'ccDiscussStyles';
    style.textContent = [
      '.cc-discuss-inline{display:flex;justify-content:flex-start;margin:18px auto;max-width:860px;padding:0 12px;font-family:Inter,system-ui,-apple-system,sans-serif;}',
      '.cc-discuss-overlay{position:absolute;right:12px;bottom:12px;z-index:20;margin:0;padding:0;font-family:Inter,system-ui,-apple-system,sans-serif;}',
      '.cc-discuss-trigger{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:38px;padding:0 14px;border-radius:999px;font-size:12.5px;font-weight:700;letter-spacing:.01em;border:1px solid rgba(196,163,90,0.7);background:rgba(12,12,12,0.82);color:#F3E7C9;cursor:pointer;backdrop-filter:blur(8px);box-shadow:0 6px 20px rgba(0,0,0,0.45);transition:background-color .15s ease,border-color .15s ease;}',
      '.cc-discuss-trigger:hover,.cc-discuss-trigger:focus-visible{background:rgba(20,20,20,0.95);border-color:#FF7A00;color:#fff;outline:2px solid #FF7A00;outline-offset:2px;}',
      '.cc-discuss-backdrop{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.72);display:flex;align-items:center;justify-content:center;padding:16px;backdrop-filter:blur(4px);}',
      '.cc-discuss-dialog{width:100%;max-width:520px;padding:22px;border-radius:18px;background:#161616;border:1px solid rgba(196,163,90,0.55);color:#f5f2ea;font-family:Inter,system-ui,-apple-system,sans-serif;box-shadow:0 24px 60px rgba(0,0,0,0.65);position:relative;}',
      '.cc-discuss-close{position:absolute;top:10px;right:10px;width:44px;height:44px;border-radius:999px;border:none;background:transparent;color:#d8d1c2;font-size:22px;cursor:pointer;}',
      '.cc-discuss-close:hover,.cc-discuss-close:focus-visible{background:rgba(255,255,255,0.08);color:#fff;}',
      '.cc-discuss-meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 40px 10px 0;font-size:12px;letter-spacing:.03em;text-transform:uppercase;color:#e2cc9a;}',
      '.cc-discuss-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;border:1px solid rgba(196,163,90,0.45);background:rgba(196,163,90,0.12);font-weight:600;}',
      '.cc-discuss-title{margin:0 0 8px;font-size:20px;line-height:1.25;font-weight:700;color:#ffffff;}',
      '.cc-discuss-prompt{margin:0 0 16px;font-size:15px;line-height:1.55;color:#dfd9cb;}',
      '.cc-discuss-quote{margin:0 0 14px;padding:10px 14px;border-left:3px solid #C4A35A;background:rgba(255,255,255,0.04);font-style:italic;color:#f3ebd8;font-size:14px;line-height:1.5;}',
      '.cc-discuss-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center;}',
      '.cc-discuss-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 18px;border-radius:999px;font-size:14px;font-weight:700;text-decoration:none;cursor:pointer;border:1px solid transparent;transition:background-color .15s ease;}',
      '.cc-discuss-btn-primary{background:#FF7A00;color:#111111;}',
      '.cc-discuss-btn-primary:hover,.cc-discuss-btn-primary:focus-visible{background:#FF8C33;}',
      '.cc-discuss-btn-secondary{background:transparent;color:#E2CC9A;border-color:rgba(196,163,90,0.6);}',
      '.cc-discuss-btn-secondary:hover,.cc-discuss-btn-secondary:focus-visible{background:rgba(196,163,90,0.14);}',
      '@media (prefers-reduced-motion: reduce){.cc-discuss-trigger,.cc-discuss-btn{transition:none;}}',
      '@media (max-width:520px){.cc-discuss-btn{width:100%;}}'
    ].join('');
    document.head.appendChild(style);
  }

  function renderTriggerHtml(opts) {
    const label = opts.label || 'Dołącz do dyskusji';
    const cls = opts.placement === 'overlay' ? 'cc-discuss-overlay' : 'cc-discuss-inline';
    return (
      `<div class="${cls}">` +
        `<button type="button" class="cc-discuss-trigger" aria-haspopup="dialog" data-cc-discuss-open="1">` +
          `<span aria-hidden="true">💬</span>` +
          `<span>${escapeHtml(label)}</span>` +
        `</button>` +
      `</div>`
    );
  }

  function renderDialogHtml(opts, loggedIn) {
    const parsed = parseKey(opts.key);
    const club = getClubForType(parsed.type, opts.club);
    const title = opts.title || 'Dyskusja';
    const typeLabel = getTypeLabel(parsed.type);
    const clubHref = buildClubUrl(opts);

    if (!loggedIn) {
      const loginHref = buildLoginUrl(clubHref);
      return (
        `<div class="cc-discuss-dialog" role="dialog" aria-modal="true" aria-labelledby="ccDiscussDialogTitle">` +
          `<button type="button" class="cc-discuss-close" aria-label="Zamknij" data-cc-discuss-close="1">×</button>` +
          `<div class="cc-discuss-meta">` +
            `<span class="cc-discuss-badge">${escapeHtml(club.icon)} ${escapeHtml(club.name)}</span>` +
            `<span>• ${escapeHtml(typeLabel)}</span>` +
          `</div>` +
          `<h3 id="ccDiscussDialogTitle" class="cc-discuss-title">Zaloguj się, aby kontynuować</h3>` +
          `<p class="cc-discuss-prompt">Kluby dyskusyjne Christian Culture są dostępne wyłącznie dla zalogowanych użytkowników z kontem CC ID.</p>` +
          `<div class="cc-discuss-actions">` +
            `<a class="cc-discuss-btn cc-discuss-btn-primary" href="${escapeHtml(loginHref)}" data-cc-discuss-login="1">Zaloguj się (CC ID)</a>` +
            `<button type="button" class="cc-discuss-btn cc-discuss-btn-secondary" data-cc-discuss-close="1">Zamknij</button>` +
          `</div>` +
        `</div>`
      );
    }

    const prompt = opts.prompt || club.defaultPrompt;
    const tablicaHref = buildTablicaUrl(opts);
    const quoteHtml = opts.quote
      ? `<blockquote class="cc-discuss-quote">„${escapeHtml(opts.quote)}”</blockquote>`
      : '';

    return (
      `<div class="cc-discuss-dialog" role="dialog" aria-modal="true" aria-labelledby="ccDiscussDialogTitle">` +
        `<button type="button" class="cc-discuss-close" aria-label="Zamknij" data-cc-discuss-close="1">×</button>` +
        `<div class="cc-discuss-meta">` +
          `<span class="cc-discuss-badge">${escapeHtml(club.icon)} ${escapeHtml(club.name)}</span>` +
          `<span>• ${escapeHtml(typeLabel)}</span>` +
        `</div>` +
        `<h3 id="ccDiscussDialogTitle" class="cc-discuss-title">${escapeHtml(title)}</h3>` +
        quoteHtml +
        `<p class="cc-discuss-prompt">${escapeHtml(prompt)}</p>` +
        `<div class="cc-discuss-actions">` +
          `<a class="cc-discuss-btn cc-discuss-btn-primary" href="${escapeHtml(clubHref)}">💬 Przejdź do klubu</a>` +
          `<a class="cc-discuss-btn cc-discuss-btn-secondary" href="${escapeHtml(tablicaHref)}">Otwórz na Tablicy →</a>` +
        `</div>` +
      `</div>`
    );
  }

  function closeModal() {
    if (typeof document === 'undefined') return;
    const existing = document.getElementById('ccDiscussBackdrop');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
  }

  function openModal(opts) {
    if (typeof document === 'undefined') return null;
    injectStyles();
    closeModal();
    const loggedIn = typeof opts.loggedIn === 'boolean' ? opts.loggedIn : isUserLoggedIn();
    const backdrop = document.createElement('div');
    backdrop.id = 'ccDiscussBackdrop';
    backdrop.className = 'cc-discuss-backdrop';
    backdrop.innerHTML = renderDialogHtml(opts, loggedIn);

    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop || ev.target.closest('[data-cc-discuss-close]')) {
        closeModal();
        return;
      }
      if (ev.target.closest('[data-cc-discuss-login]') && typeof window !== 'undefined' && window.ccGlobalAuth && typeof window.ccGlobalAuth.openLoginModal === 'function') {
        ev.preventDefault();
        closeModal();
        window.ccGlobalAuth.openLoginModal();
      }
    });

    const onKey = (ev) => {
      if (ev.key === 'Escape') {
        closeModal();
        document.removeEventListener('keydown', onKey);
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.appendChild(backdrop);
    return backdrop;
  }

  function mountElement(el) {
    if (!el || el.dataset.ccDiscussMounted === '1') return false;
    const key = el.getAttribute('data-cc-discuss');
    if (!key) return false;
    injectStyles();
    const opts = {
      key,
      title: el.getAttribute('data-cc-title') || (typeof document !== 'undefined' ? document.title : ''),
      url: el.getAttribute('data-cc-url') || (typeof location !== 'undefined' ? location.href : ''),
      club: el.getAttribute('data-cc-club') || '',
      prompt: el.getAttribute('data-cc-prompt') || '',
      quote: el.getAttribute('data-cc-quote') || '',
      label: el.getAttribute('data-cc-label') || 'Dołącz do dyskusji',
      placement: el.getAttribute('data-cc-placement') || 'inline'
    };

    if (opts.placement === 'overlay' && el.parentElement && typeof getComputedStyle === 'function') {
      const parentPos = getComputedStyle(el.parentElement).position;
      if (parentPos === 'static') {
        el.parentElement.style.position = 'relative';
      }
    }

    el.innerHTML = renderTriggerHtml(opts);
    const btn = el.querySelector('[data-cc-discuss-open]');
    if (btn) {
      btn.addEventListener('click', () => openModal(opts));
    }
    el.dataset.ccDiscussMounted = '1';
    return true;
  }

  function mountAll(scope) {
    const rootEl = scope || (typeof document !== 'undefined' ? document : null);
    if (!rootEl || !rootEl.querySelectorAll) return 0;
    const nodes = rootEl.querySelectorAll('[data-cc-discuss]');
    let count = 0;
    for (let i = 0; i < nodes.length; i++) {
      if (mountElement(nodes[i])) count++;
    }
    return count;
  }

  return {
    CLUBS,
    TYPE_TO_CLUB,
    escapeHtml,
    safeUrl,
    parseKey,
    getClubForType,
    getTypeLabel,
    buildClubUrl,
    buildTablicaUrl,
    buildLoginUrl,
    isUserLoggedIn,
    renderTriggerHtml,
    renderDialogHtml,
    openModal,
    closeModal,
    mountElement,
    mountAll
  };
});
