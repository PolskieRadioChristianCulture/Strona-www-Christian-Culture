/**
 * Christian Culture — Uniwersalny moduł dyskusji kontekstowych (@kluby / cc-discuss.js)
 *
 * Użycie na dowolnej stronie (artykuł /news, książka, werset, piosenka, film VOD, lekcja):
 *   <div data-cc-discuss="news:kolejka-po-raka-i-cukrzyce"
 *        data-cc-title="Kolejka po raka i cukrzycę"
 *        data-cc-prompt="Jak według Ciebie mądrze łączyć profilaktykę, medycynę i pokój serca?"
 *        data-cc-quote=""></div>
 *   <script src="/components/cc-discuss.js" defer></script>
 *
 * Zasady:
 *  - ZERO fikcyjnych komentarzy i ZERO sztucznych liczników.
 *  - Jedno kanoniczne ID tematu (<typ>:<slug>) łączy stronę z klubem na /kluby i Tablicą (/Tablica).
 *  - Dostępność: min. 44px dotyk, ARIA, prefers-reduced-motion, pełne escapowanie HTML (brak XSS).
 *  - Paleta EkoCC: akcent Champagne Gold (#C4A35A), główny przycisk akcji #FF7A00.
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

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById('ccDiscussStyles')) return;
    const style = document.createElement('style');
    style.id = 'ccDiscussStyles';
    style.textContent = [
      '.cc-discuss-card{margin:28px auto;max-width:860px;padding:20px 22px;border-radius:16px;background:rgba(20,20,20,0.92);border:1px solid rgba(196,163,90,0.42);color:#f5f2ea;font-family:Inter,system-ui,-apple-system,sans-serif;box-sizing:border-box;}',
      '.cc-discuss-card *{box-sizing:border-box;}',
      '.cc-discuss-meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px;font-size:12px;letter-spacing:.03em;text-transform:uppercase;color:#e2cc9a;}',
      '.cc-discuss-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;border:1px solid rgba(196,163,90,0.45);background:rgba(196,163,90,0.12);font-weight:600;}',
      '.cc-discuss-title{margin:0 0 8px;font-size:19px;line-height:1.3;font-weight:700;color:#ffffff;}',
      '.cc-discuss-prompt{margin:0 0 14px;font-size:15px;line-height:1.55;color:#dfd9cb;}',
      '.cc-discuss-quote{margin:0 0 14px;padding:10px 14px;border-left:3px solid #C4A35A;background:rgba(255,255,255,0.04);font-style:italic;color:#f3ebd8;font-size:14px;line-height:1.5;}',
      '.cc-discuss-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center;}',
      '.cc-discuss-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 18px;border-radius:999px;font-size:14px;font-weight:700;text-decoration:none;cursor:pointer;border:1px solid transparent;transition:transform .16s ease,background-color .16s ease;}',
      '.cc-discuss-btn-primary{background:#FF7A00;color:#111111;}',
      '.cc-discuss-btn-primary:hover,.cc-discuss-btn-primary:focus-visible{background:#FF8C33;outline:2px solid #E2CC9A;outline-offset:2px;}',
      '.cc-discuss-btn-secondary{background:transparent;color:#E2CC9A;border-color:rgba(196,163,90,0.6);}',
      '.cc-discuss-btn-secondary:hover,.cc-discuss-btn-secondary:focus-visible{background:rgba(196,163,90,0.14);outline:2px solid #E2CC9A;outline-offset:2px;}',
      '.cc-discuss-note{margin:12px 0 0;font-size:12px;color:#b8b1a3;}',
      '@media (prefers-reduced-motion: reduce){.cc-discuss-btn{transition:none;}}',
      '@media (max-width:600px){.cc-discuss-card{padding:16px;margin:20px 12px;}.cc-discuss-btn{width:100%;}}'
    ].join('');
    document.head.appendChild(style);
  }

  function renderCardHtml(opts) {
    const parsed = parseKey(opts.key);
    const club = getClubForType(parsed.type, opts.club);
    const title = opts.title || 'Porozmawiaj o tym w społeczności';
    const prompt = opts.prompt || club.defaultPrompt;
    const typeLabel = getTypeLabel(parsed.type);
    const clubHref = buildClubUrl(opts);
    const tablicaHref = buildTablicaUrl(opts);
    const quoteHtml = opts.quote
      ? `<blockquote class="cc-discuss-quote">„${escapeHtml(opts.quote)}”</blockquote>`
      : '';

    return (
      `<section class="cc-discuss-card" aria-label="Dyskusja: ${escapeHtml(title)}">` +
        `<div class="cc-discuss-meta">` +
          `<span class="cc-discuss-badge">${escapeHtml(club.icon)} ${escapeHtml(club.name)}</span>` +
          `<span>• ${escapeHtml(typeLabel)}</span>` +
        `</div>` +
        `<h3 class="cc-discuss-title">Porozmawiaj o tym</h3>` +
        quoteHtml +
        `<p class="cc-discuss-prompt">${escapeHtml(prompt)}</p>` +
        `<div class="cc-discuss-actions">` +
          `<a class="cc-discuss-btn cc-discuss-btn-primary" href="${escapeHtml(clubHref)}">💬 Dołącz do dyskusji</a>` +
          `<a class="cc-discuss-btn cc-discuss-btn-secondary" href="${escapeHtml(tablicaHref)}">Otwórz na Tablicy →</a>` +
        `</div>` +
        `<p class="cc-discuss-note">Czytanie jest otwarte dla każdego. Dodawanie wpisów w klubach i na Tablicy odbywa się z kontem CC ID w moderowanej społeczności Christian Culture.</p>` +
      `</section>`
    );
  }

  function mountElement(el) {
    if (!el || el.dataset.ccDiscussMounted === '1') return false;
    const key = el.getAttribute('data-cc-discuss');
    if (!key) return false;
    injectStyles();
    const title = el.getAttribute('data-cc-title') || (typeof document !== 'undefined' ? document.title : '');
    const url = el.getAttribute('data-cc-url') || (typeof location !== 'undefined' ? location.href : '');
    const club = el.getAttribute('data-cc-club') || '';
    const prompt = el.getAttribute('data-cc-prompt') || '';
    const quote = el.getAttribute('data-cc-quote') || '';

    el.innerHTML = renderCardHtml({ key, title, url, club, prompt, quote });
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
    renderCardHtml,
    mountElement,
    mountAll
  };
});
