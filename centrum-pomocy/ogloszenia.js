/**
 * Ogłoszenia zbiórek — Chrześcijańskie Centrum Pomocy Christian Culture.
 * Zalogowany użytkownik (Google/Lumina, Firebase lumina-cc, Spark) wkleja
 * link do zbiórki z dowolnego portalu; ogłoszenie trafia do kolejki
 * akceptacji Czarka (user_posts, kind=ogloszenie_pomocy, status=pending)
 * i pokazuje się publicznie dopiero po akceptacji (status=published).
 * ZERO COST: ten sam darmowy projekt Firebase co wizytówki i Rodzina.
 */
import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, doc, updateDoc, addDoc, collection, query, where, getDocs, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const CONFIG = {
  apiKey: 'AIzaSyAkX7XDMWjeUPeaIk0WdvoY4d9VhIPyD7M',
  authDomain: 'lumina-cc.firebaseapp.com',
  projectId: 'lumina-cc',
  storageBucket: 'lumina-cc.firebasestorage.app',
  messagingSenderId: '413985877183',
  appId: '1:413985877183:web:b0c99a686a4fb1b875aa0a',
};
const ADMIN_EMAILS = ['nazirczarkes@gmail.com', 'radiochristianculture@gmail.com', 'czarekrogowski3@gmail.com', 'polskieradiocc@gmail.com', 'studiodees7@gmail.com'];
const KIND = 'ogloszenie_pomocy';
const MAX_PENDING = 3;

/* Najpopularniejsze portale zbiórek i wsparcia w Polsce (zweryfikowane
   2026-12-17: porównanie NGO.pl 2026, raport ZPF). Link z dowolnego innego
   portalu też jest przyjmowany — moderator sprawdza go przed publikacją. */
const PORTALS = [
  ['siepomaga.pl', 'Siepomaga.pl — leczenie i cele charytatywne'],
  ['zrzutka.pl', 'Zrzutka.pl — zbiórki na dowolny cel'],
  ['pomagam.pl', 'Pomagam.pl — leczenie, kryzysy, zwierzęta'],
  ['ratujemyzwierzaki.pl', 'RatujemyZwierzaki.pl — pomoc zwierzętom'],
  ['patronite.pl', 'Patronite — regularne wsparcie twórców i misji'],
  ['buycoffee.to', 'BuyCoffee.to — jednorazowe wsparcie'],
  ['4fund.com', '4Fund.com — zbiórki europejskie'],
  ['wspieram.to', 'Wspieram.to — projekty i twórcy'],
  ['polakpotrafi.pl', 'PolakPotrafi.pl — projekty z nagrodami'],
  ['zbieram.pl', 'Zbieram.pl — zbiórki i organizacje'],
  ['whydonate.com', 'WhyDonate — zbiórki europejskie'],
  ['gofundme.com', 'GoFundMe — zbiórki międzynarodowe'],
  ['facebook.com', 'Zbiórki na Facebooku / Meta'],
  ['zbiorki.gov.pl', 'Zbiórki publiczne — rejestr gov.pl'],
];
const portalName = (host) => {
  const hit = PORTALS.find(([d]) => host === d || host.endsWith('.' + d));
  return hit ? hit[1].split(' — ')[0] : host;
};

const app = getApps().length ? getApp() : initializeApp(CONFIG);
const auth = getAuth(app);
const db = getFirestore(app);
let user = null;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isAdmin = () => !!(user && ADMIN_EMAILS.includes((user.email || '').toLowerCase()));

/* ---------- publiczna tablica zatwierdzonych ogłoszeń ---------- */
async function loadPublic() {
  const box = $('cpPublic');
  if (!box) return;
  try {
    const snap = await getDocs(query(collection(db, 'user_posts'),
      where('kind', '==', KIND), where('status', '==', 'published')));
    if (snap.empty) {
      box.innerHTML = '<p class="note">Tablica ogłoszeń jest jeszcze pusta. Pierwsze zweryfikowane zbiórki pojawią się tutaj po akceptacji.</p>';
      return;
    }
    box.innerHTML = snap.docs.map((d) => {
      const a = d.data();
      return `<article class="card">
        <h3>${esc(a.title || 'Zbiórka')}</h3>
        <p>${esc(a.description || '')}</p>
        <p class="cp-meta">${esc(a.category || '')} · portal: <strong>${esc(a.portal || '')}</strong></p>
        <a class="more" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer nofollow">Zobacz zbiórkę i pomóż →</a>
      </article>`;
    }).join('');
  } catch {
    box.innerHTML = '<p class="note">Tablica ogłoszeń chwilowo niedostępna. Spróbuj odświeżyć stronę.</p>';
  }
}

