// Synthetic accounts only. Dedicated loopback emulator (127.0.0.1:8311); never production.
// Tests the invite rules added in `rodzina-zaproszenia-worker-bez-blaze` against real firestore.rules.
import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { initializeApp, deleteApp } from 'firebase/app';
import * as fs from 'firebase/firestore';

const PROJECT = 'demo-lumi-family';
const HOST = process.env.FIRESTORE_EMULATOR_HOST;
assert.equal(HOST, '127.0.0.1:8311', 'Run against Firestore emulator on 127.0.0.1:8311');
const BASE = `http://${HOST}/v1/projects/${PROJECT}/databases/(default)/documents`;
const ROOM = 'head-uid-1';
const root = `lumina_family_rooms/${ROOM}`;
const mem = uid => `${root}/lumina_family_members/${uid}`;
const inv = id => `${root}/family_invites/${id}`;
const tok = hash => `family_invite_tokens/${hash}`;

const sha256 = text => createHash('sha256').update(text, 'utf8').digest('hex');
const apps = [], dbs = [];
const AUTH_TIME = Math.floor(Date.now() / 1000);

const field = v => Array.isArray(v) ? { arrayValue: { values: v.map(field) } } : v instanceof Date ?
    { timestampValue: v.toISOString() } : v === null ? { nullValue: null } :
    typeof v === 'number' ? { integerValue: String(v) } :
    typeof v === 'boolean' ? { booleanValue: v } : { stringValue: v };

async function seed(path, data) {
    const res = await fetch(`${BASE}/${path}`, {
        method: 'PATCH',
        headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, field(v)])) })
    });
    assert.equal(res.status, 200, await res.text());
}

function ctx(uid, token = {}) {
    const app = initializeApp({ projectId: PROJECT, apiKey: 'demo-test-only' }, `inv-test-${apps.length}`);
    const db = fs.getFirestore(app);
    fs.connectFirestoreEmulator(db, '127.0.0.1', 8311, {
        mockUserToken: {
            sub: uid,
            user_id: uid,
            auth_time: AUTH_TIME,
            firebase: { sign_in_provider: 'google.com' },
            ...token
        }
    });
    apps.push(app);
    dbs.push(db);
    return db;
}

const deny = promise => assert.rejects(promise, e => e.code === 'permission-denied');
const getDoc = (db, path) => fs.getDocFromServer(fs.doc(db, path));

async function createInviteBatch(db, {
    roomId = ROOM,
    inviteId = 'inv-1',
    email = 'guest@example.com',
    token = 'tok_0123456789abcdefghijklmnopqrstuvwxyzABCDEF',
    expiresAt = new Date(Date.now() + 6 * 86400000),
    invitedByUid = ROOM
}) {
    const tokenHash = sha256(token);
    const emailHash = sha256(email.toLowerCase());
    const batch = fs.writeBatch(db);
    batch.set(fs.doc(db, `${root.replace(ROOM, roomId)}/family_invites/${inviteId}`), {
        email: email.toLowerCase(),
        emailHash,
        tokenHash,
        status: 'pending',
        deliveryStatus: 'queued',
        createdAt: fs.serverTimestamp(),
        updatedAt: fs.serverTimestamp(),
        lastSentAt: fs.serverTimestamp(),
        expiresAt,
        resendCount: 0,
        invitedByUid,
        invitedByName: 'Jan Testowy',
        familyName: 'Rodzina Testowa',
        acceptedUid: null,
        acceptedAt: null,
        terminalAt: null,
        emailScrubbedAt: null
    });
    batch.set(fs.doc(db, tok(tokenHash)), {
        roomId,
        inviteId,
        ownerUid: invitedByUid,
        invitedByName: 'Jan Testowy',
        familyName: 'Rodzina Testowa',
        maskedEmail: 'g***@example.com',
        status: 'pending',
        createdAt: fs.serverTimestamp(),
        expiresAt
    });
    await batch.commit();
    return { token, tokenHash, emailHash, inviteId };
}

