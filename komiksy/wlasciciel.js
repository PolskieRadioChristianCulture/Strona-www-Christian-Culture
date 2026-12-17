/**
 * Samoobsługa właściciela wizytówki natanaEL KOMIKS.
 * Logowanie Google/Lumina (Firebase lumina-cc, Spark), trwałe linki w
 * lumina_profiles (publiczny odczyt, edycja tylko właściciela konta),
 * komiksy z Dysku Google (Picker, zakres drive.file) do kolejki akceptacji
 * w user_posts (status pending; publikacja dopiero po akceptacji Czarka).
 */
import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, updateDoc, addDoc, collection, query, where, getDocs, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const CONFIG = {
  apiKey: 'AIzaSyAkX7XDMWjeUPeaIk0WdvoY4d9VhIPyD7M',
  authDomain: 'lumina-cc.firebaseapp.com',
  projectId: 'lumina-cc',
  storageBucket: 'lumina-cc.firebasestorage.app',
  messagingSenderId: '413985877183',
  appId: '1:413985877183:web:b0c99a686a4fb1b875aa0a',
};
const SLUG = 'natanael-komiks';
// Adres właściciela wskazanego przez Czarka przechowujemy jako skrót,
// aby nie publikować prywatnego e-maila w kodzie strony.
const OWNER_EMAIL_SHA256 = 'fcc36459ad88cb01cb10a0c399ae5a8981d5ea00fb41b7f3553fc42e740651b8';
const ADMIN_EMAILS = ['nazirczarkes@gmail.com', 'radiochristianculture@gmail.com', 'czarekrogowski3@gmail.com', 'polskieradiocc@gmail.com', 'studiodees7@gmail.com'];
const PLATFORMS = [
  ['youtube', 'YouTube'], ['instagram', 'Instagram'], ['facebook', 'Facebook'],
  ['x', 'X'], ['tiktok', 'TikTok'], ['twitch', 'Twitch'], ['email', 'E-mail'],
];

const app = getApps().length ? getApp() : initializeApp(CONFIG);
const auth = getAuth(app);
const db = getFirestore(app);
let user = null;
let myProfile = null;
let designatedOwner = false;

const $ = (id) => document.getElementById(id);
async function isDesignatedOwner() {
  if (!user || !user.email || user.emailVerified !== true || !crypto?.subtle) return false;
  const bytes = new TextEncoder().encode(user.email.trim().toLowerCase());
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return hex === OWNER_EMAIL_SHA256;
}
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function normalizeUrl(platform, raw) {
  raw = String(raw || '').trim();
  if (!raw) return '';
  if (platform === 'email') {
    const addr = raw.replace(/^mailto:/i, '');
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr) ? 'mailto:' + addr : null;
  }
  const cand = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : 'https://' + raw;
  try {
    const u = new URL(cand);
    return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.') ? u.href : null;
  } catch { return null; }
}

/* ---------- publiczne linki zatwierdzonego właściciela ---------- */
async function loadPublicLinks() {
  try {
    const q = query(collection(db, 'lumina_profiles'),
      where('wizytowkaSlug', '==', SLUG), where('isOfficial', '==', true));
    const snap = await getDocs(q);
    if (snap.empty) return;
    const data = snap.docs[0].data();
    const links = data.wizytowkaLinks || {};
    const row = $('socialRow');
    if (!row) return;
    for (const [key] of PLATFORMS) {
      const url = links[key];
      if (!url) continue;
      const slot = row.querySelector(`.social-slot[data-platform="${key}"]`);
      if (!slot) continue;
      const icon = slot.querySelector('.social-icon');
      const svg = icon ? icon.innerHTML : '';
      slot.className = 'social-slot filled';
      slot.innerHTML = `<a class="social-icon" href="${esc(url)}"${url.startsWith('mailto:') ? '' : ' target="_blank" rel="noopener"'} aria-label="${esc(key)}" title="${esc(key)}">${svg}</a>`;
    }
    for (const custom of (data.wizytowkaCustom || [])) {
      if (!custom || !custom.url) continue;
      const div = document.createElement('div');
      div.className = 'social-slot filled';
      div.innerHTML = `<a class="social-icon" href="${esc(custom.url)}" target="_blank" rel="noopener" aria-label="${esc(custom.label || 'Link')}" title="${esc(custom.label || 'Link')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.8"/><path d="M3.2 12h17.6M12 3.2c2.5 2.5 3.8 5.5 3.8 8.8s-1.3 6.3-3.8 8.8c-2.5-2.5-3.8-5.5-3.8-8.8s1.3-6.3 3.8-8.8Z"/></svg></a>`;
      row.appendChild(div);
    }
  } catch (e) { /* strona działa też bez linków właściciela */ }
}

