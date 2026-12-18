/**
 * CHRISTIAN CULTURE - WEB APP ENGINE
 * Estetyka: Black & Gold Premium
 * Funkcje: Sterowanie 3 stacjami radiowymi, RWD, Canvas Visualizer, Modale
 */

import { db } from "./firebase-config.js?v=20261218_perf2";
import './js/cc-radio-catalog.js';
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Global YouTube audio bridge for playlist stations (CC Women)
var ytPlayerBridge = null;
var ytBridgeReady = false;
var ytPendingPlay = false;

// 1. STATIONS DATA CONFIGURATION
// Fallback stations if Firebase fetch fails
let STATIONS = {
    poland: {
        id: "poland",
        name: "RADIO PL",
        streamUrl: "https://stream.zeno.fm/vz96pvl3pnktv",
        accentColors: ["#FF2D55", "#00F0FF"], // Coral-Red to Cyan
        logo: "/images/home/aplikacja-cc-logo-opt.webp",
        tracks: [
            "Volan - Cyber Toksyczna Warszawska Noc",
            "Polonez 2077 - Elektryczna Mgła",
            "Krakowski Neonowy Deszcz - Smog Wave",
            "Gdynia Cyberport - Sygnały z Głębin",
            "Śląski Akcelerator Neonów - Brudny Świat"
        ]
    },
    global: {
        id: "global",
        name: "RADIO GLOBAL",
        streamUrl: "https://stream.zeno.fm/umej2cuqncluv",
        accentColors: ["#4D9FFF", "#C026FF"], // Cyan-Blue to Magenta-Purple
        logo: "./Aplikacja CC Lite.jpg",
        tracks: [
            "Tachyon Pulse - Cosmic Overdrive",
            "Stardust Drifting - Andromeda Sector",
            "Quantum Dreamer - Neural Core Loading",
            "Vector Fields - Hyperion Rings",
            "Synthetic Mind - Cybernetic Core"
        ]
    },
    biblia_audio: {
        id: "biblia_audio",
        name: "RADIO BIBLIA",
        streamUrl: "https://stream.zeno.fm/imo45hqnshyuv",
        accentColors: ["#FFB300", "#9F4DFF"], // Amber-Gold to Purple
        logo: "./Logo Biblia Audio CC.jpg",
        tracks: [
            "Księga Rodzaju - Stworzenie Świata (Audio)",
            "Ewangelia wg św. Jana - Słowo Przedwieczne",
            "Księga Psalmów - Pieśń Zachwytu i Chwały",
            "List do Rzymian - Łaska i Wiara",
            "Apokalipsa św. Jana - Końcowe Zwycięstwo"
        ]
    },
    global_biblia: {
        id: "global_biblia",
        name: "GLOBAL BIBLIA",
        lang: "en",
        isPlaylist: true,
        useZeno: false,
        playlistUrl: "./playlist.json",
        baseAudioUrl: "https://ebible.org/eng-web/mp3/",
        accentColors: ["#D4AF37", "#FFDF7A"], // Gold Premium to Gold Glow
        logo: "./Logo Globalna Biblia Audio.jpg",
        tracks: [
            "Gospel of Matthew - Chapter 1",
            "Gospel of Mark - Chapter 1",
            "Gospel of Luke - Chapter 1",
            "Gospel of John - Chapter 1",
            "Revelation - Chapter 22"
        ]
    },
    pozytywne_audio: {
        id: "pozytywne_audio",
        name: "POZYTYWNE AUDIO",
        lang: "pl",
        isPlaylist: true,
        useZeno: false,
        playlistUrl: "./pozytywne_audio_playlist.json",
        baseAudioUrl: "https://audio.pozytywneaudio.pl/",
        accentColors: ["#D4AF37", "#FF7A00"],
        logo: "./Logo Globalna Biblia Audio.jpg",
        tracks: [
            "Życie ma sens — Alejandro Bullón",
            "26 Audiobooków • 505 Rozdziałów (Pętla 24/7)"
        ]
    },
    instrumental_worship: {
        id: "instrumental_worship",
        name: "INSTRUMENTAL WORSHIP",
        streamUrl: "./audio/worship/CCM%20(1).mp3",
        playlistUrl: "./worship_playlist.json",
        isDrivePlaylist: true,
        accentColors: ["#8E2DE2", "#4A00E0"],
        logo: "./worship_logo_bg.jpg",
        tracks: [
            "DEEP FOREST 1 - Instrumental Prayer",
            "DEEP FOREST 2 - Sanctuary Ambient",
            "DEEP FOREST 3 - Holy Spirit Presence",
            "DEEP FOREST 4 - Peace & Worship"
        ]
    },
    biblia_spiewana: {
        id: "biblia_spiewana",
        name: "BIBLIA ŚPIEWANA",
        streamUrl: "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%201.mp3",
        playlistUrl: "./biblia_spiewana_playlist.json",
        isDrivePlaylist: true,
        accentColors: ["#D4AF37", "#E6A817"],
        logo: "./Logo_Biblia_Spiewana.jpg",
        tracks: [
            "Śpiewane Przypowieści Salomona - Rozdział 1",
            "Śpiewane Przypowieści Salomona - Rozdział 2",
            "Śpiewane Przypowieści Salomona - Rozdział 3"
        ]
    },
    radio_cc_women: {
        id: "radio_cc_women",
        name: "RADIO CC WOMEN",
        shortName: "CCW",
        tagline: "Miejsce Kobiet Takich Jak Ty",
        streamUrl: "",
        youtubePlaylistId: "PLPkpY3wBciWM",
        accentColors: ["#E83F94", "#FF75B5"],
        logo: "./assets/ccw-icon.png",
        tracks: [
            "Radio CC Women — Miejsce Kobiet Takich Jak Ty",
            "Inspiracja, muzyka i słowo dla kobiet",
            "Pasmo modlitewne i refleksyjne",
            "Świadectwa wiary i rozmowy"
        ]
    }
};

// 2. STATE VARIABLES
// Keep presentation metadata, but share the station sources with the chat.
window.CCRadioStations.forEach(station => {
    if (STATIONS[station.id]) {
        STATIONS[station.id].streamUrl = station.streamUrl;
        if (station.playlistUrl) STATIONS[station.id].playlistUrl = station.playlistUrl;
    }
});
let activeStation = STATIONS.poland;
let isPlaying = false;
let isMuted = false;
let previousVolume = 0.8;
let metadataEventSource = null;
let globalPlaylist = [];
let totalDuration = 0;
let globalBibleTimer = null;
let pozytywneAudioPlaylist = [];
let pozytywneAudioTotalDuration = 0;
let pozytywneAudioTrackIndex = 0;
let currentAudioUrl = "";
let animFrameId = null;
let waveOffset = 0;

