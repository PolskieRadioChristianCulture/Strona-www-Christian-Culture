/**
 * ══════════════════════════════════════════════════════════════════════════
 * LUMINA UNIVERSAL PROFILE & SYSTEM SEARCH ENGINE (DEEP MULTI-FIELD SEARCH)
 * ══════════════════════════════════════════════════════════════════════════
 */


// Standard wizualny Christian Culture 31.12.2026: maks. 3 kolory
// (czerń #0a0a0a, biel #ffffff, pomarańcz #ff7a00), ikony konturowe.
function ensureOmniListStyles() {
    if (document.getElementById('cc-omni-list-styles')) return;
    const st = document.createElement('style');
    st.id = 'cc-omni-list-styles';
    st.textContent = `
        #omniDropdown{background:#0a0a0a !important;border:1px solid rgba(255,255,255,.16) !important;box-shadow:0 24px 60px rgba(0,0,0,.55) !important;scrollbar-width:none}
        #omniDropdown::-webkit-scrollbar{display:none}
        html[data-lumina-theme="light"] #omniDropdown,body.theme-lumina-light #omniDropdown{background:#ffffff !important;border:1px solid rgba(10,10,10,.14) !important;box-shadow:0 24px 60px rgba(10,10,10,.18) !important}
        .cc-omni-item{display:flex;align-items:center;gap:12px;min-height:64px;padding:10px 14px;border-radius:16px;cursor:pointer;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.10);margin-bottom:6px;transition:border-color .18s ease,background .18s ease}
        .cc-omni-item:hover,.cc-omni-item:focus-visible{border-color:#ff7a00;background:rgba(255,122,0,.10);outline:none}
        html[data-lumina-theme="light"] .cc-omni-item,body.theme-lumina-light .cc-omni-item{background:#ffffff;border-color:rgba(10,10,10,.10)}
        html[data-lumina-theme="light"] .cc-omni-item:hover,body.theme-lumina-light .cc-omni-item:hover{border-color:#ff7a00;background:rgba(255,122,0,.08)}
        .cc-omni-avatar{width:44px;height:44px;border-radius:50%;object-fit:cover;border:2px solid #ff7a00;flex-shrink:0}
        .cc-omni-main{flex:1;min-width:0}
        .cc-omni-name-row{display:flex;align-items:center;gap:8px;flex-wrap:nowrap;min-width:0}
        .cc-omni-name{font-weight:800;font-size:.92rem;color:#ffffff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        html[data-lumina-theme="light"] .cc-omni-name,body.theme-lumina-light .cc-omni-name{color:#0a0a0a}
        .cc-omni-badge{font-size:.70rem;font-weight:800;color:#0a0a0a;background:#ff7a00;border:1px solid #ff7a00;padding:3px 9px;border-radius:999px;white-space:nowrap;flex-shrink:0}
        .cc-omni-meta{font-size:.78rem;color:rgba(255,255,255,.72);margin-top:3px;display:flex;align-items:center;gap:6px;flex-wrap:nowrap;min-width:0}
        html[data-lumina-theme="light"] .cc-omni-meta,body.theme-lumina-light .cc-omni-meta{color:rgba(10,10,10,.68)}
        .cc-omni-city{display:inline-flex;align-items:center;gap:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex-shrink:1;min-width:0}
        .cc-omni-bio{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
        .cc-omni-ico{width:16px;height:16px;flex-shrink:0;fill:none;stroke:#ff7a00;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
        .cc-omni-chevron{width:20px;height:20px;flex-shrink:0;fill:none;stroke:#ffffff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
        html[data-lumina-theme="light"] .cc-omni-chevron,body.theme-lumina-light .cc-omni-chevron{stroke:#0a0a0a}
        .cc-omni-empty{padding:14px 16px;font-size:.88rem;color:#ffffff;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
        html[data-lumina-theme="light"] .cc-omni-empty,body.theme-lumina-light .cc-omni-empty{color:#0a0a0a}
        .cc-omni-link{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:6px 14px;border-radius:999px;border:1px solid #ff7a00;color:#ffffff;background:transparent;font-weight:700;font-size:.80rem;text-decoration:none}
        html[data-lumina-theme="light"] .cc-omni-link,body.theme-lumina-light .cc-omni-link{color:#0a0a0a}
        .cc-omni-link:hover{background:#ff7a00;color:#0a0a0a}
        .cc-omni-footer{padding:10px 14px;margin-top:4px;border-top:1px solid rgba(255,255,255,.14);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px}
        html[data-lumina-theme="light"] .cc-omni-footer,body.theme-lumina-light .cc-omni-footer{border-top-color:rgba(10,10,10,.12)}
        @media (prefers-reduced-motion:reduce){.cc-omni-item{transition:none}}
    `;
    document.head.appendChild(st);
}

