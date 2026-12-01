/**
 * ══════════════════════════════════════════════════════════════════════════
 * LUMINA — Zdalne Powiadomienia Push (Firebase Cloud Messaging - FCM)
 * ══════════════════════════════════════════════════════════════════════════
 * Działa po stronie serwera Google Cloud Functions w regionie europe-west1.
 * Budzi aplikację i wyświetla systemowe powiadomienia na telefonach (Android /
 * iOS PWA) oraz komputerach (Windows / macOS / Linux), nawet gdy aplikacja
 * i przeglądarka są całkowicie ZAMKNIĘTE.
 *
 * Obsługiwane scenariusze:
 * 1. Nowy użytkownik dołącza do społeczności LUMINA (lumina_profiles/{id})
 * 2. Nowy wpis użytkownika na tablicy dla jego obserwujących (lumina_posts/{id})
 * 3. Wiadomość prywatna 1:1 na czacie (lumina_direct_messages/{id})
 * 4. Wiadomość na czacie publicznym / wzmianka @użytkownik (lumina_public_chat_messages/{id})
 * 5. Codzienne poranne rozważanie Słowa Bożego (06:15 Europe/Warsaw)
 * 6. Nowa publikacja Cuda Każdego Dnia (CKD) na tablicy
 * ══════════════════════════════════════════════════════════════════════════
 */