let worshipPlaylist = [
  {
    "id": "worship_1",
    "title": "Przy Jego Tronie",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/CCM%20(1).mp3"
  },
  {
    "id": "worship_2",
    "title": "Duch Świętości",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/CCM%20(2).mp3"
  },
  {
    "id": "worship_3",
    "title": "Cisza Serca",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/CCM%20(3).mp3"
  },
  {
    "id": "worship_4",
    "title": "W Jego Obecności",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/CCM%20(4).mp3"
  },
  {
    "id": "worship_5",
    "title": "Modlitwa Poranna",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/CCM%20(5).mp3"
  },
  {
    "id": "worship_6",
    "title": "Blask Wieczności",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/CCM%20(6).mp3"
  },
  {
    "id": "worship_7",
    "title": "Uwielbienie",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/CCM%20(7).mp3"
  },
  {
    "id": "worship_8",
    "title": "Ku Bożej Chwale",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/CCM.mp3"
  },
  {
    "id": "worship_9",
    "title": "Głęboki Las II",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/DEEP%20FOREST%202.mp3"
  },
  {
    "id": "worship_10",
    "title": "Głęboki Las III",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/DEEP%20FOREST%203.mp3"
  },
  {
    "id": "worship_11",
    "title": "Głęboki Las IV",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/DEEP%20FOREST%204.mp3"
  },
  {
    "id": "worship_12",
    "title": "Głęboki Las",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/DEEP%20FOREST.mp3"
  },
  {
    "id": "worship_13",
    "title": "Deep Forest – Oaza Pokoju",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/deep_forest_1.mp3"
  },
  {
    "id": "worship_14",
    "title": "Deep Forest – Strumienie Wody Żywej",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/deep_forest_2.mp3"
  },
  {
    "id": "worship_15",
    "title": "Deep Forest – Święta Obecność",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/deep_forest_3.mp3"
  },
  {
    "id": "worship_16",
    "title": "Deep Forest – Cisza Przymierza",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/deep_forest_4.mp3"
  },
  {
    "id": "worship_17",
    "title": "Dom z Pasją – Preludium",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Dom%20z%20Pasj%C4%85%20-%20podk%C5%82ad%20(1).mp3"
  },
  {
    "id": "worship_18",
    "title": "Dom z Pasją – Łaska",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Dom%20z%20pasj%C4%85%20-%20podk%C5%82ad%20(10).mp3"
  },
  {
    "id": "worship_19",
    "title": "Dom z Pasją – Chwała",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Dom%20z%20pasj%C4%85%20-%20podk%C5%82ad%20(11).mp3"
  },
  {
    "id": "worship_20",
    "title": "Dom z Pasją – Spoczynek",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Dom%20z%20pasj%C4%85%20-%20podk%C5%82ad%20(12).mp3"
  },
  {
    "id": "worship_21",
    "title": "Dom z Pasją – Modlitwa",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Dom%20z%20pasj%C4%85%20-%20podk%C5%82ad%20(13).mp3"
  },
  {
    "id": "worship_22",
    "title": "Dom z Pasją – Wieczność",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Dom%20z%20pasj%C4%85%20-%20podk%C5%82ad%20(14).mp3"
  },
  {
    "id": "worship_23",
    "title": "Dom z Pasją – Finał",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Dom%20z%20pasj%C4%85%20-%20podk%C5%82ad%20(15).mp3"
  },
  {
    "id": "worship_24",
    "title": "Dom z Pasją – Natchnienie",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Dom%20z%20Pasj%C4%85%20-%20podk%C5%82ad%20(2).mp3"
  },
  {
    "id": "worship_25",
    "title": "Dom z Pasją – Pokój",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Dom%20z%20Pasj%C4%85%20-%20podk%C5%82ad%20(3).mp3"
  },
  {
    "id": "worship_26",
    "title": "Dom z Pasją – Przymierze",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Dom%20z%20Pasj%C4%85%20-%20podk%C5%82ad%20(4).mp3"
  },
  {
    "id": "worship_27",
    "title": "Dom z Pasją – Wyciszenie",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Dom%20z%20Pasj%C4%85%20-%20podk%C5%82ad%20(5).mp3"
  },
  {
    "id": "worship_28",
    "title": "Dom z Pasją – Błogosławieństwo",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Dom%20z%20Pasj%C4%85%20-%20podk%C5%82ad%20(6).mp3"
  },
  {
    "id": "worship_29",
    "title": "Dom z Pasją – Światłość",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Dom%20z%20Pasj%C4%85%20-%20podk%C5%82ad%20(7).mp3"
  },
  {
    "id": "worship_30",
    "title": "Dom z Pasją – Wdzięczność",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Dom%20z%20Pasj%C4%85%20-%20podk%C5%82ad%20(8).mp3"
  },
  {
    "id": "worship_31",
    "title": "Dom z Pasją – Kontemplacja",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Dom%20z%20pasj%C4%85%20-%20podk%C5%82ad%20(9).mp3"
  },
  {
    "id": "worship_32",
    "title": "Dom z Pasją – Świątynia",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Dom%20z%20Pasj%C4%85%20-%20podk%C5%82ad.mp3"
  },
  {
    "id": "worship_33",
    "title": "Majowy Świt",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Maj%2017.mp3"
  },
  {
    "id": "worship_34",
    "title": "Sardes – Pieśń Odnowy",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Sardes%20(1).mp3"
  },
  {
    "id": "worship_35",
    "title": "Sardes – Pieśń Zwycięstwa",
    "artist": "Christian Culture Music",
    "album": "Instrumental Worship 24/7",
    "duration": 200,
    "url": "./audio/worship/Sardes.mp3"
  }
];
let worshipTrackIndex = 0;

let bibliaSpiewanaPlaylist = [
  {
    "id": "biblia_spiewana_1",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 1",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%201.mp3"
  },
  {
    "id": "biblia_spiewana_2",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 2",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%202.mp3"
  },
  {
    "id": "biblia_spiewana_3",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 3",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%203.mp3"
  },
  {
    "id": "biblia_spiewana_4",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 4",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%204.mp3"
  },
  {
    "id": "biblia_spiewana_5",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 5",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%205.mp3"
  },
  {
    "id": "biblia_spiewana_6",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 6",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%206.mp3"
  },
  {
    "id": "biblia_spiewana_7",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 7",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%207.mp3"
  },
  {
    "id": "biblia_spiewana_8",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 8",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%208.mp3"
  },
  {
    "id": "biblia_spiewana_9",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 9",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%209.mp3"
  },
  {
    "id": "biblia_spiewana_10",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 10",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%2010.mp3"
  },
  {
    "id": "biblia_spiewana_11",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 11",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%2011.mp3"
  },
  {
    "id": "biblia_spiewana_12",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 12",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2012.mp3"
  },
  {
    "id": "biblia_spiewana_13",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 13",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2013.mp3"
  },
  {
    "id": "biblia_spiewana_14",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 14",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2014.mp3"
  },
  {
    "id": "biblia_spiewana_15",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 15",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2015.mp3"
  },
  {
    "id": "biblia_spiewana_16",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 16",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2016.mp3"
  },
  {
    "id": "biblia_spiewana_17",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 17",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2017.mp3"
  },
  {
    "id": "biblia_spiewana_18",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 18",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2018.mp3"
  },
  {
    "id": "biblia_spiewana_19",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 19",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2019.mp3"
  },
  {
    "id": "biblia_spiewana_20",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 20",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2020.mp3"
  },
  {
    "id": "biblia_spiewana_21",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 21",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2021.mp3"
  },
  {
    "id": "biblia_spiewana_22",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 22",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2022.mp3"
  },
  {
    "id": "biblia_spiewana_23",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 23",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2023.mp3"
  },
  {
    "id": "biblia_spiewana_24",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 24",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2024.mp3"
  },
  {
    "id": "biblia_spiewana_25",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 25",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2025.mp3"
  },
  {
    "id": "biblia_spiewana_26",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 26",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2026.mp3"
  },
  {
    "id": "biblia_spiewana_27",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 27",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2027.mp3"
  },
  {
    "id": "biblia_spiewana_28",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 28",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2028.mp3"
  },
  {
    "id": "biblia_spiewana_29",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 29",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2029.mp3"
  },
  {
    "id": "biblia_spiewana_30",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 30",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2030.mp3"
  },
  {
    "id": "biblia_spiewana_31",
    "title": "Śpiewane Przypowieści Salomona - Rozdział 31",
    "artist": "Christian Culture Music",
    "album": "Biblia Śpiewana - Przypowieści Salomona",
    "duration": 240,
    "url": "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%20%E2%80%93%20Rozdzia%C5%82%2031.mp3"
  }
];
let bibliaSpiewanaTrackIndex = 0;

function loadPlaylistsImmediate() {
    fetch('./worship_playlist.json?t=' + Date.now())
        .then(r => r.json())
        .then(data => {
            if (Array.isArray(data) && data.length > 0 && data[0].url && (data[0].url.includes('audio') || data[0].url.includes('cdn.jsdelivr.net'))) {
                worshipPlaylist = data;
            }
        }).catch(e => console.warn("Worship playlist refresh:", e));

    fetch('./biblia_spiewana_playlist.json?t=' + Date.now())
        .then(r => r.json())
        .then(data => {
            if (Array.isArray(data) && data.length > 0 && data[0].url && (data[0].url.includes('audio') || data[0].url.includes('cdn.jsdelivr.net'))) {
                bibliaSpiewanaPlaylist = data;
            }
        }).catch(e => console.warn("Biblia Spiewana playlist refresh:", e));
}
loadPlaylistsImmediate();

// DOM Elements
const audio = new Audio();
audio.volume = 0.8;
audio.setAttribute('data-cc-radio', 'true');
let homeRadioConfirmed = false;
// Chat frames on the homepage control this same player, never a second stream.
window.CCHomeRadio = {
    select: id => { homeRadioConfirmed = false; selectStation(id); },
    pause: () => pauseRadio(),
    state: () => ({ stationId: activeStation.id, playing: homeRadioConfirmed, status: homeRadioConfirmed ? 'Odtwarza' : 'Wstrzymano' })
};
['playing', 'pause', 'error'].forEach(event => audio.addEventListener(event, () => {
    homeRadioConfirmed = event === 'playing';
    window.dispatchEvent(new CustomEvent('cc-home-radio-state', { detail: {
        stationId: activeStation.id, playing: event === 'playing',
        status: event === 'playing' ? 'Odtwarza' : event === 'error' ? 'Nie udało się odtworzyć. Spróbuj ponownie.' : 'Wstrzymano'
    } }));
}));