// Helper to remove Polish diacritics and normalize search tokens
export function normalizeSearchString(str) {
    if (!str) return '';
    return str
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/ł/g, 'l')
        .replace(/Ł/g, 'l')
        .trim();
}

export const OMNI_BASE_PROFILES = [
    {
        id: 'cezaryrgowski',
        slug: 'cezaryrgowski',
        name: 'Cezary Rogowski',
        handle: '@cezary',
        aliases: ['cezary', 'rogowski', 'cezary rogowski', 'czarek', 'nazir', 'czarkes'],
        age: 51,
        city: 'Ostrowiec Świętokrzyski, Polska',
        status: 'Żonaty',
        job: 'Założyciel Christian Culture 👑',
        bio: 'Założyciel Christian Culture. Razem z żoną Wiolettą służymy Panu.',
        verse: '„Ja i mój dom służyć będziemy Panu.” (Joz 24, 15)',
        church: 'Christian Culture',
        denom: 'Rzymskokatolickie / Wspólnota',
        tags: ['Założyciel', 'Ewangelizacja', 'Radio CC', 'Worship', 'Rodzina', 'Wiara'],
        avatar: 'avatar_cezary_official.jpg',
        url: 'lumina.cezaryrgowski.html',
        type: 'founder',
        badge: 'Założyciel CC'
    },
    {
        id: 'wiolettarogowska',
        slug: 'wiolettarogowska',
        name: 'Wioletta Rogowska',
        handle: '@wioletta',
        aliases: ['wioletta', 'rogowska', 'wioletta rogowska', 'wiola'],
        age: 50,
        city: 'Ostrowiec Świętokrzyski, Polska',
        status: 'Mężatka',
        job: 'Współzałożycielka Christian Culture 🌸',
        bio: 'Współzałożycielka Christian Culture. Niewiastę dzielną któż znajdzie? Jej wartość przewyższa perły.',
        verse: '„Niewiastę dzielną któż znajdzie? Jej wartość przewyższa perły.” (Prz 31, 10)',
        church: 'Christian Culture',
        denom: 'Rzymskokatolickie',
        tags: ['Współzałożycielka', 'Kobiety Wiary', 'CC Women', 'Rodzina', 'Modlitwa'],
        avatar: 'avatar_wioletta_official.jpg',
        url: 'lumina.wiolettarogowska.html',
        type: 'founder',
        badge: 'Współzałożycielka CC'
    },
    {
        id: 'magdalena',
        slug: 'magdalena',
        name: 'Magdalena',
        handle: '@magdalena',
        aliases: ['magda', 'magdalena', 'magdalena poznan', 'lekarka'],
        age: 43,
        city: 'Poznań, Polska',
        status: 'Panna • Dojrzała chrześcijanka',
        job: 'Lekarka & Działaczka Społeczna 🩺',
        bio: 'Chrześcijanin poszukujący Bożej relacji opartej na zaufaniu, szacunku i miłości.',
        verse: '„Wszystko mogę w Tym, który mnie umacnia.” (Flp 4, 13)',
        church: 'Poznań',
        denom: 'Chrześcijanka',
        tags: ['Medycyna', 'Lekarka', 'Poznań', 'Służba', 'Dojrzałość'],
        avatar: 'avatar_magdalena.png',
        url: 'lumina.magdalena.html',
        type: 'user',
        badge: 'Społeczność LUMINA'
    },
    {
        id: 'noemi',
        slug: 'noemi',
        name: 'Noemi',
        handle: '@noemi',
        aliases: ['noemi', 'noemi wroclaw', 'biolog', 'psycholog'],
        age: null,
        city: 'Wrocław, Polska',
        status: 'Panna • Szuka relacji z wartościami',
        job: 'Biolog & Edukatorka Przyrodnicza 🌿',
        bio: 'Spokój, las i głębokie rozmowy o Bogu przy herbacie. Szukam bratniej duszy.',
        verse: '„Pan moim pasterzem, nie brak mi niczego.” (Ps 23, 1)',
        church: 'Wspólnota Uwielbienia Wrocław',
        denom: 'Rzymskokatolickie',
        tags: ['Góry', 'Psychologia', 'Muzyka Chwały', 'Herbata', 'Modlitwa', 'Wrocław'],
        avatar: 'avatar_noemi.jpg',
        url: 'lumina-profile.html?u=noemi',
        type: 'user',
        badge: 'Społeczność LUMINA'
    },
    {
        id: 'dawid',
        slug: 'dawid',
        name: 'Dawid',
        handle: '@dawid',
        aliases: ['dawid', 'dawid poznan', 'architekt'],
        age: 30,
        city: 'Poznań, Polska',
        status: 'Kawaler • Wierzący w działanie Ducha',
        job: 'Architekt Wnętrz & Muzyk Uwielbienia 🏛️',
        bio: 'Architekt z sercem do uwielbienia. Chcę budować relację opartą na zaufaniu i wierze.',
        verse: '„Szukajcie wpierw Królestwa Bożego.” (Mt 6, 33)',
        church: 'Kościół Poznań',
        denom: 'Chrześcijanin',
        tags: ['Architektura', 'Design', 'Muzyka', 'Worship', 'Poznań', 'Gitara'],
        avatar: 'avatar_dawid.jpg',
        url: 'lumina-profile.html?u=dawid',
        type: 'user',
        badge: 'Społeczność LUMINA'
    },
    {
        id: 'weronika',
        slug: 'weronika',
        name: 'Weronika',
        handle: '@weronika',
        aliases: ['weronika', 'weronika krakow', 'graficzka', 'artystka'],
        age: 25,
        city: 'Kraków, Polska',
        status: 'Panna • Pasjonatka sztuki i modlitwy',
        job: 'Graficzka & Projektantka UI 🎨',
        bio: 'Graficzka z pasją do piękna i muzyki. Szukam szczerej relacji opartej na wierze.',
        verse: '„Wszystko niech się dzieje w miłości.” (1 Kor 16, 14)',
        church: 'Kraków',
        denom: 'Chrześcijanka',
        tags: ['Fotografia', 'Design', 'Malarstwo', 'Kraków', 'Kawa', 'Sztuka'],
        avatar: 'avatar_widget_ania.jpg',
        url: 'lumina-profile.html?u=weronika',
        type: 'user',
        badge: 'Społeczność LUMINA'
    },
    {
        id: 'tomek',
        slug: 'tomek',
        name: 'Tomasz',
        handle: '@tomek',
        aliases: ['tomasz', 'tomek', 'tomasz gdansk', 'inzynier', 'gory', 'survival'],
        age: 31,
        city: 'Gdańsk, Polska',
        status: 'Kawaler • Miłośnik gór i ciszy',
        job: 'Inżynier Oprogramowania & Lider Męski 🌲',
        bio: 'Pasjonat leśnych wędrówek, natury i spokojnych rozmów o Bogu przy ognisku.',
        verse: '„Bądź mężny i mocny, nie lękaj się!” (Joz 1, 9)',
        church: 'Wspólnota Mężczyzn św. Józefa',
        denom: 'Chrześcijanin',
        tags: ['Survival', 'Leśnictwo', 'Gotowanie', 'Kajaki', 'Góry', 'Gdańsk'],
        avatar: 'avatar_widget_tomek.jpg',
        url: 'lumina-profile.html?u=tomek',
        type: 'user',
        badge: 'Społeczność LUMINA'
    },
    {
        id: 'anna',
        slug: 'anna',
        name: 'Anna',
        handle: '@anna',
        aliases: ['anna', 'ania', 'anna warszawa', 'pedagog', 'animatorka'],
        age: null,
        city: 'Warszawa, Polska',
        status: 'Panna • Liderka uwielbienia',
        job: 'Pedagog & Animatorka Chrześcijańska 📚',
        bio: 'Uwielbia podróże i sztukę, szuka kogoś do wspólnego odkrywania Bożego świata.',
        verse: '„Miłość cierpliwa jest, łaskawa jest...” (1 Kor 13, 4)',
        church: 'Wspólnota Emmanuel Warszawa',
        denom: 'Chrześcijanka',
        tags: ['Języki Obce', 'Podróże', 'Książki', 'Wolontariat', 'Warszawa'],
        avatar: 'avatar_widget_ania.jpg',
        url: 'lumina-profile.html?u=anna',
        type: 'user',
        badge: 'Społeczność LUMINA'
    },
    {
        id: 'piotr',
        slug: 'piotr',
        name: 'Piotr',
        handle: '@piotr',
        aliases: ['piotr', 'piotrek', 'piotr krakow', 'trener', 'misjonarz'],
        age: 31,
        city: 'Kraków, Polska',
        status: 'Kawaler • Wolontariusz misyjny',
        job: 'Trener Personalny & Misjonarz 🏔️',
        bio: 'Szuka spontanicznych przygód. Entuzjasta górskich wędrówek i wspólnoty wiary.',
        verse: '„W biegu nie ustawać.” (Hbr 12, 1)',
        church: 'Kraków Męska Grupa',
        denom: 'Chrześcijanin',
        tags: ['Sport', 'Góry', 'Misje', 'Kraków', 'Trening'],
        avatar: 'lumina_piotr2.jpg',
        url: 'lumina-profile.html?u=piotr',
        type: 'user',
        badge: 'Społeczność LUMINA'
    },
    {
        id: 'julia',
        slug: 'julia',
        name: 'Julia',
        handle: '@julia',
        aliases: ['julia', 'julka', 'julia gdansk', 'wokalistka', 'gospel'],
        age: 26,
        city: 'Gdańsk, Polska',
        status: 'Panna • Wokalistka gospel',
        job: 'Wokalistka & Nauczycielka Muzyki 🎶',
        bio: 'Marzycielka z pasją do muzyki. Szukam głębokich, szczerych relacji opartych na Chrystusie.',
        verse: '„Śpiewajcie Panu pieśń nową!” (Ps 96, 1)',
        church: 'Gdańsk Chór',
        denom: 'Chrześcijanka',
        tags: ['Wokal', 'Gospel', 'Muzyka', 'Pianino', 'Gdańsk'],
        avatar: 'lumina_julia2.jpg',
        url: 'lumina-profile.html?u=julia',
        type: 'user',
        badge: 'Społeczność LUMINA'
    },
    {
        id: 'studiodobregoslowa',
        slug: 'studiodobregoslowa',
        name: 'Studio Dobrego Słowa',
        handle: '@sds',
        aliases: ['studio dobrego slowa', 'studiods', 'studiods.pl', 'studiodees', 'apokalipsa live', 'herbaciarnia miedzy slowami', 'herbatka miedzy slowami', 'herbatka', 'herbaciarnia', 'pila', 'podcast'],
        city: 'Piła, Polska',
        job: 'Kanał YouTube @StudioDeeS • studiods.pl 🎙️',
        bio: 'Oficjalny profil Studia. Apokalipsa Live, podcasty, Słowo Boże i Herbaciarnia Między Słowami.',
        avatar: 'studiodobregoslowa_avatar.jpg',
        url: 'lumina.studiodobregoslowa.html',
        type: 'channel',
        badge: 'Kanał YouTube @StudioDeeS'
    },
    {
        id: 'osobowoscplus',
        slug: 'osobowoscplus',
        name: 'OSOBOWOŚĆ +',
        handle: '@osobowoscplus',
        aliases: ['osobowosc plus', 'osobowosc', 'psychologia', 'formacja', 'meskosc', 'dojrzalosc', 'relacje'],
        city: 'Christian Culture',
        job: 'Formacja Chrześcijańska & Psychologia 🧠',
        bio: 'Oficjalny kanał YouTube OSOBOWOŚĆ +. Rozwój dojrzałości, tożsamość w Bogu i mądre relacje.',
        avatar: 'logo_osobowosc_plus.jpg',
        url: 'lumina.osobowoscplus.html',
        type: 'channel',
        badge: 'Kanał YouTube CC'
    },
    {
        id: 'radiocc',
        slug: 'radiocc',
        name: 'Polskie Radio CC',
        handle: '@radiocc',
        aliases: ['radio', 'radio cc', 'polskie radio christian culture', 'radio uwielbienia', 'biblia spiewana', 'live 24/7'],
        city: 'Cała Polska',
        job: 'Radio Uwielbienia 24/7 📻',
        bio: 'Muzyka chwały, Biblia Śpiewana, audycje na żywo i codzienne rozważania przez całą dobę.',
        avatar: 'logo_radio_cc.jpg',
        url: 'lumina.radiocc.html',
        type: 'media',
        badge: 'Rozgłośnia 24/7'
    },
    {
        id: 'cctv',
        slug: 'cctv',
        name: 'Christian Culture TV',
        handle: '@cctv',
        aliases: ['cctv', 'cctv24', 'telewizja cc', 'telewizja chrzescijanska', 'wideo', 'transmisje live'],
        city: 'Warszawa, Polska',
        job: 'Telewizja CCTV24 📺',
        bio: 'Oficjalna telewizja chrześcijańska. Pasma wideo, debaty, świadectwa i transmisje ewangelizacyjne.',
        avatar: 'logo_cctv.png',
        url: 'lumina.cctv.html',
        type: 'channel',
        badge: 'Telewizja CC'
    },
    {
        id: 'ccmen',
        slug: 'ccmen',
        name: 'CC MEN',
        handle: '@ccmen',
        aliases: ['cc men', 'ccmen', 'mezczyzni', 'meska wspolnota', 'braterstwo', 'odpowiedzialnosc'],
        city: 'Polska',
        job: 'Męska Wspólnota Wiary 🛡️',
        bio: 'Mężczyźni w Chrystusie. Męstwo, odpowiedzialność za rodzinę, wierność i braterstwo.',
        avatar: 'logo_cc_men.jpg',
        url: 'lumina.ccmen.html',
        type: 'channel',
        badge: 'Wspólnota Męska'
    },
    {
        id: 'ccwomen',
        slug: 'ccwomen',
        name: 'CC Women',
        handle: '@ccwomen',
        aliases: ['cc women', 'ccwomen', 'kobiety', 'niewiasta dzielna', 'kobiety wiary'],
        city: 'Warszawa, Polska',
        job: 'Kobiety Wiary Christian Culture 🌸',
        bio: 'Oficjalny profil i kanał YouTube CC Women. Niewiastę dzielną któż znajdzie? Jej wartość przewyższa perły.',
        avatar: 'logo_cc_women.jpg',
        url: 'lumina.ccwomen.html',
        type: 'channel',
        badge: 'Kanał YouTube CC'
    },
    {
        id: 'u_robertukaszpio_5668',
        slug: 'u_robertukaszpio_5668',
        name: 'Robert Łukasz Pio',
        handle: '@robert',
        aliases: ['robert', 'bratrobert', 'robertlukaszpio', 'robert lukasz pio', 'u_robertukaszpio_5668'],
        age: 41,
        city: 'Polska',
        status: 'Panna/Kawaler',
        job: 'Członek Społeczności LUMINA ✨',
        bio: 'Szczęść Boże! Cieszę się, że mogę być częścią chrześcijańskiej społeczności LUMINA. Zapraszam do zapoznania się z moją twórczością i playlistą wideo.',
        verse: '„Kto nie miłuje, nie zna Boga, bo Bóg jest miłością.” (1 J 4, 8)',
        church: 'Wspólnota Chrześcijańska',
        denom: 'Rzymskokatolickie',
        tags: ['Modlitwa', 'Wierność', 'Wartości', 'Chrześcijaństwo', 'Muzyka Uwielbienia'],
        avatar: 'lumina_icon.jpg',
        url: 'lumina-profile.html?u=u_robertukaszpio_5668',
        type: 'user',
        badge: '✨ Społeczność'
    },
    {
        id: 'u_yciezywymbogiem_4231',
        slug: 'u_yciezywymbogiem_4231',
        name: 'Paweł Murawski',
        handle: '@pawel',
        aliases: ['pawel', 'pawelmurawski', 'paweł murawski', 'pawel murawski', 'u_yciezywymbogiem_4231', 'bozenowezycie'],
        age: 49,
        city: 'Żywiec, Polska',
        status: 'Kawaler',
        gender: 'mezczyzna',
        lookingFor: 'kobieta',
        job: 'Społeczność LUMINA ✨',
        bio: 'Szczęść Boże! Cieszę się, że dołączam do społeczności LUMINA. Szukam wartościowej relacji opartej na wierze, zaufaniu i wzajemnym szacunku w Chrystusie.',
        verse: '„Wszystko mogę w Tym, który mnie umacnia” (Flp 4, 13)',
        church: 'Nabożeństwa Sobotnie',
        denom: 'Protestanckie',
        worshipDay: 'Sobotnie nabożeństwo',
        tags: ['Modlitwa', 'Wierność', 'Wartości', 'Chrześcijaństwo', 'Żywiec', 'Nabożeństwa Sobotnie'],
        avatar: 'avatar_pawel_murawski.jpg',
        url: 'pawelmurawski',
        type: 'user',
        badge: '✨ Społeczność'
    },
    {
        id: 'marekjakubowski',
        slug: 'marekjakubowski',
        name: 'Marek Jakubowski',
        handle: '@marek',
        aliases: ['marek', 'jakubowski', 'marek jakubowski', 'marekjakubowski', 'marusjakubowski', 'autor rozwazan'],
        age: '',
        city: 'Polska',
        status: '',
        gender: 'mezczyzna',
        lookingFor: '',
        job: 'Autor Rozważań Biblijnych',
        role: 'Autor Rozważań & Społeczność LUMINA ✨',
        bio: 'Dzielę się tym, co Pan kładzie na moje serce — przez codzienne rozważania Słowa Bożego.',
        verse: '„Pan jest moją siłą i moją tarczą, w nim zaufało moje serce i otrzymałem pomoc.” (Psalm 28, 7 UBG)',
        church: 'Wspólnota Chrześcijańska',
        denom: 'Chrześcijanin',
        worshipDay: '',
        tags: ['Rozważania Biblijne', 'Słowo na Dziś', 'Wiara', 'Modlitwa', 'Społeczność LUMINA'],
        avatar: 'avatar_marek_jakubowski.jpg',
        url: 'lumina.marekjakubowski.html',
        type: 'user',
        badge: '✨ Społeczność'
    }
];