const { initializeApp, getApps, getApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');
const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { logger } = require('firebase-functions');

const app = getApps().length === 0 ? initializeApp() : getApp();
const db = getFirestore(app);
const messaging = getMessaging(app);
const REGION = 'europe-west1';
const pushFormat = require('./lumina-push-format.js');

/**
 * Pobiera WSZYSTKIE aktywne tokeny FCM danego użytkownika (obsługa wielu
 * urządzeń na raz — telefon + tablet + laptop), z wyszukiwaniem po uid oraz slug.
 */
async function getTokensForUser(uidOrSlug) {
    if (!uidOrSlug) return [];
    const tokens = new Set();
    const cleanSlug = String(uidOrSlug).replace(/^u_/, '');

    const queries = [
        db.collection('LuminaDeviceTokens').where('uid', '==', uidOrSlug).where('enabled', '==', true).get(),
        db.collection('LuminaDeviceTokens').where('slug', '==', uidOrSlug).where('enabled', '==', true).get(),
        db.collection('LuminaDeviceTokens').where('userSlug', '==', uidOrSlug).where('enabled', '==', true).get()
    ];

    if (cleanSlug !== uidOrSlug) {
        queries.push(db.collection('LuminaDeviceTokens').where('uid', '==', cleanSlug).where('enabled', '==', true).get());
        queries.push(db.collection('LuminaDeviceTokens').where('slug', '==', cleanSlug).where('enabled', '==', true).get());
    }

    try {
        const snaps = await Promise.all(queries.map(p => p.catch(() => ({ docs: [] }))));
        snaps.forEach(snap => {
            if (snap && snap.docs) {
                snap.docs.forEach(doc => {
                    const t = doc.data()?.token;
                    if (t) tokens.add(t);
                });
            }
        });
    } catch(err) {
        logger.warn(`[Push] Błąd pobierania tokenów dla [pominięto]:`);
    }

    // Awaryjny fallback do dokumentu profilu lumina_profiles/{id}
    if (tokens.size === 0) {
        try {
            const profileSnap = await db.doc(`lumina_profiles/${uidOrSlug}`).get().catch(() => null);
            if (profileSnap && profileSnap.exists) {
                const fallbackToken = profileSnap.data()?.fcmToken;
                if (fallbackToken) tokens.add(fallbackToken);
            }
            if (tokens.size === 0 && cleanSlug !== uidOrSlug) {
                const cleanSnap = await db.doc(`lumina_profiles/${cleanSlug}`).get().catch(() => null);
                if (cleanSnap && cleanSnap.exists) {
                    const fallbackToken = cleanSnap.data()?.fcmToken;
                    if (fallbackToken) tokens.add(fallbackToken);
                }
            }
        } catch(e) {}
    }

    return [...tokens];
}

/**
 * Pobiera tokeny wszystkich aktywnych urządzeń w systemie, z opcją wykluczenia
 * wybranych identyfikatorów użytkowników (np. autora akcji).
 */
async function getAllActiveDeviceTokens(excludeUserIds = []) {
    const excludeSet = new Set(excludeUserIds.filter(Boolean).map(id => String(id).toLowerCase().replace(/^u_/, '')));
    const tokens = new Set();

    try {
        const snap = await db.collection('LuminaDeviceTokens')
            .where('enabled', '==', true)
            .get();

        snap.forEach(doc => {
            const data = doc.data();
            const token = data.token;
            const uid = String(data.uid || '').toLowerCase().replace(/^u_/, '');
            const slug = String(data.slug || data.userSlug || '').toLowerCase().replace(/^u_/, '');

            if (excludeSet.has(uid) || excludeSet.has(slug)) {
                return; // Pomiń autora akcji
            }

            if (token) tokens.add(token);
        });
    } catch(err) {
        logger.error('[Push] Błąd pobierania wszystkich tokenów urządzeń:');
    }

    return [...tokens];
}

/**
 * @007 (L0 30.11.2026): zdjęcie nadawcy do powiadomienia — z wiadomości, a gdy to data:/brak, z profilu.
 */
async function resolveSenderAvatar(senderId, raw) {
    const direct = pushFormat.normalizeAvatar(raw);
    if (direct || !senderId) return direct;
    const ids = [...new Set([String(senderId), String(senderId).replace(/^u_/, '')])];
    for (const id of ids) {
        try {
            const snap = await db.doc(`lumina_profiles/${id}`).get();
            if (snap.exists) {
                const p = snap.data() || {};
                const found = pushFormat.normalizeAvatar(p.avatarUrl) || pushFormat.normalizeAvatar(p.avatar) || pushFormat.normalizeAvatar(p.photoURL);
                if (found) return found;
            }
        } catch (_) { /* brak profilu — ikona zastępcza */ }
    }
    return null;
}

async function cleanupDeadTokens(result, tokens) {
    const cleanupPromises = [];
    result.responses.forEach((resp, i) => {
        if (!resp.success && (resp.error?.code || '') === 'messaging/registration-token-not-registered') {
            cleanupPromises.push(
                db.collection('LuminaDeviceTokens').where('token', '==', tokens[i]).get()
                    .then(snap => Promise.all(snap.docs.map(d => d.ref.delete())))
                    .catch(() => {})
            );
        }
    });
    if (cleanupPromises.length) await Promise.all(cleanupPromises);
}

/**
 * @007 (L0 30.11.2026): wiadomości czatu jako „data-only” — powiadomienie składa service worker
 * (js/cc-push-chat.js): zdjęcie nadawcy, licznik, ostatnie linijki, ciche kolejne wiadomości czatu ogólnego.
 */
async function sendChatDataPush(tokens, data) {
    if (!tokens || !tokens.length) return { sent: 0, failed: 0 };
    let sent = 0, failed = 0;
    for (let i = 0; i < tokens.length; i += 500) {
        const chunk = tokens.slice(i, i + 500);
        try {
            const result = await messaging.sendEachForMulticast({
                data: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])),
                android: { priority: 'high' },
                webpush: { headers: { Urgency: 'high', TTL: '86400' } },
                tokens: chunk,
            });
            sent += result.successCount;
            failed += result.failureCount;
            await cleanupDeadTokens(result, chunk);
        } catch (err) {
            logger.error('[Push czat] Błąd wysyłki multicast.', { failed: chunk.length });
            failed += chunk.length;
        }
    }
    return { sent, failed };
}

/**
 * Wysyła powiadomienie Push (Multicast) do listy tokenów i automatycznie czyści
 * unieważnione / wygasłe tokeny z bazy Firestore.
 */
