import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'fs';

// Fix meta.json for Day 60
const metaPath = 'kolejka-publikacji/kurs-codzienny/2026-11-29/meta.json';
const meta = {
  data: '2026-11-29',
  dzien: 60,
  przygotowal: '@A001 (antigravity)',
  przygotowano: '2026-11-29T09:54:00.000Z',
  status: 'zatwierdzona',
  karta: {
    tytul: 'Dzie\u0144 60: O\u0141TARZ KADZID\u0141A, OKUP ZA DUSZ\u0118, UMYWALNIA I \u015aWI\u0118TY OLEJEK NAMASZCZENIA',
    opis: 'Z\u0142oty o\u0142tarz kadzid\u0142a przed zas\u0142on\u0105, p\u00f3\u0142 sykla okupu za dusz\u0119 (r\u00f3wne dla bogatego i ubogiego), miedziana kad\u017a do obmywania oraz \u015bwi\u0119ty olejek namaszczenia i kadzid\u0142o (Wj 30:1\u201338).'
  },
  zatwierdzil: 'Cezary Rogowski (L0, czat 2026-11-29 11:49 "tak")',
  zatwierdzono: '2026-11-29T11:49:41+01:00'
};
writeFileSync(metaPath, JSON.stringify(meta, null, 2), 'utf8');
const readBack = JSON.parse(readFileSync(metaPath, 'utf8'));
console.log('✅ meta.json OK:', readBack.status, '|', readBack.zatwierdzil.substring(0, 40));

// Copy placeholder image if missing
const imgDest = 'images/academy/daily/kc_day_60_oltarz_kadzidla_okup_umywalnia.jpg';
const imgSrc = 'images/academy/daily/kc_day_57_oltarz_dziedziniec_oliwa.jpg';
if (!existsSync(imgDest)) {
  if (existsSync(imgSrc)) {
    copyFileSync(imgSrc, imgDest);
    console.log('✅ Obraz placeholder skopiowany z day57');
  } else {
    // Try day 59
    const imgSrc59 = 'images/academy/daily/kc_day_59_oltarz_calop_i_bryz_krwi.jpg';
    if (existsSync(imgSrc59)) {
      copyFileSync(imgSrc59, imgDest);
      console.log('✅ Obraz placeholder skopiowany z day59');
    } else {
      // Try any kc_ image
      const { readdirSync } = await import('fs');
      const files = readdirSync('images/academy/daily/').filter(f => f.startsWith('kc_'));
      if (files.length > 0) {
        copyFileSync('images/academy/daily/' + files[files.length - 1], imgDest);
        console.log('✅ Obraz placeholder skopiowany z:', files[files.length - 1]);
      } else {
        console.error('❌ Brak pliku źródłowego obrazu!');
      }
    }
  }
} else {
  console.log('✅ Obraz już istnieje');
}
