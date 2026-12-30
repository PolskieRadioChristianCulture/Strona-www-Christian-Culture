/**
 * LUMINA — globalna warstwa ikon konturowych (etap 1 migracji, 30.12.2026).
 *
 * Standard Christian Culture (Czarek, 27.12.2026): ikony interfejsu wyłącznie
 * konturowe — inline SVG fill="none", stroke="currentColor", zaokrąglone końce,
 * bez emoji jako ikon i bez ikon wypełnionych. Logo nie jest ikoną: zostaje
 * oryginalne i ta warstwa go nie rusza.
 *
 * Jak działa (bez psucia funkcji, odwracalnie — usunięcie 2 linijek include
 * z plików HTML cofa etap w całości):
 *  1. fa-solid -> fa-regular tam, gdzie Font Awesome 6.5.1 Free ma prawdziwy
 *     glif regular (whitelist poniżej; poza nią zamiana dałaby pusty kwadrat).
 *  2. Pozostałe znane ikony fa-solid -> inline SVG outline. Nowy <svg> zachowuje
 *     WSZYSTKIE klasy, id, style i atrybuty data-* oryginału, więc istniejący
 *     kod szukający np. .fa-heart albo przełączający klasy chevron/play dalej
 *     znajduje ten sam element; zmiana klasy fa-* na takim SVG przerysowuje go.
 *  3. Emoji-ikony -> SVG tylko w nawigacji i nagłówkach (nav, header, role
 *     navigation/banner, dolny pasek, szuflada, h1-h3 poza treścią wpisów).
 *     Treści użytkowników, posty i cytaty biblijne nie są ruszane.
 *  4. MutationObserver obejmuje ikony wstrzykiwane dynamicznie przez moduły
 *     js/lumina-*.js, więc etap działa w całym LUMINA bez edycji 70+ plików JS.
 *
 * Wyjątki świadome: fa-brands (znaki marek, jak logo) oraz fa-spinner /
 * fa-circle-notch z fa-spin (stan ładowania). Kolor zawsze currentColor —
 * warstwa nie dokłada koloru, modal profilu zostaje przy maks. 3 kolorach.
 */
