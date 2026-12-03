import { renderLumiDashboard } from './lumi-dashboard.mjs';
// Build a dedicated entry from the canonical renderer; never fork the chat engine.
export function renderLumiPage(html) {
  if (!html.includes('id="directMessagesModal"') || !html.includes('manifest-lumina.json')) {
    throw new Error('LUMI: canonical chat/manifest contract is missing');
  }
  const assistantScript = html.match(/<script defer src="\/js\/cc-assistant\.js[^"]*"><\/script>/)?.[0] || '';
  if (assistantScript) html = html.replace(assistantScript, '');
  const title = 'LUMI MESS — chrześcijański komunikator | Christian Culture';
  const description = 'Rozmawiaj, poznawaj społeczność i dziel się wiarą. LUMI MESS łączy rozmowy LUMINA i Christian Culture w jednym miejscu.';
  html = html.replace(/<html(?:\s+[^>]*)?>/i, '<html lang="pl" data-lumina-theme="light" class="lumi-mess-page" data-no-onboarding="true">')
    .replace(/<meta name="viewport" content="[^"]*">/i, '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover, interactive-widget=resizes-content">')
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`)
    .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*(">)/g, `$1${description}$2`)
    .replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*(">)/g, `$1${title}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(">)/, '$1https://polskieradio.cc/mess$2')
    .replace(/(<meta property="og:url" content=")[^"]*(">)/, '$1https://polskieradio.cc/mess$2')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    .replace(/<link rel="manifest" href="manifest-lumina.json">/, '<link rel="manifest" href="/manifest-lumi.json">')
    .replace(/<script src="lumina-pwa-installer\.js[^\"]*"><\/script>/, '')
    .replace(/<script src="\/js\/lumina-theme-manager\.js[^"]*"><\/script>/g, '')
    .replace(/<button [^>]*id="luminaThemeSwitchBtn"[^>]*>[\s\S]*?<\/button>/g, '')
    .replace(/(<meta name="apple-mobile-web-app-title" content=")[^"]*(">)/, '$1LUMI MESS$2')
    // @007 etap 2 (L0 30.11.2026): jedna tożsamość w aplikacji — nazwa LUMI MESS i logo LM (jak ikona na telefonie).
    .replace(/<div class="chat-header-logo-icon">\s*<i class="fa-solid fa-comments"><\/i>\s*<\/div>/, '<div class="chat-header-logo-icon lumi-mess-logo"><img src="/images/chat/lumi-mess-logo-96.webp" alt="" width="40" height="40"></div>')
    .replace('<h3>LUMI Messenger</h3>', '<h3>LUMI MESS</h3>')
    .replace('LUMI Messenger &bull; Konfiguracja i Konto', 'LUMI MESS &bull; Ustawienia i konto')
    .replace(/\/js\/cc-chat-integration\.js\?v=[\w-]+/g, '/js/cc-chat-integration.js?v=20261120_prayer40dm')
    .replace(/(<form id="publicChatForm"[^>]*>[\s\S]*?<\/form>)/, '$1<a class="lumi-public-login" href="/lumina?action=login">Zaloguj się, aby napisać na czacie</a>')
    .replace('<button id="btnChatSettingsModal"', '<button id="btnLumiPublicChat" type="button" class="chat-header-more-btn" aria-label="Czat ogólny" title="Czat ogólny"><i class="fa-solid fa-comments" aria-hidden="true"></i></button><button id="btnChatHeaderMore" type="button" class="chat-header-more-btn" aria-expanded="false" aria-label="Radio, rozmowy i opcje pokoju" title="Radio, rozmowy i opcje pokoju"><span aria-hidden="true">⋯</span></button><button id="btnChatSettingsModal"')
    .replace('<!-- Profile Summary Card -->', `<div class="lumi-theme-setting">
      <label for="lumiChatTheme">Kolor aplikacji</label>
      <select id="lumiChatTheme"><option value="light">Biały</option><option value="dark">Ciemny</option></select>
    </div>
    <!-- Profile Summary Card -->`)
    .replace('</head>', `<script>
const lumiRoot = document.documentElement;
if (new URLSearchParams(location.search).get('embed') === '1') lumiRoot.classList.add('cc-mess-embedded');
// @007 (L0 30.11.2026): start aplikacji = logo, potem od razu czat ogólny (bez mignięcia ekranu powitalnego).
if (new URLSearchParams(location.search).get('room') === 'public') lumiRoot.classList.add('lumi-booting');
// @007 1.1.0: token powiadomień aplikacji Android przychodzi we fragmencie — przenieś do sesji i wyczyść adres.
try {
  const lumiNative = /(?:^#|&)lumi_native=([^&]+)/.exec(location.hash);
  if (lumiNative) {
    sessionStorage.setItem('lumi_native_fcm', decodeURIComponent(lumiNative[1]));
    history.replaceState(history.state, '', location.pathname + location.search);
  }
} catch(e) {}
try {
  if (localStorage.getItem('lumi_messenger_theme') === 'dark') lumiRoot.dataset.luminaTheme = 'dark';
} catch(e) {}
document.addEventListener('DOMContentLoaded', () => {
  const theme = document.getElementById('lumiChatTheme');
  if (!theme) return;
  theme.value = lumiRoot.dataset.luminaTheme;
  theme.addEventListener('change', () => {
    const value = theme.value === 'dark' ? 'dark' : 'light';
    lumiRoot.dataset.luminaTheme = value;
    try { localStorage.setItem('lumi_messenger_theme', value); } catch(e) {}
  });
});
</script>
<style>html.cc-mess-embedded #lumiLanding,html.cc-mess-embedded #lumiIntroOverlay{display:none!important}
#lumiBoot{display:none}
html.lumi-booting #lumiBoot{display:flex!important;position:fixed;inset:0;z-index:2147483646;align-items:center;justify-content:center;background:#0A0A0A;transition:opacity .28s ease}
html.lumi-booting #lumiBoot.is-done{opacity:0;pointer-events:none}
#lumiBoot img{width:144px;height:144px}
html.lumi-booting #lumiIntroOverlay{display:none!important}</style>
<link rel="stylesheet" href="/css/lumi-standalone.css?v=20261112_message_menu">
<link rel="stylesheet" href="/css/lumi-messenger-design.css?v=20261203_public_shortcut">
<link rel="stylesheet" href="/css/cc-assistant.css?v=20261127_mobile_layout">
${assistantScript.replace(/cc-assistant\.js[^"]*/, 'cc-assistant.js?v=20261129_mentions2')}
<script defer src="/js/lumi-standalone.js?v=20261203_public_shortcut"></script>
<script defer src="/js/lumi-dashboard.js?v=20261130_commander_only"></script>
<script defer src="/js/lumi-public-hub.js?v=20261203_4"></script>
<script defer src="/components/lumi-app-promo.js?v=20261130_2"></script>
<script defer src="/components/lumi-native-push.js?v=20261130_1"></script>
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'WebApplication',name:'LUMI MESS',url:'https://polskieradio.cc/mess',applicationCategory:'CommunicationApplication',description,inLanguage:'pl'})}</script>
</head>`)
    .replace('<body class="user-is-guest">', `<body class="user-is-guest lumi-standalone">
<div id="lumiBoot" role="dialog" aria-modal="false" aria-label="Uruchamianie LUMI MESS"><img src="/images/chat/lumi-boot-288.png" alt="LUMI MESS" width="144" height="144" fetchpriority="high"></div>
<div id="lumiIntroOverlay" class="lumi-intro-overlay" role="region" aria-label="Intro LUMI MESS">
  <div class="lumi-intro-video-wrap">
    <video id="lumiIntroVideo" class="lumi-intro-video" playsinline muted preload="none" poster="/images/chat/lumi-intro-poster.webp">
      <source id="lumiIntroSourceMobile" media="(orientation: portrait) and (max-width: 900px)" src="/images/chat/lumi-intro-mobile.mp4" type="video/mp4">
      <source id="lumiIntroSourceDesktop" src="/images/chat/lumi-intro.mp4" type="video/mp4">
    </video>
    <div class="lumi-intro-controls">
      <button type="button" id="lumiIntroSound" class="lumi-intro-btn lumi-intro-sound" aria-label="Włącz dźwięk">
        <span id="lumiIntroSoundIcon" aria-hidden="true">🔇</span> <span id="lumiIntroSoundText">Włącz dźwięk</span>
      </button>
      <button type="button" id="lumiIntroSkip" class="lumi-intro-btn lumi-intro-skip" aria-label="Pomiń intro i przejdź do komunikatora">
        Pomiń intro <span aria-hidden="true">×</span>
      </button>
    </div>
    <div class="lumi-intro-progress" aria-hidden="true">
      <div id="lumiIntroProgressBar" class="lumi-intro-progress-bar"></div>
    </div>
  </div>
</div>
${renderLumiDashboard()}`);
  if (!html.includes('id="lumiLanding"')) throw new Error('LUMI: body contract changed');
  return html;
}
