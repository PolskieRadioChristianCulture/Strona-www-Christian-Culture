#!/usr/bin/env node
/**
 * GENERATOR DEDYKOWANYCH GRAFIK TEMATYCZNYCH DLA WERSETU DNIA (EkoCC @777)
 *
 * Dyrektywa Dowódcy (14.11.2026):
 * „Każdy werset dnia opublikowany czy to na platformie X, czy na WhatsAppie,
 *  czy na Facebooku musi mieć własną wygenerowaną tematyczną grafikę, a nie
 *  przypadkową, tak jak teraz, że mamy werset biblijny i zdjęcie, grafikę
 *  piosenkarza na scenie. To absolutnie nieadekwatne. Zapisz to w automatyzacji
 *  i aktualizuj natychmiast.”
 *
 * Działanie:
 * 1. Analizuje treść wersetu, referencję biblijną i temat duchowy.
 * 2. Dobiera semantycznie adekwatną biblijną scenę malarską z kanonu CC
 *    (zero przypadkowych zdjęć koncertowych, muzycznych, świeckich czy portretów).
 * 3. Komponuje w jakości HD (1280x720) dedykowaną kartę graficzną Wersetu Dnia
 *    z podwójną złotą ramą (#C4A35A), symbolem tematycznym, pełnym tekstem
 *    wersetu UBG oraz referencją biblijną.
 * 4. Zapisuje plik w `images/werset-dnia/generated/werset-<slug>.jpg` oraz
 *    synchronizuje do `.pages-release` i repozytorium `LUMINA`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT = path.resolve(__dirname, '..');
const LUMINA_MIRROR_ROOT = 'C:/Users/czark/Desktop/@ICC/LUMINA';

/**
 * Bezwzględna czarna lista grafik, które NIGDY nie mogą pojawić się przy Wersecie Dnia
 */
export const FORBIDDEN_VERSE_IMAGE_PATTERNS = [
  /gerald-welch/i,
  /chan-muzyka/i,
  /popular-muzyka/i,
  /art-worship/i,
  /ark-of-fire/i,
  /wspieramto-banner/i,
  /topten/i,
  /cclite/i,
  /heatfix/i,
  /murawski/i,
  /avatar_/i,
  /cezary-hero/i,
  /wioletta-og/i,
  /em-cezary/i,
  /ccn-news-official-badge/i,
  /skin-earth/i,
  /ambient_hero/i
];

export function isForbiddenVerseImage(imagePathOrUrl = '') {
  if (!imagePathOrUrl) return true;
  const s = String(imagePathOrUrl);
  return FORBIDDEN_VERSE_IMAGE_PATTERNS.some((re) => re.test(s));
}

/**
 * Katalog 20 biblijnych scen tematycznych dopasowywanych semantycznie do treści wersetu
 */
