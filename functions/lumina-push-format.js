/**
 * LUMI MESS — czyste funkcje formatowania powiadomień czatu (@007, L0 30.11.2026).
 * Bez zależności od Firebase, żeby dało się je testować lokalnie (scripts/lumi-push-chat.test.mjs).
 */
'use strict';

const ORIGIN = 'https://polskieradio.cc';

/** Zdjęcie nadawcy jako absolutny https; data:/http/puste → null (wtedy szukamy dalej). */
function normalizeAvatar(raw) {
    const s = String(raw || '').trim();
    if (!s || s.startsWith('data:') || s === 'null' || s === 'undefined') return null;
    if (/^lumina_icon\.(jpg|png)$/i.test(s.replace(/^\//, ''))) return null; // logo portalu to nie zdjęcie osoby
    try {
        const u = new URL(s, ORIGIN + '/');
        if (u.protocol !== 'https:' || u.username || u.password) return null;
        return u.href;
    } catch (_) {
        return null;
    }
}

function stripDiacritics(s) {
    return String(s || '').replace(/[łŁ]/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/**
 * Kandydaci na adresatów wzmianek: „@slug” oraz „@Imię Nazwisko” → „imienazwisko” (jak slugi profili).
 */
function mentionCandidates(text) {
    const src = String(text || '');
    const out = new Set();
    const re = /(^|\s)@([A-Za-z0-9_ĄĆĘŁŃÓŚŹŻąćęłńóśźż]+)(?:\s+([A-ZĄĆĘŁŃÓŚŹŻ][A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż-]+))?/g;
    let m;
    while ((m = re.exec(src))) {
        const first = stripDiacritics(m[2]);
        if (first) out.add(first);
        if (m[3]) out.add(stripDiacritics(m[2] + m[3]).replace(/-/g, ''));
    }
    ['wszyscy', 'all'].forEach((w) => out.delete(w));
    return [...out];
}

function clip(s, n) {
    const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    return t.length > n ? t.slice(0, n - 1) + '…' : t;
}

/**
 * Dane powiadomienia czatu (data-only). Składanie tytułu/licznika robi service worker (js/cc-push-chat.js),
 * ale title/body są też wypełnione — starsze service workery pokażą sensowny tekst.
 */
function chatPushData({ type, senderId, senderName, text, imageUrl, avatar, messageId, sentAt }) {
    const name = clip(senderName, 60) || 'Ktoś';
    const body = clip(text, 300) || (imageUrl ? '📷 Zdjęcie' : 'Nowa wiadomość');
    const enc = encodeURIComponent;
    let title, url, tag;
    if (type === 'public_chat') {
        title = 'Czat ogólny';
        tag = 'lumina-public-chat';
        url = `${ORIGIN}/mess?room=public&openPublicChat=1${messageId ? '&messageId=' + enc(messageId) : ''}`;
    } else if (type === 'mention') {
        title = `${name} wspomina o Tobie`;
        tag = 'lumina-mention-public';
        url = `${ORIGIN}/mess?room=public&openPublicChat=1${messageId ? '&messageId=' + enc(messageId) : ''}`;
    } else if (type === 'direct_message_request') {
        title = `${name} chce z Tobą porozmawiać`;
        tag = `lumina-request-${senderId || ''}`;
        url = `${ORIGIN}/mess?openChat=${enc(senderId || '')}`;
    } else {
        title = name;
        tag = `lumina-dm-${senderId || ''}`;
        url = `${ORIGIN}/mess?openChat=${enc(senderId || '')}${messageId ? '&messageId=' + enc(messageId) : ''}&name=${enc(name)}`;
    }
    const icon = avatar || `${ORIGIN}/images/push/push-default-192.png`;
    return {
        type,
        title,
        body: type === 'public_chat' ? `${name}: ${body}` : body,
        text: body,
        senderId: String(senderId || ''),
        senderName: name,
        avatar: icon,
        icon,
        tag,
        url,
        messageId: String(messageId || ''),
        sentAt: String(sentAt || Date.now()),
        ...(imageUrl ? { imageUrl: String(imageUrl) } : {}),
    };
}

module.exports = { ORIGIN, normalizeAvatar, mentionCandidates, chatPushData, stripDiacritics };
