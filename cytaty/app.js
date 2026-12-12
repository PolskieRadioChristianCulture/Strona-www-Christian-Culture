
const data=[
['white','Ellen G. White','Modlitwa','Prayer','Modlitwa jest otwarciem serca przed Bogiem jak przed przyjacielem.','Prayer is the opening of the heart to God as to a friend.','Steps to Christ, 93','https://whiteestate.org/devotional/wgd24/07_05/','Psalm 62','Psalm 62','Co chcesz dziś powiedzieć Bogu własnymi słowami?','What would you like to tell God in your own words today?','Autorka książki o drodze do Chrystusa. W tym fragmencie opisuje modlitwę jako osobistą rozmowę.','In Steps to Christ, White describes prayer as a personal conversation.'],
['spurgeon','Charles H. Spurgeon','Wiara','Faith','Poznaj Boga, poznaj Jego Ewangelię, a przede wszystkim poznaj Chrystusa Jezusa, Syna Bożego, Zbawiciela ludzi […]','Know God, know his gospel, and know especially Christ Jesus the Son of God, the Saviour of men […]','Faith: What is it? How Can It Be Obtained?','https://www.spurgeon.org/sermons/faith-what-is-it-how-can-it-be-obtained','Ewangelia Jana 17,3','John 17:3','Która scena z Ewangelii pomogła Ci lepiej poznać Jezusa?','Which Gospel story helped you get to know Jesus better?','W kazaniu o wierze Spurgeon rozważa związek między poznaniem, przekonaniem i zaufaniem.','In his sermon on faith, Spurgeon explores knowledge, belief and trust.'],
['murray','Andrew Murray','Pokora','Humility','Łatwo nam myśleć, że uniżamy się przed Bogiem […]','It is easy to think we humble ourselves before God […]','Humility: The Beauty of Holiness, VI','https://www.gutenberg.org/cache/epub/57121/pg57121.html','List do Filipian 2,3–4','Philippians 2:3–4','Komu możesz dziś oddać głos, zamiast zabierać go jako pierwszy?','Who could you make space for in conversation today?','Murray pisze o tym, jak pokora wobec Boga ujawnia się w codziennym traktowaniu ludzi.','Murray considers how humility before God finds expression in the way we treat people.']]
const $=id=>document.getElementById(id),day=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Warsaw'})
let en,active,stamp,timeout
const t=(a,b)=>en?b:a, link=(id,label)=>'<a href="'+url(id,en)+'">'+label+'</a>'
const source=q=>'<a href="'+q[7]+'" target="_blank" rel="noopener noreferrer">'+q[6]+' ↗</a>'
const fold=s=>s.toLowerCase().replaceAll('ł','l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('.','')
function card(q,large=false){
return '<article class="'+(large?'feature':'')+'"><small>'+q[2+en]+'</small><blockquote>“'+q[4+en]+'”</blockquote>'+link('author-'+q[0],q[1])+source(q)+(large?'<div class="row">'+link('quote-'+q[0],t('Czytaj dalej','Read more'))+'<button id="copy">'+t('Kopiuj','Copy')+'</button><button id="share">'+t('Udostępnij','Share')+'</button></div>':link('quote-'+q[0],t('Otwórz →','Open →')))+'</article>'}
function url(id,e){return '/cytaty/'+(e?'en/':'')+(id?id+'/':'')}
function render(){
let lang=document.documentElement.lang,id=document.body.dataset.page
en=Number(lang==='en');document.documentElement.lang=en?'en':'pl';stamp=day()
const name=t('Złote Myśli','Words of Wisdom'),today=data[Math.floor(Date.parse(stamp)/86400000)%data.length]
active=data.find(q=>id==='quote-'+q[0]||id==='author-'+q[0])||today
let q=active
$('nav').innerHTML=link('',name)+'<a class="pill" href="'+url(id,!en)+'">'+t('EN','PL')+'</a><button id="mode">'+t('Motyw','Theme')+' ◐</button>'
$('mode').onclick=()=>document.body.classList.toggle('dark')
document.title=name+' • '+(id==='day'?t('Myśl dnia','Quote of the day'):id?q[1]:'Christian Culture')
$('main').innerHTML='<div class="hero"><div><small>'+t('Christian Culture • PL','Christian Culture • EN')+'</small><h1>'+name+'</h1><p class="lead">'+t('Wielcy ludzie wiary. Ponadczasowe słowa. Żywa inspiracja.','People of faith. Timeless words. Inspiration for today.')+'</p><div class="row"><a class="pill primary" href="'+url('day',en)+'">'+t('Myśl dnia','Quote of the day')+'</a><button id="random">'+t('Losuj cytat','Surprise me')+' ↗</button></div></div><div><small>'+(id.startsWith('author-')?q[1]:id.startsWith('quote-')?t('Fragment','Excerpt'):t('Myśl dnia','Quote of the day')+' · '+stamp)+'</small>'+card(q,true)+'</div></div>'+
(id?'<article><small>'+t('Kontekst • opracowanie CC','Context • CC editorial')+'</small><p>'+q[12+en]+'</p>'+t('<p>Oryginał • '+q[5]+'</p><p>Przekład własny Christian Culture z angielskiego.</p>','')+'<strong>'+q[8+en]+'</strong><p>'+q[10+en]+'</p><a href="https://polskieradio.cc/biblia-christian-culture/">'+t('Otwórz Biblię','Open the Bible')+' ↗</a></article>':'')+
'<h2>'+t('Odkrywaj myśli','Explore the collection')+'</h2><div class="row"><input type="search" id="search" aria-label="'+t('Szukaj','Search')+'" placeholder="'+t('Szukaj autora, słowa lub tematu','Find an author, word or topic')+'">'+[1,2+en].map((k,i)=>'<select id="f'+i+'" aria-label="'+(i?t('Temat','Topic'):t('Autor','Author'))+'"><option value="">'+(i?t('Tematy','Topics'):t('Autorzy','Authors'))+'</option>'+data.map(x=>'<option value="'+x[0]+'">'+x[k]+'</option>').join('')+'</select>').join('')+'</div><p id="count" role="status"></p><div id="results" class="grid"></div>'
$('footer').innerHTML='<nav>'+[['dlaCiebie',t('Słowo na dziś','Daily reading')],['cclite/','Radio'],['sba/',t('Scrolluj Biblię','Scroll the Bible')],['organizer','Organizer'],['ai/aplikacja',t('AI dla Jezusa','AI for Jesus')],['wspieramto',t('Wspieram to','Support us')],['polityka-prywatnosci',t('Prywatność','Privacy')]].map(([u,l])=>'<a href="https://polskieradio.cc/'+u+'">'+l+'</a>').join('')+'</nav><a href="mailto:radiochristianculture@gmail.com?subject=CC%20'+q[0]+'">'+t('Zgłoś błąd','Report an error')+'</a><p>'+t('Niezależne opracowanie CC. Polskie przekłady własne. Odnośniki pod cytatami prowadzą do źródeł. Pytania do refleksji pochodzą od redakcji.','Independent CC collection. Follow the links beneath each excerpt for its source. Reflection questions by Christian Culture.')+'</p>'
function filter(){
const found=data.filter(x=>['f0','f1'].every(k=>!$(k).value||$(k).value===x[0])&&fold(x.slice(0,7).join(' ')).includes(fold($('search').value.trim())))
$('count').textContent=found.length?t('Liczba myśli: ','Quotes: ')+found.length:t('Brak wyników. Zmień filtry.','No results. Try other filters.')
$('results').innerHTML=found.map(x=>card(x)).join('')
}
for(let k of ['search','f0','f1'])$(k).oninput=filter
filter()
$('random').onclick=()=>{const a=data.filter(x=>x!==q);location.href=url('quote-'+a[Math.floor(Math.random()*a.length)][0],en)}
const content=q[4+en]+' — '+q[1]+' • '+q[6]+t(' • tłum. CC','')+' '+q[7]
async function copy(text){try{await navigator.clipboard.writeText(text);$('notice').textContent=t('Skopiowano','Copied')}catch{$('notice').textContent=t('Zaznacz tekst i skopiuj ręcznie.','Select and copy manually.')}clearTimeout(timeout);timeout=setTimeout(()=>$('notice').textContent='',2500)}
$('copy').onclick=()=>copy(content)
$('share').textContent=t('Udostępnij','Share')
$('share').onclick=async()=>{const shareURL=location.origin+url('quote-'+q[0],en);if(navigator.share){try{await navigator.share({title:q[6],url:shareURL})}catch(e){if(e.name!=='AbortError')copy(shareURL)}}else copy(shareURL)}
scrollTo(0,0)
}

render();setInterval(()=>{if(day()!==stamp)render()},30000)