beforeEach(async () => {
    const res = await fetch(`http://${HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
    assert.equal(res.status, 200);
    const now = new Date();
    await seed(root, {
        schemaVersion: 1, name: 'Rodzina Testowa', ownerUid: ROOM,
        slotUids: [ROOM], status: 'active', createdAt: now, updatedAt: now
    });
    await seed(mem(ROOM), {
        roomId: ROOM, uid: ROOM, invitedBy: ROOM, state: 'accepted', revision: 1,
        createdAt: now, updatedAt: now, expiresAt: new Date(Date.now() + 3600 * 86400000)
    });
});

after(async () => {
    await Promise.all(dbs.map(d => fs.terminate(d)));
    await Promise.all(apps.map(a => deleteApp(a)));
});

test('1. owner without PIN creates invite + token preview in batch and updates deliveryStatus; stranger blocked', async () => {
    const owner = ctx(ROOM, { email: 'owner@example.com', email_verified: true });
    const created = await createInviteBatch(owner, {});
    const storedInv = (await getDoc(owner, inv('inv-1'))).data();
    assert.equal(storedInv.status, 'pending');
    assert.equal(storedInv.deliveryStatus, 'queued');

    // Delivery status update ('sent') without PIN
    await fs.updateDoc(fs.doc(owner, inv('inv-1')), {
        deliveryStatus: 'sent', sentAt: fs.serverTimestamp(), updatedAt: fs.serverTimestamp()
    });
    assert.equal((await getDoc(owner, inv('inv-1'))).data().deliveryStatus, 'sent');

    // Stranger / non-owner cannot read or create invites
    const stranger = ctx('stranger-1', { email: 'stranger@example.com', email_verified: true });
    await deny(getDoc(stranger, inv('inv-1')));
    await deny(fs.getDocs(fs.query(fs.collection(stranger, `${root}/family_invites`), fs.limit(20))));
    await deny(createInviteBatch(stranger, { inviteId: 'inv-2', token: 'tok_stranger_0123456789abcdefghijklmnopqrstuvwxyz', invitedByUid: 'stranger-1' }));
});

test('2. preview token: single get allowed, collection list forbidden, no room/invite leaks', async () => {
    const owner = ctx(ROOM, { email: 'owner@example.com', email_verified: true });
    const { tokenHash } = await createInviteBatch(owner, {});

    const guest = ctx('someone', { email: 'someone@example.com', email_verified: true });
    const preview = (await getDoc(guest, tok(tokenHash))).data();
    assert.equal(preview.familyName, 'Rodzina Testowa');
    assert.equal(preview.maskedEmail, 'g***@example.com');
    assert.equal(preview.email, undefined);

    await deny(fs.getDocs(fs.query(fs.collection(guest, 'family_invite_tokens'), fs.limit(10))));
    await deny(getDoc(guest, root));
    await deny(getDoc(guest, inv('inv-1')));
});

test('3. invitee with verified matching email accepts in batch; gains planner access (no PIN), chat stays PIN-locked', async () => {
    const owner = ctx(ROOM);
    const { tokenHash } = await createInviteBatch(owner, { email: 'Member.Two@Example.COM' });

    const invitee = ctx('member-2', { email: 'member.two@example.com', email_verified: true });
    const batch = fs.writeBatch(invitee);
    batch.update(fs.doc(invitee, inv('inv-1')), {
        status: 'accepted',
        acceptedUid: 'member-2',
        acceptedAt: fs.serverTimestamp(),
        terminalAt: fs.serverTimestamp(),
        updatedAt: fs.serverTimestamp()
    });
    batch.delete(fs.doc(invitee, tok(tokenHash)));
    batch.update(fs.doc(invitee, root), {
        slotUids: fs.arrayUnion('member-2'),
        updatedAt: fs.serverTimestamp()
    });
    batch.set(fs.doc(invitee, mem('member-2')), {
        roomId: ROOM,
        uid: 'member-2',
        invitedBy: ROOM,
        state: 'accepted',
        revision: 1,
        createdAt: fs.serverTimestamp(),
        updatedAt: fs.serverTimestamp(),
        expiresAt: new Date(Date.now() + 3600 * 86400000),
        inviteTokenHash: tokenHash,
        email: 'member.two@example.com'
    });
    await batch.commit();

    // Token preview deleted; member can read & write planner_sections WITHOUT PIN
    assert.equal((await getDoc(invitee, tok(tokenHash))).exists(), false);
    assert.equal((await getDoc(invitee, root)).data().slotUids.includes('member-2'), true);
    await fs.setDoc(fs.doc(invitee, `${root}/planner_sections/tasks`), {
        schemaVersion: 1, data: '[{"t":"Kupić chleb"}]', updatedBy: 'member-2', updatedAt: fs.serverTimestamp()
    });
    assert.equal((await getDoc(invitee, `${root}/planner_sections/tasks`)).data().updatedBy, 'member-2');

    // Family chat messages MUST stay strictly PIN-protected!
    await deny(fs.getDocs(fs.query(fs.collection(invitee, `${root}/messages`), fs.orderBy('createdAt', 'desc'), fs.limit(50))));
    await deny(fs.setDoc(fs.doc(invitee, `${root}/messages/member-2_01234567890123456789`), {
        senderUid: 'member-2',
        clientMessageId: '01234567890123456789',
        text: 'bez pinu',
        createdAt: fs.serverTimestamp()
    }));
});

test('4. negative acceptance guards: wrong email, unverified, expired, revoked, 8-slot cap, Kids gate', async () => {
    const owner = ctx(ROOM);
    const { tokenHash } = await createInviteBatch(owner, { inviteId: 'inv-guard', email: 'intended@example.com' });

    const attemptAccept = async (db, uid, inviteId = 'inv-guard', tHash = tokenHash) => {
        const batch = fs.writeBatch(db);
        batch.update(fs.doc(db, inv(inviteId)), {
            status: 'accepted', acceptedUid: uid,
            acceptedAt: fs.serverTimestamp(), terminalAt: fs.serverTimestamp(), updatedAt: fs.serverTimestamp()
        });
        batch.delete(fs.doc(db, tok(tHash)));
        batch.update(fs.doc(db, root), { slotUids: fs.arrayUnion(uid), updatedAt: fs.serverTimestamp() });
        batch.set(fs.doc(db, mem(uid)), {
            roomId: ROOM, uid, invitedBy: ROOM, state: 'accepted', revision: 1,
            createdAt: fs.serverTimestamp(), updatedAt: fs.serverTimestamp(),
            expiresAt: new Date(Date.now() + 3600 * 86400000), inviteTokenHash: tHash
        });
        return batch.commit();
    };

    // Wrong email
    await deny(attemptAccept(ctx('wrong-1', { email: 'other@example.com', email_verified: true }), 'wrong-1'));
    // Unverified email
    await deny(attemptAccept(ctx('unver-1', { email: 'intended@example.com', email_verified: false }), 'unver-1'));
    // Expired invite
    const expHash = sha256('tok_expired_0123456789abcdefghijklmnopqrstuvwxyz');
    await seed(inv('inv-exp'), {
        email: 'intended@example.com', emailHash: sha256('intended@example.com'), tokenHash: expHash,
        status: 'pending', deliveryStatus: 'sent',
        createdAt: new Date(Date.now() - 8 * 86400000), updatedAt: new Date(Date.now() - 8 * 86400000),
        lastSentAt: new Date(Date.now() - 8 * 86400000), expiresAt: new Date(Date.now() - 1000),
        resendCount: 0, invitedByUid: ROOM, invitedByName: 'Jan', familyName: 'Rodzina',
        acceptedUid: null, acceptedAt: null, terminalAt: null, emailScrubbedAt: null
    });
    await seed(tok(expHash), {
        roomId: ROOM, inviteId: 'inv-exp', invitedByName: 'Jan', familyName: 'Rodzina',
        maskedEmail: 'i***@example.com', status: 'pending',
        createdAt: new Date(Date.now() - 8 * 86400000), expiresAt: new Date(Date.now() - 1000)
    });
    await deny(attemptAccept(ctx('good-1', { email: 'intended@example.com', email_verified: true }), 'good-1', 'inv-exp', expHash));

    // Revoked invite
    const revHash = sha256('tok_revoked_0123456789abcdefghijklmnopqrstuvwxyz');
    await seed(inv('inv-rev'), {
        email: 'intended@example.com', emailHash: sha256('intended@example.com'), tokenHash: revHash,
        status: 'revoked', deliveryStatus: 'sent',
        createdAt: new Date(), updatedAt: new Date(), lastSentAt: new Date(),
        expiresAt: new Date(Date.now() + 5 * 86400000), resendCount: 0,
        invitedByUid: ROOM, invitedByName: 'Jan', familyName: 'Rodzina',
        acceptedUid: null, acceptedAt: null, terminalAt: new Date(), emailScrubbedAt: null
    });
    await seed(tok(revHash), {
        roomId: ROOM, inviteId: 'inv-rev', invitedByName: 'Jan', familyName: 'Rodzina',
        maskedEmail: 'i***@example.com', status: 'revoked',
        createdAt: new Date(), expiresAt: new Date(Date.now() + 5 * 86400000)
    });
    await deny(attemptAccept(ctx('good-2', { email: 'intended@example.com', email_verified: true }), 'good-2', 'inv-rev', revHash));

    // Kids pilot gate: if room already has childUid and invitee is not in approved contacts, join is denied
    await seed('kids_pilot/config', { childUid: 'kid-1', contacts: [ROOM, 'kid-1'], enabled: true, revoked: false });
    await seed(root, {
        schemaVersion: 1, name: 'Rodzina Testowa', ownerUid: ROOM,
        slotUids: [ROOM, 'kid-1'], status: 'active', createdAt: new Date(), updatedAt: new Date()
    });
    await deny(attemptAccept(ctx('not-in-contacts', { email: 'intended@example.com', email_verified: true }), 'not-in-contacts'));

    // 8-slot limit: room with 8 slots rejects 9th join
    await seed('kids_pilot/config', { childUid: 'none', contacts: [], enabled: false, revoked: false });
    await seed(root, {
        schemaVersion: 1, name: 'Rodzina Testowa', ownerUid: ROOM,
        slotUids: [ROOM, 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8'], status: 'active',
        createdAt: new Date(), updatedAt: new Date()
    });
    await deny(attemptAccept(ctx('ninth-user', { email: 'intended@example.com', email_verified: true }), 'ninth-user'));
});

test('5. owner revokes pending invite and marks token preview revoked in batch', async () => {
    const owner = ctx(ROOM);
    const { tokenHash } = await createInviteBatch(owner, { inviteId: 'inv-to-revoke' });
    const batch = fs.writeBatch(owner);
    batch.update(fs.doc(owner, inv('inv-to-revoke')), {
        status: 'revoked', terminalAt: fs.serverTimestamp(), updatedAt: fs.serverTimestamp()
    });
    batch.update(fs.doc(owner, tok(tokenHash)), { status: 'revoked' });
    await batch.commit();
    assert.equal((await getDoc(owner, inv('inv-to-revoke'))).data().status, 'revoked');
    assert.equal((await getDoc(owner, tok(tokenHash))).data().status, 'revoked');
});

test('6. owner removes accepted member without chat PIN; removed member loses planner access immediately', async () => {
    const now = new Date();
    await seed(root, {
        schemaVersion: 1, name: 'Rodzina Testowa', ownerUid: ROOM,
        slotUids: [ROOM, 'm2'], status: 'active', createdAt: now, updatedAt: now
    });
    await seed(mem('m2'), {
        roomId: ROOM, uid: 'm2', invitedBy: ROOM, state: 'accepted', revision: 1,
        createdAt: now, updatedAt: now, expiresAt: new Date(Date.now() + 3600 * 86400000)
    });
    const owner = ctx(ROOM);
    const m2 = ctx('m2');
    await fs.setDoc(fs.doc(m2, `${root}/planner_sections/shop`), {
        schemaVersion: 1, data: '[]', updatedBy: 'm2', updatedAt: fs.serverTimestamp()
    });

    const batch = fs.writeBatch(owner);
    batch.update(fs.doc(owner, root), { slotUids: [ROOM], updatedAt: fs.serverTimestamp() });
    batch.update(fs.doc(owner, mem('m2')), { state: 'revoked', updatedAt: fs.serverTimestamp() });
    await batch.commit();

    await deny(getDoc(m2, `${root}/planner_sections/shop`));
    await deny(fs.setDoc(fs.doc(m2, `${root}/planner_sections/shop`), {
        schemaVersion: 1, data: '["hack"]', updatedBy: 'm2', updatedAt: fs.serverTimestamp()
    }));
    // Owner cannot remove self
    const selfRm = fs.writeBatch(owner);
    selfRm.update(fs.doc(owner, root), { slotUids: [], updatedAt: fs.serverTimestamp() });
    await deny(selfRm.commit());
});

test('7. 30-day retention scrub: allowed after 30 days from terminalAt, denied before 30 days', async () => {
    const recent = new Date(Date.now() - 5 * 86400000);
    await seed(inv('inv-recent'), {
        email: 'a@example.com', emailHash: sha256('a@example.com'), tokenHash: sha256('t1'),
        status: 'accepted', deliveryStatus: 'sent', createdAt: recent, updatedAt: recent,
        lastSentAt: recent, expiresAt: recent, resendCount: 0, invitedByUid: ROOM,
        invitedByName: 'Jan', familyName: 'Rodzina', acceptedUid: 'u2',
        acceptedAt: recent, terminalAt: recent, emailScrubbedAt: null
    });
    const oldDate = new Date(Date.now() - 31 * 86400000);
    await seed(inv('inv-old'), {
        email: 'b@example.com', emailHash: sha256('b@example.com'), tokenHash: sha256('t2'),
        status: 'accepted', deliveryStatus: 'sent', createdAt: oldDate, updatedAt: oldDate,
        lastSentAt: oldDate, expiresAt: oldDate, resendCount: 0, invitedByUid: ROOM,
        invitedByName: 'Jan', familyName: 'Rodzina', acceptedUid: 'u3',
        acceptedAt: oldDate, terminalAt: oldDate, emailScrubbedAt: null
    });

    const owner = ctx(ROOM);
    await deny(fs.updateDoc(fs.doc(owner, inv('inv-recent')), {
        email: fs.deleteField(), emailHash: fs.deleteField(),
        emailScrubbedAt: fs.serverTimestamp(), updatedAt: fs.serverTimestamp()
    }));
    await fs.updateDoc(fs.doc(owner, inv('inv-old')), {
        email: fs.deleteField(), emailHash: fs.deleteField(),
        emailScrubbedAt: fs.serverTimestamp(), updatedAt: fs.serverTimestamp()
    });
    assert.equal((await getDoc(owner, inv('inv-old'))).data().email, undefined);
});

test('8. previously removed/revoked member can accept a fresh invite and rejoin family', async () => {
    const oldDate = new Date(Date.now() - 2 * 86400000);
    await seed(mem('rejoin-1'), {
        roomId: ROOM, uid: 'rejoin-1', invitedBy: ROOM, state: 'revoked', revision: 1,
        createdAt: oldDate, updatedAt: oldDate, expiresAt: new Date(Date.now() + 3600 * 86400000)
    });
    const owner = ctx(ROOM);
    const { tokenHash } = await createInviteBatch(owner, { inviteId: 'inv-rejoin', email: 'rejoin@example.com' });

    const rejoin = ctx('rejoin-1', { email: 'rejoin@example.com', email_verified: true });
    const batch = fs.writeBatch(rejoin);
    batch.update(fs.doc(rejoin, inv('inv-rejoin')), {
        status: 'accepted', acceptedUid: 'rejoin-1',
        acceptedAt: fs.serverTimestamp(), terminalAt: fs.serverTimestamp(), updatedAt: fs.serverTimestamp()
    });
    batch.delete(fs.doc(rejoin, tok(tokenHash)));
    batch.update(fs.doc(rejoin, root), { slotUids: fs.arrayUnion('rejoin-1'), updatedAt: fs.serverTimestamp() });
    batch.set(fs.doc(rejoin, mem('rejoin-1')), {
        roomId: ROOM, uid: 'rejoin-1', invitedBy: ROOM, state: 'accepted', revision: 2,
        createdAt: oldDate, updatedAt: fs.serverTimestamp(),
        expiresAt: new Date(Date.now() + 3600 * 86400000),
        inviteTokenHash: tokenHash, email: 'rejoin@example.com'
    });
    await batch.commit();
    assert.equal((await getDoc(rejoin, mem('rejoin-1'))).data().state, 'accepted');
});