async function sendToTokens(tokens, { title, body, icon, image, url, tag, data = {}, actions = [], requireInteraction = false }) {
    if (!tokens || !tokens.length) return { sent: 0, failed: 0 };

    const payloadData = {
        title: title || 'LUMINA ✨',
        body: body || '',
        url: url || 'https://polskieradio.cc/lumina',
        icon: icon || 'https://polskieradio.cc/lumina-icon-512.png',
        badge: 'https://polskieradio.cc/lumina-icon-192.png',
        tag: tag || 'lumina-general',
        ...(image ? { image } : {}),
        ...data
    };

    const webpushActions = actions && actions.length ? actions : [
        { action: 'open', title: 'Otwórz LUMINA 🕊️' }
    ];

    const message = {
        notification: {
            title: title,
            body: body,
        },
        data: Object.fromEntries(
            Object.entries(payloadData).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])
        ),
        android: {
            priority: 'high',
            notification: {
                priority: 'high',
                defaultSound: true,
                defaultVibrateTimings: true,
                channelId: 'lumina_messages'
            }
        },
        webpush: {
            headers: {
                Urgency: 'high'
            },
            notification: {
                title: title,
                body: body,
                icon: icon || 'https://polskieradio.cc/lumina-icon-512.png',
                badge: 'https://polskieradio.cc/lumina-icon-192.png',
                image: image || undefined,
                tag: tag || 'lumina-general',
                renotify: true,
                requireInteraction: requireInteraction,
                actions: webpushActions,
            },
            fcmOptions: {
                link: url || 'https://polskieradio.cc/lumina'
            },
        },
        tokens: tokens,
    };

    try {
        const result = await messaging.sendEachForMulticast(message);

        // Automatyczne czyszczenie nieaktywnych tokenów
        const cleanupPromises = [];
        result.responses.forEach((resp, i) => {
            if (!resp.success) {
                const errCode = resp.error?.code || '';
                // INVALID_ARGUMENT may describe the payload, not an expired device.
                if (errCode === 'messaging/registration-token-not-registered') {
                    const deadToken = tokens[i];
                    cleanupPromises.push(
                        db.collection('LuminaDeviceTokens')
                            .where('token', '==', deadToken)
                            .get()
                            .then(snap => Promise.all(snap.docs.map(d => d.ref.delete())))
                            .catch(() => {})
                    );
                }
            }
        });

        if (cleanupPromises.length) {
            await Promise.all(cleanupPromises);
        }

        return { sent: result.successCount, failed: result.failureCount };
    } catch(err) {
        logger.error('[Push] Błąd wysyłki multicast.', { failed: tokens.length });
        return { sent: 0, failed: tokens.length };
    }
}

// ══════════════════════════════════════════════════════════════════════════
// 1) NOWY UŻYTKOWNIK DOŁĄCZA DO SPOŁECZNOŚCI LUMINA
// ══════════════════════════════════════════════════════════════════════════
exports.onLuminaProfileCreated = onDocumentCreated(
    { document: 'lumina_profiles/{profileId}', region: REGION },
    async (event) => {
        const profile = event.data?.data();
        if (!profile) return;

        const profileId = event.params.profileId;
        const name = profile.name || 'Nowy brat / siostra';
        const city = profile.city ? profile.city.split(',')[0].trim() : 'Polska';
        const slug = profile.slug || profileId;
        const rawAvatar = profile.avatar;
        const avatar = (rawAvatar && !rawAvatar.startsWith('data:')) ? rawAvatar : 'https://polskieradio.cc/lumina_icon.jpg';

        logger.info(`[Push New User] Nowy profil zarejestrowany: [pominięto] ([pominięto]), slug: [pominięto]`);

        // Wyślij powiadomienie do wszystkich pozostałych użytkowników
        const tokens = await getAllActiveDeviceTokens([profileId, slug, profile.uid]);
        if (!tokens.length) {
            logger.info('[Push New User] Brak zarejestrowanych odbiorców — pomijam.');
            return;
        }

        const result = await sendToTokens(tokens, {
            title: `✨ Nowy profil w społeczności LUMINA!`,
            body: `${name} (${city}) dołączył(a) do LUMINA. Zobacz profil i powitaj w wierze! 🕊️`,
            icon: avatar,
            url: `https://polskieradio.cc/lumina-profile.html?u=${encodeURIComponent(slug)}`,
            tag: `lumina-new-profile-${profileId}`,
            data: {
                type: 'new_profile',
                slug: slug,
                profileId: profileId,
                name: name
            },
            actions: [
                { action: 'view', title: '👀 Zobacz Profil' },
                { action: 'welcome', title: '🕊️ Powitaj' }
            ]
        });

        logger.info(`[Push New User] Wysłano ${result.sent} powiadomień o nowym profilu [pominięto], błędy: ${result.failed}`);
    }
);