// Global Audio Ended Handler: Automatic loop for Worship Music, Biblia Śpiewana and Global Biblia
audio.addEventListener('ended', () => {
    if (activeStation && activeStation.id === 'instrumental_worship') {
        playNextWorshipTrack();
    } else if (activeStation && activeStation.id === 'biblia_spiewana') {
        playNextBibliaSpiewanaTrack();
    } else if (activeStation && activeStation.id === 'global_biblia') {
        playNextGlobalBibleTrack();
    } else if (activeStation && activeStation.id === 'pozytywne_audio') {
        playNextPozytywneAudioTrack();
    }
});

function playNextPozytywneAudioTrack() {
    if (!pozytywneAudioPlaylist || pozytywneAudioPlaylist.length === 0) return;
    pozytywneAudioTrackIndex = (pozytywneAudioTrackIndex + 1) % pozytywneAudioPlaylist.length;
    const nextTrack = pozytywneAudioPlaylist[pozytywneAudioTrackIndex];
    audio.src = nextTrack.url;
    currentAudioUrl = nextTrack.url;
    playerTrackTitle.textContent = `${nextTrack.bookTitle} — ${nextTrack.chapterTitle}`;

    const playPromise = audio.play();
    if (playPromise !== undefined) {
        playPromise.then(() => {
            isPlaying = true;
            updatePlayerUI(true);
            playerStatusText.textContent = "";
        }).catch(err => {
            console.error('Pozytywne Audio next track error:', err);
            isPlaying = false;
            updatePlayerUI(false);
        });
    }
}

let globalBibleTrackIndex = 0;

function playNextGlobalBibleTrack() {
    if (!globalPlaylist || globalPlaylist.length === 0) return;
    globalBibleTrackIndex = (globalBibleTrackIndex + 1) % globalPlaylist.length;
    const nextTrack = globalPlaylist[globalBibleTrackIndex];
    audio.src = nextTrack.url;
    currentAudioUrl = nextTrack.url;
    playerTrackTitle.textContent = `${nextTrack.bookName} — Chapter ${nextTrack.chapter}`;
    
    const playPromise = audio.play();
    if (playPromise !== undefined) {
        playPromise.then(() => {
            isPlaying = true;
            updatePlayerUI(true);
            playerStatusText.textContent = "";
        }).catch(err => {
            console.error('Global Bible next track error:', err);
            isPlaying = false;
            updatePlayerUI(false);
        });
    }
}


function playNextBibliaSpiewanaTrack() {
    if (!bibliaSpiewanaPlaylist || bibliaSpiewanaPlaylist.length === 0) return;
    bibliaSpiewanaTrackIndex = (bibliaSpiewanaTrackIndex + 1) % bibliaSpiewanaPlaylist.length;
    const nextTrack = bibliaSpiewanaPlaylist[bibliaSpiewanaTrackIndex];
    audio.src = nextTrack.url;
    currentAudioUrl = nextTrack.url;
    playerTrackTitle.textContent = `${nextTrack.title} — ${nextTrack.artist || 'Christian Culture'}`;
    
    const playPromise = audio.play();
    if (playPromise !== undefined) {
        playPromise.then(() => {
            isPlaying = true;
            updatePlayerUI(true);
            playerStatusText.textContent = "";
        }).catch(err => {
            console.error('Biblia Śpiewana next track error:', err);
            isPlaying = false;
            updatePlayerUI(false);
        });
    }
}

function playNextWorshipTrack() {
    if (!worshipPlaylist || worshipPlaylist.length === 0) return;
    
    let nextIndex = worshipTrackIndex;
    if (worshipPlaylist.length > 1) {
        while (nextIndex === worshipTrackIndex) {
            nextIndex = Math.floor(Math.random() * worshipPlaylist.length);
        }
    } else {
        nextIndex = 0;
    }
    worshipTrackIndex = nextIndex;
    const nextTrack = worshipPlaylist[worshipTrackIndex];
    audio.src = nextTrack.url;
    currentAudioUrl = nextTrack.url;
    playerTrackTitle.textContent = `${nextTrack.title} — ${nextTrack.artist || 'Christian Culture'}`;
    
    const playPromise = audio.play();
    if (playPromise !== undefined) {
        playPromise.then(() => {
            isPlaying = true;
            updatePlayerUI(true);
            playerStatusText.textContent = "";
        }).catch(err => {
            console.error('Worship next track error:', err);
            isPlaying = false;
            updatePlayerUI(false);
        });
    }
}

const playBtn = document.getElementById("playBtn");
const playIcon = document.getElementById("playIcon");
const volumeBtn = document.getElementById("volumeBtn");
const volumeIcon = document.getElementById("volumeIcon");
const volumeSlider = document.getElementById("volumeSlider");
const playerStatusText = document.getElementById("playerStatusText");
const playerTrackTitle = document.getElementById("playerTrackTitle");
const playerStationLogo = document.getElementById("playerStationLogo");
const activeStationNameText = document.getElementById("activeStationName");

const stationDropdownBtn = document.getElementById("stationDropdownBtn");
const stationDropdownMenu = document.getElementById("stationDropdownMenu");

const hamburgerBtn = document.getElementById("hamburgerBtn");
const sideDrawer = document.getElementById("sideDrawer");
const drawerCloseBtn = document.getElementById("drawerCloseBtn");
const drawerOverlay = document.getElementById("drawerOverlay");

const smsBtn = document.getElementById("smsBtn");
const navSmsLink = document.getElementById("navSmsLink");
const smsModal = document.getElementById("smsModal");
const modalCloseBtn = document.getElementById("modalCloseBtn");

const visualizerCanvas = document.getElementById("visualizerCanvas");
const canvasCtx = visualizerCanvas ? visualizerCanvas.getContext("2d") : null;

const VISUALIZER_BAR_COUNT = 42;
let visualizerBars = null;
let visualizerGrad = null;
let visualizerGradKey = "";
let visualizerLastFrameMs = 0;

// 3. INITIALIZATION
function initializeApp() {
    // Dynamically render station dropdown menu items
    renderStationDropdown();

    // Setup initial station details WITHOUT auto-starting audio
    selectStation("poland", true);
    
    // Check and keep fallback loop alive
    setInterval(updateLocalTrackTitleFallback, 15000);
    
    // Resize Visualizer Canvas (idle: 1 static frame, active playback: throttled ~30 FPS loop)
    if (visualizerCanvas) {
        resizeCanvas();
        window.addEventListener("resize", () => {
            resizeCanvas();
            if (!isPlaying || document.hidden) drawVisualizerFrame(true);
        });
        document.addEventListener("visibilitychange", syncVisualizerState);
        startVisualizer();
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeApp);
} else {
    initializeApp();
}

// 4. UI INTERACTIVE CONTROLS (DRAWER & MODALS)

// Hamburger Drawer Toggle
hamburgerBtn.addEventListener("click", () => {
    sideDrawer.classList.add("active");
    drawerOverlay.classList.add("active");
});

const closeDrawer = () => {
    sideDrawer.classList.remove("active");
    drawerOverlay.classList.remove("active");
};

drawerCloseBtn.addEventListener("click", closeDrawer);
drawerOverlay.addEventListener("click", closeDrawer);

// Close drawer when clicking a navigation link
document.querySelectorAll(".drawer-link").forEach(link => {
    link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");
        if (href && href.startsWith("#")) {
            closeDrawer();
            document.querySelectorAll(".drawer-link").forEach(l => l.classList.remove("active"));
            link.classList.add("active");
        }
    });
});

// SMS Subscription Modal Toggle
if (smsBtn && smsModal) {
    smsBtn.addEventListener("click", () => {
        smsModal.classList.add("active");
    });
}

if (navSmsLink && smsModal) {
    navSmsLink.addEventListener("click", (e) => {
        e.preventDefault();
        smsModal.classList.add("active");
    });
}

const closeSmsModal = () => {
    if (smsModal) smsModal.classList.remove("active");
};

if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeSmsModal);
}
if (smsModal) {
    smsModal.addEventListener("click", (e) => {
        if (e.target === smsModal) closeSmsModal();
    });
}

// Helpline "Nadzieja" Modal Toggle (Desktop & Universal)
const helplineModal = document.getElementById("helplineModal");
const helplineCloseBtn = document.getElementById("helplineModalCloseBtn");
const helplineCopyBtn = document.getElementById("helplineCopyBtn");

const openHelplineModal = () => {
    if (helplineModal) helplineModal.classList.add("active");
};

const closeHelplineModal = () => {
    if (helplineModal) helplineModal.classList.remove("active");
};

if (helplineCloseBtn) {
    helplineCloseBtn.addEventListener("click", closeHelplineModal);
}
if (helplineModal) {
    helplineModal.addEventListener("click", (e) => {
        if (e.target === helplineModal) closeHelplineModal();
    });
}
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && helplineModal && helplineModal.classList.contains("active")) {
        closeHelplineModal();
    }
});

