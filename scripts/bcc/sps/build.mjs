import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import entries from './entries.mjs';

const assetVer = file => crypto.createHash('sha256').update(fs.readFileSync(path.join(import.meta.dirname, file))).digest('hex').slice(0, 8);

const base = '/SłowopoSłowie/';
const site = 'https://polskieradio.cc';
const languages = {grc:'Greka', he:'Hebrajski', arc:'Aramejski'};
const intro = 'Poznaj słowa Biblii w językach, w których ją spisano. Zobacz, jak ich znaczenie pomaga zrozumieć cały werset.';
const gallery = [
  { file: 'lampa.webp', title: 'Lampa olejna', note: 'Światło na drodze', alt: 'Płomień glinianej lampy oświetla kamienną płytę.' },
  { file: 'piasek.webp', title: 'Dłoń i piasek', note: 'Uwolnienie z długu', alt: 'Z otwartej dłoni wysypuje się złoty piasek.' },
  { file: 'tla/korona-cierniowa.jpg', title: 'Korona cierniowa', note: 'Cena odkupienia', alt: 'Korona cierniowa oświetlona ciepłym światłem na ciemnym kamieniu.' },
  { file: 'tla/winogrono-kielich.jpg', title: 'Winorośl i kielich', note: 'Nowe przymierze', alt: 'Kiść ciemnych winogron i gliniany kielich na kamieniu.' },
  { file: 'tla/plotno-lniane.jpg', title: 'Lniane płótno', note: 'Pusty grób i nadzieja', alt: 'Złożone jasne płótno lniane w promieniu światła.' },
  { file: 'tla/oliwa-dzban.jpg', title: 'Oliwa', note: 'Namaszczenie i pokój', alt: 'Oliwa wylewana z glinianego dzbana obok gałązki oliwnej.' },
  { file: 'tla/woda-dzban.jpg', title: 'Woda żywa', note: 'Ukojenie pragnienia', alt: 'Strumień czystej wody wlewany z glinianego dzbana do misy.' },
  { file: 'tla/sol-ziemi.jpg', title: 'Sól ziemi', note: 'Smak i trwałość przymierza', alt: 'Gliniana miseczka wypełniona kryształkami soli.' },
  { file: 'tla/ziarno-pszenicy.jpg', title: 'Ziarno i kiełek', note: 'Życie, które wzrasta', alt: 'Ziarna pszenicy w glinianym naczyniu i zielony kiełek.' },
  { file: 'tla/chleb-klosy.jpg', title: 'Chleb i kłosy', note: 'Pokarm powszedni', alt: 'Przełamany bochen chleba i kłosy zboża na kamieniu.' },
  { file: 'tla/kamien-wegielny.jpg', title: 'Kamień węgielny', note: 'Pełnia miary i fundament', alt: 'Ciosany kamień z pionem murarskim i gałązką oliwną.' },
  { file: 'tla/zwoj-pisma.jpg', title: 'Zwój Pisma', note: 'Słowo spisane', alt: 'Otwarty zwój z hebrajskim tekstem i gliniany kałamarz z trzciną.' },
  { file: 'tla/siec-rybacka.jpg', title: 'Sieć rybacka', note: 'Powołanie uczniów', alt: 'Zwinięta sieć rybacka z glinianymi obciążnikami i drewnianą iglicą.' },
  { file: 'tla/otwarte-drzwi.jpg', title: 'Otwarte drzwi', note: 'Zaproszenie do światła', alt: 'Uchylone drewniane drzwi w kamiennym łuku z promieniem światła.' },
  { file: 'tla/laska-pasterska.jpg', title: 'Laska pasterska', note: 'Prowadzenie i opieka', alt: 'Drewniana laska pasterska, złożona torba i bukłak przy kamiennej ścianie.' },
  { file: 'tla/waga-sprawiedliwosci.jpg', title: 'Waga sprawiedliwości', note: 'Miara i sprawiedliwość', alt: 'Mosiężna waga szalkowa i dwa odważniki na ciemnym kamieniu.' },
  { file: 'tla/tarcza-wiary.jpg', title: 'Tarcza wiary', note: 'Ochrona i wytrwałość', alt: 'Starożytna okrągła tarcza z brązu i drewna oparta o kamień.' },
  { file: 'tla/kotwica-nadziei.jpg', title: 'Kotwica nadziei', note: 'Pewność i stałość', alt: 'Żelazna kotwica z liną leżąca na ciemnym kamieniu.' },
  { file: 'tla/snop-i-sierp.jpg', title: 'Snop i sierp', note: 'Żniwo i wierność', alt: 'Związany snop dojrzałych kłosów pszenicy i sierp na kamieniu.' },
  { file: 'tla/gliniane-naczynie-monety.jpg', title: 'Skarb w naczyniu', note: 'Talent i wierność', alt: 'Pęknięte gliniane naczynie z rozsypanymi monetami na kamieniu.' },
  { file: 'tla/kadzielnica.jpg', title: 'Kadzielnica', note: 'Modlitwa wznosząca się wzwyż', alt: 'Mosiężna kadzielnica z unoszącą się smugą dymu i grudkami żywicy.' },
  { file: 'tla/rog-szofar.jpg', title: 'Róg szofar', note: 'Głos wezwania i święta', alt: 'Tradycyjny róg szofar oświetlony ciepłym światłem na kamieniu.' },
  { file: 'tla/klucze.jpg', title: 'Pęk kluczy', note: 'Zrozumienie i odpowiedzialność', alt: 'Cztery stare metalowe klucze na obręczy ze sznurkiem na kamieniu.' },
  { file: 'tla/tablice-przymierza.jpg', title: 'Tablice Przymierza', note: 'Prawo i przymierze', alt: 'Dwie ciosane kamienne tablice bez napisów oświetlone ciepłym światłem.' },
  { file: 'tla/alabastrowy-flakonik.jpg', title: 'Alabastrowy flakonik', note: 'Cenna ofiara i wdzięczność', alt: 'Półprzezroczysty alabastrowy flakonik z korkiem i kroplą olejku na kamieniu.' },
  { file: 'tla/galazka-migdalowca.jpg', title: 'Gałązka migdałowca', note: 'Nowe życie i obietnica', alt: 'Kwitnąca gałązka migdałowca z białymi płatkami na ciemnym kamieniu.' },
  { file: 'tla/pioro-golebicy.jpg', title: 'Pióro gołębicy', note: 'Pokój i obecność Ducha', alt: 'Białe pióro gołębicy i mały liść oliwny na ciemnym kamieniu.' },
  { file: 'tla/misa-garncarza.jpg', title: 'Naczynie garncarza', note: 'Kształtowanie i zaufanie', alt: 'Surowa gliniana misa i kawałek wilgotnej gliny na ciemnym kamieniu.' },
  { file: 'tla/kielnia-i-kamien.jpg', title: 'Kielnia i kamień', note: 'Odbudowa i wytrwałość', alt: 'Żelazna kielnia murarska i ociosany blok wapienia na ciemnym kamieniu.' }
];
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const root = path.resolve(import.meta.dirname,'../../..');
const read = f => JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));