/* ---------- moje zgłoszenia ---------- */
const STATUS_PL = { pending: 'czeka na akceptację', published: 'opublikowane', rejected: 'odrzucone' };
async function loadMine() {
  const box = $('cpMine');
  if (!box || !user) { if (box) box.innerHTML = ''; return; }
  try {
    const snap = await getDocs(query(collection(db, 'user_posts'),
      where('authorUid', '==', user.uid), where('kind', '==', KIND)));
    box.innerHTML = snap.empty ? '' : '<h3>Twoje zgłoszenia</h3><ul class="cp-list">' +
      snap.docs.map((d) => {
        const a = d.data();
        return `<li><strong>${esc(a.title || 'Zbiórka')}</strong> — ${esc(STATUS_PL[a.status] || a.status || '')}${a.rejectReason ? ' (' + esc(a.rejectReason) + ')' : ''}</li>`;
      }).join('') + '</ul>';
  } catch { box.innerHTML = ''; }
}

/* ---------- panel akceptacji Czarka ---------- */
async function loadAdmin() {
  const box = $('cpAdmin');
  if (!box || !isAdmin()) { if (box) box.innerHTML = ''; return; }
  let html = '<h3>Kolejka akceptacji (Czarek)</h3>';
  try {
    const snap = await getDocs(query(collection(db, 'user_posts'),
      where('kind', '==', KIND), where('status', '==', 'pending')));
    html += snap.empty ? '<p class="note">Brak ogłoszeń w kolejce.</p>' :
      '<ul class="cp-list">' + snap.docs.map((d) => {
        const a = d.data();
        return `<li><strong>${esc(a.title || '')}</strong> — ${esc(a.portal || '')} · ${esc(a.category || '')}<br>
          ${esc(a.description || '')}<br>
          <a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer nofollow">${esc(a.url)}</a><br>
          zgłosił: ${esc(a.authorName || '')} (${esc(a.authorEmail || '')})
          <button type="button" class="cp-mini" data-cp-approve="${esc(d.id)}">Akceptuj</button>
          <button type="button" class="cp-mini" data-cp-reject="${esc(d.id)}">Odrzuć</button></li>`;
      }).join('') + '</ul>';
  } catch { html += '<p class="note">Nie udało się wczytać kolejki.</p>'; }
  box.innerHTML = html;
  box.querySelectorAll('[data-cp-approve]').forEach((b) => b.addEventListener('click', async () => {
    await updateDoc(doc(db, 'user_posts', b.getAttribute('data-cp-approve')),
      { status: 'published', approvedAt: serverTimestamp() });
    loadAdmin(); loadPublic();
  }));
  box.querySelectorAll('[data-cp-reject]').forEach((b) => b.addEventListener('click', async () => {
    await updateDoc(doc(db, 'user_posts', b.getAttribute('data-cp-reject')),
      { status: 'rejected', rejectReason: 'nie przeszło weryfikacji — skontaktuj się z nami' });
    loadAdmin();
  }));
}

/* ---------- formularz dodawania ---------- */
function parseLink(raw) {
  const cand = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : 'https://' + raw;
  try {
    const u = new URL(cand);
    if (u.protocol !== 'https:' || !u.hostname.includes('.')) return null;
    u.hash = '';
    return u;
  } catch { return null; }
}

