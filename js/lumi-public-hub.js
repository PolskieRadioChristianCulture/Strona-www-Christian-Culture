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

  function getCurrentIdentity() {
    const user = window.LuminaDB?.getCurrentUser?.();
    const profile = window.LuminaDB?.getCurrentProfile?.();
    const avatar = profile?.avatar || user?.photoURL || 'lumina_icon.jpg';
    const name = profile?.name || user?.displayName || 'Twoja relacja';
    const uid = profile?.slug || profile?.uid || user?.uid || '';
    return { avatar, name, uid, user };
  }

  function collectOnlineUsers(filterTerm) {
    const q = String(filterTerm || '').trim().toLowerCase();
    const my = getCurrentIdentity();
    const pools = [];
    if (Array.isArray(window._cachedLiveProfiles) && window._cachedLiveProfiles.length) {
      pools.push(...window._cachedLiveProfiles);
    }
    const members = window.CCGlobalChat?.getMembers?.();
    if (Array.isArray(members) && members.length) {
      pools.push(...members);
    }
    if (Array.isArray(window.defaultCommunityOnlineList) && window.defaultCommunityOnlineList.length) {
      pools.push(...window.defaultCommunityOnlineList);
    }

    const seen = new Set();
    const out = [];
    for (const p of pools) {
      if (!p) continue;
      const slug = String(p.slug || p.uid || p.id || '').trim();
      const name = String(p.name || p.displayName || '').trim();
      if (!name) continue;
      if (my.uid && slug && slug === my.uid) continue;
      const key = (slug || name).toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      if (q && !name.toLowerCase().includes(q) && !String(p.city || '').toLowerCase().includes(q)) {
        continue;
      }
      const firstName = name.split(/\s+/)[0] || name;
      const uid = String(p.uid || '').trim();
      const isOnline = window.LuminaMemberPresence?.state?.(uid, slug) === 'online';
      out.push({
        slug,
        uid,
        name,
        firstName,
        avatar: p.avatar || p.photoURL || 'lumina_icon.jpg',
        isOnline
      });
      if (out.length >= 24) break;
    }
    return out;
  }

  function openRelationCreator() {
    if (typeof window.openLuminaStoryGenerator === 'function') {
      window.openLuminaStoryGenerator();
      return;
    }
    if (typeof window.openAddPostModal === 'function') {
      window.closeModal?.('directMessagesModal');
      window.openAddPostModal();
      return;
    }
    window.location.href = '/lumina-tablica.html#dodaj-relacje';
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

  function openCcSearch(query) {
    const q = String(query || '').trim();
    if (!q) return;
    if (window.CCOmniSearch && typeof window.CCOmniSearch.open === 'function') {
      window.CCOmniSearch.open(q);
      return;
    }
    const existing = document.querySelector('script[data-cc-omni-dynamic="1"]');
    if (existing) {
      existing.addEventListener('load', () => window.CCOmniSearch?.open?.(q), { once: true });
      return;
    }
    const s = document.createElement('script');
    s.src = '/components/cc-omni-search.js';
    s.async = true;
    s.dataset.ccOmniDynamic = '1';
    s.onload = () => {
      if (window.CCOmniSearch && typeof window.CCOmniSearch.open === 'function') {
        window.CCOmniSearch.open(q);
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
        '  <input type="search" id="lumiHubSearchInput" class="lumi-hub-search-input" placeholder="Zapytaj @AI dla Jezusa lub wyszukaj" aria-label="Zapytaj @AI dla Jezusa lub wyszukaj" autocomplete="off">',
        '  <button type="button" id="lumiHubAiBtn" class="lumi-hub-ai-btn" title="Otwórz AI dla Jezusa" aria-label="Otwórz AI dla Jezusa">AI</button>',
        '</form>',
        '<div class="lumi-hub-note-editor" id="lumiHubNoteEditor" hidden>',
        '  <input type="text" id="lumiHubNoteInput" maxlength="60" placeholder="Wpisz własny tekst nad awatarem…" aria-label="Własny tekst nad awatarem">',
        '  <button type="button" id="lumiHubNoteSave" class="lumi-hub-note-save">Zapisz</button>',
        '  <button type="button" id="lumiHubNoteCancel" class="lumi-hub-note-cancel" aria-label="Anuluj">×</button>',
        '</div>',
        '<div class="lumi-hub-stories-wrap">',
        '  <button type="button" id="lumiHubRozwazaniaBtn" class="lumi-hub-rozwazania-pill" title="Dzisiejsze rozważanie">Rozważania</button>',
        '  <div class="lumi-hub-stories" id="lumiHubStories" role="list" aria-label="Twoja relacja i osoby online"></div>',
        '</div>'
      ].join('');

      const form = document.getElementById('lumiHubSearchForm');
      const input = document.getElementById('lumiHubSearchInput');
      const aiBtn = document.getElementById('lumiHubAiBtn');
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
      if (aiBtn) {
        aiBtn.addEventListener('click', () => openAiForJesus(input.value));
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

    const noteBtn = document.getElementById('lumiHubMyNoteBtn');
    const addBtn = document.getElementById('lumiHubAddRelationBtn');
    const noteEditor = document.getElementById('lumiHubNoteEditor');
    const noteInput = document.getElementById('lumiHubNoteInput');

    if (noteBtn && noteEditor && noteInput) {
      noteBtn.addEventListener('click', () => {
        noteEditor.hidden = false;
        noteInput.value = getSavedNote();
        noteInput.focus();
      });
    }
    if (addBtn) {
      addBtn.addEventListener('click', openRelationCreator);
    }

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
