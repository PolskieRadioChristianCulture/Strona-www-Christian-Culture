const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const authMock=`
export const getFirebaseAuthUser=()=>sessionStorage.mockUid?{uid:sessionStorage.mockUid,auth:{app:{}}}:null;
export async function waitForAuthReady(){}
export function onAuthChange(cb){cb(getFirebaseAuthUser())}
export async function loginWithGoogle(){sessionStorage.mockUid='player1'}
export async function logoutUser(){sessionStorage.removeItem('mockUid')}`;
(async()=>{
const {merge}=await import('data:text/javascript;base64,'+require('node:fs').readFileSync('rozrywka/play-sync.js').toString('base64'));
const games=['quiz','memory'];
const first={awarded:{'quiz-L1-0':10,'memory-L2':15},levelsDone:{quiz:{1:true}},totalScore:25};
const second={awarded:{'quiz-L1-0':10,'memory-L2':20,'quiz-L2-0':10},levelsDone:{memory:{2:true}},totalScore:40};
const combined=merge(first,second,games);
assert.equal(combined.totalScore,40);
assert.deepEqual(combined.levelsDone,{quiz:{1:true},memory:{2:true}});
assert.deepEqual(merge(second,combined,games),combined);
assert.equal(merge({awarded:{'quiz-L1-0':true},totalScore:10},combined,games).totalScore,40);
let b=await chromium.launch({channel:'chrome'});try{
for(const width of [360,390,1440]){
const p=await b.newPage({viewport:{width,height:width===360?640:850}});
p.setDefaultTimeout(7500);
p.on('pageerror',err=>{throw err});
await p.route('**/*',r=>{
 const path=new URL(r.request().url()).pathname;
 if(path.endsWith('/firebase-firestore.js'))return r.fulfill({contentType:'text/javascript',body:`
 export const getFirestore=()=>({}),doc=(db,col,id)=>id;
 export async function setDoc(id,meta){if(id!=='ccplay-v1-player1')throw Error('wrong id');window.record={...meta,play:{awarded:{'memory-L1':25},totalScore:25,levelsDone:{memory:{1:true}}}}}
 export async function runTransaction(db,fn){return fn({get:async()=>({data:()=>window.record}),update:(ref,data)=>Object.assign(window.record,data)})}`});
 if(path==='/lumina-db.js')return r.fulfill({contentType:'text/javascript',body:authMock});
 if(!/^\/rozrywka\/(play.css|play-sync.js|account.js|english.js|quiz-en.js|packs-en.js)?$/.test(path))return r.abort();
 return r.fulfill({path:path.slice(1)+(path.endsWith('/')?'index.html':'')});
});
await p.goto('https://localhost/rozrywka/?lang=en');
await p.waitForTimeout(1100);
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
assert.equal(await p.locator('html').getAttribute('lang'),'en');
assert.equal(await p.evaluate(()=>window.playQuizEN.flat().filter(x=>x.ref&&x.options.length===4&&x.explain).length),50);
await p.screenshot({path:require('node:os').tmpdir()+'/playen'+width+'.jpg'});
if(width===360){
 for(const id of ['krzyzowka','rebusy','werset','niepasuje','kalambury','quiz','memory']){
   await p.click('nav [data-go='+id+']');
   for(let lv=1;lv<=10;lv++){
    await p.locator('#lvl-'+id+' button').nth(lv-1).evaluate(b=>b.click());
    const sel={krzyzowka:'#cwGrid input',rebusy:'#rebusOptions button',werset:'#verseTiles button',niepasuje:'#oddWrap button',kalambury:'#kalIntroInfo',quiz:'#quizOptions button',memory:'.mcard'}[id];
    assert.ok(await p.locator(sel).count(),id+' '+lv);
   }
   assert.doesNotMatch(await p.locator('.view.active').innerText(),/[ąćęłóśźżń]|pkt|Poziom|Hasło|Werset|Karta|Słowo|Dalej/);
   await p.locator('#lvl-'+id+' button').first().evaluate(b=>b.click());
   await p.click('.view.active .back');
 }
}
await p.click('nav [data-go=quiz]');
await p.getByRole('button',{name:'Six',exact:true}).click();
await p.waitForTimeout(700);
assert.equal(await p.locator('#scoreVal').textContent(),'10');
await p.click('#view-quiz .back');
await p.click('nav [data-go=memory]');
await p.click('#lvl-memory button:nth-of-type(10)');
assert.equal(await p.locator('.mcard').count(),36);
await p.click('#view-memory .back');
await p.click('#playAccount button');
await p.getByText('Sign in with Google',{exact:true}).click();
await p.getByText('Sign out of LUMINA',{exact:true}).waitFor();
await p.getByText('Sync scores',{exact:true}).waitFor();
assert.equal(await p.locator('#scoreVal').textContent(),'0');
await p.getByText('Sync scores',{exact:true}).click();
await p.getByText('Scores synced.',{exact:true}).waitFor();
assert.equal(await p.locator('#scoreVal').textContent(),'25');
await p.click('nav [data-go=memory]');
await p.click('#lvl-memory button:nth-of-type(2)');
await p.click('#view-memory .back');
await p.click('#playAccount button');
await p.getByText('LUMINA',{exact:true}).first().waitFor();
await p.waitForTimeout(500);
assert.equal(await p.locator('#scoreVal').textContent(),'10');
assert.equal(await p.evaluate(()=>JSON.parse(localStorage['ccplay.v1.user.player1']).levelState.memory),2);
await p.click('#language');
await p.locator('html[lang=pl]').waitFor();
console.log(width,'PASS');await p.close();
}}finally{await b.close()}})()