// ══════════════════════════════════════════════════════════════════════════
// 2) NOWY POST NA TABLICY — DLA OBSERWUJĄCYCH ORAZ ROZWAŻAŃ CKD
// ══════════════════════════════════════════════════════════════════════════
exports.onLuminaPostCreated = onDocumentCreated(
    { document: 'lumina_posts/{postId}', region: REGION },
    async (event) => {
        const post = event.data?.data();
        if (!post) return;

        const postId = event.params.postId;
        const authorId = post.authorId || post.userId || post.authorSlug || '';
        const authorSlug = post.authorSlug || authorId || '';
        const authorName = post.authorName || post.name || 'Użytkownik LUMINA';
        const rawAvatar = post.authorAvatar || post.avatar;
        const authorAvatar = (rawAvatar && !rawAvatar.startsWith('data:')) ? rawAvatar : 'https://polskieradio.cc/lumina_icon.jpg';
        const contentText = post.content || post.text || post.teaser || post.title || 'Nowy wpis na Tablicy Społeczności.';
        const category = (post.category || post.type || '').toLowerCase();
        const isCkd = category.includes('ckd') || category.includes('cuda') || category.includes('rozwazanie') || category.includes('dzj')
            || post.isDevotion === true
            || authorSlug === 'andrzejthiel';

        // 2A. Jeśli wpis to oficjalne rozważanie Cuda Każdego Dnia (CKD) -> wysyłka do wszystkich subskrybentów
        if (isCkd) {
            logger.info(`[Push Post/CKD] Wykryto publikację Cuda Każdego Dnia: [pominięto]`);
            const allTokens = await getAllActiveDeviceTokens([authorId, authorSlug]);
            if (!allTokens.length) return;

            const title = post.title || `✨ Cuda Każdego Dnia • ${authorName}`;
            const body = contentText.length > 140 ? contentText.slice(0, 137) + '...' : contentText;

            const result = await sendToTokens(allTokens, {
                title: `✨ Cuda Każdego Dnia • ${title}`,
                body: body,
                icon: authorAvatar,
                image: post.imageUrl || undefined,
                url: `https://polskieradio.cc/lumina-tablica.html?openDevotion=${postId}`,
                tag: `lumina-ckd-${postId}`,
                requireInteraction: true,
                data: {
                    type: 'ckd',
                    postId: postId,
                    devotionId: postId
                },
                actions: [
                    { action: 'read', title: '📖 Czytaj' },
                    { action: 'share', title: '🕊️ Udostępnij' }
                ]
            });
            logger.info(`[Push CKD] Wysłano ${result.sent} powiadomień CKD, błędy: ${result.failed}`);
            return;
        }

        // 2B. Standardowy wpis użytkownika -> wysyłka DO OBSERWUJĄCYCH AUTORA
        logger.info(`[Push Post] Nowy post od [pominięto] ([pominięto]). Wyszukiwanie obserwujących...`);

        const followerIds = new Set();

        try {
            // Wyszukaj w kolekcji lumina_likes relacje typu 'follow' skierowane do autora
            const queries = [];
            if (authorSlug) {
                queries.push(db.collection('lumina_likes').where('to', '==', authorSlug).where('type', '==', 'follow').get());
            }
            if (authorId && authorId !== authorSlug) {
                queries.push(db.collection('lumina_likes').where('to', '==', authorId).where('type', '==', 'follow').get());
            }

            const likeSnaps = await Promise.all(queries.map(q => q.catch(() => ({ docs: [] }))));
            likeSnaps.forEach(snap => {
                if (snap && snap.docs) {
                    snap.docs.forEach(doc => {
                        const follower = doc.data()?.from;
                        if (follower && follower !== authorId && follower !== authorSlug) {
                            followerIds.add(follower);
                        }
                    });
                }
            });
        } catch(err) {
            logger.warn('[Push Post] Błąd odczytu obserwujących z lumina_likes:');
        }

        if (followerIds.size === 0) {
            logger.info(`[Push Post] Autor [pominięto] nie ma jeszcze obserwujących w lumina_likes.`);
            return;
        }

        logger.info(`[Push Post] Znaleziono ${followerIds.size} obserwujących dla [pominięto]. Pobieranie tokenów...`);

        const followerTokens = new Set();
        for (const followerId of followerIds) {
            const userTokens = await getTokensForUser(followerId);
            userTokens.forEach(t => followerTokens.add(t));
        }

        if (followerTokens.size === 0) {
            logger.info('[Push Post] Obserwujący nie mają aktywnych tokenów FCM.');
            return;
        }

        const bodySnippet = contentText.length > 130 ? contentText.slice(0, 127) + '...' : contentText;
        const result = await sendToTokens([...followerTokens], {
            title: `🕊️ ${authorName} dodał(a) nowy wpis`,
            body: bodySnippet,
            icon: authorAvatar,
            image: post.imageUrl || undefined,
            url: `https://polskieradio.cc/lumina-tablica.html?postId=${postId}&author=${authorSlug}`,
            tag: `lumina-post-${postId}`,
            data: {
                type: 'new_post',
                postId: postId,
                authorSlug: authorSlug,
                authorName: authorName,
                url: `https://polskieradio.cc/lumina-tablica.html?postId=${postId}&author=${authorSlug}`
            },
            actions: [
                { action: 'read', title: '📖 Zobacz wpis' },
                { action: 'like', title: '❤️ Polub' }
            ]
        });

        logger.info(`[Push Post] Wysłano ${result.sent} powiadomień do obserwujących [pominięto], błędy: ${result.failed}`);
    }
);