export function getAllSearchableProfiles() {
    const profileMap = new Map();

    // 1. Master Base Profiles
    OMNI_BASE_PROFILES.forEach(p => profileMap.set(p.slug || p.id, Object.assign({}, p)));

    // 2. Global registered base profiles from window
    if (typeof window !== 'undefined' && window.LUMINA_BASE_PROFILES) {
        Object.keys(window.LUMINA_BASE_PROFILES).forEach(slug => {
            const raw = window.LUMINA_BASE_PROFILES[slug];
            if (raw && raw.name) {
                const existing = profileMap.get(slug) || {};
                profileMap.set(slug, Object.assign({}, existing, raw));
            }
        });
    }

    // 3. LocalStorage Saved Profiles
    if (typeof localStorage !== 'undefined') {
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && (key.startsWith('lumina_profile_') || key === 'lumina_my_profile' || key === 'lumina_current_user_profile')) {
                    try {
                        const parsed = JSON.parse(localStorage.getItem(key) || '{}');
                        if (parsed && parsed.name) {
                            const slug = parsed.slug || parsed.uid || key.replace('lumina_profile_', '');
                            const existing = profileMap.get(slug) || {};
                            profileMap.set(slug, Object.assign({}, existing, parsed, {
                                url: parsed.profileUrl || existing.url || `lumina-profile.html?u=${encodeURIComponent(slug)}`
                            }));
                        }
                    } catch(e) {}
                }
            }
        } catch(e) {}
    }

    // 4. Cloud Firestore Profiles cache
    if (typeof window !== 'undefined' && window._cloudProfilesMap) {
        Object.keys(window._cloudProfilesMap).forEach(key => {
            const raw = window._cloudProfilesMap[key];
            if (raw && raw.name) {
                const slug = raw.slug || raw.uid || key;
                const existing = profileMap.get(slug) || {};
                profileMap.set(slug, Object.assign({}, existing, raw, {
                    url: raw.profileUrl || existing.url || `lumina-profile.html?u=${encodeURIComponent(slug)}`
                }));
            }
        });
    }

    return Array.from(profileMap.values());
}

