const catalog = document.querySelector('#resources');
const query = document.querySelector('#directory-query');
const category = document.querySelector('#directory-category');
const sort = document.querySelector('#directory-sort');
const locale = document.documentElement.lang;
const en = locale === 'en';
const normalize = value => value.toLocaleLowerCase(locale).replace(/ł/g, 'l').normalize('NFD').replace(/\p{M}/gu, '');

function track(action) {
  if (analyticsAllowed()) {
    window.ccTrack?.('whitenet_' + action, {
      ui_lang:locale, page_location:document.querySelector('link[rel=canonical]').href
    });
  }
}

function filter() {
  const tokens = normalize(query.value.trim()).split(/\s+/).filter(Boolean);
  const cards = [...catalog.children];
  cards.sort((a, b) => sort.value === 'name'
    ? a.dataset.name.localeCompare(b.dataset.name, locale)
    : Number(a.dataset.rank) - Number(b.dataset.rank));
  let count = 0;
  for (const card of cards) {
    card.hidden = Boolean(category.value && card.dataset.category !== category.value)
      || !tokens.every(token => normalize(card.textContent).includes(token));
    if (!card.hidden) count++;
    catalog.append(card);
  }
  document.querySelector('#result-count').textContent = en ? `Results: ${count}` : `Wyniki: ${count}`;
  document.querySelector('#empty-results').hidden = count !== 0;
}

const menu = document.querySelector('#whitenet-menu');
if (menu.dataset.edgeSrc && window.HTMLDialogElement?.prototype.showModal) {
  menu.hidden = false;
  menu.addEventListener('click', openMobileMenu);
}

async function openMobileMenu() {
  if (menu.getAttribute('aria-busy') === 'true') return;
  menu.setAttribute('aria-busy', 'true');
  const styles = document.createElement('link');
  styles.rel = 'stylesheet';
  styles.href = menu.dataset.edgeCss;
  const script = document.createElement('script');
  script.dataset.ccEdgeProfile = 'whitenet';
  script.src = menu.dataset.edgeSrc;
  const load = element => new Promise((resolve, reject) => {
    element.onload = resolve;
    element.onerror = reject;
    document.head.append(element);
  });
  try {
    await Promise.all([load(styles), load(script)]);
    const edge = window.CCMobileEdge?.mount({ legacy:menu, trigger:menu, hideLegacy:false, profile:'ecosystem' });
    if (!edge) throw new Error('Navigation initialization failed');
    menu.removeEventListener('click', openMobileMenu);
    // The header control is separate from the shared floating launcher.
    delete menu.dataset.edgeKey;
    menu.click();
  } catch {
    styles.remove();
    script.remove();
  } finally {
    menu.removeAttribute('aria-busy');
  }
}

query.addEventListener('input', filter);
query.addEventListener('change', () => { if (query.value.trim()) track('search'); });
category.addEventListener('change', () => { filter(); track('category_open'); });
sort.addEventListener('change', filter);
const siteSearch = document.querySelector('#site-search');
const searchStatus = document.querySelector('#site-search-status');
siteSearch.hidden = false;
let searchLoad;

function loadEcosystemSearch() {
  if (window.CCOmniSearch) return Promise.resolve();
  searchLoad ||= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = siteSearch.dataset.searchSrc;
    script.onload = () => window.CCOmniSearch ? resolve() : reject(new Error('Search initialization failed'));
    script.onerror = () => reject(new Error('Search load failed'));
    document.head.append(script);
  }).catch(error => {
    searchLoad = undefined;
    throw error;
  });
  return searchLoad;
}

async function openEcosystemSearch() {
  if (siteSearch.getAttribute('aria-busy') === 'true') return;
  siteSearch.setAttribute('aria-busy', 'true');
  searchStatus.hidden = true;
  try {
    await loadEcosystemSearch();
    window.CCOmniSearch.open();
  } catch {
    searchStatus.textContent = en ? 'Search could not load. Try again.' : 'Nie udało się uruchomić wyszukiwarki. Spróbuj ponownie.';
    searchStatus.hidden = false;
  } finally {
    siteSearch.removeAttribute('aria-busy');
  }
}

siteSearch.addEventListener('click', openEcosystemSearch);
document.addEventListener('keydown', event => {
  if (window.CCOmniSearch || event.defaultPrevented || event.repeat) return;
  const shortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k';
  const slash = event.key === '/' && !event.target.closest?.('input, textarea, select, [contenteditable]');
  if (!shortcut && !slash) return;
  event.preventDefault();
  void openEcosystemSearch();
});
document.querySelector('.filters').hidden = false;
filter();
for (const shortcut of document.querySelectorAll('[data-category-link]')) {
  shortcut.addEventListener('click', () => {
    category.value = shortcut.dataset.categoryLink;
    filter();
    track('category_open');
  });
}
for (const link of document.querySelectorAll('[data-track]')) {
  link.addEventListener('click', () => track(link.dataset.track));
}