// ══════════════════════════════════════════════════════════════════════════
// 3) WIADOMOŚCI PRYWATNE (1:1) — PUSH DO ODBIORCY NA ZAMKNIĘTEJ APLIKACJI
// ══════════════════════════════════════════════════════════════════════════
exports.onDirectMessageCreated = onDocumentCreated(
    { document: 'lumina_direct_messages/{messageId}', region: REGION },
    async (event) => {
        const msg = event.data?.data();
        if (!msg) return;

        const { senderId, receiverId, senderName, text, imageUrl, senderAvatar } = msg;
        if (!receiverId || !senderId || receiverId === senderId) return;

        const tokens = await getTokensForUser(receiverId);
        if (!tokens.length) {
            logger.info(`[Push DM] Brak aktywnego tokenu FCM dla odbiorcy [pominięto].`);
            return;
        }

        const avatar = await resolveSenderAvatar(senderId, senderAvatar);
        const result = await sendChatDataPush(tokens, pushFormat.chatPushData({
            type: 'direct_message', senderId, senderName: senderName || 'Wiadomość prywatna',
            text: imageUrl && !text ? '📷 Zdjęcie' : text, imageUrl, avatar,
            messageId: event.params.messageId || '', sentAt: Date.now(),
        }));

        logger.info(`[Push DM] [pominięto] → [pominięto]: wysłano ${result.sent}, błędy ${result.failed}`);
    }
);

// ══════════════════════════════════════════════════════════════════════════
// 3b) PROŚBY O ROZMOWĘ — PUSH DO ODBIORCY PIERWSZEGO KONTAKTU
// ══════════════════════════════════════════════════════════════════════════
exports.onMessageRequestCreated = onDocumentCreated(
    { document: 'lumina_message_requests/{requestId}', region: REGION },
    async (event) => {
        const request = event.data?.data();
        if (!request?.receiverId || !request?.senderId || request.receiverId === request.senderId) return;
        const tokens = await getTokensForUser(request.receiverId);
        if (!tokens.length) return;
        const avatar = await resolveSenderAvatar(request.senderId, request.senderAvatar);
        const result = await sendChatDataPush(tokens, {
            ...pushFormat.chatPushData({
                type: 'direct_message_request', senderId: request.senderId,
                senderName: request.senderName || 'Członek społeczności LUMINA',
                text: request.previewText || 'Otwórz, aby przyjąć prośbę o rozmowę.', avatar, sentAt: Date.now(),
            }),
            requestId: event.params.requestId || '',
        });
        logger.info(`[Push request] [pominięto] → [pominięto]: wysłano ${result.sent}, błędy ${result.failed}`);
    }
);