const BIBLICAL_THEMATIC_SCENES = [
  {
    id: 'swiatlo_slowa',
    badge: 'ŚWIATŁO SŁOWA BOŻEGO',
    icon: 'book',
    accent: '#E5C158',
    tintTop: '#0B132B',
    tintBottom: '#1C1408',
    keywords: [
      'słow', 'oświec', 'pochodni', 'światłem na mojej ścieżce', 'zrozumien',
      'prostaczk', 'psalm 119', 'pismo', 'natchnion', 'naucz', 'mądroś', 'rozważ'
    ],
    backgrounds: [
      'images/player/sidebar-verse-bg.jpg',
      'images/academy/daily/kc_day_34_plonacy_krzak_horeb.jpg',
      'images/news/art-dekalog-dziesiec-przykazan-wujek.jpg'
    ]
  },
  {
    id: 'twierdza_tarcza_ochrona',
    badge: 'BÓG NASZĄ TWIERDZĄ I TARCZĄ',
    icon: 'shield',
    accent: '#D4AF37',
    tintTop: '#081826',
    tintBottom: '#0A0F1D',
    keywords: [
      'twierdz', 'tarcz', 'ucieczk', 'schronien', 'obron', 'chroni',
      'nie bój się', 'nie lękaj', 'będzie za was walczył', 'psalm 46', 'psalm 91', 'psalm 119:114'
    ],
    backgrounds: [
      'images/academy/daily/kc_day_37_obietnice_odkupienia_ramie_pana.jpg',
      'images/academy/daily/kc_day_06_ark_flood_noah.jpg',
      'images/news/art-rodzina-chrzescijanski-dom-twierdza-pokoju.jpg'
    ]
  },
  {
    id: 'gwiazdy_obietnica_wiara',
    badge: 'BOŻE PRZYMIERZE I OBIETNICA',
    icon: 'star',
    accent: '#F0C96B',
    tintTop: '#070B1E',
    tintBottom: '#121830',
    keywords: [
      'gwiazd', 'nieb', 'policz', 'potomstw', 'abram', 'abraham',
      'obietnic', 'wiara jest podstawą', 'hebrajczyków 11', 'rdz 15', 'rodzaju 15'
    ],
    backgrounds: [
      'images/academy/daily/kc_day_11_abram_gwiazdy.jpg',
      'images/news/art-rdz15-abram-gwiazdy.jpg',
      'images/academy/daily/kc_day_15_isaac_obietnica.jpg'
    ]
  },
  {
    id: 'zbawienie_odkupienie_krzyz',
    badge: 'ZBAWIENIE I ŁASKA W CHRYSTUSIE',
    icon: 'cross',
    accent: '#E2B857',
    tintTop: '#1A0B0E',
    tintBottom: '#0D0914',
    keywords: [
      'umiłował świat', 'jednorodzonego syna', 'życie wieczne', 'zbawien', 'zbawieni',
      'krew', 'baranek', 'krzyż', 'odkupien', 'grzech', 'jana 3:16', 'efezjan 2'
    ],
    backgrounds: [
      'images/academy/daily/kc_day_42_swieto_paschy_krew_baranka.jpg',
      'images/academy/daily/kc_day_16_baranek_moria.jpg',
      'images/news/art-czy-jezus-naprawde-byl-bogiem-biblijne-dowody.jpg'
    ]
  },
  {
    id: 'prowadzenie_droga_sciezki',
    badge: 'BOŻE PROWADZENIE NA KAŻDYM KROKU',
    icon: 'compass',
    accent: '#DFAF4B',
    tintTop: '#0E1726',
    tintBottom: '#1B140B',
    keywords: [
      'ścieżk', 'drog', 'prostować', 'ufaj panu', 'prowadz', 'krok',
      'dokądkolwiek pójdziesz', 'słup', 'przysłów 3', 'przysłów 16', 'jozuego 1'
    ],
    backgrounds: [
      'images/academy/daily/kc_day_09_abram_calling.jpg',
      'images/academy/daily/kc_day_29_bog_prowadzi_swoj_lud_do_egiptu.jpg',
      'images/academy/daily/kc_day_20_drabina_jakuba.jpg'
    ]
  },
  {
    id: 'pustynia_bog_widzi_woda',
    badge: 'BÓG, KTÓRY WIDZI I POKRZEPIA',
    icon: 'water',
    accent: '#D9B36C',
    tintTop: '#1B150E',
    tintBottom: '#0C161E',
    keywords: [
      'widzi mnie', 'który mnie widzi', 'hagar', 'pustyn', 'pragn',
      'wod', 'źródł', 'strumie', 'łz', 'samotn', 'rdz 16', 'rodzaju 16'
    ],
    backgrounds: [
      'images/academy/daily/kc_day_12_hagar_pustynia.jpg',
      'images/news/art-rdz16-17-hagar-el-roi.jpg',
      'images/academy/daily/kc_day_33_ocalenie_mojzesza_nil_madian.jpg'
    ]
  },
  {
    id: 'pasterz_pokoj_odpoczynek',
    badge: 'DOBRY PASTERZ I BOŻY POKÓJ',
    icon: 'olive',
    accent: '#D5B869',
    tintTop: '#0A1917',
    tintBottom: '#0B121C',
    keywords: [
      'pasterz', 'niczego mi nie zabraknie', 'odpoczynek', 'spracowani',
      'obciążeni', 'ukojen', 'pokój', 'zielon', 'psalm 23', 'mateusza 11:28'
    ],
    backgrounds: [
      'images/academy/daily/kc_day_02_eden.jpg',
      'images/academy/daily/kc_day_07_rainbow_covenant.jpg',
      'images/academy/daily/kc_day_46_manna_z_nieba_chleb_zycia.jpg'
    ]
  },
  {
    id: 'modlitwa_wstawiennictwo',
    badge: 'MODLITWA I BLISKOŚĆ BOGA',
    icon: 'flame',
    accent: '#E4BD63',
    tintTop: '#0F1329',
    tintBottom: '#1A110B',
    keywords: [
      'modl', 'módlcie', 'wołaj', 'odpowiem ci', 'wysłuch', 'proście',
      'szukajcie', 'kołaczcie', 'sędzia całej ziemi', 'jeremiasza 33', 'jakuba 5', 'rdz 18'
    ],
    backgrounds: [
      'images/academy/daily/kc_day_20_drabina_jakuba.jpg',
      'images/news/art-rdz18-mamre-wstawiennictwo.jpg',
      'images/academy/daily/kc_day_13_mamre_goscie.jpg'
    ]
  },
  {
    id: 'opatrznosc_dobro_nadzieja',
    badge: 'BOŻA OPATRZNOŚĆ I NADZIEJA',
    icon: 'sun',
    accent: '#E5BE5C',
    tintTop: '#101828',
    tintBottom: '#1C150A',
    keywords: [
      'współdziała dla dobra', 'obrócił to w dobro', 'myśli o pokoju',
      'przyszłoś', 'nadziej', 'oczekujecie', 'rzymian 8:28', 'jeremiasza 29:11', 'rdz 50:20'
    ],
    backgrounds: [
      'images/academy/daily/kc_day_31_bog_obrocil_to_w_dobro.jpg',
      'images/news/art-z-biblia-za-pan-brat-dzien-31-bog-obrocil-to-w-dobro.jpg',
      'images/academy/daily/kc_day_26_jozef_od_wiezienia_do_palacu.jpg'
    ]
  },
  {
    id: 'milosc_przebaczenie_jednosci',
    badge: 'MIŁOŚĆ, PRZEBACZENIE I POKÓJ',
    icon: 'heart',
    accent: '#E3B963',
    tintTop: '#19111B',
    tintBottom: '#0E1322',
    keywords: [
      'miłość jest cierpliwa', 'największa jest miłość', 'przebacz', 'pojednan',
      'owocem zaś ducha', 'życzliw', 'łagodn', 'koryntian 13', 'galacjan 5', 'kolosan 3'
    ],
    backgrounds: [
      'images/academy/daily/kc_day_28_ja_jestem_jozef_przebaczenie_zamiast_zemsty.jpg',
      'images/academy/daily/kc_day_23_pojednanie_i_powrot_do_betel.jpg',
      'images/news/art-bog-jest-miloscia.jpg'
    ]
  },
  {
    id: 'moc_zwyciestwo_odwaga',
    badge: 'MOC I ZWYCIĘSTWO W PANU',
    icon: 'crown',
    accent: '#E8C25A',
    tintTop: '#131629',
    tintBottom: '#1D1409',
    keywords: [
      'wszystko mogę', 'umacnia', 'nowych sił', 'skrzydłach jak orły', 'ducha bojaźni',
      'mocy i miłości', 'bądźcie mężni', 'zwycię', 'filipian 4:13', 'izajasza 40:31', 'tymoteusza 1:7',
      'upada siedem razy', 'znowu powstaje', 'przysłów 24:16'
    ],
    backgrounds: [
      'images/academy/daily/kc_day_30_blogoslawienstwo_obietnica_i_lew_z_judy.jpg',
      'images/academy/daily/kc_day_22_jakub_walczy_z_bogiem_jabbok.jpg',
      'images/academy/daily/kc_day_35_laska_waz_horeb.jpg'
    ]
  },
  {
    id: 'prawo_szabat_przykazania',
    badge: 'BOŻE PRAWO I ŚWIĘTY ODPOCZYNEK',
    icon: 'tablets',
    accent: '#DCAE4B',
    tintTop: '#15120C',
    tintBottom: '#0B111E',
    keywords: [
      'szabat', 'siódmy dzień', 'przykazan', 'dekalog', 'święcić',
      'wj 20', 'wyjścia 20', 'sprawiedliw'
    ],
    backgrounds: [
      'images/news/art-dekalog-dziesiec-przykazan-wujek.jpg',
      'images/academy/daily/kc_day_46_manna_z_nieba_chleb_zycia.jpg',
      'images/academy/daily/kc_day_01_creation.jpg'
    ]
  },
  {
    id: 'uwielbienie_wdziecznosc_radosc',
    badge: 'CHWAŁA I WDZIĘCZNOŚĆ BOGU',
    icon: 'flame',
    accent: '#E7C260',
    tintTop: '#12182B',
    tintBottom: '#1B130B',
    keywords: [
      'błogosławił pana', 'chwała jego', 'śpiewaj', 'psalm', 'radoś',
      'dziękuj', 'wdzięcznoś', 'miłosierdzie', 'odnawia się każdego poranka', 'lamentacje 3'
    ],
    backgrounds: [
      'images/academy/daily/kc_day_45_piesn_zwyciestwa_miriam_mara.jpg',
      'images/academy/daily/kc_day_07_rainbow_covenant.jpg',
      'images/academy/daily/kc_day_01_creation.jpg'
    ]
  },
  {
    id: 'proroctwo_emmanuel_mesjasz',
    badge: 'PROROCTWO MESJAŃSKIE',
    icon: 'star',
    accent: '#E8C25A',
    tintTop: '#0A1224',
    tintBottom: '#161108',
    keywords: [
      'emmanuel', 'dziewica pocznie', 'panna pocznie', 'izajasza 7:14',
      'bóg z nami', 'mesjasz', 'izajasza 9', 'narodził się nam', 'da wam znak'
    ],
    backgrounds: [
      'images/player/sidebar-verse-bg.jpg',
      'images/academy/daily/kc_day_01_creation.jpg'
    ]
  },
  {
    id: 'stworzenie_majestat_boga',
    badge: 'MAJESTAT STWÓRCY I SŁOWO PANA',
    icon: 'sun',
    accent: '#DFB858',
    tintTop: '#081021',
    tintBottom: '#161109',
    keywords: [
      'stworz', 'początk', 'ziemi', 'światłoś', 'królestw', 'pan'
    ],
    backgrounds: [
      'images/academy/daily/kc_day_01_creation.jpg',
      'images/academy/daily/kc_day_34_plonacy_krzak_horeb.jpg',
      'images/academy/daily/kc_day_11_abram_gwiazdy.jpg'
    ]
  }
];

