// LUMI MESS — powiadomienia czatu jak w komunikatorze (@007, polecenie L0 30.11.2026).
// Czysta logika: dane push (data-only), wzmianki, zbiorcze powiadomienie czatu ogólnego.
// Wygląd (licznik, linijki, cichy czat ogólny) składa service worker: /js/cc-push-chat.js.

export const ORIGIN = 'https://polskieradio.cc';
export const CHAT_TYPES = ['direct_message', 'direct_message_request', 'mention', 'public_chat'];
const FALLBACK_ICON = `${ORIGIN}/images/push/push-default-192.png`;
const MAX_LINES = 4;

export function isChatType(type) { return CHAT_TYPES.includes(type); }

/** Zdjęcie osoby jako absolutny https; data:, http, puste i logo portalu → null. */
export function normalizeAvatar(raw) {
  const s = String(raw || '').trim();
  if (!s || s.startsWith('data:') || s === 'null' || s === 'undefined') return null;
  if (/^lumina_icon\.(jpg|png)$/i.test(s.replace(/^\//, ''))) return null;
  try {
    const u = new URL(s, `${ORIGIN}/`);
    if (u.protocol !== 'https:' || u.username || u.password) return null;
    return u.href;
  } catch { return null; }
}

export function stripDiacritics(s) {
  return String(s || '').replace(/[łŁ]/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** „@slug” oraz „@Imię Nazwisko” → [„imie”, „imienazwisko”] (slugi profili). */
export function mentionCandidates(text) {
  const out = new Set();
  const re = /(^|\s)@([A-Za-z0-9_ĄĆĘŁŃÓŚŹŻąćęłńóśźż]+)(?:\s+([A-ZĄĆĘŁŃÓŚŹŻ][A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż-]+))?/g;
  let m;
  while ((m = re.exec(String(text || '')))) {
    const first = stripDiacritics(m[2]);
    if (first) out.add(first);
    if (m[3]) out.add(stripDiacritics(m[2] + m[3]).replace(/-/g, ''));
  }
  out.delete('wszyscy'); out.delete('all');
  return [...out];
}

export function clip(s, n) {
  const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
}

function messageText(record) {
  const t = clip(record.text, 300);
  if (t) return t;
  if (record.imageUrl) return '📷 Zdjęcie';
  if (record.audioUrl) return '🎤 Wiadomość głosowa';
  return 'Nowa wiadomość';
}

/**
 * Dane FCM (same napisy) dla jednej wiadomości. Opcjonalnie count/lines dla zbiorczego czatu ogólnego.
 */
export function chatData({ type, senderId, senderName, record = {}, avatar, messageId, sentAt, count, lines, requestId }) {
  const name = clip(senderName, 60) || 'Ktoś';
  const text = messageText(record);
  const enc = encodeURIComponent;
  let title, url, tag, body = text;
  if (type === 'public_chat') {
    title = 'Czat ogólny';
    tag = 'lumina-public-chat';
    body = `${name}: ${text}`;
    url = `${ORIGIN}/mess?room=public&openPublicChat=1${messageId ? `&messageId=${enc(messageId)}` : ''}`;
  } else if (type === 'mention') {
    title = `${name} wspomina o Tobie`;
    tag = 'lumina-mention-public';
    url = `${ORIGIN}/mess?room=public&openPublicChat=1${messageId ? `&messageId=${enc(messageId)}` : ''}`;
  } else if (type === 'direct_message_request') {
    title = `${name} chce z Tobą porozmawiać`;
    tag = `lumina-request-${senderId || ''}`;
    url = `${ORIGIN}/mess?openChat=${enc(senderId || '')}&name=${enc(name)}`;
  } else {
    title = name;
    tag = `lumina-dm-${senderId || ''}`;
    url = `${ORIGIN}/mess?openChat=${enc(senderId || '')}${messageId ? `&messageId=${enc(messageId)}` : ''}&name=${enc(name)}`;
  }
  const icon = avatar || FALLBACK_ICON;
  const data = {
    type, title, body, text, tag, url,
    senderId: String(senderId || ''), senderName: name,
    icon, avatar: icon,
    messageId: String(messageId || ''),
    sentAt: String(sentAt || Date.now()),
  };
  if (record.imageUrl) data.imageUrl = String(record.imageUrl);
  if (requestId) data.requestId = String(requestId);
  if (Number.isFinite(count) && count > 1) data.count = String(count);
  if (Array.isArray(lines) && lines.length) data.lines = JSON.stringify(lines.slice(-MAX_LINES));
  return data;
}

/** Wiadomość FCM v1 „data-only” — powiadomienie składa service worker strony. */
export function chatFcmMessage(token, data) {
  return {
    token,
    data,
    android: { priority: 'high' },
    webpush: { headers: { Urgency: data.type === 'public_chat' ? 'normal' : 'high', TTL: data.type === 'public_chat' ? '3600' : '86400' } },
  };
}

/**
 * Zbiorcze dane czatu ogólnego z partii nowych wiadomości (rosnąco w czasie).
 */
export function publicBatchData(messages, avatarFor) {
  const last = messages[messages.length - 1];
  const lines = messages.map((m) => `${clip(m.senderName, 60) || 'Ktoś'}: ${messageText(m)}`);
  return chatData({
    type: 'public_chat', senderId: last.senderId, senderName: last.senderName, record: last,
    avatar: avatarFor ? avatarFor(last) : normalizeAvatar(last.senderAvatar),
    messageId: last.id, sentAt: last.sentAtMs, count: messages.length, lines,
  });
}

/**
 * Jeden przebieg rozsyłki czatu ogólnego (wywoływany co minutę przez cron Workera).
 * deps: { state(), save(next, revision), newMessages(afterMs, limit), tokensPage(after, limit),
 *         profile(slug), tokensForUid(uid, profileId), send(token, data), avatar(record), now(), budget }
 * Zwraca podsumowanie bez danych osobowych.
 */
export async function dispatchPublicChat(deps) {
  const now = deps.now ? deps.now() : Date.now();
  const st = await deps.state(now);
  const state = st.data || {};
  let budget = Number.isFinite(deps.budget) ? deps.budget : 38;
  let fan = state.fan || null;
  let afterMs = state.afterMs != null && Number.isFinite(Number(state.afterMs)) ? Number(state.afterMs) : now;
  let lastIds = Array.isArray(state.lastIds) ? state.lastIds : [];
  const summary = { newMessages: 0, mentions: 0, sent: 0, pending: false };

  if (!fan) {
    const fresh = (await deps.newMessages(afterMs, 20)).filter((m) => !lastIds.includes(m.id) && m.senderAuthUid);
    if (!fresh.length) return summary;
    summary.newMessages = fresh.length;
    const maxMs = Math.max(...fresh.map((m) => m.sentAtMs));
    lastIds = fresh.filter((m) => m.sentAtMs === maxMs).map((m) => m.id);
    afterMs = maxMs;

    // Wzmianki: osobne, głośne powiadomienie do wspomnianych (max 5 na przebieg).
    const mentioned = new Set();
    for (const m of fresh) {
      for (const slug of mentionCandidates(m.text)) {
        if (summary.mentions >= 5 || budget < 4) break;
        const prof = await deps.profile(slug); budget--;
        if (!prof || !prof.uid || prof.uid === m.senderAuthUid || mentioned.has(prof.uid)) continue;
        mentioned.add(prof.uid);
        const tokens = await deps.tokensForUid(prof.uid, slug); budget--;
        const data = chatData({ type: 'mention', senderId: m.senderId, senderName: m.senderName, record: m, avatar: deps.avatar ? deps.avatar(m) : normalizeAvatar(m.senderAvatar), messageId: m.id, sentAt: m.sentAtMs });
        for (const t of tokens.slice(0, 5)) { if (budget-- <= 0) break; if (await deps.send(t, data)) summary.sent++; }
        summary.mentions++;
      }
    }
    const authors = [...new Set(fresh.map((m) => m.senderAuthUid))];
    fan = { data: publicBatchData(fresh, deps.avatar), skipUid: authors.length === 1 ? authors[0] : '', after: '' };
  }

  // Konta z aplikacją LUMI MESS na Androidzie: bez drugiego powiadomienia w przeglądarce tego telefonu (L0 01.12.2026).
  let nativeUids = new Set();
  if (fan && typeof deps.nativeAppUids === 'function' && budget > 3) {
    budget--;
    try { nativeUids = new Set(await deps.nativeAppUids()); } catch (_) { nativeUids = new Set(); }
  }

  // Rozsyłka do wszystkich urządzeń stronami (limit zapytań w darmowym planie Workers).
  while (fan && budget > 2) {
    budget--;
    const page = await deps.tokensPage(fan.after, Math.max(1, Math.min(30, budget)));
    let stopped = false;
    for (const row of page.rows) {
      if (budget <= 0) { stopped = true; break; }
      fan.after = row.name;
      if (!row.token || (row.uid && row.uid === fan.skipUid)) continue;
      if (row.platform === 'android' && row.uid && nativeUids.has(row.uid)) continue;
      budget--;
      if (await deps.send(row.token, fan.data)) summary.sent++;
    }
    if (!stopped && !page.next) fan = null;
  }
  summary.pending = !!fan;
  await deps.save({ afterMs, lastIds, fan }, st.revision);
  return summary;
}