// ══════════════════════════════════════════════════════════════════════════
// 4) CZAT SPOŁECZNOŚCI (PUBLICZNY / GRUPOWY) & WZMIANKI
// ══════════════════════════════════════════════════════════════════════════
exports.onPublicChatMessageCreated = onDocumentCreated(
    { document: 'lumina_public_chat_messages/{messageId}', region: REGION },
    async (event) => {
        const msg = event.data?.data();
        if (!msg) return;

        const { senderId, senderName, text, senderAvatar, imageUrl } = msg;
        const msgText = text || (imageUrl ? '📷 Przesłał(a) zdjęcie' : '');
        if (!msgText) return;

        const avatar = await resolveSenderAvatar(senderId, senderAvatar);
        const base = { senderId, senderName: senderName || 'Ktoś', text: msgText, imageUrl, avatar, messageId: event.params.messageId || '', sentAt: Date.now() };

        // 4A. Wzmianki: "@slug" oraz "@Imię Nazwisko" (→ slug „imienazwisko”)
        const uniqueMentions = pushFormat.mentionCandidates(msgText).filter(m => m !== String(senderId || '').toLowerCase());

        const notifiedTokens = new Set();

        // Priorytetowy push do wspomnianych użytkowników
        for (const mentionedSlug of uniqueMentions) {
            const tokens = await getTokensForUser(mentionedSlug);
            if (!tokens.length) continue;

            tokens.forEach(t => notifiedTokens.add(t));

            await sendChatDataPush(tokens, pushFormat.chatPushData({ ...base, type: 'mention' }));
        }

        // 4B. Grupowe powiadomienie dla pozostałych uczestników społeczności
        const allTokens = await getAllActiveDeviceTokens([senderId]);
        const remainingTokens = allTokens.filter(t => !notifiedTokens.has(t));

        if (remainingTokens.length > 0) {
            const result = await sendChatDataPush(remainingTokens, pushFormat.chatPushData({ ...base, type: 'public_chat' }));
            logger.info(`[Push Public Chat] Wysłano ${result.sent} powiadomień grupowych od [pominięto], błędy: ${result.failed}`);
        }
    }
);

// ══════════════════════════════════════════════════════════════════════════
// 5) PORANNE ROZWAŻANIE „DOBRZE, ŻE JESTEŚ” — CODZIENNIE O 06:15 RANO
// ══════════════════════════════════════════════════════════════════════════
exports.scheduledMorningDevotionPush = onSchedule(
    { schedule: '15 6 * * *', timeZone: 'Europe/Warsaw', region: REGION },
    async (event) => {
        logger.info('[Push 06:15] Uruchomienie porannego rozważania Dobrze, że jesteś...');

        const todayStr = new Date().toISOString().split('T')[0];
        let title = 'Dobrze, że jesteś na nowy dzień ✨';
        let teaser = 'Rozpocznij poranek ze Słowem Bożym i napełnij serce pokojem Chrystusa.';
        let imageUrl = 'https://polskieradio.cc/lumina_icon.jpg';

        try {
            let dobrzeZeJestesDb;
            try {
                const { getApp } = require('firebase-admin/app');
                let dzjApp;
                try {
                    dzjApp = getApp('dobrzeZeJestes');
                } catch (e) {
                    dzjApp = initializeApp({ projectId: 'cuda-398c0' }, 'dobrzeZeJestes');
                }
                dobrzeZeJestesDb = getFirestore(dzjApp);
            } catch (initErr) {
                logger.warn('[Push 06:15] Brak bezpośredniego połączenia z cuda-398c0:');
            }

            if (dobrzeZeJestesDb) {
                const refSnap = await dobrzeZeJestesDb.collection('reflections')
                    .where('date', '==', todayStr)
                    .limit(1)
                    .get();

                if (!refSnap.empty) {
                    const d = refSnap.docs[0].data();
                    title = d.title || title;
                    teaser = d.teaser || d.snippet || teaser;
                    imageUrl = d.imageUrl || imageUrl;
                }
            }
        } catch(err) {
            logger.warn('[Push 06:15] Błąd pobierania rozważania z chmury:');
        }

        const allTokens = await getAllActiveDeviceTokens([]);
        if (!allTokens.length) {
            logger.info('[Push 06:15] Brak zarejestrowanych urządzeń.');
            return;
        }

        const result = await sendToTokens(allTokens, {
            title: `🕊️ Dobrze, że jesteś • ${title}`,
            body: teaser.length > 140 ? teaser.slice(0, 137) + '...' : teaser,
            icon: 'https://polskieradio.cc/lumina_icon.jpg',
            image: imageUrl !== 'https://polskieradio.cc/lumina_icon.jpg' ? imageUrl : undefined,
            url: 'https://polskieradio.cc/lumina-tablica.html?openDevotion=today',
            tag: `lumina-devotion-${todayStr}`,
            requireInteraction: true,
            data: {
                type: 'devotion',
                devotionId: todayStr,
                title: title,
                body: teaser
            },
            actions: [
                { action: 'read', title: '📖 Czytaj' },
                { action: 'share', title: '🕊️ Udostępnij' }
            ]
        });

        logger.info(`[Push 06:15] Wysłano ${result.sent} powiadomień porannych, błędy: ${result.failed}`);
    }
);