function hashString(str = '') {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

function slugify(str = '') {
  const map = {
    ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z',
    Ą: 'a', Ć: 'c', Ę: 'e', Ł: 'l', Ń: 'n', Ó: 'o', Ś: 's', Ź: 'z', Ż: 'z'
  };
  return String(str)
    .split('')
    .map((ch) => map[ch] || ch)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Parsuje wejściowy obiekt wersetu (z bazy 365 wersetów, z kandydata X/FB lub z zaczepki WhatsApp)
 */
export function normalizeVerseInput(input = {}, rootDir = DEFAULT_ROOT) {
  let day = input.day || null;
  const url = String(input.url || '');
  const dayMatch = url.match(/[?&]day=(\d+)/i);
  if (!day && dayMatch) {
    day = parseInt(dayMatch[1], 10);
  }

  // Jeśli mamy numer dnia z bazy 365 wersetów UBG, pobierz pełne kanoniczne dane
  if (day) {
    const versesPath = path.join(rootDir, 'data', 'werset_dnia_365_ubg.json');
    if (fs.existsSync(versesPath)) {
      try {
        const data = JSON.parse(fs.readFileSync(versesPath, 'utf8'));
        const found = (data.verses || []).find((v) => Number(v.day) === Number(day));
        if (found) {
          return {
            day: found.day,
            reference: found.reference,
            text: found.text,
            theme: found.theme || '',
            hook: found.hook || '',
            slug: `day-${String(found.day).padStart(3, '0')}-${slugify(found.reference)}`
          };
        }
      } catch (_) {}
    }
  }

  // Parsowanie z tekstu zaczepki WhatsApp lub kandydata X/FB
  const rawVerse = String(input.verse || input.lead || input.text || input.title || '').trim();
  const rawTitle = String(input.title || '').trim();

  // Wyciągnij referencję w nawiasie lub po myślniku, np. (Psalm 119:130, UBG) albo — Psalm 119:105 (UBG)
  let reference = input.reference || '';
  if (!reference) {
    const refParen = (rawTitle + ' ' + rawVerse).match(/\(([^()]+?\d+:\d+[^()]*)\)/);
    const refDash = rawVerse.match(/—\s*([^\n(]+?\d+:\d+[^\n]*)/);
    if (refParen) {
      reference = refParen[1].replace(/,?\s*UBG(-2025)?/i, '').trim();
    } else if (refDash) {
      reference = refDash[1].replace(/\(?UBG(-2025)?\)?/i, '').trim();
    }
  }
  if (!reference) reference = 'Pismo Święte (UBG)';

  // Wyciągnij sam tekst cytatu biblijnego
  let text = input.text || '';
  if (!text) {
    const quoteMatch = rawVerse.match(/„([^”]+)”/) || rawTitle.match(/„([^”]+)”/);
    if (quoteMatch) {
      text = quoteMatch[1].trim();
    } else {
      text = rawVerse
        .replace(/^Werset Dnia:\s*/i, '')
        .replace(/\([^)]*UBG[^)]*\)/gi, '')
        .replace(/—\s*[^\n]+$/, '')
        .replace(/^[„"']|[”"']$/g, '')
        .trim();
    }
  }

  const slugBase = day
    ? `day-${String(day).padStart(3, '0')}-${slugify(reference)}`
    : `${slugify(reference)}-${slugify(text.slice(0, 32)) || 'ubg'}`;

  return {
    day,
    reference,
    text,
    theme: input.theme || '',
    hook: input.hook || '',
    translation: input.translation || '',
    slug: slugBase
  };
}

/**
 * Dopasowuje scenę biblijną i motyw kolorystyczny do treści wersetu
 */
export function selectThematicScene(verseInfo, rootDir = DEFAULT_ROOT) {
  const haystack = `${verseInfo.reference} ${verseInfo.text} ${verseInfo.theme} ${verseInfo.hook}`.toLowerCase();

  let bestScene = BIBLICAL_THEMATIC_SCENES[0];
  let bestScore = -1;

  for (const scene of BIBLICAL_THEMATIC_SCENES) {
    let score = 0;
    for (const kw of scene.keywords) {
      if (haystack.includes(kw.toLowerCase())) {
        score += kw.length >= 8 ? 3 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestScene = scene;
    }
  }

  // Jeśli żaden słownik nie trafił bezpośrednio, użyj deterministycznego wyboru z kanonu biblijnego na bazie referencji
  const h = hashString(`${verseInfo.reference}|${verseInfo.text}`);
  if (bestScore <= 0) {
    bestScene = BIBLICAL_THEMATIC_SCENES[h % BIBLICAL_THEMATIC_SCENES.length];
  }

  // Wybierz istniejący plik tła z puli sceny
  const validBgs = bestScene.backgrounds
    .map((rel) => path.join(rootDir, rel))
    .filter((full) => fs.existsSync(full));

  let bgPath = validBgs.length > 0 ? validBgs[h % validBgs.length] : null;
  if (!bgPath) {
    const fallback = path.join(rootDir, 'images', 'player', 'sidebar-verse-bg.jpg');
    bgPath = fs.existsSync(fallback) ? fallback : null;
  }

  return {
    scene: bestScene,
    bgPath,
    hash: h
  };
}

/**
 * Łamie tekst wersetu na linie o wyważonej długości do eleganckiego składu SVG
 */
function wrapTextLines(text, maxCharsPerLine = 42, maxLines = 6) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if ((current + ' ' + word).length <= maxCharsPerLine) {
      current += ' ' + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);

  if (lines.length > maxLines) {
    const truncated = lines.slice(0, maxLines);
    truncated[maxLines - 1] = truncated[maxLines - 1].replace(/[,.!?;:]*$/, '') + '…';
    return truncated;
  }
  return lines;
}

/**
 * Zwraca wektorową ikonę tematyczną SVG (złoty ornament biblijny)
 */
function renderThematicIconSvg(iconType, accent = '#E5C158') {
  switch (iconType) {
    case 'shield':
      return `<path d="M640 82 L666 92 V114 C666 132 654 146 640 152 C626 146 614 132 614 114 V92 Z" fill="none" stroke="${accent}" stroke-width="2.5"/><path d="M640 96 V136 M626 114 H654" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/>`;
    case 'star':
      return `<polygon points="640,80 647,102 670,102 651,116 658,138 640,124 622,138 629,116 610,102 633,102" fill="none" stroke="${accent}" stroke-width="2.3"/>`;
    case 'cross':
      return `<path d="M640 78 V148 M618 102 H662" stroke="${accent}" stroke-width="3" stroke-linecap="round"/><circle cx="640" cy="102" r="14" fill="none" stroke="${accent}" stroke-width="1.5" stroke-opacity="0.6"/>`;
    case 'water':
      return `<path d="M640 82 C640 82 662 108 662 124 C662 137 652 146 640 146 C628 146 618 137 618 124 C618 108 640 82 640 82 Z" fill="none" stroke="${accent}" stroke-width="2.4"/>`;
    case 'sun':
      return `<circle cx="640" cy="114" r="16" fill="none" stroke="${accent}" stroke-width="2.4"/><path d="M640 84 V92 M640 136 V144 M610 114 H618 M662 114 H670 M619 93 L625 99 M655 129 L661 135 M661 93 L655 99 M625 129 L619 135" stroke="${accent}" stroke-width="2" stroke-linecap="round"/>`;
    case 'crown':
      return `<path d="M612 134 L618 96 L640 114 L662 96 L668 134 Z" fill="none" stroke="${accent}" stroke-width="2.4" stroke-linejoin="round"/>`;
    case 'heart':
      return `<path d="M640 142 C640 142 614 124 614 104 C614 93 623 86 632 86 C637 86 640 90 640 94 C640 90 643 86 648 86 C657 86 666 93 666 104 C666 124 640 142 640 142 Z" fill="none" stroke="${accent}" stroke-width="2.4"/>`;
    default:
      // Otwarta księga Pisma Świętego z promieniem światła
      return `<path d="M612 96 C622 92 634 94 640 100 C646 94 658 92 668 96 V136 C658 132 646 134 640 140 C634 134 622 132 612 136 Z" fill="none" stroke="${accent}" stroke-width="2.4" stroke-linejoin="round"/><path d="M640 100 V140" stroke="${accent}" stroke-width="2"/>`;
  }
}

/**
 * Nowy silnik graficzny „Werset Dnia” — Frosted Glass v2 (19.12.2026).
 * Cztery przykładowe grafiki Dowódcy służą WYŁĄCZNIE jako wzór estetyki i układu
 * (nie są zapisywane ani powielane jako statyczne szablony). Każda grafika powstaje
 * na bazie ŚWIEŻEGO zdjęcia tła, na które silnik Sharp + SVG nakłada:
 * - prawdziwy efekt matowego szkła (rozmycie Gaussa rzeczywistych pikseli pod kartą),
 * - delikatną kremową taflę gwarantującą kontrast WCAG AAA dla ciemnego cytatu,
 * - cienką złotą ramkę Champagne Gold z miękkimi refleksami na krawędziach,
 * - pigułkę „📖 WERSET DNIA” nad kartą,
 * - adaptacyjną stopkę (jasna lub ciemna zależnie od jasności zdjęcia pod napisem).
 */
export const GLASS_LAYOUTS = {
  center: {
    id: 'center',
    box: { x: 158, y: 154, w: 964, h: 392, rx: 24 },
    padX: 64,
    padY: 36,
    pillW: 256,
    pillH: 46,
    pillY: 72,
    refPillMaxW: 640
  },
  left: {
    id: 'left',
    box: { x: 74, y: 156, w: 670, h: 434, rx: 24 },
    padX: 46,
    padY: 36,
    pillW: 246,
    pillH: 46,
    pillY: 76,
    refPillMaxW: 540
  }
};

async function analyzePhotoForGlass(bgBuffer) {
  const { data, info } = await sharp(bgBuffer)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const lum = (x, y) => {
    const i = (y * info.width + x) * info.channels;
    return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  };

  // Średnia jasność strefy stopki (pod napisem CHRISTIAN CULTURE • POLSKIERADIO.CC/WERSET-DNIA)
  let footerLumSum = 0;
  let footerSamples = 0;
  for (let y = 638; y <= 674; y += 6) {
    for (let x = 280; x <= 1000; x += 20) {
      footerLumSum += lum(x, y);
      footerSamples++;
    }
  }
  const footerLum = footerSamples ? footerLumSum / footerSamples : 60;

  // Średnia energia krawędzi (detale/obiekt) po lewej vs po prawej dla automatycznego wyboru układu
  const edgeEnergy = (xStart, xEnd) => {
    let sum = 0;
    let cnt = 0;
    for (let y = 140; y <= 580; y += 12) {
      for (let x = xStart; x <= xEnd; x += 12) {
        sum += Math.abs(lum(x + 2, y) - lum(x - 2, y)) + Math.abs(lum(x, y + 2) - lum(x, y - 2));
        cnt++;
      }
    }
    return cnt ? sum / cnt : 0;
  };
  const leftEnergy = edgeEnergy(90, 500);
  const rightEnergy = edgeEnergy(780, 1190);

  // Jasność obszaru pod kartą (dla precyzyjnego dobrania krycia kremowej mgiełki szkła)
  const regionAvgLum = (box) => {
    let sum = 0;
    let cnt = 0;
    for (let y = box.y + 10; y < box.y + box.h - 10; y += 18) {
      for (let x = box.x + 10; x < box.x + box.w - 10; x += 24) {
        sum += lum(x, y);
        cnt++;
      }
    }
    return cnt ? sum / cnt : 140;
  };

  return {
    footerLum,
    footerIsLightBg: footerLum >= 165,
    leftEnergy,
    rightEnergy,
    preferLeft: rightEnergy > leftEnergy * 1.18,
    regionAvgLum
  };
}

function findFreshBackgroundForVerse(info, rootDir = DEFAULT_ROOT) {
  const freshDir = path.join(rootDir, 'images', 'werset-dnia', 'backgrounds');
  if (!fs.existsSync(freshDir)) return null;
  for (const ext of ['.jpg', '.jpeg', '.png', '.webp']) {
    const candidate = path.join(freshDir, `bg-${info.slug}${ext}`);
    if (fs.existsSync(candidate) && fs.statSync(candidate).size > 20000) {
      return candidate;
    }
  }
  return null;
}

function fitGlassQuoteLayout(quoteText, box, padX, availHeight) {
  const innerW = box.w - padX * 2;
  const isWide = box.w >= 850;
  const candidates = isWide
    ? [
        { fontSize: 38, lineHeight: 52, charW: 19.6, maxLines: 4 },
        { fontSize: 34, lineHeight: 47, charW: 17.5, maxLines: 4 },
        { fontSize: 30, lineHeight: 42, charW: 15.5, maxLines: 5 },
        { fontSize: 27, lineHeight: 38, charW: 14.0, maxLines: 6 },
        { fontSize: 24, lineHeight: 34, charW: 12.5, maxLines: 7 },
        { fontSize: 22, lineHeight: 30, charW: 11.4, maxLines: 8 }
      ]
    : [
        { fontSize: 34, lineHeight: 46, charW: 17.6, maxLines: 5 },
        { fontSize: 30, lineHeight: 42, charW: 15.6, maxLines: 6 },
        { fontSize: 27, lineHeight: 37, charW: 14.0, maxLines: 7 },
        { fontSize: 24, lineHeight: 33, charW: 12.5, maxLines: 8 },
        { fontSize: 21, lineHeight: 29, charW: 11.0, maxLines: 9 },
        { fontSize: 19, lineHeight: 26, charW: 9.9, maxLines: 10 }
      ];

  for (const c of candidates) {
    const maxChars = Math.max(18, Math.floor(innerW / c.charW));
    const lines = wrapTextLines(quoteText, maxChars, c.maxLines + 2);
    const neededH = lines.length * c.lineHeight;
    if (lines.length <= c.maxLines && neededH <= availHeight) {
      return { ...c, maxChars, lines };
    }
  }

  const last = candidates[candidates.length - 1];
  const maxChars = Math.max(18, Math.floor(innerW / last.charW));
  return { ...last, maxChars, lines: wrapTextLines(quoteText, maxChars, last.maxLines) };
}

async function composeGlassVerseCard(bgBuffer, info, scene, options = {}) {
  const analysis = await analyzePhotoForGlass(bgBuffer);
  const requestedLayout = (options.layout || 'auto').toLowerCase();
  let layoutKey;
  if (requestedLayout === 'center' || requestedLayout === 'left') {
    layoutKey = requestedLayout;
  } else if (analysis.preferLeft) {
    layoutKey = 'left';
  } else {
    layoutKey = 'center';
  }

  const spec = GLASS_LAYOUTS[layoutKey];
  const { box, padX, padY, refPillMaxW } = spec;
  const cx = Math.round(box.x + box.w / 2);
  const innerW = box.w - padX * 2;

  // Dopasuj krycie kremowej tafli szkła do jasności tła, żeby tekst był zawsze krystalicznie czytelny
  const avgLum = analysis.regionAvgLum(box);
  let mistTop = 0.50;
  let mistMid = 0.58;
  let mistBot = 0.68;
  if (avgLum < 95) {
    mistTop = 0.66; mistMid = 0.74; mistBot = 0.80;
  } else if (avgLum < 145) {
    mistTop = 0.58; mistMid = 0.66; mistBot = 0.74;
  } else if (avgLum > 205) {
    mistTop = 0.36; mistMid = 0.44; mistBot = 0.56;
  }

  // 1. Prawdziwe rozmycie matowego szkła (Gauss blur z rzeczywistych pikseli pod kartą)
  const blurredRegion = await sharp(bgBuffer)
    .extract({ left: box.x, top: box.y, width: box.w, height: box.h })
    .blur(18)
    .modulate({ brightness: avgLum < 100 ? 1.18 : 1.07, saturation: 0.90 })
    .png()
    .toBuffer();

  const cardMaskSvg = Buffer.from(
    `<svg width="${box.w}" height="${box.h}" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="${box.w}" height="${box.h}" rx="${box.rx}" fill="#ffffff"/></svg>`
  );
  const frostedCutout = await sharp(blurredRegion)
    .composite([{ input: cardMaskSvg, blend: 'dest-in' }])
    .png()
    .toBuffer();

  // 2. Rozmyte tło pigułki „WERSET DNIA” nad kartą
  const pillX = Math.round(cx - spec.pillW / 2);
  const pillY = spec.pillY;
  const pillBlurred = await sharp(bgBuffer)
    .extract({ left: pillX, top: pillY, width: spec.pillW, height: spec.pillH })
    .blur(14)
    .modulate({ brightness: 1.08, saturation: 0.9 })
    .png()
    .toBuffer();
  const pillMaskSvg = Buffer.from(
    `<svg width="${spec.pillW}" height="${spec.pillH}" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="${spec.pillW}" height="${spec.pillH}" rx="${Math.round(spec.pillH / 2)}" fill="#ffffff"/></svg>`
  );
  const frostedPillCutout = await sharp(pillBlurred)
    .composite([{ input: pillMaskSvg, blend: 'dest-in' }])
    .png()
    .toBuffer();

  // 3. Miękki cień pod kartą (efekt unoszenia się szkła nad zdjęciem)
  const shadowSvg = Buffer.from(
    `<svg width="1280" height="720" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="cardDrop" x="-15%" y="-15%" width="130%" height="140%">
          <feGaussianBlur stdDeviation="16"/>
        </filter>
      </defs>
      <rect x="${box.x}" y="${box.y + 10}" width="${box.w}" height="${box.h}" rx="${box.rx}" fill="#1C150C" fill-opacity="0.26" filter="url(#cardDrop)"/>
    </svg>`
  );

  // 4. Typografia i elementy SVG w środku karty
  const quoteText = `„${info.text.replace(/^[„"']+|[”"']+$/g, '').trim()}”`;
  const dayLabel = info.day ? `DZIEŃ ${info.day} / 365` : 'SŁOWO BOŻE NA DZIŚ';
  const rawTheme = (info.theme || '').trim();
  const maxKickerLen = box.w >= 850 ? 64 : 46;
  const combinedKicker = rawTheme ? `${dayLabel}  •  ${rawTheme.toUpperCase()}` : `${dayLabel}  •  ${scene.badge}`;
  const kickerText = combinedKicker.length <= maxKickerLen
    ? combinedKicker
    : (rawTheme && `${dayLabel}  •  ${rawTheme.toUpperCase()}`.length <= maxKickerLen + 6
      ? `${dayLabel}  •  ${rawTheme.toUpperCase()}`
      : dayLabel);

  const kickerY = box.y + padY + 14;
  const dividerY = kickerY + 16;
  const dividerHalf = Math.min(220, Math.round(innerW * 0.34));

  const refText = `${info.reference.toUpperCase()}  •  UBG`;
  const refFontSize = box.w >= 850 ? 17 : 15;
  const refPillH = box.w >= 850 ? 44 : 40;
  const refPillY = box.y + box.h - padY - refPillH;
  const estRefPillW = Math.round(refText.length * (refFontSize * 0.68) + 64);
  const refPillW = Math.max(240, Math.min(refPillMaxW, estRefPillW));
  const refPillX = Math.round(cx - refPillW / 2);

  const quoteTop = dividerY + 24;
  const quoteBottom = refPillY - 22;
  const availH = Math.max(120, quoteBottom - quoteTop);
  const qLayout = fitGlassQuoteLayout(quoteText, box, padX, availH);

  const totalTextH = qLayout.lines.length * qLayout.lineHeight;
  const quoteCenterY = quoteTop + availH / 2;
  const startY = Math.round(quoteCenterY - totalTextH / 2 + qLayout.fontSize * 0.72);

  const textNodes = qLayout.lines
    .map((line, idx) => {
      const y = startY + idx * qLayout.lineHeight;
      return `<text x="${cx}" y="${y}" font-family="Georgia, 'Times New Roman', serif" font-size="${qLayout.fontSize}" font-style="italic" font-weight="bold" fill="#1E1810" text-anchor="middle">${escapeXml(line)}</text>`;
    })
    .join('\n      ');

  // Stopka adaptacyjna: ciemny grafit na jasnym dole, czysta biel z delikatnym cieniem na ciemnym
  const footerColor = analysis.footerIsLightBg ? '#261D12' : '#FFFFFF';
  const footerShadow = analysis.footerIsLightBg
    ? ''
    : `<text x="${cx}" y="661" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="bold" fill="#000000" fill-opacity="0.45" letter-spacing="2.2" text-anchor="middle">CHRISTIAN CULTURE  •  POLSKIERADIO.CC/WERSET-DNIA</text>`;

  // Otwarta księga wektorowa w pigułce „WERSET DNIA”
  const bookX = pillX + 26;
  const bookY = pillY + 14;

  const overlaySvg = Buffer.from(`<svg width="1280" height="720" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="glassTint" x1="0" y1="0" x2="0.15" y2="1">
        <stop offset="0%" stop-color="#FFFDF8" stop-opacity="${mistTop.toFixed(2)}"/>
        <stop offset="55%" stop-color="#FFFBF2" stop-opacity="${mistMid.toFixed(2)}"/>
        <stop offset="100%" stop-color="#FFF9EC" stop-opacity="${mistBot.toFixed(2)}"/>
      </linearGradient>
      <linearGradient id="goldBorder" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFF4D6" stop-opacity="0.95"/>
        <stop offset="30%" stop-color="#C8A86B" stop-opacity="0.90"/>
        <stop offset="70%" stop-color="#B99652" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#FFF0C8" stop-opacity="0.90"/>
      </linearGradient>
      <linearGradient id="warmGoldLine" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#9A7630" stop-opacity="0.06"/>
        <stop offset="50%" stop-color="#9A7630" stop-opacity="0.65"/>
        <stop offset="100%" stop-color="#9A7630" stop-opacity="0.06"/>
      </linearGradient>
      <linearGradient id="footerFade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#000000" stop-opacity="0"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="${analysis.footerIsLightBg ? '0' : '0.42'}"/>
      </linearGradient>
      <radialGradient id="edgeGlintTop" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/>
        <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <!-- Subtelna winieta pod stopką tylko gdy dół zdjęcia jest ciemny/średni -->
    <rect x="0" y="590" width="1280" height="130" fill="url(#footerFade)"/>

    <!-- Górna pigułka „WERSET DNIA” (matowe szkło + złota obwódka + wektorowa księga) -->
    <rect x="${pillX}" y="${pillY}" width="${spec.pillW}" height="${spec.pillH}" rx="${Math.round(spec.pillH / 2)}" fill="#FFFDF8" fill-opacity="0.76" stroke="#C6A566" stroke-width="1.8"/>
    <g transform="translate(${bookX}, ${bookY})" fill="none" stroke="#9D7B3B" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
      <path d="M0 3 C5 1 10 2 12 4.5 C14 2 19 1 24 3 V18 C19 16 14 17 12 19.5 C10 17 5 16 0 18 Z"/>
      <path d="M12 4.5 V19.5"/>
    </g>
    <text x="${cx + 18}" y="${pillY + 30}" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="bold" fill="#2A2013" letter-spacing="2.4" text-anchor="middle">WERSET DNIA</text>

    <!-- Główna karta Frosted Glass: kremowa półprzezroczysta tafla + złota ramka + miękkie bliki -->
    <rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="${box.rx}" fill="url(#glassTint)" stroke="url(#goldBorder)" stroke-width="2.2"/>
    <rect x="${box.x + 3}" y="${box.y + 3}" width="${box.w - 6}" height="${box.h - 6}" rx="${box.rx - 2}" fill="none" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="1"/>
    <ellipse cx="${box.x + Math.round(box.w * 0.22)}" cy="${box.y + 1}" rx="68" ry="6" fill="url(#edgeGlintTop)"/>
    <ellipse cx="${box.x + Math.round(box.w * 0.78)}" cy="${box.y + 1}" rx="56" ry="5" fill="url(#edgeGlintTop)"/>
    <ellipse cx="${box.x + Math.round(box.w * 0.50)}" cy="${box.y + box.h - 1}" rx="72" ry="5" fill="url(#edgeGlintTop)" opacity="0.75"/>

    <!-- Górny podpis dnia / tematu -->
    <text x="${cx}" y="${kickerY}" font-family="Arial, Helvetica, sans-serif" font-size="${box.w >= 850 ? 13 : 12}" font-weight="bold" fill="#6F511A" letter-spacing="2.2" text-anchor="middle">${escapeXml(kickerText)}</text>
    <line x1="${cx - dividerHalf}" y1="${dividerY}" x2="${cx + dividerHalf}" y2="${dividerY}" stroke="url(#warmGoldLine)" stroke-width="1.3"/>

    <!-- Główny cytat biblijny -->
    <g>
      ${textNodes}
    </g>

    <!-- Referencja biblijna w pigułce -->
    <rect x="${refPillX}" y="${refPillY}" width="${refPillW}" height="${refPillH}" rx="${Math.round(refPillH / 2)}" fill="#FFFCF5" fill-opacity="0.82" stroke="#B69148" stroke-width="1.5"/>
    <text x="${cx}" y="${refPillY + Math.round(refPillH * 0.64)}" font-family="Georgia, 'Times New Roman', serif" font-size="${refFontSize}" font-weight="bold" fill="#2A2013" letter-spacing="1.4" text-anchor="middle">${escapeXml(refText)}</text>

    <!-- Adaptacyjna stopka marki -->
    ${footerShadow}
    <text x="${cx}" y="660" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="bold" fill="${footerColor}" fill-opacity="0.94" letter-spacing="2.2" text-anchor="middle">CHRISTIAN CULTURE  •  POLSKIERADIO.CC/WERSET-DNIA</text>
  </svg>`);

  const finalBuffer = await sharp(bgBuffer)
    .composite([
      { input: shadowSvg, top: 0, left: 0 },
      { input: frostedCutout, top: box.y, left: box.x },
      { input: frostedPillCutout, top: pillY, left: pillX },
      { input: overlaySvg, top: 0, left: 0 }
    ])
    .jpeg({ quality: 92, progressive: true })
    .toBuffer();

  return { finalBuffer, layoutKey, footerIsLightBg: analysis.footerIsLightBg, avgLum: Math.round(avgLum) };
}

/**
 * Zwraca relatywną ścieżkę docelowej grafiki dla danego wersetu
 */
export function getVerseGraphicRelativePath(input = {}, rootDir = DEFAULT_ROOT) {
  const info = normalizeVerseInput(input, rootDir);
  return `images/werset-dnia/generated/werset-${info.slug}.jpg`;
}

/**
 * Generuje dedykowaną grafikę tematyczną Wersetu Dnia (1280x720 HD) i synchronizuje mirrory
 */
export async function generateVerseGraphic(input = {}, options = {}) {
  const rootDir = options.rootDir || DEFAULT_ROOT;
  const force = Boolean(options.force);
  const noMirror = Boolean(options.noMirror);
  const info = normalizeVerseInput(input, rootDir);
  const relPath = options.outRelPath || `images/werset-dnia/generated/werset-${info.slug}.jpg`;
  const outPath = options.outPath || path.join(rootDir, relPath);

  if (!force && fs.existsSync(outPath) && fs.statSync(outPath).size > 15000) {
    if (!noMirror) syncGeneratedGraphicMirrors(outPath, relPath, rootDir);
    return {
      ok: true,
      cached: true,
      outPath,
      relPath,
      publicUrl: `https://polskieradio.cc/${relPath}`,
      verseInfo: info
    };
  }

/**
 * NOWY STANDARD WERSETU DNIA (Dyrektywa L0 z 22.12.2026):
 * 1:1 (1080×1080), głęboka czerń (#000000), pomarańcz Christian Culture (#FF7A00),
 * duża biała typografia szeryfowa (wyrównana do lewej), pomarańczowa pigułka referencji
 * oraz oficjalny kod QR Biblia Christian Culture (images/werset-dnia/biblia-cc-qr.png)
 * i przezroczysty krzyż Christian Culture (images/werset-dnia/biblia-cc-cross-orange.png).
 */
async function composeBlackOrangeVerseCard(info, scene, rootDir = DEFAULT_ROOT) {
  const ORANGE = '#FF7A00';
  const quoteText = `„${info.text.replace(/^[„"']+|[”"']+$/g, '').trim()}”`;

  let fontSize = 54;
  let lineHeight = 68;
  let maxChars = 27;
  let maxLines = 7;
  if (quoteText.length > 260) {
    fontSize = 36;
    lineHeight = 46;
    maxChars = 42;
    maxLines = 9;
  } else if (quoteText.length > 190) {
    fontSize = 42;
    lineHeight = 54;
    maxChars = 36;
    maxLines = 8;
  } else if (quoteText.length > 130) {
    fontSize = 48;
    lineHeight = 61;
    maxChars = 31;
    maxLines = 7;
  }

  const lines = wrapTextLines(quoteText, maxChars, maxLines);
  const totalTextHeight = lines.length * lineHeight;
  const quoteAreaCenterY = 498;
  const startY = Math.round(quoteAreaCenterY - totalTextHeight / 2 + fontSize * 0.35);

  const dayLabel = info.day ? `DZIEŃ ${info.day} / 365` : 'SŁOWO BOŻE NA DZIŚ';
  const rawTheme = info.theme ? info.theme.toUpperCase() : '';
  const subParts = [scene.badge];
  if (rawTheme && !scene.badge.toUpperCase().includes(rawTheme)) {
    subParts.push(rawTheme);
  }
  const subtitleRaw = subParts.join(' • ');
  const subtitleText = escapeXml(subtitleRaw.length <= 64 ? subtitleRaw : (rawTheme || scene.badge));

  // Uczciwe oznaczenie przekładu (BCC tylko dla jawnie podanego BCC; domyślnie UBG)
  const trRaw = String(info.translation || '').toUpperCase();
  const translationBadge = /\bBCC\b|CHRISTIAN\s+CULTURE/.test(trRaw) ? 'PRZEKŁAD BCC' : 'PRZEKŁAD UBG';
  const refLabelRaw = `${info.reference.toUpperCase()}  •  ${translationBadge}`;
  const refLabel = escapeXml(refLabelRaw);
  const pillFontSize = refLabelRaw.length > 36 ? 20 : 23;
  const pillWidth = Math.min(640, Math.max(380, Math.round(refLabelRaw.length * (pillFontSize * 0.62) + 56)));

  const tspanLines = lines
    .map((line, idx) => {
      const y = startY + idx * lineHeight;
      return `<text x="90" y="${y}" font-family="Georgia, 'Times New Roman', serif" font-size="${fontSize}" font-weight="bold" fill="#FFFFFF" text-anchor="start">${escapeXml(line)}</text>`;
    })
    .join('\n      ');

  const crossPath = path.join(rootDir, 'images', 'werset-dnia', 'biblia-cc-cross-orange.png');
  const crossIncluded = fs.existsSync(crossPath);
  const logoPath = path.join(rootDir, 'images', 'werset-dnia', 'biblia-cc-logo-orange.png');
  const logoIncluded = !crossIncluded && fs.existsSync(logoPath);
  const hasBrandMark = crossIncluded || logoIncluded;
  const orangeLineX2 = crossIncluded ? 856 : (logoIncluded ? 824 : 862);
  const fallbackBookSvg = hasBrandMark
    ? ''
    : `
    <!-- Ikona otwartej Biblii (fallback, gdy brak krzyża/logo PNG) -->
    <g transform="translate(894, 86)" fill="none" stroke="${ORANGE}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
      <path d="M6 16 C20 9 36 11 45 20 C54 11 70 9 84 16 V68 C70 61 54 63 45 72 C36 63 20 61 6 68 Z"/>
      <line x1="45" y1="20" x2="45" y2="72"/>
    </g>`;

  const svgOverlay = `<svg width="1080" height="1080" viewBox="0 0 1080 1080" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="1080" height="1080" fill="#000000"/>

    <!-- Nagłówek: WERSET DNIA (pomarańczowy) • DZIEŃ N / 365 (biały) -->
    <text x="90" y="114" font-family="Arial, Helvetica, sans-serif" font-size="25" font-weight="bold" letter-spacing="1.6">
      <tspan fill="${ORANGE}">WERSET DNIA</tspan>
      <tspan fill="${ORANGE}">  •  </tspan>
      <tspan fill="#FFFFFF">${escapeXml(dayLabel)}</tspan>
    </text>

    <!-- Cienka pozioma linia pomarańczowa -->
    <line x1="90" y1="138" x2="${orangeLineX2}" y2="138" stroke="${ORANGE}" stroke-width="3.5"/>
    ${fallbackBookSvg}

    <!-- Podtytuł tematyczny -->
    <text x="90" y="180" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="normal" fill="#E5E5E5" letter-spacing="1.3">${subtitleText}</text>

    <!-- Główny cytat biblijny -->
    <g>
      ${tspanLines}
    </g>

    <!-- Pomarańczowa pigułka z referencją biblijną i przekładem -->
    <rect x="90" y="888" width="${pillWidth}" height="56" rx="28" fill="${ORANGE}"/>
    <text x="${90 + Math.round(pillWidth / 2)}" y="${888 + 36}" font-family="Arial, Helvetica, sans-serif" font-size="${pillFontSize}" font-weight="bold" fill="#0A0A0A" letter-spacing="1.1" text-anchor="middle">${refLabel}</text>

    <!-- Stopka marki Christian Culture -->
    <text x="90" y="990" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="normal" fill="#E5E5E5" letter-spacing="1.6">CHRISTIAN CULTURE  •  POLSKIERADIO.CC/WERSET-DNIA</text>
  </svg>`;

  const composites = [{ input: Buffer.from(svgOverlay), top: 0, left: 0 }];
  if (crossIncluded) {
    const crossBuf = await sharp(crossPath)
      .trim()
      .resize({ width: 136, height: 184, fit: 'inside' })
      .toBuffer({ resolveWithObject: true });
    const crossLeft = 998 - crossBuf.info.width;
    const crossTop = 48;
    composites.push({ input: crossBuf.data, top: crossTop, left: crossLeft });
  } else if (logoIncluded) {
    const logoBuf = await sharp(logoPath)
      .trim()
      .resize({ width: 142, height: 142, fit: 'inside' })
      .toBuffer({ resolveWithObject: true });
    const logoLeft = 994 - logoBuf.info.width;
    const logoTop = Math.round(134 - logoBuf.info.height / 2);
    composites.push({ input: logoBuf.data, top: logoTop, left: logoLeft });
  }
  const qrPath = path.join(rootDir, 'images', 'werset-dnia', 'biblia-cc-qr.png');
  const qrIncluded = fs.existsSync(qrPath);
  if (qrIncluded) {
    const qrBuf = await sharp(qrPath)
      .resize(286, 286, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 1 } })
      .toBuffer();
    composites.push({ input: qrBuf, top: 758, left: 756 });
  }

  const finalBuffer = await sharp({
    create: {
      width: 1080,
      height: 1080,
      channels: 3,
      background: { r: 0, g: 0, b: 0 }
    }
  })
    .composite(composites)
    .jpeg({ quality: 94, progressive: true })
    .toBuffer();

  return { finalBuffer, qrIncluded, crossIncluded, logoIncluded };
}

  const { scene, bgPath: thematicBgPath, hash } = selectThematicScene(info, rootDir);
  const freshBgPath = options.bgPath || findFreshBackgroundForVerse(info, rootDir) || thematicBgPath;

  if (!options.legacy && !options.glass) {
    const outDir = path.dirname(outPath);
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
    const { finalBuffer, qrIncluded } = await composeBlackOrangeVerseCard(info, scene, rootDir);
    fs.writeFileSync(outPath, finalBuffer);

    if (!noMirror) syncGeneratedGraphicMirrors(outPath, relPath, rootDir);

    return {
      ok: true,
      cached: false,
      style: 'editorial-black-orange-v3',
      format: '1080x1080',
      qrIncluded,
      outPath,
      relPath,
      publicUrl: `https://polskieradio.cc/${relPath}`,
      sceneId: scene.id,
      verseInfo: info
    };
  }

  if (!options.legacy && options.glass) {
    const outDir = path.dirname(outPath);
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
    const bgBuffer = freshBgPath && fs.existsSync(freshBgPath)
      ? await sharp(freshBgPath).resize(1280, 720, { fit: 'cover', position: 'center' }).toBuffer()
      : await sharp({
          create: { width: 1280, height: 720, channels: 3, background: { r: 226, g: 214, b: 192 } }
        }).jpeg().toBuffer();

    const { finalBuffer, layoutKey, footerIsLightBg, avgLum } = await composeGlassVerseCard(bgBuffer, info, scene, {
      layout: options.layout || 'auto'
    });
    fs.writeFileSync(outPath, finalBuffer);

    if (!noMirror) syncGeneratedGraphicMirrors(outPath, relPath, rootDir);

    return {
      ok: true,
      cached: false,
      style: 'glass-v2',
      layout: layoutKey,
      footerIsLightBg,
      cardBgAvgLum: avgLum,
      outPath,
      relPath,
      publicUrl: `https://polskieradio.cc/${relPath}`,
      sceneId: scene.id,
      bgUsed: freshBgPath ? path.basename(freshBgPath) : 'synthetic',
      verseInfo: info
    };
  }

  const bgPath = thematicBgPath;
  const quoteText = `„${info.text.replace(/^[„"']+|[”"']+$/g, '').trim()}”`;

  // Dobierz rozmiar czcionki do długości wersetu
  let fontSize = 36;
  let lineHeight = 50;
  let maxChars = 40;
  if (quoteText.length > 220) {
    fontSize = 27;
    lineHeight = 39;
    maxChars = 54;
  } else if (quoteText.length > 160) {
    fontSize = 30;
    lineHeight = 43;
    maxChars = 48;
  } else if (quoteText.length > 110) {
    fontSize = 33;
    lineHeight = 46;
    maxChars = 44;
  }

  const lines = wrapTextLines(quoteText, maxChars, 6);
  const totalTextHeight = lines.length * lineHeight;
  const centerY = 355;
  const startY = Math.round(centerY - totalTextHeight / 2 + fontSize * 0.35);

  const fullBadge = info.theme ? `${scene.badge} • ${info.theme.toUpperCase()}` : scene.badge;
  const badgeText = fullBadge.length <= 64
    ? fullBadge
    : (info.theme && info.theme.length <= 58 ? info.theme.toUpperCase() : scene.badge);
  const badgeLabel = escapeXml(badgeText);
  const refLabel = escapeXml(`${info.reference.toUpperCase()}  •  PRZEKŁAD UBG`);
  const dayLabel = info.day ? `DZIEŃ ${info.day} / 365` : 'SŁOWO BOŻE NA DZIŚ';

  const tspanLines = lines
    .map((line, idx) => {
      const y = startY + idx * lineHeight;
      return `<text x="640" y="${y}" font-family="Georgia, 'Times New Roman', serif" font-size="${fontSize}" font-style="italic" font-weight="bold" fill="#FFFFFF" text-anchor="middle">${escapeXml(line)}</text>`;
    })
    .join('\n      ');

  const svgOverlay = `<svg width="1280" height="720" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bgShade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${scene.tintTop}" stop-opacity="0.52"/>
        <stop offset="45%" stop-color="#070A14" stop-opacity="0.36"/>
        <stop offset="100%" stop-color="${scene.tintBottom}" stop-opacity="0.72"/>
      </linearGradient>
      <radialGradient id="sacredGlow" cx="50%" cy="38%" r="55%">
        <stop offset="0%" stop-color="${scene.accent}" stop-opacity="0.22"/>
        <stop offset="60%" stop-color="${scene.accent}" stop-opacity="0.05"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="goldLine" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="${scene.accent}" stop-opacity="0.1"/>
        <stop offset="50%" stop-color="${scene.accent}" stop-opacity="0.95"/>
        <stop offset="100%" stop-color="${scene.accent}" stop-opacity="0.1"/>
      </linearGradient>
    </defs>

    <!-- Delikatna winieta kinowa zachowująca pełną widoczność sceny biblijnej -->
    <rect x="0" y="0" width="1280" height="720" fill="url(#bgShade)"/>
    <rect x="0" y="0" width="1280" height="720" fill="url(#sacredGlow)"/>

    <!-- Zewnętrzna i wewnętrzna rama Champagne Gold -->
    <rect x="34" y="30" width="1212" height="660" rx="18" fill="none" stroke="${scene.accent}" stroke-width="2" stroke-opacity="0.78"/>
    <rect x="46" y="42" width="1188" height="636" rx="14" fill="none" stroke="${scene.accent}" stroke-width="1" stroke-opacity="0.36"/>

    <!-- Karta centralna pod tekstem wersetu -->
    <rect x="86" y="158" width="1108" height="390" rx="22" fill="#050811" fill-opacity="0.74" stroke="${scene.accent}" stroke-width="1.4" stroke-opacity="0.52"/>

    <!-- Ikona tematyczna nad kartą -->
    ${renderThematicIconSvg(scene.icon, scene.accent)}

    <!-- Górna plakietka: WERSET DNIA -->
    <rect x="340" y="48" width="600" height="36" rx="18" fill="#070A12" fill-opacity="0.88" stroke="${scene.accent}" stroke-width="1.4"/>
    <text x="640" y="72" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="bold" fill="${scene.accent}" letter-spacing="2.5" text-anchor="middle">WERSET DNIA  •  ${escapeXml(dayLabel)}</text>

    <!-- Podtytuł tematyczny -->
    <text x="640" y="188" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="bold" fill="${scene.accent}" fill-opacity="0.9" letter-spacing="3" text-anchor="middle">${badgeLabel}</text>
    <line x1="390" y1="202" x2="890" y2="202" stroke="url(#goldLine)" stroke-width="1.5"/>

    <!-- Cień tekstu dla maksymalnego kontrastu -->
    <g transform="translate(0, 2)" opacity="0.85">
      ${lines
        .map((line, idx) => {
          const y = startY + idx * lineHeight;
          return `<text x="640" y="${y}" font-family="Georgia, 'Times New Roman', serif" font-size="${fontSize}" font-style="italic" font-weight="bold" fill="#000000" text-anchor="middle">${escapeXml(line)}</text>`;
        })
        .join('\n      ')}
    </g>

    <!-- Główny tekst Wersetu Dnia -->
    <g>
      ${tspanLines}
    </g>

    <!-- Plakietka z referencją biblijną -->
    <rect x="370" y="516" width="540" height="52" rx="26" fill="#0A0E1A" fill-opacity="0.95" stroke="${scene.accent}" stroke-width="2"/>
    <text x="640" y="549" font-family="Georgia, 'Times New Roman', serif" font-size="20" font-weight="bold" fill="${scene.accent}" letter-spacing="1.5" text-anchor="middle">${refLabel}</text>

    <!-- Stopka marki Christian Culture -->
    <line x1="180" y1="612" x2="1100" y2="612" stroke="url(#goldLine)" stroke-width="1"/>
    <text x="640" y="646" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF" fill-opacity="0.92" letter-spacing="2" text-anchor="middle">CHRISTIAN CULTURE  •  POLSKIERADIO.CC/WERSET-DNIA</text>
  </svg>`;

  const outDir = path.dirname(outPath);
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const positions = ['center', 'attention', 'entropy'];
  const cropPos = positions[hash % positions.length];

  let basePipeline;
  if (bgPath && fs.existsSync(bgPath)) {
    basePipeline = sharp(bgPath)
      .resize(1280, 720, { fit: 'cover', position: cropPos })
      .modulate({ brightness: 0.88, saturation: 1.08 });
  } else {
    basePipeline = sharp({
      create: {
        width: 1280,
        height: 720,
        channels: 3,
        background: { r: 10, g: 15, b: 30 }
      }
    });
  }

  const bgBuffer = await basePipeline.toBuffer();

  await sharp(bgBuffer)
    .composite([{ input: Buffer.from(svgOverlay), top: 0, left: 0 }])
    .jpeg({ quality: 92, progressive: true })
    .toFile(outPath);

  if (!noMirror) syncGeneratedGraphicMirrors(outPath, relPath, rootDir);

  return {
    ok: true,
    cached: false,
    outPath,
    relPath,
    publicUrl: `https://polskieradio.cc/${relPath}`,
    sceneId: scene.id,
    bgUsed: bgPath ? path.basename(bgPath) : 'synthetic',
    verseInfo: info
  };
}

function syncGeneratedGraphicMirrors(outPath, relPath, rootDir = DEFAULT_ROOT) {
  if (!fs.existsSync(outPath)) return;

  // 1. Kopiuj do .pages-release
  const pagesReleaseTarget = path.join(rootDir, '.pages-release', relPath);
  try {
    const dir1 = path.dirname(pagesReleaseTarget);
    if (!fs.existsSync(dir1)) fs.mkdirSync(dir1, { recursive: true });
    fs.copyFileSync(outPath, pagesReleaseTarget);
  } catch (_) {}

  // 2. Kopiuj do repozytorium lustrzanego LUMINA
  if (fs.existsSync(LUMINA_MIRROR_ROOT)) {
    const luminaTarget = path.join(LUMINA_MIRROR_ROOT, relPath);
    try {
      const dir2 = path.dirname(luminaTarget);
      if (!fs.existsSync(dir2)) fs.mkdirSync(dir2, { recursive: true });
      fs.copyFileSync(outPath, luminaTarget);
    } catch (_) {}
  }

  // 3. Aktualizuj og:image i twitter:image w werset-dnia.html oraz werset-dnia/index.html, jeśli to bieżący dzień roku
  try {
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 0);
    const todayDayOfYear = Math.floor((now - startOfYear) / (1000 * 60 * 60 * 24));
    if (relPath.includes(`werset-day-${todayDayOfYear}-`)) {
      const publicUrl = `https://polskieradio.cc/${relPath}`;
      const htmlTargets = [
        path.join(rootDir, 'werset-dnia.html'),
        path.join(rootDir, 'werset-dnia', 'index.html'),
        path.join(rootDir, '.pages-release', 'werset-dnia.html'),
        path.join(rootDir, '.pages-release', 'werset-dnia', 'index.html'),
        path.join(LUMINA_MIRROR_ROOT, 'werset-dnia.html'),
        path.join(LUMINA_MIRROR_ROOT, 'werset-dnia', 'index.html')
      ];
      for (const htmlFile of htmlTargets) {
        if (fs.existsSync(htmlFile)) {
          let html = fs.readFileSync(htmlFile, 'utf8');
          const nextHtml = html
            .replace(/<meta property="og:image" content="[^"]+" \/>/g, `<meta property="og:image" content="${publicUrl}" />`)
            .replace(/<meta name="twitter:image" content="[^"]+" \/>/g, `<meta name="twitter:image" content="${publicUrl}" />`);
          if (nextHtml !== html) {
            fs.writeFileSync(htmlFile, nextHtml, 'utf8');
          }
        }
      }
    }
  } catch (_) {}
}

