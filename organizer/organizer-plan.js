/**
 * Bliżej Boga 2027 — Wspólny moduł kalendarza 2027 i rocznego planu czytania Biblii (66 ksiąg / 1189 rozdziałów / 365 dni)
 * Używany współdzielenie przez: Worker API, Frontend /organizer/ oraz Generator A5 PDF.
 * Zero sekretów, deterministyczny UTC / Europe/Warsaw.
 */

export const ORGANIZER_YEAR = 2027;
export const ORGANIZER_TOTAL_DAYS = 365;
export const ORGANIZER_TOTAL_CHAPTERS = 1189;

export const MONTH_NAMES_PL = Object.freeze([
  'Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec',
  'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'
]);

export const MONTH_NAMES_GENITIVE_PL = Object.freeze([
  'stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca',
  'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'
]);

export const WEEKDAY_NAMES_PL = Object.freeze([
  'Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'
]);

export const WEEKDAY_SHORT_SUN_FIRST = Object.freeze(['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So']);

export const HABIT_LABELS = Object.freeze([
  'Modlitwa',
  'Czytanie Biblii',
  'Czas dla rodziny',
  'Pomoc bliźniemu',
  'Aktywność fizyczna',
  'Dziękczynienie'
]);

export const ANNUAL_GOAL_FIELDS = Object.freeze([
  { key: 'faith_god', label: 'Wiara i relacja z Bogiem' },
  { key: 'family_relations', label: 'Rodzina i relacje' },
  { key: 'character_health', label: 'Charakter i zdrowie' },
  { key: 'work_finance', label: 'Praca i finanse' },
  { key: 'mission_service', label: 'Misja i służba' },
  { key: 'thanksgiving', label: 'Za co chcę dziękować Bogu?' }
]);

export const MONTHLY_PLAN_FIELDS = Object.freeze([
  { key: 'plan_goals', label: 'Najważniejsze cele miesiąca' },
  { key: 'plan_prayer_service', label: 'Modlitwa i służba' },
  { key: 'plan_important_dates', label: 'Ważne daty i zobowiązania' }
]);

export function getMonthlyReflectionQuestions(edition = 'neutral') {
  const serviceQuestion = edition === 'kobieta'
    ? 'Jak służyłam innym?'
    : edition === 'mezczyzna'
      ? 'Jak służyłem innym?'
      : 'Jak służyłem / służyłam innym?';
  return [
    { key: 'summary_thanks', label: 'Za co dziękuję Bogu?' },
    { key: 'summary_word', label: 'Czego nauczyło mnie Słowo Boże?' },
    { key: 'summary_relations', label: 'Jak rozwijały się moje relacje?' },
    { key: 'summary_service', label: serviceQuestion },
    { key: 'summary_next_month', label: 'Co chcę zmienić w kolejnym miesiącu?' }
  ];
}