if (helplineCopyBtn) {
    helplineCopyBtn.addEventListener("click", async () => {
        const phone = "+48 730 958 583";
        try {
            await navigator.clipboard.writeText(phone);
        } catch (_) {
            const input = document.createElement("input");
            input.value = phone;
            document.body.appendChild(input);
            input.select();
            document.execCommand("copy");
            document.body.removeChild(input);
        }
        const originalHTML = helplineCopyBtn.innerHTML;
        helplineCopyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Skopiowano!';
        helplineCopyBtn.style.color = '#10B981';
        helplineCopyBtn.style.borderColor = '#10B981';
        setTimeout(() => {
            helplineCopyBtn.innerHTML = originalHTML;
            helplineCopyBtn.style.color = '';
            helplineCopyBtn.style.borderColor = '';
        }, 2500);
    });
}

// Bind helpline buttons: on desktop (>768px), open helpline modal!
const helplineLinks = document.querySelectorAll("#helplineFloat, #shortcutHelpline, #drawerHelpline");
helplineLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
        if (window.innerWidth > 768) {
            e.preventDefault();
            openHelplineModal();
        }
    });
});


// 5. RADIO PLAYER CONTROLS & EVENT LISTENERS

// Station Dropdown Select Toggle
stationDropdownBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    stationDropdownBtn.classList.toggle("active");
    stationDropdownMenu.classList.toggle("active");
});

document.addEventListener("click", () => {
    stationDropdownBtn.classList.remove("active");
    stationDropdownMenu.classList.remove("active");
});

function renderStationDropdown() {
    if (!stationDropdownMenu) return;
    stationDropdownMenu.innerHTML = Object.values(STATIONS).map(st => `
        <button class="dropdown-item ${st.id === (activeStation ? activeStation.id : 'poland') ? 'active' : ''}" data-station-id="${st.id}">
            <span class="dot" style="background: ${st.accentColors ? st.accentColors[0] : '#D4AF37'}; box-shadow: 0 0 8px ${st.accentColors ? st.accentColors[0] : '#D4AF37'};"></span> ${st.name}
        </button>
    `).join('');

    document.querySelectorAll(".dropdown-item").forEach(item => {
        item.addEventListener("click", (e) => {
            const stationId = item.getAttribute("data-station-id");
            document.querySelectorAll(".dropdown-item").forEach(i => i.classList.remove("active"));
            item.classList.add("active");
            selectStation(stationId);
        });
    });
}

renderStationDropdown();

function initStationDiscoverTicker() {
    const discoverBtn = document.getElementById("stationDiscoverBtn");
    const discoverLabel = document.getElementById("stationDiscoverLabel");
    if (!discoverBtn || !discoverLabel) return;

    if (window.__ccStationDiscoverTimer) {
        clearTimeout(window.__ccStationDiscoverTimer);
        window.__ccStationDiscoverTimer = null;
    }

    if (!discoverBtn.dataset.ccBound) {
        discoverBtn.dataset.ccBound = "1";
        discoverBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (stationDropdownBtn) stationDropdownBtn.classList.toggle("active");
            if (stationDropdownMenu) stationDropdownMenu.classList.toggle("active");
        });
    }

    const buildSlides = () => {
        const isEn = document.documentElement.lang === "en";
        const ctaText = isEn ? "DISCOVER MORE" : "ODKRYJ WIĘCEJ";
        const slides = [{ text: ctaText, isCta: true, delay: 2800 }];
        Object.values(STATIONS).forEach((st) => {
            if (st && st.name) {
                slides.push({ text: String(st.name).toUpperCase(), isCta: false, delay: 2100 });
            }
        });
        return slides;
    };

    let slideIndex = 0;

    function scheduleNext(overrideDelay) {
        const slides = buildSlides();
        const current = slides[slideIndex % slides.length];
        const waitMs = typeof overrideDelay === "number" ? overrideDelay : current.delay;
        window.__ccStationDiscoverTimer = setTimeout(() => {
            if (stationDropdownMenu && stationDropdownMenu.classList.contains("active")) {
                scheduleNext(800);
                return;
            }
            const freshSlides = buildSlides();
            slideIndex = (slideIndex + 1) % freshSlides.length;
            const next = freshSlides[slideIndex];

            discoverLabel.classList.add("is-exiting");
            setTimeout(() => {
                discoverLabel.textContent = next.text;
                discoverBtn.classList.toggle("is-cta", Boolean(next.isCta));
                discoverLabel.classList.remove("is-exiting");
                discoverLabel.classList.add("is-entering");
                void discoverLabel.offsetWidth;
                discoverLabel.classList.remove("is-entering");
                scheduleNext();
            }, 240);
        }, waitMs);
    }

    discoverLabel.textContent = buildSlides()[0].text;
    discoverBtn.classList.add("is-cta");
    scheduleNext();
}

initStationDiscoverTicker();

// Main Play / Pause click
if (playBtn) {
    playBtn.addEventListener("click", () => {
        if (isPlaying) {
            pauseRadio();
        } else {
            playRadio();
        }
    });
}



// Volume Slider Event Listener
volumeSlider.addEventListener("input", (e) => {
    const val = e.target.value / 100;
    audio.volume = val;
    previousVolume = val;
    if (ytPlayerBridge && typeof ytPlayerBridge.setVolume === 'function') {
        try { ytPlayerBridge.setVolume(Math.round(val * 100)); } catch(e) {}
    }
    
    if (val === 0) {
        isMuted = true;
        updateVolumeIcon(0);
    } else {
        isMuted = false;
        updateVolumeIcon(val);
    }
});

// Mute button click
volumeBtn.addEventListener("click", () => {
    if (isMuted) {
        audio.volume = previousVolume;
        volumeSlider.value = previousVolume * 100;
        isMuted = false;
        updateVolumeIcon(previousVolume);
    } else {
        previousVolume = audio.volume > 0 ? audio.volume : 0.8;
        audio.volume = 0;
        volumeSlider.value = 0;
        isMuted = true;
        updateVolumeIcon(0);
    }
});

// 6. AUDIO LOGIC & STATE HANDLING

function selectStation(stationId, noPlay = false) {
    if (ytPlayerBridge && typeof ytPlayerBridge.stopVideo === 'function') {
        try { ytPlayerBridge.stopVideo(); } catch(e) {}
    }
    const station = STATIONS[stationId];
    if (!station) return;
    
    activeStation = station;
    activeStationNameText.textContent = station.name;
    playerStationLogo.src = station.logo;
    
    if (station.accentColors && station.accentColors[0]) {
        document.documentElement.style.setProperty('--player-accent', station.accentColors[0]);
    }
    
    connectStationMetadata(stationId);
    
    if (noPlay) return;
    
    playRadio();
}

function setAudioSource(url) {
    audio.src = url;
    currentAudioUrl = url;
    audio.load();
}


// ── YOUTUBE AUDIO ENGINE DLA STACJI PLAYLISTOWYCH (np. Radio CC Women) ──


function initYtBridge() {
    if (ytPlayerBridge || typeof document === 'undefined') return;
    
    let host = document.getElementById('yt-audio-worker');
    if (!host) {
        host = document.createElement('div');
        host.id = 'yt-audio-worker';
        host.style.cssText = 'position:fixed;bottom:-9999px;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;z-index:-1;';
        document.body.appendChild(host);
    }

    function createPlayer() {
        if (!window.YT || !window.YT.Player) return;
        ytPlayerBridge = new window.YT.Player('yt-audio-worker', {
            height: '1',
            width: '1',
            playerVars: {
                autoplay: 0,
                controls: 0,
                disablekb: 1,
                fs: 0,
                playsinline: 1,
                rel: 0
            },
            events: {
                onReady: () => {
                    ytBridgeReady = true;
                    if (ytPendingPlay && activeStation && activeStation.youtubePlaylistId) {
                        ytPendingPlay = false;
                        playRadio();
                    }
                },
                onStateChange: (event) => {
                    if (event.data === window.YT.PlayerState.PLAYING) {
                        isPlaying = true;
                        updatePlayerUI(true);
                        playerStatusText.textContent = "";
                        try {
                            const data = ytPlayerBridge.getVideoData();
                            if (data && data.title) {
                                playerTrackTitle.textContent = `${activeStation.name} — ${data.title}`;
                            }
                        } catch(e) {}
                    } else if (event.data === window.YT.PlayerState.PAUSED || event.data === window.YT.PlayerState.ENDED) {
                        if (activeStation && activeStation.youtubePlaylistId) {
                            isPlaying = false;
                            updatePlayerUI(false);
                            playerStatusText.textContent = "";
                        }
                    }
                },
                onError: () => {
                    if (activeStation && activeStation.youtubePlaylistId) {
                        isPlaying = false;
                        updatePlayerUI(false);
                        playerStatusText.textContent = "Błąd strumienia";
                    }
                }
            }
        });
    }

    if (window.YT && window.YT.Player) {
        createPlayer();
    } else {
        const prevInit = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
            if (typeof prevInit === 'function') prevInit();
            createPlayer();
        };
        if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
            const tag = document.createElement('script');
            tag.src = "https://www.youtube.com/iframe_api";
            document.head.appendChild(tag);
        }
    }
}
// Performance First (Wave 1): YouTube iframe_api ładujemy wyłącznie leniwie po kliknięciu
// stacji playlistowej YT (np. Radio CC Women), a nie na starcie każdej wizyty.

