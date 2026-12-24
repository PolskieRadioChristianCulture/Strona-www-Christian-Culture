// Public web documents only: never alter broadcast, operational or embed screens.
import { applyChannelNumbering } from './cc-channel-numbering.mjs';
import { styleBrandToHtml } from './cc-brand-to-style.mjs';
export const BACK_TO_TOP_SCRIPT = '/js/cc-back-to-top.js?v=20261119_btt7';
export const OMNI_SEARCH_SCRIPT = '/components/cc-omni-search.js?v=20261218_perf1';
export const FAVORITES_SCRIPT = '/js/cc-favorites.js?v=20261120_fav4';
export const NEWSLETTER_SCRIPT = '/js/cc-newsletter.js?v=20261030_nl1';
export const MOBILE_EDGE_CSS = '/css/cc-mobile-edge.css?v=20261113_edge13';
export const MOBILE_EDGE_SCRIPT = '/js/cc-mobile-edge.js?v=20261218_perf1';
export const EDGE_PLUS_SCRIPT = '/js/cc-edge-plus.js?v=20261110_edgep2';
export const INFOLINIA_NADZIEJA_SCRIPT = '/components/cc-infolinia-nadzieja-modal.js?v=20261125_in3';
export const FUNDACJA_RIBBON_SCRIPT = '/components/cc-fundacja-ribbon.js?v=20261213_to1';
export const KURS_CZYTELNY_CSS = '/css/lumina-courses.css?v=20261223_czytelny2';
export const KURS_CZYTELNY_JS = '/js/cc-course-theme.js?v=20261223_czytelny2';
export const TYPOGRAPHY_ORPHANS_SCRIPT = '/js/cc-typography-orphans.js?v=20261204_1';
// Profile LUMINA: wspólny arkusz i strażnik przewijania zawsze w bieżącej wersji.
// Historyczne pliki profili wskazują stare adresy ?v=, a telefon potrafi trzymać
// je w pamięci podręcznej mimo rewalidacji — wydanie ujednolica adresy (24.12.2026).
export const PROFILE_STANDARD_CSS = '/css/lumina-profile-standard.css?v=20261224_scroll3_visible';
export const PROFILE_ACTIONS_SCRIPT = '/js/lumina-profile-actions.js?v=20261224_scroll3_visible';
// #TOPTEN na muzycznych stronach EkoCC (spec. naturalnej rywalizacji §25): jeden komponent, zmiana w jednym miejscu.
// Transmisje na żywo, OBS, embedy i LUMI KIDS są wykluczone wyżej w applyPageStandard.
// /player celowo pominięty: aplikacja na pełny ekran — karta zasłoniłaby odtwarzacz (komponent i tak to wykrywa).
export const TOPTEN_CARD_SCRIPT = '/components/cc-topten-card.js?v=20261101_a007b';
export const TOPTEN_CARD_PAGES = new Set([
  'music.html', 'music/index.html', 'music/przeboje/index.html', 'music/premiery/index.html',
  'biblijne-uwielbienie.html', 'skins.html',
]);

