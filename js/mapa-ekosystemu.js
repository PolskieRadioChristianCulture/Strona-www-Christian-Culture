/**
 * ══════════════════════════════════════════════════════════════════════════
 * MAPA CHRISTIAN CULTURE — SILNIK INTERAKTYWNEJ MAPY (JavaScript v3)
 * Wersja: 1.2.0 (Premium 2026 Mockup 1:1)
 * ══════════════════════════════════════════════════════════════════════════
 */

(function () {
  'use strict';

  // Stan aplikacji
  const state = {
    data: null,
    viewMode: 'galaxy', // 'galaxy' | 'tree'
    currentLayer: 'public', // 'public' | 'agents'
    agentsData: null,
    isCommander: false,
    selectedNodeId: null,
    selectedBranchId: 'radio-tv',
    activeFilter: 'all',
    statusFilter: null,
    searchQuery: '',
    expandedBranches: new Set(),
    activeTreeBranch: null, // pojedyncza aktywna kategoria (efekt domina)
    showAllTree: false,     // flaga "Pokaż wszystko"
    
    // Transformacje SVG grafu
    transform: {
      x: 0,
      y: 0,
      k: 1
    },
    isDragging: false,
    dragStart: { x: 0, y: 0 },
    lastTouchDistance: null
  };

  // Elementy DOM
  let els = {};

  // Bezpieczne kodowanie HTML
  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Inicjalizacja
  async function init() {
    cacheDom();
    bindEvents();

    try {
      const resp = await fetch('/data/ecosystem-map.json?v=' + Date.now());
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      state.data = await resp.json();
    } catch (err) {
      console.warn('Błąd ładowania /data/ecosystem-map.json, fallback...', err);
      if (window.__ECOSYSTEM_MAP_DATA__) {
        state.data = window.__ECOSYSTEM_MAP_DATA__;
      } else {
        return;
      }
    }

    state.activeTreeBranch = null;
    state.showAllTree = false;
    state.expandedBranches.clear();

    parseUrlParams();

    renderStats();
    renderTree();
    initGraphLayout();
    updateViewMode(state.viewMode);

    // Domyślnie załaduj dane dla pierwszego obszaru (Radio & TV), ale pozostaw panel zminimalizowany (jak na zrzucie Dowódcy)
    if (state.selectedNodeId) {
      selectNode(state.selectedNodeId, false);
    } else {
      selectBranch('radio-tv');
      closeSideCard();
    }

    // Sprawdź autoryzację Dowódcy do warstwy @A
    checkCommanderAccess();

    // Oblicz i wyrównaj dokładne wysokości widoku
    updateViewportHeights();
    try {
      if (localStorage.getItem('mapa_ctrl_bar_hidden') !== '0') {
        toggleControlBar(false);
      }
    } catch (e) {}

    // Uruchom dopasowanie do ekranu z uwzględnieniem pełnych etykiet po wyrenderowaniu
    requestAnimationFrame(() => {
      fitToScreen();
      setTimeout(fitToScreen, 150);
    });
  }

  function cacheDom() {
    els = {
      search: document.getElementById('mapaSearchInput'),
      searchClear: document.getElementById('mapaSearchClear'),
      filterStrip: document.getElementById('mapaFilterStrip'),
      statsCount: document.getElementById('mapaStatsCount'),
      viewGalaxyBtn: document.getElementById('viewGalaxyBtn'),
      viewTreeBtn: document.getElementById('viewTreeBtn'),
      navTabGalaxy: document.getElementById('navTabGalaxy'),
      navTabProjects: document.getElementById('navTabProjects'),
      globalViewBtn: document.getElementById('mapaGlobalViewBtn'),
      viewport: document.getElementById('mapaViewport'),
      svg: document.getElementById('mapaSvg'),
      svgGroup: document.getElementById('mapaSvgGroup'),
      treeView: document.getElementById('mapaTreeView'),
      branchesContainer: document.getElementById('mapaBranchesContainer'),
      expandAllBtn: document.getElementById('mapaExpandAllBtn'),
      collapseAllBtn: document.getElementById('mapaCollapseAllBtn'),
      drawer: document.getElementById('mapaDrawer'),
      drawerClose: document.getElementById('mapaDrawerClose'),
      drawerMaximize: document.getElementById('mapaDrawerMaximize'),
      drawerReopenBtn: document.getElementById('mapaDrawerReopenBtn'),
      drawerIcon: document.getElementById('mapaDrawerIcon'),
      drawerTitle: document.getElementById('mapaDrawerTitle'),
      drawerCategory: document.getElementById('mapaDrawerCategory'),
      drawerStatusDot: document.getElementById('mapaDrawerStatusDot'),
      drawerBadge: document.getElementById('mapaDrawerBadge'),
      drawerDesc: document.getElementById('mapaDrawerDesc'),
      drawerMetricProjects: document.getElementById('mapaDrawerMetricProjects'),
      drawerMetricAudience: document.getElementById('mapaDrawerMetricAudience'),
      drawerMetricHours: document.getElementById('mapaDrawerMetricHours'),
      drawerOpenBtn: document.getElementById('mapaDrawerOpenBtn'),
      drawerBtnLabel: document.getElementById('mapaDrawerBtnLabel'),
      drawerProjectsList: document.getElementById('mapaDrawerProjectsList'),
      drawerTags: document.getElementById('mapaDrawerTags'),
      drawerConnections: document.getElementById('mapaDrawerConnections'),
      drawerShareBtn: document.getElementById('mapaDrawerShareBtn'),
      zoomInBtn: document.getElementById('mapaZoomInBtn'),
      zoomOutBtn: document.getElementById('mapaZoomOutBtn'),
      resetBtn: document.getElementById('mapaResetBtn'),
      fitBtn: document.getElementById('mapaFitBtn'),
      layerSwitch: document.getElementById('mapaLayerSwitch'),
      layerBtnPublic: document.getElementById('layerBtnPublic'),
      layerBtnAgents: document.getElementById('layerBtnAgents'),
      controlBar: document.getElementById('mapaControlBar'),
      hideControlBarBtn: document.getElementById('mapaHideControlBarBtn'),
      restoreControlBarBtn: document.getElementById('mapaRestoreControlBarBtn'),
      headerToggleBarBtn: document.getElementById('mapaHeaderToggleBarBtn')
    };
  }

  function bindEvents() {
    // Wyszukiwanie
    if (els.search) {
      els.search.addEventListener('input', function (e) {
        state.searchQuery = e.target.value.trim().toLowerCase();
        if (els.searchClear) {
          els.searchClear.style.display = state.searchQuery ? 'flex' : 'none';
        }
        applyFiltersAndSearch();
      });
    }

    if (els.searchClear) {
      els.searchClear.addEventListener('click', function () {
        if (els.search) {
          els.search.value = '';
          state.searchQuery = '';
          els.searchClear.style.display = 'none';
          applyFiltersAndSearch();
          els.search.focus();
        }
      });
    }

    // Skrót klawiszowy Ctrl+K / Cmd+K do szukania
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (els.controlBar && els.controlBar.classList.contains('is-hidden')) {
          toggleControlBar(true);
        }
        if (els.search) {
          els.search.focus();
          els.search.select();
        }
      }
    });

    // Przełącznik widoków
    if (els.viewGalaxyBtn) {
      els.viewGalaxyBtn.addEventListener('click', () => updateViewMode('galaxy'));
    }
    if (els.viewTreeBtn) {
      els.viewTreeBtn.addEventListener('click', () => updateViewMode('tree'));
    }

    // Zakładki w belce górnej
    if (els.navTabGalaxy) {
      els.navTabGalaxy.addEventListener('click', () => {
        updateViewMode('galaxy');
        resetView();
      });
    }
    if (els.navTabProjects) {
      els.navTabProjects.addEventListener('click', () => {
        updateViewMode('tree');
      });
    }

    // Widok globalny (reset powiększenia)
    if (els.globalViewBtn) {
      els.globalViewBtn.addEventListener('click', () => {
        state.activeFilter = 'all';
        state.statusFilter = null;
        applyFiltersAndSearch();
        fitToScreen();
      });
    }

    // Filtry statusów
    document.querySelectorAll('.mapa-status-chip').forEach(btn => {
      btn.addEventListener('click', function () {
        const st = this.getAttribute('data-status');
        if (state.statusFilter === st) {
          state.statusFilter = null;
          this.classList.remove('active');
        } else {
          document.querySelectorAll('.mapa-status-chip').forEach(c => c.classList.remove('active'));
          state.statusFilter = st;
          this.classList.add('active');
        }
        applyFiltersAndSearch();
      });
    });

    // Przycisk "Wszystkie"
    const allChip = document.querySelector('.mapa-chip[data-filter="all"]');
    if (allChip) {
      allChip.addEventListener('click', () => {
        state.activeFilter = 'all';
        state.statusFilter = null;
        document.querySelectorAll('.mapa-status-chip').forEach(c => c.classList.remove('active'));
        allChip.classList.add('active');
        applyFiltersAndSearch();
      });
    }

    // Rozwijanie / zwijanie w widoku drzewa ("Pokaż wszystko" / "Zwiń wszystkie")
    if (els.expandAllBtn) {
      els.expandAllBtn.addEventListener('click', () => {
        state.showAllTree = true;
        state.activeTreeBranch = null;
        renderTree();
      });
    }
    if (els.collapseAllBtn) {
      els.collapseAllBtn.addEventListener('click', () => {
        state.showAllTree = false;
        state.activeTreeBranch = null;
        renderTree();
      });
    }

    // Zamykanie / minimalizacja / pełny ekran side-card
    if (els.drawerClose) {
      els.drawerClose.addEventListener('click', closeSideCard);
    }
    if (els.drawerMaximize) {
      els.drawerMaximize.addEventListener('click', toggleDrawerFullscreen);
    }
    if (els.drawerReopenBtn) {
      els.drawerReopenBtn.addEventListener('click', openSideCard);
    }

    const headBar = document.querySelector('.mapa-card-head-bar');
    if (headBar) {
      headBar.addEventListener('dblclick', function (e) {
        if (!e.target.closest('button')) {
          toggleDrawerFullscreen();
        }
      });
    }

    // Udostępnianie linku
    if (els.drawerShareBtn) {
      els.drawerShareBtn.addEventListener('click', shareCurrentSelection);
    }

    // Przyciski HUD
    if (els.zoomInBtn) els.zoomInBtn.addEventListener('click', () => zoomBy(1.25));
    if (els.zoomOutBtn) els.zoomOutBtn.addEventListener('click', () => zoomBy(0.8));
    if (els.resetBtn) els.resetBtn.addEventListener('click', resetView);
    if (els.fitBtn) els.fitBtn.addEventListener('click', fitToScreen);

    // Klawisz Escape zamyka Side Card (lub wychodzi z trybu pełnoekranowego)
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && els.drawer) {
        if (els.drawer.classList.contains('is-fullscreen')) {
          toggleDrawerFullscreen();
        } else {
          closeSideCard();
        }
      }
    });

    // Obsługa przełącznika warstw: Mapa CC | @A — Agenci Misji
    if (els.layerBtnPublic) {
      els.layerBtnPublic.addEventListener('click', () => switchLayer('public'));
    }
    if (els.layerBtnAgents) {
      els.layerBtnAgents.addEventListener('click', () => switchLayer('agents'));
    }

    // Nasłuchiwanie na stan autoryzacji z cc-global-auth / LUMINA
    window.addEventListener('lumina-auth-state', (e) => {
      checkCommanderAccess(e?.detail?.user);
    });
    window.addEventListener('storage', (e) => {
      if (e.key === 'lumina_current_user' || e.key === 'lumina_user_session') {
        checkCommanderAccess();
      }
    });

    // Obsługa zwijania / pokazywania drugiej belki od góry (sub-bar)
    if (els.hideControlBarBtn) {
      els.hideControlBarBtn.addEventListener('click', () => toggleControlBar(false));
    }
    if (els.restoreControlBarBtn) {
      els.restoreControlBarBtn.addEventListener('click', () => toggleControlBar(true));
    }
    if (els.headerToggleBarBtn) {
      els.headerToggleBarBtn.addEventListener('click', () => toggleControlBar());
    }

    // Dynamiczne wyrównanie dolnego paska i wysokości widoku przy zmianie rozmiaru okna
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(updateViewportHeights, 80);
    });

    // Panning & Zooming w SVG
    setupSvgPanZoom();
  }

  function updateViewportHeights() {
    const header = document.querySelector('.mapa-header');
    const ctrl = document.querySelector('.mapa-control-bar');
    if (header) {
      const hH = header.getBoundingClientRect().height;
      if (hH > 0) document.documentElement.style.setProperty('--mapa-header-height', `${hH}px`);
    }
    if (ctrl) {
      const isHidden = ctrl.classList.contains('is-hidden');
      const cH = isHidden ? 0 : ctrl.getBoundingClientRect().height;
      document.documentElement.style.setProperty('--mapa-ctrl-height', `${cH}px`);
    }
  }

  function toggleControlBar(forceState) {
    if (!els.controlBar) return;
    const shouldShow = typeof forceState === 'boolean' 
      ? forceState 
      : els.controlBar.classList.contains('is-hidden');

    if (shouldShow) {
      els.controlBar.classList.remove('is-hidden');
      if (els.restoreControlBarBtn) els.restoreControlBarBtn.style.display = 'none';
      if (els.headerToggleBarBtn) els.headerToggleBarBtn.classList.add('active');
      try { localStorage.removeItem('mapa_ctrl_bar_hidden'); } catch (e) {}
    } else {
      els.controlBar.classList.add('is-hidden');
      if (els.restoreControlBarBtn) els.restoreControlBarBtn.style.display = 'inline-flex';
      if (els.headerToggleBarBtn) els.headerToggleBarBtn.classList.remove('active');
      try { localStorage.setItem('mapa_ctrl_bar_hidden', '1'); } catch (e) {}
    }

    updateViewportHeights();
    setTimeout(updateViewportHeights, 320);
  }

  function parseUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const node = params.get('node');
    const branch = params.get('branch');
    const q = params.get('q');
    const view = params.get('view');

    if (node) state.selectedNodeId = node;
    if (branch) state.selectedBranchId = branch;
    if (q && els.search) {
      state.searchQuery = q.trim().toLowerCase();
      els.search.value = q;
      if (els.searchClear) els.searchClear.style.display = 'flex';
    }
    if (view === 'tree' || view === 'galaxy') {
      state.viewMode = view;
    }
  }

  function updateViewMode(mode) {
    state.viewMode = mode;
    if (mode === 'galaxy') {
      if (els.viewport) els.viewport.style.display = 'block';
      if (els.treeView) els.treeView.style.display = 'none';
      if (els.viewGalaxyBtn) els.viewGalaxyBtn.classList.add('active');
      if (els.viewTreeBtn) els.viewTreeBtn.classList.remove('active');
      if (els.navTabGalaxy) els.navTabGalaxy.classList.add('active');
      if (els.navTabProjects) els.navTabProjects.classList.remove('active');
      requestAnimationFrame(() => fitToScreen());
    } else {
      if (els.viewport) els.viewport.style.display = 'none';
      if (els.treeView) els.treeView.style.display = 'block';
      if (els.viewGalaxyBtn) els.viewGalaxyBtn.classList.remove('active');
      if (els.viewTreeBtn) els.viewTreeBtn.classList.add('active');
      if (els.navTabGalaxy) els.navTabGalaxy.classList.remove('active');
      if (els.navTabProjects) els.navTabProjects.classList.add('active');
    }
    updateUrlParam('view', mode);
  }

  function updateUrlParam(key, val) {
    try {
      const url = new URL(window.location);
      if (val) url.searchParams.set(key, val);
      else url.searchParams.delete(key);
      window.history.replaceState({}, '', url.toString());
    } catch (e) {}
  }

  function renderStats() {
    const missionProjectsEl = document.getElementById('mapaMissionStatsProjects');
    if (state.currentLayer === 'agents' && state.agentsData) {
      let count = 0;
      state.agentsData.branches.forEach(b => {
        count += (b.agent.subagents || []).length;
      });
      if (els.statsCount) els.statsCount.textContent = `${count} agentów`;
      if (missionProjectsEl) missionProjectsEl.textContent = count;
      return;
    }
    if (state.data) {
      const total = state.data.nodes.length;
      if (els.statsCount) els.statsCount.textContent = total;
      if (missionProjectsEl) missionProjectsEl.textContent = total;
    }
  }

  function applyFiltersAndSearch() {
    if (state.currentLayer === 'agents') {
      renderAgentsTree();
      return;
    }
    const q = state.searchQuery;
    const filter = state.activeFilter;
    const status = state.statusFilter;

    // Filtrowanie widoku drzewa
    renderTree();

    // Filtrowanie węzłów w grafie SVG
    if (state.data && els.svgGroup) {
      const nodeEls = els.svgGroup.querySelectorAll('.map-node');
      let visibleCount = 0;

      nodeEls.forEach(el => {
        const id = el.getAttribute('data-id');
        const branchId = el.getAttribute('data-branch');

        if (el.classList.contains('map-node-root')) {
          el.style.opacity = '1';
          return;
        }

        if (branchId) {
          const bMatches = filter === 'all' || branchId === filter;
          el.style.opacity = bMatches ? '1' : '0.2';
          return;
        }

        if (!id) return;
        const node = state.data.nodes.find(n => n.id === id);
        if (!node) return;

        const matchesBranch = filter === 'all' || node.branchId === filter;
        const matchesStatus = !status || node.status === status;
        const matchesQuery = !q || (
          node.name.toLowerCase().includes(q) ||
          node.shortDesc.toLowerCase().includes(q) ||
          (node.keywords && node.keywords.some(k => k.toLowerCase().includes(q))) ||
          (node.url && node.url.toLowerCase().includes(q))
        );

        const visible = matchesBranch && matchesStatus && matchesQuery;
        el.style.opacity = visible ? '1' : '0.15';
        el.style.pointerEvents = visible ? 'auto' : 'none';
        if (visible) visibleCount++;
      });
    }
  }

  // ── WIDOK DRZEWA / PROGRESYWNA SIATKA 8 KAFELKÓW (EFEKT DOMINA 2026) ──
  const BRANCH_SHORT_NAMES = {
    'radio-tv': 'Radio',
    'biblia-edukacja': 'Biblia',
    'spolecznosc': 'Społeczność',
    'media-wiedza': 'Media',
    'muzyka-produkcja': 'Muzyka',
    'aplikacje-technologia': 'Aplikacje',
    'cc-network': 'Network',
    'misja-wspolpraca': 'Misja'
  };

  function isNodeMatching(node, q, status, filter) {
    if (filter && filter !== 'all' && node.branchId !== filter) return false;
    if (status && node.status !== status) return false;
    if (!q) return true;
    return (
      (node.name && node.name.toLowerCase().includes(q)) ||
      (node.shortDesc && node.shortDesc.toLowerCase().includes(q)) ||
      (node.keywords && node.keywords.some(k => k.toLowerCase().includes(q))) ||
      (node.url && node.url.toLowerCase().includes(q))
    );
  }

  function renderTree() {
    if (!els.branchesContainer || !state.data) return;

    const q = state.searchQuery ? state.searchQuery.trim().toLowerCase() : '';
    const filter = state.activeFilter;
    const status = state.statusFilter;

    // 1. Renderowanie siatki 8 kafelków głównych obszarów
    let tilesHtml = '<div class="mapa-categories-grid" role="tablist" aria-label="8 głównych obszarów ekosystemu Christian Culture">';
    let totalMatchingAll = 0;
    const branchMatchingMap = new Map();

    state.data.branches.forEach(branch => {
      const allBranchNodes = state.data.nodes.filter(n => n.branchId === branch.id);
      const matchingNodes = allBranchNodes.filter(n => isNodeMatching(n, q, status, filter));
      branchMatchingMap.set(branch.id, matchingNodes);
      totalMatchingAll += matchingNodes.length;

      const shortName = BRANCH_SHORT_NAMES[branch.id] || branch.name;
      const isActive = state.activeTreeBranch === branch.id;
      const hasSearchHits = q && matchingNodes.length > 0;
      const isDimmed = (q || status) && matchingNodes.length === 0;

      tilesHtml += `
        <div 
          class="mapa-category-tile ${isActive ? 'is-active' : ''} ${isDimmed ? 'is-dimmed' : ''}" 
          data-branch-id="${escapeHtml(branch.id)}" 
          role="button" 
          tabindex="0" 
          aria-expanded="${isActive ? 'true' : 'false'}" 
          aria-controls="mapaTreeExpandedContainer"
          title="Kliknij, aby rozwinąć projekty obszaru ${escapeHtml(shortName)}"
        >
          <div class="mapa-category-tile-head">
            <div class="mapa-category-tile-icon" style="border-color: ${escapeHtml(branch.color)}">${escapeHtml(branch.icon)}</div>
            <i class="fa-solid fa-chevron-down mapa-category-tile-chevron" aria-hidden="true"></i>
          </div>
          <div class="mapa-category-tile-body">
            <div class="mapa-category-tile-name">${escapeHtml(shortName)}</div>
            <div class="mapa-category-tile-tagline">${escapeHtml(branch.tagline)}</div>
          </div>
          <div class="mapa-category-tile-foot">
            <span class="mapa-category-tile-badge">${allBranchNodes.length} pozycji</span>
            ${hasSearchHits ? `<span class="mapa-category-tile-search-badge">${matchingNodes.length} pasujących</span>` : ''}
          </div>
        </div>
      `;
    });
    tilesHtml += '</div>';

    // 2. Renderowanie kontenera rozwiniętego obszaru
    let expandedHtml = '<div class="mapa-tree-expanded-container" id="mapaTreeExpandedContainer" aria-live="polite">';

    if (totalMatchingAll === 0 && (q || status)) {
      expandedHtml += `
        <div class="mapa-tree-empty-prompt">
          <i class="fa-solid fa-compass" aria-hidden="true"></i>
          <h3>Nie znaleziono pasujących projektów</h3>
          <p>Spróbuj zmienić słowa kluczowe lub wybierz kategorię „Wszystkie”.</p>
        </div>
      `;
    } else if (state.showAllTree) {
      // Tryb "Pokaż wszystko" — wszystkie gałęzie kolejno z nagłówkami
      state.data.branches.forEach(branch => {
        const nodes = branchMatchingMap.get(branch.id) || [];
        if (nodes.length === 0 && (q || status)) return;

        expandedHtml += `
          <div class="mapa-expanded-branch-section" data-branch-id="${escapeHtml(branch.id)}">
            <div class="mapa-expanded-branch-header">
              <div class="mapa-expanded-branch-title-wrap">
                <span class="mapa-expanded-branch-icon">${escapeHtml(branch.icon)}</span>
                <div>
                  <h2 class="mapa-expanded-branch-name">${escapeHtml(branch.name)}</h2>
                  <div class="mapa-expanded-branch-sub">${escapeHtml(branch.tagline)} (${nodes.length} pozycji)</div>
                </div>
              </div>
            </div>
            <div class="mapa-domino-grid">
              ${nodes.map((node, idx) => renderDominoCard(node, idx)).join('')}
            </div>
          </div>
        `;
      });
    } else if (state.activeTreeBranch) {
      // Tryb pojedynczej aktywnej kategorii z kaskadą domina
      const activeBranch = state.data.branches.find(b => b.id === state.activeTreeBranch);
      if (activeBranch) {
        const nodes = branchMatchingMap.get(activeBranch.id) || [];
        expandedHtml += `
          <div class="mapa-expanded-branch-section" data-branch-id="${escapeHtml(activeBranch.id)}">
            <div class="mapa-expanded-branch-header">
              <div class="mapa-expanded-branch-title-wrap">
                <span class="mapa-expanded-branch-icon">${escapeHtml(activeBranch.icon)}</span>
                <div>
                  <h2 class="mapa-expanded-branch-name">${escapeHtml(activeBranch.name)}</h2>
                  <div class="mapa-expanded-branch-sub">${escapeHtml(activeBranch.tagline)} (${nodes.length} pozycji)</div>
                </div>
              </div>
              <button class="mapa-expanded-close-btn" type="button" aria-label="Zwiń ten obszar">
                <i class="fa-solid fa-xmark" aria-hidden="true"></i>
                <span>Zwiń</span>
              </button>
            </div>
            ${nodes.length === 0 ? `
              <div class="mapa-tree-empty-prompt" style="padding: 1.5rem;">
                <p>Brak projektów spełniających bieżące kryteria w tym obszarze.</p>
              </div>
            ` : `
              <div class="mapa-domino-grid">
                ${nodes.map((node, idx) => renderDominoCard(node, idx)).join('')}
              </div>
            `}
          </div>
        `;
      }
    } else if (q) {
      // Wyszukiwanie bez wybranej kategorii — pokazujemy gałęzie z trafieniami
      state.data.branches.forEach(branch => {
        const nodes = branchMatchingMap.get(branch.id) || [];
        if (nodes.length === 0) return;

        expandedHtml += `
          <div class="mapa-expanded-branch-section" data-branch-id="${escapeHtml(branch.id)}">
            <div class="mapa-expanded-branch-header">
              <div class="mapa-expanded-branch-title-wrap">
                <span class="mapa-expanded-branch-icon">${escapeHtml(branch.icon)}</span>
                <div>
                  <h2 class="mapa-expanded-branch-name">${escapeHtml(branch.name)}</h2>
                  <div class="mapa-expanded-branch-sub">${nodes.length} pasujących projektów</div>
                </div>
              </div>
            </div>
            <div class="mapa-domino-grid">
              ${nodes.map((node, idx) => renderDominoCard(node, idx)).join('')}
            </div>
          </div>
        `;
      });
    } else {
      // Domyślny stan początkowy: wyłącznie 8 kafelków, zachęta do wyboru
      expandedHtml += `
        <div class="mapa-tree-empty-prompt">
          <i class="fa-solid fa-compass" aria-hidden="true"></i>
          <h3>Wybierz obszar, aby odkryć projekty</h3>
          <p>Kliknij dowolny z powyższych 8 kafelków, aby rozwinąć jego projekty z płynnym efektem domina. W każdej chwili możesz także skorzystać z opcji „Pokaż wszystko”.</p>
        </div>
      `;
    }

    expandedHtml += '</div>';

    // Łączymy siatkę kafelków z kontenerem rozwinięcia
    els.branchesContainer.innerHTML = tilesHtml + expandedHtml;

    // 3. Podpięcie interakcji kafelków (kliknięcie i obsługa klawiatury Enter/Spacja)
    els.branchesContainer.querySelectorAll('.mapa-category-tile').forEach(tile => {
      const toggleTile = () => {
        const branchId = tile.getAttribute('data-branch-id');
        if (state.activeTreeBranch === branchId) {
          state.activeTreeBranch = null;
          state.showAllTree = false;
        } else {
          state.activeTreeBranch = branchId;
          state.showAllTree = false;
        }
        renderTree();

        // Płynne doprowadzenie wzroku na smartfonach
        if (state.activeTreeBranch && window.innerWidth <= 768) {
          const exp = document.getElementById('mapaTreeExpandedContainer');
          if (exp) {
            exp.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
      };

      tile.addEventListener('click', toggleTile);
      tile.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleTile();
        }
      });
    });

    // Przycisk "Zwiń" w nagłówku rozwiniętego obszaru
    const closeBtn = els.branchesContainer.querySelector('.mapa-expanded-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        state.activeTreeBranch = null;
        state.showAllTree = false;
        renderTree();
      });
    }

    // Kliknięcie w karty projektów
    els.branchesContainer.querySelectorAll('.mapa-card').forEach(card => {
      const handleSelect = (e) => {
        if (e.target.closest('.mapa-card-btn-open')) return;
        const nodeId = card.getAttribute('data-id');
        selectNode(nodeId, true);
      };

      card.addEventListener('click', handleSelect);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (!e.target.closest('.mapa-card-btn-open')) {
            e.preventDefault();
            handleSelect(e);
          }
        }
      });
    });
  }

  // Renderowanie pojedynczej karty z kaskadową animacją domina
  function renderDominoCard(node, index) {
    const isSelected = state.selectedNodeId === node.id;
    const badgeClass = node.status === 'beta' ? 'mapa-badge-beta' : 'mapa-badge-active';
    const statusText = node.status === 'beta' ? 'BETA' : 'AKTYWNY';

    // Odstęp między kafelkami 45ms, sekwencja max 600ms (340ms max delay + 260ms duration)
    const delayMs = Math.min(index * 45, 340);
    const delayStyle = `--domino-delay: ${delayMs}ms; --domino-i: ${index};`;

    return `
      <div 
        class="mapa-card domino-item ${isSelected ? 'active-selected' : ''}" 
        data-id="${escapeHtml(node.id)}"
        style="${delayStyle}"
        role="button"
        tabindex="0"
        aria-label="Projekt ${escapeHtml(node.name)}"
      >
        <div>
          <div class="mapa-card-head">
            <div class="mapa-card-icon-wrap">
              <div class="mapa-card-icon">${escapeHtml(node.icon)}</div>
              <div class="mapa-card-title">${escapeHtml(node.name)}</div>
            </div>
            <span class="mapa-card-badge ${badgeClass}">${statusText}</span>
          </div>
          <p class="mapa-card-desc">${escapeHtml(node.shortDesc)}</p>
        </div>
        <div class="mapa-card-footer">
          <span>${escapeHtml(node.category)}</span>
          ${node.url ? `
            <a 
              href="${escapeHtml(node.url)}" 
              target="_blank" 
              rel="noopener" 
              class="mapa-card-btn-open"
              aria-label="Otwórz ${escapeHtml(node.name)} w nowej karcie"
            >
              <span>Otwórz</span>
              <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
            </a>
          ` : ''}
        </div>
      </div>
    `;
  }

  // ── GRAF WEKTOROWY SVG (GALAKTYKA PREMIUM 2026 MOCKUP 1:1) ──
  const layout = {
    root: { x: 0, y: 0, r: 85 },
    branches: new Map(), // branchId -> { x, y, r, side, data }
    nodes: new Map(),    // nodeId -> { x, y, r, branchId, side, data }
    links: []            // { from: {x,y}, to: {x,y}, type: 'primary'|'sub'|'cross', color }
  };

  function initGraphLayout() {
    if (!state.data || !els.svgGroup) return;

    layout.branches.clear();
    layout.nodes.clear();
    layout.links = [];

    const branches = state.data.branches;

    // Dokładne współrzędne 8 głównych hubów (zgodnie z załączonym mockupem)
    const branchPositions = {
      'radio-tv': { x: -440, y: -250, side: 'left', mockIcon: '🎙️', sub: 'EWANGELIA W MEDIACH' },
      'spolecznosc': { x: -550, y: -75, side: 'left', mockIcon: '👥', sub: 'LUDZIE. RELACJE. WZROST' },
      'muzyka-produkcja': { x: -550, y: 100, side: 'left', mockIcon: '🎵', sub: 'UWIELBIENIE. KREATYWNOŚĆ' },
      'cc-network': { x: -440, y: 270, side: 'left', mockIcon: '🔗', sub: 'KOŚCIOŁY. ORGANIZACJE' },
      'biblia-edukacja': { x: 440, y: -250, side: 'right', mockIcon: '📖', sub: 'SŁOWO. WIEDZA. ROZWÓJ' },
      'media-wiedza': { x: 550, y: -75, side: 'right', mockIcon: '📄', sub: 'ARTYKUŁY. ANALIZY' },
      'aplikacje-technologia': { x: 550, y: 100, side: 'right', mockIcon: '📱', sub: 'NARZĘDZIA DLA WIĘKSZEGO WPŁYWU' },
      'misja-wspolpraca': { x: 440, y: 270, side: 'right', mockIcon: '🌍', sub: 'LOKALNIE. GLOBALNIE. RAZEM' }
    };

    branches.forEach((b, idx) => {
      const fallbackSide = idx < 4 ? 'left' : 'right';
      const fallbackPos = {
        x: fallbackSide === 'left' ? -460 : 460,
        y: -240 + (idx % 4) * 170,
        side: fallbackSide,
        mockIcon: b.icon,
        sub: b.tagline
      };
      const pos = branchPositions[b.id] || fallbackPos;

      layout.branches.set(b.id, {
        x: pos.x,
        y: pos.y,
        r: 44,
        side: pos.side,
        mockIcon: pos.mockIcon || b.icon,
        sub: pos.sub || b.tagline,
        data: b
      });

      // Połączenie root -> hub (elegancka linia tętnicza z animowanym pulsem)
      layout.links.push({
        from: { x: 0, y: 0 },
        to: { x: pos.x, y: pos.y },
        type: 'primary',
        color: b.color
      });
    });

    // 2. Pozycje pod-węzłów w formie horyzontalnych linii dendrytycznych (Mockup 1:1)
    branches.forEach(b => {
      const bPos = layout.branches.get(b.id);
      const bNodes = state.data.nodes.filter(n => n.branchId === b.id);
      const nodeCount = bNodes.length;
      if (nodeCount === 0) return;

      const isLeft = bPos.side === 'left';
      // Wybierz do 5 kluczowych projektów do bezpośredniej prezentacji w konstelacji
      const displayNodes = nodeCount > 5 ? bNodes.slice(0, 5) : bNodes;
      const count = displayNodes.length;

      displayNodes.forEach((node, nIdx) => {
        const yOffset = (nIdx - (count - 1) / 2) * 34;
        const ny = Math.round(bPos.y + yOffset);
        // Odległość w poziomie od hubu
        const nx = isLeft ? bPos.x - 190 : bPos.x + 190;

        layout.nodes.set(node.id, {
          x: nx,
          y: ny,
          r: 5,
          data: node,
          branchId: b.id,
          side: bPos.side
        });

        layout.links.push({
          from: { x: bPos.x, y: bPos.y },
          to: { x: nx, y: ny },
          type: 'sub',
          color: b.color
        });
      });
    });

    renderSvgGraph();
  }

  function renderSvgGraph() {
    if (!els.svgGroup) return;

    let svgHtml = '';

    // A. Warstwa połączeń (delikatne organiczne krzywe Beziera)
    layout.links.forEach(link => {
      const { from, to, type, color } = link;
      const dx = to.x - from.x;
      const dy = to.y - from.y;

      let pathD = '';
      if (type === 'primary') {
        const cx1 = from.x + dx * 0.45;
        const cy1 = from.y;
        const cx2 = from.x + dx * 0.55;
        const cy2 = to.y;
        pathD = `M ${from.x} ${from.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${to.x} ${to.y}`;
        svgHtml += `
          <path d="${pathD}" class="map-link-bg" stroke="${color || '#C4A35A'}" stroke-width="2.5" />
          <path d="${pathD}" class="map-link-pulse" />
        `;
      } else {
        const midX = from.x + dx * 0.55;
        pathD = `M ${from.x} ${from.y} C ${midX} ${from.y}, ${midX} ${to.y}, ${to.x} ${to.y}`;
        svgHtml += `<path d="${pathD}" class="map-link-sub" stroke="${color || '#C4A35A'}" />`;
      }
    });

    // B. Warstwa pod-węzłów (Powiększona, czytelna typografia z ciemną pigułką pod tekstem)
    layout.nodes.forEach((pos, id) => {
      const node = pos.data;
      const isSelected = state.selectedNodeId === id;
      const isLeft = pos.side === 'left';
      const labelText = node.name || '';

      // Precyzyjna estymacja szerokości pigułki (Montserrat 13.5px semibold: ~8.6px na znak + 24px marginesu)
      const estWidth = Math.round(labelText.length * 8.6) + 24;
      const pillHeight = 28;
      const pillY = -14;
      const pillX = isLeft ? -estWidth - 14 : 14;
      const textX = isLeft ? -26 : 26;
      const textAnchor = isLeft ? 'end' : 'start';

      const dotColor = isSelected ? '#FFFFFF' : '#C4A35A';
      const textColor = isSelected ? '#FFFFFF' : '#F8FAFC';
      const pillBg = isSelected 
        ? 'rgba(196, 163, 90, 0.28)' 
        : 'rgba(6, 11, 23, 0.90)';
      const pillBorder = isSelected 
        ? '#FFFFFF' 
        : 'rgba(196, 163, 90, 0.38)';
      const pillBorderWidth = isSelected ? '1.5' : '1';

      svgHtml += `
        <g class="map-node map-node-item" data-id="${escapeHtml(id)}" transform="translate(${pos.x}, ${pos.y})">
          <!-- Złoty punkt węzła z łącznikiem -->
          <circle cx="0" cy="0" r="8" fill="rgba(196, 163, 90, 0.18)" />
          <circle cx="0" cy="0" r="4" fill="${dotColor}" stroke="rgba(10, 10, 10,0.9)" stroke-width="1.5" />

          <!-- Przyciemniona pigułka ochronna pod etykietą projektu -->
          <rect 
            class="map-node-pill"
            x="${pillX}" 
            y="${pillY}" 
            width="${estWidth}" 
            height="${pillHeight}" 
            rx="6" 
            ry="6" 
            fill="${pillBg}" 
            stroke="${pillBorder}" 
            stroke-width="${pillBorderWidth}"
            style="filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.85));"
          />

          <!-- Powiększona, czytelna etykieta tekstowa -->
          <text 
            x="${textX}" 
            y="5" 
            text-anchor="${textAnchor}" 
            font-family="'Montserrat', sans-serif" 
            font-size="13.5" 
            font-weight="600" 
            fill="${textColor}" 
            style="letter-spacing: 0.015em; text-shadow: 0 1px 4px rgba(0,0,0,0.9); pointer-events: none;"
          >${escapeHtml(labelText)}</text>
        </g>
      `;
    });

    // C. Warstwa 8 głównych hubów galaktyki (Mockup 1:1 z ciemnym tłem pod tytułem)
    layout.branches.forEach((pos, id) => {
      const b = pos.data;
      const isSelected = state.selectedBranchId === id;
      const ringStroke = isSelected ? '#FFFFFF' : (b.color || '#C4A35A');
      const ringWidth = isSelected ? 3.5 : 2.5;

      svgHtml += `
        <g class="map-node map-node-branch" data-branch="${escapeHtml(id)}" transform="translate(${pos.x}, ${pos.y})">
          <!-- Rozświetlająca aura -->
          <circle cx="0" cy="0" r="58" fill="rgba(196, 163, 90, 0.10)" />
          <circle cx="0" cy="0" r="44" fill="#0E0E0E" stroke="${ringStroke}" stroke-width="${ringWidth}" style="filter: drop-shadow(0 0 16px rgba(196, 163, 90, 0.45));" />
          
          <!-- Ikona w okręgu -->
          <text x="0" y="8" text-anchor="middle" font-size="22">${escapeHtml(pos.mockIcon || b.icon)}</text>
          
          <!-- Etykieta pod hubem z ciemnym tłem ochronnym -->
          <g transform="translate(0, 58)">
            <rect x="-95" y="-12" width="190" height="34" rx="8" fill="rgba(6, 11, 23, 0.90)" stroke="rgba(196, 163, 90, 0.40)" stroke-width="1" style="filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.85));" />
            <text x="0" y="3" text-anchor="middle" font-family="'Cinzel', serif" font-size="12" font-weight="700" fill="#F8FAFC">
              ${escapeHtml(b.name)}
            </text>
            <text x="0" y="17" text-anchor="middle" font-family="'Montserrat', sans-serif" font-size="8" font-weight="600" fill="#E5E5E5" letter-spacing="0.08em">
              ${escapeHtml(pos.sub || b.tagline)}
            </text>
          </g>
        </g>
      `;
    });

    // D. Węzeł centralny: Dostosowany do wybranej warstwy (CC lub @A Agenci Misji)
    let centerSvg = '';
    if (state.currentLayer === 'agents' && state.agentsData) {
      centerSvg = `
        <g class="map-node map-node-root map-node-root-agents" transform="translate(0, 0)">
          <!-- Aura sztabowa -->
          <circle cx="0" cy="0" r="135" fill="rgba(196, 163, 90, 0.06)" />
          <circle cx="0" cy="0" r="110" fill="rgba(196, 163, 90, 0.14)" stroke="rgba(196, 163, 90, 0.35)" stroke-width="1.5" />
          <circle cx="0" cy="0" r="88" fill="#0A0A0A" stroke="#C4A35A" stroke-width="3.5" style="filter: drop-shadow(0 0 28px rgba(196,163,90,0.65));" />
          
          <!-- Nad centrum: Czarek — Administrator Misji -->
          <g transform="translate(0, -115)">
            <rect x="-115" y="-14" width="230" height="28" rx="14" fill="rgba(10, 10, 10, 0.95)" stroke="#C4A35A" stroke-width="1.5" style="filter: drop-shadow(0 4px 12px rgba(0,0,0,0.7));" />
            <text x="0" y="4" text-anchor="middle" font-family="'Montserrat', sans-serif" font-size="10" font-weight="700" fill="#E2CC9A">👑 Czarek — Administrator Misji</text>
          </g>
          <line x1="0" y1="-100" x2="0" y2="-88" stroke="#C4A35A" stroke-width="2" stroke-dasharray="3,3" />

          <!-- Węzeł Centralny: @A — Centrum Agentów Misji -->
          <text x="0" y="-22" text-anchor="middle" font-size="24">✦</text>
          <text x="0" y="2" text-anchor="middle" font-family="'Cinzel', serif" font-size="12" font-weight="700" letter-spacing="1" fill="#C4A35A">@A CENTRUM</text>
          <text x="0" y="18" text-anchor="middle" font-family="'Cinzel', serif" font-size="12" font-weight="700" letter-spacing="1" fill="#FFFFFF">AGENTÓW MISJI</text>
          <text x="0" y="34" text-anchor="middle" font-family="'Montserrat', sans-serif" font-size="8" font-weight="600" fill="#E5E5E5">11 Dywizji • 37 SubAgentów</text>
          <text x="0" y="48" text-anchor="middle" font-family="'Cinzel', serif" font-size="7" font-weight="700" letter-spacing="1" fill="#10B981">100% ZERO-COST</text>
        </g>
      `;
    } else {
      let sunRaysSvg = '';
      for (let i = 0; i < 24; i++) {
        const angleDeg = i * (360 / 24);
        const isMajor = (i % 6 === 0);
        const yStart = isMajor ? 87 : 91;
        const yEnd = 104;
        const strokeWidth = isMajor ? 2 : 1.2;
        const strokeOpacity = isMajor ? 0.75 : 0.45;
        sunRaysSvg += `<line x1="0" y1="${yStart}" x2="0" y2="${yEnd}" stroke="rgba(196, 163, 90, ${strokeOpacity})" stroke-width="${strokeWidth}" transform="rotate(${angleDeg})" />`;
      }
      centerSvg = `
        <g class="map-node map-node-root" transform="translate(0, 0)">
          <!-- Promienista wielowarstwowa korona słoneczna -->
          <circle cx="0" cy="0" r="130" fill="rgba(196, 163, 90, 0.05)" />

          <!-- Obracający się majestatycznie złoty pierścień z podziałką i tarczą kompasową -->
          <g class="map-root-rotating-ring">
            <animateTransform 
              attributeName="transform" 
              type="rotate" 
              from="0 0 0" 
              to="360 0 0" 
              dur="60s" 
              repeatCount="indefinite" 
            />
            <circle cx="0" cy="0" r="105" fill="rgba(196, 163, 90, 0.08)" stroke="rgba(196, 163, 90, 0.35)" stroke-width="1.5" />
            <circle cx="0" cy="0" r="95" fill="none" stroke="rgba(196, 163, 90, 0.18)" stroke-width="1" stroke-dasharray="2, 4" />
            ${sunRaysSvg}
          </g>

          <!-- Centralny ciemnogranatowy dysk -->
          <circle cx="0" cy="0" r="85" fill="#0A0A0A" stroke="#C4A35A" stroke-width="3.5" style="filter: drop-shadow(0 0 28px rgba(196,163,90,0.65));" />

          <!-- Idealnie wyśrodkowana inskrypcja bez krzyżyka -->
          <text x="0" y="-28" text-anchor="middle" font-family="'Cinzel', serif" font-size="15" font-weight="700" letter-spacing="1.5" fill="#C4A35A">CHRISTIAN</text>
          <text x="0" y="-8" text-anchor="middle" font-family="'Cinzel', serif" font-size="15" font-weight="700" letter-spacing="1.5" fill="#FFFFFF">CULTURE</text>
          <text x="0" y="12" text-anchor="middle" font-family="'Montserrat', sans-serif" font-size="8.5" font-weight="600" fill="#E5E5E5">PolskieRadio.cc</text>
          <text x="0" y="28" text-anchor="middle" font-family="'Cinzel', serif" font-size="7.5" font-weight="700" letter-spacing="1" fill="#E2CC9A" opacity="0.9">WIĘKSZE ŚWIATŁO</text>
          <text x="0" y="40" text-anchor="middle" font-family="'Cinzel', serif" font-size="6.5" font-weight="600" letter-spacing="0.8" fill="#E2CC9A" opacity="0.75">W REALNYM ŚWIECIE</text>
        </g>
      `;
    }
    svgHtml += centerSvg;

    els.svgGroup.innerHTML = svgHtml;

    // Obsługa kliknięć w pod-węzły
    els.svgGroup.querySelectorAll('.map-node-item[data-id]').forEach(nodeEl => {
      nodeEl.addEventListener('click', function (e) {
        e.stopPropagation();
        const id = this.getAttribute('data-id');
        selectNode(id, true);
      });
    });

    // Obsługa kliknięcia w hub główny
    els.svgGroup.querySelectorAll('.map-node-branch').forEach(branchEl => {
      branchEl.addEventListener('click', function (e) {
        e.stopPropagation();
        const branchId = this.getAttribute('data-branch');
        selectBranch(branchId);
      });
    });

    // Obsługa kliknięcia w centrum
    const rootEl = els.svgGroup.querySelector('.map-node-root');
    if (rootEl) {
      rootEl.addEventListener('click', function (e) {
        e.stopPropagation();
        state.activeFilter = 'all';
        state.statusFilter = null;
        applyFiltersAndSearch();
        fitToScreen();
      });
    }
  }

  // ── OBSŁUGA WARSTWY @A — AGENCI MISJI & AUTORYZACJA DOWÓDCY ──
  async function checkCommanderAccess(passedUser) {
    let email = null;
    let token = null;

    if (passedUser && passedUser.email) {
      email = String(passedUser.email).trim().toLowerCase();
    } else {
      try {
        const uStr = localStorage.getItem('lumina_current_user');
        if (uStr) {
          const u = JSON.parse(uStr);
          email = (u.email || '').trim().toLowerCase();
        }
      } catch (e) {}
    }

    const isCommanderEmail = email === 'nazirczarkes@gmail.com';
    state.isCommander = isCommanderEmail;

    if (els.layerSwitch) {
      if (isCommanderEmail) {
        els.layerSwitch.style.display = 'inline-flex';
      } else {
        els.layerSwitch.style.display = 'none';
        if (state.currentLayer === 'agents') {
          switchLayer('public');
        }
      }
    }

    if (!isCommanderEmail && state.agentsData) {
      state.agentsData = null; // Czystość pamięci zgodnie ze specyfikacją
    }
  }

  async function getCommanderToken() {
    // 1. Z globalnego Firebase Auth
    if (window.firebaseAuth && window.firebaseAuth.currentUser) {
      try {
        return await window.firebaseAuth.currentUser.getIdToken();
      } catch (e) {}
    }
    // 2. Przez LuminaDB
    if (window.LuminaDB && typeof window.LuminaDB.getFirebaseAuthUser === 'function') {
      const u = window.LuminaDB.getFirebaseAuthUser();
      if (u && typeof u.getIdToken === 'function') {
        try {
          return await u.getIdToken();
        } catch (e) {}
      }
    }
    // 3. Fallback: sesja tokenowa w localStorage / sessionStorage
    const localToken = localStorage.getItem('lumina_id_token') || sessionStorage.getItem('lumina_id_token');
    if (localToken) return localToken;
    return null;
  }

  async function loadAgentsData() {
    if (state.agentsData) return state.agentsData;
    const token = await getCommanderToken();
    if (!token) {
      // Jeśli brak tokena, spróbuj wywołać logowanie lub poproś o odświeżenie
      console.warn('Brak aktywnego tokenu Google/Firebase dla Dowódcy.');
      return null;
    }

    try {
      const resp = await fetch('/api/admin/agents-map', {
        headers: {
          'Authorization': 'Bearer ' + token,
          'Cache-Control': 'no-store'
        }
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.error || `HTTP ${resp.status}`);
      }
      const res = await resp.json();
      state.agentsData = res.agentsData;
      return state.agentsData;
    } catch (err) {
      console.error('Błąd pobierania /api/admin/agents-map:', err);
      alert('Błąd pobierania warstwy @A: ' + err.message);
      return null;
    }
  }

  async function switchLayer(layer) {
    if (layer === state.currentLayer) return;

    if (layer === 'agents') {
      if (!state.isCommander) {
        alert('Warstwa @A — Agenci Misji dostępna wyłącznie dla Dowódcy (nazirczarkes@gmail.com).');
        return;
      }
      const data = await loadAgentsData();
      if (!data) {
        alert('Nie udało się pobrać danych sztabowych. Upewnij się, że jesteś zalogowany jako Administrator.');
        return;
      }
      state.currentLayer = 'agents';
      if (els.layerBtnPublic) els.layerBtnPublic.classList.remove('active');
      if (els.layerBtnAgents) els.layerBtnAgents.classList.add('active');
      
      initAgentsGraphLayout();
      renderAgentsTree();
      renderStats();
      selectAgent(data.branches[0].agent.id);
    } else {
      state.currentLayer = 'public';
      if (els.layerBtnPublic) els.layerBtnPublic.classList.add('active');
      if (els.layerBtnAgents) els.layerBtnAgents.classList.remove('active');

      renderStats();
      renderTree();
      initGraphLayout();
      selectBranch('radio-tv');
    }
  }

  function initAgentsGraphLayout() {
    if (!state.agentsData || !els.svgGroup) return;

    layout.branches.clear();
    layout.nodes.clear();
    layout.links = [];

    const branches = state.agentsData.branches;

    branches.forEach((b, idx) => {
      const isLeft = idx < 6;
      const count = isLeft ? 6 : 5;
      const localIdx = isLeft ? idx : idx - 6;
      const x = isLeft ? -460 : 460;
      const y = -280 + localIdx * 115;

      layout.branches.set(b.id, {
        x: x,
        y: y,
        r: 42,
        side: isLeft ? 'left' : 'right',
        mockIcon: b.icon,
        sub: b.agent.name,
        color: b.color,
        data: b
      });

      // Połączenie root -> Agent Hub
      layout.links.push({
        from: { x: 0, y: 0 },
        to: { x: x, y: y },
        type: 'primary',
        color: b.color
      });

      // SubAgenci
      const subagents = b.agent.subagents || [];
      const subCount = subagents.length;
      subagents.forEach((sub, sIdx) => {
        const yOffset = (sIdx - (subCount - 1) / 2) * 28;
        const ny = Math.round(y + yOffset);
        const nx = isLeft ? x - 200 : x + 200;

        layout.nodes.set(sub.id, {
          x: nx,
          y: ny,
          r: 5,
          data: sub,
          branchId: b.id,
          side: isLeft ? 'left' : 'right'
        });

        layout.links.push({
          from: { x: x, y: y },
          to: { x: nx, y: ny },
          type: 'sub',
          color: b.color
        });
      });
    });

    renderSvgGraph();
  }

  function renderAgentsTree() {
    if (!state.agentsData || !els.branchesContainer) return;
    const branches = state.agentsData.branches;
    let html = '';

    branches.forEach(b => {
      const agent = b.agent;
      const subagents = agent.subagents || [];
      const isOpen = state.expandedBranches.has(b.id);
      const stageText = agent.stage === 'deployed' ? 'Wdrożony' : (agent.stage === 'configured' ? 'Skonfigurowany' : 'Planowany');
      const stateText = agent.state === 'running' ? 'Pracuje' : (agent.state === 'idle' ? 'Bezczynny' : 'Oczekuje');

      html += `
        <div class="mapa-branch-section ${isOpen ? 'open' : ''}" data-branch-id="${escapeHtml(b.id)}">
          <div class="mapa-branch-header" role="button" tabindex="0" aria-expanded="${isOpen}">
            <div class="mapa-branch-title-wrap">
              <div class="mapa-branch-icon" style="border-color: ${escapeHtml(b.color)}">${escapeHtml(b.icon)}</div>
              <div>
                <div class="mapa-branch-name">${escapeHtml(agent.name)}</div>
                <div class="mapa-branch-tagline">${escapeHtml(agent.role)}</div>
              </div>
            </div>
            <div class="mapa-branch-meta">
              <span class="agent-status-pill agent-status-${agent.state}">${stateText}</span>
              <span class="mapa-branch-badge">${subagents.length} SubAgentów</span>
              <i class="fa-solid fa-chevron-down mapa-branch-toggle-icon"></i>
            </div>
          </div>
          <div class="mapa-branch-body">
            ${subagents.map(sub => `
              <div class="mapa-card" data-id="${escapeHtml(sub.id)}" data-type="subagent">
                <div>
                  <div class="mapa-card-head">
                    <div class="mapa-card-icon-wrap">
                      <div class="mapa-card-icon">⚡</div>
                      <div class="mapa-card-title">${escapeHtml(sub.name)}</div>
                    </div>
                    <span class="agent-status-pill agent-status-${sub.state}">${sub.state === 'running' ? 'Pracuje' : 'Bezczynny'}</span>
                  </div>
                  <p class="mapa-card-desc">${escapeHtml(sub.role)}</p>
                </div>
                <div class="mapa-card-footer">
                  <span>${escapeHtml(sub.tool || 'Ekosystem CC')}</span>
                  <span style="color: #C4A35A; font-weight: 600;">${stageText}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    });

    els.branchesContainer.innerHTML = html;

    els.branchesContainer.querySelectorAll('.mapa-branch-header').forEach(hdr => {
      hdr.addEventListener('click', function () {
        const section = this.closest('.mapa-branch-section');
        const branchId = section.getAttribute('data-branch-id');
        if (state.expandedBranches.has(branchId)) {
          state.expandedBranches.delete(branchId);
          section.classList.remove('open');
          this.setAttribute('aria-expanded', 'false');
        } else {
          state.expandedBranches.add(branchId);
          section.classList.add('open');
          this.setAttribute('aria-expanded', 'true');
        }
      });
    });

    els.branchesContainer.querySelectorAll('.mapa-card').forEach(card => {
      card.addEventListener('click', function () {
        const id = this.getAttribute('data-id');
        selectAgentNode(id);
      });
    });
  }

  function selectAgent(agentId) {
    if (!state.agentsData) return;
    const branch = state.agentsData.branches.find(b => b.agent.id === agentId || b.id === agentId);
    if (!branch) return;
    const agent = branch.agent;

    state.selectedBranchId = branch.id;
    state.selectedNodeId = agent.id;

    openSideCard();
    if (els.drawerIcon) els.drawerIcon.textContent = branch.icon;
    if (els.drawerTitle) els.drawerTitle.textContent = agent.name;
    if (els.drawerCategory) els.drawerCategory.textContent = branch.name;
    
    const stateLabels = { running: 'Pracuje', idle: 'Bezczynny', waiting: 'Oczekuje', error: 'Błąd', unknown: 'Nieznany' };
    if (els.drawerBadge) els.drawerBadge.textContent = stateLabels[agent.state] || 'Aktywny';
    if (els.drawerDesc) {
      els.drawerDesc.innerHTML = `
        <div style="margin-bottom: 8px;"><strong>Rola:</strong> ${escapeHtml(agent.role)}</div>
        <p style="margin-bottom: 8px;">${escapeHtml(agent.desc)}</p>
        <div style="font-size: 0.8rem; color: #E5E5E5; margin-top: 6px;">
          <div>🔧 <strong>Narzędzie/Model:</strong> ${escapeHtml(agent.toolOrModel || 'AI Model')}</div>
          <div>📡 <strong>Źródło statusu:</strong> ${escapeHtml(agent.source || 'JOMA Shared Memory')}</div>
          <div>💰 <strong>Budżet:</strong> <span style="color: #10B981; font-weight: 700;">${escapeHtml(agent.limits || '100% Zero-Cost')}</span></div>
        </div>
      `;
    }
    if (els.drawerMetricProjects) els.drawerMetricProjects.textContent = (agent.subagents || []).length;
    if (els.drawerMetricAudience) els.drawerMetricAudience.textContent = '100%';
    if (els.drawerMetricHours) els.drawerMetricHours.textContent = '24/7';

    // SubAgenci w panelu
    if (els.drawerProjectsList) {
      const subs = agent.subagents || [];
      els.drawerProjectsList.innerHTML = `
        <div class="mapa-card-sublabel" style="margin-bottom: 8px;">SUBAGENCI W TEJ DYWIZJI (${subs.length})</div>
        ${subs.map(s => `
          <div class="agent-subagent-card" data-sub-id="${escapeHtml(s.id)}" role="button" tabindex="0">
            <div class="agent-subagent-header">
              <span class="agent-subagent-title">${escapeHtml(s.name)}</span>
              <span class="agent-status-pill agent-status-${s.state}">${s.state === 'running' ? 'Pracuje' : 'Bezczynny'}</span>
            </div>
            <div class="agent-subagent-role">${escapeHtml(s.role)}</div>
            <div class="agent-subagent-meta">
              <span>🔧 ${escapeHtml(s.tool || 'Moduł CC')}</span>
              <span>•</span>
              <span>${s.stage === 'deployed' ? 'Wdrożony' : 'Planowany'}</span>
            </div>
          </div>
        `).join('')}
        <div class="agent-ctrl-actions">
          <button type="button" class="agent-ctrl-btn" onclick="alert('Weryfikacja agenta: proces aktywny w JOMA Shared Memory.')">
            <i class="fa-solid fa-rotate-right"></i>
            <span>Sprawdź stan</span>
          </button>
          <button type="button" class="agent-ctrl-btn" onclick="window.open('/content-registry.html', '_blank')">
            <i class="fa-solid fa-list-check"></i>
            <span>Rejestr zadań</span>
          </button>
        </div>
      `;

      els.drawerProjectsList.querySelectorAll('.agent-subagent-card').forEach(card => {
        card.addEventListener('click', function () {
          const sid = this.getAttribute('data-sub-id');
          selectAgentNode(sid);
        });
      });
    }

    if (els.drawerBtnLabel) els.drawerBtnLabel.textContent = 'Szczegóły w JOMA ↗';
    if (els.drawerOpenBtn) els.drawerOpenBtn.href = '/content-registry.html';

    renderSvgGraph();
  }

  function selectAgentNode(subId) {
    if (!state.agentsData) return;
    let foundSub = null;
    let foundBranch = null;

    state.agentsData.branches.forEach(b => {
      (b.agent.subagents || []).forEach(s => {
        if (s.id === subId) {
          foundSub = s;
          foundBranch = b;
        }
      });
    });

    if (!foundSub) return;

    state.selectedNodeId = foundSub.id;
    state.selectedBranchId = foundBranch.id;

    openSideCard();
    if (els.drawerIcon) els.drawerIcon.textContent = '⚡';
    if (els.drawerTitle) els.drawerTitle.textContent = foundSub.name;
    if (els.drawerCategory) els.drawerCategory.textContent = `${foundBranch.name} • ${foundBranch.agent.name}`;
    if (els.drawerBadge) els.drawerBadge.textContent = foundSub.state === 'running' ? 'Pracuje' : 'Bezczynny';
    if (els.drawerDesc) {
      els.drawerDesc.innerHTML = `
        <div style="margin-bottom: 8px;"><strong>Zadanie:</strong> ${escapeHtml(foundSub.role)}</div>
        <p style="margin-bottom: 8px;">${escapeHtml(foundSub.desc)}</p>
        <div style="font-size: 0.8rem; color: #E5E5E5; margin-top: 6px;">
          <div>🔧 <strong>Narzędzie:</strong> ${escapeHtml(foundSub.tool || 'Moduł')}</div>
          <div>📡 <strong>Źródło:</strong> ${escapeHtml(foundSub.source || 'JOMA')}</div>
          <div>📌 <strong>Etap wdrożenia:</strong> <span style="color: #C4A35A; font-weight: 700;">${foundSub.stage === 'deployed' ? 'Wdrożony' : 'Planowany'}</span></div>
        </div>
      `;
    }

    if (els.drawerProjectsList) {
      els.drawerProjectsList.innerHTML = `
        <div class="mapa-card-sublabel" style="margin-bottom: 8px;">AGENT NADRZĘDNY</div>
        <div class="agent-subagent-card" style="cursor: pointer;" onclick="window.selectAgentBranch('${foundBranch.id}')">
          <div class="agent-subagent-header">
            <span class="agent-subagent-title">${escapeHtml(foundBranch.agent.name)}</span>
            <span class="agent-status-pill agent-status-${foundBranch.agent.state}">${foundBranch.agent.state}</span>
          </div>
          <div class="agent-subagent-role">${escapeHtml(foundBranch.agent.role)}</div>
        </div>
      `;
    }

    renderSvgGraph();
  }

  window.selectAgentBranch = function(branchId) {
    selectAgent(branchId);
  };

  // ── WYBÓR OBSZARU I AKTUALIZACJA PRAWEJ KARTY (MOCKUP 1:1) ──
  function selectBranch(branchId) {
    if (state.currentLayer === 'agents') {
      selectAgent(branchId);
      return;
    }

    if (!state.data) return;
    const branch = state.data.branches.find(b => b.id === branchId);
    if (!branch) return;

    state.selectedBranchId = branchId;
    state.selectedNodeId = null;
    updateUrlParam('branch', branchId);

    const bNodes = state.data.nodes.filter(n => n.branchId === branchId);

    openSideCard();
    if (els.drawerIcon) els.drawerIcon.textContent = branch.icon;
    if (els.drawerTitle) els.drawerTitle.textContent = branch.name;
    if (els.drawerCategory) els.drawerCategory.textContent = branch.tagline;
    if (els.drawerBadge) els.drawerBadge.textContent = 'Aktywny';
    if (els.drawerDesc) {
      els.drawerDesc.textContent = `Nowoczesne projekty i zasoby misji Christian Culture skupione w obszarze: ${branch.name}. ${branch.tagline}.`;
    }
    if (els.drawerMetricProjects) els.drawerMetricProjects.textContent = bNodes.length;
    if (els.drawerMetricAudience) els.drawerMetricAudience.textContent = '3.2M';
    if (els.drawerMetricHours) els.drawerMetricHours.textContent = '24/7';

    // Lista projektów w danym obszarze (Mockup 1:1)
    if (els.drawerProjectsList) {
      els.drawerProjectsList.innerHTML = bNodes.map(n => `
        <div class="mapa-card-project-item" data-id="${escapeHtml(n.id)}" role="button" tabindex="0">
          <div class="mapa-card-project-item-lead">
            <span>${escapeHtml(n.icon)}</span>
            <span>${escapeHtml(n.name)}</span>
          </div>
          <div class="mapa-card-project-item-trail">
            <span class="mapa-status-dot active"></span>
            <span>${n.status === 'beta' ? 'Testowy' : 'Aktywny'}</span>
            <i class="fa-solid fa-chevron-right" style="font-size: 0.65rem;"></i>
          </div>
        </div>
      `).join('');

      els.drawerProjectsList.querySelectorAll('.mapa-card-project-item').forEach(item => {
        item.addEventListener('click', function () {
          const nid = this.getAttribute('data-id');
          selectNode(nid, true);
        });
      });
    }

    if (els.drawerBtnLabel) els.drawerBtnLabel.textContent = 'Zobacz szczegóły';
    if (els.drawerOpenBtn) {
      const primaryUrl = bNodes[0] && bNodes[0].url ? bNodes[0].url : 'https://polskieradio.cc/';
      els.drawerOpenBtn.href = primaryUrl;
    }

    renderSvgGraph();
  }

  function selectNode(nodeId, panTo) {
    if (state.currentLayer === 'agents') {
      selectAgentNode(nodeId);
      return;
    }

    if (!state.data) return;
    const node = state.data.nodes.find(n => n.id === nodeId);
    if (!node) return;

    state.selectedNodeId = node.id;
    state.selectedBranchId = node.branchId;
    updateUrlParam('node', node.id);

    openSideCard();
    if (els.drawerIcon) els.drawerIcon.textContent = node.icon;
    if (els.drawerTitle) els.drawerTitle.textContent = node.name;
    if (els.drawerCategory) els.drawerCategory.textContent = node.category;
    if (els.drawerBadge) els.drawerBadge.textContent = node.status === 'beta' ? 'Testowy' : 'Aktywny';
    if (els.drawerDesc) els.drawerDesc.textContent = node.fullDesc || node.shortDesc;
    if (els.drawerBtnLabel) els.drawerBtnLabel.textContent = 'Otwórz projekt ↗';
    if (els.drawerOpenBtn) els.drawerOpenBtn.href = node.url || '#';

    // Siostrzane projekty
    const sisterNodes = state.data.nodes.filter(n => n.branchId === node.branchId && n.id !== node.id);
    if (els.drawerProjectsList) {
      els.drawerProjectsList.innerHTML = sisterNodes.slice(0, 4).map(n => `
        <div class="mapa-card-project-item" data-id="${escapeHtml(n.id)}" role="button" tabindex="0">
          <div class="mapa-card-project-item-lead">
            <span>${escapeHtml(n.icon)}</span>
            <span>${escapeHtml(n.name)}</span>
          </div>
          <div class="mapa-card-project-item-trail">
            <span class="mapa-status-dot active"></span>
            <i class="fa-solid fa-chevron-right" style="font-size: 0.65rem;"></i>
          </div>
        </div>
      `).join('');

      els.drawerProjectsList.querySelectorAll('.mapa-card-project-item').forEach(item => {
        item.addEventListener('click', function () {
          const nid = this.getAttribute('data-id');
          selectNode(nid, true);
        });
      });
    }

    if (panTo && state.viewMode === 'galaxy' && els.viewport) {
      const pos = layout.nodes.get(node.id);
      if (pos) {
        const rect = els.viewport.getBoundingClientRect();
        state.transform.x = (rect.width / 2) - (pos.x * state.transform.k);
        state.transform.y = (rect.height / 2) - (pos.y * state.transform.k);
        applyTransform();
      }
    }

    renderSvgGraph();
  }

  function openSideCard() {
    if (els.drawer) {
      els.drawer.classList.remove('is-closed');
      els.drawer.classList.add('active');
    }
    if (els.drawerReopenBtn) {
      els.drawerReopenBtn.classList.remove('visible');
    }
  }

  function closeSideCard() {
    if (els.drawer) {
      els.drawer.classList.add('is-closed');
      els.drawer.classList.remove('active');
      els.drawer.classList.remove('is-fullscreen');
      if (els.drawerMaximize) {
        els.drawerMaximize.innerHTML = '<i class="fa-solid fa-expand"></i>';
        els.drawerMaximize.title = 'Powiększ do pełnego ekranu';
        els.drawerMaximize.setAttribute('aria-label', 'Powiększ do pełnego ekranu');
      }
    }
    if (els.drawerReopenBtn) {
      els.drawerReopenBtn.classList.add('visible');
    }
  }

  function toggleDrawerFullscreen() {
    if (!els.drawer) return;
    const isFull = els.drawer.classList.toggle('is-fullscreen');
    if (els.drawerMaximize) {
      els.drawerMaximize.innerHTML = isFull 
        ? '<i class="fa-solid fa-compress"></i>' 
        : '<i class="fa-solid fa-expand"></i>';
      els.drawerMaximize.title = isFull 
        ? 'Przywróć standardowy rozmiar' 
        : 'Powiększ do pełnego ekranu';
      els.drawerMaximize.setAttribute('aria-label', els.drawerMaximize.title);
    }
  }

  function shareCurrentSelection() {
    const url = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        alert('Skopiowano bezpośredni link do mapy ekosystemu.');
      });
    }
  }

  // ── PANNING & ZOOMING OBSZARU SVG ──
  function setupSvgPanZoom() {
    if (!els.svg) return;

    els.svg.addEventListener('mousedown', function (e) {
      if (e.button !== 0) return;
      state.isDragging = true;
      state.dragStart = {
        x: e.clientX - state.transform.x,
        y: e.clientY - state.transform.y
      };
    });

    window.addEventListener('mousemove', function (e) {
      if (!state.isDragging) return;
      state.transform.x = e.clientX - state.dragStart.x;
      state.transform.y = e.clientY - state.dragStart.y;
      applyTransform();
    });

    window.addEventListener('mouseup', function () {
      state.isDragging = false;
    });

    els.svg.addEventListener('wheel', function (e) {
      e.preventDefault();
      const zoomFactor = e.deltaY < 0 ? 1.15 : 0.87;
      zoomAtPoint(zoomFactor, e.clientX, e.clientY);
    }, { passive: false });

    // Obsługa dotyku
    els.svg.addEventListener('touchstart', function (e) {
      if (e.touches.length === 1) {
        state.isDragging = true;
        state.dragStart = {
          x: e.touches[0].clientX - state.transform.x,
          y: e.touches[0].clientY - state.transform.y
        };
      } else if (e.touches.length === 2) {
        state.isDragging = false;
        state.lastTouchDistance = getTouchDistance(e.touches);
      }
    }, { passive: true });

    els.svg.addEventListener('touchmove', function (e) {
      if (e.touches.length === 1 && state.isDragging) {
        state.transform.x = e.touches[0].clientX - state.dragStart.x;
        state.transform.y = e.touches[0].clientY - state.dragStart.y;
        applyTransform();
      } else if (e.touches.length === 2 && state.lastTouchDistance) {
        const newDist = getTouchDistance(e.touches);
        const factor = newDist / state.lastTouchDistance;
        state.lastTouchDistance = newDist;
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        zoomAtPoint(factor, midX, midY);
      }
    }, { passive: true });

    els.svg.addEventListener('touchend', function () {
      state.isDragging = false;
      state.lastTouchDistance = null;
    });
  }

  function getTouchDistance(touches) {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function zoomAtPoint(factor, clientX, clientY) {
    if (!els.viewport) return;
    const rect = els.viewport.getBoundingClientRect();
    const mouseX = clientX - rect.left;
    const mouseY = clientY - rect.top;

    const newK = Math.max(0.35, Math.min(3.5, state.transform.k * factor));
    const kRatio = newK / state.transform.k;

    state.transform.x = mouseX - (mouseX - state.transform.x) * kRatio;
    state.transform.y = mouseY - (mouseY - state.transform.y) * kRatio;
    state.transform.k = newK;

    applyTransform();
  }

  function zoomBy(factor) {
    if (!els.viewport) return;
    const rect = els.viewport.getBoundingClientRect();
    zoomAtPoint(factor, rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  function resetView() {
    fitToScreen();
  }

  function fitToScreen() {
    if (!els.viewport || !els.svgGroup) return;
    const rect = els.viewport.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    let bbox = null;
    try {
      bbox = els.svgGroup.getBBox();
    } catch (_) {}

    // Rzeczywisty obszar grafu z uwzględnieniem pełnej szerokości powiększonych etykiet i pigułek
    const graphLeft = (bbox && bbox.width > 200) ? bbox.x : -1080;
    const graphRight = (bbox && bbox.width > 200) ? (bbox.x + bbox.width) : 1080;
    const graphTop = (bbox && bbox.height > 200) ? bbox.y : -350;
    const graphBottom = (bbox && bbox.height > 200) ? (bbox.y + bbox.height) : 350;

    const graphWidth = graphRight - graphLeft;
    const graphHeight = graphBottom - graphTop;
    const graphCenterX = graphLeft + (graphWidth / 2);
    const graphCenterY = graphTop + (graphHeight / 2);

    // Margines bezpieczeństwa, aby żadna boczna nazwa nie dotykała krawędzi ekranu
    const paddingX = Math.max(64, rect.width * 0.055);
    const paddingY = Math.max(40, rect.height * 0.06);

    const availableWidth = rect.width - (paddingX * 2);
    const availableHeight = rect.height - (paddingY * 2);

    const scaleX = availableWidth / graphWidth;
    const scaleY = availableHeight / graphHeight;

    // Skalowanie gwarantujące, że 100% szerokości etykiet mieści się na ekranie
    const targetK = Math.min(scaleX, scaleY);
    const finalK = Math.max(0.25, Math.min(1.0, targetK));

    state.transform.k = finalK;
    state.transform.x = (rect.width / 2) - (graphCenterX * finalK);
    state.transform.y = (rect.height / 2) - (graphCenterY * finalK);

    applyTransform();
  }

  function applyTransform() {
    if (!els.svgGroup) return;
    els.svgGroup.setAttribute(
      'transform',
      `translate(${state.transform.x}, ${state.transform.y}) scale(${state.transform.k})`
    );
  }

  // Start
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
