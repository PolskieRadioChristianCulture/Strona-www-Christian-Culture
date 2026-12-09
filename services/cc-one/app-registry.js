/**
 * CC ONE — Etap 01: Server/Edge App Registry & Canonical Service Contracts
 * Zero-cost static registry used by Cloudflare Worker (/api/cc-one/registry)
 * and automated Guardian contract tests. Never exposes private/Mission Control data.
 */

export const CC_ONE_VERSION = '1.0.0';

export const CC_ONE_CANONICAL_ASSETS = Object.freeze({
  'cc-core': '/js/cc-core.js?v=20261128_ccone1',
  'cc-identity': '/js/cc-identity-core.js?v=20261128_ccone1',
  'cc-pro': '/js/cc-pro-manager.js?v=20261128_ccone5',
  'cc-search-core': '/js/cc-search-core.js?v=20261128_ccone2',
  'cc-messenger-launcher': '/js/cc-messenger-launcher.js?v=20261128_ccone3',
  'ai-dla-jezusa': '/js/cc-ai-everywhere.js?v=20261128_ccone4',
  'cc-prefs': '/js/cc-prefs-core.js?v=20261128_ccone6',
  'cc-notifications': '/js/cc-notifications-core.js?v=20261128_ccone6',
  'cc-search': '/components/cc-omni-search.js?v=20261128_1',
  'lumi-messenger': '/js/cc-chat-integration.js?v=20261120_prayer40dm',
  'wspieramto': '/components/cc-wspieramto-modal.js?v=20261127_wt4',
  'cc-navigation': '/js/cc-mobile-edge.js?v=20261119_gold3',
  'cc-favorites': '/js/cc-favorites.js?v=20261120_fav4',
  'cc-tts': '/js/cc-universal-tts.js?v=20261128_ccone1',
  'cc-theme': '/js/lumina-theme-manager.js?v=20261007_guardian2',
  'cc-language': '/js/ekocc-i18n-core.js?v=20261128_ccone1',
  'cc-share': '/js/lumina-share.js?v=20261128_ccone1',
  'cc-analytics': '/js/cc-analytics.js?v=20261026_1'
});