(function () {
  'use strict';

  /* Font Awesome 6.5.1 Free — ikony z prawdziwym wariantem regular. */
  var FA_REGULAR = {};
  ('address-book address-card bell bookmark building calendar calendar-check ' +
   'calendar-days calendar-minus calendar-plus calendar-xmark chart-bar circle ' +
   'circle-check circle-dot circle-down circle-left circle-pause circle-play ' +
   'circle-question circle-right circle-stop circle-up circle-user circle-xmark ' +
   'clipboard clock clone closed-captioning comment comment-dots comments compass ' +
   'copy copyright credit-card envelope envelope-open eye eye-slash face-frown ' +
   'face-laugh face-meh face-smile file file-audio file-code file-excel file-image ' +
   'file-lines file-pdf file-powerpoint file-video file-word flag floppy-disk ' +
   'folder folder-closed folder-open gem hand hand-back-fist hand-lizard hand-peace ' +
   'hand-point-down hand-point-left hand-point-right hand-point-up hand-pointer ' +
   'hand-scissors hand-spock handshake hard-drive heart hospital hourglass ' +
   'id-badge id-card image images keyboard lemon life-ring lightbulb map message ' +
   'money-bill-1 moon newspaper note-sticky object-group object-ungroup paper-plane ' +
   'paste pen-to-square rectangle-list rectangle-xmark registered share-from-square ' +
   'snowflake square square-caret-down square-caret-left square-caret-right ' +
   'square-caret-up square-check square-full square-minus square-plus star ' +
   'star-half sun thumbs-down thumbs-up trash-can user window-maximize ' +
   'window-minimize window-restore').split(' ').forEach(function (n) { FA_REGULAR[n] = 1; });

  /* Własne, proste ścieżki konturowe 24x24 (stroke=currentColor, fill=none). */
  var P = {
    'heart': '<path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.6 3.5 7 5.4 5 7.9 5c1.6 0 3.2.9 4.1 2.3C12.9 5.9 14.5 5 16.1 5c2.5 0 4.4 2 4.4 4.6 0 3.7-3.5 6.9-8.5 10.9z"/>',
    'share-nodes': '<circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="5.5" r="2.6"/><circle cx="18" cy="18.5" r="2.6"/><path d="M8.3 10.7l7.4-3.9M8.3 13.3l7.4 3.9"/>',
    'xmark': '<path d="M6 6l12 12M18 6L6 18"/>',
    'hands-praying': '<path d="M12 3v12.5M12 15.5c-2.6 0-4.6-2-4.6-4.6V7.2L12 3l4.6 4.2v3.7c0 2.6-2 4.6-4.6 4.6z"/><path d="M7.6 21l.9-3.2h7L16.4 21"/>',
    'arrow-up-right-from-square': '<path d="M14 4h6v6M20 4L11 13"/><path d="M19 13.5V19a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5.5"/>',
    'play': '<path d="M8 5.5v13l11-6.5z"/>',
    'pause': '<path d="M8.5 5v14M15.5 5v14"/>',
    'shield': '<path d="M12 3l7 2.5V11c0 4.8-3 8.4-7 10-4-1.6-7-5.2-7-10V5.5z"/>',
    'shield-halved': '<path d="M12 3l7 2.5V11c0 4.8-3 8.4-7 10-4-1.6-7-5.2-7-10V5.5z"/><path d="M12 3v18"/>',
    'check': '<path d="M4.5 12.5l5 5L19.5 6.5"/>',
    'check-double': '<path d="M2.5 13l4.5 4.5L16 8M11 17.5l1.5 1.5L21.5 10"/>',
    'book': '<path d="M12 6c-1.8-1.4-4-2-7-2v14c3 0 5.2.6 7 2 1.8-1.4 4-2 7-2V4c-3 0-5.2.6-7 2z"/><path d="M12 6v14"/>',
    'book-open': '<path d="M12 6c-1.8-1.4-4-2-7-2v14c3 0 5.2.6 7 2 1.8-1.4 4-2 7-2V4c-3 0-5.2.6-7 2z"/><path d="M12 6v14"/>',
    'book-bible': '<path d="M12 6c-1.8-1.4-4-2-7-2v14c3 0 5.2.6 7 2 1.8-1.4 4-2 7-2V4c-3 0-5.2.6-7 2z"/><path d="M12 6v14M12 8.5v4.5M10 10.2h4"/>',
    'tv': '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M9 21.5h6"/>',
    'volume-xmark': '<path d="M4 9.5v5h3.5L12.5 19V5L7.5 9.5H4z"/><path d="M16 9.5l5 5m0-5l-5 5"/>',
    'volume-high': '<path d="M4 9.5v5h3.5L12.5 19V5L7.5 9.5H4z"/><path d="M15.8 9.6a3.6 3.6 0 0 1 0 4.8M18.3 7.2a7.2 7.2 0 0 1 0 9.6"/>',
    'volume-low': '<path d="M4 9.5v5h3.5L12.5 19V5L7.5 9.5H4z"/><path d="M15.8 9.6a3.6 3.6 0 0 1 0 4.8"/>',
    'chevron-down': '<path d="M5 9.5l7 7 7-7"/>',
    'chevron-up': '<path d="M5 14.5l7-7 7 7"/>',
    'chevron-right': '<path d="M9.5 5l7 7-7 7"/>',
    'chevron-left': '<path d="M14.5 5l-7 7 7 7"/>',
    'location-dot': '<path d="M12 21s-6.5-5.4-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.6 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.3"/>',
    'wand-magic-sparkles': '<path d="M5 19L14.5 9.5"/><path d="M17.5 3l.8 2.4 2.4.8-2.4.8-.8 2.4-.8-2.4-2.4-.8 2.4-.8z"/><path d="M20.5 13.5l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5z"/>',
    'sparkles': '<path d="M11 4l1.2 3.8L16 9l-3.8 1.2L11 14l-1.2-3.8L6 9l3.8-1.2z"/><path d="M18.5 13.5l.7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7zM5 15.5l.6 1.7 1.7.6-1.7.6L5 20.1l-.6-1.7-1.7-.6 1.7-.6z"/>',
    'link': '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 1 0-6.4-6.4l-1.5 1.5"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 1 0 6.4 6.4l1.5-1.5"/>',
    'plus': '<path d="M12 5v14M5 12h14"/>',
    'minus': '<path d="M5 12h14"/>',
    'lock': '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><circle cx="12" cy="15.2" r="1.4"/>',
    'lock-open': '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 7.8-1.2"/><circle cx="12" cy="15.2" r="1.4"/>',
    'radio': '<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M6.5 9L17 3.5"/><circle cx="8" cy="14.5" r="2.4"/><path d="M14.5 12.5h4M14.5 16.5h4"/>',
    'users': '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5"/><path d="M15.5 5.6a3.2 3.2 0 0 1 0 5.8M17.8 15.3c1.6.7 2.5 2.1 2.8 4.2"/>',
    'user-group': '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5"/><path d="M15.5 5.6a3.2 3.2 0 0 1 0 5.8M17.8 15.3c1.6.7 2.5 2.1 2.8 4.2"/>',
    'user-plus': '<circle cx="10" cy="8.5" r="3.2"/><path d="M4.5 19.5c.6-3 2.8-4.5 5.5-4.5 1.5 0 2.9.5 3.9 1.5M18.5 14v6M15.5 17h6"/>',
    'user-check': '<circle cx="10" cy="8.5" r="3.2"/><path d="M4.5 19.5c.6-3 2.8-4.5 5.5-4.5 1.5 0 2.9.5 3.9 1.5M15.5 17.5l2 2 3.5-4"/>',
    'camera': '<rect x="3" y="7.5" width="18" height="12.5" rx="2"/><circle cx="12" cy="13.7" r="3.4"/><path d="M8.5 7.5L10 4.5h4l1.5 3"/>',
    'mug-hot': '<path d="M5 9h11v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 10.5h1.8a3 3 0 0 1 0 6H16M8.5 3.5c0 1.2-1 1.6-1 2.8M12.5 3.5c0 1.2-1 1.6-1 2.8"/>',
    'globe': '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5S9.6 5.8 12 3.5z"/>',
    'earth-europe': '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5S9.6 5.8 12 3.5z"/>',
    'earth-americas': '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5S9.6 5.8 12 3.5z"/>',
    'phone': '<path d="M6.6 3.5h3l1.5 4.5-2 1.8a13 13 0 0 0 5.1 5.1l1.8-2 4.5 1.5v3c0 1-.8 1.8-1.8 1.7C10.4 18.4 5.6 13.6 4.9 5.3 4.8 4.3 5.6 3.5 6.6 3.5z"/>',
    'hand-holding-heart': '<path d="M12 11.2c-1-1.6-3.6-1.7-4.5-.2-.8 1.3.1 2.9 4.5 5.3 4.4-2.4 5.3-4 4.5-5.3-.9-1.5-3.5-1.4-4.5.2z"/><path d="M3 18.5c3.5.2 6-.6 8-2M21 18.5c-3.5.2-6-.6-8-2M4 21h16"/>',
    'pencil': '<path d="M16.8 4.2a2.1 2.1 0 0 1 3 3L8.5 18.5 4 20l1.5-4.5z"/><path d="M14.8 6.2l3 3"/>',
    'gear': '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
    'cross': '<path d="M12 3v18M7 8.5h10"/>',
    'video': '<rect x="3" y="6.5" width="12.5" height="11" rx="2"/><path d="M15.5 10.5L21 7v10l-5.5-3.5"/>',
    'mobile-screen-button': '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M10.8 17.8h2.4"/>',
    'right-from-bracket': '<path d="M14 4H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7"/><path d="M10.5 12H21M17.5 8l3.5 4-3.5 4"/>',
    'arrow-right-to-bracket': '<path d="M14 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M3 12h10.5M10 8l3.5 4L10 16"/>',
    'crown': '<path d="M4 18.5h16M4.5 17L3 8l5.5 3.5L12 5l3.5 6.5L21 8l-1.5 9z"/>',
    'dove': '<path d="M20 5c-1.8 1-3.4 1.2-5 .8C13.4 4.4 11.8 3.6 10.4 3.2c.5 1.5.4 2.8-.2 4.1C8.9 6.6 7.4 6.4 5.8 7c.9.8 1.4 1.8 1.6 3C5.9 10.4 4.5 11.3 3.5 13c2.2.3 4.2 1.1 6 2.4.8 2.3 2.6 4 5.2 4.8-.4-1.4-.3-2.8.3-4.1 2.3-1 3.9-3 4.5-5.7.3-1.7.4-3.5.5-5.4z"/><circle class="cc-icon-dot" cx="15.8" cy="7.6" r="0.9"/>',
    'arrows-rotate': '<path d="M20 12a8 8 0 1 1-2.3-5.7M20.2 3.5v4h-4"/>',
    'repeat': '<path d="M17 3.5l3.5 3.5L17 10.5M20.5 7H8a4 4 0 0 0-4 4M7 20.5L3.5 17 7 13.5M3.5 17H16a4 4 0 0 0 4-4"/>',
    'arrow-left': '<path d="M20 12H4.5M10 6l-6 6 6 6"/>',
    'arrow-right': '<path d="M4 12h15.5M14 6l6 6-6 6"/>',
    'arrow-up': '<path d="M12 20V4.5M6 10l6-6 6 6"/>',
    'arrow-down': '<path d="M12 4v15.5M6 14l6 6 6-6"/>',
    'heart-circle-plus': '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>',
    'church': '<path d="M12 3v3M10.5 4.5h3M12 6L6 10v10h12V10z"/><path d="M10 20v-4.5a2 2 0 0 1 4 0V20M3 20h18"/>',
    'sliders': '<path d="M5 7h9M18 7h1M5 12h3M12 12h7M5 17h11M20 17h-1"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="17" r="2"/>',
    'music': '<path d="M9 18.5V6l10-2v12.5"/><circle cx="6.5" cy="18.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>',
    'magnifying-glass': '<circle cx="11" cy="11" r="6.5"/><path d="M15.8 15.8L21 21"/>',
    'fire': '<path d="M12 3.5c.8 3-1 4.6-2.4 6.2C8.3 11.2 7 12.6 7 15a5 5 0 0 0 10 0c0-1.8-.8-3.2-1.8-4.6-.3 1-.9 1.8-1.8 2.3.4-3.2-.2-6.4-1.4-9.2z"/>',
    'expand': '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    'reply': '<path d="M9 6L4 11l5 5"/><path d="M4 11h9a7 7 0 0 1 7 7v1.5"/>',
    'satellite-dish': '<path d="M5 5a9 9 0 0 0 9 9l-2.5 2.5A12.5 12.5 0 0 1 2.5 7.5z"/><path d="M14 10l6.5-6.5M17 12.5a5 5 0 0 1 3.5 3.5M12 20h.01M9 21h6l-2-4"/>',
    'film': '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M8 5v14M16 5v14M3.5 9.5H8M3.5 14.5H8M16 9.5h4.5M16 14.5h4.5"/>',
    'quote-left': '<path d="M5 17c-1-4 .5-8.5 4-11M13 17c-1-4 .5-8.5 4-11M4.5 13.5h4V18h-4zM12.5 13.5h4V18h-4z"/>',
    'circle-info': '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle class="cc-icon-dot" cx="12" cy="7.8" r="1"/>',
    'bolt': '<path d="M13 3L5.5 13.5H11L9.8 21l7.7-10.5H12z"/>',
    'ring': '<circle cx="12" cy="15" r="5.5"/><path d="M9 6.5L12 3l3 3.5-3 3z"/>',
    'bullhorn': '<path d="M4 10.5v3l11 4.5v-12z"/><path d="M15 6v12M6.5 13.8L8 19h3l-1.2-4.4M18.5 9.5a4 4 0 0 1 0 5"/>',
    'clapperboard': '<path d="M4 10.5h16V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M4.5 10.5L6 4.8a1.5 1.5 0 0 1 1.8-1.1l12 3.2a1.5 1.5 0 0 1 1 1.9l-.4 1.7M9 4.6l2.4 3.4M14.5 6l2.4 3.4"/>',
    'triangle-exclamation': '<path d="M12 4L21.5 20h-19z"/><path d="M12 10v4.5"/><circle class="cc-icon-dot" cx="12" cy="17.2" r="1"/>',
    'arrows-up-down': '<path d="M8 4v16M8 4L5 7M8 4l3 3M16 20V4M16 20l-3-3M16 20l3-3"/>',
    'fingerprint': '<path d="M6 18.5c-1-2-1.5-4.2-1.5-6.5a7.5 7.5 0 0 1 15 0c0 2.5-.3 5-1 7.5M9 20c-.8-2.4-1.2-5-1.2-8a4.2 4.2 0 0 1 8.4 0c0 3-.3 5.8-1 8.5M12 12v4.5"/>',
    'thumbtack': '<path d="M9 4h6l-1 6 3.5 3.5H6.5L10 10z"/><path d="M12 13.5V21"/>',
    'scroll': '<path d="M7 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7"/><path d="M7 4a2 2 0 1 0 0 4h11M7 20a2 2 0 1 1 0-4h11M10.5 9.5h6M10.5 13h6"/>',
    'leaf': '<path d="M5 19C5 11 10 5.5 20 4.5c-.5 10-6 15-13.5 15"/><path d="M5 19c2-5 5.5-9 10-11.5"/>',
    'house': '<path d="M4 11L12 4l8 7"/><path d="M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
    'home': '<path d="M4 11L12 4l8 7"/><path d="M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
    'key': '<circle cx="8" cy="15.5" r="4.5"/><path d="M11.2 12.3L20 3.5M16.5 7l3 3M13.8 9.7l2.2 2.2"/>',
    'heart-pulse': '<path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.6 3.5 7 5.4 5 7.9 5c1.6 0 3.2.9 4.1 2.3C12.9 5.9 14.5 5 16.1 5c2.5 0 4.4 2 4.4 4.6 0 3.7-3.5 6.9-8.5 10.9z"/><path d="M6 12h3l1.5-2.5 2 4L14 12h4"/>',
    'gem': '<path d="M7 4h10l3.5 5L12 20 3.5 9z"/><path d="M3.5 9h17M12 20L8.5 9 12 4l3.5 5z"/>',
    'screwdriver-wrench': '<path d="M14.5 6.5a4 4 0 0 1 5-3.8l-2.6 2.6 1 2.4 2.6-.6a4 4 0 0 1-5.2 4.4L7 19.8a2 2 0 0 1-2.8-2.8l8.3-8.3a4 4 0 0 1 2-2.2z"/>',
    'bars': '<path d="M4.5 7h15M4.5 12h15M4.5 17h15"/>',
    'ellipsis': '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    'ellipsis-vertical': '<circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/>',
    'filter': '<path d="M4 5h16l-6.2 7.2V19l-3.6-1.8v-5z"/>',
    'download': '<path d="M12 4v11M7 11l5 5 5-5M4.5 20h15"/>',
    'upload': '<path d="M12 15V4M7 8l5-5 5 5M4.5 20h15"/>',
    'cloud-arrow-up': '<path d="M7 18.5a4.5 4.5 0 0 1-.6-8.9A6 6 0 0 1 18 8.2 4.8 4.8 0 0 1 17.5 18.5z"/><path d="M12 21v-7M9 16.5L12 13.5l3 3"/>',
    'gift': '<rect x="4" y="10" width="16" height="4"/><path d="M6 14v6.5h12V14M12 10v10.5M12 10c-4 0-5.5-1.4-5.5-3C6.5 5.4 8 4 9.5 4 11.4 4 12 6.5 12 10c0-3.5.6-6 2.5-6C16 4 17.5 5.4 17.5 7c0 1.6-1.5 3-5.5 3z"/>',
    'ticket': '<path d="M4 8.5h16v3a2.5 2.5 0 0 0 0 5v-1H4v-3a2.5 2.5 0 0 0 0-5z"/><path d="M13.5 8.5v2M13.5 13v2.5"/>',
    'handshake': '<path d="M8.5 12.5L4 8l2.5-2.5L11 8h2l4.5-2.5L20 8l-4.5 4.5"/><path d="M8.5 12.5l3 3a2 2 0 0 0 2.8 0l1.2-1.2M6 15l2.5 2.5M18 15l-2.5 2.5"/>',
    'flower': '<circle cx="12" cy="12" r="2.2"/><path d="M12 9.8c-1.8-1.8-1.8-4.8 0-6.3 1.8 1.5 1.8 4.5 0 6.3zM14.2 12c1.8-1.8 4.8-1.8 6.3 0-1.5 1.8-4.5 1.8-6.3 0zM12 14.2c1.8 1.8 1.8 4.8 0 6.3-1.8-1.5-1.8-4.5 0-6.3zM9.8 12c-1.8 1.8-4.8 1.8-6.3 0 1.5-1.8 4.5-1.8 6.3 0z"/>',
    'share': '<path d="M12 15V4M8 7.5L12 3.5l4 4"/><path d="M5 13v6.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V13"/>',
    'brain': '<path d="M9.5 4.5A3.5 3.5 0 0 0 6 8c-1.7.6-2.5 2.3-2 4-.9 1.8-.2 4 1.5 4.8.3 1.7 1.8 2.9 3.5 2.7.6 0 1-.4 1-1v-13c0-.6-.4-1-1-1z"/><path d="M14.5 4.5A3.5 3.5 0 0 1 18 8c1.7.6 2.5 2.3 2 4 .9 1.8.2 4-1.5 4.8-.3 1.7-1.8 2.9-3.5 2.7-.6 0-1-.4-1-1v-13c0-.6.4-1 1-1z"/>',
    'sun': '<circle cx="12" cy="12" r="3.6"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>',
    'star': '<path d="M12 4l2.3 4.9 5.4.7-4 3.7 1 5.3-4.7-2.6-4.7 2.6 1-5.3-4-3.7 5.4-.7z"/>',
    'bell': '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2.5h-15z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>',
    'user': '<circle cx="12" cy="8.2" r="3.6"/><path d="M5 20c.8-3.4 3.6-5 7-5s6.2 1.6 7 5"/>',
    'comments': '<path d="M8.5 18.5H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5h11A1.5 1.5 0 0 1 17.5 7v6A1.5 1.5 0 0 1 16 14.5h-4z"/><path d="M17.5 10h1.8A1.7 1.7 0 0 1 21 11.7v5.1a1.7 1.7 0 0 1-1.7 1.7h-2.1l-2.7 2v-3"/>',
    'comment': '<path d="M20 5.5H4V17h4v3.5L13 17h7z"/>',
    'envelope': '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
    'image': '<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M4.5 17.5L10 12l3.5 3.5L17 12l3 3"/>',
    'trash-can': '<path d="M4.5 6.5h15M9.5 6V4.5h5V6M6.5 6.5l1 13h9l1-13M10 10.5v5.5M14 10.5v5.5"/>',
    'paper-plane': '<path d="M21 3.5L10.5 14M21 3.5L14.5 20.5l-4-6.5L4 10z"/>',
    'compass': '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    'moon': '<path d="M20 15.5A8.5 8.5 0 1 1 8.5 4a7 7 0 0 0 11.5 11.5z"/>',
    'calendar': '<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M4 10.5h16M8.5 3.5V7M15.5 3.5V7"/>',
    'clock': '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    'bookmark': '<path d="M7 4h10v16l-5-3.8L7 20z"/>',
    'eye': '<path d="M3 12s3.2-5.5 9-5.5S21 12 21 12s-3.2 5.5-9 5.5S3 12 3 12z"/><circle cx="12" cy="12" r="3"/>',
    'flag': '<path d="M5.5 21V4"/><path d="M5.5 5c4-2 7 2 12 0v8c-5 2-8-2-12 0"/>',
    'folder': '<path d="M3.5 7A1.5 1.5 0 0 1 5 5.5h4l2 2.5h8A1.5 1.5 0 0 1 20.5 9.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z"/>',
    'file': '<path d="M7 3.5h7L19 8.5v12H7z"/><path d="M14 3.5v5h5"/>',
    'circle-check': '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.5l2.5 2.5 4.5-5.5"/>',
    'comment-dots': '<path d="M20 5.5H4V17h4v3.5L13 17h7z"/><circle class="cc-icon-dot" cx="8.2" cy="11.2" r="1"/><circle class="cc-icon-dot" cx="12" cy="11.2" r="1"/><circle class="cc-icon-dot" cx="15.8" cy="11.2" r="1"/>',
    'thumbs-up': '<path d="M7 11v9H4.5v-9zM7 11l4-7c1.8 0 2.8 1.2 2.6 3l-.6 3h5.2a1.8 1.8 0 0 1 1.7 2.2l-1.2 6A2 2 0 0 1 16.7 20H7"/>',
    'thumbs-down': '<path d="M7 13V4H4.5v9zM7 13l4 7c1.8 0 2.8-1.2 2.6-3l-.6-3h5.2a1.8 1.8 0 0 0 1.7-2.2l-1.2-6A2 2 0 0 0 16.7 4H7"/>'
  };

  /* Aliasy nazw FA (stare/równoważne) i rzadkie ikony — ta sama ścieżka konturowa. */
  P['check-circle'] = P['circle-check'];
  P['plus-circle'] = P['heart-circle-plus'];
  P['arrow-right-from-bracket'] = P['right-from-bracket'];
  P['right-to-bracket'] = P['arrow-right-to-bracket'];
  P['unlock'] = P['lock-open'];
  P['unlock-keyhole'] = P['lock-open'];
  P['house-chimney'] = P['house'];
  P['compress'] = '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>';
  P['hourglass-half'] = '<path d="M7 3.5h10M7 20.5h10M8 3.5c0 5 8 5 8 8.5s-8 3.5-8 8.5M16 3.5c0 5-8 5-8 8.5s8 3.5 8 8.5"/>';
  P['rss'] = '<path d="M5 11a8 8 0 0 1 8 8M5 5a14 14 0 0 1 14 14"/><circle class="cc-icon-dot" cx="6" cy="18" r="1.6"/>';
  P['square-rss'] = P['rss'];
  P['podcast'] = '<circle cx="12" cy="11" r="2"/><path d="M8.5 14.5a5 5 0 0 1 0-7M15.5 7.5a5 5 0 0 1 0 7M6 17a8.5 8.5 0 0 1 0-12M18 5a8.5 8.5 0 0 1 0 12M12 13v8"/>';
  P['cake-candles'] = '<path d="M4 21h16M5 21v-6.5h14V21M5 14.5c2 1.6 4-1.4 7 0s5-1.6 7 0M12 11V8.5M12 5.2a1.6 1.6 0 1 0 .01 0zM8 11V9M16 11V9"/>';
  P['feather-pointed'] = '<path d="M20 4C12 4.5 6.5 10 5.5 18.5L4 20M20 4c.5 8-5 13.5-13.5 14.5M6 18c3-5 7-9 11-11"/>';
  P['palette'] = '<path d="M12 4a8 8 0 1 0 0 16c1.4 0 2-1 1.6-2.2-.3-1 .4-1.8 1.5-1.8H17a4.5 4.5 0 0 0 4.5-4.5C21.5 7.6 17.2 4 12 4z"/><circle class="cc-icon-dot" cx="8" cy="10" r="1.1"/><circle class="cc-icon-dot" cx="12.5" cy="7.8" r="1.1"/><circle class="cc-icon-dot" cx="16.8" cy="10.5" r="1.1"/>';
  P['bag-shopping'] = '<path d="M5.5 8h13l-1 12.5h-11z"/><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5"/>';
  P['rocket'] = '<path d="M12 15c3.5-1.8 5.5-6 5.5-11.5C12 4 8.2 6.6 6.5 10L4 10.5 6 13l-1 4 3.5-2.5z"/><circle cx="13.5" cy="8.5" r="1.8"/><path d="M7 17c-1 1.2-1.6 2.6-1.8 4.2C6.8 21 8.2 20.4 9.4 19.4"/>';
  P['seedling'] = '<path d="M12 21v-8"/><path d="M12 13C12 9.5 9.5 7 5.5 7c0 4 2.5 6.5 6.5 6zM12 11c0-3.5 2.5-6 6.5-6 0 4-2.5 6.5-6.5 6z"/>';
  P['power-off'] = '<path d="M12 3.5V12"/><path d="M6.3 6.5a8 8 0 1 0 11.4 0"/>';
  P['headphones'] = '<path d="M4.5 15v-2.5a7.5 7.5 0 0 1 15 0V15"/><rect x="3.5" y="14" width="4" height="6.5" rx="1.6"/><rect x="16.5" y="14" width="4" height="6.5" rx="1.6"/>';
  P['briefcase'] = '<rect x="3.5" y="8" width="17" height="12" rx="2"/><path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3.5 13h17"/>';
  P['tags'] = '<path d="M4 4h7l9 9-7 7-9-9z"/><circle class="cc-icon-dot" cx="8" cy="8" r="1.4"/>';
  P['tag'] = P['tags'];
  P['table-cells'] = '<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16"/>';
  P['tower-broadcast'] = '<path d="M12 21v-9M8.5 21h7M12 12l-3 9M12 12l3 9"/><circle cx="12" cy="9" r="1.6"/><path d="M8.8 5.8a4.5 4.5 0 0 0 0 6.4M15.2 5.8a4.5 4.5 0 0 1 0 6.4M6.2 3.2a8.2 8.2 0 0 0 0 11.6M17.8 3.2a8.2 8.2 0 0 1 0 11.6"/>';
  P['rectangle-ad'] = '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M7 15.5l2-5 2 5M7.8 13.8h2.4M15.5 10.5h1.8a2.5 2.5 0 0 1 0 5h-1.8z"/>';
  P['crosshairs'] = '<circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/><circle class="cc-icon-dot" cx="12" cy="12" r="1.2"/>';
  P['bullseye'] = '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle class="cc-icon-dot" cx="12" cy="12" r="1.4"/>';
  P['user-slash'] = '<circle cx="11" cy="8.2" r="3.6"/><path d="M4.5 20c.8-3.4 3.4-5 6.5-5 1.2 0 2.3.3 3.3.8M4 4l16 16"/>';
  P['users-rays'] = P['users'];
  P['users-gear'] = P['users'];
  P['user-gear'] = P['gear'];
  P['hand-holding-dollar'] = '<path d="M3 18.5c3.5.2 6-.6 8-2M21 18.5c-3.5.2-6-.6-8-2M4 21h16"/><path d="M12 4v9M14.8 6.2c-.7-.9-4.9-.9-5.6.6-.6 1.4 1 2 2.8 2.4 1.9.4 3.4 1 2.8 2.5-.7 1.6-4.9 1.5-5.6.5"/>';
  P['panorama'] = P['image'];
  P['cloud-arrow-down'] = '<path d="M7 15.5a4.5 4.5 0 0 1-.6-8.9A6 6 0 0 1 18 5.2 4.8 4.8 0 0 1 17.5 15.5z"/><path d="M12 13v7M9 17l3 3 3-3"/>';
  P['arrow-down-wide-short'] = '<path d="M5 5h14M5 10h10M5 15h6M17.5 13v7M14.8 17.3l2.7 2.7 2.7-2.7"/>';
  P['arrow-up-from-bracket'] = '<path d="M12 15V4M8 7.5L12 3.5l4 4"/><path d="M5 13v6.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V13"/>';
  P['microchip'] = '<rect x="7" y="7" width="10" height="10" rx="1.5"/><rect x="10.2" y="10.2" width="3.6" height="3.6"/><path d="M10 7V4M14 7V4M10 20v-3M14 20v-3M7 10H4M7 14H4M20 10h-3M20 14h-3"/>';
  P['network-wired'] = '<rect x="9.5" y="3.5" width="5" height="4.5" rx="1"/><rect x="3.5" y="16" width="5" height="4.5" rx="1"/><rect x="15.5" y="16" width="5" height="4.5" rx="1"/><path d="M12 8v4M6 16v-2.5h12V16"/>';
  P['venus-mars'] = '<circle cx="10" cy="10" r="5"/><path d="M13.8 6.2L20 4M15.5 4H20v4.5M10 15v5.5M7.2 17.8h5.6"/>';

  /* Emoji-ikona -> nazwa ścieżki. Tylko nawigacja/nagłówki.
     🔴 zostaje: to status LIVE (dane), nie ikona. */
  var EMOJI = {
    '✨': 'sparkles', '🕊️': 'dove', '🕊': 'dove', '🌸': 'flower', '❤️': 'heart',
    '❤': 'heart', '📖': 'book-open', '🛡️': 'shield', '🛡': 'shield',
    '🙏': 'hands-praying', '🎬': 'clapperboard', '🌟': 'star', '⭐': 'star',
    '📍': 'location-dot', '☀️': 'sun', '☀': 'sun', '🌙': 'moon', '☕': 'mug-hot',
    '👑': 'crown', '➔': 'arrow-right', '➡️': 'arrow-right', '🌿': 'leaf',
    '🎥': 'video', '🌍': 'globe', '🌎': 'globe', '🌐': 'globe', '🎙️': 'music',
    '🎙': 'music', '📺': 'tv', '🤝': 'handshake', '✝️': 'cross', '✝': 'cross',
    '✓': 'check', '✅': 'circle-check', '📻': 'radio', '🔥': 'fire', '💍': 'ring',
    '🔗': 'link', '🎵': 'music', '🎶': 'music', '📡': 'satellite-dish',
    '🔒': 'lock', '💬': 'comment', '🔔': 'bell', '⚡': 'bolt', '⚔️': 'shield',
    '⚠': 'triangle-exclamation', '⚠️': 'triangle-exclamation', '🔊': 'volume-high',
    '🏠': 'house', '🔍': 'magnifying-glass', '👤': 'user', '👥': 'users',
    '⚙️': 'gear', '⚙': 'gear', '➕': 'plus', '❌': 'xmark', '✖️': 'xmark',
    '⬅️': 'arrow-left', '▶️': 'play', '▶': 'play', '⏸️': 'pause', '📷': 'camera',
    '📸': 'camera', '🎁': 'gift', '🎟️': 'ticket', '🗓️': 'calendar', '📅': 'calendar',
    '🕐': 'clock', '🔖': 'bookmark', '👁️': 'eye', '🚩': 'flag', '📁': 'folder',
    '📄': 'file', '👍': 'thumbs-up', '🖼️': 'image', '🗑️': 'trash-can',
    '✉️': 'envelope', '🧭': 'compass', '📱': 'mobile-screen-button',
    '☎️': 'phone', '📞': 'phone', '✏️': 'pencil', '🔑': 'key', '💡': 'sparkles', '🏛️': 'church', '🏛': 'church'
  };

  var NAV_SCOPE = 'nav, header, [role="navigation"], [role="banner"], ' +
    '#luminaBottomNav, .lumina-nav, .lumina-bottom-nav, .drawer-nav-item, ' +
    '.lumina-mobile-auth-bar, h1, h2, h3';
  var SKIP_INSIDE = 'script, style, textarea, input, select, [contenteditable="true"], ' +
    'article, .post-card, .post-content, [data-user-content], .verse-text, blockquote';

  function iconName(el) {
    var cls = (el.getAttribute && el.getAttribute('class')) || '';
    var m = cls.match(/\bfa-([a-z0-9-]+)\b/g) || [];
    for (var i = 0; i < m.length; i++) {
      var n = m[i].slice(3);
      if (n !== 'solid' && n !== 'regular' && n !== 'brands' && n !== 'spin' &&
          n !== 'pulse' && !/^(xs|sm|lg|xl|2xl|\dx|fw|beat|bounce|fade|flip|shake|spin-pulse)$/.test(n)) return n;
    }
    return null;
  }

  function svgFor(name, sourceEl) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('data-cc-outline', name);
    if (sourceEl) {
      /* Zachowaj klasy/id/style/data-* oryginału: istniejący kod i CSS,
         które celują w .fa-* albo klasy własne, działają dalej. */
      var cls = sourceEl.getAttribute('class') || '';
      svg.setAttribute('class', (cls + ' cc-icon-outline').trim());
      ['id', 'style', 'title'].forEach(function (a) {
        if (sourceEl.getAttribute(a)) svg.setAttribute(a, sourceEl.getAttribute(a));
      });
      Array.prototype.forEach.call(sourceEl.attributes || [], function (at) {
        if (at.name.indexOf('data-') === 0) svg.setAttribute(at.name, at.value);
      });
      if (sourceEl.getAttribute('aria-label')) {
        svg.setAttribute('aria-label', sourceEl.getAttribute('aria-label'));
        svg.removeAttribute('aria-hidden');
        svg.setAttribute('role', 'img');
      }
    } else {
      svg.setAttribute('class', 'cc-icon-outline');
    }
    svg.innerHTML = P[name] || '';
    return svg;
  }

  function convertIcon(el) {
    if (!el || el.nodeType !== 1 || el.hasAttribute('data-cc-outline-done')) return 0;
    var cls = el.getAttribute('class') || '';
    if (/\bfa-brands\b/.test(cls)) return 0;               /* znaki marek = jak logo */
    if (/\bfa-(spinner|circle-notch)\b/.test(cls)) return 0; /* stan ładowania */
    if (!/\bfa-solid\b/.test(cls)) return 0;
    var name = iconName(el);
    if (!name) return 0;
    el.setAttribute('data-cc-outline-done', '1');
    if (FA_REGULAR[name]) {
      el.classList.remove('fa-solid');
      el.classList.add('fa-regular');
      el.setAttribute('data-cc-outline', 'fa-regular:' + name);
      return 1;
    }
    if (P[name] && el.parentNode) {
      el.parentNode.replaceChild(svgFor(name, el), el);
      return 1;
    }
    return 0; /* brak regular i brak ścieżki SVG: zostaje, liczone w raporcie etapu 2 */
  }

  function convertEmojiIn(root) {
    var count = 0;
    if (!root || root.nodeType !== 1) return 0;
    var scopes = [];
    if (root.matches && root.matches(NAV_SCOPE)) scopes.push(root);
    if (root.querySelectorAll) {
      Array.prototype.forEach.call(root.querySelectorAll(NAV_SCOPE), function (s) { scopes.push(s); });
    }
    scopes.forEach(function (scope) {
      if (scope.closest && scope.closest(SKIP_INSIDE)) return;
      var walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
        acceptNode: function (node) {
          var p = node.parentElement;
          if (!p || (p.closest && p.closest(SKIP_INSIDE))) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      var nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function (node) {
        var text = node.nodeValue, changed = false, frag = null, last = 0;
        /* Najdłuższe klucze najpierw (warianty z VS16). */
        var re = new RegExp(Object.keys(EMOJI).sort(function (a, b) { return b.length - a.length; })
          .map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), 'g');
        var m;
        while ((m = re.exec(text)) !== null) {
          if (!frag) frag = document.createDocumentFragment();
          if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
          frag.appendChild(svgFor(EMOJI[m[0]], null));
          last = m.index + m[0].length;
          changed = true; count++;
        }
        if (changed && node.parentNode) {
          if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
          node.parentNode.replaceChild(frag, node);
        }
      });
    });
    return count;
  }

  function scan(root) {
    var n = 0;
    if (!root || root.nodeType !== 1) return 0;
    if (root.matches && root.matches('i.fa-solid, span.fa-solid')) n += convertIcon(root);
    if (root.querySelectorAll) {
      Array.prototype.forEach.call(
        root.querySelectorAll('i.fa-solid, span.fa-solid'),
        function (el) { n += convertIcon(el); });
    }
    n += convertEmojiIn(root);
    return n;
  }

  function start() {
    scan(document.body || document.documentElement);
    var pending = false;
    var observer = new MutationObserver(function (mutations) {
      var roots = [];
      mutations.forEach(function (mu) {
        if (mu.type === 'attributes' && mu.target.hasAttribute &&
            mu.target.hasAttribute('data-cc-outline') &&
            mu.target.tagName && mu.target.tagName.toLowerCase() === 'svg') {
          /* Kod przełączył klasę fa-* (np. chevron-down <-> up, play <-> pause):
             przerysuj ścieżkę pod nową nazwę, nie ruszając elementu. */
          var name = iconName(mu.target);
          if (name && P[name] && mu.target.getAttribute('data-cc-outline') !== name) {
            mu.target.setAttribute('data-cc-outline', name);
            mu.target.innerHTML = P[name];
          }
          return;
        }
        Array.prototype.forEach.call(mu.addedNodes || [], function (node) {
          if (node.nodeType === 1) roots.push(node);
        });
      });
      if (!roots.length || pending) return;
      pending = true;
      requestAnimationFrame(function () {
        pending = false;
        roots.forEach(scan);
      });
    });
    observer.observe(document.documentElement, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['class']
    });
    window.__luminaIconsOutline = { scan: scan, version: '2026-12-30-etap1' };
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FA_REGULAR: FA_REGULAR, PATHS: P, EMOJI: EMOJI };
  }
})();