/**
 * Handle real-time multi-field searching
 */
export function handleOmniSearchInput(val) {
    const dropdown = document.getElementById('omniDropdown');
    ensureOmniListStyles();
    if (!dropdown) return;

    const queryRaw = (val || '').trim();
    if (!queryRaw) {
        dropdown.classList.remove('open');
        dropdown.innerHTML = '';
        return;
    }

    // Prywatność (etap 1): gość wyszukuje tylko po imieniu i regionie;
    // nazwisko, miasto, stan cywilny i wyznanie nie mogą potwierdzać istnienia profilu.
    const guestSearch = !document.body || document.body.classList.contains('user-is-guest');
    const priv = (typeof window !== 'undefined' && window.LuminaPrivacy) || null;
    const normQuery = normalizeSearchString(queryRaw);
    const tokens = normQuery.split(/\s+/).filter(t => t.length > 0);
    const allProfiles = getAllSearchableProfiles();

    // Score and filter each profile
    const scoredMatches = [];

    allProfiles.forEach(item => {
        const normName = normalizeSearchString(item.name || '');
        const normHandle = normalizeSearchString(item.handle || '');
        const normCity = normalizeSearchString(item.city || '');
        const normJob = normalizeSearchString(item.job || '');
        const normBio = normalizeSearchString(item.bio || '');
        const normStatus = normalizeSearchString(item.status || '');
        const normChurch = normalizeSearchString(item.church || '');
        const normDenom = normalizeSearchString(item.denom || '');
        const normTags = (item.tags || []).map(t => normalizeSearchString(t)).join(' ');
        const normAliases = (item.aliases || []).map(a => normalizeSearchString(a)).join(' ');

        const combinedSearchText = guestSearch
            ? `${normalizeSearchString(priv ? priv.firstName(item.name) : String(item.name || '').split(/\s+/)[0])} ${normalizeSearchString(priv ? priv.region(item.city) : 'Polska')} spolecznosc lumina`
            : `${normName} ${normHandle} ${normCity} ${normJob} ${normBio} ${normStatus} ${normChurch} ${normDenom} ${normTags} ${normAliases}`;

        // Check if all search tokens match somewhere in the profile text
        const matchesAllTokens = tokens.every(token => combinedSearchText.includes(token));

        if (matchesAllTokens) {
            let score = 0;
            // Higher priority if matches name directly
            if (normName.includes(normQuery)) score += 100;
            if (normName.startsWith(normQuery)) score += 50;
            if (normHandle.includes(normQuery)) score += 80;
            if (normCity.includes(normQuery)) score += 40;
            if (normJob.includes(normQuery)) score += 30;
            if (item.isFounder) score += 20;

            scoredMatches.push({ item, score });
        }
    });

    // Sort by relevance score descending
    scoredMatches.sort((a, b) => b.score - a.score);
    const matches = scoredMatches.map(m => m.item);

    dropdown.classList.add('open');

    if (matches.length === 0) {
        dropdown.innerHTML = `
            <div class="cc-omni-empty">
                <span>Brak profilu o frazie "<b>${escapeHtml(queryRaw)}</b>"</span>
                <a href="lumina-tablica.html?q=${encodeURIComponent(queryRaw)}" class="cc-omni-link">
                    <svg class="cc-omni-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/></svg> Szukaj wpisów na Tablicy
                </a>
            </div>
        `;
    } else {
        const renderedItems = matches.slice(0, 8).map(item => {
            const rawAv = item.avatar || '';
            const isLetter = rawAv.includes('googleusercontent.com/a/');
            const avatar = (!rawAv || isLetter || rawAv === 'icon.png') ? 'lumina_icon.jpg' : rawAv;
            const name = guestSearch && priv ? priv.firstName(item.name) : (item.name || 'Profil Społeczności');
            const isMission = item.isMissionAccount || item.badge === 'Media CC' || (item.slug && ['radiocc','cctv','ccmen','ccwomen','studiodobregoslowa','osobowoscplus','lumina','bibliaaudio','jolawojcik'].includes(item.slug.toLowerCase())) || (name && (name.toLowerCase().includes('christian culture') || name.toLowerCase().includes('portal lumina') || name.toLowerCase().includes('studio dobrego słowa') || name.toLowerCase().includes('osobowość +')));
            const hasValidAge = !isMission && item.age && Number(item.age) > 0 && item.profileCompleted !== false && !item.needsProfileCompletion && (item.hasRealPhoto !== false);
            const ageStr = hasValidAge ? (guestSearch && priv ? (priv.ageRange(item.age) ? `, ${priv.ageRange(item.age)}` : '') : `, ${item.age}`) : '';
            const cityStr = guestSearch && priv ? priv.region(item.city) : (item.city ? item.city.split(',')[0] : 'Polska');
            const jobOrBio = guestSearch ? 'Zaloguj się, aby zobaczyć pełny profil.' : (item.job || item.bio || item.status || 'Profil społeczności');
            const shortJob = jobOrBio.length > 70 ? jobOrBio.substring(0, 70) + '...' : jobOrBio;
            const badgeLabel = (guestSearch ? 'Społeczność' : (item.badge || (item.isFounder ? 'Założyciel' : (item.isMissionAccount ? 'Media CC' : 'Społeczność')))).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, '').trim();

            // Click destination: modal or direct page
            const targetUrl = item.url || (item.slug ? `lumina-profile.html?u=${encodeURIComponent(item.slug)}` : 'lumina.html');
            const isDirectPage = targetUrl.startsWith('lumina.') && targetUrl.endsWith('.html');

            let clickAction = '';
            if (isDirectPage) {
                clickAction = `window.location.href='${targetUrl}'`;
            } else if (typeof window.openCommunityProfile === 'function' && item.slug) {
                clickAction = `window.openCommunityProfile('${item.slug}')`;
            } else {
                clickAction = `window.location.href='${targetUrl}'`;
            }

            return `
                <div class="omni-item cc-omni-item" role="button" tabindex="0" onclick="${clickAction}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();${clickAction}}">
                    <img class="cc-omni-avatar" src="${avatar}" alt="${escapeHtml(name)}" onerror="this.src='lumina_icon.jpg'">
                    <div class="cc-omni-main">
                        <div class="cc-omni-name-row">
                            <span class="cc-omni-name">${escapeHtml(name)}${ageStr}</span>
                            <span class="cc-omni-badge">${escapeHtml(badgeLabel)}</span>
                        </div>
                        <div class="cc-omni-meta">
                            <span class="cc-omni-city"><svg class="cc-omni-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="3"/></svg>${escapeHtml(cityStr)}</span>
                            <span aria-hidden="true">•</span>
                            <span class="cc-omni-bio">${escapeHtml(shortJob)}</span>
                        </div>
                    </div>
                    <svg class="cc-omni-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
                </div>
            `;
        }).join('');

        const tablicaQuickLink = `
            <div class="cc-omni-footer">
                <a class="cc-omni-link" href="/wyszukiwarka?q=${encodeURIComponent(queryRaw)}" onclick="if(window.CCSearchCore){event.preventDefault();window.CCSearchCore.open('${escapeHtml(queryRaw).replace(/'/g, '')}');}">
                    <svg class="cc-omni-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/></svg> Szukaj w całym CC (@w)
                </a>
                <a class="cc-omni-link" href="lumina-tablica.html?q=${encodeURIComponent(queryRaw)}">
                    <svg class="cc-omni-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg> Otwórz Tablicę (${matches.length} trafień)
                </a>
            </div>
        `;

        dropdown.innerHTML = renderedItems + tablicaQuickLink;
    }
}