export const CC_ONE_SERVICES = Object.freeze([
  { code: '01', id: 'cc-search', name: 'CC Search', priority: 'P0', canonicalUrl: '/wyszukiwarka', capabilities: ['search', 'suggest', 'filter'] },
  { code: '02', id: 'lumi-messenger', name: 'Lumi Messenger', priority: 'P0', canonicalUrl: '/mess', capabilities: ['dm', 'rooms', 'unread'] },
  { code: '03', id: 'ai-dla-jezusa', name: 'AI dla Jezusa', priority: 'P0', canonicalUrl: '/ai/aplikacja', capabilities: ['chat', 'scripture_study', 'context_actions'] },
  { code: '04', id: 'cc-identity', name: 'CC Identity', priority: 'P0', canonicalUrl: '/lumina-login', capabilities: ['session', 'verify', 'logout_all_tabs'] },
  { code: '05', id: 'cc-pro', name: 'CC PRO', priority: 'P0', canonicalUrl: '/wspieramto/panel', capabilities: ['entitlements', 'server_verify', 'badges'] },
  { code: '06', id: 'wspieramto', name: 'wspieramTO', priority: 'P0', canonicalUrl: '/wspieramto', capabilities: ['patronage', 'support_modal', 'panel'] },
  { code: '07', id: 'cc-player', name: 'CC Player', priority: 'P1', canonicalUrl: '/player', capabilities: ['radio', 'audio_queue', 'mutex'] },
  { code: '08', id: 'cc-tv', name: 'CC TV', priority: 'P1', canonicalUrl: '/cctv24', capabilities: ['tv_channels', 'schedule'] },
  { code: '09', id: 'cc-notifications', name: 'CC Notifications', priority: 'P1', canonicalUrl: '/mess', capabilities: ['push', 'unread_state', 'quiet_hours'] },
  { code: '10', id: 'cc-navigation', name: 'CC Navigation', priority: 'P1', canonicalUrl: '/', capabilities: ['edge_plus', 'drawer', 'mobile_nav'] },
  { code: '11', id: 'cc-favorites', name: 'CC Favorites', priority: 'P1', canonicalUrl: '/szukaj', capabilities: ['bookmarks', 'saved_items'] },
  { code: '12', id: 'cc-share', name: 'CC Share', priority: 'P1', canonicalUrl: '/', capabilities: ['canonical_share', 'clipboard'] },
  { code: '13', id: 'cc-bible', name: 'CC Bible', priority: 'P1', canonicalUrl: '/mojabiblia', capabilities: ['ubg', 'verses', 'scholar'] },
  { code: '14', id: 'cc-bible-audio', name: 'CC Bible Audio', priority: 'P1', canonicalUrl: '/biblia-audio', capabilities: ['audio_bible', 'progress'] },
  { code: '15', id: 'cc-tts', name: 'CC TTS', priority: 'P1', canonicalUrl: '/', capabilities: ['webspeech', 'karaoke', 'speed'] },
  { code: '16', id: 'cc-accessibility', name: 'CC Accessibility', priority: 'P1', canonicalUrl: '/', capabilities: ['wcag_2_2_aa', 'font_scale', 'reduced_motion'] },
  { code: '17', id: 'cc-settings', name: 'CC Settings', priority: 'P1', canonicalUrl: '/wspieramto/panel', capabilities: ['preferences', 'cross_tab_sync'] },
  { code: '18', id: 'cc-language', name: 'CC Language', priority: 'P1', canonicalUrl: '/', capabilities: ['i18n', 'locale_switch'] },
  { code: '19', id: 'cc-theme', name: 'CC Theme', priority: 'P2', canonicalUrl: '/', capabilities: ['light_dark', 'theme_sync'] },
  { code: '20', id: 'cc-analytics', name: 'CC Analytics', priority: 'P1', canonicalUrl: '/', capabilities: ['ga4', 'consent_guard'] },
  { code: '21', id: 'cc-content-registry', name: 'CC Content Registry', priority: 'P1', canonicalUrl: '/content-registry', capabilities: ['content_catalog', 'visibility_filter'] },
  { code: '22', id: 'cc-semantic-index', name: 'CC Semantic Index', priority: 'P1', canonicalUrl: '/semantic-index', capabilities: ['rag_index', 'knowledge_graph'] },
  { code: '23', id: 'cc-calendar', name: 'CC Calendar', priority: 'P2', canonicalUrl: '/kalendarz', capabilities: ['public_events', 'ics_export'] },
  { code: '24', id: 'cc-community', name: 'CC Community', priority: 'P2', canonicalUrl: '/lumina-tablica', capabilities: ['posts', 'comments', 'profiles'] },
  { code: '25', id: 'cc-help', name: 'CC Help', priority: 'P1', canonicalUrl: '/pomoc', capabilities: ['infolinia_nadzieja', 'crisis_help'] },
  { code: '26', id: 'cc-learning', name: 'CC Learning', priority: 'P2', canonicalUrl: '/akademia', capabilities: ['courses', 'sabbath_school_links', 'progress'] },
  { code: '27', id: 'cc-directory', name: 'CC Directory', priority: 'P2', canonicalUrl: '/aplikacje', capabilities: ['apps_hub', 'cards'] },
  { code: '28', id: 'cc-prayer', name: 'CC Prayer', priority: 'P2', canonicalUrl: '/modlitwa', capabilities: ['prayer_counter', 'private_intentions_no_ai'] },
  { code: '29', id: 'cc-downloads', name: 'CC Downloads', priority: 'P2', canonicalUrl: '/biblioteka', capabilities: ['assets', 'license_guard'] },
  { code: '30', id: 'cc-app-registry', name: 'CC App Registry', priority: 'P0', canonicalUrl: '/test/cc-one/', capabilities: ['registry', 'lazy_load', 'event_bus', 'health'] }
]);

export const CC_ONE_MODULES = Object.freeze([
  {
    id: 'organizer',
    name: 'Bliżej Boga 2027 — Biblijny Organizer',
    canonicalUrl: '/organizer',
    apiBase: '/api/organizer',
    category: 'formation',
    januaryOpen: true,
    yearRequiresPatron: true,
    capabilities: ['daily_bible_plan_365', 'daily_devotion_link', 'patron_entitlement', 'a5_print_pdf', 'privacy_export_delete']
  },
  {
    id: 'biblia-christian-culture',
    name: 'Biblia Christian Culture (BCC)',
    canonicalUrl: '/biblia-christian-culture/',
    category: 'scripture_translation',
    status: 'draft_preview',
    capabilities: ['four_layer_reader', 'pdf_epub_txt_export', 'webspeech_tts', 'elevenreader_export', 'voluntary_mission']
  }
]);

export function getAppRegistryPayload() {
  return {
    schemaVersion: '1.0.0',
    coreVersion: CC_ONE_VERSION,
    assetVersions: CC_ONE_CANONICAL_ASSETS,
    servicesCount: CC_ONE_SERVICES.length,
    services: CC_ONE_SERVICES,
    modules: CC_ONE_MODULES
  };
}

export function handleAppRegistryRequest(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }
  return new Response(JSON.stringify(getAppRegistryPayload()), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}