const generated = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'all-books-generated.json'), 'utf8'));

export function loadStudies(chapters, preview) {
  const handcrafted = entries.filter(e => e.status === 'published' || (preview && e.status === 'draft')).map(e => {
    const [book,c,v] = e.verseId.split('.');
    const chapter = chapters.find(ch => ch.bookId === book && ch.chapter === Number(c));
    const verse = chapter?.verses.find(x => x.id === e.verseId);
    const original = chapter?.originalLayer.find(x => x.verseId === e.verseId || x.verseNumber === Number(v));
    const phrase = e.tokens.map(t => t[0]).join(' ');
    if (!verse || chapter.sourceEditionId !== e.source ||
        !(original?.greekFocus || original?.text || '').normalize().includes(phrase.normalize()) ||
        !e.tokens.some(t=>t[0]===e.form)) throw Error('Sprawdź źródło ' + e.verseId);
    return {...e, featured: true, quote:verse.text, ref:e.book+' '+c+','+v, shortRef:e.short+' '+c+','+v,
      url:base+e.slug+'/', back:'/biblia-christian-culture/'+chapter.slug+'/'+c+'/#w'+v};
  });
  const bookStudies = generated.filter(e => e.status === 'published' || (preview && e.status === 'draft')).map(e => ({
    ...e,
    featured: false,
    form: e.word,
    lemma: e.word,
    meaning: e.strongLabel ? `Strong ${e.strongLabel}` : e.langLabel,
    download: e.image
  }));
  return [...handcrafted, ...bookStudies];
}