// 66 ksiąg kanonu biblijnego (39 ST + 27 NT) z kodami OSIS dla /mojabiblia?book=...&chapter=...
export const BIBLE_BOOKS_2027 = Object.freeze([
  ['Rodzaju', 50, 'GEN'],
  ['Wyjścia', 40, 'EXO'],
  ['Kapłańska', 27, 'LEV'],
  ['Liczb', 36, 'NUM'],
  ['Powtórzonego Prawa', 34, 'DEU'],
  ['Jozuego', 24, 'JOS'],
  ['Sędziów', 21, 'JDG'],
  ['Rut', 4, 'RUT'],
  ['Pierwsza Samuela', 31, '1SA'],
  ['Druga Samuela', 24, '2SA'],
  ['Pierwsza Królewska', 22, '1KI'],
  ['Druga Królewska', 25, '2KI'],
  ['Pierwsza Kronik', 29, '1CH'],
  ['Druga Kronik', 36, '2CH'],
  ['Ezdrasza', 10, 'EZR'],
  ['Nehemiasza', 13, 'NEH'],
  ['Estery', 10, 'EST'],
  ['Hioba', 42, 'JOB'],
  ['Psalmów', 150, 'PSA'],
  ['Przysłów', 31, 'PRO'],
  ['Koheleta', 12, 'ECC'],
  ['Pieśń nad Pieśniami', 8, 'SNG'],
  ['Izajasza', 66, 'ISA'],
  ['Jeremiasza', 52, 'JER'],
  ['Lamentacje', 5, 'LAM'],
  ['Ezechiela', 48, 'EZK'],
  ['Daniela', 12, 'DAN'],
  ['Ozeasza', 14, 'HOS'],
  ['Joela', 3, 'JOL'],
  ['Amosa', 9, 'AMO'],
  ['Abdiasza', 1, 'OBA'],
  ['Jonasza', 4, 'JON'],
  ['Micheasza', 7, 'MIC'],
  ['Nahuma', 3, 'NAM'],
  ['Habakuka', 3, 'HAB'],
  ['Sofoniasza', 3, 'ZEP'],
  ['Aggeusza', 2, 'HAG'],
  ['Zachariasza', 14, 'ZEC'],
  ['Malachiasza', 4, 'MAL'],
  ['Ewangelia Mateusza', 28, 'MAT'],
  ['Ewangelia Marka', 16, 'MRK'],
  ['Ewangelia Łukasza', 24, 'LUK'],
  ['Ewangelia Jana', 21, 'JHN'],
  ['Dzieje Apostolskie', 28, 'ACT'],
  ['List do Rzymian', 16, 'ROM'],
  ['Pierwszy List do Koryntian', 16, '1CO'],
  ['Drugi List do Koryntian', 13, '2CO'],
  ['List do Galatów', 6, 'GAL'],
  ['List do Efezjan', 6, 'EPH'],
  ['List do Filipian', 4, 'PHP'],
  ['List do Kolosan', 4, 'COL'],
  ['Pierwszy List do Tesaloniczan', 5, '1TH'],
  ['Drugi List do Tesaloniczan', 3, '2TH'],
  ['Pierwszy List do Tymoteusza', 6, '1TI'],
  ['Drugi List do Tymoteusza', 4, '2TI'],
  ['List do Tytusa', 3, 'TIT'],
  ['List do Filemona', 1, 'PHM'],
  ['List do Hebrajczyków', 13, 'HEB'],
  ['List Jakuba', 5, 'JAS'],
  ['Pierwszy List Piotra', 5, '1PE'],
  ['Drugi List Piotra', 3, '2PE'],
  ['Pierwszy List Jana', 5, '1JN'],
  ['Drugi List Jana', 1, '2JN'],
  ['Trzeci List Jana', 1, '3JN'],
  ['List Judy', 1, 'JUD'],
  ['Apokalipsa Jana', 22, 'REV']
]);

function formatBookDisplayName(rawName, index) {
  if (index < 39 && rawName !== 'Pieśń nad Pieśniami' && rawName !== 'Lamentacje') {
    return `Księga ${rawName}`;
  }
  return rawName;
}

export const ALL_BIBLE_CHAPTERS = Object.freeze(
  BIBLE_BOOKS_2027.flatMap(([rawName, count, osis], idx) => {
    const displayBook = formatBookDisplayName(rawName, idx);
    const out = [];
    for (let ch = 1; ch <= count; ch++) {
      out.push({ bookIndex: idx, book: displayBook, osis, chapter: ch });
    }
    return out;
  })
);

export function isValidOrganizerDate(dateStr) {
  if (typeof dateStr !== 'string') return false;
  const m = /^(2026|2027)-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.exec(dateStr);
  if (!m) return false;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (year === 2026 && month !== 12) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day
  );
}

export function isValidOrganizerMonth(monthStr) {
  return typeof monthStr === 'string' && /^(2026-12|2027-(0[1-9]|1[0-2]))$/.test(monthStr);
}

export function isJanuary2027(dateStr) {
  return isValidOrganizerDate(dateStr) && dateStr.startsWith('2027-01-');
}

export function isJanuaryMonth2027(monthStr) {
  return monthStr === '2027-01';
}

export function isOpenFreeOrganizerDate(dateStr) {
  return isValidOrganizerDate(dateStr) && (dateStr.startsWith('2026-12-') || dateStr.startsWith('2027-01-'));
}

export function isOpenFreeOrganizerMonth(monthStr) {
  return monthStr === '2026-12' || monthStr === '2027-01';
}

export function getDaysInMonthForYear(year, monthIndexZeroBased) {
  if (!Number.isInteger(year) || !Number.isInteger(monthIndexZeroBased) || monthIndexZeroBased < 0 || monthIndexZeroBased > 11) {
    return 0;
  }
  return new Date(Date.UTC(year, monthIndexZeroBased + 1, 0)).getUTCDate();
}

