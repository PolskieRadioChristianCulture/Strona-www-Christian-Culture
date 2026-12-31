function googleTranslateElementInit() {
            if (window.CCHomeLanguage && window.CCHomeLanguage.get() === 'en') {
                new google.translate.TranslateElement({
                    pageLanguage: 'pl',
                    includedLanguages: 'en,pl',
                    layout: google.translate.TranslateElement.InlineLayout.SIMPLE,
                    autoDisplay: false
                }, 'google_translate_element');
            }
        }

        document.addEventListener('DOMContentLoaded', () => {
            const langBtn = document.getElementById('shortcutLangRow');
            const english = window.CCHomeLanguage.get() === 'en';
            const langToggleText = document.getElementById('langToggleText');
            if (langBtn) {
                langBtn.title = english ? 'Switch to Polish' : 'Switch to English';
                if (langToggleText) langToggleText.textContent = english ? 'Switch to Polish' : 'Zmień na angielski';
                const chooseLanguage = () => window.ccSetLanguage(english ? 'pl' : 'en');
                langBtn.addEventListener('click', chooseLanguage);
                langBtn.addEventListener('keydown', (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        chooseLanguage();
                    }
                });
            }

            // --- Expandable Quick Actions Controller (Pełnoekranowe MENU CC / CC Command Center) ---
            const actionsToggleBtn = document.getElementById("actionsToggleBtn");
            const actionsList = document.getElementById("actionsList");
            const actionsToggleIcon = document.getElementById("actionsToggleIcon");
            const actionsCloseBtn = document.getElementById("actionsCloseBtn");
            const menuCcSearchInput = document.getElementById("menuCcSearchInput");
            const menuCcSearchClear = document.getElementById("menuCcSearchClear");
            const menuCcNoResults = document.getElementById("menuCcNoResults");
            
            function openMenuCC() {
                if (!actionsList) return;
                actionsList.classList.add("open");
                if (actionsToggleBtn) actionsToggleBtn.classList.add("open");
                if (actionsToggleIcon) actionsToggleIcon.style.transform = "rotate(135deg)";
                actionsList.style.opacity = "1";
                actionsList.style.transform = "scale(1)";
                actionsList.style.pointerEvents = "auto";
                document.body.style.overflow = "hidden";
                const authDrop = document.getElementById("ccAuthDropdown");
                if (authDrop && authDrop.classList.contains("open")) {
                    authDrop.classList.remove("open");
                }
                if (menuCcSearchInput) {
                    setTimeout(() => {
                        menuCcSearchInput.focus();
                        menuCcSearchInput.select();
                    }, 120);
                }
            }

            function closeMenuCC() {
                if (!actionsList) return;
                actionsList.classList.remove("open");
                if (actionsToggleBtn) actionsToggleBtn.classList.remove("open");
                if (actionsToggleIcon) actionsToggleIcon.style.transform = "rotate(0deg)";
                actionsList.style.opacity = "0";
                actionsList.style.transform = "scale(0.98)";
                actionsList.style.pointerEvents = "none";
                document.body.style.overflow = "";
            }

            if (actionsToggleBtn && actionsList) {
                actionsToggleBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    if (actionsList.classList.contains("open")) {
                        closeMenuCC();
                    } else {
                        openMenuCC();
                    }
                });
            }

            if (actionsCloseBtn) {
                actionsCloseBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    closeMenuCC();
                });
            }

            // Close on ESC key & Ctrl+K / '/' shortcut
            document.addEventListener("keydown", (e) => {
                if (e.key === "Escape" && actionsList && actionsList.classList.contains("open")) {
                    closeMenuCC();
                } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === "k")) {
                    e.preventDefault();
                    if (actionsList && actionsList.classList.contains("open")) {
                        if (menuCcSearchInput) menuCcSearchInput.focus();
                    } else {
                        openMenuCC();
                    }
                } else if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
                    e.preventDefault();
                    openMenuCC();
                }
            });

            // Real-time Search in MENU CC
            function filterMenuCC(query) {
                const q = (query || "").trim().toLowerCase();
                const cards = actionsList ? actionsList.querySelectorAll(".cc-card") : [];
                const pills = actionsList ? actionsList.querySelectorAll(".strip-pill-card") : [];
                const cols = actionsList ? actionsList.querySelectorAll(".cc-col") : [];
                let totalMatches = 0;

                if (menuCcSearchClear) {
                    menuCcSearchClear.style.display = q ? "block" : "none";
                }

                if (!q) {
                    // Reset all
                    cards.forEach(card => card.classList.remove("hidden"));
                    pills.forEach(pill => pill.classList.remove("hidden"));
                    cols.forEach(col => {
                        col.classList.remove("hidden");
                        col.classList.remove("open");
                        const h = col.querySelector(".cc-col-header");
                        if (h) h.setAttribute("aria-expanded", "false");
                    });
                    if (menuCcNoResults) menuCcNoResults.style.display = "none";
                    return;
                }

                // Filter Quick Strip Pills
                pills.forEach(pill => {
                    const title = (pill.getAttribute("data-title") || pill.textContent).toLowerCase();
                    const kw = (pill.getAttribute("data-keywords") || "").toLowerCase();
                    const match = title.includes(q) || kw.includes(q);
                    pill.classList.toggle("hidden", !match);
                });

                // Filter Columns & Cards
                cols.forEach(col => {
                    const colCards = col.querySelectorAll(".cc-card");
                    let colMatches = 0;
                    colCards.forEach(card => {
                        const text = card.textContent.toLowerCase();
                        const kw = (card.getAttribute("data-keywords") || "").toLowerCase();
                        const match = text.includes(q) || kw.includes(q);
                        card.classList.toggle("hidden", !match);
                        if (match) {
                            colMatches++;
                            totalMatches++;
                        }
                    });

                    const h = col.querySelector(".cc-col-header");
                    if (colMatches > 0) {
                        col.classList.remove("hidden");
                        col.classList.add("open");
                        if (h) h.setAttribute("aria-expanded", "true");
                    } else {
                        col.classList.add("hidden");
                        col.classList.remove("open");
                        if (h) h.setAttribute("aria-expanded", "false");
                    }
                });

                if (menuCcNoResults) {
                    menuCcNoResults.style.display = totalMatches === 0 ? "block" : "none";
                }
            }

            if (menuCcSearchInput) {
                menuCcSearchInput.addEventListener("input", (e) => {
                    filterMenuCC(e.target.value);
                });
            }

            // Integracja MENU CC z główną wyszukiwarką Christian Culture (2026-12-14):
            // podpowiedzi z tego samego katalogu /szukaj/catalog.json, Enter -> /wyszukiwarka?q=...
            (function initMenuCcOmniSearch() {
                const box = document.getElementById("menuCcSuggestions");
                if (!menuCcSearchInput || !box) return;
                let catalog = null, loading = null, timer = null;
                const norm = (s) => (s || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l");
                const esc = (s) => (s || "").toString().replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
                function loadCatalog() {
                    if (catalog) return Promise.resolve(catalog);
                    if (!loading) {
                        loading = fetch("/szukaj/catalog.json", { credentials: "same-origin" })
                            .then((r) => (r.ok ? r.json() : Promise.reject(new Error("catalog"))))
                            .then((data) => { catalog = Array.isArray(data.items) ? data.items : []; return catalog; })
                            .catch(() => { catalog = []; return catalog; });
                    }
                    return loading;
                }
                function render(query, items) {
                    const q = query.trim();
                    if (!q) { box.classList.remove("open"); box.innerHTML = ""; return; }
                    const allUrl = "/wyszukiwarka?q=" + encodeURIComponent(q);
                    let html = '<div class="menu-cc-suggestions-title">Z głównej wyszukiwarki Christian Culture</div>';
                    if (items.length) {
                        html += items.map((it) =>
                            '<a class="menu-cc-suggestion" role="option" href="' + esc(it.url) + '">' +
                            '<i class="fa-solid fa-magnifying-glass"></i><span><b>' + esc(it.title) + '</b>' +
                            '<span>' + esc(it.category || "") + (it.description ? " — " + esc(it.description.slice(0, 110)) + "…" : "") + '</span></span></a>'
                        ).join("");
                    } else {
                        html += '<div class="menu-cc-suggestion"><i class="fa-solid fa-circle-question"></i><span><b>Brak podpowiedzi dla „' + esc(q) + '”</b><span>Pełna wyszukiwarka sprawdzi też wersety i archiwum.</span></span></div>';
                    }
                    html += '<a class="menu-cc-suggestions-all" href="' + allUrl + '">Szukaj w całej wyszukiwarce Christian Culture →</a>';
                    box.innerHTML = html;
                    box.classList.add("open");
                }
                function suggest(query) {
                    const q = norm(query.trim());
                    if (q.length < 2) { render("", []); return; }
                    loadCatalog().then((items) => {
                        if (norm(menuCcSearchInput.value.trim()) !== q) return;
                        const scored = [];
                        for (const it of items) {
                            const title = norm(it.title), tags = norm((it.tags || []).join(" ")), desc = norm(it.description);
                            let score = 0;
                            if (title.includes(q)) score += 5;
                            if (tags.includes(q)) score += 3;
                            if (desc.includes(q)) score += 1;
                            if (score && it.featured) score += 1;
                            if (score) scored.push({ it, score });
                        }
                        scored.sort((a, b) => b.score - a.score);
                        render(query, scored.slice(0, 6).map((s) => s.it));
                    });
                }
                menuCcSearchInput.addEventListener("focus", loadCatalog);
                menuCcSearchInput.addEventListener("input", (e) => {
                    clearTimeout(timer);
                    timer = setTimeout(() => suggest(e.target.value), 160);
                });
                menuCcSearchInput.addEventListener("keydown", (e) => {
                    const q = menuCcSearchInput.value.trim();
                    if (e.key === "Enter" && q) {
                        e.preventDefault();
                        window.location.href = "/wyszukiwarka?q=" + encodeURIComponent(q);
                    } else if (e.key === "Escape") {
                        box.classList.remove("open");
                    }
                });
                if (menuCcSearchClear) {
                    menuCcSearchClear.addEventListener("click", () => { box.classList.remove("open"); box.innerHTML = ""; });
                }
            })();

            if (menuCcSearchClear) {
                menuCcSearchClear.addEventListener("click", () => {
                    if (menuCcSearchInput) {
                        menuCcSearchInput.value = "";
                        filterMenuCC("");
                        menuCcSearchInput.focus();
                    }
                });
            }

            // Uniwersalny kontroler 5 Kafli (dla MENU CC oraz Lewego Panelu Bocznego #sideDrawer)
            const sideDrawer = document.getElementById("sideDrawer");
            const drawerOverlay = document.getElementById("drawerOverlay");

            document.querySelectorAll("#actionsList .cc-col, #sideDrawer .cc-col").forEach(col => {
                const header = col.querySelector(".cc-col-header");
                const banner = col.querySelector(".cc-col-banner");

                const toggleCol = (e) => {
                    // Nie zamykaj jeśli kliknięto wewnątrz spisu treści (w link karty)
                    if (e.target.closest(".cc-col-cards")) return;

                    const parent = col.closest("#actionsList") || col.closest("#sideDrawer");
                    const siblings = parent ? parent.querySelectorAll(".cc-col") : [];
                    const isOpen = col.classList.contains("open");

                    // Zamknij pozostałe kafle w tym samym panelu (akordeon)
                    siblings.forEach(other => {
                        if (other !== col) {
                            other.classList.remove("open");
                            const oh = other.querySelector(".cc-col-header");
                            if (oh) oh.setAttribute("aria-expanded", "false");
                        }
                    });

                    // Przełącz stan klikniętego kafla
                    col.classList.toggle("open", !isOpen);
                    if (header) header.setAttribute("aria-expanded", String(!isOpen));
                };

                if (header) {
                    header.setAttribute("role", "button");
                    header.setAttribute("tabindex", "0");
                    header.setAttribute("aria-expanded", "false");
                    header.addEventListener("click", toggleCol);
                    header.addEventListener("keydown", (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            toggleCol(e);
                        }
                    });
                }
                if (banner) {
                    banner.addEventListener("click", toggleCol);
                }
            });

            // Auto-close MENU CC on link click
            if (actionsList) {
                actionsList.querySelectorAll("a.cc-card, a.strip-pill-card").forEach(link => {
                    link.addEventListener("click", () => {
                        setTimeout(closeMenuCC, 150);
                    });
                });
            }

            // Auto-close Side Drawer on link click
            if (sideDrawer) {
                sideDrawer.querySelectorAll("a.cc-card, a.drawer-link").forEach(link => {
                    link.addEventListener("click", () => {
                        setTimeout(() => {
                            sideDrawer.classList.remove("active");
                            if (drawerOverlay) drawerOverlay.classList.remove("active");
                        }, 150);
                    });
                });
            }

            // Shortcuts integration triggers
            const shortcutSmsRow = document.getElementById("shortcutSmsRow");
            if (shortcutSmsRow) {
                shortcutSmsRow.addEventListener("click", () => {
                    closeMenuCC();
                    const modal = document.getElementById("smsModal");
                    if (modal) modal.style.display = "block";
                });
            }


            // Dynamic fail-safe cleanup for Google Translate top banner (only hides Google Translate bar, NEVER video/audio player iframes!)
            function cleanGoogleBanner() {
                document.querySelectorAll('iframe.goog-te-banner-frame, iframe[id*=":1.container"], .goog-te-banner-frame, iframe[src*="translate.google.com"], iframe[src*="translate.googleapis.com"]').forEach(iframe => {
                    iframe.style.setProperty('display', 'none', 'important');
                    iframe.style.setProperty('visibility', 'hidden', 'important');
                    iframe.style.setProperty('height', '0px', 'important');
                    iframe.style.setProperty('width', '0px', 'important');
                    iframe.style.setProperty('opacity', '0', 'important');
                });
                document.body.style.setProperty('top', '0px', 'important');
                document.body.style.setProperty('position', 'static', 'important');
                document.documentElement.style.setProperty('margin-top', '0px', 'important');
            }
            cleanGoogleBanner();
            if (window.CCHomeLanguage && window.CCHomeLanguage.get() === 'en') {
                setInterval(function() { if (!document.hidden) cleanGoogleBanner(); }, 1000);
            }
            document.addEventListener('visibilitychange', function() {
                document.documentElement.classList.toggle('cc-tab-hidden', document.hidden);
            });

            // --- Real-time Header Schedule Updater ---
            function updateHeaderSchedule() {
                const now = new Date();
                if (window.CC_RAMOWKA && typeof window.CC_RAMOWKA.getScheduleState === 'function') {
                    const state = window.CC_RAMOWKA.getScheduleState(now);
                    const titleLink = document.getElementById("headerCurrentLiveTitle");
                    if (titleLink) {
                        titleLink.textContent = state.title;
                        titleLink.href = state.url || "master";
                    }
                    const nextTime = document.getElementById("headerNextLiveTime");
                    if (nextTime) nextTime.textContent = state.next.time;
                    const nextTitle = document.getElementById("headerNextLiveTitle");
                    if (nextTitle) nextTitle.textContent = state.next.title;
                    const thirdTime = document.getElementById("headerThirdLiveTime");
                    if (thirdTime) thirdTime.textContent = state.third.time;
                    const thirdTitle = document.getElementById("headerThirdLiveTitle");
                    if (thirdTitle) thirdTitle.textContent = state.third.title;
                    return;
                }
                const hour = now.getHours();
                const min = now.getMinutes();
                const timeInMinutes = hour * 60 + min;
                const dayOfWeek = now.getDay(); // 0 = Niedziela, 5 = Piątek, 6 = Sobota
                const isWeekendNight = (dayOfWeek === 5 || dayOfWeek === 6 || dayOfWeek === 0);

                let title22 = "Apokalipsa: Księga Nadziei";
                let title22Full = "Apokalipsa: Księga Nadziei (Kurs Biblijny)";
                let url22 = "master";

                if (isWeekendNight) {
                    const baseStartDate = new Date(2026, 8, 18);
                    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                    const diffDays = Math.round((todayMidnight - baseStartDate) / 86400000);
                    const weeksElapsed = Math.floor(diffDays / 7);
                    let slot = (dayOfWeek === 5) ? 0 : (dayOfWeek === 6 ? 1 : 2);
                    let broadcastIdx = weeksElapsed * 3 + slot;
                    if (broadcastIdx < 0) broadcastIdx = 0;
                    const epNum = (broadcastIdx % 18) + 1;

                    title22 = "Randki & Małżeństwo (Odc. " + epNum + ")";
                    title22Full = "Randki & Małżeństwo • Roman Chałupka (Odc. " + epNum + ")";
                    url22 = "randki-malzenstwo";
                }

                let current = { title: "Instrumental Worship & Nocne Czuwanie", url: "master" };
                let next = { time: "06:00", title: "Zjednoczeni za Polskę" };
                let third = { time: "09:00", title: "Apokalipsa dzień po dniu" };

                // 08:00 - 08:52 (Studium Telewizyjne Pisma Świętego Poranek)
                if (timeInMinutes >= 8 * 60 && timeInMinutes < 8 * 60 + 52) {
                    current = { title: "Studium Telewizyjne Pisma Świętego", url: "master" };
                    next = { time: "09:00", title: "Apokalipsa dzień po dniu (Komentarz Dnia)" };
                    third = { time: "10:00", title: "Apokalipsa: Księga Nadziei (Kurs Biblijny)" };
                }
                // 06:00 - 08:00 (Zjednoczeni za Polskę Poranek)
                else if (timeInMinutes >= 6 * 60 && timeInMinutes < 8 * 60) {
                    current = { title: "Zjednoczeni za Polskę (Wydanie Poranne)", url: "master" };
                    next = { time: "08:00", title: "Studium Telewizyjne Pisma Świętego" };
                    third = { time: "09:00", title: "Apokalipsa dzień po dniu" };
                }
                // 08:52 - 09:00 (Zjednoczeni za Polskę Przedpołudnie)
                else if (timeInMinutes >= 8 * 60 + 52 && timeInMinutes < 9 * 60) {
                    current = { title: "Zjednoczeni za Polskę (Przedpołudnie)", url: "master" };
                    next = { time: "09:00", title: "Apokalipsa dzień po dniu (Komentarz Dnia)" };
                    third = { time: "10:00", title: "Apokalipsa: Księga Nadziei" };
                }
                // 09:00 - 09:06 (Apokalipsa Dzień po Dniu)
                else if (timeInMinutes >= 9 * 60 && timeInMinutes < 9 * 60 + 6) {
                    current = { title: "Apokalipsa dzień po dniu (Komentarz Dnia)", url: "master" };
                    next = { time: "09:06", title: "Zjednoczeni za Polskę" };
                    third = { time: "10:00", title: "Apokalipsa: Księga Nadziei" };
                }
                // 09:06 - 10:00 (Zjednoczeni za Polskę Przedpołudnie)
                else if (timeInMinutes >= 9 * 60 + 6 && timeInMinutes < 10 * 60) {
                    current = { title: "Zjednoczeni za Polskę (Przedpołudnie)", url: "master" };
                    next = { time: "10:00", title: "Apokalipsa: Księga Nadziei (Kurs Biblijny)" };
                    third = { time: "12:00", title: "Biblia Śpiewana" };
                }
                // 10:00 - 10:55 (Apokalipsa: Księga Nadziei)
                else if (timeInMinutes >= 10 * 60 && timeInMinutes < 10 * 60 + 55) {
                    current = { title: "Apokalipsa: Księga Nadziei (Kurs Biblijny)", url: "master" };
                    next = { time: "12:00", title: "Biblia Śpiewana" };
                    third = { time: "13:00", title: "Biblia Śpiewana & Uwielbienie" };
                }
                // 10:55 - 12:00 (Zjednoczeni za Polskę Pasmo Południowe)
                else if (timeInMinutes >= 10 * 60 + 55 && timeInMinutes < 12 * 60) {
                    current = { title: "Zjednoczeni za Polskę (Pasmo Południowe)", url: "master" };
                    next = { time: "12:00", title: "Biblia Śpiewana" };
                    third = { time: "13:00", title: "Biblia Śpiewana & Uwielbienie" };
                }
                // 12:00 - 13:00 (Biblia Śpiewana Popołudnie)
                else if (timeInMinutes >= 12 * 60 && timeInMinutes < 13 * 60) {
                    current = { title: "Biblia Śpiewana (Wydanie Południowe)", url: "master" };
                    next = { time: "13:00", title: "Biblia Śpiewana & Uwielbienie" };
                    third = { time: "15:00", title: "Apokalipsa dzień po dniu" };
                }
                // 13:00 - 15:00 (Biblia Śpiewana & Muzyka Uwielbienia 2h)
                else if (timeInMinutes >= 13 * 60 && timeInMinutes < 15 * 60) {
                    current = { title: "Biblia Śpiewana & Muzyka Uwielbienia (Wydanie Główne)", url: "master" };
                    next = { time: "15:00", title: "Apokalipsa dzień po dniu (Komentarz Dnia)" };
                    third = { time: "16:00", title: "Codzienne Uwielbienie" };
                }
                // 15:00 - 15:06 (Apokalipsa Dzień po Dniu)
                else if (timeInMinutes >= 15 * 60 && timeInMinutes < 15 * 60 + 6) {
                    current = { title: "Apokalipsa dzień po dniu (Komentarz Dnia)", url: "master" };
                    next = { time: "15:06", title: "Biblia Śpiewana" };
                    third = { time: "16:00", title: "Codzienne Uwielbienie (Blok Muzyczny)" };
                }
                // 15:06 - 16:00 (Biblia Śpiewana Popołudnie)
                else if (timeInMinutes >= 15 * 60 + 6 && timeInMinutes < 16 * 60) {
                    current = { title: "Biblia Śpiewana (Wydanie Popołudniowe)", url: "master" };
                    next = { time: "16:00", title: "Codzienne Uwielbienie (Blok Muzyczny)" };
                    third = { time: "20:00", title: "Studium Telewizyjne Pisma Świętego" };
                }
                // 16:00 - 18:00 (Codzienne Uwielbienie — Blok Muzyczny 2h)
                else if (timeInMinutes >= 16 * 60 && timeInMinutes < 18 * 60) {
                    let eveningTitle = "Totalny Atak — Wykłady";
                    if (dayOfWeek === 6) eveningTitle = "Chrześcijański Blok Filmowy (Kino CC)";
                    else if (dayOfWeek === 0) eveningTitle = "Świadectwa — Cykl Historii Wiary";
                    current = { title: "Codzienne Uwielbienie (Blok Muzyczny 24/7)", url: "master" };
                    next = { time: "18:00", title: eveningTitle };
                    third = { time: "20:00", title: "Studium Telewizyjne Pisma Świętego" };
                }
                // 18:00 - 20:00 (Kino w sobotę, Świadectwa w niedzielę, Totalny Atak pon-pt)
                else if (timeInMinutes >= 18 * 60 && timeInMinutes < 20 * 60) {
                    let eveningTitle = "Totalny Atak — Wykłady Biblijne";
                    if (dayOfWeek === 6) eveningTitle = "Chrześcijański Blok Filmowy (Kino CC)";
                    else if (dayOfWeek === 0) eveningTitle = "Świadectwa — Cykl Historii Wiary";
                    current = { title: eveningTitle, url: "master" };
                    next = { time: "20:00", title: "Studium Telewizyjne Pisma Świętego" };
                    third = { time: "21:00", title: "Apokalipsa dzień po dniu" };
                }
                // 20:00 - 20:52 (Studium Telewizyjne Pisma Świętego Wieczór)
                else if (timeInMinutes >= 20 * 60 && timeInMinutes < 20 * 60 + 52) {
                    current = { title: "Studium Telewizyjne Pisma Świętego", url: "master" };
                    next = { time: "21:00", title: "Apokalipsa dzień po dniu (Komentarz Dnia)" };
                    third = { time: "22:00", title: title22 };
                }
                // 20:52 - 21:00 (Biblia Śpiewana)
                else if (timeInMinutes >= 20 * 60 + 52 && timeInMinutes < 21 * 60) {
                    current = { title: "Biblia Śpiewana", url: "master" };
                    next = { time: "21:00", title: "Apokalipsa dzień po dniu (Komentarz Dnia)" };
                    third = { time: "22:00", title: title22 };
                }
                // 21:00 - 21:06 (Apokalipsa Dzień po Dniu)
                else if (timeInMinutes >= 21 * 60 && timeInMinutes < 21 * 60 + 6) {
                    current = { title: "Apokalipsa dzień po dniu (Komentarz Dnia)", url: "master" };
                    next = { time: "21:06", title: "Biblia Śpiewana" };
                    third = { time: "22:00", title: title22 };
                }
                // 21:06 - 22:00 (Biblia Śpiewana Finał Dnia)
                else if (timeInMinutes >= 21 * 60 + 6 && timeInMinutes < 22 * 60) {
                    current = { title: "Biblia Śpiewana (Finał Dnia)", url: "master" };
                    next = { time: "22:00", title: title22Full };
                    third = { time: "22:55", title: "Instrumental Worship" };
                }
                // 22:00 - 22:55 (Apokalipsa: Księga Nadziei lub Randki & Małżeństwo w Pt, Sob, Ndz)
                else if (timeInMinutes >= 22 * 60 && timeInMinutes < 22 * 60 + 55) {
                    current = { title: title22Full, url: url22 };
                    next = { time: "22:55", title: "Instrumental Worship & Nocne Czuwanie" };
                    third = { time: "06:00", title: "Zjednoczeni za Polskę" };
                }
                // 22:55 - 24:00 or 00:00 - 06:00 (Nocne Czuwanie)
                else {
                    current = { title: "Instrumental Worship & Nocne Czuwanie", url: "master" };
                    next = { time: "06:00", title: "Zjednoczeni za Polskę" };
                    third = { time: "08:00", title: "Studium Telewizyjne Pisma Świętego" };
                }

                const titleLink = document.getElementById("headerCurrentLiveTitle");
                if (titleLink) {
                    titleLink.textContent = current.title;
                    titleLink.href = current.url;
                }

                const nextTime = document.getElementById("headerNextLiveTime");
                if (nextTime) nextTime.textContent = next.time;

                const nextTitle = document.getElementById("headerNextLiveTitle");
                if (nextTitle) nextTitle.textContent = next.title;

                const thirdTime = document.getElementById("headerThirdLiveTime");
                if (thirdTime) thirdTime.textContent = third.time;

                const thirdTitle = document.getElementById("headerThirdLiveTitle");
                if (thirdTitle) thirdTitle.textContent = third.title;
            }

            updateHeaderSchedule();
            setInterval(function() { if (!document.hidden) updateHeaderSchedule(); }, 10000);
        });

if (window.CCHomeLanguage && window.CCHomeLanguage.get() === 'en') {
        var gtScript = document.createElement('script');
        gtScript.async = true;
        gtScript.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
        document.body.appendChild(gtScript);
      }