function playRadio() {
    isPlaying = true;
    updatePlayerUI(true);
    playerStatusText.textContent = "Łączenie...";
    
    let targetUrl = "";
    let seekOffset = 0;
    
    if (activeStation.id === "instrumental_worship") {
        if (worshipPlaylist && worshipPlaylist.length > 0) {
            const totalDur = worshipPlaylist.reduce((acc, t) => acc + (t.duration || 240), 0);
            const epochSeconds = Math.floor(Date.now() / 1000);
            let remaining = epochSeconds % (totalDur || 5000);
            let targetIndex = 0;
            let seekSeconds = 0;
            for (let i = 0; i < worshipPlaylist.length; i++) {
                const dur = worshipPlaylist[i].duration || 240;
                if (remaining < dur) {
                    targetIndex = i;
                    seekSeconds = remaining;
                    break;
                }
                remaining -= dur;
            }
            worshipTrackIndex = targetIndex;
            const currentTrack = worshipPlaylist[targetIndex];
            targetUrl = currentTrack.url;
            seekOffset = seekSeconds;
            playerTrackTitle.textContent = `${currentTrack.title} — ${currentTrack.artist || 'Christian Culture'}`;
        } else {
            targetUrl = "./audio/worship/CCM%20(1).mp3";
            playerTrackTitle.textContent = "Instrumental Worship — Christian Culture";
        }
    } else if (activeStation.id === 'biblia_spiewana') {
        if (bibliaSpiewanaPlaylist && bibliaSpiewanaPlaylist.length > 0) {
            const totalDur = bibliaSpiewanaPlaylist.reduce((acc, t) => acc + (t.duration || 240), 0);
            const epochSeconds = Math.floor(Date.now() / 1000);
            let remaining = epochSeconds % (totalDur || 7440);
            let targetIndex = 0;
            let seekSeconds = 0;
            for (let i = 0; i < bibliaSpiewanaPlaylist.length; i++) {
                const dur = bibliaSpiewanaPlaylist[i].duration || 240;
                if (remaining < dur) {
                    targetIndex = i;
                    seekSeconds = remaining;
                    break;
                }
                remaining -= dur;
            }
            bibliaSpiewanaTrackIndex = targetIndex;
            const currentTrack = bibliaSpiewanaPlaylist[targetIndex];
            targetUrl = currentTrack.url;
            seekOffset = seekSeconds;
            playerTrackTitle.textContent = `${currentTrack.title} — ${currentTrack.artist || 'Christian Culture'}`;
        } else {
            targetUrl = "./audio/biblia_spiewana/%C5%9Apiewane%20Przypowie%C5%9Bci%20Salomona%201.mp3";
            playerTrackTitle.textContent = "Biblia Śpiewana — Śpiewane Przypowieści Salomona";
        }
    } else if (activeStation.id === 'global_biblia') {
        if (globalPlaylist && globalPlaylist.length > 0) {
            const totalDur = totalDuration || globalPlaylist.reduce((acc, t) => acc + (t.duration || 240), 0);
            const epochSeconds = Math.floor(Date.now() / 1000);
            let remaining = epochSeconds % (totalDur || 50000);
            let targetIndex = 0;
            let seekSeconds = 0;
            for (let i = 0; i < globalPlaylist.length; i++) {
                const dur = globalPlaylist[i].duration || 240;
                if (remaining < dur) {
                    targetIndex = i;
                    seekSeconds = remaining;
                    break;
                }
                remaining -= dur;
            }
            globalBibleTrackIndex = targetIndex;
            const currentTrack = globalPlaylist[targetIndex];
            targetUrl = currentTrack.url;
            seekOffset = seekSeconds;
            playerTrackTitle.textContent = `${currentTrack.bookName} — Chapter ${currentTrack.chapter}`;
        } else {
            targetUrl = "https://ebible.org/eng-web/mp3/01_01_Matthew.mp3";
            playerTrackTitle.textContent = "Global Bible (English WEB) — Matthew 1";
        }
    } else if (activeStation.id === 'pozytywne_audio') {
        if (pozytywneAudioPlaylist && pozytywneAudioPlaylist.length > 0) {
            const totalDur = pozytywneAudioTotalDuration || pozytywneAudioPlaylist.reduce((acc, t) => acc + (t.durationSec || 600), 0);
            const epochSeconds = Math.floor(Date.now() / 1000);
            let remaining = epochSeconds % (totalDur || 50000);
            let targetIndex = 0;
            let seekSeconds = 0;
            for (let i = 0; i < pozytywneAudioPlaylist.length; i++) {
                const dur = pozytywneAudioPlaylist[i].durationSec || 600;
                if (remaining < dur) {
                    targetIndex = i;
                    seekSeconds = remaining;
                    break;
                }
                remaining -= dur;
            }
            pozytywneAudioTrackIndex = targetIndex;
            const currentTrack = pozytywneAudioPlaylist[targetIndex];
            targetUrl = currentTrack.url;
            seekOffset = seekSeconds;
            playerTrackTitle.textContent = `${currentTrack.bookTitle} — ${currentTrack.chapterTitle}`;
        } else {
            targetUrl = "https://audio.pozytywneaudio.pl/audiobooki/zycie-ma-sens/001.mp3";
            playerTrackTitle.textContent = "Pozytywne Audio — Życie ma sens (Wstęp)";
        }
    } else {
        // Live radio streams (Radio PL, Radio Global, Radio Biblia)
        targetUrl = activeStation.streamUrl;
    }
    
    if (activeStation && activeStation.youtubePlaylistId) {
        audio.pause();
        audio.removeAttribute('src');
        currentAudioUrl = "";
        if (!ytBridgeReady || !ytPlayerBridge) {
            ytPendingPlay = true;
            playerStatusText.textContent = "Łączenie...";
            initYtBridge();
            return;
        }
        playerStatusText.textContent = "Łączenie...";
        try {
            ytPlayerBridge.loadPlaylist({
                list: activeStation.youtubePlaylistId,
                listType: 'playlist',
                index: 0,
                startSeconds: 0
            });
        } catch(e) {
            console.error("YT loadPlaylist error:", e);
        }
        isPlaying = true;
        updatePlayerUI(true);
        return;
    }

    if (!targetUrl) {
        audio.pause();
        audio.removeAttribute('src');
        currentAudioUrl = "";
        playerTrackTitle.textContent = `${activeStation.name} — ${activeStation.tagline || 'Wkrótce emisja 24/7'}`;
        playerStatusText.textContent = "Oczekuje na emisję";
        isPlaying = false;
        updatePlayerUI(false);
        return;
    }

    if (targetUrl) {
        if (currentAudioUrl !== targetUrl || !audio.src) {
            audio.src = targetUrl;
            currentAudioUrl = targetUrl;
        }
        if (seekOffset > 0) {
            try { audio.currentTime = seekOffset; } catch(e) {}
        }
    }
    
    const playPromise = audio.play();
    
    if (playPromise !== undefined) {
        playPromise.then(() => {
            playerStatusText.textContent = "";
            updatePlayerUI(true);
        }).catch(error => {
            console.error("Audio playback error:", error);
            if (error && error.name === "AbortError") {
                // Playback was superseded by another load, ignore
                return;
            }
            isPlaying = false;
            updatePlayerUI(false);
            if (error && error.name === "NotAllowedError") {
                playerStatusText.textContent = "Kliknij Play, aby włączyć";
            } else {
                playerStatusText.textContent = "Błąd połączenia";
            }
        });
    }
}

let fadeInterval = null;

function stopFade() {
    if (fadeInterval) {
        clearInterval(fadeInterval);
        fadeInterval = null;
    }
}

function pauseRadio() {
    isPlaying = false;
    updatePlayerUI(false);
    playerStatusText.textContent = "";
    stopFade();
    if (ytPlayerBridge && typeof ytPlayerBridge.pauseVideo === 'function') {
        try { ytPlayerBridge.pauseVideo(); } catch(e) {}
    }
    audio.pause();
    audio.volume = previousVolume;
    
    // Clear audio source on pause only for live streams so they don't buffer outdated content
    if (activeStation && activeStation.id !== "instrumental_worship" && activeStation.id !== "biblia_spiewana" && activeStation.id !== "global_biblia" && activeStation.id !== "pozytywne_audio") {
        audio.removeAttribute("src");
        audio.load();
        currentAudioUrl = "";
    }
}

