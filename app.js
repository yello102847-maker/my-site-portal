(() => {
  'use strict';

  // ===== Storage Keys =====
  const STORAGE_SITES = 'myportal_sites_v1';
  const STORAGE_DELETED = 'myportal_deleted_v1';
  const STORAGE_PREFS = 'myportal_prefs_v1';
  const STORAGE_SYNC = 'myportal_ghsync_v1';
  const STORAGE_INIT = 'myportal_init_v1';

  const DEFAULT_GH_CONFIG = {
    owner: 'yello102847-maker',
    repo: 'my-site-portal',
    branch: 'portal-data',
    path: 'data/sites.json',
    token: '',
    lastSyncedAt: null,
  };

  // ===== Icon Maker Presets =====
  const EMOJI_PRESETS = [
    '🚀', '💻', '🎨', '📱', '⚡', '🛠️', '📝', '🎮',
    '🤖', '🛒', '📊', '🎵', '📷', '📚', '💡', '🔥',
    '🌟', '🏠', '🔗', '🧠', '💬', '🎯', '📅', '✨',
  ];

  const COLOR_PRESETS = [
    { id: 'indigo', label: '인디고', c1: '#4F46E5', c2: '#06B6D4' },
    { id: 'violet', label: '바이올렛', c1: '#7C3AED', c2: '#EC4899' },
    { id: 'emerald', label: '에메랄드', c1: '#059669', c2: '#34D399' },
    { id: 'sunset', label: '선셋', c1: '#F97316', c2: '#EF4444' },
    { id: 'sky', label: '스카이', c1: '#0284C7', c2: '#38BDF8' },
    { id: 'amber', label: '앰버', c1: '#D97706', c2: '#FBBF24' },
    { id: 'rose', label: '로즈', c1: '#E11D48', c2: '#FB7185' },
    { id: 'teal', label: '틸', c1: '#0D9488', c2: '#2DD4BF' },
    { id: 'slate', label: '다크 슬레이트', c1: '#1E293B', c2: '#475569' },
    { id: 'royal', label: '로열 블루', c1: '#1D4ED8', c2: '#60A5FA' },
    { id: 'berry', label: '베리', c1: '#9333EA', c2: '#C084FC' },
    { id: 'lime', label: '라임', c1: '#65A30D', c2: '#A3E635' },
  ];

  const SAMPLE_SITES = [
    {
      id: 'sample-1',
      name: '내 포트폴리오 (예시)',
      url: 'https://github.com',
      type: 'mine',
      category: '포트폴리오',
      memo: '내가 만든 프로젝트들을 소개하는 메인 사이트 예시입니다.',
      pinned: true,
      visits: 5,
      icon: { mode: 'custom', text: '🚀', bgId: 'indigo', customColor: '#4F46E5', imageData: '' },
      createdAt: Date.now() - 40000,
      updatedAt: Date.now() - 40000,
      isSample: true,
    },
    {
      id: 'sample-2',
      name: '내 메모 웹앱 (예시)',
      url: 'https://notion.so',
      type: 'mine',
      category: '웹앱',
      memo: '직접 만든 간단한 웹 도구 예시 — 이름과 아이콘을 자유롭게 바꿀 수 있어요.',
      pinned: false,
      visits: 3,
      icon: { mode: 'custom', text: '메모', bgId: 'emerald', customColor: '#059669', imageData: '' },
      createdAt: Date.now() - 30000,
      updatedAt: Date.now() - 30000,
      isSample: true,
    },
    {
      id: 'sample-3',
      name: '네이버',
      url: 'https://www.naver.com',
      type: 'others',
      category: '자주 방문',
      memo: '다른 사람 사이트는 공식 파비콘을 자동으로 불러올 수 있어요.',
      pinned: false,
      visits: 2,
      icon: { mode: 'favicon', text: 'N', bgId: 'emerald', customColor: '#03C75A', imageData: '' },
      createdAt: Date.now() - 20000,
      updatedAt: Date.now() - 20000,
      isSample: true,
    },
    {
      id: 'sample-4',
      name: '유튜브',
      url: 'https://www.youtube.com',
      type: 'others',
      category: '참고자료',
      memo: '개발·디자인 참고 영상 모음',
      pinned: false,
      visits: 1,
      icon: { mode: 'favicon', text: 'YT', bgId: 'sunset', customColor: '#EF4444', imageData: '' },
      createdAt: Date.now() - 10000,
      updatedAt: Date.now() - 10000,
      isSample: true,
    },
  ];

  // ===== Application State =====
  let sites = [];
  let deletedIds = {}; // { [id]: timestamp }
  let prefs = {
    theme: 'auto',
    viewMode: 'launcher',
    title: '내 사이트 포털',
    sort: 'default',
  };
  let syncConfig = { ...DEFAULT_GH_CONFIG };

  let activeTab = 'all';
  let activeCategory = 'all';
  let searchQuery = '';
  let contextTargetId = null;
  let syncDebounceTimer = null;

  // Modal draft icon state
  let draftIcon = {
    mode: 'custom',
    text: '🚀',
    bgId: 'indigo',
    customColor: '#4F46E5',
    imageData: '',
    userEditedText: false,
  };

  // ===== DOM Elements =====
  const el = {
    brandButton: document.getElementById('brandButton'),
    portalTitleDisplay: document.getElementById('portalTitleDisplay'),
    portalStats: document.getElementById('portalStats'),
    searchInput: document.getElementById('searchInput'),
    searchKbd: document.getElementById('searchKbd'),
    searchClearBtn: document.getElementById('searchClearBtn'),
    syncStatusBtn: document.getElementById('syncStatusBtn'),
    syncDot: document.getElementById('syncDot'),
    viewToggleBtn: document.getElementById('viewToggleBtn'),
    viewIconLauncher: document.getElementById('viewIconLauncher'),
    viewIconCard: document.getElementById('viewIconCard'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    themeIconMoon: document.getElementById('themeIconMoon'),
    themeIconSun: document.getElementById('themeIconSun'),
    addSiteBtn: document.getElementById('addSiteBtn'),
    fabAddBtn: document.getElementById('fabAddBtn'),
    emptyAddBtn: document.getElementById('emptyAddBtn'),
    tabBtns: document.querySelectorAll('.tab-btn'),
    countAll: document.getElementById('countAll'),
    countMine: document.getElementById('countMine'),
    countOthers: document.getElementById('countOthers'),
    countPinned: document.getElementById('countPinned'),
    sortSelect: document.getElementById('sortSelect'),
    categoryBar: document.getElementById('categoryBar'),
    sampleBanner: document.getElementById('sampleBanner'),
    clearSamplesBtn: document.getElementById('clearSamplesBtn'),
    sitesContainer: document.getElementById('sitesContainer'),
    emptyState: document.getElementById('emptyState'),
    emptyTitle: document.getElementById('emptyTitle'),
    emptyDesc: document.getElementById('emptyDesc'),
    contextMenu: document.getElementById('contextMenu'),
    toastContainer: document.getElementById('toastContainer'),

    // Site Modal
    siteModal: document.getElementById('siteModal'),
    siteModalTitle: document.getElementById('siteModalTitle'),
    closeSiteModalBtn: document.getElementById('closeSiteModalBtn'),
    cancelSiteModalBtn: document.getElementById('cancelSiteModalBtn'),
    siteForm: document.getElementById('siteForm'),
    siteIdInput: document.getElementById('siteIdInput'),
    siteNameInput: document.getElementById('siteNameInput'),
    siteUrlInput: document.getElementById('siteUrlInput'),
    siteCategoryInput: document.getElementById('siteCategoryInput'),
    siteMemoInput: document.getElementById('siteMemoInput'),
    sitePinnedInput: document.getElementById('sitePinnedInput'),
    modalDeleteBtn: document.getElementById('modalDeleteBtn'),
    saveSiteBtn: document.getElementById('saveSiteBtn'),
    iconPreviewBox: document.getElementById('iconPreviewBox'),
    previewTypeBadge: document.getElementById('previewTypeBadge'),
    previewNameText: document.getElementById('previewNameText'),
    previewUrlText: document.getElementById('previewUrlText'),
    downloadIconBtn: document.getElementById('downloadIconBtn'),
    studioTabs: document.querySelectorAll('.studio-tab'),
    studioCustomPanel: document.getElementById('studioCustomPanel'),
    studioFaviconPanel: document.getElementById('studioFaviconPanel'),
    studioImagePanel: document.getElementById('studioImagePanel'),
    iconTextInput: document.getElementById('iconTextInput'),
    randomIconBtn: document.getElementById('randomIconBtn'),
    emojiPickerGrid: document.getElementById('emojiPickerGrid'),
    colorSwatchGrid: document.getElementById('colorSwatchGrid'),
    customColorPicker: document.getElementById('customColorPicker'),
    iconImageInput: document.getElementById('iconImageInput'),

    // Settings Modal
    settingsModal: document.getElementById('settingsModal'),
    closeSettingsModalBtn: document.getElementById('closeSettingsModalBtn'),
    settingsTabs: document.querySelectorAll('.settings-tab'),
    panelSync: document.getElementById('panelSync'),
    panelBackup: document.getElementById('panelBackup'),
    panelGeneral: document.getElementById('panelGeneral'),
    syncStatusPill: document.getElementById('syncStatusPill'),
    syncStatusDesc: document.getElementById('syncStatusDesc'),
    syncNowBtn: document.getElementById('syncNowBtn'),
    ghTokenInput: document.getElementById('ghTokenInput'),
    ghOwnerInput: document.getElementById('ghOwnerInput'),
    ghRepoInput: document.getElementById('ghRepoInput'),
    ghBranchInput: document.getElementById('ghBranchInput'),
    ghPathInput: document.getElementById('ghPathInput'),
    connectSyncBtn: document.getElementById('connectSyncBtn'),
    copyMagicLinkBtn: document.getElementById('copyMagicLinkBtn'),
    disconnectSyncBtn: document.getElementById('disconnectSyncBtn'),
    exportJsonBtn: document.getElementById('exportJsonBtn'),
    importJsonInput: document.getElementById('importJsonInput'),
    portalTitleInput: document.getElementById('portalTitleInput'),
    saveTitleBtn: document.getElementById('saveTitleBtn'),
  };

  // ===== Utilities =====
  function generateId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'site-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeUrl(raw) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return null;
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : 'https://' + trimmed;
    try {
      const parsed = new URL(withProto);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
      return parsed.href;
    } catch {
      return null;
    }
  }

  function getDisplayHost(url) {
    try {
      const u = new URL(url);
      return u.hostname.replace(/^www\./i, '') + (u.port ? ':' + u.port : '');
    } catch {
      return url || '';
    }
  }

  function getFaviconUrl(url) {
    const normalized = normalizeUrl(url);
    if (!normalized) return '';
    try {
      const host = new URL(normalized).hostname;
      return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`;
    } catch {
      return '';
    }
  }

  function getInitialsFromName(name) {
    const cleaned = String(name || '').trim();
    if (!cleaned) return '🌐';
    const chars = Array.from(cleaned);
    if (chars.length <= 2) return cleaned.toUpperCase();
    // If space-separated English words, use first letters
    const words = cleaned.split(/\s+/).filter(Boolean);
    if (words.length >= 2 && /^[A-Za-z0-9]+$/.test(words[0]) && /^[A-Za-z0-9]+$/.test(words[1])) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return chars.slice(0, 2).join('').toUpperCase();
  }

  function getBackgroundStyle(icon) {
    if (icon.bgId === 'custom' && icon.customColor) {
      return `background: ${icon.customColor};`;
    }
    const preset = COLOR_PRESETS.find((p) => p.id === icon.bgId) || COLOR_PRESETS[0];
    return `background: linear-gradient(135deg, ${preset.c1}, ${preset.c2});`;
  }

  function getGlyphClass(text) {
    const len = Array.from(String(text || '')).length;
    if (len >= 3) return 'site-icon-glyph text-3';
    if (len === 2) return 'site-icon-glyph text-2';
    return 'site-icon-glyph';
  }

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    el.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.2s';
      setTimeout(() => toast.remove(), 220);
    }, 2400);
  }

  // ===== Render Icon DOM Element =====
  function buildIconElement(iconData, siteName, siteUrl) {
    const icon = iconData || { mode: 'custom', text: getInitialsFromName(siteName), bgId: 'indigo' };
    const box = document.createElement('div');
    box.className = 'site-icon';

    const fallbackToCustom = () => {
      box.className = 'site-icon';
      box.setAttribute('style', getBackgroundStyle(icon));
      const glyph = document.createElement('span');
      const txt = (icon.text || '').trim() || getInitialsFromName(siteName);
      glyph.className = getGlyphClass(txt);
      glyph.textContent = txt;
      box.innerHTML = '';
      box.appendChild(glyph);
    };

    if (icon.mode === 'image' && icon.imageData) {
      const img = document.createElement('img');
      img.src = icon.imageData;
      img.alt = siteName || '아이콘';
      img.onerror = fallbackToCustom;
      box.appendChild(img);
      return box;
    }

    if (icon.mode === 'favicon') {
      const favUrl = getFaviconUrl(siteUrl);
      if (favUrl) {
        box.classList.add('favicon-mode');
        const img = document.createElement('img');
        img.src = favUrl;
        img.alt = siteName || '파비콘';
        img.loading = 'lazy';
        img.onerror = fallbackToCustom;
        box.appendChild(img);
        return box;
      }
    }

    fallbackToCustom();
    return box;
  }

  // ===== Persistence =====
  function loadLocalData() {
    try {
      const savedPrefs = JSON.parse(localStorage.getItem(STORAGE_PREFS) || 'null');
      if (savedPrefs) prefs = { ...prefs, ...savedPrefs };

      const savedSync = JSON.parse(localStorage.getItem(STORAGE_SYNC) || 'null');
      if (savedSync) syncConfig = { ...syncConfig, ...savedSync };

      const savedDeleted = JSON.parse(localStorage.getItem(STORAGE_DELETED) || 'null');
      if (savedDeleted && typeof savedDeleted === 'object') deletedIds = savedDeleted;

      const initialized = localStorage.getItem(STORAGE_INIT);
      const savedSites = JSON.parse(localStorage.getItem(STORAGE_SITES) || 'null');

      if (!initialized && (!savedSites || savedSites.length === 0)) {
        sites = SAMPLE_SITES.map((s) => ({ ...s, icon: { ...s.icon } }));
        localStorage.setItem(STORAGE_INIT, '1');
        saveLocalSites(false);
      } else if (Array.isArray(savedSites)) {
        sites = savedSites;
      }
    } catch (err) {
      console.error('Failed to load local data:', err);
      sites = [];
    }
  }

  function saveLocalSites(triggerCloud = true) {
    localStorage.setItem(STORAGE_SITES, JSON.stringify(sites));
    localStorage.setItem(STORAGE_DELETED, JSON.stringify(deletedIds));
    if (triggerCloud && isSyncConfigured()) {
      scheduleCloudSync();
    }
  }

  function savePrefs() {
    localStorage.setItem(STORAGE_PREFS, JSON.stringify(prefs));
  }

  function saveSyncConfig() {
    localStorage.setItem(STORAGE_SYNC, JSON.stringify(syncConfig));
  }

  // ===== Theme & View Mode =====
  function applyTheme() {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const resolved = prefs.theme === 'auto' ? (prefersDark ? 'dark' : 'light') : prefs.theme;
    document.documentElement.setAttribute('data-theme', resolved);
    el.themeIconMoon.classList.toggle('hidden', resolved === 'dark');
    el.themeIconSun.classList.toggle('hidden', resolved !== 'dark');
  }

  function applyViewMode() {
    const isLauncher = prefs.viewMode === 'launcher';
    el.sitesContainer.classList.toggle('view-launcher', isLauncher);
    el.sitesContainer.classList.toggle('view-cards', !isLauncher);
    el.viewIconLauncher.classList.toggle('hidden', !isLauncher);
    el.viewIconCard.classList.toggle('hidden', isLauncher);
  }

  function applyPortalTitle() {
    const title = (prefs.title || '내 사이트 포털').trim();
    el.portalTitleDisplay.textContent = title;
    document.title = title;
    el.portalTitleInput.value = title;
  }

  // ===== Filtering, Sorting & Rendering =====
  function getFilteredSites() {
    const q = searchQuery.trim().toLowerCase();
    return sites
      .filter((s) => {
        if (activeTab === 'mine' && s.type !== 'mine') return false;
        if (activeTab === 'others' && s.type !== 'others') return false;
        if (activeTab === 'pinned' && !s.pinned) return false;
        if (activeCategory !== 'all' && (s.category || '').trim() !== activeCategory) return false;
        if (q) {
          const hay = `${s.name} ${s.url} ${s.category || ''} ${s.memo || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (prefs.sort === 'visits') {
          return (b.visits || 0) - (a.visits || 0) || b.createdAt - a.createdAt;
        }
        if (prefs.sort === 'name') {
          return (a.name || '').localeCompare(b.name || '', 'ko');
        }
        if (prefs.sort === 'oldest') {
          return (a.createdAt || 0) - (b.createdAt || 0);
        }
        // default: pinned first, then newest
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
  }

  function renderCategories() {
    const baseList = sites.filter((s) => {
      if (activeTab === 'mine') return s.type === 'mine';
      if (activeTab === 'others') return s.type === 'others';
      if (activeTab === 'pinned') return Boolean(s.pinned);
      return true;
    });

    const catSet = new Set();
    baseList.forEach((s) => {
      const c = (s.category || '').trim();
      if (c) catSet.add(c);
    });

    const categories = Array.from(catSet).sort((a, b) => a.localeCompare(b, 'ko'));
    if (categories.length === 0) {
      el.categoryBar.classList.add('hidden');
      activeCategory = 'all';
      return;
    }

    if (activeCategory !== 'all' && !catSet.has(activeCategory)) {
      activeCategory = 'all';
    }

    el.categoryBar.classList.remove('hidden');
    el.categoryBar.innerHTML = '';

    const allChip = document.createElement('button');
    allChip.type = 'button';
    allChip.className = 'cat-chip' + (activeCategory === 'all' ? ' active' : '');
    allChip.textContent = '모든 카테고리';
    allChip.onclick = () => {
      activeCategory = 'all';
      render();
    };
    el.categoryBar.appendChild(allChip);

    categories.forEach((cat) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'cat-chip' + (activeCategory === cat ? ' active' : '');
      chip.textContent = `#${cat}`;
      chip.onclick = () => {
        activeCategory = cat;
        render();
      };
      el.categoryBar.appendChild(chip);
    });
  }

  function renderCounts() {
    const total = sites.length;
    const mine = sites.filter((s) => s.type === 'mine').length;
    const others = sites.filter((s) => s.type === 'others').length;
    const pinned = sites.filter((s) => s.pinned).length;

    el.countAll.textContent = total;
    el.countMine.textContent = mine;
    el.countOthers.textContent = others;
    el.countPinned.textContent = pinned;
    el.portalStats.textContent = `내 사이트 ${mine} · 즐겨찾기 ${others}`;

    const hasSamples = sites.some((s) => s.isSample);
    el.sampleBanner.classList.toggle('hidden', !hasSamples);
  }

  function handleSiteOpen(site) {
    site.visits = (site.visits || 0) + 1;
    site.updatedAt = Date.now();
    saveLocalSites(true);
    window.open(site.url, '_blank', 'noopener,noreferrer');
  }

  function createMenuButton(site) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tile-menu-btn';
    btn.title = '메뉴';
    btn.setAttribute('aria-label', `${site.name} 메뉴`);
    btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>`;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openContextMenu(site.id, btn);
    });
    return btn;
  }

  function render() {
    renderCounts();
    renderCategories();
    applyViewMode();

    const list = getFilteredSites();
    el.sitesContainer.innerHTML = '';

    if (list.length === 0) {
      el.sitesContainer.classList.add('hidden');
      el.emptyState.classList.remove('hidden');
      if (searchQuery.trim() || activeCategory !== 'all') {
        el.emptyTitle.textContent = '검색 결과가 없어요';
        el.emptyDesc.textContent = '다른 검색어나 카테고리로 찾아보시거나 새 사이트를 추가해 보세요.';
      } else if (activeTab === 'mine') {
        el.emptyTitle.textContent = '아직 등록된 내 사이트가 없어요';
        el.emptyDesc.textContent = '직접 만든 사이트 주소를 넣고 나만의 이름과 아이콘을 붙여보세요!';
      } else {
        el.emptyTitle.textContent = '아직 등록된 사이트가 없어요';
        el.emptyDesc.textContent = '내가 만든 사이트나 자주 가는 사이트를 추가해 보세요.';
      }
      return;
    }

    el.sitesContainer.classList.remove('hidden');
    el.emptyState.classList.add('hidden');

    const frag = document.createDocumentFragment();
    const isLauncher = prefs.viewMode === 'launcher';

    list.forEach((site) => {
      const card = document.createElement('a');
      card.href = site.url;
      card.target = '_blank';
      card.rel = 'noopener noreferrer';
      card.className = isLauncher ? 'launcher-tile' : 'card-item';
      card.addEventListener('click', (e) => {
        e.preventDefault();
        handleSiteOpen(site);
      });

      const iconEl = buildIconElement(site.icon, site.name, site.url);

      if (isLauncher) {
        if (site.type === 'mine' || site.pinned) {
          const badges = document.createElement('div');
          badges.className = 'tile-badges';
          if (site.type === 'mine') {
            const pill = document.createElement('span');
            pill.className = 'mine-pill';
            pill.textContent = 'MY';
            badges.appendChild(pill);
          }
          if (site.pinned) {
            const star = document.createElement('span');
            star.className = 'pin-star';
            star.textContent = '⭐';
            badges.appendChild(star);
          }
          card.appendChild(badges);
        }

        card.appendChild(createMenuButton(site));
        card.appendChild(iconEl);

        const info = document.createElement('div');
        info.className = 'tile-info';

        const title = document.createElement('div');
        title.className = 'tile-title';
        title.textContent = site.name;
        info.appendChild(title);

        const domain = document.createElement('div');
        domain.className = 'tile-domain';
        domain.textContent = getDisplayHost(site.url);
        info.appendChild(domain);

        if (site.memo) {
          const memo = document.createElement('div');
          memo.className = 'tile-memo-mobile';
          memo.textContent = site.memo;
          info.appendChild(memo);
        }

        card.appendChild(info);
      } else {
        card.appendChild(iconEl);

        const body = document.createElement('div');
        body.className = 'card-body';

        const topRow = document.createElement('div');
        topRow.className = 'card-top-row';

        const title = document.createElement('h3');
        title.className = 'card-title';
        title.textContent = site.name;
        topRow.appendChild(title);

        if (site.pinned) {
          const star = document.createElement('span');
          star.className = 'pin-star';
          star.textContent = '⭐';
          topRow.appendChild(star);
        }

        body.appendChild(topRow);

        const urlEl = document.createElement('span');
        urlEl.className = 'card-url';
        urlEl.textContent = getDisplayHost(site.url);
        body.appendChild(urlEl);

        if (site.memo) {
          const memoEl = document.createElement('p');
          memoEl.className = 'card-memo';
          memoEl.textContent = site.memo;
          body.appendChild(memoEl);
        }

        const tags = document.createElement('div');
        tags.className = 'card-tags';
        const typeBadge = document.createElement('span');
        typeBadge.className = site.type === 'mine' ? 'mine-pill' : 'cat-tag';
        typeBadge.textContent = site.type === 'mine' ? '🛠️ 내가 만든 사이트' : '🌐 다른 사람 사이트';
        tags.appendChild(typeBadge);

        if (site.category) {
          const catTag = document.createElement('span');
          catTag.className = 'cat-tag';
          catTag.textContent = `#${site.category}`;
          tags.appendChild(catTag);
        }
        body.appendChild(tags);

        card.appendChild(body);
        card.appendChild(createMenuButton(site));
      }

      frag.appendChild(card);
    });

    el.sitesContainer.appendChild(frag);
  }

  // ===== Context Menu =====
  function openContextMenu(siteId, anchorBtn) {
    contextTargetId = siteId;
    const menu = el.contextMenu;
    menu.classList.remove('hidden');

    const rect = anchorBtn.getBoundingClientRect();
    const mw = menu.offsetWidth || 180;
    const mh = menu.offsetHeight || 200;

    let left = rect.right - mw;
    let top = rect.bottom + 6;

    if (left < 10) left = 10;
    if (left + mw > window.innerWidth - 10) left = window.innerWidth - mw - 10;
    if (top + mh > window.innerHeight - 10) top = rect.top - mh - 6;
    if (top < 10) top = 10;

    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
  }

  function closeContextMenu() {
    el.contextMenu.classList.add('hidden');
    contextTargetId = null;
  }

  // ===== Site Add / Edit Modal & Icon Maker =====
  function buildIconStudioPickers() {
    // Emoji Grid
    el.emojiPickerGrid.innerHTML = '';
    EMOJI_PRESETS.forEach((emoji) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'emoji-btn';
      btn.textContent = emoji;
      btn.onclick = () => {
        draftIcon.text = emoji;
        draftIcon.userEditedText = true;
        el.iconTextInput.value = emoji;
        updateIconStudioUI();
      };
      el.emojiPickerGrid.appendChild(btn);
    });

    // Color Swatches
    el.colorSwatchGrid.innerHTML = '';
    COLOR_PRESETS.forEach((preset) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn';
      btn.title = preset.label;
      btn.dataset.bgId = preset.id;
      btn.style.background = `linear-gradient(135deg, ${preset.c1}, ${preset.c2})`;
      btn.onclick = () => {
        draftIcon.bgId = preset.id;
        updateIconStudioUI();
      };
      el.colorSwatchGrid.appendChild(btn);
    });
  }

  function randomizeIcon() {
    const randEmoji = EMOJI_PRESETS[Math.floor(Math.random() * EMOJI_PRESETS.length)];
    const randColor = COLOR_PRESETS[Math.floor(Math.random() * COLOR_PRESETS.length)];
    draftIcon.mode = 'custom';
    draftIcon.text = randEmoji;
    draftIcon.bgId = randColor.id;
    draftIcon.userEditedText = true;
    el.iconTextInput.value = randEmoji;
    updateIconStudioUI();
  }

  function updateIconStudioUI() {
    // Tabs
    el.studioTabs.forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.iconMode === draftIcon.mode);
    });
    el.studioCustomPanel.classList.toggle('hidden', draftIcon.mode !== 'custom');
    el.studioFaviconPanel.classList.toggle('hidden', draftIcon.mode !== 'favicon');
    el.studioImagePanel.classList.toggle('hidden', draftIcon.mode !== 'image');

    // Emoji & Swatch highlight
    el.emojiPickerGrid.querySelectorAll('.emoji-btn').forEach((btn) => {
      btn.classList.toggle('selected', btn.textContent === draftIcon.text);
    });
    el.colorSwatchGrid.querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.bgId === draftIcon.bgId);
    });

    // Live Preview
    const nameVal = el.siteNameInput.value.trim() || '사이트 이름';
    const rawUrl = el.siteUrlInput.value.trim();
    const normUrl = normalizeUrl(rawUrl) || '';
    const selectedType = el.siteForm.querySelector('input[name="siteType"]:checked')?.value || 'mine';

    el.previewTypeBadge.textContent = selectedType === 'mine' ? '🛠️ 내가 만든 사이트' : '🌐 다른 사람 사이트';
    el.previewNameText.textContent = nameVal;
    el.previewUrlText.textContent = normUrl ? getDisplayHost(normUrl) : '주소를 입력해 주세요';

    const previewIconData = {
      ...draftIcon,
      text: draftIcon.text || getInitialsFromName(nameVal),
    };
    el.iconPreviewBox.innerHTML = '';
    el.iconPreviewBox.appendChild(buildIconElement(previewIconData, nameVal, normUrl));

    // Show PNG export for custom or uploaded image
    el.downloadIconBtn.classList.toggle('hidden', draftIcon.mode === 'favicon');
  }

  function openSiteModal(editId = null) {
    closeContextMenu();
    const isEdit = Boolean(editId);
    const target = isEdit ? sites.find((s) => s.id === editId) : null;

    el.siteModalTitle.textContent = isEdit ? '사이트 수정' : '새 사이트 등록';
    el.saveSiteBtn.textContent = isEdit ? '변경사항 저장' : '등록하기';
    el.modalDeleteBtn.classList.toggle('hidden', !isEdit);

    if (target) {
      el.siteIdInput.value = target.id;
      el.siteNameInput.value = target.name;
      el.siteUrlInput.value = target.url;
      el.siteCategoryInput.value = target.category || '';
      el.siteMemoInput.value = target.memo || '';
      el.sitePinnedInput.checked = Boolean(target.pinned);
      const radio = el.siteForm.querySelector(`input[name="siteType"][value="${target.type}"]`);
      if (radio) radio.checked = true;

      draftIcon = {
        mode: target.icon?.mode || 'custom',
        text: target.icon?.text || '',
        bgId: target.icon?.bgId || 'indigo',
        customColor: target.icon?.customColor || '#4F46E5',
        imageData: target.icon?.imageData || '',
        userEditedText: true,
      };
      el.iconTextInput.value = draftIcon.text;
      el.customColorPicker.value = draftIcon.customColor;
    } else {
      el.siteForm.reset();
      el.siteIdInput.value = '';
      const defaultType = activeTab === 'others' ? 'others' : 'mine';
      const radio = el.siteForm.querySelector(`input[name="siteType"][value="${defaultType}"]`);
      if (radio) radio.checked = true;

      const randColor = COLOR_PRESETS[Math.floor(Math.random() * COLOR_PRESETS.length)];
      const randEmoji = EMOJI_PRESETS[Math.floor(Math.random() * EMOJI_PRESETS.length)];
      draftIcon = {
        mode: defaultType === 'others' ? 'favicon' : 'custom',
        text: randEmoji,
        bgId: randColor.id,
        customColor: randColor.c1,
        imageData: '',
        userEditedText: false,
      };
      el.iconTextInput.value = draftIcon.text;
      el.customColorPicker.value = randColor.c1;
    }

    updateIconStudioUI();
    el.siteModal.classList.remove('hidden');
    el.siteModal.setAttribute('aria-hidden', 'false');
    setTimeout(() => el.siteNameInput.focus(), 60);
  }

  function closeSiteModal() {
    el.siteModal.classList.add('hidden');
    el.siteModal.setAttribute('aria-hidden', 'true');
  }

  function handleSaveSite(e) {
    e.preventDefault();
    const name = el.siteNameInput.value.trim();
    const normalizedUrl = normalizeUrl(el.siteUrlInput.value);

    if (!name) {
      showToast('사이트 이름을 입력해 주세요.');
      el.siteNameInput.focus();
      return;
    }
    if (!normalizedUrl) {
      showToast('올바른 사이트 주소를 입력해 주세요. (예: mysite.vercel.app)');
      el.siteUrlInput.focus();
      return;
    }

    const id = el.siteIdInput.value || generateId();
    const type = el.siteForm.querySelector('input[name="siteType"]:checked')?.value || 'mine';
    const category = el.siteCategoryInput.value.trim();
    const memo = el.siteMemoInput.value.trim();
    const pinned = el.sitePinnedInput.checked;
    const now = Date.now();

    const finalIcon = {
      mode: draftIcon.mode,
      text: (draftIcon.text || '').trim() || getInitialsFromName(name),
      bgId: draftIcon.bgId || 'indigo',
      customColor: draftIcon.customColor || '#4F46E5',
      imageData: draftIcon.mode === 'image' ? draftIcon.imageData : '',
    };

    const existingIdx = sites.findIndex((s) => s.id === id);
    if (existingIdx >= 0) {
      sites[existingIdx] = {
        ...sites[existingIdx],
        name,
        url: normalizedUrl,
        type,
        category,
        memo,
        pinned,
        icon: finalIcon,
        updatedAt: now,
        isSample: false,
      };
      showToast(`‘${name}’ 수정 완료!`);
    } else {
      sites.unshift({
        id,
        name,
        url: normalizedUrl,
        type,
        category,
        memo,
        pinned,
        visits: 0,
        icon: finalIcon,
        createdAt: now,
        updatedAt: now,
        isSample: false,
      });
      delete deletedIds[id];
      showToast(`‘${name}’ 등록 완료!`);
    }

    saveLocalSites(true);
    render();
    closeSiteModal();
  }

  function deleteSiteById(id) {
    const target = sites.find((s) => s.id === id);
    if (!target) return;
    if (!confirm(`‘${target.name}’ 사이트를 삭제할까요?`)) return;

    sites = sites.filter((s) => s.id !== id);
    deletedIds[id] = Date.now();
    saveLocalSites(true);
    render();
    showToast(`‘${target.name}’ 삭제됨`);
  }

  // ===== Export Simple Icon as PNG =====
  function downloadCurrentIconAsPng() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const radius = 58;

    // Rounded squircle clip
    ctx.beginPath();
    ctx.moveTo(radius, 0);
    ctx.lineTo(size - radius, 0);
    ctx.quadraticCurveTo(size, 0, size, radius);
    ctx.lineTo(size, size - radius);
    ctx.quadraticCurveTo(size, size, size - radius, size);
    ctx.lineTo(radius, size);
    ctx.quadraticCurveTo(0, size, 0, size - radius);
    ctx.lineTo(0, radius);
    ctx.quadraticCurveTo(0, 0, radius, 0);
    ctx.closePath();
    ctx.clip();

    const triggerDownload = () => {
      const safeName = (el.siteNameInput.value.trim() || 'site-icon').replace(/[^a-zA-Z0-9가-힣_-]/g, '_');
      const link = document.createElement('a');
      link.download = `${safeName}-icon.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('아이콘 PNG 파일을 저장했어요!');
    };

    if (draftIcon.mode === 'image' && draftIcon.imageData) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, size, size);
        triggerDownload();
      };
      img.src = draftIcon.imageData;
      return;
    }

    // Gradient or solid background
    if (draftIcon.bgId === 'custom' && draftIcon.customColor) {
      ctx.fillStyle = draftIcon.customColor;
    } else {
      const preset = COLOR_PRESETS.find((p) => p.id === draftIcon.bgId) || COLOR_PRESETS[0];
      const grad = ctx.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, preset.c1);
      grad.addColorStop(1, preset.c2);
      ctx.fillStyle = grad;
    }
    ctx.fillRect(0, 0, size, size);

    // Text / Emoji centered
    const txt = (draftIcon.text || '').trim() || getInitialsFromName(el.siteNameInput.value);
    const charLen = Array.from(txt).length;
    const fontSize = charLen >= 3 ? 76 : charLen === 2 ? 96 : 124;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${fontSize}px "Apple Color Emoji", "Segoe UI Emoji", "Pretendard", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.18)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.fillText(txt, size / 2, size / 2 + 4);
    triggerDownload();
  }

  // ===== Upload Image & Auto-Resize on Canvas =====
  function handleIconImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        // Center-crop square
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        let dataUrl = canvas.toDataURL('image/webp', 0.85);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/png');
        }
        draftIcon.mode = 'image';
        draftIcon.imageData = dataUrl;
        updateIconStudioUI();
        showToast('이미지를 아이콘으로 적용했어요!');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  // ===== GitHub Cloud Sync (Contents API on portal-data branch) =====
  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return btoa(bin);
  }

  function base64ToUtf8(b64) {
    const bin = atob(String(b64 || '').replace(/\s+/g, ''));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function isSyncConfigured() {
    return Boolean(syncConfig.owner && syncConfig.repo && syncConfig.branch && syncConfig.path && syncConfig.token);
  }

  function setSyncDotState(state) {
    el.syncDot.className = 'sync-dot' + (state ? ' ' + state : '');
  }

  function updateSyncUI() {
    const connected = isSyncConfigured();
    el.ghTokenInput.value = syncConfig.token || '';
    el.ghOwnerInput.value = syncConfig.owner || DEFAULT_GH_CONFIG.owner;
    el.ghRepoInput.value = syncConfig.repo || DEFAULT_GH_CONFIG.repo;
    el.ghBranchInput.value = syncConfig.branch || DEFAULT_GH_CONFIG.branch;
    el.ghPathInput.value = syncConfig.path || DEFAULT_GH_CONFIG.path;

    el.syncStatusPill.textContent = connected ? '🐙 GitHub 자동 저장 연결됨' : '로컬 저장 모드';
    el.syncStatusPill.classList.toggle('connected', connected);

    if (connected) {
      const last = syncConfig.lastSyncedAt
        ? new Date(syncConfig.lastSyncedAt).toLocaleString('ko-KR')
        : '방금 연결됨';
      el.syncStatusDesc.textContent = `${syncConfig.owner}/${syncConfig.repo} (${syncConfig.branch} 브랜치)에 자동 저장됩니다. (최근 동기화: ${last})`;
      setSyncDotState('connected');
    } else {
      el.syncStatusDesc.textContent =
        'GitHub 토큰을 한 번만 연결하면 모든 사이트 데이터가 내 GitHub 저장소(portal-data 브랜치)에 자동 저장되어 PC와 폰이 실시간 동기화됩니다.';
      setSyncDotState('');
    }

    el.syncNowBtn.classList.toggle('hidden', !connected);
    el.copyMagicLinkBtn.classList.toggle('hidden', !connected);
    el.disconnectSyncBtn.classList.toggle('hidden', !connected);
  }

  function mergeSiteLists(localList, remoteList, localDel, remoteDel) {
    const mergedDel = { ...(localDel || {}), ...(remoteDel || {}) };
    const map = new Map();

    const ingest = (item) => {
      if (!item || !item.id) return;
      const delTs = mergedDel[item.id] || 0;
      const itemTs = item.updatedAt || item.createdAt || 0;
      if (delTs > itemTs) return;

      const prev = map.get(item.id);
      if (!prev || itemTs >= (prev.updatedAt || prev.createdAt || 0)) {
        map.set(item.id, item);
      }
    };

    (localList || []).forEach(ingest);
    (remoteList || []).forEach(ingest);

    const merged = Array.from(map.values());
    const hasReal = merged.some((s) => !s.isSample);
    const cleaned = hasReal ? merged.filter((s) => !s.isSample) : merged;

    return { mergedSites: cleaned, mergedDel };
  }

  function stableSnapshot(list, delMap, title) {
    const sortedSites = [...(list || [])].sort((a, b) => String(a.id).localeCompare(String(b.id)));
    const sortedDelKeys = Object.keys(delMap || {}).sort();
    const cleanDel = {};
    sortedDelKeys.forEach((k) => {
      cleanDel[k] = delMap[k];
    });
    return JSON.stringify({ title: title || '내 사이트 포털', sites: sortedSites, deletedIds: cleanDel });
  }

  async function pullPublicGithubIfUnconfigured() {
    // When opened without a token, merge latest public portal-data updates on load
    if (isSyncConfigured()) return;
    try {
      const apiUrl = `https://api.github.com/repos/${encodeURIComponent(syncConfig.owner)}/${encodeURIComponent(syncConfig.repo)}/contents/${syncConfig.path.split('/').map(encodeURIComponent).join('/')}?ref=${encodeURIComponent(syncConfig.branch)}`;
      const res = await fetch(apiUrl, {
        headers: { Accept: 'application/vnd.github+json' },
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = await res.json();
      if (!data.content) return;
      const remote = JSON.parse(base64ToUtf8(data.content));
      if (Array.isArray(remote.sites) && remote.sites.length > 0) {
        const { mergedSites, mergedDel } = mergeSiteLists(
          sites,
          remote.sites || [],
          deletedIds,
          remote.deletedIds || {}
        );
        sites = mergedSites;
        deletedIds = mergedDel;
        if (remote.title && (!prefs.title || prefs.title === '내 사이트 포털')) {
          prefs.title = remote.title;
          savePrefs();
          applyPortalTitle();
        }
        saveLocalSites(false);
        render();
      }
    } catch {
      // Private repo or offline: silently ignore
    }
  }

  async function syncWithGithub(silent = false, forcePush = false, retryCount = 0) {
    if (!isSyncConfigured()) return false;
    setSyncDotState('syncing');

    const encodedPath = syncConfig.path.split('/').map(encodeURIComponent).join('/');
    const baseApi = `https://api.github.com/repos/${encodeURIComponent(syncConfig.owner)}/${encodeURIComponent(syncConfig.repo)}/contents/${encodedPath}`;
    const headers = {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${syncConfig.token}`,
      'Content-Type': 'application/json',
    };

    try {
      // 1. Pull remote JSON + SHA
      let remoteSha = null;
      let remoteSnapshot = null;

      const getRes = await fetch(`${baseApi}?ref=${encodeURIComponent(syncConfig.branch)}`, {
        method: 'GET',
        headers,
        cache: 'no-store',
      });

      if (getRes.status === 200) {
        const fileData = await getRes.json();
        remoteSha = fileData.sha;
        if (fileData.content) {
          const remote = JSON.parse(base64ToUtf8(fileData.content));
          remoteSnapshot = stableSnapshot(remote.sites || [], remote.deletedIds || {}, remote.title);
          const { mergedSites, mergedDel } = mergeSiteLists(
            sites,
            remote.sites || [],
            deletedIds,
            remote.deletedIds || {}
          );
          sites = mergedSites;
          deletedIds = mergedDel;
          if (remote.title && (!prefs.title || prefs.title === '내 사이트 포털')) {
            prefs.title = remote.title;
            savePrefs();
            applyPortalTitle();
          }
        }
      } else if (getRes.status !== 404) {
        const errBody = await getRes.json().catch(() => ({}));
        throw new Error(errBody.message || `GitHub 응답 오류 (${getRes.status})`);
      }

      const nextSnapshot = stableSnapshot(sites, deletedIds, prefs.title);
      const needsPush = forcePush || !remoteSha || nextSnapshot !== remoteSnapshot;

      // 2. Push only if data actually changed (avoids noisy empty commits)
      if (needsPush) {
        const payload = {
          version: 1,
          title: prefs.title,
          sites,
          deletedIds,
          updatedAt: Date.now(),
        };

        const body = {
          message: `Sync portal data (${sites.length} sites)`,
          content: utf8ToBase64(JSON.stringify(payload, null, 2)),
          branch: syncConfig.branch,
        };
        if (remoteSha) body.sha = remoteSha;

        const putRes = await fetch(baseApi, {
          method: 'PUT',
          headers,
          body: JSON.stringify(body),
        });

        if (putRes.status === 409 && retryCount < 2) {
          return syncWithGithub(silent, true, retryCount + 1);
        }

        if (!putRes.ok) {
          const errBody = await putRes.json().catch(() => ({}));
          throw new Error(errBody.message || `GitHub 저장 오류 (${putRes.status})`);
        }
      }

      syncConfig.lastSyncedAt = Date.now();
      saveSyncConfig();
      saveLocalSites(false);
      updateSyncUI();
      render();

      if (!silent) showToast('🐙 GitHub 데이터 동기화 완료!');
      return true;
    } catch (err) {
      console.error('GitHub sync error:', err);
      setSyncDotState('');
      if (!silent) showToast(`GitHub 동기화 실패: ${err.message}`);
      return false;
    }
  }

  function scheduleCloudSync() {
    clearTimeout(syncDebounceTimer);
    syncDebounceTimer = setTimeout(() => {
      syncWithGithub(true, true);
    }, 800);
  }

  function checkMagicSyncHash() {
    if (!location.hash.startsWith('#ghsync=')) return;
    try {
      const encoded = location.hash.slice('#ghsync='.length);
      const parsed = JSON.parse(base64ToUtf8(encoded));
      if (parsed.owner && parsed.repo && parsed.token) {
        syncConfig = {
          owner: parsed.owner,
          repo: parsed.repo,
          branch: parsed.branch || DEFAULT_GH_CONFIG.branch,
          path: parsed.path || DEFAULT_GH_CONFIG.path,
          token: parsed.token,
          lastSyncedAt: null,
        };
        saveSyncConfig();
        history.replaceState(null, '', location.pathname + location.search);
        updateSyncUI();
        showToast('📱 빠른 연결 링크로 GitHub 동기화 연결 완료!');
        syncWithGithub(false, false);
      }
    } catch (err) {
      console.error('Invalid sync hash:', err);
    }
  }

  // ===== Settings Modal =====
  function openSettingsModal(tabName = 'sync') {
    updateSyncUI();
    switchSettingsTab(tabName);
    el.settingsModal.classList.remove('hidden');
    el.settingsModal.setAttribute('aria-hidden', 'false');
  }

  function closeSettingsModal() {
    el.settingsModal.classList.add('hidden');
    el.settingsModal.setAttribute('aria-hidden', 'true');
  }

  function switchSettingsTab(tabName) {
    el.settingsTabs.forEach((t) => t.classList.toggle('active', t.dataset.settingsTab === tabName));
    el.panelSync.classList.toggle('hidden', tabName !== 'sync');
    el.panelBackup.classList.toggle('hidden', tabName !== 'backup');
    el.panelGeneral.classList.toggle('hidden', tabName !== 'general');
  }

  // ===== Backup & Restore =====
  function exportBackupJson() {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      title: prefs.title,
      sites,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-site-portal-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('백업 JSON 파일을 저장했어요!');
  }

  function importBackupJson(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        const importedSites = Array.isArray(parsed) ? parsed : parsed.sites;
        if (!Array.isArray(importedSites)) throw new Error('올바른 백업 파일이 아닙니다.');

        const { mergedSites } = mergeSiteLists(sites, importedSites, {}, {});
        sites = mergedSites;
        if (parsed.title) {
          prefs.title = parsed.title;
          savePrefs();
          applyPortalTitle();
        }
        saveLocalSites(true);
        render();
        showToast(`${importedSites.length}개의 사이트를 불러왔어요!`);
      } catch (err) {
        showToast('파일을 읽을 수 없어요: ' + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  // ===== Event Bindings =====
  function bindEvents() {
    // Theme toggle
    el.themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      prefs.theme = current === 'dark' ? 'light' : 'dark';
      savePrefs();
      applyTheme();
    });

    // View mode toggle
    el.viewToggleBtn.addEventListener('click', () => {
      prefs.viewMode = prefs.viewMode === 'launcher' ? 'cards' : 'launcher';
      savePrefs();
      render();
      showToast(prefs.viewMode === 'launcher' ? '📱 앱 런처 보기' : '📋 상세 카드 보기');
    });

    // Search
    el.searchInput.addEventListener('input', () => {
      searchQuery = el.searchInput.value;
      el.searchClearBtn.classList.toggle('hidden', !searchQuery);
      el.searchKbd.classList.toggle('hidden', Boolean(searchQuery));
      render();
    });

    el.searchClearBtn.addEventListener('click', () => {
      el.searchInput.value = '';
      searchQuery = '';
      el.searchClearBtn.classList.add('hidden');
      el.searchKbd.classList.remove('hidden');
      render();
      el.searchInput.focus();
    });

    // Tabs
    el.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        activeCategory = 'all';
        el.tabBtns.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-selected', String(isActive));
        });
        render();
      });
    });

    // Sort
    el.sortSelect.value = prefs.sort || 'default';
    el.sortSelect.addEventListener('change', () => {
      prefs.sort = el.sortSelect.value;
      savePrefs();
      render();
    });

    // Clear samples
    el.clearSamplesBtn.addEventListener('click', () => {
      sites.forEach((s) => {
        if (s.isSample) deletedIds[s.id] = Date.now();
      });
      sites = sites.filter((s) => !s.isSample);
      saveLocalSites(true);
      render();
      showToast('예시 사이트를 모두 정리했어요!');
    });

    // Add Site Buttons
    el.addSiteBtn.addEventListener('click', () => openSiteModal());
    el.fabAddBtn.addEventListener('click', () => openSiteModal());
    el.emptyAddBtn.addEventListener('click', () => openSiteModal());

    // Site Modal Events
    el.closeSiteModalBtn.addEventListener('click', closeSiteModal);
    el.cancelSiteModalBtn.addEventListener('click', closeSiteModal);
    el.siteModal.addEventListener('click', (e) => {
      if (e.target === el.siteModal) closeSiteModal();
    });
    el.siteForm.addEventListener('submit', handleSaveSite);
    el.modalDeleteBtn.addEventListener('click', () => {
      const id = el.siteIdInput.value;
      if (id) {
        closeSiteModal();
        deleteSiteById(id);
      }
    });

    // Live preview updates inside Site Modal
    el.siteNameInput.addEventListener('input', () => {
      if (!draftIcon.userEditedText && draftIcon.mode === 'custom') {
        const auto = getInitialsFromName(el.siteNameInput.value);
        if (el.siteNameInput.value.trim()) {
          draftIcon.text = auto;
          el.iconTextInput.value = auto;
        }
      }
      updateIconStudioUI();
    });

    el.siteUrlInput.addEventListener('input', updateIconStudioUI);

    el.siteForm.querySelectorAll('input[name="siteType"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        // When adding new site, switch default icon mode naturally if untouched
        if (!el.siteIdInput.value && !draftIcon.userEditedText) {
          draftIcon.mode = radio.value === 'others' ? 'favicon' : 'custom';
        }
        updateIconStudioUI();
      });
    });

    el.studioTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        draftIcon.mode = tab.dataset.iconMode;
        updateIconStudioUI();
      });
    });

    el.iconTextInput.addEventListener('input', () => {
      draftIcon.text = el.iconTextInput.value;
      draftIcon.userEditedText = Boolean(el.iconTextInput.value.trim());
      updateIconStudioUI();
    });

    el.randomIconBtn.addEventListener('click', randomizeIcon);

    el.customColorPicker.addEventListener('input', () => {
      draftIcon.bgId = 'custom';
      draftIcon.customColor = el.customColorPicker.value;
      updateIconStudioUI();
    });

    el.iconImageInput.addEventListener('change', handleIconImageUpload);
    el.downloadIconBtn.addEventListener('click', downloadCurrentIconAsPng);

    // Context Menu Actions
    el.contextMenu.addEventListener('click', (e) => {
      const item = e.target.closest('.context-item');
      if (!item || !contextTargetId) return;
      const action = item.dataset.action;
      const target = sites.find((s) => s.id === contextTargetId);
      closeContextMenu();
      if (!target) return;

      if (action === 'open') {
        handleSiteOpen(target);
      } else if (action === 'pin') {
        target.pinned = !target.pinned;
        target.updatedAt = Date.now();
        saveLocalSites(true);
        render();
        showToast(target.pinned ? '⭐ 상단에 고정했어요!' : '고정을 해제했어요.');
      } else if (action === 'edit') {
        openSiteModal(target.id);
      } else if (action === 'copy') {
        navigator.clipboard?.writeText(target.url).then(
          () => showToast('📋 사이트 주소를 복사했어요!'),
          () => showToast('복사에 실패했어요.')
        );
      } else if (action === 'delete') {
        deleteSiteById(target.id);
      }
    });

    document.addEventListener('click', (e) => {
      if (!el.contextMenu.classList.contains('hidden') && !el.contextMenu.contains(e.target)) {
        closeContextMenu();
      }
    });

    // Settings Modal
    el.syncStatusBtn.addEventListener('click', () => openSettingsModal('sync'));
    el.brandButton.addEventListener('click', () => openSettingsModal('general'));
    el.closeSettingsModalBtn.addEventListener('click', closeSettingsModal);
    el.settingsModal.addEventListener('click', (e) => {
      if (e.target === el.settingsModal) closeSettingsModal();
    });

    el.settingsTabs.forEach((tab) => {
      tab.addEventListener('click', () => switchSettingsTab(tab.dataset.settingsTab));
    });

    el.connectSyncBtn.addEventListener('click', async () => {
      const token = el.ghTokenInput.value.trim();
      const owner = el.ghOwnerInput.value.trim() || DEFAULT_GH_CONFIG.owner;
      const repo = el.ghRepoInput.value.trim() || DEFAULT_GH_CONFIG.repo;
      const branch = el.ghBranchInput.value.trim() || DEFAULT_GH_CONFIG.branch;
      const path = el.ghPathInput.value.trim() || DEFAULT_GH_CONFIG.path;
      if (!token) {
        showToast('GitHub 토큰(PAT)을 입력해 주세요.');
        el.ghTokenInput.focus();
        return;
      }
      syncConfig = { owner, repo, branch, path, token, lastSyncedAt: null };
      saveSyncConfig();
      const ok = await syncWithGithub(false, false);
      if (!ok) {
        updateSyncUI();
      }
    });

    el.syncNowBtn.addEventListener('click', () => syncWithGithub(false, false));

    el.disconnectSyncBtn.addEventListener('click', () => {
      if (!confirm('GitHub 동기화 연결을 해제할까요? (이 기기의 사이트 목록은 유지됩니다)')) return;
      syncConfig = { ...DEFAULT_GH_CONFIG };
      saveSyncConfig();
      updateSyncUI();
      showToast('GitHub 동기화 연결을 해제했어요.');
    });

    el.copyMagicLinkBtn.addEventListener('click', () => {
      if (!isSyncConfigured()) return;
      const payload = JSON.stringify({
        owner: syncConfig.owner,
        repo: syncConfig.repo,
        branch: syncConfig.branch,
        path: syncConfig.path,
        token: syncConfig.token,
      });
      const encoded = utf8ToBase64(payload);
      const magicUrl = `${location.origin}${location.pathname}#ghsync=${encoded}`;
      navigator.clipboard?.writeText(magicUrl).then(
        () => showToast('📱 폰 빠른 연결 링크 복사 완료! 본인 카톡으로 보내 폰에서 열어보세요.'),
        () => showToast('복사에 실패했어요.')
      );
    });

    el.exportJsonBtn.addEventListener('click', exportBackupJson);
    el.importJsonInput.addEventListener('change', importBackupJson);

    el.saveTitleBtn.addEventListener('click', () => {
      const next = el.portalTitleInput.value.trim() || '내 사이트 포털';
      prefs.title = next;
      savePrefs();
      applyPortalTitle();
      if (isSyncConfigured()) scheduleCloudSync();
      showToast('포털 이름을 저장했어요!');
    });

    // Global Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeContextMenu();
        closeSiteModal();
        closeSettingsModal();
      } else if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        el.siteModal.classList.contains('hidden') &&
        el.settingsModal.classList.contains('hidden')
      ) {
        e.preventDefault();
        el.searchInput.focus();
      }
    });

    // Auto-pull when returning to tab (great for mobile <-> PC switching)
    window.addEventListener('focus', () => {
      if (isSyncConfigured()) syncWithGithub(true, false);
    });
  }

  // ===== Register Service Worker for PWA =====
  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('SW registration skipped:', err);
      });
    }
  }

  // ===== Boot =====
  function init() {
    loadLocalData();
    buildIconStudioPickers();
    applyTheme();
    applyPortalTitle();
    updateSyncUI();
    bindEvents();
    render();
    checkMagicSyncHash();
    registerServiceWorker();

    if (isSyncConfigured()) {
      syncWithGithub(true, false);
    } else {
      pullPublicGithubIfUnconfigured();
    }
  }

  init();
})();