function page(e, content, preview) {
  const title = e ? e.title+' · '+e.shortRef+' | Słowo po Słowie' : 'Słowo po Słowie | Biblia Christian Culture';
  const url = site+(e?.url || base);
  const description = escape(e ? e.form+' ('+e.transliteration+') — '+e.meaning+'. '+e.quote : intro);
  return `<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><link rel="canonical" href="${url}"><meta name="description" content="${description}">
<meta property="og:url" content="${url}"><meta property="og:title" content="${title}">
<meta property="og:description" content="${description}"><meta property="og:type" content="${e?'article':'website'}">
<meta property="og:image" content="${site+base+(e?.download || 'cover.webp')}">
<link rel="stylesheet" href="/biblia-christian-culture/css/bcc.css?v=20261227_sps"><link rel="stylesheet" href="${base}series.css?v=${assetVer('series.css')}">
${preview ? '<meta name="robots" content="noindex,nofollow">' : '<script defer src="/js/cc-analytics.js"></script>'}
<script defer src="${base}series.js?v=${assetVer('series.js')}"></script></head><body data-slug="${e?.slug || ''}">
<header><nav aria-label="Ścieżka"><a href="/biblia-christian-culture/">Biblia Christian Culture</a>
<span aria-hidden="true">›</span><a href="${base}" aria-current="${e?'location':'page'}">Słowo po Słowie</a></nav>
<select id="theme" aria-label="Motyw"><option value="paper">Jasny</option><option value="sepia">Sepia</option><option value="night">Ciemny</option></select></header>
<main>${content}<footer>Christian Culture • Słowo po Słowie</footer></main></body></html>`;
}

function cover(e, heading, lazy = false) {
  const metaLine = e.featured
    ? `<bdi lang="${e.language}">${e.form}</bdi> <i>(${e.transliteration})</i> · ${e.meaning}`
    : `<bdi lang="${e.language}">${e.form}</bdi> · ${languages[e.language] || e.language}${e.strongLabel ? ' · ' + e.strongLabel : ''}`;
  return `<img src="${base+e.image}" width="1600" height="900" alt="${escape(e.alt)}" loading="${lazy ? 'lazy' : 'eager'}" decoding="async">
<strong>${escape(e.ref)}</strong><${heading}>${escape(e.featured ? e.title : e.form)}</${heading}>
<span>${metaLine}</span>`;
}