/**
 * Synchroniczny helper dla skryptów nadawczych (X, Facebook, WhatsApp, Tablica)
 * Gwarantuje, że każdy Werset Dnia ma własny wygenerowany plik graficzny na dysku.
 */
export function ensureVerseGraphicSync(input = {}, rootDir = DEFAULT_ROOT) {
  const relPath = getVerseGraphicRelativePath(input, rootDir);
  const fullPath = path.join(rootDir, relPath);

  if (fs.existsSync(fullPath) && fs.statSync(fullPath).size > 15000) {
    syncGeneratedGraphicMirrors(fullPath, relPath, rootDir);
    return fullPath;
  }

  try {
    const payload = Buffer.from(JSON.stringify(input), 'utf8').toString('base64');
    execFileSync(process.execPath, [__filename, `--b64=${payload}`, `--root=${rootDir}`], {
      stdio: 'pipe',
      timeout: 20000
    });
    if (fs.existsSync(fullPath) && fs.statSync(fullPath).size > 15000) {
      return fullPath;
    }
  } catch (err) {
    console.warn('[VERSE-GRAPHIC-WARN] Błąd synchronicznego generowania grafiki wersetu:', err.message);
  }

  const fallback = path.join(rootDir, 'images', 'player', 'sidebar-verse-bg.jpg');
  return fs.existsSync(fallback) ? fallback : null;
}

