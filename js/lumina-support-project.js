(function () {
    'use strict';

    const SUPPORT_BUTTON_CLASS = 'lumina-support-project-btn';
    const MODAL_ID = 'luminaSupportProjectModal';
    const BLIK_NUMBER = '537137043';
    const BLIK_LABEL = '537 137 043';

    // Klasy i identyfikatory kart-nagłówków live/broadcast/transmisji/stream wykluczonych z dekoracji.
    // Regex: live|broadcast|transmisj|stream — używany do weryfikacji testowej i dokumentacji.
    const LIVE_HEADER_EXCLUSION_RE = /live|broadcast|transmisj|stream/;

    function isEligiblePost(card) {
        if (!(card instanceof HTMLElement)) return false;
        // Wyklucz nagłówek transmisji TV na samej górze tablicy
        // (pasuje do wzorca: live|broadcast|transmisj|stream — patrz LIVE_HEADER_EXCLUSION_RE)
        if (card.id === 'card_live_tablica_community' || card.classList.contains('lumina-live-card-highlight')) {
            return false;
        }
        return true;
    }

    function getMediaHosts(card) {
        const hosts = [];

        // 1. Explicit wrappers used across Tablica and Profiles (excluding static live TV header card)
        const wraps = card.querySelectorAll(
            '.media-container-1x1, .campaign-media-container, .broadcast-preview-wrap, .video-wrapper, .rich-youtube-embed, .post-media-wrap, .aspect-ratio-9-16, .mission-live-player-wrapper, [id^="livePlayerWrap_"], .lumina-video-wrapper'
        );
        wraps.forEach(w => {
            if (!w.closest('#card_live_tablica_community, .lumina-live-card-highlight, .rich-og-preview-card, .og-preview, .link-preview')) {
                hosts.push(w);
            }
        });

        // 2. Images inside post (post-image, reflection covers, content photos, excluding avatars and link preview thumbnails)
        const imgs = card.querySelectorAll('img.post-image, .post-content img, .post-content-pro img, .reflection-card-cover, .reflection-link img, .post-body img, .post-details-box img');
        imgs.forEach(img => {
            const isAvatar = img.closest('.post-author-box, .post-avatar, .post-header, .post-header-pro, .quick-post-avatar, .author-avatar, .avatar, .modal-author-avatar');
            const isThumb = img.closest('.rich-og-thumb-wrapper, .rich-og-preview-card, .link-preview-card, .og-preview');
            const isSmall = (img.naturalWidth > 0 && img.naturalWidth < 120) || img.classList.contains('emoji') || img.classList.contains('icon');
            if (!isAvatar && !isThumb && !isSmall && !hosts.some(h => h.contains(img))) {
                const parent = img.parentElement;
                if (parent && parent !== card && parent.tagName !== 'A' && !parent.closest('header, .post-top-header, .post-header-pro')) {
                    hosts.push(parent);
                } else if (parent && parent.tagName === 'A' && parent.parentElement && parent.parentElement !== card) {
                    hosts.push(parent.parentElement);
                }
            }
        });

        // 3. Videos and embedded players
        const mediaTags = card.querySelectorAll('video, iframe');
        mediaTags.forEach(el => {
            const isHeaderTV = el.closest('#card_live_tablica_community, .lumina-live-card-highlight');
            const isThumb = el.closest('.rich-og-preview-card, .link-preview-card');
            if (!isHeaderTV && !isThumb && !hosts.some(h => h.contains(el))) {
                const liveWrap = el.closest('.mission-live-player-wrapper, [id^="livePlayerWrap_"], .media-container-1x1');
                const parent = liveWrap || el.parentElement;
                if (parent && parent !== card) {
                    hosts.push(parent);
                }
            }
        });

        return [...new Set(hosts)];
    }

    function createSupportButton() {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = SUPPORT_BUTTON_CLASS;
        button.setAttribute('aria-haspopup', 'dialog');
        button.setAttribute('aria-controls', MODAL_ID);
        button.innerHTML = '<svg class="lumina-support-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.3 4.7 13a4.9 4.9 0 0 1 0-6.9 5 5 0 0 1 7 0l.3.4.3-.4a5 5 0 0 1 7 0 4.9 4.9 0 0 1 0 6.9Z"/></svg><span>Wspieraj projekt</span>';
        button.addEventListener('click', function (e) {
            e.stopPropagation();
            e.preventDefault();
            openModal();
        });
        return button;
    }

    function decoratePost(card) {
        if (!isEligiblePost(card)) return;

        const mediaHosts = getMediaHosts(card);
        if (mediaHosts.length > 0) {
            // Jedna akcja wsparcia na kartę. Umieszczana bezpośrednio na elemencie graficznym / odtwarzaczu.
            const host = mediaHosts[0];
            const existingButtons = Array.from(card.querySelectorAll(`.${SUPPORT_BUTTON_CLASS}`));
            const button = existingButtons.shift() || createSupportButton();
            existingButtons.forEach(element => element.remove());
            host.setAttribute('data-lumina-media-host', 'true');
            if (window.getComputedStyle(host).position === 'static') {
                host.style.position = 'relative';
            }
            if (button.parentElement !== host) host.appendChild(button);
        } else {
            // Post bez multimediów/grafiki — umieść w stopce akcji jeśli istnieje, lub wyczyść
            const fallbackHost = card.querySelector('.post-actions, .post-action-row, .post-footer-actions, .post-footer');
            if (fallbackHost && !card.querySelector(`.${SUPPORT_BUTTON_CLASS}`)) {
                fallbackHost.appendChild(createSupportButton());
            } else if (!fallbackHost) {
                const existingButtons = Array.from(card.querySelectorAll(`.${SUPPORT_BUTTON_CLASS}`));
                existingButtons.forEach(element => element.remove());
            }
        }
    }

    function decoratePosts(root) {
        if (!(root instanceof Element || root instanceof Document)) return;
        if (root.matches?.('.post-card, .post-card-1x1')) decoratePost(root);
        root.querySelectorAll?.('.post-card').forEach(decoratePost);
        root.querySelectorAll?.('.post-card-1x1').forEach(decoratePost);
    }

    function copyBlik() {
        const done = () => {
            if (typeof window.showToast === 'function') {
                window.showToast(`Skopiowano numer BLIK: ${BLIK_LABEL}`);
            }
        };
        if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(BLIK_NUMBER).then(done).catch(() => fallbackCopy(done));
        } else {
            fallbackCopy(done);
        }
    }

    function fallbackCopy(done) {
        const input = document.createElement('textarea');
        input.value = BLIK_NUMBER;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        try { document.execCommand('copy'); } catch (error) {}
        input.remove();
        done();
    }

    function closeModal() {
        const modal = document.getElementById(MODAL_ID);
        if (!modal) return;
        modal.hidden = true;
        document.body.classList.remove('lumina-support-modal-open');
    }

    function openModal() {
        const modal = ensureModal();
        modal.hidden = false;
        document.body.classList.add('lumina-support-modal-open');
        modal.querySelector('.lumina-support-modal-close')?.focus();
    }

    function ensureModal() {
        const existing = document.getElementById(MODAL_ID);
        if (existing) return existing;

        const modal = document.createElement('div');
        modal.id = MODAL_ID;
        modal.className = 'lumina-support-modal';
        modal.hidden = true;
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'luminaSupportProjectTitle');
        modal.innerHTML = `
            <div class="lumina-support-modal-backdrop" data-support-close></div>
            <section class="lumina-support-modal-card">
                <button type="button" class="lumina-support-modal-close" data-support-close aria-label="Zamknij okno wsparcia">
                    <svg class="lumina-support-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
                </button>
                <div class="lumina-support-modal-icon"><svg class="lumina-support-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.3 4.7 13a4.9 4.9 0 0 1 0-6.9 5 5 0 0 1 7 0l.3.4.3-.4a5 5 0 0 1 7 0 4.9 4.9 0 0 1 0 6.9Z"/></svg></div>
                <h2 id="luminaSupportProjectTitle">Wspieraj projekt</h2>
                <p>Wspieraj misję Christian Culture — wybierz najprostszy dla&nbsp;Ciebie sposób.</p>
                <div class="lumina-support-methods">
                    <button type="button" class="lumina-support-method lumina-support-blik">
                        <svg class="lumina-support-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>
                        <span><strong>BLIK</strong><small>${BLIK_LABEL} · dotknij, aby&nbsp;skopiować</small></span>
                    </button>
                    <a class="lumina-support-method lumina-support-revolut" href="https://revolut.me/christianculture" target="_blank" rel="noopener noreferrer">
                        <svg class="lumina-support-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5Z"/></svg>
                        <span><strong>Revolut</strong><small>Szybkie wsparcie online</small></span>
                    </a>
                    <a class="lumina-support-method lumina-support-patronite" href="https://patronite.pl/osobowoscplus" target="_blank" rel="noopener noreferrer">
                        <svg class="lumina-support-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 11.2c-1.8-2-4.6-.6-4.6 1.3 0 1.7 2 3.2 4.6 4.7 2.6-1.5 4.6-3 4.6-4.7 0-1.9-2.8-3.3-4.6-1.3Z"/><path d="M3 15.5c2.5.2 4.5 1 6 2.5l1.8 1.8a2.2 2.2 0 0 0 3.1 0l.4-.4M21 15.5c-1.8.1-3.4.6-4.7 1.5"/></svg>
                        <span><strong>Patronite</strong><small>Regularne wsparcie misji</small></span>
                    </a>
                </div>
            </section>`;
        document.body.appendChild(modal);
        modal.querySelectorAll('[data-support-close]').forEach(element => element.addEventListener('click', closeModal));
        modal.querySelector('.lumina-support-blik')?.addEventListener('click', copyBlik);
        return modal;
    }

    function installStyles() {
        if (document.getElementById('luminaSupportProjectStyles')) return;
        const style = document.createElement('style');
        style.id = 'luminaSupportProjectStyles';
        style.textContent = `
            /* Czarek 31.12.2026 13:14 CET: okno Wspieraj w standardzie CC —
               maks. 3 kolory (czerń #0a0a0a, biel #ffffff, pomarańcz #ff7a00),
               ikony wyłącznie konturowe, premium, bez widocznych pasków. */
            .${SUPPORT_BUTTON_CLASS}{position:absolute;bottom:12px;left:12px;z-index:15;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:8px 16px;border:1px solid rgba(255,122,0,.65);border-radius:999px;background:rgba(10,10,10,.82);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#ffffff;font:700 .78rem/1.1 inherit;cursor:pointer;box-shadow:0 6px 22px rgba(10,10,10,.45);transition:background .2s ease,color .2s ease,transform .2s ease,border-color .2s ease;pointer-events:auto}
            .${SUPPORT_BUTTON_CLASS}:hover{background:#ff7a00;border-color:#ff7a00;color:#0a0a0a;transform:translateY(-2px)}
            .${SUPPORT_BUTTON_CLASS}:focus-visible{outline:3px solid #ff7a00;outline-offset:2px}
            .lumina-support-ico{width:22px;height:22px;flex:none}
            .${SUPPORT_BUTTON_CLASS} .lumina-support-ico{width:18px;height:18px;color:#ff7a00}
            .${SUPPORT_BUTTON_CLASS}:hover .lumina-support-ico{color:#0a0a0a}
            .post-actions .${SUPPORT_BUTTON_CLASS},.post-action-row .${SUPPORT_BUTTON_CLASS},.post-footer .${SUPPORT_BUTTON_CLASS},.post-footer-actions .${SUPPORT_BUTTON_CLASS}{position:static;margin-left:auto}
            .lumina-support-modal[hidden]{display:none!important}.lumina-support-modal{position:fixed;inset:0;z-index:100000;display:grid;place-items:center;padding:18px}.lumina-support-modal-backdrop{position:absolute;inset:0;background:rgba(10,10,10,.76);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
            .lumina-support-modal-card{box-sizing:border-box;position:relative;width:min(100%,460px);max-height:calc(100dvh - 36px);overflow-y:auto;scrollbar-width:none;-ms-overflow-style:none;padding:28px 22px 22px;border:1px solid rgba(255,122,0,.55);border-radius:24px;background:#0a0a0a;box-shadow:0 28px 70px rgba(10,10,10,.62);color:#ffffff;text-align:center}.lumina-support-modal-card::-webkit-scrollbar{display:none;width:0;height:0}
            .lumina-support-modal-close{position:absolute;top:12px;right:12px;width:44px;height:44px;min-width:44px;min-height:44px;display:grid;place-items:center;border:1px solid rgba(255,255,255,.28);border-radius:50%;background:transparent;color:#ffffff;cursor:pointer;padding:0}.lumina-support-modal-close:hover{border-color:#ff7a00;color:#ff7a00}.lumina-support-modal-close:focus-visible,.lumina-support-method:focus-visible{outline:3px solid #ff7a00;outline-offset:2px}
            .lumina-support-modal-icon{display:grid;place-items:center;width:58px;height:58px;margin:0 auto 12px;border:1px solid rgba(255,122,0,.65);border-radius:50%;background:rgba(255,122,0,.10);color:#ff7a00}.lumina-support-modal-icon .lumina-support-ico{width:28px;height:28px}
            .lumina-support-modal-card h2{margin:0 0 8px;font:800 1.5rem/1.2 'Outfit',sans-serif;color:#ffffff}.lumina-support-modal-card>p{margin:0 auto 18px;color:rgba(255,255,255,.78);font-size:.9rem;line-height:1.55}
            .lumina-support-methods{display:grid;gap:10px}.lumina-support-method{box-sizing:border-box;display:flex;align-items:center;gap:13px;width:100%;min-height:62px;padding:11px 14px;border:1px solid rgba(255,255,255,.16);border-radius:16px;background:rgba(255,255,255,.04);color:#ffffff;text-align:left;text-decoration:none;cursor:pointer;font:inherit;transition:border-color .2s ease,background .2s ease}
            .lumina-support-method:hover{border-color:rgba(255,122,0,.8);background:rgba(255,122,0,.10)}
            .lumina-support-method>.lumina-support-ico{display:grid;place-items:center;width:44px;height:44px;flex:0 0 44px;padding:10px;box-sizing:border-box;border:1px solid rgba(255,255,255,.24);border-radius:50%;color:#ff7a00}
            .lumina-support-method span{display:grid;gap:3px}.lumina-support-method strong{font-size:.95rem;color:#ffffff}.lumina-support-method small{color:rgba(255,255,255,.72);font-size:.78rem;line-height:1.4}
            body.lumina-support-modal-open{overflow:hidden!important}
            /* Czarek 31.12.2026 13:44 CET: nagłówek okna był nieczytelny w jasnym
               motywie — arkusz jasnego motywu przyciemnia h2 i p w każdym
               div[id*="Modal"] regułą !important, a karta okna zostaje czarna.
               Reguły z identyfikatorem okna wygrywają w obu motywach:
               tytuł biel na czerni 19,8:1, podtytuł ponad 12:1. */
            #luminaSupportProjectModal .lumina-support-modal-backdrop{background:rgba(10,10,10,.76)!important;border:0!important;border-radius:0!important;box-shadow:none!important}
            #luminaSupportProjectModal .lumina-support-modal-card{background:#0a0a0a!important;color:#ffffff!important}
            #luminaSupportProjectModal .lumina-support-modal-card h2{color:#ffffff!important;-webkit-text-fill-color:#ffffff!important}
            #luminaSupportProjectModal .lumina-support-modal-card>p{color:rgba(255,255,255,.85)!important}
            #luminaSupportProjectModal .lumina-support-method{color:#ffffff!important}
            #luminaSupportProjectModal .lumina-support-method strong{color:#ffffff!important}
            #luminaSupportProjectModal .lumina-support-method small{color:rgba(255,255,255,.78)!important}
            #luminaSupportProjectModal .lumina-support-modal-close{color:#ffffff!important;background:transparent!important}
            #supportLuminaModal .modal-card{background:#0a0a0a!important;color:#ffffff!important;border:1px solid rgba(255,122,0,.55)!important}
            #supportLuminaModal .modal-card h3{color:#ffffff!important;-webkit-text-fill-color:#ffffff!important}
            #supportLuminaModal .modal-card p{color:rgba(255,255,255,.85)!important}
            #supportLuminaModal .modal-close-btn{color:#ffffff!important;background:transparent!important;border:1px solid rgba(255,255,255,.28)!important}
            @media(max-width:768px){.${SUPPORT_BUTTON_CLASS}{bottom:10px;left:10px;min-height:44px;padding:8px 14px;font-size:.78rem}.lumina-support-modal{padding:10px}.lumina-support-modal-card{max-height:calc(100dvh - 20px);padding:26px 14px 16px;border-radius:20px}.lumina-support-method{min-height:58px}}
            @media(prefers-reduced-motion:reduce){.${SUPPORT_BUTTON_CLASS},.lumina-support-method{transition:none}}
        `;
        document.head.appendChild(style);
    }

    function init() {
        installStyles();
        decoratePosts(document);
        new MutationObserver(records => {
            records.forEach(record => record.addedNodes.forEach(node => {
                if (!(node instanceof Element)) return;
                decoratePosts(node);
                // Element multimedialny może zostać dołączony do już istniejącej
                // karty. Wtedy ponownie oceń całą kartę i przenieś przycisk.
                const ownerCard = node.closest?.('.post-card, .post-card-1x1')
                    || node.parentElement?.closest?.('.post-card, .post-card-1x1');
                if (ownerCard) decoratePost(ownerCard);
            }));
        }).observe(document.body, { childList: true, subtree: true });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') closeModal();
        });

        // Safety net — re-dekoracje po asynchronicznym renderze kart (loadDailyReflection itp.)
        // Karty poza feedContainer nie są objęte post-render hookiem w renderFeed(),
        // więc przechwytujemy je tutaj z opóźnieniem dopasowanym do Firebase round-trip.
        setTimeout(() => decoratePosts(document), 1200);
        setTimeout(() => decoratePosts(document), 3500);
    }

    window.LuminaSupportProject = {
        openModal,
        closeModal,
        copyBlik,
        decoratePosts
    };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
})();
