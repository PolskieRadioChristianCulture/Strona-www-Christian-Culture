/*!
 * LUMI MESS — powiadomienia czatu jak w komunikatorze (@007, polecenie L0 30.11.2026)
 *
 * Używane przez firebase-messaging-sw.js (importScripts). Czysta logika, bez DOM.
 * Serwer wysyła wiadomości czatu jako „data-only”, więc to service worker składa powiadomienie:
 *  - ikona = zdjęcie nadawcy (https), zastępczo neutralna ikona LUMI MESS,
 *  - każda rozmowa prywatna osobno (tag lumina-dm-<nadawca>), czat ogólny zbiorczo,
 *  - licznik w tytule („Anna · 3 nowe wiadomości”) i do 4 ostatnich linijek,
 *  - czat ogólny: dźwięk/wibracja najwyżej raz na 10 min, kolejne wiadomości po cichu.
 */
(function (root) {
  'use strict';

  const CHAT_TYPES = ['direct_message', 'direct_message_request', 'mention', 'public_chat'];
  const MAX_LINES = 4;
  const PUBLIC_QUIET_MS = 10 * 60 * 1000;
  const FALLBACK_ICON = '/images/push/push-default-192.png';

  function isChatPush(data) {
    return !!data && CHAT_TYPES.includes(data.type);
  }

  /** 1 nowa wiadomość · 2–4 nowe wiadomości · 5+ nowych wiadomości (12–14 nowych). */
  function plNewMessages(n) {
    const mod10 = n % 10, mod100 = n % 100;
    if (n === 1) return '1 nowa wiadomość';
    if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return `${n} nowe wiadomości`;
    return `${n} nowych wiadomości`;
  }

  function clip(s, n) {
    const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    return t.length > n ? `${t.slice(0, n - 1)}…` : t;
  }

  /** Tylko https z naszego świata lub ścieżka względna (rozwiązywana względem origin). */
  function safeIcon(raw, origin) {
    const fallback = origin + FALLBACK_ICON;
    try {
      const s = String(raw || '').trim();
      if (!s || s.startsWith('data:')) return fallback;
      const u = new URL(s, origin);
      if (u.protocol !== 'https:' || u.username || u.password) return fallback;
      return u.href;
    } catch (_) { return fallback; }
  }

  function tagFor(data) {
    if (data.tag) return data.tag;
    if (data.type === 'public_chat') return 'lumina-public-chat';
    if (data.type === 'mention') return 'lumina-mention-public';
    if (data.type === 'direct_message_request') return `lumina-request-${data.senderId || ''}`;
    return `lumina-dm-${data.senderId || ''}`;
  }

  function urlFor(data, origin) {
    const enc = encodeURIComponent;
    let path;
    if (data.type === 'public_chat' || data.type === 'mention') {
      path = `/mess?room=public&openPublicChat=1${data.messageId ? `&messageId=${enc(data.messageId)}` : ''}`;
    } else if (data.senderId) {
      path = `/mess?openChat=${enc(data.senderId)}${data.messageId ? `&messageId=${enc(data.messageId)}` : ''}`
        + (data.senderName ? `&name=${enc(clip(data.senderName, 80))}` : '');
    } else {
      path = '/mess';
    }
    return origin + path;
  }

  /**
   * Buduje powiadomienie z nowej wiadomości i poprzedniego powiadomienia tej samej rozmowy.
   * prev = notification.data.cc poprzedniego powiadomienia z tym samym tagiem (albo null).
   * Zwraca { title, options }.
   */
  function buildChatNotification(data, prev, now, origin) {
    const type = data.type;
    const name = clip(data.senderName, 60) || 'Ktoś';
    const text = clip(data.text || data.body, 160) || (data.imageUrl ? '📷 Zdjęcie' : 'Nowa wiadomość');
    const before = prev && Number.isFinite(prev.count) ? prev : { count: 0, lines: [], alertAt: 0 };
    // Serwer może przysłać paczkę kilku wiadomości naraz (czat ogólny co minutę): count + lines.
    const batch = Math.max(1, parseInt(data.count, 10) || 1);
    let incoming = null;
    try { incoming = data.lines ? JSON.parse(data.lines) : null; } catch (_) { incoming = null; }
    if (!Array.isArray(incoming) || !incoming.length) {
      incoming = [(type === 'public_chat' || type === 'mention') ? `${name}: ${text}` : text];
    }
    const count = before.count + batch;
    const lines = [...(Array.isArray(before.lines) ? before.lines : []), ...incoming.map((l) => clip(l, 200))].slice(-MAX_LINES);

    let title;
    if (type === 'public_chat') title = count > 1 ? `Czat ogólny · ${plNewMessages(count)}` : 'Czat ogólny';
    else if (type === 'mention') title = count > 1 ? `Wspomniano o Tobie · ${count}` : `${name} wspomina o Tobie`;
    else if (type === 'direct_message_request') title = `${name} chce z Tobą porozmawiać`;
    else title = count > 1 ? `${name} · ${plNewMessages(count)}` : name;

    // Czat ogólny nie może „dzwonić” przy każdej wiadomości.
    const loud = type !== 'public_chat' || before.count === 0 || !Number.isFinite(before.alertAt) || (now - before.alertAt) >= PUBLIC_QUIET_MS;
    const alertAt = loud ? now : before.alertAt;
    const isPrivate = type === 'direct_message' || type === 'direct_message_request';

    const options = {
      body: lines.join('\n'),
      icon: safeIcon(data.avatar || data.icon, origin),
      badge: origin + '/images/push/lumi-mess-badge-96.png', // L0 01.12.2026: LM na pasku Androida
      tag: tagFor(data),
      renotify: loud,
      silent: !loud,
      timestamp: Number(data.sentAt) || now,
      vibrate: loud ? [200, 100, 200] : undefined,
      requireInteraction: isPrivate,
      data: {
        ...data,
        url: urlFor(data, origin),
        cc: { count, lines, alertAt },
      },
      actions: type === 'public_chat'
        ? [{ action: 'open', title: 'Otwórz czat' }]
        : [{ action: 'reply', title: 'Odpowiedz' }, { action: 'open', title: 'Otwórz' }],
    };
    if (!loud) delete options.vibrate;
    return { title, options };
  }

  /** Pokazuje (albo dokłada do istniejącego) powiadomienie czatu. */
  function showChatNotification(registration, data, now) {
    const origin = (root.location && root.location.origin) || 'https://polskieradio.cc';
    const tag = tagFor(data);
    const ts = now || Date.now();
    return Promise.resolve(registration.getNotifications ? registration.getNotifications({ tag }) : [])
      .catch(() => [])
      .then((list) => {
        const prevN = (list || []).find((n) => n && n.tag === tag);
        const prev = prevN && prevN.data && prevN.data.cc ? prevN.data.cc : null;
        const { title, options } = buildChatNotification(data, prev, ts, origin);
        return registration.showNotification(title, options);
      });
  }

  const api = { CHAT_TYPES, isChatPush, plNewMessages, safeIcon, tagFor, urlFor, buildChatNotification, showChatNotification };
  root.CCPushChat = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : globalThis);