const form = document.querySelector('#submission');
const status = document.querySelector('#submission-status');
const button = form.querySelector('button');
form.hidden = false;
const kind = form.elements.namedItem('kind');
const formCategory = form.elements.namedItem('category');
const name = form.elements.namedItem('name');
function setKind() {
  const report = kind.value === 'report';
  formCategory.closest('label').hidden = report;
  formCategory.required = !report;
  name.closest('label').hidden = report;
  name.required = !report;
}
kind.addEventListener('change', setKind);
setKind();
form.addEventListener('focusin', () => track('submit_start'), { once:true });
for (const link of document.querySelectorAll('[data-report-url]')) {
  link.addEventListener('click', () => {
    kind.value = 'report';
    form.elements.namedItem('url').value = link.dataset.reportUrl;
    setKind();
  });
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  button.disabled = true;
  status.textContent = en ? 'Sending…' : 'Wysyłanie…';
  const fields = Object.fromEntries(new FormData(form));
  fields.agreement = fields.agreement === 'on';
  if (fields.kind === 'report') {
    delete fields.name;
    delete fields.category;
  }
  try {
    const response = await fetch('/api/whitenet/submissions', {
      method:'POST',
      headers:{ 'Content-Type':'application/json' },
      body:JSON.stringify(fields)
    });
    if (response.status !== 202) {
      status.textContent = response.status === 429
        ? (en ? 'Submission limit reached. Try again later.' : 'Limit zgłoszeń został osiągnięty. Spróbuj później.')
        : (en ? 'Submission failed. Check the fields and try again later.' : 'Nie udało się wysłać zgłoszenia. Sprawdź pola i spróbuj później.');
      return;
    }
    track(fields.kind === 'report' ? 'report' : 'submit_success');
    status.textContent = en ? 'Received for editorial review.' : 'Zgłoszenie trafiło do weryfikacji redakcyjnej.';
    form.reset();
    setKind();
  } catch {
    status.textContent = en ? 'Connection failed. Try again later.' : 'Błąd połączenia. Spróbuj później.';
  } finally {
    button.disabled = false;
  }
});
const share = document.querySelector('#share');
const shareStatus = document.querySelector('#share-status');
share.hidden = !navigator.clipboard;
share.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(document.querySelector('link[rel=canonical]').href);
    shareStatus.textContent = en ? 'Link copied.' : 'Link skopiowany.';
    track('share');
  } catch {
    shareStatus.textContent = en ? 'Could not copy the link.' : 'Nie udało się skopiować linku.';
  }
});
const analytics = document.querySelector('#analytics-choice');
const analyticsId = 'G-Y4EFTVBPE3';
const disableAnalytics = 'ga-disable-' + analyticsId;
const consentKey = 'whitenet_analytics_consent';

function analyticsAllowed() {
  try {
    return localStorage.getItem(consentKey) === 'granted'
      && window.CCAnalyticsMC?.getConsentState() !== 'denied';
  } catch { return false; }
}

function startAnalytics() {
  if (typeof window.gtag === 'function') return;
  window.dataLayer ||= [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('consent', 'default', {
    analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'
  });
  const pageLocation = document.querySelector('link[rel=canonical]').href;
  window.gtag('config', analyticsId, { send_page_view:false, page_location:pageLocation });
  const loader = document.createElement('script');
  loader.async = true;
  loader.src = 'https://www.googletagmanager.com/gtag/js?id=' + analyticsId;
  document.head.append(loader);
}

function syncAnalytics() {
  const granted = analyticsAllowed();
  analytics.setAttribute('aria-pressed', String(granted));
  if (granted) {
    startAnalytics();
    window.gtag('consent', 'update', { analytics_storage:'granted' });
    track('view');
  } else {
    window.gtag?.('consent', 'update', { analytics_storage:'denied' });
  }
}

if (window.CCAnalyticsMC) {
  analytics.hidden = false;
  analytics.addEventListener('click', () => {
    const allow = analytics.getAttribute('aria-pressed') !== 'true';
    try {
      localStorage.setItem(consentKey, allow ? 'granted' : 'denied');
    } catch { return; }
    window[disableAnalytics] = !allow;
    syncAnalytics();
  });
  syncAnalytics();
}

const revealTargets = [...document.querySelectorAll('.reveal')];
if (revealTargets.length) {
  const showAll = () => revealTargets.forEach(el => el.classList.add('is-ready'));
  if ('IntersectionObserver' in window && !location.hash) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-ready');
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.04, rootMargin: '0px 0px 80px 0px' });
    revealTargets.forEach(el => observer.observe(el));
    setTimeout(showAll, 800);
  } else {
    showAll();
  }
}