/* ---------- panel właściciela ---------- */
function panelHtml() {
  const links = (myProfile && myProfile.wizytowkaLinks) || {};
  const custom = (myProfile && myProfile.wizytowkaCustom) || [];
  const approved = designatedOwner || !!(myProfile && myProfile.isOfficial === true && myProfile.wizytowkaSlug === SLUG);
  const claimed = !!(myProfile && myProfile.wizytowkaSlug === SLUG);
  return `
  <h2>Panel właściciela wizytówki</h2>
  <p class="op-note">Zalogowano jako <strong>${esc(user.displayName || user.email)}</strong>.
  ${designatedOwner ? 'Rozpoznano właściciela wizytówki. Możesz samodzielnie zarządzać linkami; komiksy nadal trafiają do akceptacji Czarka.' : approved ? 'Twoje linki są widoczne publicznie na tej stronie.'
    : claimed ? 'Twoje zgłoszenie właściciela czeka na potwierdzenie Czarka. Linki możesz już uzupełnić — pokażą się publicznie po potwierdzeniu.'
    : 'Uzupełnij linki i zapisz — zgłoszenie właściciela trafi do potwierdzenia Czarka, a po potwierdzeniu linki pokażą się publicznie.'}</p>
  <form id="opLinksForm">
    ${PLATFORMS.map(([key, label]) => `
      <label>${label}<input name="link_${key}" type="text" inputmode="url" autocomplete="off"
        placeholder="${key === 'email' ? 'np. kontakt@przyklad.pl' : 'np. ' + key + '.com/@TwojProfil'}"
        value="${esc((links[key] || '').replace(/^mailto:/, ''))}"></label>`).join('')}
    <label>Inne własne linki (jeden w wierszu: Nazwa | adres)
      <textarea name="custom" rows="3" placeholder="np. Moja strona | przyklad.pl">${esc(custom.map((c) => `${c.label || ''} | ${(c.url || '').replace(/^https?:\/\//, '')}`).join('\n'))}</textarea></label>
    <p class="op-error" id="opError" hidden></p>
    <div class="op-actions">
      <button class="op-save" type="submit">Zapisz linki</button>
      <button class="op-ghost" type="button" id="opSignOut">Wyloguj</button>
    </div>
    <p class="op-ok" id="opOk" hidden>Zapisano. Linki są zapisane trwale na Twoim koncie.</p>
  </form>
  <hr>
  <h3>Dodaj komiks z Dysku Google</h3>
  <p class="op-note">Wybierz plik komiksu (PDF lub obraz) ze swojego Dysku. Strona zobaczy tylko plik, który wskażesz.
  Komiks trafi do kolejki akceptacji i pojawi się publicznie dopiero po akceptacji Czarka.</p>
  <label>Tytuł komiksu<input id="opComicTitle" type="text" maxlength="120" placeholder="np. Paradoks daru — część druga"></label>
  <label>Krótki opis (opcjonalnie)<input id="opComicDesc" type="text" maxlength="300" placeholder="O czym jest ten odcinek?"></label>
  <div class="op-actions"><button class="op-save" type="button" id="opPickDrive">Wybierz plik z Dysku Google</button></div>
  <p class="op-note" id="opComicStatus"></p>
  <div id="opMyComics"></div>
  <div id="opAdmin"></div>`;
}

async function renderPanel() {
  const box = $('ownerPanel');
  const loginBtn = $('ownerLoginBtn');
  if (!box) return;
  if (!user) {
    box.hidden = true;
    if (loginBtn) { loginBtn.hidden = false; loginBtn.textContent = 'Zaloguj się przez Google / Lumina'; }
    return;
  }
  if (loginBtn) loginBtn.hidden = true;
  try {
    const snap = await getDoc(doc(db, 'lumina_profiles', user.uid));
    myProfile = snap.exists() ? snap.data() : null;
  } catch { myProfile = null; }
  designatedOwner = await isDesignatedOwner();
  if (designatedOwner && !(myProfile && myProfile.isOfficial === true && myProfile.wizytowkaSlug === SLUG)) {
    try {
      await setDoc(doc(db, 'lumina_profiles', user.uid), {
        uid: user.uid,
        displayName: user.displayName || (myProfile && myProfile.displayName) || 'natanaEL',
        wizytowkaSlug: SLUG,
        isOfficial: true,
        ownerConfirmedBy: 'designated-email',
        ownerConfirmedAt: serverTimestamp(),
      }, { merge: true });
      const refreshed = await getDoc(doc(db, 'lumina_profiles', user.uid));
      myProfile = refreshed.exists() ? refreshed.data() : myProfile;
      loadPublicLinks();
    } catch { /* panel nadal rozpoznaje właściciela; zapis linków ponowi potwierdzenie */ }
  }
  box.innerHTML = panelHtml();
  box.hidden = false;
  $('opSignOut').addEventListener('click', () => signOut(auth));
  $('opLinksForm').addEventListener('submit', saveLinks);
  $('opPickDrive').addEventListener('click', pickFromDrive);
  loadMyComics();
  if (ADMIN_EMAILS.includes((user.email || '').toLowerCase())) loadAdmin();
}

async function saveLinks(ev) {
  ev.preventDefault();
  const err = $('opError'); const ok = $('opOk');
  err.hidden = true; ok.hidden = true;
  const fd = new FormData(ev.target);
  const links = {};
  for (const [key, label] of PLATFORMS) {
    const url = normalizeUrl(key, fd.get('link_' + key));
    if (url === null) { err.textContent = `Sprawdź adres dla: ${label}.`; err.hidden = false; return; }
    if (url) links[key] = url;
  }
  const custom = [];
  for (const line of String(fd.get('custom') || '').split('\n')) {
    if (!line.trim()) continue;
    const [label, addr] = line.split('|').map((x) => (x || '').trim());
    const url = normalizeUrl('web', addr || label);
    if (!url) { err.textContent = 'Sprawdź własne linki — format: Nazwa | adres.'; err.hidden = false; return; }
    custom.push({ label: addr ? label : 'Link', url });
    if (custom.length >= 8) break;
  }
  try {
    await setDoc(doc(db, 'lumina_profiles', user.uid), {
      uid: user.uid,
      displayName: user.displayName || 'natanaEL',
      wizytowkaSlug: SLUG,
      wizytowkaLinks: links,
      wizytowkaCustom: custom,
      wizytowkaUpdatedAt: serverTimestamp(),
      ...(designatedOwner ? { isOfficial: true, ownerConfirmedBy: 'designated-email' } : {}),
    }, { merge: true });
    ok.hidden = false;
    const snap = await getDoc(doc(db, 'lumina_profiles', user.uid));
    myProfile = snap.exists() ? snap.data() : myProfile;
    if (designatedOwner || (myProfile && myProfile.isOfficial === true)) loadPublicLinks();
  } catch (e) {
    err.textContent = 'Nie udało się zapisać. Spróbuj ponownie za chwilę.';
    err.hidden = false;
  }
}

/* ---------- komiks z Dysku Google (Picker, drive.file) ---------- */
function loadGapi() {
  return new Promise((resolve, reject) => {
    if (window.gapi && window.google && window.google.picker) return resolve();
    const s = document.createElement('script');
    s.src = 'https://apis.google.com/js/api.js';
    s.onload = () => window.gapi.load('picker', resolve);
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

async function pickFromDrive() {
  const status = $('opComicStatus');
  const title = $('opComicTitle').value.trim();
  if (!title) { status.textContent = 'Najpierw wpisz tytuł komiksu.'; $('opComicTitle').focus(); return; }
  status.textContent = 'Otwieram Dysk Google…';
  try {
    const provider = new GoogleAuthProvider();
    provider.addScope('https://www.googleapis.com/auth/drive.file');
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const token = credential && credential.accessToken;
    if (!token) throw new Error('no-token');
    await loadGapi();
    const view = new google.picker.DocsView(google.picker.ViewId.DOCS)
      .setMimeTypes('application/pdf,image/png,image/jpeg,image/webp')
      .setIncludeFolders(false);
    const picker = new google.picker.PickerBuilder()
      .setAppId('413985877183')
      .setOAuthToken(token)
      .setDeveloperKey(CONFIG.apiKey)
      .addView(view)
      .setLocale('pl')
      .setCallback(async (data) => {
        if (data.action !== google.picker.Action.PICKED) { status.textContent = ''; return; }
        const file = data.docs[0];
        status.textContent = 'Wysyłam zgłoszenie do kolejki akceptacji…';
        try {
          await addDoc(collection(db, 'user_posts'), {
            authorUid: user.uid,
            authorName: user.displayName || 'natanaEL',
            kind: 'komiks_natanael',
            title,
            text: $('opComicDesc').value.trim() || title,
            driveFileId: file.id,
            driveFileName: file.name || '',
            driveMimeType: file.mimeType || '',
            status: 'pending',
            featured: false,
            isPatron: false,
            patronBadge: '',
            createdAt: serverTimestamp(),
          });
          status.textContent = 'Zgłoszenie wysłane. Komiks czeka na akceptację Czarka — status zobaczysz poniżej.';
          $('opComicTitle').value = ''; $('opComicDesc').value = '';
          loadMyComics();
        } catch (e) {
          status.textContent = 'Nie udało się wysłać zgłoszenia. Spróbuj ponownie.';
        }
      })
      .build();
    picker.setVisible(true);
  } catch (e) {
    status.textContent = 'Nie udało się otworzyć Dysku Google. Sprawdź, czy zezwoliłeś na dostęp do wskazanego pliku, i spróbuj ponownie.';
  }
}

const STATUS_PL = { pending: 'czeka na akceptację', published: 'opublikowany', rejected: 'odrzucony' };

async function loadMyComics() {
  const box = $('opMyComics');
  if (!box || !user) return;
  try {
    const q = query(collection(db, 'user_posts'),
      where('authorUid', '==', user.uid), where('kind', '==', 'komiks_natanael'));
    const snap = await getDocs(q);
    if (snap.empty) { box.innerHTML = ''; return; }
    box.innerHTML = '<h3>Twoje zgłoszone komiksy</h3><ul class="op-list">' +
      snap.docs.map((d) => {
        const c = d.data();
        return `<li><strong>${esc(c.title || 'Komiks')}</strong> — ${esc(STATUS_PL[c.status] || c.status || '')}${c.rejectReason ? ' (' + esc(c.rejectReason) + ')' : ''}</li>`;
      }).join('') + '</ul>';
  } catch { box.innerHTML = ''; }
}

/* ---------- panel akceptacji Czarka ---------- */
async function loadAdmin() {
  const box = $('opAdmin');
  if (!box) return;
  let html = '<hr><h3>Akceptacje (Czarek)</h3>';
  try {
    const claims = await getDocs(query(collection(db, 'lumina_profiles'), where('wizytowkaSlug', '==', SLUG)));
    html += '<p class="op-note">Zgłoszenia właściciela wizytówki:</p><ul class="op-list">' +
      (claims.empty ? '<li>Brak zgłoszeń.</li>' : claims.docs.map((d) => {
        const p = d.data();
        return `<li><strong>${esc(p.displayName || d.id)}</strong> — ${p.isOfficial === true ? 'potwierdzony właściciel' :
          `<button type="button" class="op-mini" data-approve-owner="${esc(d.id)}">Potwierdź właściciela</button>`}</li>`;
      }).join('')) + '</ul>';
    const pending = await getDocs(query(collection(db, 'user_posts'),
      where('kind', '==', 'komiks_natanael'), where('status', '==', 'pending')));
    html += '<p class="op-note">Komiksy do akceptacji:</p><ul class="op-list">' +
      (pending.empty ? '<li>Brak komiksów w kolejce.</li>' : pending.docs.map((d) => {
        const c = d.data();
        return `<li><strong>${esc(c.title || 'Komiks')}</strong> (${esc(c.driveFileName || '')})
          <button type="button" class="op-mini" data-approve-comic="${esc(d.id)}">Akceptuj</button>
          <button type="button" class="op-mini" data-reject-comic="${esc(d.id)}">Odrzuć</button></li>`;
      }).join('')) + '</ul>';
  } catch (e) { html += '<p class="op-note">Nie udało się wczytać kolejki.</p>'; }
  box.innerHTML = html;
  box.querySelectorAll('[data-approve-owner]').forEach((b) => b.addEventListener('click', async () => {
    await updateDoc(doc(db, 'lumina_profiles', b.getAttribute('data-approve-owner')), { isOfficial: true });
    loadAdmin(); loadPublicLinks();
  }));
  box.querySelectorAll('[data-approve-comic]').forEach((b) => b.addEventListener('click', async () => {
    await updateDoc(doc(db, 'user_posts', b.getAttribute('data-approve-comic')),
      { status: 'published', approvedAt: serverTimestamp() });
    loadAdmin(); loadMyComics();
  }));
  box.querySelectorAll('[data-reject-comic]').forEach((b) => b.addEventListener('click', async () => {
    await updateDoc(doc(db, 'user_posts', b.getAttribute('data-reject-comic')),
      { status: 'rejected', rejectReason: 'do poprawy — skontaktuj się z Czarkiem' });
    loadAdmin(); loadMyComics();
  }));
}

/* ---------- start ---------- */
const style = document.createElement('style');
style.textContent = `
#ownerPanel{max-width:720px;margin:18px auto;padding:20px;border:1px solid rgba(255,150,50,.45);border-radius:20px;background:rgba(20,14,8,.92);color:#fff;text-align:left}
#ownerPanel h2,#ownerPanel h3{margin:.2em 0 .5em}
#ownerPanel label{display:block;margin:10px 0;font-weight:700}
#ownerPanel input,#ownerPanel textarea{width:100%;box-sizing:border-box;margin-top:5px;padding:11px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.35);background:#fff;color:#111;font:inherit}
.op-note{opacity:.88;line-height:1.45}
.op-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
.op-save{background:#ff7a00;color:#111;border:0;border-radius:999px;padding:12px 20px;font-weight:850;cursor:pointer}
.op-ghost{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.5);border-radius:999px;padding:12px 20px;font-weight:750;cursor:pointer}
.op-mini{background:#ff7a00;color:#111;border:0;border-radius:999px;padding:6px 12px;font-weight:800;cursor:pointer;margin-left:6px}
.op-error{color:#ffb3a0;font-weight:750}.op-ok{color:#b7f0b7;font-weight:750}
.op-list{line-height:1.9;padding-left:20px}
#ownerPanel hr{border:0;border-top:1px solid rgba(255,150,50,.35);margin:20px 0}`;
document.head.appendChild(style);

const loginBtn = $('ownerLoginBtn');
if (loginBtn) {
  loginBtn.addEventListener('click', async () => {
    loginBtn.textContent = 'Logowanie…';
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (e) {
      loginBtn.textContent = 'Zaloguj się przez Google / Lumina';
    }
  });
}
// Stary formularz zapisywał tylko w karcie — ukrywamy go, panel zapisuje trwale.
const addBtn = $('addProfileBtn'); if (addBtn) addBtn.hidden = true;
const oldForm = $('profileForm'); if (oldForm) oldForm.hidden = true;
document.querySelectorAll('[data-add-platform]').forEach((b) => {
  b.addEventListener('click', () => {
    if (!user && loginBtn) { loginBtn.scrollIntoView({ behavior: 'smooth', block: 'center' }); loginBtn.focus(); }
    else { const p = $('ownerPanel'); if (p) p.scrollIntoView({ behavior: 'smooth' }); }
  }, true);
});

loadPublicLinks();
onAuthStateChanged(auth, (u) => { user = u; renderPanel(); });
