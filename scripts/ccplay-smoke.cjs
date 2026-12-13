const {chromium}=require('playwright');
(async()=>{let b=await chromium.launch({channel:'chrome'});try{
for(const width of [360,1440,390]){
let p=await b.newPage({viewport:{width,height:width===360?640:850}});
p.on('pageerror',e=>{throw e});
await p.route('**/*',r=>{let u=new URL(r.request().url());return u.pathname==='/rozrywka/'||['play.css','account.js','english.js','packs-en.js','quiz-en.js'].includes(u.pathname.split('/').pop())?r.fulfill({path:'rozrywka/'+(u.pathname.endsWith('/')?'index.html':u.pathname.split('/').pop())}):r.abort()});
p.setDefaultTimeout(15000);
await p.goto('https://localhost/rozrywka/');await p.waitForTimeout(500);
const snap=async n=>p.screenshot({path:require('node:os').tmpdir()+'/play'+width+n+'.jpg'});
await snap('home');
let box=await p.locator('#playNow').boundingBox();require('node:assert')(box.y+box.height<p.viewportSize().height);
await p.click('#playNow');require('node:assert').notEqual(await p.locator('.view.active').getAttribute('id'),'view-home');
await p.click('.view.active .back');await p.click('[data-slide="1"]');
for(let id of ['krzyzowka','rebusy','werset','memory','niepasuje','kalambury','quiz']){
await p.click('nav.games [data-go='+id+']');
await p.waitForTimeout(100);
if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('overflow '+id);
if(id!=='quiz')await p.click('.view.active .back');
}
await p.waitForTimeout(500);await snap('quiz');
for(let i=0;i<2;i++){
await p.getByRole('button',{name:'Sześć dni'}).click();
await p.waitForTimeout(800);
require('node:assert').equal(await p.locator('#scoreVal').textContent(),'10');
if(!i){await p.reload();await p.click('#resumeGame')}
}

await p.click('#quizNext');
for(let q=2;q<=5;q++){
  const options=p.locator('#quizOptions button');
  for(let k=0;k<await options.count();k++){
    await options.nth(k).click();
    if(await p.locator('#quizNext').isVisible())break;
  }
  await p.click('#quizNext');
}
await p.click('#view-quiz .back');
const assert=require('node:assert');
assert.equal(await p.locator('#badges .earned').count(),1);
assert.equal(await p.locator('#journey').getAttribute('value'),'1');
await p.reload();
assert.equal(await p.locator('#badges .earned').count(),1);
await p.click('#resumeGame');
await p.click('#lvl-quiz button:nth-of-type(2)');await p.reload();await p.click('#resumeGame');require('node:assert').match(await p.locator('#lvl-quiz .lvl-name').innerText(),/Poziom 2 /);await p.close();console.log(width,'PASS');
}}finally{await b.close()}})()
