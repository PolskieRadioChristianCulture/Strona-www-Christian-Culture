/**
 * ══════════════════════════════════════════════════════════════════════════
 * CHRISTIAN CULTURE — SUPPORT FOOTER COMPONENT
 * Plik: /components/cc-support-footer.js (or /js/cc-support-footer.js)
 * 
 * Elegancki moduł wsparcia misyjnego w kolorystyce Champagne Gold (#C4A35A).
 * Automatycznie renderuje się na stronach lub w kontenerze <cc-support-footer>.
 * ══════════════════════════════════════════════════════════════════════════
 */

(function () {
  'use strict';

  // 1. Zabezpieczenie przed podwójną inicjalizacją
  if (window._ccSupportFooterInitialized) return;
  window._ccSupportFooterInitialized = true;

  // Doładowanie modułu WspieramTO 2.0 Modal
  if (!window._ccWspieramToModalInitialized && !document.querySelector('script[src*="cc-wspieramto-modal"]')) {
    var s = document.createElement('script');
    s.src = '/components/cc-wspieramto-modal.js?v=20261127_wt4';
    s.defer = true;
    document.head.appendChild(s);
  }

  // 1b. Konfiguracja promocji Sklepu CC (baner grudniowy -> evergreen od 1.01.2027)
  const CC_DEC_CAMPAIGN_END_MS = Date.parse('2026-12-31T23:59:59+01:00');
  const isDecPromoActive = () => Date.now() <= CC_DEC_CAMPAIGN_END_MS;
  const isOnShopPage = () => /^\/sklep(\/|$)/.test((window.location.pathname || '').toLowerCase());
  const SHOP_BANNER_IMG = isDecPromoActive()
    ? '/sklep/assets/sklep-promo-grudzien-2026.jpg'
    : '/sklep/assets/sklep-promo-banner-2026.jpg';
  const SHOP_BANNER_ALT = isDecPromoActive()
    ? 'Sklep polskieradio.cc — Prezenty z misją do końca grudnia: dla wszystkich nowych klientów niespodzianka, prezent gratis'
    : 'Sklep polskieradio.cc — Zakupy z misją: koszulki, kubki, bluzy, torby i naklejki';
  const SHOP_BANNER_EYEBROW = isDecPromoActive()
    ? 'PREZENTY Z MISJĄ • DO KOŃCA GRUDNIA'
    : 'OFICJALNY SKLEP CHRISTIAN CULTURE';
  const SHOP_BANNER_TITLE = isDecPromoActive()
    ? 'Prezent gratis dla nowych klientów + zakupy z misją'
    : 'Koszulki, bluzy, kubki, torby i darmowe zasoby (0 zł)';
  const SHOP_BANNER_SUB = isDecPromoActive()
    ? 'Do końca grudnia niespodzianka dla nowych klientów. Każde zamówienie wspiera darmowe radio 24/7, Biblię Audio i Akademię.'
    : 'Noś przesłanie nadziei na co dzień lub odbierz bezpłatne książki i planery w Strefie 0 zł.';
  const SHOP_FOOTER_HREF = '/sklep';
  const SHOP_STICKER_HREF = '/sklep';

  // 2. Szablon HTML modułu wsparcia
  const FOOTER_HTML = `
<section class="cc-support-footer" aria-labelledby="cc-support-title">
  <div class="cc-support-footer__inner">

    <div class="cc-support-footer__heading">
      <span class="cc-support-footer__eyebrow">WESPRZYJ ROZWÓJ MISJI</span>

      <h3 id="cc-support-title">
        ROZWÓJ CHRISTIAN CULTURE
      </h3>

      <p class="cc-support-footer__subtitle">
        Studio • Radio • TV • Technologia
      </p>
    </div>

    <p class="cc-support-footer__text">
      Pomóż nam rozwijać nowoczesne zaplecze misyjne Christian Culture —
      studio nagraniowe, radio, telewizję internetową, produkcję audio i wideo,
      transmisje LIVE, aplikacje, automatyzację oraz narzędzia technologiczne
      służące głoszeniu Ewangelii.
    </p>

    <div class="cc-support-footer__account">

      <div class="cc-support-footer__row">
        <span>Waluta</span>
        <strong>PLN · Złoty polski</strong>
      </div>

      <div class="cc-support-footer__row">
        <span>Numer rachunku</span>

        <div class="cc-support-footer__copy">
          <strong id="ccSupportAccount">
            74 2910 0006 2469 8002 1062 8039
          </strong>

          <button
            type="button"
            class="cc-support-footer__copy-btn"
            onclick="copyCCSupportAccount(this)"
            aria-label="Kopiuj numer rachunku"
          >
            Kopiuj
          </button>
        </div>
      </div>

      <div class="cc-support-footer__row">
        <span>Tytuł przelewu</span>
        <strong>Rozwój Christian Culture</strong>
      </div>

    </div>

    <details class="cc-support-footer__details">
      <summary>Dane do przelewu</summary>

      <div class="cc-support-footer__details-content">

        <div>
          <span>Odbiorca rachunku</span>
          <strong>Cezary Rogowski</strong>
        </div>

        <div>
          <span>Nazwa banku</span>
          <strong>UniCredit NV/SA Oddział w Polsce</strong>
        </div>

        <div>
          <span>Adres banku</span>
          <strong>Dobra 40, 00-344 Warszawa, Poland</strong>
        </div>

      </div>
    </details>

    <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin:16px 0 12px;">
      <a href="/wspieramto" data-cc-wspieramto="true" style="display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 20px;border-radius:999px;background:#FF7A00;color:#FFFFFF;font-weight:700;font-size:14px;text-decoration:none;text-transform:none;letter-spacing:0.03em;">
        wspieramTO &bull; ${(['en','de','es','fr'].includes((document.documentElement.lang||'').slice(0,2).toLowerCase()) ? 'Support the Mission' : 'Pomogę, bo mogę')}
      </a>
    </div>

    ${!isOnShopPage() ? `
    <div class="cc-support-shop-card" data-cc-shop-promo="footer">
      <a href="${SHOP_FOOTER_HREF}" data-cta-placement="footer_shop_card_img" class="cc-support-shop-card__media" aria-label="${SHOP_BANNER_ALT}" onclick="try{window.ccTrack&&window.ccTrack('shop_footer_banner_click',{campaign:'sklep_grudzien_2026'});}catch(e){}">
        <img src="${SHOP_BANNER_IMG}" alt="${SHOP_BANNER_ALT}" width="1024" height="576" loading="lazy" decoding="async">
      </a>
      <div class="cc-support-shop-card__body">
        <div class="cc-support-shop-card__top">
          <img src="/sklep/assets/naklejka-prezent-misja.png" alt="Odbierz prezent – wspieraj Misję" width="44" height="44" loading="lazy" decoding="async">
          <span class="cc-support-shop-card__eyebrow">${SHOP_BANNER_EYEBROW}</span>
        </div>
        <h4>${SHOP_BANNER_TITLE}</h4>
        <p>${SHOP_BANNER_SUB}</p>
        <a href="${SHOP_FOOTER_HREF}" data-cta-placement="footer_shop_card_cta" class="cc-support-shop-card__cta" onclick="try{window.ccTrack&&window.ccTrack('shop_footer_banner_click',{campaign:'sklep_grudzien_2026'});}catch(e){}">
          Zobacz Sklep i odbierz prezent →
        </a>
      </div>
    </div>
    ` : ''}

    <p class="cc-support-footer__note">
      Twoje wsparcie pomaga rozwijać studio, radio, telewizję,
      produkcję multimedialną, aplikacje i infrastrukturę Christian Culture,
      dzięki którym treści misyjne mogą docierać do kolejnych osób
      w Polsce i na świecie.
    </p>

    <div style="margin: 22px auto 0; max-width: 760px; padding: 18px 18px 12px; border: 2px solid #FF7A00; border-radius: 16px; background: #FFFDF8; font-size: 15px; line-height: 1.65; color: #0A0A0A; box-shadow: none; text-align: center;">
      <p style="margin: 0 0 8px 0;">
        <strong style="color: #9A3412;">Nota Prawna & Misja:</strong> Christian Culture (polskieradio.cc) to niezależna, prywatna chrześcijańska inicjatywa misyjna i ewangelizacyjna, finansowana z dobrowolnych darowizn i prowadzona w duchu chrześcijańskiego wolontariatu.
      </p>
      <p style="margin: 0;">
        Projekt nie jest powiązany ani stowarzyszony z publicznym nadawcą <em>Polskie Radio S.A.</em> (polskieradio.pl). | <a href="https://polskieradio.cc/Tablica" style="color: #9A3412; font-weight: 700; text-decoration: underline; text-underline-offset: 3px;">Tablica Christian Culture</a> | <a href="/privacy" style="color: #9A3412; font-weight: 700; text-decoration: underline; text-underline-offset: 3px;">Polityka Prywatności</a> | <button type="button" onclick="if (window.CCGlobalChat) { window.CCGlobalChat.showFab && window.CCGlobalChat.showFab(); window.CCGlobalChat.open('live'); } else { window.location.href='/mess'; }" style="background:none;border:none;padding:6px 2px;min-height:44px;color:#9A3412;font-weight:700;text-decoration:underline;text-underline-offset:3px;cursor:pointer;font:inherit;">Otwórz / przywróć czat LUMI</button>
      </p>
    </div>

  </div>
</section>
  `.trim();

  // 3. Style CSS modułu w standardzie Champagne Gold & SMCC Ergonomia 44px
  const FOOTER_CSS = `
.cc-support-footer {
  --cc-gold: #C4A35A;
  --cc-gold-hover: #D4B578;
  --cc-gold-light: #E2CC9A;
  --cc-gold-dark: #A08040;

  width: 100%;
  padding: 34px 20px;
  color: #ffffff;
  box-sizing: border-box;

  background:
    radial-gradient(
      circle at 20% 0%,
      rgba(196, 163, 90, 0.14),
      transparent 34%
    ),
    linear-gradient(
      180deg,
      #0d0e11 0%,
      #08090b 100%
    );

  border-top: 1px solid rgba(196, 163, 90, 0.22);
  position: relative;
  z-index: 10;
  font-family: inherit;
}

.cc-support-footer * {
  box-sizing: border-box;
}

.cc-support-footer__inner {
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
}

.cc-support-footer__heading {
  margin-bottom: 18px;
}

.cc-support-footer__eyebrow {
  display: block;
  margin-bottom: 7px;

  color: var(--cc-gold-light);

  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.cc-support-footer h3 {
  margin: 0;

  font-size: clamp(23px, 4vw, 32px);
  line-height: 1.15;
  font-weight: 800;
  letter-spacing: -0.02em;

  background: linear-gradient(
    90deg,
    var(--cc-gold-light),
    var(--cc-gold),
    var(--cc-gold-hover)
  );

  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.cc-support-footer__subtitle {
  margin: 7px 0 0;

  color: rgba(255, 255, 255, 0.72);

  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.04em;
}

.cc-support-footer__text {
  max-width: 760px;
  margin: 0 0 22px;

  color: rgba(255, 255, 255, 0.72);

  font-size: 14px;
  line-height: 1.65;
}

.cc-support-footer__account {
  overflow: hidden;

  border: 1px solid rgba(196, 163, 90, 0.2);
  border-radius: 18px;

  background: rgba(255, 255, 255, 0.035);

  box-shadow:
    0 14px 40px rgba(0, 0, 0, 0.22),
    inset 0 1px 0 rgba(255, 255, 255, 0.025);

  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

.cc-support-footer__row {
  display: grid;
  grid-template-columns: 155px minmax(0, 1fr);
  gap: 16px;

  align-items: center;

  padding: 14px 16px;

  border-bottom: 1px solid rgba(255, 255, 255, 0.055);

  font-size: 13px;
}

.cc-support-footer__row:last-child {
  border-bottom: 0;
}

.cc-support-footer__row > span {
  color: rgba(255, 255, 255, 0.45);
}

.cc-support-footer__row strong {
  color: rgba(255, 255, 255, 0.94);
  font-weight: 600;
}

.cc-support-footer__copy {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 12px;
}

#ccSupportAccount {
  font-family:
    ui-monospace,
    SFMono-Regular,
    Menlo,
    Monaco,
    Consolas,
    monospace;

  letter-spacing: 0.025em;
}

.cc-support-footer__copy-btn {
  flex: 0 0 auto;

  appearance: none;

  border: 1px solid rgba(196, 163, 90, 0.38);
  border-radius: 10px;

  padding: 8px 16px;

  background: rgba(196, 163, 90, 0.08);

  color: var(--cc-gold-light);

  font: inherit;
  font-size: 12px;
  font-weight: 700;

  min-height: 44px;
  min-width: 44px;
  touch-action: manipulation;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  cursor: pointer;

  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    transform 0.2s ease,
    color 0.2s ease;
}

.cc-support-footer__copy-btn:hover {
  background: rgba(196, 163, 90, 0.16);
  border-color: var(--cc-gold-hover);
  transform: translateY(-1px);
}

.cc-support-footer__copy-btn.copied {
  background: rgba(34, 197, 94, 0.18) !important;
  border-color: #22c55e !important;
  color: #4ade80 !important;
}

.cc-support-footer__details {
  margin-top: 14px;

  border-radius: 14px;

  background: rgba(255, 255, 255, 0.018);

  border: 1px solid rgba(255, 255, 255, 0.06);
}

.cc-support-footer__details summary {
  padding: 12px 14px;

  color: rgba(255, 255, 255, 0.68);

  font-size: 12px;
  font-weight: 600;

  min-height: 44px;
  display: flex;
  align-items: center;
  touch-action: manipulation;

  cursor: pointer;
}

.cc-support-footer__details-content {
  display: grid;
  gap: 12px;

  padding: 0 14px 14px;
}

.cc-support-footer__details-content div {
  display: grid;
  grid-template-columns: 155px minmax(0, 1fr);
  gap: 16px;

  font-size: 12px;
}

.cc-support-footer__details-content span {
  color: rgba(255, 255, 255, 0.4);
}

.cc-support-footer__details-content strong {
  color: rgba(255, 255, 255, 0.82);
  font-weight: 500;
}

.cc-support-footer__note {
  margin: 16px 2px 0;

  color: rgba(255, 255, 255, 0.88);

  font-size: 13.5px;
  line-height: 1.65;
}

@media (max-width: 640px) {

  .cc-support-footer {
    padding: 28px 16px;
  }

  .cc-support-footer__row {
    grid-template-columns: 1fr;
    gap: 6px;
  }

  .cc-support-footer__copy {
    align-items: center;
    flex-wrap: wrap;
  }

  #ccSupportAccount {
    font-size: 12px;
    word-break: break-word;
  }

  .cc-support-footer__details-content div {
    grid-template-columns: 1fr;
    gap: 4px;
  }
}

.cc-support-shop-card {
  margin: 18px 0 6px;
  padding: 14px;
  border-radius: 16px;
  border: 2px solid #FF7A00;
  /* Jasna karta z ciemnym tekstem: czytelna na kremowym tle jasnego motywu
     i na ciemnej stopce. Biały tekst na kremowym tle miał kontrast 1,02:1. */
  background: #FFFDF8 !important;
  color: #0A0A0A !important;
  box-shadow: none !important;
  display: grid;
  grid-template-columns: minmax(200px, 280px) minmax(0, 1fr);
  gap: 16px;
  align-items: center;
}
.cc-support-shop-card__media {
  display: block;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(196, 163, 90, 0.28);
}
.cc-support-shop-card__media img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}
.cc-support-shop-card__top {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}
.cc-support-shop-card__top img {
  width: 40px;
  height: 40px;
  object-fit: contain;
  flex-shrink: 0;
}
.cc-support-shop-card__eyebrow {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #9A3412 !important;
}
.cc-support-shop-card h4 {
  margin: 0 0 6px;
  font-size: 18px;
  line-height: 1.3;
  color: #0A0A0A !important;
}
.cc-support-shop-card p {
  margin: 0 0 12px;
  font-size: 14px;
  line-height: 1.55;
  color: #292524 !important;
}
.cc-support-shop-card__cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 18px;
  border-radius: 999px;
  background: #FF7A00;
  color: #0A0A0A !important;
  font-size: 14px;
  font-weight: 800;
  text-decoration: none;
  transition: background 0.15s ease;
}
.cc-support-shop-card__cta:hover { background: #FF8C33; }
.cc-support-shop-card__cta:active { background: #E66A00; }
@media (max-width: 640px) {
  .cc-support-shop-card {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}

@keyframes ccShopStickerPulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.03);
  }
}
#ccShopGiftSticker {
  position: fixed;
  left: 18px;
  bottom: 22px;
  width: max-content;
  max-width: calc(100vw - 36px);
  z-index: 9990;
  pointer-events: auto;
  user-select: none;
  box-sizing: border-box;
}
#ccShopGiftSticker a {
  display: block;
  width: max-content;
  max-width: 100%;
  text-decoration: none;
  filter: drop-shadow(0 6px 14px rgba(196, 163, 90, 0.35));
  transition: transform 0.2s ease;
  transform-origin: center center;
}
#ccShopGiftSticker a:hover,
#ccShopGiftSticker a:focus-visible {
  transform: scale(1.06);
}
#ccShopGiftSticker a img {
  display: block;
  width: 100%;
  height: auto;
}
#ccShopGiftStickerClose {
  position: absolute;
  top: -16px;
  right: -16px;
  width: 44px;
  height: 44px;
  min-width: 44px;
  min-height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
}
#ccShopGiftStickerClose span {
  width: 24px;
  height: 24px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.45);
  color: #FFFFFF;
  font-size: 14px;
  line-height: 22px;
  text-align: center;
  font-weight: 700;
}
#ccShopGiftSticker a:focus-visible,
#ccShopGiftStickerClose:focus-visible {
  outline: 3px solid #FF7A00;
  outline-offset: 2px;
  border-radius: 12px;
}
body:has(#radioPlayerBar) #ccShopGiftSticker {
  bottom: calc(env(safe-area-inset-bottom, 0px) + 114px);
}
@media (max-width: 768px) {
  #ccShopGiftSticker {
    left: 12px;
    bottom: calc(env(safe-area-inset-bottom, 0px) + 86px);
    width: max-content;
    max-width: calc(100vw - 32px);
  }
  body:has(#radioPlayerBar) #ccShopGiftSticker {
    bottom: calc(env(safe-area-inset-bottom, 0px) + 132px);
  }
}
@media (prefers-reduced-motion: reduce) {
  #ccShopGiftSticker a {
    animation: none !important;
    transform: none !important;
  }
}
html.reduce-motion #ccShopGiftSticker a {
  animation: none !important;
  transform: none !important;
}
@media print {
  #ccShopGiftSticker {
    display: none !important;
  }
}
  `.trim();

  // 4. Funkcja kopiowania numeru rachunku do schowka
  window.copyCCSupportAccount = async function (button) {
    const accountNumber = '74291000062469800210628039';

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(accountNumber);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = accountNumber;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }

      const originalText = button.textContent;
      button.textContent = 'Skopiowano ✓';
      button.classList.add('copied');

      setTimeout(() => {
        button.textContent = originalText;
        button.classList.remove('copied');
      }, 1800);

    } catch (error) {
      console.error('Nie udało się skopiować numeru rachunku:', error);
    }
  };

  // 5. Wstrzyknięcie stylów CSS (raz w całym dokumencie)
  function injectStyles() {
    if (!document.getElementById('cc-support-footer-styles')) {
      const styleEl = document.createElement('style');
      styleEl.id = 'cc-support-footer-styles';
      styleEl.textContent = FOOTER_CSS;
      document.head.appendChild(styleEl);
    }
  }

  // 6. Funkcja renderowania modułu w elemencie docelowym
  window.renderCCSupportFooter = function (targetElement) {
    if (!targetElement) return;
    injectStyles();
    targetElement.innerHTML = FOOTER_HTML;
    targetElement.setAttribute('data-cc-support-mounted', 'true');
  };

  // 7. Rejestracja Custom Element <cc-support-footer>
  if (typeof customElements !== 'undefined' && !customElements.get('cc-support-footer')) {
    customElements.define('cc-support-footer', class extends HTMLElement {
      connectedCallback() {
        window.renderCCSupportFooter(this);
      }
    });
  }

  // 8. Auto-Mount Engine — inteligentne wstawienie modułu nad stopkę
  function autoMountSupportFooter() {
    // Sprawdź czy strona nie jest kanałem transmisyjnym LIVE (Ochrona Kanałów LIVE)
    const p = (window.location.pathname || '').toLowerCase();
    if (p.includes('-live') || p.includes('stream-scene') || p.includes('cctv24-worship') || p.includes('pilot') || p.includes('smart-tv') || p.includes('skin') || p.includes('vibe') || p.includes('radiostyle') || p.includes('mojeradio')) {
      return;
    }

    injectStyles();

    // 1. Sprawdź czy istnieje jawnie wskazany kontener
    const explicitMount = document.querySelector('#cc-support-footer, [data-cc-support-footer], cc-support-footer');
    if (explicitMount) {
      if (!explicitMount.getAttribute('data-cc-support-mounted')) {
        window.renderCCSupportFooter(explicitMount);
      }
      return;
    }

    // 2. Jeśli nie ma jawnego kontenera, poszukaj głównej stopki strony
    if (document.querySelector('.cc-support-footer')) {
      return; // już jest na stronie
    }

    const candidateFooters = [
      'footer.site-footer',
      'footer#siteFooter',
      'footer.bg-\\[\\#05070c\\]',
      'footer.mb-footer',
      'footer.vod-footer',
      'footer.page-footer',
      'footer'
    ];

    let targetFooter = null;
    for (const sel of candidateFooters) {
      const el = document.querySelector(sel);
      if (el) {
        targetFooter = el;
        break;
      }
    }

    if (targetFooter && targetFooter.parentNode) {
      const container = document.createElement('div');
      container.id = 'cc-support-footer-auto';
      container.innerHTML = FOOTER_HTML;
      targetFooter.parentNode.insertBefore(container, targetFooter);
    }

    ensureCcnSubpageFacebookBadge(p);
  }

  function ensureCcnSubpageFacebookBadge(pathname) {
    const ccnSubpagePrefixes = [
      '/biblioteka/',
      '/apologetyka/',
      '/technologie/',
      '/si/',
      '/misje/',
      '/edukacja/',
      '/swiadectwa/',
      '/biblia/',
      '/spoleczenstwo/',
      '/wiadomosci/'
    ];
    if (!ccnSubpagePrefixes.some((prefix) => pathname.startsWith(prefix))) return;
    if (document.querySelector('a[href*="CCNews.ChristianCulture"]')) return;

    const supportInner = document.querySelector('.cc-support-footer__inner');
    if (!supportInner || supportInner.querySelector('[data-ccn-fb-subpage="1"]')) return;

    const wrap = document.createElement('div');
    wrap.setAttribute('data-ccn-fb-subpage', '1');
    wrap.style.cssText = 'margin-top: 16px; display: flex; justify-content: center;';
    wrap.innerHTML = `
      <a
        href="https://www.facebook.com/CCNews.ChristianCulture"
        target="_blank"
        rel="noopener noreferrer"
        data-ccn-fb-native="1"
        aria-label="Oficjalna strona CCN News na Facebooku"
        title="Oficjalna strona CCN News na Facebooku"
        style="display:inline-flex;align-items:center;gap:10px;min-height:44px;min-width:44px;padding:8px 18px;border-radius:9999px;background:rgba(24,119,242,0.16);border:1px solid rgba(24,119,242,0.52);color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;"
      >
        <span style="width:24px;height:24px;border-radius:9999px;background:#1877F2;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
            <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.099 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.099 24 12.073z"/>
          </svg>
        </span>
        <span>CCN News na Facebooku</span>
      </a>
    `;
    supportInner.appendChild(wrap);
  }

  // 9. Globalny pancerz klikalności logo CCN News (zarówno białe jak i czarne) -> ZAWSZE /news
  try {
    document.addEventListener('click', function (e) {
      const target = e.target && e.target.closest 
        ? e.target.closest('img[src*="ccn-logo"], img[src*="ccn_news"], .ccn-ticker-brand, [data-ccn-logo]')
        : null;
      if (target) {
        // Kliknięto w logotyp CCN News
        const a = target.closest('a');
        if (!a || a.getAttribute('href') !== '/news') {
          e.preventDefault();
          e.stopPropagation();
          window.location.href = '/news';
        }
      }
    }, true); // useCapture = true, przechwytuje zdarzenie przed jakimkolwiek buttonem/stopPropagation
  } catch (err) {
    console.warn('CCN Logo click handler warning:', err);
  }

  // 9z. @007 (L0 24.11.2026): wspólny zegar północy (Europe/Warsaw) — zdarzenie 'cc:new-day' odświeża rozważania dnia
  try {
    if (!window.ccOnNewDay && !document.getElementById('ccNewDayScript')) {
      const newDayScript = document.createElement('script');
      newDayScript.id = 'ccNewDayScript';
      newDayScript.src = '/js/cc-new-day.js?v=20261124_1';
      newDayScript.defer = true;
      document.head.appendChild(newDayScript);
    }
  } catch (newDayErr) {}

  // 10. Automatyczne załadowanie uniwersalnego komponentu CCGlobalChatButton (neonowy przycisk w szkle)
  try {
    if (!window.CCGlobalChatButton && !document.getElementById('ccGlobalChatScript') && !document.querySelector('script[src*="cc-global-chat-button"]')) {
      const chatScript = document.createElement('script');
      chatScript.id = 'ccGlobalChatScript';
      chatScript.src = '/components/cc-global-chat-button.js?v=20261218_perf3';
      chatScript.defer = true;
      document.head.appendChild(chatScript);
    }
  } catch (chatErr) {
    console.warn('CCGlobalChatButton load error:', chatErr);
  }

  // 10b. Automatyczne załadowanie Lumi Direct Dock (dok prywatnych wiadomości 1:1)
  try {
    if (!document.getElementById('lumiDirectDockCss') && !document.querySelector('link[href*="lumi-direct-dock.css"]')) {
      const dockCss = document.createElement('link');
      dockCss.id = 'lumiDirectDockCss';
      dockCss.rel = 'stylesheet';
      dockCss.href = '/css/lumi-direct-dock.css?v=20261018_member1';
      document.head.appendChild(dockCss);
    }
    if (!window.LumiDirectDockController && !document.getElementById('lumiDirectDockAdapterScript') && !document.querySelector('script[src*="lumi-direct-dock-adapter"]')) {
      const adapterScript = document.createElement('script');
      adapterScript.id = 'lumiDirectDockAdapterScript';
      adapterScript.src = '/components/lumi-direct-dock-adapter.js?v=20261018_member1';
      // Dynamically inserted scripts are async: defer does not order them.
      adapterScript.onload = () => {
        if (document.getElementById('lumiDirectDockScript')) return;
        const dockScript = document.createElement('script');
        dockScript.id = 'lumiDirectDockScript';
        dockScript.src = '/components/lumi-direct-dock.js?v=20261018_member1';
        document.head.appendChild(dockScript);
      };
      document.head.appendChild(adapterScript);
    }
  } catch (dockErr) {
    console.warn('LumiDirectDock load error:', dockErr);
  }

  if (!document.getElementById('luminaMemberPresenceScript')) {
    const script = document.createElement('script');
    script.id = 'luminaMemberPresenceScript';
    script.src = '/js/lumina-member-presence.js?v=20261124_dot1';
    document.head.appendChild(script);
  }

  // 8b. Pulsująca klikalna naklejka Sklepu CC („Odbierz prezent – wspieraj Misję”)
  function autoMountShopSticker() {
    const p = (window.location.pathname || '').toLowerCase();
    const s = (window.location.search || '').toLowerCase();
    if (
      /^\/sklep(\/|$)/.test(p) ||
      /^\/mess(\/|$)/.test(p) ||
      /lumina-login/.test(p) ||
      /(live|stream|scene|obs|cctv|ccmc|-tv|vertical|embed|player-embed|pilot|smart-tv|skin|vibe|radiostyle|mojeradio)/.test(p) ||
      /[?&](obs|embed|kiosk)=/.test(s)
    ) {
      return;
    }
    try {
      const hideUntil = Number(localStorage.getItem('cc_shop_gift_sticker_hide_until') || '0');
      if (hideUntil && Date.now() < hideUntil) return;
    } catch (e) {}
    if (document.getElementById('ccShopGiftSticker') || !document.body) return;

    injectStyles();
    const wrap = document.createElement('div');
    wrap.id = 'ccShopGiftSticker';
    wrap.setAttribute('data-cc-shop-sticker', '1');
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', 'Prezent w Sklepie Christian Culture');
    wrap.innerHTML = `
      <button type="button" id="ccShopGiftStickerClose" aria-label="Schowaj naklejkę prezentu na 24 godziny" title="Schowaj na 24h">
        <span aria-hidden="true">&times;</span>
      </button>
      <a href="${SHOP_STICKER_HREF}" data-cta-placement="floating_gift_sticker" id="ccShopGiftStickerLink" aria-label="Odbierz prezent – wspieraj Misję: przejdź do Sklepu polskieradio.cc/sklep">
        <span style="display:inline-flex;align-items:center;gap:10px;background:#FFFFFF;border:2px solid #FF7A00;border-radius:16px;padding:10px 22px 10px 14px;color:#0A0A0A;box-shadow:none;box-sizing:border-box;white-space:nowrap;">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FF7A00" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>
          <span style="display:block;line-height:1.25;"><strong style="display:block;font-size:15px;font-weight:800;color:#0A0A0A;">Odbierz&nbsp;prezent</strong><span style="display:block;font-size:12.5px;font-weight:700;color:#0A0A0A;">wspieraj&nbsp;Misję</span></span>
        </span>
      </a>
    `;
    document.body.appendChild(wrap);

    function syncShopStickerBottomOffset() {
      if (!wrap.isConnected) return;
      const isMobile = window.innerWidth <= 768;
      let minBottom = isMobile ? 86 : 22;
      const barSelectors = ['#radioPlayerBar', '.radio-player-bar', '#globalAudioBar', '.player-bottom-bar'];
      for (const sel of barSelectors) {
        const barEl = document.querySelector(sel);
        if (!barEl) continue;
        const rect = barEl.getBoundingClientRect();
        if (rect.height > 0 && rect.top < window.innerHeight && rect.bottom >= window.innerHeight - 10) {
          const barHeight = Math.round(window.innerHeight - rect.top);
          minBottom = Math.max(minBottom, barHeight + (isMobile ? 12 : 14));
        }
      }
      wrap.style.bottom = `calc(env(safe-area-inset-bottom, 0px) + ${minBottom}px)`;
    }
    syncShopStickerBottomOffset();
    window.addEventListener('resize', syncShopStickerBottomOffset, { passive: true });
    window.addEventListener('load', syncShopStickerBottomOffset, { once: true });

    const linkEl = wrap.querySelector('#ccShopGiftStickerLink');
    const closeBtn = wrap.querySelector('#ccShopGiftStickerClose');
    if (linkEl) {
      linkEl.addEventListener('click', function () {
        try {
          if (typeof window.ccTrack === 'function') {
            window.ccTrack('shop_sticker_click', { campaign: 'sklep_prezent_misja' });
          }
        } catch (e) {}
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        try {
          localStorage.setItem('cc_shop_gift_sticker_hide_until', String(Date.now() + 86400000));
        } catch (err) {}
        wrap.remove();
      });
    }
  }

  // 11. Uruchomienie po załadowaniu drzewa DOM
  function bootSupportFooterAndShopPromo() {
    autoMountSupportFooter();
    autoMountShopSticker();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootSupportFooterAndShopPromo);
  } else {
    bootSupportFooterAndShopPromo();
  }

})();