function fadeAudioOut(callback) {
    stopFade();
    const fadeSteps = 10;
    const fadeIntervalTime = 30; // 300ms total fade out
    const initialVolume = audio.volume;
    let currentStep = 0;
    
    fadeInterval = setInterval(() => {
        currentStep++;
        const targetVol = initialVolume * (1 - currentStep / fadeSteps);
        audio.volume = Math.max(0, targetVol);
        
        if (currentStep >= fadeSteps) {
            stopFade();
            if (callback) callback();
        }
    }, fadeIntervalTime);
}

function fadeAudioIn(targetVolume) {
    stopFade();
    audio.volume = 0;
    const fadeSteps = 10;
    const fadeIntervalTime = 35; // 350ms total fade in
    let currentStep = 0;
    
    fadeInterval = setInterval(() => {
        currentStep++;
        const targetVol = targetVolume * (currentStep / fadeSteps);
        audio.volume = Math.min(targetVolume, targetVol);
        
        if (currentStep >= fadeSteps) {
            stopFade();
        }
    }, fadeIntervalTime);
}

// Audio Buffering Event Listeners
// Preload playlists immediately for instant playback and gesture preservation
// Playlists preloaded

audio.addEventListener("waiting", () => {
    if (isPlaying) {
        playerStatusText.textContent = "Buforowanie...";
    }
});

audio.addEventListener("playing", () => {
    isPlaying = true;
    updatePlayerUI(true);
    playerStatusText.textContent = "";
});

audio.addEventListener("pause", () => {
    if (audio.paused && !isPlaying) {
        updatePlayerUI(false);
    }
});

audio.addEventListener("stalled", () => {
    if (isPlaying) {
        playerStatusText.textContent = "Problemy z siecią...";
    }
});

audio.addEventListener("error", (e) => {
    const err = audio.error;
    if (!audio.getAttribute("src")) return;
    if (err && err.code === 1) {
        // MEDIA_ERR_ABORTED: Previous request aborted during track change, ignore safely
        return;
    }
    console.error("Audio player error event:", err);
    if (isPlaying) {
        isPlaying = false;
        updatePlayerUI(false);
        playerStatusText.textContent = "Błąd strumienia";
    }
});




// Update play/pause buttons visually
function updatePlayerUI(playing) {
    const hBtn = document.getElementById("heroPlayBtn");
    if (playing) {
        if (playBtn) {
            playBtn.classList.add("playing");
            playBtn.style.boxShadow = `0 0 25px ${activeStation && activeStation.accentColors ? activeStation.accentColors[0] : '#d4af37'}`;
        }
        if (playIcon) playIcon.className = "fa-solid fa-pause";
        if (playerStationLogo) playerStationLogo.style.animation = "pulseGlow 2s infinite ease-in-out";
        if (hBtn) {
            hBtn.innerHTML = '<i class="fa-solid fa-pause"></i> Zatrzymaj Radio';
            hBtn.style.boxShadow = '0 0 25px rgba(212, 175, 55, 0.7)';
        }
    } else {
        if (playBtn) {
            playBtn.classList.remove("playing");
            playBtn.style.boxShadow = "none";
        }
        if (playIcon) playIcon.className = "fa-solid fa-play";
        if (playerStationLogo) playerStationLogo.style.animation = "none";
        if (hBtn) {
            hBtn.innerHTML = '<i class="fa-solid fa-play"></i> Słuchaj Radia';
            hBtn.style.boxShadow = 'none';
        }
    }
    syncVisualizerState();
}

// Dynamic volume icon changer
function updateVolumeIcon(vol) {
    if (vol === 0) {
        volumeIcon.className = "fa-solid fa-volume-xmark";
    } else if (vol < 0.4) {
        volumeIcon.className = "fa-solid fa-volume-low";
    } else {
        volumeIcon.className = "fa-solid fa-volume-high";
    }
}

async function loadPozytywneAudioPlaylist() {
    if (pozytywneAudioPlaylist.length > 0) return;
    try {
        const res = await fetch("./pozytywne_audio_playlist.json");
        pozytywneAudioPlaylist = await res.json();
        pozytywneAudioTotalDuration = pozytywneAudioPlaylist.reduce((acc, item) => acc + (item.durationSec || 600), 0);
    } catch (e) {
        console.error("Failed to load pozytywne_audio_playlist.json", e);
    }
}
loadPozytywneAudioPlaylist();

async function loadGlobalPlaylist() {
    if (globalPlaylist.length > 0) return;
    try {
        const res = await fetch("./playlist.json");
        globalPlaylist = await res.json();
        totalDuration = globalPlaylist.reduce((acc, item) => acc + item.duration, 0);
    } catch (e) {
        console.error("Failed to load playlist.json", e);
    }
}

async function updateGlobalBibleRadioState() {
    await loadGlobalPlaylist();
    if (globalPlaylist.length === 0) return;
    const currentTrack = globalPlaylist[globalBibleTrackIndex] || globalPlaylist[0];
    const expectedTitle = `${currentTrack.bookName} — Chapter ${currentTrack.chapter}`;
    if (playerTrackTitle.textContent !== expectedTitle) {
        playerTrackTitle.textContent = expectedTitle;
    }
}

// 7. REAL-TIME TRACK METADATA AUTOMATION (VIA ZENO.FM SSE)
function connectStationMetadata(stationId) {
    if (globalBibleTimer) {
        clearInterval(globalBibleTimer);
        globalBibleTimer = null;
    }
    // Close previous EventSource connection if it exists
    if (metadataEventSource) {
        metadataEventSource.close();
        metadataEventSource = null;
    }
    
    if (stationId === "instrumental_worship") {
        if (worshipPlaylist.length > 0) {
            const tr = worshipPlaylist[worshipTrackIndex] || worshipPlaylist[0];
            playerTrackTitle.textContent = `${tr.title} — ${tr.artist || 'Christian Culture'}`;
        } else {
            playerTrackTitle.textContent = "Instrumental Worship Music — Christian Culture";
        }
        return;
    }
    
    if (stationId === "biblia_spiewana") {
        if (bibliaSpiewanaPlaylist.length > 0) {
            const tr = bibliaSpiewanaPlaylist[bibliaSpiewanaTrackIndex] || bibliaSpiewanaPlaylist[0];
            playerTrackTitle.textContent = `${tr.title} — ${tr.artist || 'Christian Culture'}`;
        } else {
            playerTrackTitle.textContent = "Biblia Śpiewana — Śpiewane Przypowieści Salomona";
        }
        return;
    }

    if (stationId === "global_biblia") {
        if (globalPlaylist.length > 0) {
            const tr = globalPlaylist[globalBibleTrackIndex] || globalPlaylist[0];
            playerTrackTitle.textContent = `${tr.bookName} — Chapter ${tr.chapter}`;
        } else {
            playerTrackTitle.textContent = "Global Bible (English WEB) — Matthew 1";
        }
        return;
    }

    if (stationId === "pozytywne_audio") {
        if (pozytywneAudioPlaylist.length > 0) {
            const tr = pozytywneAudioPlaylist[pozytywneAudioTrackIndex] || pozytywneAudioPlaylist[0];
            playerTrackTitle.textContent = `${tr.bookTitle} — ${tr.chapterTitle}`;
        } else {
            playerTrackTitle.textContent = "Pozytywne Audio — 26 Audiobooków (Pętla 24/7)";
            loadPozytywneAudioPlaylist();
        }
        return;
    }
    
    const station = STATIONS[stationId];
    if (!station || !station.streamUrl) return;
    
    // Set placeholder tracker text initially
    playerTrackTitle.textContent = "Wczytywanie informacji o utworze...";
    
    // Get mount ID from streamUrl (last segment of the URL)
    const mountId = station.streamUrl.split('/').pop();
    if (!mountId || mountId.endsWith('.mp3')) return;
    
    const sseUrl = `https://api.zeno.fm/mounts/metadata/subscribe/${mountId}`;
    
    try {
        metadataEventSource = new EventSource(sseUrl);
        
        metadataEventSource.onmessage = function(event) {
            try {
                const data = JSON.parse(event.data);
                if (data && data.streamTitle) {
                    const cleanTitle = data.streamTitle.trim();
                    if (cleanTitle && playerTrackTitle.textContent !== cleanTitle) {
                        playerTrackTitle.textContent = cleanTitle;
                    }
                }
            } catch (e) {
                console.error("Error parsing Zeno.fm metadata event:", e);
            }
        };
        
        metadataEventSource.onerror = function(err) {
            console.warn("EventSource metadata connection lost. Switching to local fallback.");
            if (metadataEventSource) {
                metadataEventSource.close();
                metadataEventSource = null;
            }
            updateLocalTrackTitleFallback();
        };
    } catch (error) {
        console.error("Failed to initialize Zeno.fm metadata EventSource:", error);
        updateLocalTrackTitleFallback();
    }
}