// ══════════════════════════════════════════════════════════════════════════
// 6) NIEDZIELNY APEL MISYJNY CHRISTIAN CULTURE — W KAŻDĄ NIEDZIELĘ O 09:00
// ══════════════════════════════════════════════════════════════════════════
exports.scheduledSundayMissionAppealPush = onSchedule(
    { schedule: '0 9 * * 0', timeZone: 'Europe/Warsaw', region: REGION },
    async (event) => {
        logger.info('[Push Niedziela 09:00] Uruchomienie Niedzielnego Apelu Misyjnego Christian Culture...');

        const allTokens = await getAllActiveDeviceTokens([]);
        if (!allTokens.length) {
            logger.info('[Push Niedziela 09:00] Brak zarejestrowanych urządzeń.');
            return;
        }

        const result = await sendToTokens(allTokens, {
            title: '🌿 APEL MISYJNY CHRISTIAN CULTURE • Niedziela',
            body: 'Razem budujemy Christian Culture 🌿🤍 Dzisiejsza niedziela to czas wdzięczności za wspólnotę. Wspieraj Bożą misję!',
            icon: 'https://polskieradio.cc/lumina_icon.jpg',
            image: 'https://polskieradio.cc/apel_misyjny_cc.webp?v=20260920_blik537137043',
            url: 'https://polskieradio.cc/lumina-tablica.html?post=post_sunday_mission_appeal#sundayAppeal',
            tag: 'lumina-sunday-mission-appeal',
            requireInteraction: true,
            data: {
                type: 'sunday_appeal',
                url: 'https://polskieradio.cc/lumina-tablica.html?post=post_sunday_mission_appeal#sundayAppeal'
            },
            actions: [
                { action: 'revolut', title: '🌍 Szybkie wsparcie' },
                { action: 'open_appeal', title: '📖 Zobacz Apel na Tablicy' }
            ]
        });

        logger.info(`[Push Niedziela 09:00] Wysłano ${result.sent} powiadomień apelu misyjnego, błędy: ${result.failed}`);
    }
);

// ══════════════════════════════════════════════════════════════════════════
// 7) CODZIENNA MISJA — POWIADOMIENIE WIECZORNE CODZIENNIE O 19:00
// ══════════════════════════════════════════════════════════════════════════
exports.scheduledDailyMissionEveningPush = onSchedule(
    { schedule: '0 19 * * *', timeZone: 'Europe/Warsaw', region: REGION },
    async (event) => {
        logger.info('[Push 19:00] Uruchomienie wieczornego powiadomienia Codzienna Misja...');

        const allTokens = await getAllActiveDeviceTokens([]);
        if (!allTokens.length) {
            logger.info('[Push 19:00] Brak zarejestrowanych urządzeń.');
            return;
        }

        const result = await sendToTokens(allTokens, {
            title: '🕊️ Codzienna Misja • Christian Culture',
            body: 'Wieczorny czas wdzięczności i wspólnej modlitwy. Poświęć chwilę na modlitwę za Polskę i wesprzyj dzieło Boże!',
            icon: 'https://polskieradio.cc/lumina_icon.jpg',
            image: 'https://polskieradio.cc/apel_misyjny_cc.webp?v=20260920_blik537137043',
            url: 'https://polskieradio.cc/modlitwa',
            tag: 'lumina-daily-mission-evening',
            requireInteraction: true,
            data: {
                type: 'daily_mission',
                url: 'https://polskieradio.cc/modlitwa'
            },
            actions: [
                { action: 'prayer', title: '🙏 Pomódl się' },
                { action: 'blik', title: '📱 Misyjny BLIK (537 137 043)' }
            ]
        });

        logger.info(`[Push 19:00] Wysłano ${result.sent} powiadomień Codziennej Misji, błędy: ${result.failed}`);
    }
);


