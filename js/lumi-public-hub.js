(function () {
  'use strict';

  const NOTE_STORAGE_KEY = 'lumi_my_note_v1';
  const MAX_NOTE_LEN = 60;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getSavedNote() {
    try {
      return (localStorage.getItem(NOTE_STORAGE_KEY) || '').trim().slice(0, MAX_NOTE_LEN);
    } catch (_) {
      return '';
    }
  }

  function saveNote(text) {
    const clean = String(text || '').trim().slice(0, MAX_NOTE_LEN);
    try {
      if (clean) localStorage.setItem(NOTE_STORAGE_KEY, clean);
      else localStorage.removeItem(NOTE_STORAGE_KEY);
    } catch (_) {}
    return clean;
  }

  function resolveAvatarUrl(slug, name, raw) {
    const sLower = String(slug || '').toLowerCase();
    const nLower = String(name || '').toLowerCase();
    let candidate = String(raw || '').trim();
    // Guard: avatar_mariusz.jpg należy wyłącznie do Mariusza Złotej Rączki, nigdy do Duchownego Mariusza
    if ((sLower.includes('duchowny') || nLower.includes('duchowny')) && candidate.toLowerCase().includes('avatar_mariusz')) {
      candidate = '';
    }
    if (typeof window.resolveChatAvatar === 'function') {
      const resolved = window.resolveChatAvatar(slug, name, candidate, false);
      if (resolved && !((sLower.includes('duchowny') || nLower.includes('duchowny')) && resolved.toLowerCase().includes('avatar_mariusz'))) {
        return resolved;
      }
    }
    return candidate || 'lumina_icon.jpg';
  }

  function isRealPhoto(url) {
    const u = String(url || '').toLowerCase();
    return Boolean(u && !u.includes('lumina_icon.jpg') && !u.includes('lumina_icon.png'));
  }

  function getCurrentIdentity() {
    const user = window.LuminaDB?.getCurrentUser?.();
    const profile = window.LuminaDB?.getCurrentProfile?.();
    const name = profile?.name || user?.displayName || 'Twoja relacja';
    const uid = profile?.slug || profile?.uid || user?.uid || '';
    const avatar = resolveAvatarUrl(uid, name, profile?.avatar || profile?.avatarUrl || user?.photoURL);
    const isSelfOnline = Boolean(user && !user.isAnonymous && navigator.onLine !== false);
    return { avatar, name, uid, user, isSelfOnline };
  }

  function collectOnlineUsers(filterTerm) {
    const q = String(filterTerm || '').trim().toLowerCase();
    const my = getCurrentIdentity();
    const pools = [];
    if (window._cloudProfilesMap && typeof window._cloudProfilesMap === 'object') {
      pools.push(...Object.values(window._cloudProfilesMap));
    }
    if (Array.isArray(window._cachedLiveProfiles) && window._cachedLiveProfiles.length) {
      pools.push(...window._cachedLiveProfiles);
    }
    const members = window.CCGlobalChat?.getMembers?.();
    if (Array.isArray(members) && members.length) {
      pools.push(...members);
    }
    if (window.LUMINA_COMMUNITY_PROFILES && typeof window.LUMINA_COMMUNITY_PROFILES === 'object') {
      pools.push(...Object.values(window.LUMINA_COMMUNITY_PROFILES));
    }
    if (Array.isArray(window.defaultCommunityOnlineList) && window.defaultCommunityOnlineList.length) {
      pools.push(...window.defaultCommunityOnlineList);
    }

    const byIdentity = new Map();
    const order = [];
    for (const p of pools) {
      if (!p) continue;
      if (p.deleted || p.isDeleted || p.status === 'withdrawn') continue;
      const slug = String(p.slug || p.uid || p.id || '').trim();
      const name = String(p.name || p.displayName || '').trim();
      if (!name) continue;
      const normName = name.toLowerCase().replace(/\s+/g, ' ').trim();
      if (
        normName === 'czat ogólny społeczności' ||
        normName === 'użytkownik lumina' ||
        normName === 'gość' ||
        normName === 'lumina'
      ) continue;

      const normSlug = (window.LuminaDB?.normalizeChatUserId?.(slug) || slug).toLowerCase().replace(/^u_/, '').replace(/_\d+$/, '');
      if (my.uid && (slug === my.uid || normSlug === my.uid.toLowerCase())) continue;

      const firstName = name.split(/\s+/)[0] || name;
      const uid = String(p.uid || '').trim();
      const isOnline = window.LuminaMemberPresence?.state?.(uid, slug) === 'online';
      const avatar = resolveAvatarUrl(slug, name, p.avatar || p.avatarUrl || p.photoURL);
      const hasPhoto = isRealPhoto(avatar);

      const isMatch = Boolean(q && (normName.includes(q) || String(p.city || '').toLowerCase().includes(q)));

      // Deduplicate across all pools by normalized name OR normalized slug
      const existingKey = (byIdentity.has('n:' + normName) && 'n:' + normName)
        || (normSlug && byIdentity.has('s:' + normSlug) && 's:' + normSlug)
        || null;

      if (existingKey) {
        const cur = byIdentity.get(existingKey);
        if (isOnline) cur.isOnline = true;
        if (isMatch) cur.isMatch = true;
        if (!cur.hasPhoto && hasPhoto) {
          cur.avatar = avatar;
          cur.hasPhoto = true;
        }
        if (!cur.uid && uid) cur.uid = uid;
        if (!cur.slug && slug) cur.slug = slug;
        continue;
      }

      const entry = {
        slug,
        uid,
        name,
        firstName,
        avatar,
        hasPhoto,
        isOnline,
        isMatch
      };
      byIdentity.set('n:' + normName, entry);
      if (normSlug) byIdentity.set('s:' + normSlug, entry);
      order.push(entry);
    }
    order.sort((a, b) => Number(b.isMatch) - Number(a.isMatch) || Number(b.isOnline) - Number(a.isOnline) || Number(b.hasPhoto) - Number(a.hasPhoto));
    return order.slice(0, 150);
  }

  function openRelationCreator() {
    openInPlaceRelationModal();
  }

  function openInPlaceRelationModal() {
    const user = window.LuminaDB?.getCurrentUser?.();
    if (!user || user.isAnonymous) {
      if (typeof window.openAuthModal === 'function') {
        window.openAuthModal();
        document.getElementById('authModal')?.classList.add('open');
      } else {
        const auth = document.getElementById('authModal');
        if (auth) auth.classList.add('open');
        else if (typeof window.ccLoginWithGoogle === 'function') window.ccLoginWithGoogle(window.location.pathname + window.location.search + window.location.hash);
        else window.location.href = `/lumina-login?redirect=${encodeURIComponent(window.location.pathname + window.location.search + window.location.hash)}`;
      }
      return;
    }
    let modal = document.getElementById('lumiRelationModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'lumiRelationModal';
      modal.className = 'lumi-relation-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-label', 'Dodaj relację na LUMINA');
      modal.innerHTML = [
        '<div class="lumi-relation-card">',
        '  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">',
        '    <strong>✨ Twoja relacja na LUMINA</strong>',
        '    <button type="button" id="lumiRelClose" aria-label="Zamknij" style="background:none;border:0;color:inherit;font-size:1.3rem;cursor:pointer;min-width:44px;min-height:44px;">×</button>',
        '  </div>',
        '  <textarea id="lumiRelText" maxlength="500" placeholder="Podziel się myślą, świadectwem lub modlitwą na portalu LUMINA…"></textarea>',
        '  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">',
        '    <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-size:0.82rem;min-height:44px;">',
        '      <input type="file" id="lumiRelFile" accept="image/*" hidden>',
        '      <span>📷 Dodaj zdjęcie</span>',
        '    </label>',
        '    <span id="lumiRelFileName" style="font-size:0.75rem;opacity:0.75;"></span>',
        '  </div>',
        '  <div style="display:flex;justify-content:flex-end;gap:8px;">',
        '    <button type="button" id="lumiRelCancel" class="lumi-hub-search-btn" style="min-height:44px;padding:0 16px;">Anuluj</button>',
        '    <button type="button" id="lumiRelSubmit" class="lumi-hub-ai-btn" style="min-height:44px;padding:0 18px;font-size:0.84rem;">Opublikuj relację</button>',
        '  </div>',
        '</div>'
      ].join('');
      document.body.appendChild(modal);

      let pendingImg = '';
      const closeRel = () => { modal.hidden = true; };
      document.getElementById('lumiRelClose').addEventListener('click', closeRel);
      document.getElementById('lumiRelCancel').addEventListener('click', closeRel);
      modal.addEventListener('click', (e) => { if (e.target === modal) closeRel(); });
      document.getElementById('lumiRelFile').addEventListener('change', (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        document.getElementById('lumiRelFileName').textContent = f.name;
        compressImageFile(f, (dataUrl) => { pendingImg = dataUrl; });
      });
      document.getElementById('lumiRelSubmit').addEventListener('click', async () => {
        const txt = document.getElementById('lumiRelText').value.trim();
        if (!txt && !pendingImg) return;
        const btn = document.getElementById('lumiRelSubmit');
        btn.disabled = true;
        try {
          if (txt) {
            saveNote(txt);
            const inp = document.getElementById('lumiHubSearchInput');
            renderStories(inp ? inp.value : '');
          }
          const my = getCurrentIdentity();
          const authUid = window.LuminaDB?.getCurrentUser?.()?.uid || null;
          if (typeof window.LuminaDB?.publishUniversalPost === 'function') {
            await window.LuminaDB.publishUniversalPost({
              author: my.name,
              authorSlug: my.uid,
              authorUid: authUid,
              authorAvatar: my.avatar,
              text: txt || '📷 Nowa relacja',
              image: pendingImg || null,
              type: 'story'
            });
          } else if (typeof window.LuminaDB?.addPostToCloud === 'function') {
            await window.LuminaDB.addPostToCloud({
              author: my.name,
              authorSlug: my.uid,
              authorUid: authUid,
              authorAvatar: my.avatar,
              text: txt || '📷 Nowa relacja',
              image: pendingImg || null,
              type: 'story'
            });
          } else if (typeof window.LuminaDB?.sendPublicChatMessage === 'function') {
            await window.LuminaDB.sendPublicChatMessage({
              senderId: my.uid,
              senderName: my.name,
              senderAvatar: my.avatar,
              text: txt || '📷 Nowa relacja',
              ...(pendingImg ? { imageUrl: pendingImg } : {})
            });
          }
          document.getElementById('lumiRelText').value = '';
          document.getElementById('lumiRelFileName').textContent = '';
          pendingImg = '';
          closeRel();
          window.showToast?.('Twoja relacja została opublikowana! ✨');
        } catch (err) {
          window.showToast?.('Nie udało się opublikować relacji.', 'error');
        } finally {
          btn.disabled = false;
        }
      });
    }
    modal.hidden = false;
    document.getElementById('lumiRelText')?.focus();
  }

  function compressImageFile(file, cb) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const max = 960;
        let w = img.width, h = img.height;
        if (w > max || h > max) {
          if (w >= h) { h = Math.round((h * max) / w); w = max; }
          else { w = Math.round((w * max) / h); h = max; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        cb(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function openPersonChat(person) {
    if (!person) return;
    const targetSlug = person.slug || person.uid || person.name;
    if (targetSlug && typeof window.openChatWith === 'function') {
      window.openChatWith(
        person.name || targetSlug,
        person.avatar || 'lumina_icon.jpg',
        targetSlug,
        undefined,
        person.uid || undefined
      );
      return;
    }
    if (person.slug && typeof window.openDirectMessagesModal === 'function') {
      window.openDirectMessagesModal('private');
      return;
    }
    if (person.slug) {
      window.location.href = '/lumina-profile.html?u=' + encodeURIComponent(person.slug);
    }
  }

  function getTodayWarsawDate() {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw' }).format(new Date());
    } catch (_) {
      return new Date().toISOString().slice(0, 10);
    }
  }

  function findTodayWznElement() {
    const today = getTodayWarsawDate();
    const candidates = [
      'wzn_chat_' + today + '_evening',
      'wzn_chat_' + today + '_morning'
    ];
    const boxes = [
      document.getElementById('publicChatMessagesBox'),
      document.getElementById('ccGlobalChatMessages')
    ].filter(Boolean);

    for (let b = 0; b < boxes.length; b++) {
      const box = boxes[b];
      for (let i = 0; i < candidates.length; i++) {
        const id = candidates[i];
        const el = box.querySelector('#msg_' + id + ', [data-message-id="' + id + '"], [data-msg-id="' + id + '"]');
        if (el) return el;
      }
      const allWzn = box.querySelectorAll('[data-message-id^="wzn_chat_"], [data-msg-id^="wzn_chat_"]');
      if (allWzn.length) return allWzn[allWzn.length - 1];
    }
    return null;
  }

  function scrollToTodayWznMessage() {
    const highlightAndScroll = (el) => {
      try {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (_) {
        el.scrollIntoView(true);
      }
      el.classList.add('chat-message-highlight', 'chat-message-target');
      setTimeout(() => {
        el.classList.remove('chat-message-highlight');
        el.classList.remove('chat-message-target');
      }, 4500);
    };

    const existing = findTodayWznElement();
    if (existing) {
      highlightAndScroll(existing);
      return;
    }

    if (typeof window.openDirectMessagesModal === 'function') {
      window.openDirectMessagesModal('public');
      let attempts = 0;
      const retry = () => {
        const el = findTodayWznElement();
        if (el) {
          highlightAndScroll(el);
          return;
        }
        if (++attempts < 8) {
          setTimeout(retry, 250);
        } else {
          window.open('/wiadomosc-z-nieba/', '_blank', 'noopener,noreferrer');
        }
      };
      setTimeout(retry, 180);
      return;
    }

    window.open('/wiadomosc-z-nieba/', '_blank', 'noopener,noreferrer');
  }

  function openTodayReflection() {
    if (typeof window.openTodayDevotionalModal === 'function') {
      window.openTodayDevotionalModal();
      return;
    }
    window.location.href = '/cctv24-pl.html';
  }

  function openAiForJesus(rawPrompt) {
    const clean = String(rawPrompt || '')
      .trim()
      .replace(/^@\s*(?:ai\s+dla\s+jezusa|ai)\b[:\s,-]*/i, '')
      .replace(/^@\s*/, '')
      .trim();
    const url = clean ? '/ai/?q=' + encodeURIComponent(clean) : '/ai/';
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function syncOmniTheme() {
    const pageTheme = document.documentElement.getAttribute('data-lumina-theme') === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-cc-omni-theme', pageTheme);
    const ov = document.getElementById('ccOmniOverlay');
    if (ov) ov.setAttribute('data-cc-omni-theme', pageTheme);
  }

  function openCcSearch(query) {
    const q = String(query || '').trim();
    if (!q) return;
    if (window.CCOmniSearch && typeof window.CCOmniSearch.open === 'function') {
      window.CCOmniSearch.open(q);
      syncOmniTheme();
      return;
    }
    const existing = document.querySelector('script[data-cc-omni-dynamic="1"]');
    if (existing) {
      existing.addEventListener('load', () => {
        window.CCOmniSearch?.open?.(q);
        syncOmniTheme();
      }, { once: true });
      return;
    }
    const s = document.createElement('script');
    s.src = '/components/cc-omni-search.js';
    s.async = true;
    s.dataset.ccOmniDynamic = '1';
    s.onload = () => {
      if (window.CCOmniSearch && typeof window.CCOmniSearch.open === 'function') {
        window.CCOmniSearch.open(q);
        syncOmniTheme();
      } else {
        window.location.href = '/szukaj/?q=' + encodeURIComponent(q);
      }
    };
    s.onerror = () => {
      window.location.href = '/szukaj/?q=' + encodeURIComponent(q);
    };
    document.head.appendChild(s);
  }

  function askAiOrFilter(query) {
    const q = String(query || '').trim();
    if (!q) return;
    if (q.startsWith('@')) {
      openAiForJesus(q);
    } else {
      openCcSearch(q);
    }
  }

  function renderHub() {
    const root = document.getElementById('lumiPublicTopHub');
    if (!root) return;

    if (!root.dataset.initialized) {
      root.dataset.initialized = '1';
      root.innerHTML = [
        '<form class="lumi-hub-search" id="lumiHubSearchForm" role="search">',
        '  <i class="fa-solid fa-magnifying-glass lumi-hub-search-ico" aria-hidden="true"></i>',
        '  <input type="search" id="lumiHubSearchInput" class="lumi-hub-search-input" placeholder="Szukaj w CC lub @AI dla Jezusa" aria-label="Szukaj w Christian Culture lub zapytaj AI dla Jezusa" autocomplete="off">',
        '  <button type="button" id="lumiHubSearchBtn" class="lumi-hub-search-btn" title="Szukaj w Christian Culture" aria-label="Szukaj w Christian Culture">Szukaj</button>',
        '  <button type="button" id="lumiHubAiBtn" class="lumi-hub-ai-btn" title="Zapytaj AI dla Jezusa" aria-label="Zapytaj AI dla Jezusa">AI</button>',
        '</form>',
        '<div class="lumi-hub-note-editor" id="lumiHubNoteEditor" hidden>',
        '  <input type="text" id="lumiHubNoteInput" maxlength="60" placeholder="Wpisz własny tekst nad awatarem…" aria-label="Własny tekst nad awatarem">',
        '  <button type="button" id="lumiHubNoteSave" class="lumi-hub-note-save">Zapisz</button>',
        '  <button type="button" id="lumiHubNoteCancel" class="lumi-hub-note-cancel" aria-label="Anuluj">×</button>',
        '</div>',
        '<div class="lumi-hub-stories-wrap">',
        '  <div class="lumi-hub-quick-pills">',
        '    <button type="button" id="lumiHubWznBtn" class="lumi-hub-wzn-pill" title="Przejdź do dzisiejszej Wiadomości z Nieba" aria-label="Dzisiejsza Wiadomość z Nieba">Z Nieba <span class="lumi-hub-wzn-new">NEW</span></button>',
        '    <button type="button" id="lumiHubRozwazaniaBtn" class="lumi-hub-rozwazania-pill" title="Dzisiejsze rozważanie">Rozważania</button>',
        '  </div>',
        '  <div class="lumi-hub-stories" id="lumiHubStories" role="list" aria-label="Twoja relacja i osoby online"></div>',
        '</div>'
      ].join('');

      const form = document.getElementById('lumiHubSearchForm');
      const input = document.getElementById('lumiHubSearchInput');
      const searchBtn = document.getElementById('lumiHubSearchBtn');
      const aiBtn = document.getElementById('lumiHubAiBtn');
      const wznBtn = document.getElementById('lumiHubWznBtn');
      const rozwBtn = document.getElementById('lumiHubRozwazaniaBtn');
      const noteEditor = document.getElementById('lumiHubNoteEditor');
      const noteInput = document.getElementById('lumiHubNoteInput');
      const noteSave = document.getElementById('lumiHubNoteSave');
      const noteCancel = document.getElementById('lumiHubNoteCancel');

      input.addEventListener('input', () => renderStories(input.value));
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = input.value.trim();
        if (q) askAiOrFilter(q);
      });
      if (searchBtn) {
        searchBtn.addEventListener('click', () => openCcSearch(input.value.trim() || ' '));
      }
      if (aiBtn) {
        aiBtn.addEventListener('click', () => openAiForJesus(input.value));
      }
      if (wznBtn) {
        wznBtn.addEventListener('click', scrollToTodayWznMessage);
      }
      if (rozwBtn) {
        rozwBtn.addEventListener('click', openTodayReflection);
      }

      noteSave.addEventListener('click', () => {
        saveNote(noteInput.value);
        noteEditor.hidden = true;
        renderStories(input.value);
      });
      noteCancel.addEventListener('click', () => {
        noteEditor.hidden = true;
      });
      noteInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          saveNote(noteInput.value);
          noteEditor.hidden = true;
          renderStories(input.value);
        } else if (e.key === 'Escape') {
          noteEditor.hidden = true;
        }
      });
    }

    const searchInput = document.getElementById('lumiHubSearchInput');
    renderStories(searchInput ? searchInput.value : '');
  }

  function renderStories(filterTerm) {
    const strip = document.getElementById('lumiHubStories');
    if (!strip) return;

    const my = getCurrentIdentity();
    const myNote = getSavedNote();
    const bubbleText = myNote || 'Dodaj myśl…';
    const users = collectOnlineUsers(filterTerm);

    const selfTile = [
      '<div class="lumi-story-item lumi-story-self" role="listitem">',
      '  <button type="button" class="lumi-story-note-bubble' + (myNote ? ' has-note' : '') + '" id="lumiHubMyNoteBtn" title="Kliknij, aby wpisać własny tekst nad awatarem">',
      '    <span>' + escapeHtml(bubbleText) + '</span>',
      '  </button>',
      '  <button type="button" class="lumi-story-avatar-btn" id="lumiHubAddRelationBtn" title="Dodaj relację na portal LUMINA" aria-label="Dodaj relację na portal LUMINA">',
      '    <img src="' + escapeHtml(my.avatar) + '" alt="Twoja relacja" loading="lazy" decoding="async">',
      (my.isSelfOnline ? '    <span class="lumi-story-online-dot lumi-story-online-dot-self" title="Jesteś online" aria-label="Jesteś online"></span>' : ''),
      '    <span class="lumi-story-plus-badge" aria-hidden="true">+</span>',
      '  </button>',
      '  <span class="lumi-story-name">Twoja relacja</span>',
      '</div>'
    ].join('');

    const peerTiles = users.map((u, idx) => [
      '<button type="button" class="lumi-story-item lumi-story-peer" role="listitem" data-peer-idx="' + idx + '" title="Napisz do ' + escapeHtml(u.name) + '">',
      '  <span class="lumi-story-note-spacer" aria-hidden="true"></span>',
      '  <span class="lumi-story-avatar-wrap">',
      '    <img src="' + escapeHtml(u.avatar) + '" alt="' + escapeHtml(u.name) + '" loading="lazy" decoding="async">',
      '    <span class="lumi-story-online-dot" data-lumina-presence-id="' + escapeHtml(u.uid || u.slug) + '" data-lumina-presence-slug="' + escapeHtml(u.slug) + '" aria-label="Online"' + (u.isOnline ? '' : ' hidden') + '></span>',
      '  </span>',
      '  <span class="lumi-story-name">' + escapeHtml(u.firstName) + '</span>',
      '</button>'
    ].join('')).join('');

    strip.innerHTML = selfTile + peerTiles;
    window.LuminaMemberPresence?.render?.();

    strip.querySelectorAll('.lumi-story-peer[data-peer-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-peer-idx'));
        if (users[i]) openPersonChat(users[i]);
      });
    });
  }

  function syncSettingsPartnerInfo() {
    const box = document.getElementById('chatSettingsPartnerInfoBox');
    if (!box) return;
    const session = window.activeChatSession;
    const isPrivateVisible = Boolean(
      session &&
      session.targetId &&
      document.getElementById('messengerPrivateView')?.style.display !== 'none'
    );
    if (!isPrivateVisible) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    const nameEl = document.getElementById('chatSettingsPartnerName');
    const linkEl = document.getElementById('chatSettingsPartnerLink');
    const targetName = document.getElementById('activeChatName')?.textContent?.trim() || session.targetName || 'Rozmówca';
    if (nameEl) nameEl.textContent = targetName;
    if (linkEl) {
      linkEl.onclick = () => {
        window.closeChatSettingsModal?.();
        window.closeModal?.('directMessagesModal');
        window.location.href = 'lumina-profile.html?u=' + encodeURIComponent(session.targetId);
      };
    }
  }

  function installComposerPlusMenu() {
    if (window.__lumiComposerPlusInstalled) return;
    window.__lumiComposerPlusInstalled = true;

    let pendingImage = '';
    const sheet = document.createElement('div');
    sheet.id = 'lumiComposerPlusSheet';
    sheet.className = 'lumi-composer-plus-sheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-label', 'Dodaj do wiadomości');
    sheet.hidden = true;
    sheet.innerHTML = [
      '<button type="button" id="lumiPlusPhotoBtn"><span>📷</span><span>Dodaj zdjęcie / grafikę</span></button>',
      '<button type="button" id="lumiPlusRelBtn"><span>✨</span><span>Dodaj relację na LUMINA</span></button>',
      '<button type="button" id="lumiPlusSmartBtn"><span>🙏</span><span>Szybkie błogosławieństwa</span></button>'
    ].join('');
    document.body.appendChild(sheet);

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.id = 'lumiComposerFilePicker';
    fileInput.hidden = true;
    document.body.appendChild(fileInput);

    const preview = document.createElement('div');
    preview.id = 'lumiComposerAttachPreview';
    preview.className = 'lumi-attach-preview-chip';
    preview.hidden = true;
    preview.innerHTML = '<img id="lumiAttachThumb" src="" alt="Załącznik"><span style="flex:1">Zdjęcie gotowe do wysłania</span><button type="button" id="lumiAttachClear" aria-label="Usuń załącznik" style="background:none;border:0;color:inherit;font-size:1.1rem;cursor:pointer;min-width:36px;min-height:36px;">×</button>';

    const attachBeforeForm = () => {
      const form = document.getElementById('publicChatForm') || document.getElementById('activeChatForm');
      if (form && !preview.parentElement) form.before(preview);
    };

    const setPendingImage = (dataUrl) => {
      pendingImage = dataUrl || '';
      window._lumiPendingChatImage = pendingImage;
      const pubIn = document.getElementById('publicChatInput');
      const actIn = document.getElementById('activeChatInput');
      if (pendingImage) {
        attachBeforeForm();
        const thumb = document.getElementById('lumiAttachThumb');
        if (thumb) thumb.src = pendingImage;
        preview.hidden = false;
        if (pubIn) pubIn.removeAttribute('required');
        if (actIn) {
          actIn.removeAttribute('required');
          window.handleActiveChatInputChange?.(actIn.value || ' ');
        }
      } else {
        preview.hidden = true;
        if (actIn) window.handleActiveChatInputChange?.(actIn.value || '');
      }
    };

    preview.querySelector('#lumiAttachClear').addEventListener('click', () => setPendingImage(''));

    fileInput.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      compressImageFile(f, (dataUrl) => setPendingImage(dataUrl));
      fileInput.value = '';
    });

    document.getElementById('lumiPlusPhotoBtn').addEventListener('click', () => {
      sheet.hidden = true;
      const user = window.LuminaDB?.getCurrentUser?.();
      if (!user || user.isAnonymous) {
        const auth = document.getElementById('authModal');
        if (auth) auth.classList.add('open');
        else if (typeof window.ccLoginWithGoogle === 'function') window.ccLoginWithGoogle(window.location.pathname + window.location.search + window.location.hash);
        else window.location.href = `/lumina-login?redirect=${encodeURIComponent(window.location.pathname + window.location.search + window.location.hash)}`;
        return;
      }
      fileInput.click();
    });
    document.getElementById('lumiPlusRelBtn').addEventListener('click', () => {
      sheet.hidden = true;
      openRelationCreator();
    });
    document.getElementById('lumiPlusSmartBtn').addEventListener('click', () => {
      sheet.hidden = true;
      const isPriv = document.getElementById('messengerPrivateView')?.style.display !== 'none';
      const sb = document.getElementById(isPriv ? 'activeChatSmartBar' : 'publicChatSmartBar');
      if (sb) sb.style.display = (sb.style.display === 'none' ? 'flex' : 'none');
    });

    document.addEventListener('click', (e) => {
      if (e.target.closest?.('#lumiHubAddRelationBtn')) {
        e.preventDefault();
        e.stopPropagation();
        openRelationCreator();
        return;
      }
      if (e.target.closest?.('#lumiHubMyNoteBtn')) {
        e.preventDefault();
        e.stopPropagation();
        const noteEditor = document.getElementById('lumiHubNoteEditor');
        const noteInput = document.getElementById('lumiHubNoteInput');
        if (noteEditor && noteInput) {
          noteEditor.hidden = false;
          noteInput.value = getSavedNote();
          noteInput.focus();
        }
        return;
      }
      const plusBtn = e.target.closest?.('.lumi-composer-plus-btn');
      if (plusBtn) {
        e.preventDefault();
        e.stopPropagation();
        sheet.hidden = !sheet.hidden;
        return;
      }
      if (!sheet.hidden && !e.target.closest?.('#lumiComposerPlusSheet')) {
        sheet.hidden = true;
      }
    }, true);

    const wrapSender = () => {
      if (window.LuminaDB?.sendPublicChatMessage && !window.LuminaDB.sendPublicChatMessage.__lumiAttachWrapped) {
        const orig = window.LuminaDB.sendPublicChatMessage;
        const w = async function (msgObj) {
          if (pendingImage && msgObj && !msgObj.imageUrl) {
            msgObj.imageUrl = pendingImage;
          }
          const res = await orig.call(this, msgObj);
          if (res) setPendingImage('');
          return res;
        };
        w.__lumiAttachWrapped = true;
        try { window.LuminaDB.sendPublicChatMessage = w; } catch (_) {}
      }
      if (window.LuminaDB?.sendDirectMessageToCloud && !window.LuminaDB.sendDirectMessageToCloud.__lumiAttachWrapped) {
        const origDm = window.LuminaDB.sendDirectMessageToCloud;
        const wDm = async function (chatId, msgObj) {
          if (pendingImage && msgObj && !msgObj.imageUrl) {
            msgObj.imageUrl = pendingImage;
          }
          const res = await origDm.call(this, chatId, msgObj);
          if (res) setPendingImage('');
          return res;
        };
        wDm.__lumiAttachWrapped = true;
        try { window.LuminaDB.sendDirectMessageToCloud = wDm; } catch (_) {}
      }
    };
    wrapSender();
    setTimeout(wrapSender, 1500);
  }

  function installHooks() {
    const dmInput = document.getElementById('dmUserSearchInput');
    if (dmInput) {
      dmInput.style.setProperty('padding-left', '42px', 'important');
      dmInput.style.setProperty('padding-right', '38px', 'important');
      dmInput.style.setProperty('box-sizing', 'border-box', 'important');
      const dmIcon = dmInput.previousElementSibling;
      if (dmIcon && dmIcon.classList?.contains('fa-magnifying-glass')) {
        dmIcon.style.setProperty('left', '15px', 'important');
        dmIcon.style.setProperty('pointer-events', 'none', 'important');
      }
    }
    installComposerPlusMenu();
    renderHub();

    const origSettings = window.openChatSettingsModal;
    if (typeof origSettings === 'function' && !origSettings.__lumiHubWrapped) {
      const wrapped = function () {
        const res = origSettings.apply(this, arguments);
        syncSettingsPartnerInfo();
        return res;
      };
      wrapped.__lumiHubWrapped = true;
      window.openChatSettingsModal = wrapped;
    }

    for (const evt of ['lumina:carousel-people', 'cc-global-chat-ready', 'lumina-auth-state', 'lumina-user-changed']) {
      window.addEventListener(evt, renderHub);
    }

    // Odśwież pasek osób online po załadowaniu profili
    setTimeout(renderHub, 1200);
    setTimeout(renderHub, 3500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installHooks);
  } else {
    installHooks();
  }

  window.LumiPublicHub = {
    refresh: renderHub,
    syncSettingsPartnerInfo: syncSettingsPartnerInfo
  };
})();