export function getMonthFirstWeekdayForYear(year, monthIndexZeroBased) {
  if (!Number.isInteger(year) || !Number.isInteger(monthIndexZeroBased) || monthIndexZeroBased < 0 || monthIndexZeroBased > 11) {
    return 0;
  }
  return new Date(Date.UTC(year, monthIndexZeroBased, 1)).getUTCDay();
}

export function formatOrganizerDateForYear(year, monthOneBased, dayOfMonth) {
  return `${year}-${String(monthOneBased).padStart(2, '0')}-${String(dayOfMonth).padStart(2, '0')}`;
}

export const ORGANIZER_MONTHS_LIST = Object.freeze([
  { year: 2026, monthIndex: 11, key: '2026-12', label: 'Grudzień 2026', openFree: true },
  ...MONTH_NAMES_PL.map((name, idx) => ({
    year: 2027,
    monthIndex: idx,
    key: `2027-${String(idx + 1).padStart(2, '0')}`,
    label: `${name} 2027`,
    openFree: idx === 0
  }))
]);

export function getDaysInMonth2027(monthIndexZeroBased) {
  return getDaysInMonthForYear(2027, monthIndexZeroBased);
}

export function getMonthFirstWeekdaySunFirst(monthIndexZeroBased) {
  return getMonthFirstWeekdayForYear(2027, monthIndexZeroBased);
}

export function formatOrganizerDate(monthOneBased, dayOfMonth) {
  return formatOrganizerDateForYear(2027, monthOneBased, dayOfMonth);
}

export function parseOrganizerDate(dateStr) {
  if (!isValidOrganizerDate(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d));
  const startUtc = Date.UTC(y, 0, 1);
  const dayIndex = Math.round((utc.getTime() - startUtc) / 86400000);
  const weekday = utc.getUTCDay();
  return {
    dateStr,
    year: y,
    month: m,
    monthIndex: m - 1,
    monthKey: `${y}-${String(m).padStart(2, '0')}`,
    day: d,
    dayIndex,
    dayNumber: dayIndex + 1,
    weekday,
    weekdayName: WEEKDAY_NAMES_PL[weekday],
    formattedPl: `${WEEKDAY_NAMES_PL[weekday].toLowerCase()}, ${d} ${MONTH_NAMES_GENITIVE_PL[m - 1]} ${y}`,
    formattedShortPl: `${d} ${MONTH_NAMES_GENITIVE_PL[m - 1]}`
  };
}

export function getDayIndex2027(dateStr) {
  const parsed = parseOrganizerDate(dateStr);
  return parsed ? parsed.dayIndex : -1;
}

export function getDateFromDayIndex2027(index) {
  if (!Number.isInteger(index) || index < 0 || index >= ORGANIZER_TOTAL_DAYS) return null;
  const utc = new Date(Date.UTC(2027, 0, 1 + index));
  return formatOrganizerDate(utc.getUTCMonth() + 1, utc.getUTCDate());
}

export function getDailyBiblePlanSlice(dayIndexOrDate) {
  let index = typeof dayIndexOrDate === 'number' ? dayIndexOrDate : getDayIndex2027(dayIndexOrDate);
  if (!Number.isInteger(index) || index < 0 || index >= ORGANIZER_TOTAL_DAYS) {
    return null;
  }
  const total = ALL_BIBLE_CHAPTERS.length;
  const startIdx = Math.floor((index * total) / ORGANIZER_TOTAL_DAYS);
  const endIdx = Math.floor(((index + 1) * total) / ORGANIZER_TOTAL_DAYS);
  const slice = ALL_BIBLE_CHAPTERS.slice(startIdx, endIdx);
  const groups = [];
  for (const c of slice) {
    const last = groups[groups.length - 1];
    if (last && last.book === c.book) {
      last.end = c.chapter;
    } else {
      groups.push({ book: c.book, osis: c.osis, start: c.chapter, end: c.chapter });
    }
  }
  const text = groups
    .map((g) => `${g.book} ${g.start}${g.end === g.start ? '' : `–${g.end}`}`)
    .join(' • ');
  const first = groups[0] || { osis: 'GEN', start: 1 };
  return {
    dayIndex: index,
    dayNumber: index + 1,
    chaptersCount: slice.length,
    groups,
    text,
    mojaBibliaUrl: `https://polskieradio.cc/mojabiblia?book=${encodeURIComponent(first.osis)}&chapter=${first.start}`,
    audioBibleUrl: 'https://polskieradio.cc/audiobible/',
    bibliaAudioPlUrl: 'https://polskieradio.cc/biblia-audio'
  };
}

