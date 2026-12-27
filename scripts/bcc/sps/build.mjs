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
  { file: 'tla/laska-pasterska.jpg', title: 'Laska pasterska', note: 'Prowadzenie i opieka', alt: 'Drewniana laska pasterska, złożona torba i bukłak przy kamiennej ścianie.' }
];
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const root = path.resolve(import.meta.dirname,'../../..');
const read = f => JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));

export function loadStudies(chapters, preview) {
  return entries.filter(e => e.status === 'published' || (preview && e.status === 'draft')).map(e => {
    const [book,c,v] = e.verseId.split('.');
    const chapter = chapters.find(ch => ch.bookId === book && ch.chapter === Number(c));
    const verse = chapter?.verses.find(x => x.id === e.verseId);
    const original = chapter?.originalLayer.find(x => x.verseId === e.verseId || x.verseNumber === Number(v));
    const phrase = e.tokens.map(t => t[0]).join(' ');
    if (!verse || chapter.sourceEditionId !== e.source ||
        !(original?.greekFocus || original?.text || '').normalize().includes(phrase.normalize()) ||
        !e.tokens.some(t=>t[0]===e.form)) throw Error('Sprawdź źródło ' + e.verseId);
    return {...e, quote:verse.text, ref:e.book+' '+c+','+v, shortRef:e.short+' '+c+','+v,
      url:base+e.slug+'/', back:'/biblia-christian-culture/'+chapter.slug+'/'+c+'/#w'+v};
  });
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

function cover(e, heading) {
  return `<img src="${base+e.image}" width="1600" height="900" alt="${e.alt}">
<strong>${e.ref}</strong><${heading}>${e.title}</${heading}>
<span><bdi lang="${e.language}">${e.form}</bdi> <i>(${e.transliteration})</i> · ${e.meaning}</span>`;
}

function catalog(list) {
  const options = key => [...new Set(list.map(e=>e[key]))].map(v=>`<option value="${v}">${languages[v] || v}</option>`).join('');
  const slides = gallery.map((item, idx) => `<figure class="sps-slide${idx===0?' is-active':''}" data-slide="${idx}" aria-hidden="${idx===0?'false':'true'}">
    <img src="${base+item.file}" width="1600" height="900" alt="${escape(item.alt)}" loading="${idx===0?'eager':'lazy'}" decoding="async">
    <figcaption><strong>${escape(item.note)}</strong><span>${escape(item.title)}</span></figcaption>
  </figure>`).join('\n  ');
  return `<h1>Słowo po Słowie</h1><p class="intro">${intro}</p>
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
<input id="query" type="search" aria-label="Szukaj słowa lub wersetu" placeholder="Szukaj słowa lub wersetu, np. J 8,12">
<select id="book" aria-label="Księga"><option value="">Wszystkie księgi</option>${options('book')}</select>
<select id="language" aria-label="Język"><option value="">Wszystkie języki</option>${options('language')}</select>
<div id="empty" role="status" hidden>Brak wyników. <button type="reset">Wyczyść filtry</button></div></form>
${list.map(e=>`<a class="cover" href="${e.url}" data-book="${e.book}" data-language="${e.language}"
data-terms="${escape(keywords(e).join(' '))}">${cover(e,'h2')}<b>Poznaj słowo →</b></a>`).join('\n')}`;
}
const keywords = e => [e.title,e.form,e.lemma,e.transliteration,e.meaning,e.ref,e.shortRef,e.verseId,e.quote,...e.tokens.flat()];

function study(e) {
  return `<div class="cover">${cover(e,'h1')}</div>
<article><blockquote>${escape(e.quote)}</blockquote><cite>${e.ref} · Biblia Christian Culture</cite>
<h2>Fragment w oryginale</h2>
<div class="interlinear" dir="${['he','arc'].includes(e.language)?'rtl':'ltr'}">
${e.tokens.map(([word,latin,pl])=>`<span class="${word===e.form?'focus':''}"><b lang="${e.language}">${word}</b><i dir="ltr">${latin}</i><span dir="ltr" style="display:inline;padding:0;background:inherit">${pl}</span></span>`).join('')}
</div><h2>Znaczenie słowa</h2>
<p>Forma w wersecie <b lang="${e.language}">${e.form}</b> · Hasło słownikowe <b lang="${e.language}">${e.lemma}</b></p>
<p>${e.definition}</p><h2>W kontekście</h2><p>${e.context}</p>
<h2>Do refleksji</h2><p>${e.reflection}</p><p class="question">${e.question}</p>
<div class="actions"><a id="back" href="${e.back}">Czytaj w Biblii</a>
<button id="share">Udostępnij</button><a download href="${base+e.download}">Pobierz grafikę</a></div>
<p id="message" role="status"></p><input hidden readonly id="copy" aria-label="Link do opracowania">
<footer>Tekst grecki według <a href="https://sblgnt.com/">The Greek New Testament: SBL Edition</a>, red. Michael W. Holmes, © 2010 Society of Biblical Literature i Logos Bible Software. Transliteracja i objaśnienia własne. Słownik <a href="https://biblehub.com/greek/${e.strong}.htm">Strong G${e.strong} · ${e.lemma}</a>.</footer>
<a href="${base}">← Wszystkie słowa</a></article>`;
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
