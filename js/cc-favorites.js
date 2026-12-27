/**
 * ══════════════════════════════════════════════════════════════════════════
 * CHRISTIAN CULTURE & LUMINA — CCFavorites (Ulubione CC)
 * Plik: /js/cc-favorites.js
 * 
 * Uniwersalna wtyczka „Dodaj stronę do ulubionych” w całym ekosystemie CC:
 * - Działa na wszystkich podstronach polskieradio.cc.
 * - Bezpieczna synchronizacja w czasie rzeczywistym z Firebase Firestore
 *   (/users/{userId}/favorites/{favId}) dla użytkowników LUMINA.
 * - Płynny fallback do LocalStorage dla sesji offline i gości, z automatyczną
 *   migracją po zalogowaniu (bez utraty danych i bez duplikatów).
 * - Spójna estetyka Imperial Gold & Obsidian, min. 44px cel dotyku, ZERO COST,
 *   brak kolizji z odtwarzaczami, czatem i przyciskiem powrotu na górę.
 * ══════════════════════════════════════════════════════════════════════════
 */

(function () {
  'use strict';

  if (window.CCFavoritesInitialized) return;
  window.CCFavoritesInitialized = true;

  const STORAGE_KEY = 'cc_user_favorites';
  const HISTORY_KEY = 'cc_user_visit_history';
  const HISTORY_SETTINGS_KEY = 'cc_history_settings';

  let localFavorites = [];
  let firestoreDb = null;
  let authInstance = null;
  let currentUser = null;
  let listeners = [];
  let isSyncing = false;

  // 1. Pomocnicze funkcje bezpieczeństwa i kodowania
  function safeEscape(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function generateFavId(url) {
    const clean = (url || window.location.pathname)
      .toLowerCase()
      .replace(/^https?:\/\/[^/]+/i, '')
      .replace(/\/index\.html$/i, '')
      .replace(/\.html$/i, '')
      .replace(/^\/+|\/+$/g, '') || 'home';
    return clean.replace(/[^a-z0-9_-]/g, '_');
  }

  function getPageMeta() {
    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || window.location.pathname;
    let title = document.title || 'Strona Christian Culture';
    title = title.split('—')[0].split('|')[0].split('·')[0].trim();

    // Wykrywanie kategorii strony
    const path = window.location.pathname.toLowerCase();
    let category = 'Portal & Społeczność';
    let icon = '🌟';

    if (path.includes('biblia') || path.includes('werset') || path.includes('czuwanie')) {
      category = 'Słowo Boże & Modlitwa';
      icon = '📖';
    } else if (path.includes('akademia') || path.includes('kurs')) {
      category = 'Akademia & Kursy';
      icon = '🎓';
    } else if (path.includes('radio') || path.includes('player') || path.includes('muzyka') || path.includes('uwielbienie')) {
      category = 'Muzyka & Radio';
      icon = '🎵';
    } else if (path.includes('vod') || path.includes('kino') || path.includes('film')) {
      category = 'Kino VOD & Wideo';
      icon = '🎬';
    } else if (path.includes('news') || path.includes('nauka') || path.includes('historia')) {
      category = 'Wiedza & Publicystyka';
      icon = '📰';
    }

    return {
      id: generateFavId(canonical),
      url: window.location.pathname + (window.location.search || ''),
      title: title || 'Christian Culture',
      category: category,
      icon: icon,
      addedAt: new Date().toISOString()
    };
  }

  // 2. Ładowanie i zapisywanie lokalne (LocalStorage)
  function loadLocalFavorites() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      localFavorites = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(localFavorites)) localFavorites = [];
    } catch (e) {
      localFavorites = [];
    }
    return localFavorites;
  }

  function saveLocalFavorites(favs) {
    localFavorites = favs;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favs));
    } catch (e) {}
    notifyListeners();
  }

  function notifyListeners() {
    listeners.forEach(cb => {
      try { cb([...localFavorites]); } catch (e) {}
    });
    updateButtonUI();
  }

  // 3. Integracja z Firestore
  async function resolveFirebase() {
    if (firestoreDb && currentUser) return { db: firestoreDb, user: currentUser };

    // A. Próba z LuminaDB
    if (window.LuminaDB?.ensureDbReady) {
      try {
        const ready = await window.LuminaDB.ensureDbReady();
        firestoreDb = ready.db || window.firebaseDb;
        authInstance = ready.auth || window.firebaseAuth;
      } catch (e) {}
    }

    // B. Globalne obiekty Firebase
    if (!firestoreDb && window.firebaseDb) firestoreDb = window.firebaseDb;
    if (!authInstance && window.firebaseAuth) authInstance = window.firebaseAuth;

    // C. Odczyt bieżącego użytkownika
    if (authInstance?.currentUser) {
      currentUser = authInstance.currentUser;
    } else if (window.LuminaDB?.getCurrentUser) {
      const u = window.LuminaDB.getCurrentUser();
      if (u?.uid) currentUser = u;
    }

    return { db: firestoreDb, user: currentUser };
  }

  async function syncFromFirestore() {
    const { db, user } = await resolveFirebase();
    if (!db || !user?.uid || isSyncing) return;
    isSyncing = true;

    try {
      // Dynamiczny import lub globalne metody Firestore
      let docsList = [];
      if (window.firebaseFirestoreSDK?.getDocs) {
        const colRef = window.firebaseFirestoreSDK.collection(db, `users/${user.uid}/favorites`);
        const snap = await window.firebaseFirestoreSDK.getDocs(colRef);
        snap.forEach(d => docsList.push(d.data()));
      } else if (window.getDocs && window.collection) {
        const colRef = window.collection(db, `users/${user.uid}/favorites`);
        const snap = await window.getDocs(colRef);
        snap.forEach(d => docsList.push(d.data()));
      } else {
        // Fallback REST / Document API
        const token = user.getIdToken ? await user.getIdToken() : null;
        if (token) {
          const res = await fetch(`https://firestore.googleapis.com/v1/projects/lumina-cc/databases/(default)/documents/users/${user.uid}/favorites`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res.ok) {
            const json = await res.json();
            if (json.documents) {
              docsList = json.documents.map(d => {
                const f = d.fields || {};
                return {
                  id: f.id?.stringValue || '',
                  url: f.url?.stringValue || '',
                  title: f.title?.stringValue || '',
                  category: f.category?.stringValue || '',
                  icon: f.icon?.stringValue || '🌟',
                  addedAt: f.addedAt?.stringValue || ''
                };
              });
            }
          }
        }
      }

      if (docsList.length > 0) {
        // Połącz z lokalnymi, bez duplikatów
        const map = new Map();
        localFavorites.forEach(f => map.set(f.id, f));
        docsList.forEach(f => map.set(f.id, f));
        saveLocalFavorites(Array.from(map.values()));
      } else if (localFavorites.length > 0) {
        // Wypchnij lokalne do Firestore (migracja początkowa)
        for (const fav of localFavorites) {
          await writeFavoriteToFirestore(user.uid, fav);
        }
      }
    } catch (err) {
      console.warn('[CCFavorites] Synchronizacja chmurowa odłożona:', err?.message || err);
    } finally {
      isSyncing = false;
    }
  }

  async function writeFavoriteToFirestore(uid, fav) {
    const { db, user } = await resolveFirebase();
    if (!db || !uid) return;

    try {
      if (window.firebaseFirestoreSDK?.setDoc) {
        const docRef = window.firebaseFirestoreSDK.doc(db, `users/${uid}/favorites`, fav.id);
        await window.firebaseFirestoreSDK.setDoc(docRef, fav, { merge: true });
      } else if (window.setDoc && window.doc) {
        const docRef = window.doc(db, `users/${uid}/favorites`, fav.id);
        await window.setDoc(docRef, fav, { merge: true });
      } else {
        // REST
        const token = user?.getIdToken ? await user.getIdToken() : null;
        if (token) {
          await fetch(`https://firestore.googleapis.com/v1/projects/lumina-cc/databases/(default)/documents/users/${uid}/favorites/${fav.id}`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fields: {
                id: { stringValue: fav.id },
                url: { stringValue: fav.url },
                title: { stringValue: fav.title },
                category: { stringValue: fav.category },
                icon: { stringValue: fav.icon },
                addedAt: { stringValue: fav.addedAt }
              }
            })
          });
        }
      }
    } catch (e) {
      console.warn('[CCFavorites] Zapis do Firestore odłożony:', e?.message || e);
    }
  }

  async function deleteFavoriteFromFirestore(uid, favId) {
    const { db, user } = await resolveFirebase();
    if (!db || !uid) return;

    try {
      if (window.firebaseFirestoreSDK?.deleteDoc) {
        const docRef = window.firebaseFirestoreSDK.doc(db, `users/${uid}/favorites`, favId);
        await window.firebaseFirestoreSDK.deleteDoc(docRef);
      } else if (window.deleteDoc && window.doc) {
        const docRef = window.doc(db, `users/${uid}/favorites`, favId);
        await window.deleteDoc(docRef);
      } else {
        const token = user?.getIdToken ? await user.getIdToken() : null;
        if (token) {
          await fetch(`https://firestore.googleapis.com/v1/projects/lumina-cc/databases/(default)/documents/users/${uid}/favorites/${favId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
          });
        }
      }
    } catch (e) {
      console.warn('[CCFavorites] Usunięcie z Firestore odłożone:', e?.message || e);
    }
  }

  // 4. API Publiczne Ulubionych
  async function isFavorite(url) {
    const targetId = generateFavId(url || window.location.pathname);
    return localFavorites.some(f => f.id === targetId);
  }

  async function addFavorite(item) {
    const fav = item || getPageMeta();
    fav.id = fav.id || generateFavId(fav.url);
    fav.addedAt = fav.addedAt || new Date().toISOString();

    const existingIndex = localFavorites.findIndex(f => f.id === fav.id);
    if (existingIndex >= 0) {
      localFavorites[existingIndex] = fav;
    } else {
      localFavorites.unshift(fav);
    }
    saveLocalFavorites([...localFavorites]);

    const { user } = await resolveFirebase();
    if (user?.uid) {
      await writeFavoriteToFirestore(user.uid, fav);
    }
    showToast(`⭐ Dodano do Ulubionych: "${fav.title}"`, true);
    return fav;
  }

  async function removeFavorite(urlOrId) {
    const targetId = generateFavId(urlOrId);
    const removed = localFavorites.find(f => f.id === targetId);
    const updated = localFavorites.filter(f => f.id !== targetId);
    saveLocalFavorites(updated);

    const { user } = await resolveFirebase();
    if (user?.uid) {
      await deleteFavoriteFromFirestore(user.uid, targetId);
    }
    if (removed) {
      showToast(`Usunięto z Ulubionych: "${removed.title}"`, false);
    }
    return targetId;
  }

  async function toggleFavorite(item) {
    const fav = item || getPageMeta();
    const isFav = await isFavorite(fav.url);
    if (isFav) {
      await removeFavorite(fav.url);
      return false;
    } else {
      await addFavorite(fav);
      return true;
    }
  }

  function getFavorites() {
    return [...localFavorites];
  }

  function onFavoritesChange(callback) {
    if (typeof callback === 'function') {
      listeners.push(callback);
      callback([...localFavorites]);
    }
    return () => {
      listeners = listeners.filter(cb => cb !== callback);
    };
  }

  // 5. Opcjonalna Historia Odwiedzin (za zgodą)
  function recordPageVisit() {
    try {
      const settings = JSON.parse(localStorage.getItem(HISTORY_SETTINGS_KEY) || '{"enabled":true}');
      if (!settings.enabled) return;

      const path = window.location.pathname;
      if (path.includes('admin') || path.includes('embed') || path.includes('live')) return;

      let history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      const currentMeta = getPageMeta();

      // Usuń duplikat bieżącej strony i wstaw na początek
      history = history.filter(h => h.id !== currentMeta.id);
      history.unshift({
        id: currentMeta.id,
        url: currentMeta.url,
        title: currentMeta.title,
        category: currentMeta.category,
        icon: currentMeta.icon,
        visitedAt: new Date().toISOString()
      });

      // Zachowaj maks. 12 ostatnich stron
      if (history.length > 12) history = history.slice(0, 12);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (e) {}
  }

  function getVisitHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function clearVisitHistory() {
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch (e) {}
  }

  function setHistoryEnabled(enabled) {
    try {
      localStorage.setItem(HISTORY_SETTINGS_KEY, JSON.stringify({ enabled: Boolean(enabled) }));
      if (!enabled) clearVisitHistory();
    } catch (e) {}
  }

  function isHistoryEnabled() {
    try {
      const settings = JSON.parse(localStorage.getItem(HISTORY_SETTINGS_KEY) || '{"enabled":true}');
      return Boolean(settings.enabled);
    } catch (e) {
      return true;
    }
  }

  // 6. Toast & Komunikat UI
  function showToast(text, isAdded) {
    let toast = document.getElementById('ccFavToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'ccFavToast';
      toast.style.cssText = `
        position: fixed;
        bottom: 84px;
        left: 50%;
        transform: translateX(-50%) translateY(20px);
        background: rgba(15, 20, 30, 0.95);
        color: #f1f5f9;
        border: 1px solid rgba(196, 163, 90, 0.45);
        padding: 10px 18px;
        border-radius: 9999px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.6), 0 0 20px rgba(196, 163, 90, 0.25);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 0.88rem;
        font-weight: 600;
        z-index: 9999999;
        opacity: 0;
        pointer-events: auto;
        transition: all 0.24s cubic-bezier(0.16, 1, 0.3, 1);
        display: flex;
        align-items: center;
        gap: 10px;
        white-space: nowrap;
      `;
      document.body.appendChild(toast);
    }

    let innerHtml = `<span>${safeEscape(text)}</span>`;
    if (isAdded) {
      innerHtml += `<a href="/moje-centrum" style="color:#ffd978; text-decoration:underline; font-weight:700; margin-left:4px; font-size:0.82rem;">Moje Centrum &rarr;</a>`;
    }
    toast.innerHTML = innerHtml;
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(20px)';
    }, 3200);
  }

  // 7. Wstrzykiwanie Przycisków i Stylów UI
  function ensureStyles() {
    if (document.getElementById('cc-fav-styles')) return;
    const style = document.createElement('style');
    style.id = 'cc-fav-styles';
    style.textContent = `
      .cc-fav-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-width: 44px;
        min-height: 44px;
        padding: 6px 12px;
        border-radius: 12px;
        border: 1px solid rgba(196, 163, 90, 0.35);
        background: rgba(255, 255, 255, 0.05);
        color: #d1d5db;
        font-family: inherit;
        font-size: 0.84rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.18s cubic-bezier(0.16, 1, 0.3, 1);
        touch-action: manipulation;
        box-sizing: border-box;
      }
      .cc-fav-btn:hover {
        background: rgba(196, 163, 90, 0.15);
        border-color: rgba(196, 163, 90, 0.6);
        color: #f1f5f9;
      }
      .cc-fav-btn.is-active {
        background: linear-gradient(135deg, rgba(196, 163, 90, 0.25), rgba(217, 119, 6, 0.2));
        border-color: #c4a35a;
        color: #ffd978;
        box-shadow: 0 0 14px rgba(196, 163, 90, 0.3);
      }
      .cc-fav-btn svg {
        width: 18px;
        height: 18px;
        fill: none;
        stroke: currentColor;
        stroke-width: 2;
        transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .cc-fav-btn.is-active svg {
        fill: #c4a35a;
        stroke: #c4a35a;
        transform: scale(1.1);
      }

      /* ── Gwiazdka w Górnej Belce (Top Bar Star) - kształt i kolor identyczny z przyciskiem + (MENU CC) ── */
      .cc-topbar-fav-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        min-width: 40px;
        min-height: 40px;
        padding: 0;
        border-radius: 9999px;
        border: 1.5px solid var(--border-gold-low, rgba(212, 169, 74, 0.35));
        background: rgba(0, 0, 0, 0.6);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        color: var(--gold-primary, #D4A94A);
        cursor: pointer;
        transition: all 0.3s ease;
        touch-action: manipulation;
        box-sizing: border-box;
        flex-shrink: 0;
        margin: 0 4px;
        overflow: hidden;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.4);
      }
      .cc-topbar-fav-btn:hover {
        background: rgba(212, 169, 74, 0.25) !important;
        border-color: var(--gold-primary, #D4A94A) !important;
        box-shadow: 0 0 20px rgba(212, 169, 74, 0.6) !important;
        color: var(--gold-primary, #D4A94A) !important;
        transform: scale(1.08);
      }
      .cc-topbar-fav-btn.is-active {
        background: rgba(212, 169, 74, 0.25) !important;
        border-color: var(--gold-primary, #D4A94A) !important;
        box-shadow: 0 0 18px rgba(212, 169, 74, 0.55) !important;
        color: var(--gold-primary, #D4A94A) !important;
      }
      .cc-topbar-fav-btn svg {
        width: 18px;
        height: 18px;
        min-width: 18px;
        min-height: 18px;
        flex-shrink: 0;
        display: block;
        fill: none;
        stroke: var(--gold-primary, #D4A94A);
        stroke-width: 2;
        stroke-linecap: round;
        stroke-linejoin: round;
        transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), fill 0.25s ease, stroke 0.25s ease;
      }
      .cc-topbar-fav-btn:hover svg {
        stroke: var(--gold-primary, #D4A94A);
        transform: scale(1.15);
      }
      .cc-topbar-fav-btn.is-active svg {
        fill: #c4a35a;
        stroke: #c4a35a;
        transform: scale(1.12);
        animation: ccStarPulse 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      }
      @keyframes ccStarPulse {
        0% { transform: scale(0.8); }
        50% { transform: scale(1.35); }
        100% { transform: scale(1.12); }
      }

      /* Organizer Bliżej Boga 2027 (Czarek 2026-12-27): gwiazdka siedzi
         W belce nagłówka, wyśrodkowana w jej wysokości — bez okręgu
         i bez pływania na granicy belki. Cel dotyku 44px, sama konturowa
         gwiazdka, tło przezroczyste. */
      .cc-topbar-fav-btn.cc-organizer-fav-btn {
        width: 44px;
        height: 44px;
        min-width: 44px;
        min-height: 44px;
        margin: 0;
        border: 0 !important;
        border-radius: 0 !important;
        background: transparent !important;
        box-shadow: none !important;
        position: static !important;
        transform: none !important;
        backdrop-filter: none;
        -webkit-backdrop-filter: none;
        align-self: center;
      }
      .cc-topbar-fav-btn.cc-organizer-fav-btn:hover,
      .cc-topbar-fav-btn.cc-organizer-fav-btn.is-active {
        background: transparent !important;
        border: 0 !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        transform: none;
      }
      .cc-topbar-fav-btn.cc-organizer-fav-btn svg {
        width: 22px;
        height: 22px;
        min-width: 22px;
        min-height: 22px;
      }

      /* Pływająca belka dla stron bez dedykowanego kontenera nawigacji */
      .cc-floating-topbar-wrap {
        position: fixed;
        top: max(14px, env(safe-area-inset-top));
        right: max(16px, env(safe-area-inset-right));
        z-index: 995;
        display: flex;
        align-items: center;
        pointer-events: auto;
        transition: opacity 0.2s ease, visibility 0.2s ease;
      }

      body:has(.cc-chat-drawer-overlay.is-open) .cc-floating-topbar-wrap,
      .cc-chat-drawer-overlay.is-open ~ .cc-floating-topbar-wrap {
        opacity: 0 !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }

      /* Motyw Jasny */
      [data-theme="light"] .cc-fav-btn,
      [data-lumina-theme="light"] .cc-fav-btn {
        background: #ffffff;
        border-color: #cbd5e1;
        color: #475569;
      }
      [data-theme="light"] .cc-fav-btn:hover,
      [data-lumina-theme="light"] .cc-fav-btn:hover {
        background: #f8fafc;
        border-color: #c4a35a;
        color: #0f172a;
      }
      [data-theme="light"] .cc-fav-btn.is-active,
      [data-lumina-theme="light"] .cc-fav-btn.is-active {
        background: #fef3c7;
        border-color: #d97706;
        color: #92400e;
      }
      [data-theme="light"] .cc-topbar-fav-btn,
      [data-lumina-theme="light"] .cc-topbar-fav-btn {
        background: rgba(255, 255, 255, 0.9);
        border-color: rgba(196, 163, 90, 0.45);
        color: #8a6a1a;
        box-shadow: 0 2px 8px rgba(0,0,0,0.06);
      }
      [data-theme="light"] .cc-topbar-fav-btn:hover,
      [data-lumina-theme="light"] .cc-topbar-fav-btn:hover {
        background: #fefce8 !important;
        border-color: #c4a35a !important;
        color: #b45309 !important;
      }
      [data-theme="light"] .cc-topbar-fav-btn.is-active,
      [data-lumina-theme="light"] .cc-topbar-fav-btn.is-active {
        background: #fef3c7 !important;
        border-color: #d97706 !important;
        color: #b45309 !important;
        box-shadow: 0 0 14px rgba(217, 119, 6, 0.25) !important;
      }
      [data-theme="light"] .cc-topbar-fav-btn.is-active svg,
      [data-lumina-theme="light"] .cc-topbar-fav-btn.is-active svg {
        fill: #d97706;
        stroke: #d97706;
      }

      /* ── Standard dla wszystkich lekcji i rozważań (.ak-header / .cin-header / .cin-topbar) ── */
      .ak-header .cc-topbar-fav-btn,
      .cin-header .cc-topbar-fav-btn,
      .cin-topbar .cc-topbar-fav-btn {
        width: 38px !important;
        height: 38px !important;
        min-width: 38px !important;
        min-height: 38px !important;
        padding: 0 !important;
        margin: 0 !important;
        border-radius: 9999px !important;
        border: 1px solid rgba(245, 158, 11, 0.35);
        background: rgba(245, 158, 11, 0.10);
        color: #fcd34d;
        box-shadow: none;
        backdrop-filter: none;
        -webkit-backdrop-filter: none;
        overflow: hidden;
      }
      .ak-header .cc-topbar-fav-btn:hover,
      .cin-header .cc-topbar-fav-btn:hover,
      .cin-topbar .cc-topbar-fav-btn:hover,
      .ak-header .cc-topbar-fav-btn.is-active,
      .cin-header .cc-topbar-fav-btn.is-active,
      .cin-topbar .cc-topbar-fav-btn.is-active {
        background: rgba(245, 158, 11, 0.22) !important;
        border-color: #f59e0b !important;
        color: #fde68a !important;
        box-shadow: 0 0 14px rgba(245, 158, 11, 0.35) !important;
        transform: scale(1.06);
      }
      .ak-header .cc-topbar-fav-btn svg,
      .cin-header .cc-topbar-fav-btn svg,
      .cin-topbar .cc-topbar-fav-btn svg {
        width: 16px;
        height: 16px;
        min-width: 16px;
        min-height: 16px;
        stroke: currentColor;
      }
      .ak-header .cc-topbar-fav-btn.is-active svg,
      .cin-header .cc-topbar-fav-btn.is-active svg,
      .cin-topbar .cc-topbar-fav-btn.is-active svg {
        fill: #f59e0b;
        stroke: #f59e0b;
      }
      [data-theme="light"] .ak-header .cc-topbar-fav-btn,
      [data-lumina-theme="light"] .ak-header .cc-topbar-fav-btn,
      [data-theme="light"] .cin-header .cc-topbar-fav-btn,
      [data-lumina-theme="light"] .cin-header .cc-topbar-fav-btn,
      [data-theme="light"] .cin-topbar .cc-topbar-fav-btn,
      [data-lumina-theme="light"] .cin-topbar .cc-topbar-fav-btn {
        background: rgba(212, 169, 74, 0.12);
        border-color: rgba(184, 142, 62, 0.45);
        color: #8c6d23;
        box-shadow: none;
      }
      [data-theme="light"] .ak-header .cc-topbar-fav-btn:hover,
      [data-lumina-theme="light"] .ak-header .cc-topbar-fav-btn:hover,
      [data-theme="light"] .cin-header .cc-topbar-fav-btn:hover,
      [data-lumina-theme="light"] .cin-header .cc-topbar-fav-btn:hover,
      [data-theme="light"] .cin-topbar .cc-topbar-fav-btn:hover,
      [data-lumina-theme="light"] .cin-topbar .cc-topbar-fav-btn:hover {
        background: rgba(212, 169, 74, 0.22) !important;
        border-color: #c4a35a !important;
        color: #6b5216 !important;
      }
      [data-theme="light"] .ak-header .cc-topbar-fav-btn.is-active,
      [data-lumina-theme="light"] .ak-header .cc-topbar-fav-btn.is-active,
      [data-theme="light"] .cin-header .cc-topbar-fav-btn.is-active,
      [data-lumina-theme="light"] .cin-header .cc-topbar-fav-btn.is-active,
      [data-theme="light"] .cin-topbar .cc-topbar-fav-btn.is-active,
      [data-lumina-theme="light"] .cin-topbar .cc-topbar-fav-btn.is-active {
        background: #fef3c7 !important;
        border-color: #d97706 !important;
        color: #b45309 !important;
        box-shadow: 0 0 12px rgba(217, 119, 6, 0.25) !important;
      }
      [data-theme="light"] .ak-header .cc-topbar-fav-btn.is-active svg,
      [data-lumina-theme="light"] .ak-header .cc-topbar-fav-btn.is-active svg,
      [data-theme="light"] .cin-header .cc-topbar-fav-btn.is-active svg,
      [data-lumina-theme="light"] .cin-header .cc-topbar-fav-btn.is-active svg,
      [data-theme="light"] .cin-topbar .cc-topbar-fav-btn.is-active svg,
      [data-lumina-theme="light"] .cin-topbar .cc-topbar-fav-btn.is-active svg {
        fill: #d97706;
        stroke: #d97706;
      }

      /* Integracja z paskiem szybkiej nawigacji CC GO (.quick) */
      .quick .cc-topbar-fav-btn {
        width: 76px;
        min-width: 76px;
        height: auto;
        min-height: auto;
        padding: 0;
        margin: 0;
        border: 0;
        border-radius: 0;
        background: transparent;
        backdrop-filter: none;
        -webkit-backdrop-filter: none;
        box-shadow: none;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        font: inherit;
        font-size: 0.74rem;
        font-weight: 700;
        color: var(--ink, #fff);
        line-height: inherit;
      }
      .quick .cc-topbar-fav-btn span {
        font-size: 0.74rem;
        font-weight: 700;
        color: var(--ink, #fff);
        line-height: 1.2;
      }
      .quick .cc-topbar-fav-btn .ic,
      .quick .cc-topbar-fav-btn svg.ic {
        width: 52px;
        height: 52px;
        min-width: 52px;
        min-height: 52px;
        padding: 14px;
        border-radius: 18px;
        background: var(--surface, #083a46);
        border: 1px solid var(--line, rgba(24, 228, 242, 0.18));
        color: var(--ink, #fff);
        box-shadow: var(--shadow-sm, 0 2px 8px rgba(0,0,0,0.12));
        stroke-width: 1.9;
        box-sizing: border-box;
        transition: background 0.2s, border-color 0.2s, color 0.2s, fill 0.2s;
      }
      .quick .cc-topbar-fav-btn:hover,
      [data-theme="light"] .quick .cc-topbar-fav-btn:hover,
      [data-lumina-theme="light"] .quick .cc-topbar-fav-btn:hover {
        background: transparent;
        border-color: transparent;
        transform: none;
        color: var(--ink, #fff);
      }
      .quick .cc-topbar-fav-btn:hover .ic,
      .quick .cc-topbar-fav-btn:hover svg.ic {
        background: var(--yellow, #ffd23f);
        border-color: var(--yellow, #ffd23f);
        color: #0b1a24;
        transform: none;
      }
      .quick .cc-topbar-fav-btn.is-active,
      [data-theme="light"] .quick .cc-topbar-fav-btn.is-active,
      [data-lumina-theme="light"] .quick .cc-topbar-fav-btn.is-active {
        background: transparent;
        border-color: transparent;
        box-shadow: none;
      }
      .quick .cc-topbar-fav-btn.is-active .ic,
      .quick .cc-topbar-fav-btn.is-active svg.ic {
        background: var(--surface, #083a46);
        border-color: var(--yellow, #ffd23f);
        color: var(--yellow, #ffd23f);
        fill: currentColor;
        box-shadow: none;
        animation: none;
      }
      .quick .cc-topbar-fav-btn.is-active:hover .ic,
      .quick .cc-topbar-fav-btn.is-active:hover svg.ic {
        background: var(--yellow, #ffd23f);
        border-color: var(--yellow, #ffd23f);
        color: #0b1a24;
        fill: #0b1a24;
      }
    `;
    document.head.appendChild(style);
  }

  function updateButtonUI() {
    const isFav = localFavorites.some(f => f.id === generateFavId(window.location.pathname));
    document.querySelectorAll('[data-cc-favorite-toggle]').forEach(btn => {
      if (isFav) {
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        btn.setAttribute('title', 'Strona jest w Twoich Ulubionych (kliknij, aby usunąć)');
        const textSpan = btn.querySelector('.cc-fav-text');
        if (textSpan) textSpan.textContent = 'W Ulubionych';
      } else {
        btn.classList.remove('is-active');
        btn.setAttribute('aria-pressed', 'false');
        btn.setAttribute('title', 'Dodaj tę stronę do Ulubionych');
        const textSpan = btn.querySelector('.cc-fav-text');
        if (textSpan) textSpan.textContent = 'Dodaj do ulubionych';
      }
    });
  }

  // 8. Wstrzykiwanie Gwiazdki w Górnej Belce (Top Bar Integration)
  function injectTopBarFavoriteButton() {
    const path = window.location.pathname.toLowerCase();
    const existingBtn = document.getElementById('ccTopBarFavBtn');
    if (existingBtn) {
      if (/^\/organizer\/2027(?:\/|$)/.test(path)) {
        const organizerHeader = document.querySelector('header');
        if (organizerHeader && existingBtn.parentElement !== organizerHeader) organizerHeader.appendChild(existingBtn);
        existingBtn.classList.add('cc-organizer-fav-btn');
        // Organizer: zadna plywajaca gwiazdka w okregu ani duplikat poza belka
        // (Czarek 2026-12-27) — usuwamy stare wrapy i dodatkowe przyciski.
        document.querySelectorAll('.cc-floating-topbar-wrap').forEach(w => w.remove());
        document.querySelectorAll('#ccTopBarFavBtn').forEach(b => { if (b !== existingBtn) b.remove(); });
      }
      return;
    }
    // Bezpieczeństwo kanałów transmisyjnych LIVE i narzędzi operatorskich
    if (/(?:live|stream|obs|embed|admin|cctv24)/i.test(path)) return;

    // Na stronach portali CCN gwiazdka nie może kolidować z belką ekosystemu ani tożsamością kanału
    const isCcn = /^\/(?:news|nauka|historia|biologia|prawo|seks|kultura|biznes|kuchnia|ziu|ogloszenia|wspolpraca|network|biblioteka|edukacja|psychologia|finanse|technologie|misje|apologetyka)(?:\/|\.html|$)/i.test(path)
      || (typeof document !== 'undefined' && !!document.querySelector?.('.news-brand-row, .ccn-brand-bar, .ccn-site-nav, .ccn-article-wrapper, .news-ecosystem-strip, header img[src*="ccn-logo"]'));
    if (isCcn) return;

    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.id = 'ccTopBarFavBtn';
    favBtn.className = 'cc-topbar-fav-btn cc-fav-btn';
    favBtn.setAttribute('data-cc-favorite-toggle', 'true');
    favBtn.setAttribute('aria-label', 'Dodaj tę stronę do Ulubionych');
    favBtn.setAttribute('title', 'Dodaj tę stronę do Ulubionych');
    favBtn.innerHTML = `
      <svg class="cc-fav-star-icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
      </svg>
    `;

    let mounted = false;

    // 0. Organizer Bliżej Boga 2027: gwiazdka W belce nagłówka (header jest
    // flex z align-items:center), nigdy jako pływający okrąg na jej granicy.
    if (/^\/organizer\/2027(?:\/|$)/.test(path)) {
      const organizerHeader = document.querySelector('header');
      if (organizerHeader) {
        favBtn.classList.add('cc-organizer-fav-btn');
        organizerHeader.appendChild(favBtn);
        mounted = true;
      }
    }

    // 1. Standard dla wszystkich lekcji i rozważań Akademii Biblijnej LUMINA (.ak-header, .cin-header, .cin-topbar)
    const academySupportAnchor = mounted ? null : document.querySelector(
      '.ak-header a[href*="patronite"], .cin-header .cin-btn-support, .cin-topbar .cin-btn-support'
    );
    if (academySupportAnchor && academySupportAnchor.parentElement) {
      academySupportAnchor.insertAdjacentElement('beforebegin', favBtn);
      mounted = true;
    } else {
      const academyAuthAnchor = document.querySelector(
        '.ak-header #cc-auth-nav-container, .ak-header [data-cc-auth-mount], .cin-header #cc-auth-nav-container, .cin-header [data-cc-auth-mount], .cin-topbar #cc-auth-nav-container, .cin-topbar [data-cc-auth-mount]'
      );
      if (academyAuthAnchor && academyAuthAnchor.parentElement) {
        academyAuthAnchor.insertAdjacentElement('beforebegin', favBtn);
        mounted = true;
      }
    }

    const candidates = [
      '.hub-nav-actions',                                                // Moje Centrum CC (/moje-centrum)
      '.lumina-nav-actions',                                             // Portal LUMINA, Tablica, Profile (/lumina, /tablica, /lumina-profile)
      '.site-header .nav-right',                                         // Biblijne Uwielbienie (/BiblijneUwielbienie)
      '.nav-right',                                                      // Ogólne belki nav-right
      '#quickActionsMenu',                                               // Strona Główna Radia CC (index.html)
      '.header-right',                                                   // Nagłówek Radia CC, /badz-blisko, /mapa, /ccwomen
      '.header-actions',                                                 // Książka /pokonac-goliata i podstrony z prawym zasobnikiem
      '.cc-header-actions',                                              // Podcasty (/podcasty)
      '.bar-actions',                                                    // Usługi (/uslugi)
      '.mb-header-actions',                                              // MojaBiblia (/mojabiblia)
      '.top-nav .nav-links',                                             // Wyszukiwarka /szukaj
      'header .nav-actions',                                             // Ogólne akcje nagłówka
      'header .ccn-nav-links',                                           // Rozważania i artykuły tematyczne CCN (/news/*, itp.)
      'header .nav-links',                                               // Ogólne nagłówki z .nav-links
      'header > div.flex.items-center.justify-between > div:last-child', // Świadectwa (swiadectwa/s01..s19) i nagłówki Tailwind flex
      '.ccn-header .header-inner > div:last-child',                      // Polityka redakcyjna (.ccn-header)
      '.app-top-bar > div:last-child',                                   // Skiny i player mini-nagłówki
      'header #cc-auth-nav-container',                                   // Uniwersalna kotwica logowania w nagłówku
      'header [data-cc-auth-mount]',                                     // Uniwersalny atrybut logowania w nagłówku
      'header nav',                                                      // Ogólna nawigacja w headerze (np. serie pomocy)
      'nav.quick, .quick'                                                // Pasek szybkiej nawigacji CC GO (/go/)
    ];

    const insertBeforeFirstSelectors = new Set([
      '#quickActionsMenu',
      '.header-right',
      '.lumina-nav-actions',
      '.header-actions',
      '.cc-header-actions',
      '.bar-actions',
      '.mb-header-actions',
      'header > div.flex.items-center.justify-between > div:last-child',
      '.ccn-header .header-inner > div:last-child',
      '.app-top-bar > div:last-child'
    ]);

    if (!mounted) {
      for (const selector of candidates) {
        const container = document.querySelector(selector);
        if (container) {
          if (selector === '.hub-nav-actions') {
            favBtn.classList.add('hub-btn-icon');
            container.insertBefore(favBtn, container.firstChild);
          } else if (selector === '.site-header .nav-right') {
            favBtn.classList.add('nav-icon-btn');
            container.insertBefore(favBtn, container.firstChild);
          } else if (selector === 'header #cc-auth-nav-container' || selector === 'header [data-cc-auth-mount]') {
            container.insertAdjacentElement('beforebegin', favBtn);
          } else if (insertBeforeFirstSelectors.has(selector)) {
            container.insertBefore(favBtn, container.firstChild);
          } else if (selector === '.top-nav .nav-links') {
            const themeBtn = container.querySelector('#themeToggleBtn') || container.querySelector('.theme-toggle-btn');
            if (themeBtn) {
              container.insertBefore(favBtn, themeBtn);
            } else {
              container.appendChild(favBtn);
            }
          } else {
            if (container.classList.contains('quick')) {
              favBtn.innerHTML = `
                <svg class="ic cc-fav-star-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                </svg>
                <span>Ulubione</span>
              `;
            }
            container.appendChild(favBtn);
          }
          mounted = true;
          break;
        }
      }
    }

    // Fallback dla stron bez dedykowanego kontenera w górnej belce (np. SPA werset-dnia)
    if (!mounted && document.body) {
      let wrap = document.getElementById('ccFloatingTopBarWrap');
      if (!wrap) {
        wrap = document.createElement('div');
        wrap.id = 'ccFloatingTopBarWrap';
        wrap.className = 'cc-floating-topbar-wrap';
        document.body.appendChild(wrap);
      }
      wrap.appendChild(favBtn);
    }
  }

  function wirePageElements() {
    ensureStyles();
    injectTopBarFavoriteButton();

    // Rejestracja kliknięć we wszystkie przyciski [data-cc-favorite-toggle]
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cc-favorite-toggle]');
      if (btn) {
        e.preventDefault();
        toggleFavorite();
      }
    });

    // Wstępna synchronizacja
    loadLocalFavorites();
    recordPageVisit();
    updateButtonUI();

    // Nasłuchiwanie stanu logowania
    if (window.LuminaDB?.onAuthChange) {
      window.LuminaDB.onAuthChange((u) => {
        currentUser = u;
        if (u) syncFromFirestore();
      });
    } else {
      setTimeout(() => {
        resolveFirebase().then(() => syncFromFirestore());
      }, 1000);
    }

    // Druga próba wstrzyknięcia dla stron renderujących nagłówek asynchronicznie (np. SPA)
    setTimeout(() => {
      injectTopBarFavoriteButton();
      updateButtonUI();
    }, 600);
  }

  // 9. Eksport do przestrzeni globalnej
  window.CCFavorites = {
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    getFavorites,
    onFavoritesChange,
    getVisitHistory,
    clearVisitHistory,
    setHistoryEnabled,
    isHistoryEnabled,
    recordVisit: recordPageVisit,
    getPageMeta,
    syncFromFirestore,
    injectTopBarButton: injectTopBarFavoriteButton
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wirePageElements);
  } else {
    wirePageElements();
  }

})();

