/* Tablica Christian Culture — pełna obsługa komentarzy, zapisanych, powiadomień, usuwania i blokowania */
(function () {
  var _luminaModPromise = null;
  function loadLumina() {
    if (!_luminaModPromise) {
      _luminaModPromise = import('/lumina-db.js?v=20261219_tablicafull').catch(function () {
        _luminaModPromise = null;
        return null;
      });
    }
    return _luminaModPromise;
  }

  function esc(v) {
    if (typeof window.escapeHtml === 'function') return window.escapeHtml(v);
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function cleanUrl(raw) {
    if (typeof window.safeUrl === 'function') return window.safeUrl(raw, false);
    var s = String(raw || '').trim();
    if (!s) return '';
    if (s.charAt(0) === '/' && s.charAt(1) !== '/') return s;
    if (/^https?:\/\//i.test(s)) return s;
    return '';
  }
  function safeTok(raw) {
    return String(raw || '').replace(/[^a-z0-9_-]/gi, '');
  }
  function relTime(iso) {
    if (typeof window.formatRelativeTime === 'function') return window.formatRelativeTime(iso);
    return '';
  }
  function notify(msg) {
    if (typeof window.toast === 'function') window.toast(msg);
  }
  function getCachedMember() {
    try {
      var cu = JSON.parse(localStorage.getItem('lumina_current_user') || 'null');
      return (cu && cu.uid && !cu.isAnonymous) ? cu : null;
    } catch (e) { return null; }
  }
  function getActiveUid() {
    var u = window.firebaseAuth && window.firebaseAuth.currentUser;
    if (u && u.uid && !u.isAnonymous) return u.uid;
    var cu = getCachedMember();
    return cu ? cu.uid : '';
  }
  function openAuth(titleText) {
    var am = document.getElementById('ccAuthModal');
    var at = document.getElementById('ccAuthTitle');
    if (at && titleText) at.textContent = titleText;
    if (am) {
      am.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  }

  window.__ccTablicaBookmarks = window.__ccTablicaBookmarks || new Set();
  window.__ccTablicaCommentCounts = window.__ccTablicaCommentCounts || Object.create(null);
  window.__ccTablicaBlocked = window.__ccTablicaBlocked || new Set();

  try {
    var savedBlocked = JSON.parse(localStorage.getItem('lumina_blocked_users') || '[]');
    if (Array.isArray(savedBlocked)) {
      savedBlocked.forEach(function (x) {
        if (x) window.__ccTablicaBlocked.add(String(x).toLowerCase());
      });
    }
  } catch (e) {}

  window.__ccTablicaIsStoryExpired = function (p) {
    if (!p || !p.isStory || !p.storyExpiresAt) return false;
    var ts = Date.parse(p.storyExpiresAt);
    return isFinite(ts) && ts < Date.now();
  };
  window.__ccTablicaIsAuthorBlocked = function (p) {
    var b = window.__ccTablicaBlocked;
    if (!p || !b || !b.size) return false;
    if (p.authorSlug && b.has(String(p.authorSlug).toLowerCase())) return true;
    if (p.authorUid && b.has(String(p.authorUid).toLowerCase())) return true;
    return false;
  };

  window.__ccApplyBookmarkHighlights = function () {
    var bm = window.__ccTablicaBookmarks;
    document.querySelectorAll('.post').forEach(function (art) {
      var saved = Boolean(bm && bm.has(art.id));
      art.dataset.saved = saved ? '1' : '0';
      var bmBtn = art.querySelector('[data-pm="bookmark"]');
      if (bmBtn) bmBtn.textContent = saved ? 'Usuń z ulubionych' : 'Zapisz w ulubionych';
    });
    var zChip = document.querySelector('.chip[data-filter="zapisane"]');
    if (zChip) zChip.classList.toggle('saved-on-dot', Boolean(bm && bm.size > 0));
  };

  window.__ccRenderNotifications = function (items) {
    var pop = document.getElementById('notifPop');
    var dot = document.getElementById('bellDot');
    if (!pop) return;
    var src = Array.isArray(items) ? items : (typeof window.POSTS !== 'undefined' ? window.POSTS : []);
    var list = src.filter(function (p) {
      return p && !window.__ccTablicaIsStoryExpired(p) && !window.__ccTablicaIsAuthorBlocked(p);
    }).slice().sort(function (a, b) {
      return (Date.parse(b.publishedAt || '') || 0) - (Date.parse(a.publishedAt || '') || 0);
    }).slice(0, 6);
    if (dot) dot.classList.toggle('show', list.length > 0);
    if (!list.length) {
      pop.innerHTML = '<div class="notif-head"><b>Powiadomienia</b><span>0 nowych</span></div><div class="notif-empty">Brak nowych powiadomień.</div>';
      return;
    }
    var rows = list.map(function (p) {
      var pid = safeTok(p.id || '');
      var title = (p.media && p.media.title) || (p.graphic && p.graphic.title) || String(p.body || '').slice(0, 64) || 'Nowy wpis';
      var thumb = cleanUrl((p.media && p.media.img) || p.authorAvatar || '/images/cc-globe-flame-logo.png') || '/images/cc-globe-flame-logo.png';
      var rel = relTime(p.publishedAt);
      return '<button type="button" class="notif-item" data-notif-post="' + esc(pid) + '">'
        + '<img src="' + esc(thumb) + '" alt="" width="40" height="40" loading="lazy">'
        + '<span class="notif-item-txt"><b>' + esc(title) + '</b><small>' + esc(p.author || 'Christian Culture') + (rel ? ' · ' + esc(rel) : '') + '</small></span></button>';
    }).join('');
    pop.innerHTML = '<div class="notif-head"><b>Najnowsze na Tablicy</b><span>' + list.length + ' wpisów</span></div>' + rows;
  };

  function renderCommentRow(c) {
    var curUid = getActiveUid();
    var isMine = Boolean(curUid && c.authorUid && c.authorUid === curUid);
    var avRaw = cleanUrl(c.authorAvatar || '');
    var initials = String(c.authorName || 'CC').trim().slice(0, 2).toUpperCase();
    var avHtml = avRaw
      ? '<span class="avatar"><img src="' + esc(avRaw) + '" alt="" width="34" height="34" loading="lazy"></span>'
      : '<span class="avatar">' + esc(initials) + '</span>';
    var rel = c.createdAtMs ? relTime(new Date(c.createdAtMs).toISOString()) : '';
    var actHtml = isMine
      ? '<button type="button" class="comment-del-btn danger" data-cid="' + esc(c.id) + '">Usuń</button>'
      : '<button type="button" class="comment-report-btn" data-cid="' + esc(c.id) + '">Zgłoś</button>';
    return '<div class="comment" data-comment-id="' + esc(c.id) + '">'
      + avHtml
      + '<div class="comment-bubble"><div class="comment-meta"><b>' + esc(c.authorName || 'Członek Społeczności') + '</b>' + (rel ? '<span>' + esc(rel) + '</span>' : '') + '</div>'
      + '<p class="comment-text">' + esc(c.text || '') + '</p>'
      + '<div class="comment-actions">' + actHtml + '</div></div></div>';
  }

  function updateCommentCountBadge(postId, count) {
    window.__ccTablicaCommentCounts[postId] = Math.max(0, count);
    var art = document.getElementById(postId);
    if (!art) return;
    var cntEl = art.querySelector('.comment-cnt');
    if (cntEl) cntEl.textContent = count > 0 ? String(count) : '';
  }

  window.__ccLoadPostComments = async function (postId, panel) {
    var listEl = panel && panel.querySelector('.comment-list');
    if (!listEl || !postId) return;
    listEl.innerHTML = '<div class="comment-loading">Ładowanie komentarzy…</div>';
    var mod = await loadLumina();
    if (!mod || typeof mod.getPostComments !== 'function') {
      listEl.innerHTML = '<div class="comment-empty">Nie udało się wczytać komentarzy. Spróbuj ponownie.</div>';
      return;
    }
    var rows = await mod.getPostComments(postId, 100);
    updateCommentCountBadge(postId, rows.length);
    if (!rows.length) {
      listEl.innerHTML = '<div class="comment-empty">Brak komentarzy — napisz pierwszy!</div>';
      return;
    }
    listEl.innerHTML = rows.map(renderCommentRow).join('');
  };

  window.__ccSyncBookmarks = function () {
    loadLumina().then(function (mod) {
      if (!mod || typeof mod.getMyPostBookmarks !== 'function') return;
      mod.getMyPostBookmarks().then(function (set) {
        if (set && typeof set.has === 'function') {
          window.__ccTablicaBookmarks = set;
          window.__ccApplyBookmarkHighlights();
          if (typeof window.activeFilter !== 'undefined' && window.activeFilter === 'zapisane' && typeof window.applyFilter === 'function') {
            window.applyFilter();
          }
        }
      }).catch(function () {});
    });
  };

  function bindAll() {
    // Fallback logo dla brakujących / wygasłych miniatur (powiadomienia, awatary, relacje, posty)
    var FALLBACK_LOGO = '/images/cc-globe-flame-logo.png';
    function applyImgFallback(img) {
      if (!img || img.tagName !== 'IMG' || img.dataset.ccFallback === '1') return;
      if (!img.closest('.notif-pop, .post .avatar, .composer-avatar, .story-card, .post .media, .comment .avatar')) return;
      img.dataset.ccFallback = '1';
      img.src = FALLBACK_LOGO;
    }
    document.addEventListener('error', function (e) {
      if (e && e.target && e.target.tagName === 'IMG') applyImgFallback(e.target);
    }, true);
    document.querySelectorAll('.notif-pop img, .post .avatar img, .story-card img, .post .media img').forEach(function (img) {
      if (img.complete && img.naturalWidth === 0) applyImgFallback(img);
    });

    var postsEl = document.getElementById('posts');
    var bellBtn = document.getElementById('bellBtn');
    var notifPop = document.getElementById('notifPop');

    if (bellBtn && notifPop) {
      window.__ccRenderNotifications(typeof window.POSTS !== 'undefined' ? window.POSTS : []);
      bellBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        window.__ccRenderNotifications(typeof window.POSTS !== 'undefined' ? window.POSTS : []);
        var open = notifPop.classList.toggle('open');
        bellBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) {
          var dot = document.getElementById('bellDot');
          if (dot) dot.classList.remove('show');
        }
      });
      notifPop.addEventListener('click', function (e) {
        var item = e.target.closest('[data-notif-post]');
        if (!item) return;
        var pid = item.dataset.notifPost;
        notifPop.classList.remove('open');
        bellBtn.setAttribute('aria-expanded', 'false');
        if (typeof window.activeFilter !== 'undefined' && window.activeFilter !== 'wszystko') {
          var allChip = document.querySelector('.chip[data-filter="wszystko"]');
          if (allChip) allChip.click();
        }
        if (typeof window.visibleLimit !== 'undefined' && typeof window.POSTS !== 'undefined' && window.visibleLimit < window.POSTS.length) {
          window.visibleLimit = window.POSTS.length;
          if (typeof window.applyFilter === 'function') window.applyFilter();
        }
        var target = document.getElementById(pid);
        if (target) {
          target.style.display = '';
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          target.classList.add('post-highlight');
          setTimeout(function () { target.classList.remove('post-highlight'); }, 2200);
        }
      });
      document.addEventListener('click', function (e) {
        if (!e.target.closest || (!e.target.closest('#notifPop') && !e.target.closest('#bellBtn'))) {
          notifPop.classList.remove('open');
          bellBtn.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          notifPop.classList.remove('open');
          bellBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    if (postsEl) {
      postsEl.addEventListener('submit', async function (e) {
        var form = e.target.closest('.comment-form');
        if (!form) return;
        e.preventDefault();
        var panel = form.closest('.comments');
        var art = form.closest('.post');
        var input = form.querySelector('input');
        var submitBtn = form.querySelector('button[type="submit"]');
        var text = ((input && input.value) || '').trim();
        if (!text || !art || !panel) return;
        if (!getCachedMember()) {
          openAuth('Dodaj komentarz');
          return;
        }
        submitBtn.disabled = true;
        try {
          var mod = await loadLumina();
          if (!mod || typeof mod.addPostComment !== 'function') throw new Error('Brak połączenia z bazą.');
          if (typeof mod.ensureDbReady === 'function') await mod.ensureDbReady();
          var saved = await mod.addPostComment(art.id, text);
          var listEl = panel.querySelector('.comment-list');
          var emptyMsg = listEl.querySelector('.comment-empty, .comment-loading');
          if (emptyMsg) emptyMsg.remove();
          listEl.insertAdjacentHTML('beforeend', renderCommentRow(saved));
          input.value = '';
          updateCommentCountBadge(art.id, listEl.querySelectorAll('.comment').length);
          notify('Komentarz opublikowany!');
        } catch (err) {
          if (err && err.code === 'auth') openAuth('Dodaj komentarz');
          else notify('Nie udało się zapisać komentarza: ' + (err && err.message ? err.message : 'spróbuj ponownie.'));
        }
        submitBtn.disabled = false;
      });

      postsEl.addEventListener('click', async function (e) {
        var delBtn = e.target.closest && e.target.closest('.comment-del-btn');
        if (delBtn) {
          var cid = delBtn.dataset.cid;
          var row = delBtn.closest('.comment');
          var art = delBtn.closest('.post');
          var listEl = delBtn.closest('.comment-list');
          if (!cid || !confirm('Usunąć ten komentarz?')) return;
          delBtn.disabled = true;
          try {
            var mod = await loadLumina();
            if (!mod || typeof mod.deletePostComment !== 'function') throw new Error('Brak funkcji.');
            await mod.deletePostComment(cid);
            if (row) row.remove();
            var left = listEl ? listEl.querySelectorAll('.comment').length : 0;
            if (art) updateCommentCountBadge(art.id, left);
            if (listEl && left === 0) listEl.innerHTML = '<div class="comment-empty">Brak komentarzy — napisz pierwszy!</div>';
            notify('Komentarz usunięty.');
          } catch (err) {
            delBtn.disabled = false;
            notify('Nie udało się usunąć komentarza.');
          }
          return;
        }
        var repBtn = e.target.closest && e.target.closest('.comment-report-btn');
        if (repBtn) {
          if (!getCachedMember()) { openAuth('Zgłoś komentarz'); return; }
          var rcid = repBtn.dataset.cid;
          var modR = await loadLumina();
          if (modR && typeof modR.reportContent === 'function') {
            await modR.reportContent({
              targetType: 'comment',
              targetId: rcid,
              reason: 'user_report',
              details: 'Zgłoszenie komentarza z Tablicy CC'
            }).catch(function () {});
            notify('Zgłoszenie komentarza przekazano do moderacji.');
          }
        }
      });

      postsEl.addEventListener('click', async function (e) {
        var pm = e.target.closest && e.target.closest('[data-pm]');
        if (!pm) return;
        var action = pm.dataset.pm;
        if (action !== 'bookmark' && action !== 'delete' && action !== 'block') return;
        e.stopImmediatePropagation();
        var art = pm.closest('.post');
        var pop = pm.closest('.post-menu-pop');
        if (pop) pop.classList.remove('open');
        if (!art) return;

        if (action === 'bookmark') {
          if (!getCachedMember()) { openAuth('Zapisz wpis w ulubionych'); return; }
          var modB = await loadLumina();
          if (!modB || typeof modB.togglePostBookmark !== 'function') {
            notify('Nie udało się połączyć z bazą ulubionych.');
            return;
          }
          var shB = art.querySelector('.share');
          var tB = art.querySelector('h3');
          try {
            var bRes = await modB.togglePostBookmark(art.id, {
              title: tB ? tB.textContent.trim() : (art.dataset.authorName || 'Wpis Tablicy CC'),
              url: (shB && shB.dataset.share) || 'https://polskieradio.cc/Tablica#' + art.id
            });
            if (bRes && bRes.saved) window.__ccTablicaBookmarks.add(art.id);
            else window.__ccTablicaBookmarks.delete(art.id);
            window.__ccApplyBookmarkHighlights();
            if (typeof window.activeFilter !== 'undefined' && window.activeFilter === 'zapisane' && typeof window.applyFilter === 'function') {
              window.applyFilter();
            }
            notify(bRes && bRes.saved ? 'Zapisano w ulubionych!' : 'Usunięto z ulubionych.');
          } catch (errB) {
            notify('Nie udało się zaktualizować zapisanych.');
          }
        } else if (action === 'delete') {
          var cidDel = art.dataset.cloudId || art.id.replace(/^lumina-/, '');
          if (!cidDel || !confirm('Usunąć ten wpis na stałe z Tablicy i Luminy?')) return;
          var modD = await loadLumina();
          if (!modD || typeof modD.deleteOwnLuminaPost !== 'function') return;
          try {
            await modD.deleteOwnLuminaPost(cidDel);
            if (typeof window.__ccRemoveCloudPost === 'function') window.__ccRemoveCloudPost(cidDel);
            notify('Wpis został usunięty.');
          } catch (errD) {
            notify('Nie udało się usunąć wpisu.');
          }
        } else if (action === 'block') {
          if (!getCachedMember()) { openAuth('Zablokuj autora'); return; }
          var targetKey = art.dataset.authorSlug || art.dataset.authorUid || '';
          var authorLabel = art.dataset.authorName || 'autora';
          if (!targetKey || !confirm('Zablokować użytkownika „' + authorLabel + '” i ukryć jego wpisy?')) return;
          var modBl = await loadLumina();
          if (modBl && typeof modBl.blockUser === 'function') {
            await modBl.blockUser(targetKey).catch(function () {});
            window.__ccTablicaBlocked.add(targetKey.toLowerCase());
            if (art.dataset.authorUid) window.__ccTablicaBlocked.add(art.dataset.authorUid.toLowerCase());
            if (typeof window.__ccMergeTablicaFeed === 'function') window.__ccMergeTablicaFeed();
            notify('Autor został zablokowany.');
          }
        }
      }, true);
    }

    if (getCachedMember()) window.__ccSyncBookmarks();
    window.addEventListener('lumina-auth-state', function () {
      window.__ccTablicaCurrentUid = getActiveUid();
      if (getCachedMember()) window.__ccSyncBookmarks();
      else {
        window.__ccTablicaBookmarks = new Set();
        window.__ccApplyBookmarkHighlights();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindAll);
  else bindAll();
})();
