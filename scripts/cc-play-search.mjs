import {readFileSync} from 'node:fs';

export function playEntries() {
  const html = readFileSync(new URL('../rozrywka/index.html', import.meta.url), 'utf8');
  const source = html.match(/var SHARE_GAMES\s*=\s*\{([\s\S]*?)\};/)?.[1] || '';
  const games = [...source.matchAll(/(\w+):\s*\{\s*name:\s*'([^']+)',\s*desc:\s*'([^']+)'/g)];
  if (!games.length || games.length !== source.match(/\bname:/g)?.length)
    throw Error('Sprawdź katalog gier CC PLAY');
  return games.map(([,id,title,description]) => {
    if (!html.includes('id="view-'+id+'"')) throw Error('Brak widoku CC PLAY '+id);
    return {title, category:'Narzędzia i misja', url:'https://polskieradio.cc/rozrywka/#'+id,
      description, tags:['rozrywka','cc play','gry biblijne',id], featured:false};
  });
}