function catalog(list) {
  const options = key => [...new Set(list.map(e=>e[key]))].map(v=>`<option value="${escape(v)}">${escape(languages[v] || v)}</option>`).join('');
  const uniqueBooks = new Set(list.map(e => e.book)).size;
  const uniqueLangs = [...new Set(list.map(e => languages[e.language] || e.language))];
  const featured = list.filter(e => e.featured);
  const rest = list.filter(e => !e.featured);
  const slides = gallery.map((item, idx) => `<figure class="sps-slide${idx===0?' is-active':''}" data-slide="${idx}" aria-hidden="${idx===0?'false':'true'}">
    <img src="${base+item.file}" width="1600" height="900" alt="${escape(item.alt)}" loading="eager" decoding="async">
    <figcaption><strong>${escape(item.note)}</strong><span>${escape(item.title)}</span></figcaption>
  </figure>`).join('\n  ');
  const cardHtml = (e, compact) => `<a class="cover${compact ? ' cover-compact' : ''}" href="${e.url}" data-book="${escape(e.book)}" data-language="${e.language}"
data-terms="${escape(keywords(e).join(' '))}">${cover(e, compact ? 'h3' : 'h2', compact)}<b>Poznaj słowo →</b></a>`;
  return `<h1>Słowo po Słowie</h1><p class="intro">${intro}</p>
<div class="sps-stats" aria-label="Zakres opracowań">
  <span><strong>${uniqueBooks}</strong> ksiąg Biblii</span>
  <span><strong>${uniqueLangs.length}</strong> języki: ${escape(uniqueLangs.join(' · ').toLowerCase())}</span>
  <span><strong>${list.length}</strong> opracowań</span>
</div>
<section class="sps-carousel" id="spsCarousel" aria-roledescription="carousel" aria-label="Biblijne obrazy serii Słowo po Słowie">
  <div class="sps-track">
  ${slides}
  </div>
  <div class="sps-controls">
    <button type="button" id="spsPrev" aria-label="Poprzedni obraz">←</button>
    <button type="button" id="spsToggle" aria-label="Wstrzymaj przewijanie" aria-pressed="false">❚❚</button>
    <button type="button" id="spsNext" aria-label="Następny obraz">→</button>
    <span class="sps-counter" id="spsCounter" aria-live="polite">1 / ${gallery.length}</span>
  </div>
</section>
<form id="filters" role="search">
<input id="query" type="search" aria-label="Szukaj słowa, księgi lub wersetu" placeholder="Szukaj słowa, księgi lub wersetu, np. Rdz 1,1 lub J 8,12">
<select id="book" aria-label="Księga"><option value="">Wszystkie księgi (${uniqueBooks})</option>${options('book')}</select>
<select id="language" aria-label="Język"><option value="">Wszystkie języki</option>${options('language')}</select>
<div id="empty" role="status" hidden>Brak wyników. <button type="reset">Wyczyść filtry</button></div></form>
${featured.map(e => cardHtml(e, false)).join('\n')}
<h2 class="sps-section-title">Wszystkie księgi Biblii</h2>
<div class="sps-grid">
${rest.map(e => cardHtml(e, true)).join('\n')}
</div>`;
}
const keywords = e => [
  e.title, e.book, e.form, e.lemma, e.transliteration || '', e.meaning,
  e.ref, e.shortRef, e.verseId, e.quote, e.strongLabel || '', languages[e.language] || '',
  ...(e.tokens ? e.tokens.flat() : (e.lemmas || []))
];

