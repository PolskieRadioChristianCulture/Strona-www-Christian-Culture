(function () {
    'use strict';
    function setupChatAppearance() {
        const more = document.getElementById('btnChatHeaderMore');
        const modal = document.getElementById('directMessagesModal');
        if (!more || !modal) return;
        function setExpanded(expanded) {
            if (expanded) modal.dataset.lumiMoreOpen = 'true';
            else delete modal.dataset.lumiMoreOpen;
            more.setAttribute('aria-expanded', String(expanded));
        }
        more.addEventListener('click', () => setExpanded(modal.dataset.lumiMoreOpen !== 'true'));
        const publicShortcut = document.getElementById('btnLumiPublicChat');
        publicShortcut?.addEventListener('click', () => {
            setExpanded(false);
            window.switchMessengerMainTab?.('public');
        });
        new MutationObserver(() => {
            if (!modal.classList.contains('open')) setExpanded(false);
        }).observe(modal, { attributes: true, attributeFilter: ['class'] });
        document.addEventListener('keydown', event => {
            if (event.key !== 'Escape' || modal.dataset.lumiMoreOpen !== 'true' ||
                document.querySelector('#chatSettingsModal.open, #lumiMoreRooms[open]')) return;
            event.preventDefault();
            event.stopImmediatePropagation();
            setExpanded(false);
            more.focus();
        }, true);
    }
    let installPrompt = null;
    window.addEventListener('beforeinstallprompt', event => {
        event.preventDefault(); installPrompt = event;
        const btn = document.getElementById('lumiInstall');
        if (btn) btn.textContent = 'Zainstaluj LUMI MESS';
    });
    function setup() {
        setupChatAppearance();
        const open = document.getElementById('lumiOpen');
        const install = document.getElementById('lumiInstall');
        const status = document.getElementById('lumiInstallStatus');
        if (!open || !install || !status) return;
        const installed = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
        function updateAccount() {
            const user = window.LuminaDB?.getCurrentUser?.();
            const member = Boolean(user && !user.isAnonymous);
            const login = document.getElementById('lumiLogin');
            const settings = document.getElementById('lumiSettings');
            if (login) login.hidden = member;
            if (settings) settings.hidden = !member;
            if (document.getElementById('lumiLanding')?.classList.contains('lumi-dashboard')) {
                const label = open.querySelector('span');
                if (label) label.textContent = 'Czat ogólny';
            } else open.textContent = member ? 'Otwórz moje rozmowy' : 'Otwórz komunikator';
        }
        function updateInstalled() {
            if (installed()) { install.hidden = true; status.textContent = 'LUMI uruchomione jako aplikacja.'; }
        }
        function openChat() {
            if (typeof window.openDirectMessagesModal === 'function') {
                window.CCGlobalChat?.close?.();
                window.openDirectMessagesModal('public');
                document.getElementById('btnChatHeaderMore')?.focus({ preventScroll: true });
                return;
            }
            status.textContent = 'Komunikator jeszcze się ładuje. Spróbuj ponownie za chwilę.';
        }
        open.addEventListener('click', openChat);
        open.disabled = false;
        document.addEventListener('click', event => {
            if (!event.target.closest?.('#ccChatFabBtn')) return;
            event.preventDefault();
            event.stopPropagation();
            openChat();
        }, true);
        const settings = document.getElementById('lumiSettings');
        if (settings) {
            settings.addEventListener('click', () => {
                if (typeof window.openChatSettingsModal === 'function') {
                    window.openChatSettingsModal();
                } else if (typeof window.openDirectMessagesModal === 'function') {
                    window.openDirectMessagesModal('private');
                }
            });
        }
        install.addEventListener('click', async () => {
            if (!installPrompt) {
                const help = document.getElementById('lumiInstallHelp');
                if (help) { help.open = true; help.scrollIntoView?.({block:'nearest'}); }
                return;
            }
            const prompt = installPrompt; installPrompt = null; install.disabled = true;
            try {
                await prompt.prompt();
                const choice = await prompt.userChoice;
                status.textContent = choice.outcome === 'accepted' ? 'Przeglądarka przyjęła instalację LUMI.' : 'Instalacja anulowana. Możesz nadal korzystać z przeglądarki.';
            } catch { status.textContent = 'Skorzystaj z instalacji w menu przeglądarki.'; }
            finally { install.disabled = false; install.textContent = 'Dodaj LUMI do urządzenia'; }
        });
        window.addEventListener('appinstalled', () => {
            installPrompt = null; install.hidden = true; status.textContent = 'LUMI MESS jest zainstalowany.';
        });
        // Reuse the existing push worker; no new scope, cache purge or push consent.
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/firebase-messaging-sw.js?v=4.1.6_20260914_fullsync', {scope:'/', updateViaCache:'none'}).catch(() => {
                status.textContent = 'Nie udało się przygotować aplikacji. Komunikator pozostaje dostępny w przeglądarce.';
            });
        }
        updateInstalled();
        updateAccount();
        window.addEventListener('lumina-auth-state', updateAccount);
        setupIntro();
        // @007 (L0 30.11.2026): klawiatura bez „skakania” — jedna aktualizacja na klatkę, bez drobnych drgań,
        // a tryb kompaktowy z histerezą (wcześniej przełączał się w kółko przy ~500 px i przesuwał pole pisania).
        const viewport = window.visualViewport;
        const rootEl = document.documentElement;
        let lastH = -1, lastTop = -1, frame = 0;
        const syncViewport = () => {
            frame = 0;
            if (!viewport || Math.abs(viewport.scale - 1) > 0.02) return;
            const h = Math.round(viewport.height);
            const top = Math.max(0, Math.round(viewport.offsetTop));
            if (Math.abs(h - lastH) >= 2) { lastH = h; rootEl.style.setProperty('--lumi-viewport-height', `${h}px`); }
            if (Math.abs(top - lastTop) >= 2) { lastTop = top; rootEl.style.setProperty('--lumi-viewport-top', `${top}px`); }
            const compact = rootEl.classList.contains('lumi-compact-viewport');
            if (!compact && h < 470) rootEl.classList.add('lumi-compact-viewport');
            else if (compact && h > 540) rootEl.classList.remove('lumi-compact-viewport');
        };
        const scheduleSync = () => {
            if (frame) return;
            frame = typeof window.requestAnimationFrame === 'function' ? window.requestAnimationFrame(syncViewport) : (syncViewport(), 0);
        };
        viewport?.addEventListener('resize', scheduleSync, { passive: true });
        viewport?.addEventListener('scroll', scheduleSync, { passive: true });
        window.addEventListener('resize', scheduleSync, { passive: true });
        syncViewport();
        if (new URLSearchParams(location.search).get('room') === 'public') {
            openChat();
            finishBootWhenReady();
        }
        setupNotificationCleanup();
        setupExclusiveViews();
        setupSettingsTidy();
        setupChatHeaderWhenReady();
    }
    // @007 (L0 30.11.2026, etap 1): asystentka i „Napisz post” nigdy nie są widoczne naraz
    // (wcześniej pod polem asystentki wyciekał formularz Tablicy).
    function setupExclusiveViews() {
        const ids = ['messengerPostView', 'messengerAssistantView'];
        const shown = el => el && getComputedStyle(el).display !== 'none';
        const hide = el => {
            el.style.setProperty('display', 'none', 'important');
            el.classList.remove('cc-asst-active');
        };
        const watch = () => {
            const els = ids.map(id => document.getElementById(id));
            if (els.some(e => !e) || typeof MutationObserver !== 'function') return false;
            els.forEach((el, i) => {
                new MutationObserver(() => {
                    const other = els[1 - i];
                    if (shown(el) && shown(other)) hide(other);
                }).observe(el, { attributes: true, attributeFilter: ['style', 'class'] });
            });
            return true;
        };
        let tries = 0;
        const retry = () => { if (!watch() && tries++ < 40 && typeof setTimeout === 'function') setTimeout(retry, 250); };
        retry();
    }
    // @007 (etap 1): ustawienia — „Zalogowano jako” i „Wyloguj” od razu pod kartą konta,
    // bez „Otwórz w nowej karcie” (to już komunikator), zdjęcie konta zamiast logo LUMINA.
    function tidySettings() {
        const modal = document.getElementById('chatSettingsModal');
        const card = document.getElementById('chatSettingsProfileCard');
        const logoutBtn = document.getElementById('btnChatSettingsLogout');
        if (!modal || !card || !logoutBtn) return;
        const logoutBox = logoutBtn.parentElement;
        if (logoutBox && card.nextElementSibling !== logoutBox && logoutBox.parentElement === card.parentElement) {
            card.after(logoutBox);
            logoutBox.style.marginBottom = '16px';
        }
        const newTab = [...modal.querySelectorAll('a')].find(a => /nowej karcie/i.test(a.textContent || ''));
        if (newTab && newTab.parentElement) newTab.parentElement.classList.add('lumi-hide-in-app');
        const user = window.LuminaDB?.getCurrentUser?.();
        const member = Boolean(user && !user.isAnonymous);
        const role = document.getElementById('chatSettingsRole');
        const name = document.getElementById('chatSettingsName')?.textContent?.trim();
        if (role && member && name) {
            role.textContent = `Zalogowano jako: ${name}`;
            role.style.color = '#047857';
        }
        const avatar = document.getElementById('chatSettingsAvatar');
        if (avatar && member && /lumina_icon\.jpg$/.test(avatar.getAttribute('src') || '') && user.photoURL) {
            avatar.src = user.photoURL;
        }
    }
    function setupSettingsTidy() {
        const wrap = () => {
            const orig = window.openChatSettingsModal;
            if (typeof orig !== 'function' || orig.__lumiTidy) return typeof orig === 'function';
            const wrapped = function () { const r = orig.apply(this, arguments); try { tidySettings(); } catch (_) {} return r; };
            wrapped.__lumiTidy = true;
            window.openChatSettingsModal = wrapped;
            return true;
        };
        let tries = 0;
        const retry = () => { if (!wrap() && tries++ < 40 && typeof setTimeout === 'function') setTimeout(retry, 250); };
        retry();
    }
    // @007 (L0 30.11.2026, etap 3): „Ekran główny” (←) po lewej zamiast × i nazwa bieżącego pokoju pod „LUMI MESS”.
    const ROOM_NAMES = [
        ['messengerAssistantView', 'Asystentki CC'],
        ['messengerPostView', 'Napisz post'],
        ['messengerLiveView', 'Telewizja LIVE'],
        ['messengerGroupsView', 'Grupy i pokoje'],
        ['messengerPrivateView', 'Rozmowy prywatne'],
        ['messengerPublicView', 'Czat ogólny'],
    ];
    function currentRoomName() {
        for (const [id, name] of ROOM_NAMES) {
            const el = document.getElementById(id);
            if (el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0) return name;
        }
        return '';
    }
    function setupChatHeader() {
        const brand = document.querySelector('#directMessagesModal .chat-header-brand');
        const close = document.querySelector('#directMessagesModal .chat-header-actions .chat-close-btn');
        if (!brand || !close) return false;
        if (!brand.querySelector('.lumi-home-btn')) {
            const home = document.createElement('button');
            home.type = 'button';
            home.className = 'lumi-home-btn';
            home.setAttribute('aria-label', 'Ekran główny LUMI MESS');
            home.title = 'Ekran główny';
            home.innerHTML = '<i class="fa-solid fa-arrow-left" aria-hidden="true"></i>';
            home.addEventListener('click', () => close.click());
            brand.prepend(home);
            close.style.setProperty('display', 'none', 'important');
        }
        const sub = document.querySelector('#directMessagesModal .chat-header-sub');
        if (sub) {
            let label = sub.querySelector('.lumi-room-name');
            if (!label) {
                label = document.createElement('span');
                label.className = 'lumi-room-name';
                [...sub.childNodes].forEach(n => { if (n.nodeType === 3) n.remove(); });
                sub.append(label);
            }
            const update = () => {
                const name = currentRoomName();
                const text = name ? ` ${name}` : ' Na żywo w Chrystusie';
                if (label.textContent !== text) label.textContent = text;
            };
            update();
            const modal = document.getElementById('directMessagesModal');
            if (modal && typeof MutationObserver === 'function') {
                let frame = 0;
                new MutationObserver(() => {
                    if (frame) return;
                    frame = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(() => { frame = 0; update(); }) : (update(), 0);
                }).observe(modal, { attributes: true, subtree: true, attributeFilter: ['style', 'class'] });
            }
        }
        return true;
    }
    function setupChatHeaderWhenReady() {
        let tries = 0;
        const retry = () => { if (!setupChatHeader() && tries++ < 40 && typeof setTimeout === 'function') setTimeout(retry, 250); };
        retry();
    }
    // @007 (L0 30.11.2026): ekran startowy z logo znika dopiero, gdy czat ogólny jest otwarty i ma wiadomości.
    function finishBoot() {
        const root = document.documentElement;
        const boot = document.getElementById('lumiBoot');
        if (!root.classList.contains('lumi-booting')) return;
        if (!boot) { root.classList.remove('lumi-booting'); return; }
        boot.classList.add('is-done');
        const done = () => root.classList.remove('lumi-booting');
        if (typeof setTimeout === 'function') setTimeout(done, 320); else done();
    }
    function finishBootWhenReady() {
        if (!document.documentElement.classList.contains('lumi-booting') || typeof setTimeout !== 'function') return;
        const started = Date.now();
        let openedAt = 0, lastTry = 0;
        const check = () => {
            const modal = document.getElementById('directMessagesModal');
            const open = modal && modal.classList.contains('open');
            if (open && !openedAt) openedAt = Date.now();
            const box = document.getElementById('publicChatMessagesBox');
            const hasMessages = box && box.querySelector('[data-message-id], .lumina-msg, .chat-message, .message-row, .msg-row, .lumina-msg-text-body');
            const waited = openedAt ? Date.now() - openedAt : 0;
            if ((open && (hasMessages || waited > 2500)) || Date.now() - started > 8000) { finishBoot(); return; }
            // Silnik czatu mógł nie być gotowy przy pierwszej próbie — ponów otwarcie czatu ogólnego (co 1 s).
            if (!open && typeof window.openDirectMessagesModal === 'function' && Date.now() - lastTry > 1000) {
                lastTry = Date.now();
                window.CCGlobalChat?.close?.();
                window.openDirectMessagesModal('public');
            }
            setTimeout(check, 120);
        };
        check();
    }
    // @007 (L0 30.11.2026): otwarty komunikator = czat ogólny przeczytany — zbiorcze powiadomienie znika z belki.
    const PUBLIC_TAGS = ['lumina-public-chat', 'lumina-mention-public'];
    function clearPublicChatNotifications() {
        if (document.visibilityState !== 'visible' || !('serviceWorker' in navigator)) return;
        if (!document.getElementById('directMessagesModal')?.classList.contains('open')) return;
        navigator.serviceWorker.getRegistration('/').then(reg => {
            if (!reg || !reg.getNotifications) return;
            return Promise.all(PUBLIC_TAGS.map(tag => reg.getNotifications({ tag }).then(list => list.forEach(n => n.close()))));
        }).catch(() => {});
    }
    function setupNotificationCleanup() {
        document.addEventListener('visibilitychange', clearPublicChatNotifications);
        window.addEventListener('focus', clearPublicChatNotifications);
        if (typeof setTimeout === 'function') setTimeout(clearPublicChatNotifications, 2500);
    }
    function setupIntro() {
        const overlay = document.getElementById('lumiIntroOverlay');
        const video = document.getElementById('lumiIntroVideo');
        const skipBtn = document.getElementById('lumiIntroSkip');
        const soundBtn = document.getElementById('lumiIntroSound');
        const soundIcon = document.getElementById('lumiIntroSoundIcon');
        const soundText = document.getElementById('lumiIntroSoundText');
        const progressBar = document.getElementById('lumiIntroProgressBar');
        const replayBtn = document.getElementById('lumiReplayIntro');
        if (!overlay || !video) return;
        if (new URLSearchParams(window.location.search).get('embed') === '1') {
            overlay.hidden = true;
            try { video.pause(); } catch (_) {}
            return;
        }

        let isDismissed = false;

        function updateSoundUI(muted) {
            if (soundIcon) soundIcon.textContent = muted ? '🔇' : '🔊';
            if (soundText) soundText.textContent = muted ? 'Włącz dźwięk' : 'Wycisz';
            if (soundBtn) soundBtn.setAttribute('aria-label', muted ? 'Włącz dźwięk' : 'Wycisz');
        }

        function dismissIntro() {
            if (isDismissed) return;
            isDismissed = true;
            overlay.classList.add('fade-out');
            try { video.pause(); } catch (_) {}
            setTimeout(() => {
                overlay.hidden = true;
            }, 750);
        }

        function isPortraitMobile() {
            try {
                return window.matchMedia && window.matchMedia('(orientation: portrait) and (max-width: 900px)').matches;
            } catch (_) {
                return false;
            }
        }

        function resolveIntroSources() {
            const isMobile = isPortraitMobile();
            const targetSrc = isMobile ? '/images/chat/lumi-intro-mobile.mp4' : '/images/chat/lumi-intro.mp4';
            const targetPoster = isMobile ? '/images/chat/lumi-intro-mobile-poster.webp' : '/images/chat/lumi-intro-poster.webp';
            if (video.getAttribute('poster') !== targetPoster) video.setAttribute('poster', targetPoster);
            const current = video.currentSrc || video.src || '';
            if (!current.includes(targetSrc)) {
                video.src = targetSrc;
                try { video.load(); } catch (_) {}
            }
        }

        function playIntro(withAudio) {
            isDismissed = false;
            overlay.hidden = false;
            overlay.classList.remove('fade-out');
            if (progressBar) progressBar.style.width = '0%';
            resolveIntroSources();
            try { video.currentTime = 0; } catch (_) {}
            video.muted = !withAudio;
            updateSoundUI(video.muted);
            const promise = video.play();
            if (promise && typeof promise.catch === 'function') {
                promise.catch(() => {
                    video.muted = true;
                    updateSoundUI(true);
                    video.play().catch(() => {});
                });
            }
        }

        if (skipBtn) {
            skipBtn.addEventListener('click', e => {
                e.stopPropagation();
                dismissIntro();
            });
        }

        if (soundBtn) {
            soundBtn.addEventListener('click', e => {
                e.stopPropagation();
                video.muted = !video.muted;
                updateSoundUI(video.muted);
            });
        }

        video.addEventListener('timeupdate', () => {
            if (progressBar && video.duration) {
                const pct = Math.min(100, (video.currentTime / video.duration) * 100);
                progressBar.style.width = pct + '%';
            }
        });

        video.addEventListener('ended', () => {
            if (progressBar) progressBar.style.width = '100%';
            dismissIntro();
        });

        overlay.addEventListener('click', e => {
            if (e.target === overlay || e.target.classList.contains('lumi-intro-video-wrap')) {
                dismissIntro();
            }
        });

        document.addEventListener('keydown', e => {
            if (!overlay.hidden && !isDismissed && (e.key === 'Escape' || e.key === ' ')) {
                dismissIntro();
            }
        });

        function hasSeenIntroToday() {
            try {
                return /(?:^|;\s*)lumi_intro_seen=1/.test(document.cookie);
            } catch (_) {
                return false;
            }
        }

        function markIntroSeenToday() {
            try {
                const now = new Date();
                const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
                const maxAge = Math.max(300, Math.floor((midnight.getTime() - now.getTime()) / 1000));
                document.cookie = `lumi_intro_seen=1; path=/; max-age=${maxAge}; SameSite=Lax`;
            } catch (_) {}
        }

        if (replayBtn) {
            replayBtn.addEventListener('click', () => {
                markIntroSeenToday();
                playIntro(true);
            });
        }

        const forceIntro = window.location.search.includes('intro=1') || window.location.hash === '#intro';
        const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReducedMotion || (!forceIntro && (hasSeenIntroToday() || document.getElementById('lumiLanding')?.classList.contains('lumi-dashboard')))) {
            overlay.hidden = true;
            overlay.classList.add('fade-out');
        } else {
            markIntroSeenToday();
            playIntro(false);
        }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup);
    else setup();
})();