export function getSabbathNotice(dateStr) {
  const parsed = parseOrganizerDate(dateStr);
  if (!parsed) return '';
  if (parsed.weekday === 5) {
    return 'Piątek – przygotowanie do szabatu, rozpoczynającego się o zachodzie słońca.';
  }
  if (parsed.weekday === 6) {
    return 'Sobota – szabat do zachodu słońca.';
  }
  return '';
}

export function getWarsawClockInfo(nowMs = Date.now()) {
  const dt = new Date(nowMs);
  const datePart = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Warsaw',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(dt);
  const parts = new Intl.DateTimeFormat('pl-PL', {
    timeZone: 'Europe/Warsaw',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).formatToParts(dt);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '12');
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  const timeText = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const greeting =
    hour < 5 ? 'Spokojnej nocy.' :
      hour < 12 ? 'Dzień dobry.' :
        hour < 18 ? 'Dobrego popołudnia.' : 'Dobry wieczór.';
  const dateLabel = new Intl.DateTimeFormat('pl-PL', {
    timeZone: 'Europe/Warsaw',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(dt);
  return {
    dateStr: datePart,
    hour,
    minute,
    timeText,
    greeting,
    dateLabel
  };
}

export function getInitialOrganizerDate(nowMs = Date.now()) {
  const { dateStr } = getWarsawClockInfo(nowMs);
  return isValidOrganizerDate(dateStr) ? dateStr : '2027-01-01';
}

// 7 dorocznych świąt biblijnych z 3 Mojż. (Kpł 23) na rok 2027 (kalendarz 5787/5788; dzień biblijny od zachodu słońca).
export const BIBLICAL_FEASTS_2027 = Object.freeze([
  {
    id: 'pascha',
    startDate: '2027-04-21',
    endDate: '2027-04-21',
    hebrewDate: {
      pl: '14 Nisan 5787 (od zachodu słońca)',
      en: 'Nisan 14, 5787 (begins at sunset)',
      de: '14. Nisan 5787 (ab Sonnenuntergang)'
    },
    ref: '3 Mojż. 23:5 • 1 Kor 5:7',
    title: {
      pl: 'Pascha Pana (Pesach)',
      en: 'Passover of the LORD',
      de: 'Passah des HERRN'
    },
    verseUbg: '„Chrystus bowiem, nasza Pascha, został ofiarowany za nas.” (1 Kor 5:7, UBG)',
    meaning: {
      pl: 'Wskazuje na doskonałą ofiarę Jezusa Chrystusa, Baranka Bożego, który swoją krwią wyzwala z niewoli grzechu i śmierci.',
      en: 'Points to the perfect sacrifice of Jesus Christ, the Lamb of God, whose blood delivers us from sin and death.',
      de: 'Weist auf das vollkommene Opfer Jesu Christi hin, des Lammes Gottes, das uns durch sein Blut von Sünde und Tod erlöst.'
    }
  },
  {
    id: 'prasniki',
    startDate: '2027-04-22',
    endDate: '2027-04-28',
    hebrewDate: {
      pl: '15–21 Nisan 5787 (7 dni)',
      en: 'Nisan 15–21, 5787 (7 days)',
      de: '15.–21. Nisan 5787 (7 Tage)'
    },
    ref: '3 Mojż. 23:6 • 1 Kor 5:7',
    title: {
      pl: 'Święto Przaśników',
      en: 'Feast of Unleavened Bread',
      de: 'Fest der ungesäuerten Brote'
    },
    verseUbg: '„Usuńcie więc stary zakwas, abyście byli nowym ciastem, jako że jesteście przaśni.” (1 Kor 5:7, UBG)',
    meaning: {
      pl: 'Przypomina o bezgrzesznym życiu Chrystusa i wezwaniu do czystości serca bez zakwasu obłudy oraz grzechu.',
      en: 'Reminds us of Christ’s sinless life and our calling to walk in sincerity and truth, purged from old leaven.',
      de: 'Erinnert an Christi sündloses Leben und unseren Ruf zu Reinheit und Wahrheit ohne den alten Sauerteig.'
    }
  },
  {
    id: 'pierwociny',
    startDate: '2027-04-23',
    endDate: '2027-04-23',
    hebrewDate: {
      pl: '16 Nisan 5787 (nazajutrz po szabacie)',
      en: 'Nisan 16, 5787 (day after the Sabbath)',
      de: '16. Nisan 5787 (Tag nach dem Sabbat)'
    },
    ref: '3 Mojż. 23:10–11 • 1 Kor 15:20',
    title: {
      pl: 'Święto Pierwocin',
      en: 'Feast of Firstfruits',
      de: 'Fest der Erstlingsfrucht'
    },
    verseUbg: '„Tymczasem jednak Chrystus został wskrzeszony z martwych i stał się pierwszym plonem tych, którzy zasnęli.” (1 Kor 15:20, UBG)',
    meaning: {
      pl: 'Proroczy obraz zmartwychwstania Jezusa Chrystusa jako pierwszego plonu i gwarancji naszego zmartwychwstania.',
      en: 'Prophetic shadow of the resurrection of Jesus Christ as the Firstfruits and guarantee of believers’ resurrection.',
      de: 'Prophetisches Bild der Auferstehung Jesu Christi als Erstling und Bürgschaft für unsere eigene Auferstehung.'
    }
  },
  {
    id: 'piecdziesiatnica',
    startDate: '2027-06-11',
    endDate: '2027-06-11',
    hebrewDate: {
      pl: '6 Siwan 5787 (Szawuot)',
      en: 'Sivan 6, 5787 (Shavuot / Weeks)',
      de: '6. Siwan 5787 (Schawuot / Wochenfest)'
    },
    ref: '3 Mojż. 23:16 • Dz 2:1',
    title: {
      pl: 'Święto Tygodni (Pięćdziesiątnica)',
      en: 'Feast of Weeks (Pentecost)',
      de: 'Wochenfest (Pfingsten)'
    },
    verseUbg: '„A gdy nadszedł dzień Pięćdziesiątnicy, wszyscy byli jednomyślnie na tym samym miejscu.” (Dz 2:1, UBG)',
    meaning: {
      pl: 'Wskazuje na zesłanie Ducha Świętego, zapisanie Prawa Bożego w sercach wierzących i duchowe żniwo Ewangelii.',
      en: 'Points to the outpouring of the Holy Spirit, God’s law written on the heart, and the spiritual harvest of the Gospel.',
      de: 'Weist auf die Ausgießung des Heiligen Geistes, das ins Herz geschriebene Gesetz Gottes und die Ernte des Evangeliums hin.'
    }
  },
  {
    id: 'traby',
    startDate: '2027-10-02',
    endDate: '2027-10-02',
    hebrewDate: {
      pl: '1 Tiszri 5788 (od zachodu słońca 1 X)',
      en: 'Tishri 1, 5788 (begins sunset Oct 1)',
      de: '1. Tischri 5788 (ab Sonnenuntergang 1.10.)'
    },
    ref: '3 Mojż. 23:24 • 1 Tes 4:16',
    title: {
      pl: 'Święto Trąb',
      en: 'Feast of Trumpets',
      de: 'Posaunenfest'
    },
    verseUbg: '„Gdyż sam Pan z okrzykiem, z głosem archanioła i dźwiękiem trąby Bożej zstąpi z nieba, a zmarli w Chrystusie powstaną pierwsi.” (1 Tes 4:16, UBG)',
    meaning: {
      pl: 'Wezwanie do przebudzenia duchowego, pokuty i gotowości na powtórne przyjście Pana Jezusa w chwale.',
      en: 'Calls believers to spiritual awakening, repentance, and readiness for the glorious return of the Lord Jesus.',
      de: 'Ruft zur geistlichen Wachsamkeit, Buße und Bereitschaft für die herrliche Wiederkunft Jesu Christi auf.'
    }
  },
  {
    id: 'pojednanie',
    startDate: '2027-10-11',
    endDate: '2027-10-11',
    hebrewDate: {
      pl: '10 Tiszri 5788 (od zachodu słońca 10 X)',
      en: 'Tishri 10, 5788 (begins sunset Oct 10)',
      de: '10. Tischri 5788 (ab Sonnenuntergang 10.10.)'
    },
    ref: '3 Mojż. 23:27 • Hebr 9:12',
    title: {
      pl: 'Dzień Pojednania (Jom Kippur)',
      en: 'Day of Atonement (Yom Kippur)',
      de: 'Versöhnungstag (Jom Kippur)'
    },
    verseUbg: '„Ani nie przez krew kozłów i cieląt, ale przez własną krew wszedł raz do Miejsca Najświętszego, zdobywszy wieczne odkupienie.” (Hebr 9:12, UBG)',
    meaning: {
      pl: 'Obraz posługi Chrystusa jako naszego Arcykapłana, ostatecznego oczyszczenia z grzechu i sądu w niebiańskiej świątyni.',
      en: 'Portrays Christ our High Priest entering the Most Holy Place, final cleansing from sin, and the heavenly judgment.',
      de: 'Zeigt Christus als unseren Hohenpriester im Allerheiligsten, die endgültige Reinigung und das himmlische Gericht.'
    }
  },
  {
    id: 'namioty',
    startDate: '2027-10-16',
    endDate: '2027-10-23',
    hebrewDate: {
      pl: '15–22 Tiszri 5788 (Sukkot + 8. dzień)',
      en: 'Tishri 15–22, 5788 (Sukkot + 8th Day)',
      de: '15.–22. Tischri 5788 (Sukkot + 8. Tag)'
    },
    ref: '3 Mojż. 23:34–36 • Obj 21:3',
    title: {
      pl: 'Święto Namiotów (Szałasów)',
      en: 'Feast of Tabernacles (Sukkot)',
      de: 'Laubhüttenfest (Sukkot)'
    },
    verseUbg: '„Oto przybytek Boga jest z ludźmi i będzie mieszkał z nimi. Oni będą jego ludem, a sam Bóg będzie z nimi i będzie ich Bogiem.” (Obj 21:3, UBG)',
    meaning: {
      pl: 'Radosne dziękczynienie za Bożą opiekę w wędrówce życia oraz zapowiedź wiecznego zamieszkania Boga ze zbawionymi na odnowionej ziemi.',
      en: 'Joyful thanksgiving for God’s faithfulness in our pilgrimage and a foretaste of God dwelling forever with His redeemed.',
      de: 'Freudiger Dank für Gottes Bewahrung auf dem Lebensweg und Ausblick auf Seine ewige Gemeinschaft mit den Erlösten.'
    }
  }
]);

export const BIBLICAL_FEASTS_DOCTRINE_NOTE = Object.freeze({
  pl: 'Doroczne święta z 3 Mojż. 23 wskazują proroczo na plan zbawienia w Jezusie — „Są to cienie rzeczy przyszłych, ciało zaś jest Chrystusa” (Kol 2:17, UBG). Należy je odróżnić od cotygodniowego siódmego dnia — Szabatu z Dekalogu.',
  en: 'The annual feasts in Leviticus 23 prophetically point to salvation in Jesus — “Which are a shadow of things to come; but the body is of Christ” (Col 2:17). They are distinct from the weekly seventh-day Sabbath of the Decalogue.',
  de: 'Die jährlichen Feste aus 3. Mose 23 weisen prophetisch auf das Heil in Jesus hin — „die ein Schatten der zukünftigen Dinge sind; aber der Leib ist Christus“ (Kol 2,17). Sie unterscheiden sich vom wöchentlichen Sabbat der Zehn Gebote.'
});

export function getBiblicalFeastsForDate(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return [];
  return BIBLICAL_FEASTS_2027.filter((f) => dateStr >= f.startDate && dateStr <= f.endDate);
}

export function verifyBiblePlanIntegrity() {
  const booksCount = BIBLE_BOOKS_2027.length;
  const chaptersTotal = ALL_BIBLE_CHAPTERS.length;
  const covered = [];
  for (let i = 0; i < ORGANIZER_TOTAL_DAYS; i++) {
    const startIdx = Math.floor((i * chaptersTotal) / ORGANIZER_TOTAL_DAYS);
    const endIdx = Math.floor(((i + 1) * chaptersTotal) / ORGANIZER_TOTAL_DAYS);
    for (let k = startIdx; k < endIdx; k++) {
      covered.push(k);
    }
  }
  const uniqueCovered = new Set(covered);
  const sequential = covered.length === chaptersTotal && uniqueCovered.size === chaptersTotal &&
    covered.every((v, idx) => v === idx);

  let calendarCount = 0;
  for (let m = 0; m < 12; m++) {
    calendarCount += getDaysInMonth2027(m);
  }
  return {
    booksCount,
    chaptersTotal,
    daysTotal: calendarCount,
    is2027NonLeap: calendarCount === 365 && getDaysInMonth2027(1) === 28,
    sequential1189Coverage: sequential
  };
}