async function submitAd(ev) {
  ev.preventDefault();
  const status = $('cpStatus');
  const fail = (msg) => { status.textContent = msg; status.className = 'cp-error'; };
  if (!user) return fail('Najpierw zaloguj się przez Google / Lumina.');
  if ($('cpHoneypot').value) return; // pułapka na boty — cicha odmowa
  const title = $('cpTitle').value.trim();
  const description = $('cpDesc').value.trim();
  const category = $('cpCategory').value;
  const link = parseLink($('cpUrl').value.trim());
  if (!link) return fail('Wklej poprawny, bezpieczny link do zbiórki (zaczynający się od https://).');
  if (title.length < 8) return fail('Tytuł ogłoszenia jest za krótki — napisz, komu i na co zbierasz.');
  if (description.length < 30) return fail('Opis jest za krótki — dodaj kilka zdań o sytuacji i celu zbiórki.');
  if (!$('cpDeclare').checked) return fail('Zaznacz oświadczenie o prawdziwości zbiórki.');
  status.textContent = 'Wysyłanie…'; status.className = '';
  try {
    const mine = await getDocs(query(collection(db, 'user_posts'),
      where('authorUid', '==', user.uid), where('kind', '==', KIND)));
    const pending = mine.docs.filter((d) => d.data().status === 'pending').length;
    if (pending >= MAX_PENDING) return fail('Masz już ' + MAX_PENDING + ' ogłoszenia w kolejce. Poczekaj na ich akceptację.');
    if (mine.docs.some((d) => d.data().url === link.href && d.data().status !== 'rejected')) {
      return fail('Ta zbiórka jest już przez Ciebie zgłoszona.');
    }
    await addDoc(collection(db, 'user_posts'), {
      kind: KIND,
      status: 'pending',
      title, description, category,
      url: link.href,
      portal: portalName(link.hostname.toLowerCase()),
      authorUid: user.uid,
      authorName: user.displayName || '',
      authorEmail: user.email || '',
      createdAt: serverTimestamp(),
    });
    ev.target.reset();
    status.textContent = 'Dziękujemy! Ogłoszenie trafiło do kolejki akceptacji. Pokażemy je publicznie po weryfikacji zbiórki.';
    status.className = 'cp-ok';
    loadMine(); loadAdmin();
  } catch {
    fail('Nie udało się wysłać ogłoszenia. Spróbuj ponownie za chwilę.');
  }
}

/* ---------- start ---------- */
const style = document.createElement('style');
style.textContent = `
.cp-portals{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:18px auto 4px;max-width:860px}
.cp-chip{border:1px solid rgba(255,122,0,.5);border-radius:999px;padding:7px 14px;font-weight:750;font-size:.92rem;background:rgba(255,122,0,.07)}
.cp-form{max-width:720px;margin:22px auto 0;text-align:left;border:1px solid rgba(255,122,0,.45);border-radius:20px;padding:22px;background:rgba(20,14,8,.92)}
.cp-form label{display:block;margin:12px 0;font-weight:700}
.cp-form input[type=text],.cp-form input[type=url],.cp-form textarea,.cp-form select{width:100%;box-sizing:border-box;margin-top:5px;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.35);background:#fff;color:#111;font:inherit}
.cp-check{display:flex;gap:10px;align-items:flex-start;font-weight:600}
.cp-check input{width:22px;height:22px;flex:none;margin-top:2px}
.cp-meta{margin-top:10px;font-size:.92rem}
.cp-list{line-height:1.8;padding-left:20px;text-align:left}
.cp-mini{background:#ff7a00;color:#111;border:0;border-radius:999px;padding:7px 14px;font-weight:850;cursor:pointer;margin:6px 6px 0 0}
.cp-error{color:#ffb3a0;font-weight:750}.cp-ok{color:#b7f0b7;font-weight:750}
.cp-hp{position:absolute;left:-9999px;opacity:0;height:0;overflow:hidden}
#cpLoginBtn{white-space:normal;line-height:1.35;max-width:100%}`;
document.head.appendChild(style);

const chips = $('cpPortals');
if (chips) chips.innerHTML = PORTALS.map(([, label]) => `<span class="cp-chip">${esc(label)}</span>`).join('');

const loginBtn = $('cpLoginBtn');
if (loginBtn) loginBtn.addEventListener('click', async () => {
  if (user) { await signOut(auth); return; }
  loginBtn.textContent = 'Logowanie…';
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    await signInWithPopup(auth, provider);
  } catch { loginBtn.textContent = 'Zaloguj się przez Google / Lumina'; }
});

const form = $('cpForm');
if (form) form.addEventListener('submit', submitAd);

onAuthStateChanged(auth, (u) => {
  user = u;
  if (loginBtn) loginBtn.textContent = u
    ? 'Zalogowano: ' + (u.displayName || u.email || '') + ' — wyloguj'
    : 'Zaloguj się przez Google / Lumina';
  const gate = $('cpGate');
  if (gate) gate.hidden = !!u;
  if (form) form.hidden = !u;
  loadMine(); loadAdmin();
});

loadPublic();