export function executeOmniSearch() {
    const input = document.getElementById('omniSearchInput');
    const val = input ? input.value.trim() : '';
    if (!val) {
        if (typeof window.scrollToSection === 'function') {
            window.scrollToSection('odkrywaj');
        }
        return;
    }

    const norm = normalizeSearchString(val);
    const all = getAllSearchableProfiles();
    const exact = all.find(p => 
        normalizeSearchString(p.name) === norm ||
        normalizeSearchString(p.handle) === norm ||
        (p.aliases && p.aliases.some(a => normalizeSearchString(a) === norm))
    );

    if (exact) {
        const isDirectPage = exact.url && exact.url.startsWith('lumina.') && exact.url.endsWith('.html');
        if (isDirectPage) {
            window.location.href = exact.url;
        } else if (typeof window.openCommunityProfile === 'function' && exact.slug) {
            window.openCommunityProfile(exact.slug);
        } else {
            window.location.href = exact.url || `lumina-profile.html?u=${encodeURIComponent(exact.slug || exact.id)}`;
        }
    } else {
        window.location.href = 'lumina-tablica.html?q=' + encodeURIComponent(val);
    }
}

function escapeHtml(text) {
    if (!text) return '';
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Expose globally & register as canonical domain adapter in CCSearchCore (Etap 02)
if (typeof window !== 'undefined') {
    window.handleOmniSearchInput = handleOmniSearchInput;
    window.executeOmniSearch = executeOmniSearch;
    window.getAllSearchableProfiles = getAllSearchableProfiles;
    window.normalizeSearchString = normalizeSearchString;
    if (window.CCSearchCore && typeof window.CCSearchCore.registerAdapter === 'function') {
        window.CCSearchCore.registerAdapter('lumina-profiles', {
            category: 'community',
            search(normQ) {
                return getAllSearchableProfiles()
                    .filter(p => {
                        const hay = normalizeSearchString([
                            p.name, p.handle, p.city, p.job, p.bio,
                            Array.isArray(p.aliases) ? p.aliases.join(' ') : '',
                            Array.isArray(p.tags) ? p.tags.join(' ') : ''
                        ].join(' '));
                        return hay.includes(normQ);
                    })
                    .map(p => ({
                        id: 'profile:' + (p.slug || p.id),
                        slug: p.slug || p.id,
                        title: p.name,
                        description: p.job || p.bio || p.city || 'Profil LUMINA',
                        category: 'community',
                        url: window.CCSearchCore.canonicalizeUrl(p.url, p),
                        tags: p.tags || [],
                        aliases: p.aliases || [],
                        visibility: 'public'
                    }));
            }
        });
    }
}