function updateLocalTrackTitleFallback() {
    // Do not run fallback if active EventSource is successfully running
    if (metadataEventSource && metadataEventSource.readyState === EventSource.OPEN) {
        return;
    }
    
    const tracksList = activeStation.tracks;
    if (!tracksList || tracksList.length === 0) {
        playerTrackTitle.textContent = activeStation.name + " - Transmisja na żywo";
        return;
    }
    
    // Fallback: cycle local mock tracks every 180 seconds based on current epoch time
    const secondEpoch = Math.floor(Date.now() / 1000);
    const idx = Math.floor((secondEpoch / 180) % tracksList.length);
    const currentSong = tracksList[idx];
    
    if (playerTrackTitle.textContent !== currentSong) {
        playerTrackTitle.textContent = currentSong;
    }
}

// 8. HIGH-PERFORMANCE DYNAMIC CANVAS VISUALIZER
// (state vars hoisted above initializeApp to prevent TDZ ReferenceError in ES module init)

function ensureVisualizerBars() {
    if (visualizerBars) return visualizerBars;
    visualizerBars = [];
    for (let i = 0; i < VISUALIZER_BAR_COUNT; i++) {
        visualizerBars.push({
            x: 0,
            targetHeight: 4,
            currentHeight: 4,
            speed: 0.1 + Math.random() * 0.15
        });
    }
    return visualizerBars;
}

function getVisualizerGradient(height) {
    const c0 = (activeStation && activeStation.accentColors && activeStation.accentColors[0]) || '#C4A35A';
    const c1 = (activeStation && activeStation.accentColors && activeStation.accentColors[1]) || c0;
    const key = `${activeStation ? activeStation.id : 'default'}|${c0}|${c1}|${height}`;
    if (!visualizerGrad || visualizerGradKey !== key) {
        const grad = canvasCtx.createLinearGradient(0, height, 0, 0);
        grad.addColorStop(0, c0);
        grad.addColorStop(1, c1);
        visualizerGrad = grad;
        visualizerGradKey = key;
    }
    return visualizerGrad;
}

function resizeCanvas() {
    if (!visualizerCanvas || !visualizerCanvas.parentElement) return;
    const parent = visualizerCanvas.parentElement;
    visualizerCanvas.width = parent.clientWidth;
    visualizerCanvas.height = 45;
    visualizerGradKey = "";
}

function drawVisualizerFrame(forceStatic) {
    if (!visualizerCanvas || !canvasCtx) return;
    const width = visualizerCanvas.width;
    const height = visualizerCanvas.height;
    if (!width || !height) return;

    const bars = ensureVisualizerBars();
    canvasCtx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    canvasCtx.fillRect(0, 0, width, height);

    const padding = 4;
    const totalPadding = padding * (VISUALIZER_BAR_COUNT - 1);
    const barWidth = (width - totalPadding) / VISUALIZER_BAR_COUNT;

    if (!forceStatic && isPlaying) {
        waveOffset += 0.08;
    }

    canvasCtx.fillStyle = getVisualizerGradient(height);

    for (let i = 0; i < VISUALIZER_BAR_COUNT; i++) {
        const bar = bars[i];
        if (!forceStatic && isPlaying) {
            const sineVal1 = Math.sin(i * 0.3 + waveOffset);
            const sineVal2 = Math.cos(i * 0.7 - waveOffset * 1.5);
            const randomNoise = Math.sin(Date.now() * bar.speed * 0.03) * 0.4;
            bar.targetHeight = 6 + Math.abs(sineVal1 * 0.5 + sineVal2 * 0.35 + randomNoise * 0.15) * (height - 12);
            bar.currentHeight += (bar.targetHeight - bar.currentHeight) * 0.2;
        } else {
            bar.targetHeight = 2.5 + Math.abs(Math.sin(i * 0.18)) * 2.5;
            bar.currentHeight = bar.targetHeight;
        }
        const barX = i * (barWidth + padding);
        const barY = height - bar.currentHeight - 2;
        drawRoundedRect(canvasCtx, barX, barY, barWidth, bar.currentHeight, 2);
    }
}

function visualizerLoop(now) {
    if (!isPlaying || document.hidden) {
        animFrameId = null;
        drawVisualizerFrame(true);
        return;
    }
    animFrameId = requestAnimationFrame(visualizerLoop);
    if (now - visualizerLastFrameMs < 33) return;
    visualizerLastFrameMs = now;
    drawVisualizerFrame(false);
}

function syncVisualizerState() {
    if (document.body) {
        document.body.classList.toggle('cc-audio-playing', !!isPlaying);
    }
    if (!visualizerCanvas || !canvasCtx) return;
    if (isPlaying && !document.hidden) {
        if (animFrameId === null) {
            visualizerLastFrameMs = 0;
            animFrameId = requestAnimationFrame(visualizerLoop);
        }
    } else {
        if (animFrameId !== null) {
            cancelAnimationFrame(animFrameId);
            animFrameId = null;
        }
        drawVisualizerFrame(true);
    }
}

function startVisualizer() {
    ensureVisualizerBars();
    syncVisualizerState();
}

// Helper to draw rounded visualizer bars
function drawRoundedRect(ctx, x, y, width, height, radius) {
    if (height < 2) height = 2; // prevent zero-height errors
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height);
    ctx.lineTo(x, y + height);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.fill();
}

// 9. SMOOTH LINK SCROLLING & DIRECT HASH ROUTING (ROBUST RECT COORDINATES)
function smoothScrollToElement(targetElement) {
    if (!targetElement) return;
    const headerOffset = 80;
    const elementPosition = targetElement.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
    window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
    });
}

document.querySelectorAll('.scroll-to').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (!targetId || targetId === '#') return;
        
        // Close side drawer if open
        const drawer = document.getElementById("sideDrawer");
        const drawerOverlay = document.getElementById("drawerOverlay");
        if (drawer) drawer.classList.remove("open");
        if (drawerOverlay) drawerOverlay.classList.remove("visible");

        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            smoothScrollToElement(targetElement);
            if (history.pushState) {
                history.pushState(null, null, targetId);
            }
        }
    });
});

// Obsługa bezpośredniego wejścia z linku z hashem (np. https://polskieradio.cc/#aktualnosci-sierpien)
function handleInitialHashScroll() {
    if (window.location.hash) {
        try {
            const target = document.querySelector(window.location.hash);
            if (target) {
                setTimeout(() => smoothScrollToElement(target), 150);
                setTimeout(() => smoothScrollToElement(target), 500);
                setTimeout(() => smoothScrollToElement(target), 1200);
            }
        } catch(e) {}
    }
}
window.addEventListener('load', handleInitialHashScroll);
window.addEventListener('hashchange', handleInitialHashScroll);

// 10. HERO PLAY BUTTON AUTO-PLAY LOGIC
const heroPlayBtn = document.getElementById("heroPlayBtn");
if (heroPlayBtn) {
    heroPlayBtn.addEventListener("click", (e) => {
        e.preventDefault();
        if (isPlaying) {
            pauseRadio();
        } else {
            playRadio();
        }
    });
}

// 11. FLOATING BACK TO TOP BUTTON LOGIC
const backToTopBtn = document.getElementById("backToTopBtn");
if (backToTopBtn) {
    window.addEventListener("scroll", () => {
        if (window.scrollY > 300) {
            backToTopBtn.classList.add("visible");
        } else {
            backToTopBtn.classList.remove("visible");
        }
    });

    backToTopBtn.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
}

// 12. DECALOGUE MODAL LOGIC
const BIBLE_DECALOGUE = [
  { num: "1", text: "I mówił Pan wszystkie te słowa:" },
  { num: "2", text: "„Jam jest Pan, Bóg twój, którym cię wywiódł z ziemi egipskiej, z domu niewoli." },
  { num: "3", text: "Nie będziesz miał bogów cudzych przede mną." },
  { num: "4", text: "Nie uczynisz sobie obrazu rytego ani żadnej podobizny tego, co jest na niebie w górze i co na ziemi nisko, ani z tych rzeczy, które są w wodach pod ziemią." },
  { num: "5", text: "Nie będziesz się im kłaniał ani służył. Ja jestem Pan, Bóg twój, mocny, zawistny, karzący nieprawość ojców na synach do trzeciego i czwartego pokolenia tych, którzy mnie nienawidzą," },
  { num: "6", text: "a czyniący miłosierdzie tysiącom tych, którzy mię miłują i strzegą przykazań moich." },
  { num: "7", text: "Nie będziesz brał imienia Pana, Boga twego, nadaremno; bo nie będzie miał Pan za niewinnego tego, który by wziął imię Pana, Boga swego, nadaremno." },
  { num: "8", text: "Pamiętaj, abyś dzień sobotni święcił." },
  { num: "9", text: "Sześć dni robić będziesz i będziesz wykonywał wszystkie roboty twoje;" },
  { num: "10", text: "ale dnia siódmego sabat Pana, Boga twego, jest: nie będziesz wykonywał weń żadnej roboty, ty i syn twój, i córka twoja, sługa twój i służebnica twoja, bydlę twoje i gość, który jest między bramami twymi." },
  { num: "11", text: "Przez sześć dni bowiem czynił Pan niebo i ziemię, i morze, i wszystko, co w nich jest, a odpoczął dnia siódmego; i dlatego pobłogosławił Pan dniowi sobotniemu i poświęcił go." },
  { num: "12", text: "Czcij ojca twego i matkę twoją, abyś długo żył na ziemi, którą Pan, Bóg twój, da tobie." },
  { num: "13", text: "Nie będziesz zabijał." },
  { num: "14", text: "Nie będziesz cudzołożył." },
  { num: "15", text: "Nie będziesz kradzieży czynił." },
  { num: "16", text: "Nie będziesz mówił fałszywego świadectwa przeciw bliźniemu twemu." },
  { num: "17", text: "Nie będziesz pożądał domu bliźniego twego, ani będziesz pragnął żony jego, ani sługi, ani służebnicy, ani wołu, ani osła, ani żadnej rzeczy, która jego jest”." }
];

