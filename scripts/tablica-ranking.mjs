// Run from the repository root before publishing the refreshed ranking.
import fs from 'node:fs';
import {runReport} from './ga4-report.mjs';
const catalog = JSON.parse(fs.readFileSync('szukaj/catalog.json','utf8'));
const articles = new Map();
for (const item of catalog.items) {
  if (!item.url || !item.title) continue;
  const u = new URL(item.url,'https://polskieradio.cc');
  if (u.origin==='https://polskieradio.cc' && /^\/news\/[a-z0-9-]+\/?$/.test(u.pathname))
    articles.set(u.pathname.replace(/\/$/,''),item.title);
}
const today = Date.parse(new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Warsaw'}));
const ago = days => new Date(today-days*86400000).toISOString().slice(0,10);
const start=ago(7),end=ago(1);
const result=await runReport({
  dateRanges:[{startDate:start,endDate:end}],
  dimensions:[{name:'pagePath'}],metrics:[{name:'screenPageViews'}],
  dimensionFilter:{filter:{fieldName:'pagePath',stringFilter:{matchType:'BEGINS_WITH',value:'/news/'}}},
  limit:10000
});
if (!result.ok) throw Error('Brak dostępu do raportu GA4. Zachowano poprzednie dane.');
const totals=new Map();
for (const row of result.data.rows||[]) {
  const path=row.dimensionValues[0].value.replace(/\/$/,'');
  const views=Number(row.metricValues[0].value);
  if (articles.has(path) && views>0) totals.set(path,(totals.get(path)||0)+views);
}
const items=[...totals].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([url])=>({url,title:articles.get(url)}));
if(items.length<3) throw Error('Za mało danych dla rankingu.');
fs.writeFileSync('data/tablica-ranking.json',JSON.stringify({source:'GA4',start,end,items},null,2)+'\n');