export function applyPageStandard(file, html) {
  const name = file.replaceAll('\\', '/').toLowerCase();
  // The English audio preview supplies its own navigation and support UI.
  if (name === 'audiobible/index.html') {
    if (html.includes('cc-omni-search.js')) return html;
    return html.replace(/<\/body\s*>/i, `<script defer src="${OMNI_SEARCH_SCRIPT}"></script>\n</body>`);
  }
  // Audio Bible supplies an English broadcast layout and mission strip.
  if (name === 'audiobible/index.html') {
    if (html.includes('cc-omni-search.js')) return html;
    return html.replace(/<\/body\s*>/i, `<script defer src="${OMNI_SEARCH_SCRIPT}"></script>\n</body>`);
  }
  // THE JOURNAL selects its own approved shared UI modules; do not inject chat or unrelated tracking.
  if (name === 'the-journal/index.html') return html;
  // WhiteNet loads shared search on demand and uses the existing mobile navigation.
  if (/^whitenet\/(?:en\/)?index\.html$/.test(name)) {
    const navigationAssets = ' data-edge-css="' + MOBILE_EDGE_CSS + '" data-edge-src="' + MOBILE_EDGE_SCRIPT + '"';
    const typography = '<script defer src="' + TYPOGRAPHY_ORPHANS_SCRIPT + '"></script>';
    return html.replace(' id="whitenet-menu"', navigationAssets + ' id="whitenet-menu"')
      .replace('</body>', typography + '\n</body>');
  }
  // AI dla Jezusa (/ai/): wierne odwzorowanie makiety UI bez nakładek globalnych.
  if (name === 'ai/index.html') return html;
  if (!name.endsWith('.html') || /(?:live|stream|obs|embed|admin|mission.control|pilot|cctv24|bcm24|lumi-kids\/app|ccmc|^test\/wspieraj\/|^test\/analityka\/)/.test(name)) return html;
  if (!/<body\b/i.test(html) || !/<\/body\s*>/i.test(html)) return html;
  if (/http-equiv\s*=\s*["']refresh["']/i.test(html)) return html;
  // Kurs Codzienny — czytelny standard każdej lekcji (23.12.2026): wydanie ujednolica
  // poprzednie i przyszłe lekcje do bieżącego wspólnego arkusza i skryptu motywu,
  // niezależnie od wersji ?v= zapisanej w paczce lekcji.
  if (/^(?:akademia|kursy)\/kurscodzienny(?:\/|\.html$)/.test(name)) {
    html = html
      .replace(/((?:href|src)=["'])(?:\/|(?:\.\.\/)+)?css\/lumina-courses\.css(?:\?[^"']*)?(["'])/g, `$1${KURS_CZYTELNY_CSS}$2`)
      .replace(/((?:href|src)=["'])(?:\/|(?:\.\.\/)+)?js\/cc-course-theme\.js(?:\?[^"']*)?(["'])/g, `$1${KURS_CZYTELNY_JS}$2`);
    if (!html.includes('lumina-courses.css') && html.includes('</head>')) {
      html = html.replace(/<\/head\s*>/i, `<link rel="stylesheet" href="${KURS_CZYTELNY_CSS}">\n</head>`);
    }
    if (!html.includes('cc-course-theme.js')) {
      html = html.replace(/<\/body\s*>/i, `<script defer src="${KURS_CZYTELNY_JS}"></script>\n</body>`);
    }
  }
  // Profile LUMINA (kanoniczny i historyczne pliki lumina.<slug>.html):
  // jeden wspólny standard, bieżąca wersja arkusza i strażnika przewijania.
  const isLuminaProfile = name === 'lumina-profile.html' ||
    /^lumina\.[^/]+\.html$/.test(name) ||
    /<body[^>]*class=["'][^"']*\blumina-profile-standard\b/i.test(html);
  if (isLuminaProfile) {
    html = html
      .replace(/((?:href|src)=["'])(?:\/|(?:\.\.\/)+)?css\/lumina-profile-standard\.css(?:\?[^"']*)?(["'])/g, `$1${PROFILE_STANDARD_CSS}$2`)
      .replace(/((?:href|src)=["'])(?:\/|(?:\.\.\/)+)?js\/lumina-profile-actions\.js(?:\?[^"']*)?(["'])/g, `$1${PROFILE_ACTIONS_SCRIPT}$2`);
    if (!html.includes('lumina-profile-standard.css') && html.includes('</head>')) {
      html = html.replace(/<\/head\s*>/i, `<link rel="stylesheet" href="${PROFILE_STANDARD_CSS}">\n</head>`);
    }
    if (!html.includes('lumina-profile-actions.js')) {
      html = html.replace(/<\/body\s*>/i, `<script defer src="${PROFILE_ACTIONS_SCRIPT}"></script>\n</body>`);
    }
  }
  html = applyChannelNumbering(file, html);
  html = styleBrandToHtml(html).html;
  // Refresh the shared chat loader even when back-to-top is already installed.
  html = html.replace(/(src=["'])(\/(?:components|js)\/cc-support-footer\.js)(?:\?[^"']*)?(["'])/g, '$1$2?v=20261213_to1_perf1$3');
  // Skrypt logowania (ładuje stopkę i czat): jeden aktualny adres na wszystkich stronach.
  // Cloudflare trzyma stare adresy ?v= do 7 dni, więc 7 starych wersji = stary czat na części stron (@007 16.11.2026).
  html = html.replace(/(src=["'])((?:\/|(?:\.\.\/)+)?js\/cc-global-auth\.js)(?:\?[^"']*)?(["'])/g, '$1$2?v=20261116_a007_auth$3');
  html = html.replace(/(src=["'])(\/?lumina-bottom-nav\.js)(?:\?[^"']*)?(["'])/g, '$1$2?v=20261122_consent1$3');
  html = html.replace(/(src=["'])(\/?app\.js)(?:\?[^"']*)?(["'])/g, '$1$2?v=20261218_perf2$3');
  html = html.replace(/(src=["'])(\/components\/cc-global-chat-button\.js)(?:\?[^"']*)?(["'])/g, '$1$2?v=20261218_perf3$3');
  html = html.replace(/(src=["'])(\/js\/cc-back-to-top\.js)(?:\?[^"']*)?(["'])/g, '$1$2?v=20261119_btt7$3');
  html = html.replace(/(src=["'])(\/components\/cc-omni-search\.js)(?:\?[^"']*)?(["'])/g, '$1$2?v=20261218_perf1$3');
  html = html.replace(/(src=["'])(\/js\/cc-favorites\.js)(?:\?[^"']*)?(["'])/g, '$1$2?v=20261120_fav4$3');
  html = html.replace(/(src=["'])(\/js\/cc-newsletter\.js)(?:\?[^"']*)?(["'])/g, '$1$2?v=20261030_nl1$3');
  html = html.replace(/(src=["'])(\/js\/cc-mobile-edge\.js)(?:\?[^"']*)?(["'])/g, '$1$2?v=20261218_perf1$3');
  html = html.replace(/(src=["'])(\/components\/ekocc-info\.js)(?:\?[^"']*)?(["'])/g, '$1$2?v=20261119_info2$3');
  html = html.replace(/(src=["'])(\/js\/cc-edge-plus\.js)(?:\?[^"']*)?(["'])/g, '$1$2?v=20261110_edgep2$3');
  html = html.replace(/(src=["'])(\/components\/cc-infolinia-nadzieja-modal\.js)(?:\?[^"']*)?(["'])/g, '$1$2?v=20261125_in3$3');
  html = html.replace(/(src=["'])(\/components\/cc-fundacja-ribbon\.js)(?:\?[^"']*)?(["'])/g, '$1$2?v=20261213_to1$3');
  html = html.replace(/(src=["'])(\/js\/cc-typography-orphans\.js)(?:\?[^"']*)?(["'])/g, '$1$2?v=20261204_1$3');
  html = html.replace(/(href=["'])(\/css\/cc-mobile-edge\.css)(?:\?[^"']*)?(["'])/g, '$1$2?v=20261113_edge13$3');

  // Herbaciarnia Między Słowami: wyjątkowo bez przycisku + w lewym górnym rogu (polecenie L0 08.11.2026)
  const isHerbatka = name === 'herbatka/index.html' || name === 'herbatka.html' || name.startsWith('herbatka/');

  if (!isHerbatka && !html.includes('cc-mobile-edge.css') && html.includes('</head>')) {
    html = html.replace(/<\/head\s*>/i, `<link rel="stylesheet" href="${MOBILE_EDGE_CSS}">\n</head>`);
  }

  let additions = '';
  if (!html.includes('cc-omni-search.js')) {
    additions += `<script defer src="${OMNI_SEARCH_SCRIPT}"></script>\n`;
  }
  if (!html.includes('/js/cc-back-to-top.js')) {
    additions += `<script defer src="${BACK_TO_TOP_SCRIPT}"></script>\n`;
  }
  if (!html.includes('cc-favorites.js')) {
    additions += `<script defer src="${FAVORITES_SCRIPT}"></script>\n`;
  }
  if (!html.includes('cc-newsletter.js')) {
    additions += `<script defer src="${NEWSLETTER_SCRIPT}"></script>\n`;
  }
  if (!isHerbatka && !html.includes('cc-mobile-edge.js')) {
    additions += `<script defer src="${MOBILE_EDGE_SCRIPT}"></script>\n`;
  }
  if (!isHerbatka && !html.includes('cc-edge-plus.js')) {
    additions += `<script defer src="${EDGE_PLUS_SCRIPT}"></script>\n`;
  }
  if (!html.includes('cc-infolinia-nadzieja-modal.js')) {
    additions += `<script defer src="${INFOLINIA_NADZIEJA_SCRIPT}"></script>\n`;
  }
  if (!html.includes('cc-fundacja-ribbon.js')) {
    additions += `<script defer src="${FUNDACJA_RIBBON_SCRIPT}"></script>\n`;
  }
  if (!html.includes('cc-typography-orphans.js')) {
    additions += `<script defer src="${TYPOGRAPHY_ORPHANS_SCRIPT}"></script>\n`;
  }
  if (TOPTEN_CARD_PAGES.has(name) && !html.includes('cc-topten-card.js')) {
    additions += `<script defer src="${TOPTEN_CARD_SCRIPT}"></script>\n`;
  }

  if (additions) {
    return html.replace(/<\/body\s*>/i, `${additions}</body>`);
  }
  return html;
}