document.addEventListener("DOMContentLoaded", () => {
    const decalogueModal = document.getElementById("decalogueModal");
    const decalogueModalOverlay = document.getElementById("decalogueModalOverlay");
    const decalogueCloseBtn = document.getElementById("decalogueCloseBtn");
    const navDecalogueLink = document.getElementById("navDecalogueLink");
    const headerDecalogueBtn = document.getElementById("headerDecalogueBtn");
    const decalogueContentBox = document.querySelector("#decalogueContentBox .decalogue-list");
    
    // Render Dekalog list
    if (decalogueContentBox) {
        decalogueContentBox.innerHTML = "";
        BIBLE_DECALOGUE.forEach(item => {
            const div = document.createElement("div");
            div.style.display = "flex";
            div.style.gap = "1rem";
            div.style.padding = "1rem";
            div.style.background = "rgba(255,255,255,0.02)";
            div.style.borderRadius = "0.75rem";
            div.style.border = "1px solid rgba(255,255,255,0.05)";
            
            const numSpan = document.createElement("span");
            numSpan.style.color = "#C5A059";
            numSpan.style.fontWeight = "900";
            numSpan.style.minWidth = "25px";
            numSpan.innerText = item.num + ".";
            
            const textP = document.createElement("p");
            textP.style.margin = "0";
            textP.innerText = item.text;
            
            div.appendChild(numSpan);
            div.appendChild(textP);
            decalogueContentBox.appendChild(div);
        });
    }

    const openDecalogue = (e) => {
        if(e) e.preventDefault();
        if(decalogueModal) {
            decalogueModal.style.display = "flex";
            setTimeout(() => { decalogueModal.classList.add("open"); }, 10);
            document.body.style.overflow = "hidden";
        }
        if(typeof closeDrawer === "function") closeDrawer();
    };

    const closeDecalogue = () => {
        if(decalogueModal) {
            decalogueModal.classList.remove("open");
            document.body.style.overflow = "";
            setTimeout(() => { decalogueModal.style.display = "none"; }, 300);
        }
    };

    if(navDecalogueLink) navDecalogueLink.addEventListener("click", openDecalogue);
    if(headerDecalogueBtn) headerDecalogueBtn.addEventListener("click", openDecalogue);
    if(decalogueCloseBtn) decalogueCloseBtn.addEventListener("click", closeDecalogue);
    if(decalogueModalOverlay) decalogueModalOverlay.addEventListener("click", closeDecalogue);
    
    // Copy and Share functionality
    const getDecalogueText = () => {
        return "DEKALOG (DZIESIĘCIORO PRZYKAZAŃ)\nwedług tekstu: Pismo Święte Starego i Nowego Testamentu, wyd. 1962\n\n" + 
            BIBLE_DECALOGUE.map(v => `${v.num} ${v.text}`).join('\n');
    };

    const btnCopy = document.getElementById("btnCopyDecalogue");
    if (btnCopy) {
        btnCopy.addEventListener("click", () => {
            navigator.clipboard.writeText(getDecalogueText()).then(() => {
                alert("Skopiowano do schowka!");
            }).catch(err => {
                console.error("Błąd kopiowania:", err);
            });
        });
    }

    const btnShare = document.getElementById("btnShareDecalogue");
    if (btnShare) {
        btnShare.addEventListener("click", () => {
            const text = getDecalogueText();
            if (navigator.share) {
                navigator.share({ title: 'Dekalog', text: text }).catch(console.error);
            } else {
                navigator.clipboard.writeText(text).then(() => {
                    alert("Skopiowano do schowka! (Udostępnianie natywne nie jest obsługiwane na tym urządzeniu)");
                });
            }
        });
    }

    // === GOOGLE REVIEWS WIDGET LOGIC ===
    const reviewsTrack = document.getElementById("reviewsTrack");
    const reviewsDots = document.getElementById("reviewsDots");
    const prevBtn = document.getElementById("reviewsPrevBtn");
    const nextBtn = document.getElementById("reviewsNextBtn");
    
    if (reviewsTrack) {
        let currentIndex = 0;
        let reviews = [];
        let itemsPerView = 1;
        
        const updateItemsPerView = () => {
            const width = window.innerWidth;
            if (width >= 1024) {
                itemsPerView = 3;
            } else if (width >= 768) {
                itemsPerView = 2;
            } else {
                itemsPerView = 1;
            }
        };
        
        const renderReviews = () => {
            reviewsTrack.innerHTML = reviews.map(rev => `
                <div class="review-card">
                    <div class="review-card-inner">
                        <div>
                            <div class="review-header">
                                <div class="review-avatar">${rev.avatar || rev.author.substring(0,2)}</div>
                                <div class="review-meta">
                                    <div class="review-author">${rev.author}</div>
                                    <div class="review-date">${rev.date}</div>
                                </div>
                            </div>
                            <div class="review-stars">
                                ${Array(rev.rating).fill('<i class="fa-solid fa-star"></i>').join('')}
                            </div>
                            <p class="review-text">"${rev.text}"</p>
                        </div>
                    </div>
                </div>
            `).join('');
            
            // Render navigation dots
            const totalDots = Math.max(1, reviews.length - itemsPerView + 1);
            reviewsDots.innerHTML = Array(totalDots).fill(0).map((_, idx) => `
                <div class="reviews-dot ${idx === currentIndex ? 'active' : ''}" data-index="${idx}"></div>
            `).join('');
            
            // Attach dot click events
            document.querySelectorAll(".reviews-dot").forEach(dot => {
                dot.addEventListener("click", (e) => {
                    currentIndex = parseInt(e.target.getAttribute("data-index"));
                    slideCarousel();
                });
            });
            
            slideCarousel();
        };
        
        const slideCarousel = () => {
            const maxIndex = Math.max(0, reviews.length - itemsPerView);
            if (currentIndex > maxIndex) currentIndex = maxIndex;
            if (currentIndex < 0) currentIndex = 0;
            
            const cardWidth = reviewsTrack.querySelector(".review-card") ? reviewsTrack.querySelector(".review-card").getBoundingClientRect().width : 0;
            reviewsTrack.style.transform = `translateX(-${currentIndex * cardWidth}px)`;
            
            // Update active dot
            document.querySelectorAll(".reviews-dot").forEach((dot, idx) => {
                if (idx === currentIndex) {
                    dot.classList.add("active");
                } else {
                    dot.classList.remove("active");
                }
            });
        };
        
        // Fetch reviews from local JSON
        fetch('./reviews.json')
            .then(res => res.json())
            .then(data => {
                reviews = data;
                updateItemsPerView();
                renderReviews();
            })
            .catch(err => {
                console.error("Error loading reviews:", err);
            });
            
        // Event listeners
        if (prevBtn) {
            prevBtn.addEventListener("click", () => {
                if (currentIndex > 0) {
                    currentIndex--;
                    slideCarousel();
                } else {
                    currentIndex = Math.max(0, reviews.length - itemsPerView);
                    slideCarousel();
                }
            });
        }
        
        if (nextBtn) {
            nextBtn.addEventListener("click", () => {
                const maxIndex = Math.max(0, reviews.length - itemsPerView);
                if (currentIndex < maxIndex) {
                    currentIndex++;
                    slideCarousel();
                } else {
                    currentIndex = 0;
                    slideCarousel();
                }
            });
        }
        
        window.addEventListener("resize", () => {
            const oldItems = itemsPerView;
            updateItemsPerView();
            if (oldItems !== itemsPerView) {
                renderReviews();
            } else {
                slideCarousel();
            }
        });
    }
});
