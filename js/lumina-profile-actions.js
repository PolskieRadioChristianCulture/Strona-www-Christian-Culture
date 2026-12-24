/* Shared profile actions: preserve original controls/handlers; never change authorization. */
(function () {
    'use strict';
    const mobile = window.matchMedia('(max-width: 768px)');
    const records = new WeakMap();
    const utilitySelector = '.btn-video-avatar-badge, .btn-lumina-replace-floating';
    let pending = false;

    function labelFor(control) {
        return control.getAttribute('aria-label') || control.getAttribute('title') ||
            control.textContent.replace(/\s+/g, ' ').trim() || 'Opcje profilu';
    }

    function update(bar) {
        let state = records.get(bar);
        if (!state) {
            const more = document.createElement('details');
            more.className = 'profile-actions-more';
            const summary = document.createElement('summary');
            summary.setAttribute('aria-label', 'Więcej działań profilu');
            summary.title = 'Więcej działań profilu';
            summary.innerHTML = '<span aria-hidden="true">⋮</span><span class="profile-action-label">Więcej</span>';
            const panel = document.createElement('div');
            panel.className = 'profile-actions-panel';
            more.append(summary, panel);
            more.addEventListener('keydown', e => {
                if (e.key === 'Escape') { more.open = false; summary.focus(); }
            });
            more.addEventListener('click', e => {
                if (e.target.closest('button, a')) more.open = false;
            });
            state = { more, panel, controls: new Map() };
            records.set(bar, state);
            bar.append(more);
        }
        const candidates = [...bar.children].filter(e => e.matches('button, a'));
        const head = bar.closest('.profile-head-card, .profile-hero, .profile-head, .lumina-profile-head-card') || bar.parentElement;
        for (const wrap of head.querySelectorAll('.avatar-wrap, .head-avatar-wrapper, .profile-avatar-wrap, .hero-avatar-wrap')) {
            for (const control of wrap.querySelectorAll(utilitySelector)) {
                control.classList.add('profile-avatar-utility');
                // The media scanner must retain its original host identity after moving its button.
                if (control.matches('.btn-lumina-replace-floating')) {
                    wrap.querySelectorAll('img').forEach(img => { img.dataset.hasReplacerBtn = 'true'; });
                }
                candidates.push(control);
            }
        }
        for (const control of candidates) {
            if (state.controls.has(control)) continue;
            const label = labelFor(control);
            if (!control.hasAttribute('aria-label')) control.setAttribute('aria-label', label);
            if (!control.hasAttribute('title')) control.title = label;
            const marker = document.createComment('profile-action-position');
            if (control.classList.contains('profile-avatar-utility')) bar.insertBefore(marker, state.more);
            else control.before(marker);
            if (!control.querySelector('.btn-text, .profile-action-label')) {
                const words = [...control.childNodes].filter(node => node.nodeType === 3 && node.textContent.trim());
                for (const node of words) {
                    const text = document.createElement('span');
                    text.className = 'btn-text';
                    node.before(text);
                    text.append(node);
                }
                if (!words.length && !control.querySelector('span')) {
                    const text = document.createElement('span');
                    text.className = 'profile-action-label';
                    text.textContent = label;
                    control.append(text);
                }
            }
            state.controls.set(control, marker);
            control.addEventListener('click', () => { state.more.open = false; });
        }
        for (const [control, marker] of state.controls) {
            if (!control.isConnected) { marker.remove(); state.controls.delete(control); continue; }
            // Account deletion remains directly discoverable, never tucked into More.
            const essential = control.matches('#followBtn, #sendMessageBtn, #btnHeaderDeleteProfile, .btn-action-primary, .btn-action-share, .btn-action-delete, .btn-action-admin-delete') ||
                /obserwuj|wiadomość|napisz|polecaj profil|udostępnij profil|usuń profil|usuń konto/i.test(labelFor(control));
            const extra = control.classList.contains('profile-avatar-utility') || (mobile.matches && !essential);
            if (extra && control.parentElement !== state.panel) state.panel.append(control);
            if (!extra && control.previousSibling !== marker) marker.after(control);
        }
        state.more.hidden = state.panel.children.length === 0;
        bar.classList.add('profile-actions-compact');
    }

    // Facebook nie pokazuje ujemnych zer przy imieniu: „Dopasowanie: 0%”
    // w nagłówku profilu ukrywamy (wyjaśnienie dopasowania zostaje w szczegółach).
    function hideZeroMatch() {
        document.querySelectorAll('#userMatchEl, .head-user-tagline > span, .profile-meta-row > span').forEach(el => {
            if (/Dopasowanie:\s*0%/.test(el.textContent || '')) {
                el.style.display = 'none';
                el.setAttribute('aria-hidden', 'true');
            }
        });
    }
    // Strażnik przewijania (Prezes, 2026-12-24: profil „wcale się nie przewija”).
    // Moduły (menu boczne, czat, kreator profilu) zakładają inline overflow:hidden
    // na html/body przy otwarciu okna; po zamknięciu blokada potrafiła zostać.
    // Gdy żadne okno nie jest faktycznie otwarte i widoczne, zdejmujemy blokadę.
    function isVisible(el) {
        if (!el || el.hidden) return false;
        const style = getComputedStyle(el);
        return style.display !== 'none' && style.visibility !== 'hidden' &&
            style.opacity !== '0' && el.getClientRects().length > 0;
    }
    function hasOpenOverlay() {
        // Sama klasa blokady (np. cc-lumi-mess-open) nie dowodzi otwartego okna:
        // po zamknięciu czatu potrafiła zostać i blokować profil na stałe.
        // Liczymy wyłącznie faktycznie otwarte i widoczne nakładki.
        const openSelectors = [
            'dialog[open]', '.lob-backdrop', '#ccOmniOverlay.cc-open',
            '#ccGlobalChatOverlay.is-open', '.cc-chat-drawer-overlay.is-open',
            '#ccUnifiedChatHost:not([hidden])', '.lumina-support-modal:not([hidden])',
            '.lumina-replacer-overlay.active', '.modal-overlay.open',
            '.lumina-modal-overlay:not([hidden])'
        ].join(', ');
        return [...document.querySelectorAll(openSelectors)].some(isVisible);
    }
    let releasingLock = false;
    let lockObserver = null;
    function observeLocks() {
        if (!lockObserver) return;
        lockObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
        if (document.body) lockObserver.observe(document.body, { attributes: true, attributeFilter: ['class', 'style'] });
    }
    function releaseScrollLock() {
        if (releasingLock || !document.body || hasOpenOverlay()) return;
        releasingLock = true;
        if (lockObserver) lockObserver.disconnect();
        try {
            const lockClasses = [
                'cc-chat-scroll-lock', 'cc-fab-touch-dragging', 'cc-lumi-mess-open',
                'modal-open', 'lightbox-open', 'lumina-support-modal-open'
            ];
            for (const el of [document.documentElement, document.body]) {
                if (!el) continue;
                for (const cls of lockClasses) {
                    if (el.classList.contains(cls)) el.classList.remove(cls);
                }
                if (!el.style) continue;
                if (el.style.overflow === 'hidden') el.style.overflow = '';
                for (const prop of ['overflow-x', 'overflow-y']) {
                    if (el.style.getPropertyValue(prop) === 'hidden') el.style.removeProperty(prop);
                }
                // Klasyczna blokada modalna: body position:fixed + top/width.
                if (el.style.position === 'fixed') {
                    for (const prop of ['position', 'top', 'left', 'right', 'width']) {
                        el.style.removeProperty(prop);
                    }
                }
                for (const prop of ['height', 'max-height']) {
                    const value = el.style.getPropertyValue(prop);
                    if (value === '100%' || value === '100vh' || value === '100dvh') {
                        el.style.removeProperty(prop);
                    }
                }
            }
        } finally {
            observeLocks();
            releasingLock = false;
        }
    }
    function refresh() {
        pending = false;
        releaseScrollLock();
        hideZeroMatch();
        document.querySelectorAll('body.lumina-profile-standard .head-actions, body.lumina-profile-standard .hero-actions').forEach(update);
    }
    function schedule() {
        if (!pending) { pending = true; requestAnimationFrame(refresh); }
    }
    function init() {
        if (!document.body) return;
        if (!document.body.classList.contains('lumina-profile-standard')) {
            // Historyczne pliki profili mają ten sam kontener; brak klasy nie
            // może wyłączać wspólnego standardu ani strażnika przewijania.
            if (!document.querySelector('.profile-container, #profilePublicView')) return;
            document.body.classList.add('lumina-profile-standard');
        }
        refresh();
        new MutationObserver(changes => {
            if (changes.some(change => [...change.addedNodes].some(node => node.nodeType === 1 &&
                (node.matches('button, a, .head-actions, .hero-actions') || node.querySelector(utilitySelector + ', .head-actions, .hero-actions'))))) schedule();
        }).observe(document.body, { childList: true, subtree: true });
        // Moduł globalny może założyć blokadę w dowolnej chwili po starcie:
        // obserwujemy klasy i style html/body (bez pętli zwrotnej dzięki disconnect/observe).
        lockObserver = new MutationObserver(() => releaseScrollLock());
        observeLocks();
        mobile.addEventListener('change', schedule);
        // Blokada mogła zostać założona po starcie strony albo wrócić z kartą
        // z pamięci podręcznej przeglądarki (bfcache) — sprawdzaj okresowo,
        // przy powrocie na stronę i tuż przed dotykiem.
        if (typeof setInterval === 'function') setInterval(releaseScrollLock, 1000);
        document.addEventListener('touchstart', releaseScrollLock, { passive: true, capture: true });
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) releaseScrollLock();
        });
        window.addEventListener('pageshow', releaseScrollLock);
        window.addEventListener('focus', releaseScrollLock);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
})();
