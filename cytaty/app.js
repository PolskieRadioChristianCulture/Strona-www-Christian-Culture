const data=[["white","Ellen G. White","Modlitwa","Prayer","Modlitwa jest otwarciem serca przed Bogiem jak przed przyjacielem.","Prayer is the opening of the heart to God as to a friend.","Steps to Christ, 93","https://whiteestate.org/devotional/wgd24/07_05/","Psalm 62","Psalm 62","Co chcesz dziś powiedzieć Bogu własnymi słowami?","What would you like to tell God in your own words today?","Autorka książki o drodze do Chrystusa. W tym fragmencie opisuje modlitwę jako osobistą rozmowę.","In Steps to Christ, White describes prayer as a personal conversation."],["spurgeon","Charles H. Spurgeon","Wiara","Faith","Poznaj Boga, poznaj Jego Ewangelię, a przede wszystkim poznaj Chrystusa Jezusa, Syna Bożego, Zbawiciela ludzi […]","Know God, know his gospel, and know especially Christ Jesus the Son of God, the Saviour of men […]","Faith: What is it? How Can It Be Obtained?","https://www.spurgeon.org/sermons/faith-what-is-it-how-can-it-be-obtained","Ewangelia Jana 17,3","John 17:3","Która scena z Ewangelii pomogła Ci lepiej poznać Jezusa?","Which Gospel story helped you get to know Jesus better?","W kazaniu o wierze Spurgeon rozważa związek między poznaniem, przekonaniem i zaufaniem.","In his sermon on faith, Spurgeon explores knowledge, belief and trust."],["murray","Andrew Murray","Pokora","Humility","Łatwo nam myśleć, że uniżamy się przed Bogiem […]","It is easy to think we humble ourselves before God […]","Humility: The Beauty of Holiness, VI","https://www.gutenberg.org/cache/epub/57121/pg57121.html","List do Filipian 2,3–4","Philippians 2:3–4","Komu możesz dziś oddać głos, zamiast zabierać go jako pierwszy?","Who could you make space for in conversation today?","Murray pisze o tym, jak pokora wobec Boga ujawnia się w codziennym traktowaniu ludzi.","Murray considers how humility before God finds expression in the way we treat people."],["muller","George Müller","Praca","Work","Dlaczego wykonuję właśnie tę pracę lub ten zawód?","Why am I engaged in this trade or profession?","A Narrative of Some of the Lord’s Dealings with George Müller, III","https://www.gutenberg.org/cache/epub/22148/pg22148.html","Kol 3,23–24","Colossians 3:23–24","Komu służy dziś twoja praca?","Who benefits from your work today?","Müller pyta o motywy wyboru zawodu i miejsce służby w codziennej pracy.","Müller examines the motives behind a career choice and the place of service in daily work."],["moody","D. L. Moody","Modlitwa","Prayer","Dwa pierwsze i podstawowe środki łaski to Słowo Boże i modlitwa.","The two first and essential means of grace are the Word of God and Prayer.","Prevailing Prayer, Prefatory Note","https://www.gutenberg.org/files/61883/61883-h/61883-h.htm","Dz 6,4","Acts 6:4","Jakimi słowami odpowiesz Bogu po dzisiejszej lekturze?","How will you respond to God after today’s reading?","Moody we wstępie do książki łączy czytanie Pisma z rozmową z Bogiem.","In his preface Moody pairs reading Scripture with speaking to God."],["taylor","J. Hudson Taylor","Wiara","Faith","Jednak mimo tych dobrych przykładów i pouczeń moje serce pozostało niezmienione.","But in spite of these helpful examples and precepts my heart was unchanged.","A Retrospect, I","https://www.gutenberg.org/files/26744/26744-h/26744-h.htm","Ef 2,8–9","Ephesians 2:8–9","Co z tego, czego uczono cię w domu, stało się twoim osobistym przekonaniem?","Which lessons from home have become your own convictions?","Taylor wspomina przykład rodziców i czas, gdy sam jeszcze szukał wiary.","Taylor recalls his parents’ example while he was still searching for faith."],["taylor-effort","J. Hudson Taylor","Łaska","Grace","Często próbowałem własnymi siłami stać się chrześcijaninem […]","Often I had tried to make myself a Christian […]","A Retrospect, I","https://www.gutenberg.org/files/26744/26744-h/26744-h.htm","Ef 2,8–9","Ephesians 2:8–9","Kiedy najtrudniej ci przyjąć coś jako dar?","When do you find it hardest to accept a gift?","Taylor opisuje zniechęcenie, jakie towarzyszyło jego młodzieńczym próbom przemiany siebie.","Taylor describes the discouragement he felt as a young man trying to change himself.","taylor"]]
const authorId=q=>q[14]||q[0]
const $=id=>document.getElementById(id),day=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Warsaw'})
let en,active,stamp,timeout
const t=(a,b)=>en?b:a, link=(id,label)=>'<a href="'+url(id,en)+'">'+label+'</a>'
const source=q=>'<a href="'+q[7]+'" target="_blank" rel="noopener noreferrer">'+q[6]+' ↗</a>'
const fold=s=>s.toLowerCase().replaceAll('ł','l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('.','')
function card(q,large=false){
return '<article class="'+(large?'feature':'')+'"><small>'+q[2+en]+'</small><blockquote>“'+q[4+en]+'”</blockquote>'+link('author-'+authorId(q),q[1])+source(q)+(large?'<div class="row">'+link('quote-'+q[0],t('Czytaj dalej','Read more'))+'<button id="copy">'+t('Kopiuj','Copy')+'</button><button id="share">'+t('Udostępnij','Share')+'</button></div>':link('quote-'+q[0],t('Otwórz →','Open →')))+'</article>'}
function url(id,e){return '/cytaty/'+(e?'en/':'')+(id?id+'/':'')}
function render(){
let lang=document.documentElement.lang,id=document.body.dataset.page
en=Number(lang==='en');document.documentElement.lang=en?'en':'pl';stamp=day()
const name=t('Złote Myśli','Words of Wisdom'),today=data[Math.floor(Date.parse(stamp)/86400000)%data.length]
active=data.find(q=>id==='quote-'+q[0]||id==='author-'+authorId(q))||today
let q=active
$('nav').innerHTML=link('',name)+'<a class="pill" href="'+url(id,!en)+'">'+t('EN','PL')+'</a><button id="mode">'+t('Motyw','Theme')+' ◐</button>'
$('mode').onclick=()=>document.body.classList.toggle('dark')
document.title=name+' • '+(id==='day'?t('Myśl dnia','Quote of the day'):id?q[1]:'Christian Culture')
$('main').innerHTML='<div class="hero"><div><small>'+t('Christian Culture • PL','Christian Culture • EN')+'</small><h1>'+name+'</h1><p class="lead">'+t('Wielcy ludzie wiary. Ponadczasowe słowa. Żywa inspiracja.','People of faith. Timeless words. Inspiration for today.')+'</p><div class="row"><a class="pill primary" href="'+url('day',en)+'">'+t('Myśl dnia','Quote of the day')+'</a><button id="random">'+t('Losuj cytat','Surprise me')+' ↗</button></div></div><div><small>'+(id.startsWith('author-')?q[1]:id.startsWith('quote-')?t('Fragment','Excerpt'):t('Myśl dnia','Quote of the day')+' · '+stamp)+'</small>'+card(q,true)+'</div></div>'+
(id?'<article><small>'+t('Kontekst • opracowanie CC','Context • CC editorial')+'</small><p>'+q[12+en]+'</p>'+t('<p>Oryginał • '+q[5]+'</p><p>Przekład własny Christian Culture z angielskiego.</p>','')+'<strong>'+q[8+en]+'</strong><p>'+q[10+en]+'</p><a href="https://polskieradio.cc/biblia-christian-culture/">'+t('Otwórz Biblię','Open the Bible')+' ↗</a></article>':'')+
'<h2>'+t('Odkrywaj myśli','Explore the collection')+'</h2><div class="row"><input type="search" id="search" aria-label="'+t('Szukaj','Search')+'" placeholder="'+t('Szukaj autora, słowa lub tematu','Find an author, word or topic')+'">'+[1,2+en].map((k,i)=>'<select id="f'+i+'" aria-label="'+(i?t('Temat','Topic'):t('Autor','Author'))+'"><option value="">'+(i?t('Tematy','Topics'):t('Autorzy','Authors'))+'</option>'+[...new Set(data.map(x=>x[k]))].map(x=>'<option value="'+x+'">'+x+'</option>').join('')+'</select>').join('')+'</div><p id="count" role="status"></p><div id="results" class="grid"></div>'
$('footer').innerHTML='<nav>'+[['dlaCiebie',t('Słowo na dziś','Daily reading')],['cclite/','Radio'],['sba/',t('Scrolluj Biblię','Scroll the Bible')],['organizer','Organizer'],['ai/aplikacja',t('AI dla Jezusa','AI for Jesus')],['wspieramto',t('Wspieram to','Support us')],['polityka-prywatnosci',t('Prywatność','Privacy')]].map(([u,l])=>'<a href="https://polskieradio.cc/'+u+'">'+l+'</a>').join('')+'</nav><a href="mailto:radiochristianculture@gmail.com?subject=CC%20'+q[0]+'">'+t('Zgłoś błąd','Report an error')+'</a><p>'+t('Niezależne opracowanie CC. Polskie przekłady własne. Odnośniki pod cytatami prowadzą do źródeł. Pytania do refleksji pochodzą od redakcji.','Independent CC collection. Follow the links beneath each excerpt for its source. Reflection questions by Christian Culture.')+'</p>'
$('results').after(document.createElement('section'))
$('results').nextElementSibling.innerHTML='<h2>'+t('Autorzy','Authors')+'</h2><nav>'+data.filter(x=>!x[14]).map(x=>link('author-'+x[0],x[1]+' ('+data.filter(y=>authorId(y)===x[0]).length+')')).join('')+'</nav>'
if(id.startsWith('author-'))$('f0').value=q[1]
function filter(){
const found=data.filter(x=>['f0','f1'].every(k=>!$(k).value||$(k).value===x[k==='f0'?1:2+en])&&fold(x.slice(0,7).join(' ')).includes(fold($('search').value.trim())))
$('count').textContent=found.length?t('Liczba myśli: ','Quotes: ')+found.length:t('Brak wyników. Zmień filtry.','No results. Try other filters.')
$('results').innerHTML=found.map(x=>card(x).replace('</article>','<button data-poster="'+x[0]+'">'+t('Grafika','Image')+'</button></article>')).join('')
}
for(let k of ['search','f0','f1'])$(k).oninput=filter
filter()
$('random').onclick=()=>{const a=data.filter(x=>x!==q);location.href=url('quote-'+a[Math.floor(Math.random()*a.length)][0],en)}
const current=toolsForQuotes(q,id,today)
const content=q=>q[4+en]+' — '+q[1]+' • '+q[6]+t(' • tłum. CC','')+' '+q[7]
async function copy(text){try{await navigator.clipboard.writeText(text);$('notice').textContent=t('Skopiowano','Copied')}catch{$('notice').textContent=t('Zaznacz tekst i skopiuj ręcznie.','Select and copy manually.')}clearTimeout(timeout);timeout=setTimeout(()=>$('notice').textContent='',2500)}
$('copy').onclick=()=>copy(content(current()))
$('share').textContent=t('Udostępnij','Share')
$('share').onclick=async()=>{const q=current();const shareURL=location.origin+url('quote-'+q[0],en);if(navigator.share){try{await navigator.share({title:q[6],url:shareURL})}catch(e){if(e.name!=='AbortError')copy(shareURL)}}else copy(shareURL)}
scrollTo(0,0)
}

let timer
function toolsForQuotes(q,id,today){
 clearInterval(timer)
 const hero=document.querySelector('.hero'),panel=hero.lastElementChild
 const carousel=!id||id==='day'
 const order=data.slice(data.indexOf(today)).concat(data.slice(0,data.indexOf(today)))
 let index=0,playing=carousel&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 const area=document.createElement('div')
 panel.append(area)
 area.className='row controls'
 area.innerHTML=(carousel?'<button id="prev" aria-label="'+t('Poprzednia myśl','Previous quote')+'">←</button><span id="position"></span><button id="next" aria-label="'+t('Następna myśl','Next quote')+'">→</button><button id="pause"></button>':'')+'<button class="primary" id="graphic">'+t('Utwórz grafikę','Create image')+'</button>'
 function pause(){playing=false;if(carousel)$('pause').textContent=t('Wznów','Resume')}
 function play(){playing=true;$('pause').textContent=t('Pauza','Pause')}
 function move(step){
 index=(index+step+order.length)%order.length
 q=order[index]
 const article=panel.querySelector('article')
 article.querySelector('small').textContent=q[2+en]
 article.querySelector('blockquote').textContent='“'+q[4+en]+'”'
 const [author,book,read]=article.querySelectorAll('a')
 author.href=url('author-'+authorId(q),en);author.textContent=q[1]
 book.href=q[7];book.textContent=q[6]+' ↗'
 read.href=url('quote-'+q[0],en)
 panel.firstElementChild.textContent=index?t('Z kolekcji','From the collection'):t('Myśl dnia','Quote of the day')+' · '+stamp
 $('position').textContent=(index+1)+' / '+order.length
 if(id==='day')hero.nextElementSibling.innerHTML='<small>'+t('Kontekst • opracowanie CC','Context • CC editorial')+'</small><p>'+q[12+en]+'</p>'+t('<p>Oryginał • '+q[5]+'</p><p>Przekład własny Christian Culture z angielskiego.</p>','')+'<strong>'+q[8+en]+'</strong><p>'+q[10+en]+'</p><a href="https://polskieradio.cc/biblia-christian-culture/">'+t('Otwórz Biblię','Open the Bible')+' ↗</a>'
 }
 if(carousel){
 move(0);playing?play():pause()
 $('prev').onclick=()=>{pause();move(-1)}
 $('next').onclick=()=>{pause();move(1)}
 $('pause').onclick=()=>playing?pause():play()
 panel.onfocusin=e=>{if(e.target!==$('pause'))pause()}
 timer=setInterval(()=>{if(playing&&!document.hidden&&!panel.matches(':hover')&&!getSelection().toString())move(1)},12000)
 }
 $('graphic').onclick=()=>poster(q)
 $('results').onclick=e=>{if(e.target.dataset.poster)poster(data.find(x=>x[0]===e.target.dataset.poster))}
 async function poster(x){
 pause()
 const box=document.createElement('dialog')
 box.setAttribute('aria-label',t('Grafika do udostępnienia','Share image'))
 box.innerHTML='<button autofocus>'+t('Zamknij','Close')+' ×</button><canvas width="1600" height="900"></canvas><div class="row"><a class="pill primary">'+t('Pobierz PNG','Download PNG')+'</a><button hidden>'+t('Udostępnij grafikę','Share image')+'</button></div><p role="status"></p>'
 document.body.append(box)
 const c=box.querySelector('canvas'),ctx=c.getContext('2d'),a=box.querySelector('a'),share=box.querySelector('[hidden]')
 c.setAttribute('aria-label',x[4+en]+' — '+x[1])
 box.firstChild.onclick=()=>box.close()
 box.onclose=()=>{if(a.href)URL.revokeObjectURL(a.href);box.remove()}
 box.showModal()
 const inputs=document.createElement('div')
 inputs.className='row choices'
 inputs.innerHTML='<button id="own">'+t('Wgraj własne tło','Choose your photo')+'</button><input hidden type="file" multiple accept="image/jpeg,image/png,image/webp"><select aria-label="'+t('Tło','Background')+'"><option>'+t('Złoty świt','Golden dawn')+'</option><option>'+t('Błękit','Sky')+'</option><option>'+t('Szałwia','Sage')+'</option></select><select aria-label="'+t('Format','Format')+'"><option>16:9</option><option>1:1</option><option>9:16</option></select><small>'+t('Zdjęcia zostają na urządzeniu • JPG, PNG, WebP • do 12 MB każde','Photos stay on your device • JPG, PNG, WebP • up to 12 MB each')+'</small>'
 box.insertBefore(inputs,c)
 const [theme,ratio]=inputs.querySelectorAll('select'),picker=inputs.querySelector('input')
 const labels=t('Modlitwa|Na ławce|Dolina|Szlak|Poranek|Las|Rodzina|Oliwka|Zimowy poranek|Zimowa cisza|Góry|Zimowy las','Prayer|Bench|Valley|Trail|Morning|Forest|Family|Olive tree|Winter morning|Winter quiet|Mountains|Winter forest').split('|')
 const gallery=document.createElement('div')
 gallery.className='templates'
 inputs.before(gallery)
 gallery.before(Object.assign(document.createElement('strong'),{textContent:t('Wybierz szablon','Choose a template')+' · '+labels.length}))
 labels.forEach((label,i)=>{
 theme.add(new Option(label))
 const b=document.createElement('button')
 b.innerHTML='<img alt="" src="/cytaty/templates/'+i+'-240.webp"><span>'+label+'</span>'
 b.onclick=()=>{theme.selectedIndex=i+3;draw()}
 gallery.append(b)
 })
 const offset=theme.length
 theme.selectedIndex=3+({white:0,moody:8,muller:5,spurgeon:7,murray:2,taylor:3,'taylor-effort':11}[x[0]]??0)
 let files=[],version=0
 $('own').onclick=()=>picker.click()
 picker.onchange=()=>{
 if(!picker.files.length)return
 const selected=Array.from(picker.files)
 picker.value=''
 if(selected.length>12||selected.some(f=>!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>12*1024*1024)){
 box.lastChild.textContent=t('Wybierz do 12 zdjęć JPG, PNG lub WebP po maks. 12 MB.','Choose up to 12 JPG, PNG or WebP images, 12 MB each.');return}
 files=selected
 theme.length=offset
 files.forEach((f,i)=>theme.add(new Option(t('Moje zdjęcie ','My photo ')+(i+1))))
 theme.selectedIndex=offset;draw()
 }
 theme.onchange=ratio.onchange=draw
 draw()
 async function draw(){
 const rev=++version,idx=theme.selectedIndex,fmt=ratio.selectedIndex
 Array.from(gallery.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===idx-3)))
 box.lastChild.textContent=''
 if(a.href)URL.revokeObjectURL(a.href)
 a.removeAttribute('href');a.removeAttribute('download');a.hidden=share.hidden=true
 const w=c.width=fmt?1080:1600,h=c.height=[900,1080,1920][fmt]
 let img
 if(idx>=3){
 const src=idx<offset?'/cytaty/templates/'+(idx-3)+'-1600.webp':URL.createObjectURL(files[idx-offset])
 try{
 img=new Image();img.src=src;await img.decode()
 if(img.naturalWidth*img.naturalHeight>32000000)throw Error()
 }catch{if(rev===version){theme.selectedIndex=0;draw();box.lastChild.textContent=t('Nie można odczytać zdjęcia. Spróbuj mniejszego pliku.','Cannot read image. Try a smaller file.')}return}
 finally{if(idx>=offset)URL.revokeObjectURL(src)}
 }
 if(!box.open||rev!==version)return
 if(img){
 const scale=Math.max(w/img.width,h/img.height)
 ctx.drawImage(img,(w-img.width*scale)*(fmt?.75:.5),(h-img.height*scale)/2,img.width*scale,img.height*scale)
 }
 const grad=fmt?ctx.createLinearGradient(0,0,0,h):ctx.createLinearGradient(0,0,w,0)
 grad.addColorStop(0,'#fffaf1');grad.addColorStop(fmt?.49:.4,'rgba(255,250,241,.94)')
 grad.addColorStop(fmt?.79:.72,img?'rgba(255,250,241,0)': ['#f8deb4','#c7deef','#c6d9cd'][idx])
 grad.addColorStop(1,img?'rgba(255,250,241,0)':['#d99849','#799ebf','#81a390'][idx])
 ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
 if(fmt===1)ctx.scale(.8,.8)
 const ink='#101a2d',gold='#97601c'
 function line(str,font,y,color=ink){ctx.font=font;ctx.fillStyle=color;ctx.fillText(str,80,y)}
 line('C H R I S T I A N   C U L T U R E','bold 23px Arial',78,gold)
 line(t('Złote Myśli','Words of Wisdom'),'bold 62px Georgia',144)
 ctx.fillStyle=gold;ctx.fillRect(80,184,120,4)
 let size=84,rows
 do{
 rows=[''];ctx.font=size+'px Georgia'
 for(const word of (t('„','“')+x[4+en]+'”').split(' ')){
 const i=rows.length-1,v=(rows[i]+' '+word).trim()
 if(ctx.measureText(v).width>(fmt?920:715))rows.push(word);else rows[i]=v
 }
 if(rows.length*size*1.12<=404)break
 size-=2
 }while(size>28)
 rows.forEach((v,i)=>line(v,size+'px Georgia',430+(i-(rows.length-1)/2)*size*1.12+size*.3))
 line('—  '+x[1],'42px Arial',702)
 if(fmt){ctx.fillStyle='#fffaf1';ctx.fillRect(0,fmt===1?1225:1790,1400,130)}
 line('polskieradio.cc/cytaty','bold 39px Arial',fmt?(fmt===1?1300:1870):830,'#a84400')
 c.toBlob(blob=>{
 if(!box.open||!blob||rev!==version)return; a.hidden=false
 const file=new File([blob],'CC-'+x[0]+'-'+(en?'en':'pl')+'.png',{type:'image/png'})
 a.href=URL.createObjectURL(blob);a.download=file.name
 if(navigator.canShare?.({files:[file]})){
 share.hidden=false;share.onclick=async()=>{try{await navigator.share({files:[file]})}catch(err){if(err.name!=='AbortError')box.lastChild.textContent=t('Pobierz plik PNG.','Download the PNG file.')}}
 }
 })
 }
 }
 return ()=>q
}
render();setInterval(()=>{if(day()!==stamp)render()},30000)
