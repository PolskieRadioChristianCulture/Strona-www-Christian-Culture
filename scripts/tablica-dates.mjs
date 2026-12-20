// Run from the site root after publishing news articles.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const dates = {};
for (const file of readdirSync('news').sort()) {
  if (!/^[\w-]+\.html$/.test(file)) continue;
  const html = readFileSync('news/' + file, 'utf8');
  const date = html.match(/property="article:published_time"\s+content="([^"]+)"/i)?.[1];
  if (Number.isFinite(Date.parse(date))) dates[file.slice(0,-5)] = date;
}
if (!Object.keys(dates).length) throw Error('Missing news metadata');
writeFileSync('js/tablica-dates.js','window.tablicaDates = '+JSON.stringify(dates,null,2)+';\n');
