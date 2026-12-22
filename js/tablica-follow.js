/* Etap 2: Inteligentne Obserwowanie + Zaproszenia do Tablicy CC (Firestore sync + opcjonalny Web Push przez firebase-messaging-sw.js, Zero SMS). */
(function () {
  'use strict';

  var STORAGE_KEY = 'cc_tablica_follow_v1';
  var BASE_URL = 'https://polskieradio.cc/Tablica';
  var FIRESTORE_CDN = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

  var TOPICS = [
    { id: 'wszystko', label: 'Wszystko (domyślnie)' },
    { id: 'slowo', label: 'Codzienne Słowo i refleksje' },
    { id: 'media', label: 'Nowe transmisje i filmy (Radio / TV / YT)' },
    { id: 'live', label: 'Wydarzenia i transmisje LIVE' },
    { id: 'ogloszenia', label: 'Ogłoszenia społeczności' }
  ];

  var cloud = {
    ready: false,
    user: null,
    db: null,
    fs: null,
    sdk: null,
    serverAccepted: null,
    serverClicks: null,
    createdAt: null
  };

  function genCode(prefix, len) {
    var chars = 'abcdefghjkmnpqrstuvwxyz23456789';
    var out = prefix;
    var arr = null;
    try {
      arr = new Uint8Array(len);
      crypto.getRandomValues(arr);
    } catch (e) {
      arr = null;
    }
    for (var i = 0; i < len; i++) {
      var n = arr ? arr[i] : Math.floor(Math.random() * chars.length);
      out += chars[n % chars.length];
    }
    return out;
  }

  function loadState() {
    var fallback = {
      followerId: genCode('f_', 10),
      refCode: genCode('cc', 7),
      following: false,
      topics: ['wszystko'],
      quietHours: true,
      skipSaturday: true,
      digestGrouping: true,
      pushEnabled: false,
      fcmToken: null,
      invitedBy: null,
      inviteAcceptedSent: false,
      senderName: '',
      inviteClicks: 0,
      updatedAt: null
    };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return fallback;
      return Object.assign({}, fallback, parsed);
    } catch (e) {
      return fallback;
    }
  }

  function saveState(st) {
    st.updatedAt = new Date().toISOString();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (e) {}
    return st;
  }

  function sanitizeName(str) {
    return String(str || '').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().slice(0, 24);
  }

  function isIOS() {
    return /iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  }

  function showToast(msg) {
    if (typeof window.toast === 'function') {
      window.toast(msg);
      return;
    }
    var el = document.createElement('div');
    el.textContent = msg;
    el.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:1300;background:#1a1714;color:#fff;border:1px solid #C4A35A;padding:10px 16px;border-radius:999px;font:700 13px Manrope,system-ui,sans-serif;box-shadow:0 12px 32px rgba(0,0,0,.4)';
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2800);
  }

  function inviteUrlFor(st) {
    var u = new URL(BASE_URL);
    u.searchParams.set('ref', st.refCode);
    var name = sanitizeName(st.senderName);
    if (name) u.searchParams.set('via', name);
    return u.toString();
  }

  function inviteMessageFor(st) {
    var url = inviteUrlFor(st);
    return 'Cześć! Obserwuję Tablicę Christian Culture — krótkie inspiracje, Słowo Boże i dobre treści w jednym miejscu bez chaosu mediów społecznościowych. Zostawiam Ci zaproszenie:\n' + url;
  }

  var state = loadState();
  var urlParams = new URLSearchParams(location.search);
  var incomingRef = (urlParams.get('ref') || '').replace(/[^\w-]/g, '').slice(0, 24);
  var incomingVia = sanitizeName(urlParams.get('via') || '');
  if (incomingRef && incomingRef !== state.refCode && !state.invitedBy) {
    state.invitedBy = incomingRef;
    saveState(state);
  }

  var composer = document.getElementById('ccComposer');
  if (!composer) return;

  // Compact 2-button bar inside composer card
  var bar = document.createElement('div');
  bar.className = 'ccf-bar';
  bar.setAttribute('aria-label', 'Obserwuj i zaproś na Tablicę');

  var followBtn = document.createElement('button');
  followBtn.type = 'button';
  followBtn.className = 'ccf-btn';
  followBtn.id = 'ccFollowBtn';

  var inviteBtn = document.createElement('button');
  inviteBtn.type = 'button';
  inviteBtn.className = 'ccf-btn';
  inviteBtn.id = 'ccInviteBtn';
  inviteBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="16" y1="11" x2="22" y2="11"/></svg><span>Zaproś do Tablicy</span>';

  bar.appendChild(followBtn);
  bar.appendChild(inviteBtn);
  composer.appendChild(bar);

  function refreshFollowBtn() {
    if (state.following) {
      followBtn.className = 'ccf-btn ccf-btn-following';
      followBtn.setAttribute('aria-pressed', 'true');
      followBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><span>Obserwujesz Tablicę</span>';
    } else {
      followBtn.className = 'ccf-btn ccf-btn-primary';
      followBtn.setAttribute('aria-pressed', 'false');
      followBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg><span>Obserwuj Tablicę</span>';
    }
  }
  refreshFollowBtn();

  // Welcome banner for visitors arriving via ?ref=
  if (incomingRef && incomingRef !== state.refCode) {
    var welcome = document.createElement('section');
    welcome.className = 'ccf-welcome';
    welcome.setAttribute('role', 'region');
    welcome.setAttribute('aria-label', 'Zaproszenie do Tablicy Christian Culture');
    var headingText = incomingVia
      ? 'Cieszę się, że tu jesteś! Zaprosił Cię: ' + incomingVia
      : 'Cieszę się, że tu jesteś! Zostałeś zaproszony do obserwowania Tablicy.';
    var strong = document.createElement('strong');
    strong.textContent = headingText;
    var p = document.createElement('p');
    p.textContent = 'Kliknij poniżej, aby spokojnie wracać do Słowa Bożego, transmisji i dobrych wiadomości Christian Culture bez szukania.';
    var actWrap = document.createElement('div');
    actWrap.className = 'ccf-welcome-actions';
    var cta = document.createElement('button');
    cta.type = 'button';
    cta.className = 'ccf-btn ccf-btn-primary';
    cta.textContent = state.following ? 'Zarządzaj obserwowaniem' : 'Obserwuj Tablicę';
    cta.addEventListener('click', openFollowDialog);
    var closeW = document.createElement('button');
    closeW.type = 'button';
    closeW.className = 'ccf-welcome-close';
    closeW.setAttribute('aria-label', 'Zamknij powitanie');
    closeW.textContent = '×';
    closeW.addEventListener('click', function () { welcome.remove(); });
    actWrap.appendChild(cta);
    welcome.append(strong, p, actWrap, closeW);
    composer.before(welcome);
  }

  // Follow Preferences Modal
  var followDlg = document.createElement('div');
  followDlg.className = 'ccf-dialog';
  followDlg.id = 'ccFollowDialog';
  followDlg.setAttribute('role', 'dialog');
  followDlg.setAttribute('aria-modal', 'true');
  followDlg.setAttribute('aria-labelledby', 'ccFollowTitle');
  followDlg.innerHTML =
    '<div class="ccf-card">' +
      '<button type="button" class="ccf-close" data-ccf-close aria-label="Zamknij">×</button>' +
      '<span class="ccf-kicker">Christian Culture · Bez spamu</span>' +
      '<h3 id="ccFollowTitle">Obserwuj Tablicę</h3>' +
      '<p class="ccf-sub">Wybierz tematy i spokojne zasady powiadomień. Bez przymusowego konta i bez SMS-ów.</p>' +
      '<div class="ccf-group-title">Tematy</div>' +
      '<div class="ccf-checks" id="ccfTopicsWrap"></div>' +
      '<div class="ccf-group-title">Spokojne powiadomienia</div>' +
      '<div class="ccf-checks">' +
        '<label class="ccf-check"><input type="checkbox" id="ccfQuiet"> Ciche godziny (21:00–07:00)</label>' +
        '<label class="ccf-check"><input type="checkbox" id="ccfSat"> Pauza w sobotę (zbiorcze podsumowanie)</label>' +
        '<label class="ccf-check"><input type="checkbox" id="ccfGroup"> Grupowanie anti-spam (1 zbiorczy sygnał zamiast serii)</label>' +
        '<label class="ccf-check"><input type="checkbox" id="ccfPush"> Powiadomienia Web Push (dla zalogowanych Google / Lumina)</label>' +
      '</div>' +
      '<p class="ccf-meta-note" id="ccfCloudStatus"></p>' +
      '<div class="ccf-actions-foot">' +
        '<button type="button" class="ccf-btn ccf-btn-primary" id="ccfSaveFollow">Zapisz i obserwuj</button>' +
        '<button type="button" class="ccf-btn" id="ccfUnfollow" style="display:none">Przestań obserwować</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(followDlg);

  // Invite Modal
  var inviteDlg = document.createElement('div');
  inviteDlg.className = 'ccf-dialog';
  inviteDlg.id = 'ccInviteDialog';
  inviteDlg.setAttribute('role', 'dialog');
  inviteDlg.setAttribute('aria-modal', 'true');
  inviteDlg.setAttribute('aria-labelledby', 'ccInviteTitle');
  inviteDlg.innerHTML =
    '<div class="ccf-card">' +
      '<button type="button" class="ccf-close" data-ccf-close aria-label="Zamknij">×</button>' +
      '<span class="ccf-kicker">Podziel się dobrem</span>' +
      '<h3 id="ccInviteTitle">Zaproś do Tablicy CC</h3>' +
      '<p class="ccf-sub">Wyślij osobiste zaproszenie bliskiej osobie — bez nachalnych reklam i chaosu.</p>' +
      '<div class="ccf-field">' +
        '<label for="ccfSenderName">Twoje imię w powitaniu (opcjonalnie)</label>' +
        '<input type="text" id="ccfSenderName" maxlength="24" placeholder="np. Cezary">' +
      '</div>' +
      '<div class="ccf-linkbox">' +
        '<input type="text" id="ccfInviteUrl" readonly aria-label="Twój link zaproszeniowy">' +
        '<button type="button" class="ccf-btn ccf-btn-primary" id="ccfCopyBtn" style="flex:0 0 auto">Kopiuj</button>' +
      '</div>' +
      '<div class="ccf-share-grid">' +
        '<a class="ccf-btn ccf-btn-wa" id="ccfWaLink" target="_blank" rel="noopener noreferrer">WhatsApp</a>' +
        '<button type="button" class="ccf-btn" id="ccfShareNative">Messenger / Udostępnij</button>' +
      '</div>' +
      '<div class="ccf-qr">' +
        '<img id="ccfQrImg" alt="Kod QR z zaproszeniem na Tablicę Christian Culture" width="168" height="168" loading="lazy">' +
        '<small>Zeskanuj aparatem, aby otworzyć zaproszenie na telefonie</small>' +
      '</div>' +
      '<p class="ccf-meta-note" id="ccfInviteStat"></p>' +
    '</div>';
  document.body.appendChild(inviteDlg);

  function refreshCloudStatusText() {
    var el = document.getElementById('ccfCloudStatus');
    if (!el) return;
    var iosNote = isIOS() ? ' Na iPhonie push działa po dodaniu strony do ekranu głównego.' : '';
    if (cloud.user) {
      el.textContent = 'Zalogowano: synchronizacja preferencji w chmurze Christian Culture aktywna.'
        + (state.fcmToken ? ' Web Push włączony na tym urządzeniu.' : '')
        + iosNote;
    } else {
      el.textContent = 'Tryb gościa: ustawienia zapisują się lokalnie w tej przeglądarce. Zaloguj się przez Google / Lumina, aby zsynchronizować je między urządzeniami i włączyć Web Push.' + iosNote;
    }
  }

  async function initCloud() {
    if (cloud.ready) return cloud;
    try {
      var sdk = await import('/lumina-db.js?v=20261010_quickpost1');
      var ready = await sdk.ensureDbReady();
      if (!ready || !ready.auth || !ready.db) return cloud;
      await ready.auth.authStateReady();
      var user = ready.auth.currentUser;
      cloud.sdk = sdk;
      cloud.db = ready.db;
      cloud.user = (user && !user.isAnonymous) ? user : null;
      cloud.ready = true;
      if (cloud.user) {
        cloud.fs = await import(FIRESTORE_CDN);
        await hydrateFromFirestore();
      }
    } catch (e) {
      // Offline / guest fallback — never block UI
    }
    refreshCloudStatusText();
    return cloud;
  }

  async function hydrateFromFirestore() {
    if (!cloud.user || !cloud.db || !cloud.fs) return;
    try {
      var fRef = cloud.fs.doc(cloud.db, 'tablica_followers', cloud.user.uid);
      var fSnap = await cloud.fs.getDoc(fRef);
      if (fSnap.exists()) {
        var d = fSnap.data();
        if (typeof d.following === 'boolean') state.following = d.following;
        if (Array.isArray(d.topics) && d.topics.length) state.topics = d.topics;
        if (typeof d.quietHours === 'boolean') state.quietHours = d.quietHours;
        if (typeof d.skipSaturday === 'boolean') state.skipSaturday = d.skipSaturday;
        if (typeof d.digestGrouping === 'boolean') state.digestGrouping = d.digestGrouping;
        if (typeof d.fcmToken === 'string' && d.fcmToken) { state.fcmToken = d.fcmToken; state.pushEnabled = true; }
        if (typeof d.refCode === 'string' && d.refCode) state.refCode = d.refCode;
        if (d.createdAt) cloud.createdAt = d.createdAt;
        saveState(state);
        refreshFollowBtn();
      }
      var iRef = cloud.fs.doc(cloud.db, 'tablica_invites', state.refCode);
      var iSnap = await cloud.fs.getDoc(iRef);
      if (iSnap.exists()) {
        var idata = iSnap.data();
        cloud.serverAccepted = Number(idata.accepted) || 0;
        cloud.serverClicks = Number(idata.clicks) || 0;
      }
    } catch (e) {
      // Non-fatal: keep local state
    }
  }

  async function ensureInviteDoc() {
    if (!cloud.user || !cloud.db || !cloud.fs) return;
    try {
      var iRef = cloud.fs.doc(cloud.db, 'tablica_invites', state.refCode);
      var snap = await cloud.fs.getDoc(iRef);
      if (!snap.exists()) {
        await cloud.fs.setDoc(iRef, {
          ownerUid: cloud.user.uid,
          refCode: state.refCode,
          accepted: 0,
          clicks: 0,
          createdAt: cloud.fs.serverTimestamp(),
          updatedAt: cloud.fs.serverTimestamp()
        });
        cloud.serverAccepted = 0;
        cloud.serverClicks = 0;
      }
    } catch (e) {}
  }

  async function syncFollowToFirestore() {
    if (!cloud.user || !cloud.db || !cloud.fs) return false;
    try {
      var fRef = cloud.fs.doc(cloud.db, 'tablica_followers', cloud.user.uid);
      var payload = {
        uid: cloud.user.uid,
        following: Boolean(state.following),
        topics: (Array.isArray(state.topics) && state.topics.length ? state.topics : ['wszystko']).slice(0, 5),
        quietHours: Boolean(state.quietHours),
        skipSaturday: Boolean(state.skipSaturday),
        digestGrouping: Boolean(state.digestGrouping),
        fcmToken: state.fcmToken || null,
        invitedBy: state.invitedBy ? String(state.invitedBy).slice(0, 24) : null,
        refCode: String(state.refCode).slice(0, 24),
        createdAt: cloud.createdAt || cloud.fs.serverTimestamp(),
        updatedAt: cloud.fs.serverTimestamp()
      };
      await cloud.fs.setDoc(fRef, payload, { merge: false });
      await ensureInviteDoc();
      // Record real invite acceptance once if invitedBy belongs to someone else
      if (state.following && state.invitedBy && state.invitedBy !== state.refCode && !state.inviteAcceptedSent) {
        try {
          var invRef = cloud.fs.doc(cloud.db, 'tablica_invites', state.invitedBy);
          await cloud.fs.updateDoc(invRef, {
            accepted: cloud.fs.increment(1),
            updatedAt: cloud.fs.serverTimestamp()
          });
          state.inviteAcceptedSent = true;
          saveState(state);
        } catch (e) {}
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function closeDialogs() {
    followDlg.classList.remove('open');
    inviteDlg.classList.remove('open');
    document.body.style.overflow = '';
  }

  function openFollowDialog() {
    var wrap = document.getElementById('ccfTopicsWrap');
    wrap.innerHTML = TOPICS.map(function (t) {
      var checked = state.topics.indexOf(t.id) !== -1 ? ' checked' : '';
      return '<label class="ccf-check"><input type="checkbox" name="ccfTopic" value="' + t.id + '"' + checked + '> ' + t.label + '</label>';
    }).join('');
    document.getElementById('ccfQuiet').checked = Boolean(state.quietHours);
    document.getElementById('ccfSat').checked = Boolean(state.skipSaturday);
    document.getElementById('ccfGroup').checked = Boolean(state.digestGrouping);
    document.getElementById('ccfPush').checked = Boolean(state.pushEnabled);
    document.getElementById('ccfUnfollow').style.display = state.following ? 'inline-flex' : 'none';
    document.getElementById('ccfSaveFollow').textContent = state.following ? 'Zapisz ustawienia' : 'Zapisz i obserwuj';
    refreshCloudStatusText();
    followDlg.classList.add('open');
    document.body.style.overflow = 'hidden';
    initCloud();
  }

  function refreshInviteUi() {
    var url = inviteUrlFor(state);
    document.getElementById('ccfInviteUrl').value = url;
    document.getElementById('ccfWaLink').href = 'https://wa.me/?text=' + encodeURIComponent(inviteMessageFor(state));
    document.getElementById('ccfQrImg').src = 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=6&data=' + encodeURIComponent(url);
    var statText = (cloud.user && cloud.serverAccepted !== null)
      ? 'Twoje zaproszenia (chmura): ' + cloud.serverAccepted + ' osób dołączyło • Udostępnienia: ' + Math.max(cloud.serverClicks || 0, Number(state.inviteClicks) || 0) + ' • Kod: ' + state.refCode
      : 'Udostępnienia z tego urządzenia: ' + (Number(state.inviteClicks) || 0) + ' • Kod zaproszenia: ' + state.refCode;
    document.getElementById('ccfInviteStat').textContent = statText;
  }

  function openInviteDialog() {
    document.getElementById('ccfSenderName').value = state.senderName || '';
    refreshInviteUi();
    inviteDlg.classList.add('open');
    document.body.style.overflow = 'hidden';
    initCloud().then(function () {
      ensureInviteDoc().then(refreshInviteUi);
    });
  }

  followBtn.addEventListener('click', openFollowDialog);
  inviteBtn.addEventListener('click', openInviteDialog);

  [followDlg, inviteDlg].forEach(function (dlg) {
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.closest('[data-ccf-close]')) closeDialogs();
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && (followDlg.classList.contains('open') || inviteDlg.classList.contains('open'))) {
      closeDialogs();
    }
  });

  followDlg.addEventListener('change', function (e) {
    if (e.target.name !== 'ccfTopic') return;
    var allBox = followDlg.querySelector('input[name="ccfTopic"][value="wszystko"]');
    var others = [...followDlg.querySelectorAll('input[name="ccfTopic"]:not([value="wszystko"])')];
    if (e.target.value === 'wszystko' && e.target.checked) {
      others.forEach(function (b) { b.checked = false; });
    } else if (e.target.value !== 'wszystko' && e.target.checked && allBox) {
      allBox.checked = false;
    }
  });

  document.getElementById('ccfSaveFollow').addEventListener('click', async function () {
    var saveBtn = document.getElementById('ccfSaveFollow');
    saveBtn.disabled = true;
    var chosen = [...followDlg.querySelectorAll('input[name="ccfTopic"]:checked')].map(function (b) { return b.value; });
    state.topics = chosen.length ? chosen : ['wszystko'];
    state.quietHours = document.getElementById('ccfQuiet').checked;
    state.skipSaturday = document.getElementById('ccfSat').checked;
    state.digestGrouping = document.getElementById('ccfGroup').checked;
    var wantPush = document.getElementById('ccfPush').checked;
    state.pushEnabled = wantPush;
    state.following = true;

    await initCloud();
    if (wantPush && cloud.user && cloud.sdk && typeof cloud.sdk.requestCourseNotificationToken === 'function') {
      try {
        var tok = await cloud.sdk.requestCourseNotificationToken(cloud.user.uid);
        if (tok) {
          state.fcmToken = tok;
        } else {
          state.pushEnabled = false;
          showToast('Nie udało się włączyć Web Push (sprawdź zgodę przeglądarki).');
        }
      } catch (e) {
        state.pushEnabled = false;
      }
    } else if (!wantPush) {
      state.fcmToken = null;
    }

    saveState(state);
    var synced = await syncFollowToFirestore();
    refreshFollowBtn();
    saveBtn.disabled = false;
    closeDialogs();
    showToast(synced
      ? (state.fcmToken ? 'Obserwujesz Tablicę — chmura i Web Push aktywne!' : 'Obserwujesz Tablicę — zapisano w chmurze!')
      : 'Obserwujesz Tablicę (zapisano lokalnie na tym urządzeniu).');
  });

  document.getElementById('ccfUnfollow').addEventListener('click', async function () {
    state.following = false;
    state.pushEnabled = false;
    state.fcmToken = null;
    saveState(state);
    await syncFollowToFirestore();
    refreshFollowBtn();
    closeDialogs();
    showToast('Wyłączono obserwowanie Tablicy.');
  });

  document.getElementById('ccfSenderName').addEventListener('input', function (e) {
    state.senderName = sanitizeName(e.target.value);
    saveState(state);
    refreshInviteUi();
  });

  async function bumpInviteClick() {
    state.inviteClicks = (Number(state.inviteClicks) || 0) + 1;
    saveState(state);
    if (cloud.user && cloud.db && cloud.fs) {
      try {
        await ensureInviteDoc();
        var iRef = cloud.fs.doc(cloud.db, 'tablica_invites', state.refCode);
        await cloud.fs.updateDoc(iRef, {
          clicks: cloud.fs.increment(1),
          updatedAt: cloud.fs.serverTimestamp()
        });
        cloud.serverClicks = (cloud.serverClicks || 0) + 1;
      } catch (e) {}
    }
    refreshInviteUi();
  }

  document.getElementById('ccfCopyBtn').addEventListener('click', function () {
    var url = inviteUrlFor(state);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        bumpInviteClick();
        showToast('Skopiowano link zaproszeniowy!');
      }).catch(function () {
        window.prompt('Skopiuj link:', url);
      });
    } else {
      window.prompt('Skopiuj link:', url);
    }
  });

  document.getElementById('ccfWaLink').addEventListener('click', function () { bumpInviteClick(); });

  document.getElementById('ccfShareNative').addEventListener('click', function () {
    var msg = inviteMessageFor(state);
    var url = inviteUrlFor(state);
    if (navigator.share) {
      navigator.share({ title: 'Tablica Christian Culture', text: msg, url: url })
        .then(function () { bumpInviteClick(); })
        .catch(function () {});
    } else {
      document.getElementById('ccfCopyBtn').click();
    }
  });

  // Soft background cloud hydration (non-blocking)
  setTimeout(function () { initCloud(); }, 2500);
})();
