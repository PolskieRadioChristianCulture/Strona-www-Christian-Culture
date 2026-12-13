window.playEnglish = () => {
  const $ = sel=>document.querySelector(sel);
  const put=(sel,value)=>{const el=$(sel);if(el)el.textContent=value};
  document.documentElement.lang='en';
  document.title='CC PLAY | Family Bible games';
  const names={home:'Home',quiz:'Bible quiz',memory:'Bible memory',krzyzowka:'Crossword',rebusy:'Picture puzzles',werset:'Build a verse',niepasuje:'Odd one out',kalambury:'Charades'};

  for(const [id,title] of Object.entries(names)){
    if(id==='home'){const home=$('nav.games [data-go=home]');put('#view-home h2',title);home.title=title;home.setAttribute('aria-label',title);continue;}
    put('nav.games [data-go="'+id+'"]',title);
    put('#view-'+id+' h2',title);

    const card=$('.menu [data-go="'+id+'"]');
    card.querySelector('b').textContent=title;
    card.querySelector('.pts').textContent='10 levels';
    card.querySelector('img').alt='';
    card.querySelector('.txt span').textContent='';

  }
  put('.shelf h2','Choose a game');

  const rail=$('.menu');
  rail.prepend(rail.querySelector('[data-go=quiz]'),rail.querySelector('[data-go=memory]'));
  const nav=$('nav.games');
  nav.prepend(nav.querySelector('[data-go=home]'),nav.querySelector('[data-go=quiz]'),nav.querySelector('[data-go=memory]'));
  nav.setAttribute('aria-label','Choose a game');
  $('.hero h1').innerHTML='Bible games<br><span>for the whole family</span>';
  $('.hero-media img').alt='';
  put('.kicker','Daily challenge');
  put('#playNow','Play now');
  put('.score small','pts');
  put('#themeLight .t-lbl','Light');put('#themeDark .t-lbl','Dark');
  $('#themeLight').title='Light mode';$('#themeDark').title='Dark mode';
  put('#progressTitle','Your achievements');
  put('.play-progress p:last-child','Progress is saved in this browser on this device.');
  put('#shareResult','Share your result');
  put('#view-quiz .game-head p','Answer five questions. Each correct first attempt earns ten points. Read the explanations to explore the Bible passages.');
  put('#view-memory .game-head p','Turn over two cards at a time. Find all matching pairs in as few moves as possible.');
  for(const id of Object.keys(names).filter(x=>x!=='home')){
    put('#view-'+id+' .game-head .back','← All games');
    $('#lvl-'+id).setAttribute('aria-label','Difficulty');
    $('#view-'+id+' .game-cover img').alt='';
    $('#view-'+id+' .share-row').replaceChildren();
  }
  for(const [i,t] of ['Moves','Pairs','Time'].entries())document.querySelectorAll('.mem-stats span')[i].firstChild.nodeValue=t+': ';
  put('#memRestart','Shuffle and restart');put('#quizRestart','Play again');
  put('#memNextLevel','Next level →');put('#quizNextLevel','Next level →');
  put('#quizFinal [data-go]','Crossword →');
  put('a.menu-item b','Support Christian Culture');
  put('a.menu-item .pts','Christian Culture Foundation');
  put('a.menu-item .txt span','Support the mission');
  $('.howto').innerHTML='<h2>How to play</h2><p>Select a game and a level. You can play as a guest. Replaying a question earns no extra points for your total.</p><p id="storageNote">Your score and completed levels are saved locally. Reloading restarts the last level.</p>';
  $('footer.site').lang='pl';
  $('.menu').setAttribute('aria-label','Games');
  document.querySelectorAll('[data-slide]').forEach(el=>el.setAttribute('aria-label',el.dataset.slide==='1'?'Next games':'Previous games'));
  $('.brand').setAttribute('aria-label','CC PLAY home');
  $('.theme-switch').setAttribute('aria-label','Color theme');
  const instructions={
 krzyzowka:'Choose a clue and type the answer. Switch between across and down with the space bar.',
 rebusy:'Read the pictures as clues to a Bible story. Pick one answer from the three options.',
 werset:'Arrange the words of a Bible paraphrase. Tap a word again to put it back.',
 niepasuje:'Find the one item that does not fit the group. Try all three sets.',
 kalambury:'One person acts without speaking while the others guess. Mark each correct guess before time runs out.'
};
for(const [id,value] of Object.entries(instructions))put('#view-'+id+' .game-head p',value);
put('.cw-tip','Use the arrow keys to move. Press space to change direction.');
put('#cwDone .verse','Explore the Bible · 2 Timothy 3:16');
put('#verseFinal p:not(.big)','Choose another level or play again.');
const words={'Poziomo →':'Across →','Pionowo ↓':'Down ↓','Poziomo':'Across','Pionowo':'Down','Dźwięk: wyłączony':'Sound off','Krzyżówka rozwiązana!':'Crossword solved!','Następny poziom →':'Next level →','Sprawdź krzyżówkę':'Check answers','Odkryj literę':'Reveal a letter','Odkryj całe hasło':'Reveal word','Wyczyść':'Clear','Rebusy ukończone!':'Puzzles complete!','Zagraj jeszcze raz':'Play again','Przejdź do quizu →':'Bible quiz →','Ułóż werset:':'Build the paraphrase:','Sprawdź werset':'Check order','Od nowa':'Restart','Następny werset →':'Next verse →','Poziom ukończony — werset ułożony!':'Level complete!','Przejdź do memory →':'Play memory →','Gotowi? Jedna osoba bierze urządzenie i pokazuje hasła, reszta zgaduje.':'Ready? One player acts out the words. Everyone else guesses.','Na tym poziomie:':'This level:','Losuj pierwsze hasło':'Draw first card','Pokazuj bez słów! Reszta zgaduje na głos — gdy padnie hasło, kliknij „Odgadnięte!”.':'Act without speaking. Tap Guessed when your team gets it right.','✓ Odgadnięte!':'✓ Guessed!','Pomiń hasło →':'Skip →'};
const walker=document.createTreeWalker(document.querySelector('main'),NodeFilter.SHOW_TEXT);
while(walker.nextNode()){
 const key=walker.currentNode.nodeValue.trim();
 if(Object.hasOwn(words,key))walker.currentNode.nodeValue=words[key];
}

  const info=$('#kalIntroInfo');
  info.parentNode.replaceChildren('This level: ',info,' Earn 10 points per guess and 5 extra points for answering in the first half of the time. Guess at least half the cards to pass.');
  $('#fsBtn').title='Full screen';
  $('#fsBtn').textContent='Full screen';
  $('#cwPrev').setAttribute('aria-label','Previous clue');
  $('#cwNext').setAttribute('aria-label','Next clue');
  $('#cwGrid').setAttribute('aria-label','Crossword grid');
  put('footer.site p','CC PLAY · Christian Culture. The verse game uses English paraphrases.');
  put('footer.site a:nth-child(2)','Christian Culture Bible');
  put('footer.site a:nth-child(3)','Christian Culture Foundation');
  $('footer.site').lang='en';
  return names;
};