function study(e) {
  const isRtl = ['he','arc'].includes(e.language);
  const strongUrl = e.strong
    ? (e.language === 'grc'
      ? `https://biblehub.com/greek/${e.strong}.htm`
      : `https://biblehub.com/hebrew/${e.strong}.htm`)
    : null;
  const sourceFooter = e.language === 'grc'
    ? `Tekst grecki według <a href="https://sblgnt.com/">The Greek New Testament: SBL Edition</a>, red. Michael W. Holmes, © 2010 Society of Biblical Literature i Logos Bible Software.${strongUrl ? ` Słownik <a href="${strongUrl}">Strong G${e.strong} · ${escape(e.lemma)}</a>.` : ''}`
    : `Tekst ${e.language === 'arc' ? 'aramejski' : 'hebrajski'} według <a href="https://hb.openscriptures.org/">Westminster Leningrad Codex (OSHB)</a>.${strongUrl ? ` Słownik <a href="${strongUrl}">Strong H${e.strong} · ${escape(e.form)}</a>.` : ''}`;
  if (e.featured) {
    return `<div class="cover">${cover(e,'h1')}</div>
<article><blockquote>${escape(e.quote)}</blockquote><cite>${escape(e.ref)} · Biblia Christian Culture</cite>
<h2>Fragment w oryginale</h2>
<div class="interlinear" dir="${isRtl?'rtl':'ltr'}">
${e.tokens.map(([word,latin,pl])=>`<span class="${word===e.form?'focus':''}"><b lang="${e.language}">${word}</b><i dir="ltr">${latin}</i><span dir="ltr" style="display:inline;padding:0;background:inherit">${pl}</span></span>`).join('')}
</div><h2>Znaczenie słowa</h2>
<p>Forma w wersecie <b lang="${e.language}">${e.form}</b> · Hasło słownikowe <b lang="${e.language}">${e.lemma}</b></p>
<p>${e.definition}</p><h2>W kontekście</h2><p>${e.context}</p>
<h2>Do refleksji</h2><p>${e.reflection}</p><p class="question">${e.question}</p>
<div class="actions"><a id="back" href="${e.back}">Czytaj w Biblii</a>
<button id="share">Udostępnij</button><a download href="${base+e.download}">Pobierz grafikę</a></div>
<p id="message" role="status"></p><input hidden readonly id="copy" aria-label="Link do opracowania">
<footer>${sourceFooter}</footer>
<a href="${base}">← Wszystkie słowa</a></article>`;
  }
  const lemmaChips = (e.lemmas || []).map(l => `<span class="sps-chip${l===e.form?' is-focus':''}" lang="${e.language}">${escape(l)}</span>`).join('');
  return `<div class="cover">${cover(e,'h1')}</div>
<article><blockquote>${escape(e.quote)}</blockquote><cite>${escape(e.ref)} · Biblia Christian Culture · ${languages[e.language] || e.language}</cite>
<h2>Fragment w oryginale</h2>
<p class="sps-original-line" dir="${isRtl?'rtl':'ltr'}" lang="${e.language}">${escape(e.originalText)}</p>
${e.transliteration ? `<p class="sps-translit" dir="ltr"><i>${escape(e.transliteration)}</i></p>` : ''}
${lemmaChips ? `<h2>Słowa i formy podstawowe</h2><div class="sps-chips" dir="${isRtl?'rtl':'ltr'}">${lemmaChips}</div>` : ''}
<h2>Do refleksji</h2>
<p>Przeczytaj ten werset w pełnym rozdziale Biblii Christian Culture i zwróć uwagę, jak wybrane słowo <b lang="${e.language}">${escape(e.form)}</b> porządkuje sens całego zdania.</p>
<div class="actions"><a id="back" href="${e.back}">Czytaj w Biblii</a>
<button id="share">Udostępnij</button><a download href="${base+e.image}">Pobierz grafikę</a></div>
<p id="message" role="status"></p><input hidden readonly id="copy" aria-label="Link do opracowania">
<footer>${sourceFooter}</footer>
<a href="${base}">← Wszystkie księgi i słowa</a></article>`;
}

export function buildSeries(out, list, preview) {
  const write = (file, content) => {
    const dest = path.join(out,file);
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.writeFileSync(dest,content);
  };
  if (!list.length) return;
  const asset = (file,name=file) => write(base+name,fs.readFileSync(path.join(import.meta.dirname,file)));
  asset('series.css'); asset('series.js'); asset(list[0].image,'cover.webp');
  for (const item of gallery) {
    if (item.file.startsWith('tla/')) asset(item.file);
  }
  const links = {};
  for (const e of list) {
    asset(e.image); asset(e.download);
    write(e.url+'index.html',page(e,study(e),preview));
    (links[e.verseId] ??= []).push({title:e.title,url:e.url});
  }
  write(base+'index.html',page(null,catalog(list),preview));
  write(base+'verses.json',JSON.stringify(links,null,2));
  for (const file of ['data/cc-search-index.json','szukaj/catalog.json']) {
    const data = read(file);
    data.items = data.items.filter(i=>!String(i.id).startsWith('bcc-sps-'));
    for (const e of [{slug:'index',title:'Słowo po Słowie',url:base},...list]) {
      data.items.push({id:'bcc-sps-'+e.slug,title:e.title,url:encodeURI(e.url),category:'Słowo Boże & Rozważania',
        type:'seria',description:e.ref || intro,keywords:e.ref ? keywords(e) : ['słownik biblijny','BCC']});
    }
    data.totalItems = data.items.length;
    write(file,JSON.stringify(data,null,2)+'\n');
  }
  const map = read('data/ecosystem-map.json');
  const topic = 'Biblia Christian Culture — Słowo po Słowie';
  if (!map.updatesLog.some(i=>i.topic===topic)) map.updatesLog.unshift({topic,date:list[0].date,agent:'G'});
  write('data/ecosystem-map.json',JSON.stringify(map,null,2)+'\n');
}