// Obsługa wywołania CLI:
// node scripts/generate-verse-graphic.mjs --day=318
// node scripts/generate-verse-graphic.mjs --b64=<base64_json>
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  (async () => {
    const b64Arg = process.argv.find((a) => a.startsWith('--b64='));
    const dayArg = process.argv.find((a) => a.startsWith('--day='));
    const rootArg = process.argv.find((a) => a.startsWith('--root='));
    const bgArg = process.argv.find((a) => a.startsWith('--bg='));
    const layoutArg = process.argv.find((a) => a.startsWith('--layout='));
    const outArg = process.argv.find((a) => a.startsWith('--out='));
    const force = process.argv.includes('--force');
    const noMirror = process.argv.includes('--no-mirror');
    const legacy = process.argv.includes('--legacy');
    const rootDir = rootArg ? rootArg.slice('--root='.length) : DEFAULT_ROOT;
    const bgPath = bgArg ? bgArg.slice('--bg='.length) : null;
    const layout = layoutArg ? layoutArg.slice('--layout='.length) : 'auto';
    const outPath = outArg ? outArg.slice('--out='.length) : null;
    const opts = { rootDir, force, noMirror, bgPath, layout, outPath, legacy };

    if (b64Arg) {
      const jsonStr = Buffer.from(b64Arg.slice('--b64='.length), 'base64').toString('utf8');
      const input = JSON.parse(jsonStr);
      const res = await generateVerseGraphic(input, opts);
      console.log(JSON.stringify(res));
      process.exit(0);
    }

    if (dayArg) {
      const dayVal = dayArg.slice('--day='.length);
      if (dayVal === 'all') {
        const versesPath = path.join(rootDir, 'data', 'werset_dnia_365_ubg.json');
        const data = JSON.parse(fs.readFileSync(versesPath, 'utf8'));
        let count = 0;
        for (const v of data.verses || []) {
          await generateVerseGraphic(v, { rootDir, force, noMirror, layout, legacy });
          count++;
        }
        console.log(`✅ Wygenerowano ${count} dedykowanych grafik tematycznych dla 365 wersetów UBG.`);
        process.exit(0);
      } else {
        const day = parseInt(dayVal, 10);
        const res = await generateVerseGraphic({ day }, opts);
        console.log(JSON.stringify(res, null, 2));
        process.exit(0);
      }
    }

    // Domyślnie: wygeneruj dla bieżącego dnia roku oraz sąsiednich dni
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.max(1, Math.min(365, Math.floor((now - startOfYear) / (1000 * 60 * 60 * 24))));
    const res = await generateVerseGraphic({ day: dayOfYear }, opts);
    console.log(JSON.stringify(res, null, 2));
  })().catch((err) => {
    console.error('[BŁĄD] generate-verse-graphic:', err);
    process.exit(1);
  });
}
