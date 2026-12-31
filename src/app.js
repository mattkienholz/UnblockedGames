const STORAGE_KEYS = {
  favorites: 'pocketarcade_favorites_v1',
  recent: 'pocketarcade_recent_v1',
  plays: 'pocketarcade_plays_v1',
  customGames: 'pocketarcade_custom_games_v1',
  iframeOverrides: 'pocketarcade_iframe_overrides_v1',
  noticeDismissed: 'pocketarcade_notice_dismissed_v1',
  bgPreset: 'pocketarcade_bg_preset_v1',
};

const LOW_SPEC_BATCH_SIZE = 12;

function detectLowSpecDevice() {
  if (typeof navigator === 'undefined') {
    return false;
  }
  const mem = navigator.deviceMemory;
  if (typeof mem === 'number') {
    return mem <= 4;
  }
  const cores = navigator.hardwareConcurrency;
  if (typeof cores === 'number') {
    return cores <= 2;
  }
  return false;
}

const state = {
  baseGames: [],
  customGames: [],
  iframeOverrides: {},
  favorites: new Set(),
  recentIds: [],
  playCounts: {},
  activeCategory: 'All',
  activeNav: 'all',
  searchQuery: '',
  sortBy: 'featured',
  activeGameId: null,
  editingGameId: null,
  isLoading: true,
  loadError: '',
  isLowSpec: detectLowSpecDevice(),
  lowSpecLimit: LOW_SPEC_BATCH_SIZE,
  customBgType: null,
  customBgUrl: null,
  customBgIsObjectUrl: false,
  customBgPresetId: null,
  customBgMuted: true,
  pendingBg: null,
  featuredWallpapers: [],
  wallpapersLoading: true,
  wallpapersError: '',
  bgFilter: 'featured',
  bgTagFilter: 'all',
};

const els = {
  navLinks: Array.from(document.querySelectorAll('[data-nav]')),
  randomBtn: document.getElementById('random-game-btn'),
  playFeaturedBtn: document.getElementById('play-featured-btn'),
  inspectJsonBtn: document.getElementById('inspect-json-btn'),
  heroSpotlight: document.getElementById('hero-spotlight'),
  spotlightImg: document.getElementById('spotlight-img'),
  spotlightMeta: document.getElementById('spotlight-meta'),
  spotlightTitle: document.getElementById('spotlight-title'),
  metricTotalGames: document.getElementById('metric-total-games'),
  metricFavorites: document.getElementById('metric-favorites'),
  playerSection: document.getElementById('player-section'),
  playerTitle: document.getElementById('player-title'),
  playerMeta: document.getElementById('player-meta'),
  playerStage: document.getElementById('player-stage'),
  playerDescription: document.getElementById('player-description'),
  playerFavBtn: document.getElementById('player-fav-btn'),
  playerReloadBtn: document.getElementById('player-reload-btn'),
  playerFullscreenBtn: document.getElementById('player-fullscreen-btn'),
  playerCloseBtn: document.getElementById('player-close-btn'),
  catalogHeading: document.getElementById('catalog-heading'),
  catalogCount: document.getElementById('catalog-count'),
  searchInput: document.getElementById('search-input'),
  sortSelect: document.getElementById('sort-select'),
  categoryTabs: Array.from(document.querySelectorAll('#category-tabs .filter-tab')),
  catalogStatus: document.getElementById('catalog-status'),
  gamesGrid: document.getElementById('games-grid'),
  catalogMore: document.getElementById('catalog-more'),
  loadMoreBtn: document.getElementById('load-more-btn'),
  footerJsonBtn: document.getElementById('footer-json-btn'),
  jsonModal: document.getElementById('json-modal'),
  jsonModalClose: document.getElementById('json-modal-close'),
  jsonPreviewCode: document.getElementById('json-preview-code'),
  copyJsonBtn: document.getElementById('copy-json-btn'),
  downloadJsonBtn: document.getElementById('download-json-btn'),
  noticeModal: document.getElementById('notice-modal'),
  noticeContinueBtn: document.getElementById('notice-continue-btn'),
  customBgLayer: document.getElementById('custom-bg-layer'),
  customBgImage: document.getElementById('custom-bg-image'),
  customBgVideo: document.getElementById('custom-bg-video'),
  settingsBtn: document.getElementById('settings-btn'),
  bgModal: document.getElementById('bg-modal'),
  bgModalClose: document.getElementById('bg-modal-close'),
  bgModalSubtitle: document.getElementById('bg-modal-subtitle'),
  bgPickerStep: document.getElementById('bg-picker-step'),
  bgConfirmStep: document.getElementById('bg-confirm-step'),
  bgFeaturedCount: document.getElementById('bg-featured-count'),
  bgFilterTabs: Array.from(document.querySelectorAll('#bg-filter-tabs .bg-filter-tab')),
  bgTagTabsContainer: document.getElementById('bg-tag-tabs'),
  bgFeaturedStatus: document.getElementById('bg-featured-status'),
  bgFeaturedGrid: document.getElementById('bg-featured-grid'),
  bgPickImageBtn: document.getElementById('bg-pick-image-btn'),
  bgPickVideoBtn: document.getElementById('bg-pick-video-btn'),
  bgImageInput: document.getElementById('bg-image-input'),
  bgVideoInput: document.getElementById('bg-video-input'),
  bgFormError: document.getElementById('bg-form-error'),
  bgResetBtn: document.getElementById('bg-reset-btn'),
  bgCancelBtn: document.getElementById('bg-cancel-btn'),
  bgPreviewImage: document.getElementById('bg-preview-image'),
  bgPreviewVideo: document.getElementById('bg-preview-video'),
  bgConfirmCaption: document.getElementById('bg-confirm-caption'),
  bgMuteRow: document.getElementById('bg-mute-row'),
  bgMuteCheckbox: document.getElementById('bg-mute-checkbox'),
  bgBackBtn: document.getElementById('bg-back-btn'),
  bgConfirmCancelBtn: document.getElementById('bg-confirm-cancel-btn'),
  bgConfirmBtn: document.getElementById('bg-confirm-btn'),
};

const BG_DB_NAME = 'pocketarcade_bg_db_v1';
const BG_STORE_NAME = 'backgrounds';
const BG_RECORD_KEY = 'active_bg';

function openBgDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(BG_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(BG_STORE_NAME)) {
        db.createObjectStore(BG_STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveBgRecord(record) {
  try {
    const db = await openBgDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(BG_STORE_NAME, 'readwrite');
      tx.objectStore(BG_STORE_NAME).put(record, BG_RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

async function loadBgRecord() {
  try {
    const db = await openBgDb();
    const result = await new Promise((resolve, reject) => {
      const tx = db.transaction(BG_STORE_NAME, 'readonly');
      const req = tx.objectStore(BG_STORE_NAME).get(BG_RECORD_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return result;
  } catch {
    return null;
  }
}

async function clearBgRecord() {
  try {
    const db = await openBgDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(BG_STORE_NAME, 'readwrite');
      tx.objectStore(BG_STORE_NAME).delete(BG_RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore storage errors
  }
}

let pendingAudioUnlockHandler = null;

function detachAudioUnlock() {
  if (!pendingAudioUnlockHandler) {
    return;
  }
  document.removeEventListener('pointerdown', pendingAudioUnlockHandler);
  document.removeEventListener('keydown', pendingAudioUnlockHandler);
  pendingAudioUnlockHandler = null;
}

function extractSafeMediaSrc(rawSrc) {
  if (typeof rawSrc !== 'string') {
    return null;
  }
  const trimmed = rawSrc.trim();
  if (!trimmed) {
    return null;
  }
  if (trimmed.startsWith('./') || trimmed.startsWith('/') || trimmed.startsWith('../')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return null;
  }
  return null;
}

function isWallpaperSlotActive(entry) {
  if (!entry || entry.enabled === false) {
    return false;
  }
  const type = entry.type === 'video' ? 'video' : entry.type === 'image' ? 'image' : null;
  if (!type) {
    return false;
  }
  return Boolean(extractSafeMediaSrc(entry.src));
}

function clearCustomBackgroundMedia() {
  detachAudioUnlock();
  if (state.customBgUrl && state.customBgIsObjectUrl) {
    URL.revokeObjectURL(state.customBgUrl);
  }
  state.customBgUrl = null;
  state.customBgIsObjectUrl = false;
  state.customBgPresetId = null;
  state.customBgType = null;
  state.customBgMuted = true;

  if (els.customBgImage) {
    els.customBgImage.removeAttribute('src');
    els.customBgImage.classList.add('is-hidden');
  }
  if (els.customBgVideo) {
    els.customBgVideo.pause();
    els.customBgVideo.removeAttribute('src');
    els.customBgVideo.load();
    els.customBgVideo.classList.add('is-hidden');
  }
  els.customBgLayer?.classList.add('is-hidden');
  els.bgResetBtn?.classList.add('is-hidden');
}

function syncCustomBackgroundAudio() {
  if (state.customBgType !== 'video' || !els.customBgVideo) {
    return;
  }
  const shouldMute = state.customBgMuted || Boolean(state.activeGameId);
  els.customBgVideo.muted = shouldMute;
  if (!shouldMute) {
    els.customBgVideo.play().catch(() => {});
  }
}

function applyCustomBackgroundUrl(type, url, muted = true, options = {}) {
  if (!els.customBgLayer || !url) {
    return;
  }
  clearCustomBackgroundMedia();

  state.customBgUrl = url;
  state.customBgIsObjectUrl = Boolean(options.isObjectUrl);
  state.customBgPresetId = options.presetId || null;
  state.customBgType = type;
  state.customBgMuted = Boolean(muted);

  if (type === 'image' && els.customBgImage) {
    els.customBgImage.src = url;
    els.customBgImage.classList.remove('is-hidden');
    els.customBgLayer.classList.remove('is-hidden');
    els.bgResetBtn?.classList.remove('is-hidden');
    return;
  }

  if (type === 'video' && els.customBgVideo) {
    const video = els.customBgVideo;
    const effectiveMuted = state.customBgMuted || Boolean(state.activeGameId);
    video.src = url;
    video.loop = true;
    video.playsInline = true;
    video.muted = effectiveMuted;
    video.classList.remove('is-hidden');
    els.customBgLayer.classList.remove('is-hidden');
    els.bgResetBtn?.classList.remove('is-hidden');

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (!video.muted) {
          // Browser blocked unmuted autoplay before interaction; start silently and unmute on first click/key
          video.muted = true;
          video.play().catch(() => {});
          pendingAudioUnlockHandler = () => {
            syncCustomBackgroundAudio();
            detachAudioUnlock();
          };
          document.addEventListener('pointerdown', pendingAudioUnlockHandler, { once: true });
          document.addEventListener('keydown', pendingAudioUnlockHandler, { once: true });
        }
      });
    }
  }
}

function applyCustomBackground(type, blob, muted = true) {
  if (!blob) {
    return;
  }
  const url = URL.createObjectURL(blob);
  applyCustomBackgroundUrl(type, url, muted, { isObjectUrl: true, presetId: null });
}

function clearPendingBgPreview() {
  if (state.pendingBg?.previewUrl && state.pendingBg.isObjectUrl) {
    URL.revokeObjectURL(state.pendingBg.previewUrl);
  }
  state.pendingBg = null;

  if (els.bgPreviewImage) {
    els.bgPreviewImage.removeAttribute('src');
    els.bgPreviewImage.classList.add('is-hidden');
  }
  if (els.bgPreviewVideo) {
    els.bgPreviewVideo.pause();
    els.bgPreviewVideo.removeAttribute('src');
    els.bgPreviewVideo.load();
    els.bgPreviewVideo.classList.add('is-hidden');
  }
}

function pauseFeaturedGridVideos() {
  if (!els.bgFeaturedGrid) {
    return;
  }
  const videos = els.bgFeaturedGrid.querySelectorAll('video');
  for (const video of videos) {
    try {
      video.pause();
    } catch {
      // Ignore pause errors
    }
  }
}

const DEFAULT_WALLPAPER_TAGS = [
  'indie-wallpaper',
  'iconic-wallpaper',
  'gen-alpha-wallpapers-for-fat-chuds',
];

const WALLPAPER_TAG_LABELS = {
  'indie-wallpaper': 'Indie Wallpaper',
  'iconic-wallpaper': 'Iconic Wallpaper',
  'gen-alpha-wallpapers-for-fat-chuds': 'Gen Alpha Wallpapers for Fat Chuds',
};

function normalizeWallpaperTags(entry) {
  const raw = Array.isArray(entry?.tags)
    ? entry.tags
    : typeof entry?.tag === 'string'
      ? [entry.tag]
      : [];
  const seen = new Set();
  const tags = [];
  for (const item of raw) {
    if (typeof item !== 'string') {
      continue;
    }
    const cleaned = item.trim().toLowerCase();
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      tags.push(cleaned);
    }
  }
  return tags;
}

function formatWallpaperTagLabel(tag) {
  if (WALLPAPER_TAG_LABELS[tag]) {
    return WALLPAPER_TAG_LABELS[tag];
  }
  return tag
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function getAvailableWallpaperTags() {
  const seen = new Set(DEFAULT_WALLPAPER_TAGS);
  const tags = [...DEFAULT_WALLPAPER_TAGS];
  for (const entry of state.featuredWallpapers) {
    if (!Array.isArray(entry?.tags)) {
      continue;
    }
    for (const tag of entry.tags) {
      if (tag && !seen.has(tag)) {
        seen.add(tag);
        tags.push(tag);
      }
    }
  }
  return tags;
}

function renderBgTagTabs() {
  if (!els.bgTagTabsContainer) {
    return;
  }
  const tags = getAvailableWallpaperTags();
  els.bgTagTabsContainer.innerHTML = '';

  const allBtn = document.createElement('button');
  allBtn.type = 'button';
  allBtn.className = `bg-filter-tab${state.bgTagFilter === 'all' ? ' is-active' : ''}`;
  allBtn.setAttribute('data-bg-tag', 'all');
  allBtn.setAttribute('role', 'tab');
  allBtn.setAttribute('aria-selected', String(state.bgTagFilter === 'all'));
  allBtn.textContent = 'All Tags';
  allBtn.addEventListener('click', () => setBgTagFilter('all'));
  els.bgTagTabsContainer.appendChild(allBtn);

  for (const tag of tags) {
    const isActive = state.bgTagFilter === tag;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `bg-filter-tab${isActive ? ' is-active' : ''}`;
    btn.setAttribute('data-bg-tag', tag);
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(isActive));
    btn.textContent = formatWallpaperTagLabel(tag);
    btn.addEventListener('click', () => setBgTagFilter(tag));
    els.bgTagTabsContainer.appendChild(btn);
  }
}

function setBgFilter(filterKey) {
  state.bgFilter = filterKey;
  for (const tab of els.bgFilterTabs) {
    const isActive = tab.getAttribute('data-bg-filter') === filterKey;
    tab.classList.toggle('is-active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  }
  renderFeaturedWallpapers();
}

function setBgTagFilter(tagKey) {
  state.bgTagFilter = tagKey || 'all';
  renderBgTagTabs();
  renderFeaturedWallpapers();
}

function renderFeaturedWallpapers() {
  if (!els.bgFeaturedGrid || !els.bgFeaturedStatus || !els.bgFeaturedCount) {
    return;
  }

  renderBgTagTabs();

  const slots = state.featuredWallpapers;
  const activeCount = slots.filter(isWallpaperSlotActive).length;

  if (state.wallpapersLoading) {
    els.bgFeaturedCount.textContent = 'Loading wallpapers.json...';
    els.bgFeaturedStatus.textContent = 'Loading featured wallpapers...';
    els.bgFeaturedStatus.classList.remove('is-hidden');
    els.bgFeaturedGrid.innerHTML = '';
    return;
  }

  if (state.wallpapersError) {
    els.bgFeaturedCount.textContent = 'Unable to load wallpapers.json';
    els.bgFeaturedStatus.textContent = state.wallpapersError;
    els.bgFeaturedStatus.classList.remove('is-hidden');
    els.bgFeaturedGrid.innerHTML = '';
    return;
  }

  els.bgFeaturedCount.textContent = `${activeCount} active · ${slots.length} ${slots.length === 1 ? 'slot' : 'slots'}`;

  let visible = [];
  if (state.bgFilter === 'all') {
    visible = slots;
  } else if (state.bgFilter === 'image') {
    visible = slots.filter((entry) => isWallpaperSlotActive(entry) && entry.type === 'image');
  } else if (state.bgFilter === 'video') {
    visible = slots.filter((entry) => isWallpaperSlotActive(entry) && entry.type === 'video');
  } else {
    visible = slots.filter(isWallpaperSlotActive);
  }

  if (state.bgTagFilter !== 'all') {
    visible = visible.filter((entry) => Array.isArray(entry.tags) && entry.tags.includes(state.bgTagFilter));
  }

  if (visible.length === 0) {
    if (state.bgTagFilter !== 'all') {
      els.bgFeaturedStatus.textContent = `No wallpapers tagged "${state.bgTagFilter}" yet. Add "${state.bgTagFilter}" to a slot's "tags" array in wallpapers.json.`;
    } else {
      els.bgFeaturedStatus.textContent =
        state.bgFilter === 'image'
          ? 'No active image wallpapers yet. Add files to ./wallpapers/ and enable a slot in wallpapers.json.'
          : state.bgFilter === 'video'
            ? 'No active animated wallpapers yet. Add videos to ./animated-wallpapers/ and enable a slot in wallpapers.json.'
            : 'No featured wallpapers enabled yet. Edit wallpapers.json to enable any of the 50 slots.';
    }
    els.bgFeaturedStatus.classList.remove('is-hidden');
    els.bgFeaturedGrid.innerHTML = '';
    return;
  }

  els.bgFeaturedStatus.classList.add('is-hidden');
  els.bgFeaturedGrid.innerHTML = '';

  const fragment = document.createDocumentFragment();
  for (const entry of visible) {
    const slotNum = entry.slot ?? '';
    const active = isWallpaperSlotActive(entry);

    if (!active) {
      const emptyCard = document.createElement('div');
      emptyCard.className = 'bg-slot-empty';

      const idx = document.createElement('span');
      idx.className = 'bg-slot-index';
      idx.textContent = `Slot ${slotNum} · ${entry.type === 'video' ? 'Animated' : 'Image'}`;

      const hint = document.createElement('span');
      hint.className = 'bg-slot-hint';
      hint.textContent =
        entry.type === 'video' ? 'Empty · ./animated-wallpapers/' : 'Empty · ./wallpapers/';

      emptyCard.appendChild(idx);
      emptyCard.appendChild(hint);
      fragment.appendChild(emptyCard);
      continue;
    }

    const safeSrc = extractSafeMediaSrc(entry.src);
    const isCurrent = Boolean(state.customBgPresetId && state.customBgPresetId === entry.id);

    const card = document.createElement('button');
    card.type = 'button';
    card.className = `bg-wallpaper-card${isCurrent ? ' is-current' : ''}`;
    card.setAttribute('aria-label', `Preview ${entry.title || `Slot ${slotNum}`}`);

    const media = document.createElement('div');
    media.className = 'bg-wallpaper-media';

    if (entry.type === 'image') {
      const img = document.createElement('img');
      img.src = safeSrc;
      img.alt = entry.title || `Wallpaper slot ${slotNum}`;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.setAttribute('referrerPolicy', 'no-referrer');
      img.addEventListener('error', () => {
        media.innerHTML = '';
        const fallback = document.createElement('div');
        fallback.className = 'bg-wallpaper-fallback';
        fallback.textContent = 'Preview unavailable';
        media.appendChild(fallback);
      });
      media.appendChild(img);
    } else {
      const video = document.createElement('video');
      video.src = `${safeSrc}#t=0.5`;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.addEventListener('error', () => {
        media.innerHTML = '';
        const fallback = document.createElement('div');
        fallback.className = 'bg-wallpaper-fallback';
        fallback.textContent = 'Video preview unavailable';
        media.appendChild(fallback);
      });
      if (!state.isLowSpec) {
        card.addEventListener('mouseenter', () => {
          video.play().catch(() => {});
        });
        card.addEventListener('mouseleave', () => {
          video.pause();
        });
        card.addEventListener('focus', () => {
          video.play().catch(() => {});
        });
        card.addEventListener('blur', () => {
          video.pause();
        });
      }
      media.appendChild(video);
    }

    const body = document.createElement('div');
    body.className = 'bg-wallpaper-body';

    const title = document.createElement('span');
    title.className = 'bg-wallpaper-title';
    title.textContent = entry.title || `Wallpaper ${slotNum}`;

    const meta = document.createElement('span');
    meta.className = 'bg-wallpaper-meta';
    const typeLabel = entry.type === 'video' ? 'Animated' : 'Image';
    const metaParts = [`Slot ${slotNum}`, typeLabel];
    if (Array.isArray(entry.tags) && entry.tags.length > 0) {
      metaParts.push(entry.tags.map(formatWallpaperTagLabel).join(', '));
    }
    if (isCurrent) {
      metaParts.push('Active');
    }
    meta.textContent = metaParts.join(' · ');

    body.appendChild(title);
    body.appendChild(meta);
    card.appendChild(media);
    card.appendChild(body);

    card.addEventListener('click', () => {
      stagePendingPresetBackground(entry);
    });

    fragment.appendChild(card);
  }

  els.bgFeaturedGrid.appendChild(fragment);
}

function showBgConfirmUi(mediaType, previewUrl, displayName, defaultMuted = true) {
  els.bgPickerStep?.classList.add('is-hidden');
  els.bgConfirmStep?.classList.remove('is-hidden');

  if (mediaType === 'image') {
    if (els.bgModalSubtitle) {
      els.bgModalSubtitle.textContent = 'Review your image and click Confirm to apply it.';
    }
    if (els.bgPreviewImage) {
      els.bgPreviewImage.src = previewUrl;
      els.bgPreviewImage.classList.remove('is-hidden');
    }
    els.bgMuteRow?.classList.add('is-hidden');
    if (els.bgConfirmCaption) {
      els.bgConfirmCaption.textContent = `Confirm "${displayName}" as your background image?`;
    }
  } else {
    if (els.bgModalSubtitle) {
      els.bgModalSubtitle.textContent =
        'Review your animated video, choose your audio preference, and click Confirm.';
    }
    if (els.bgMuteCheckbox) {
      els.bgMuteCheckbox.checked = Boolean(defaultMuted);
    }
    els.bgMuteRow?.classList.remove('is-hidden');
    if (els.bgPreviewVideo) {
      els.bgPreviewVideo.src = previewUrl;
      els.bgPreviewVideo.muted = Boolean(defaultMuted);
      els.bgPreviewVideo.classList.remove('is-hidden');
      els.bgPreviewVideo.play().catch(() => {});
    }
    if (els.bgConfirmCaption) {
      els.bgConfirmCaption.textContent = `Confirm "${displayName}" as your animated background?`;
    }
  }
}

function showBgPickerStep() {
  clearPendingBgPreview();
  els.bgFormError?.classList.add('is-hidden');
  els.bgConfirmStep?.classList.add('is-hidden');
  els.bgPickerStep?.classList.remove('is-hidden');
  if (els.bgModalSubtitle) {
    els.bgModalSubtitle.textContent =
      'Pick a featured wallpaper from wallpapers.json or upload your own image or video.';
  }
  if (els.bgResetBtn) {
    els.bgResetBtn.classList.toggle('is-hidden', !state.customBgType);
  }
  renderFeaturedWallpapers();
}

function openBgModal() {
  if (!els.bgModal) {
    return;
  }
  showBgPickerStep();
  els.bgModal.classList.remove('is-hidden');
}

function closeBgModal() {
  pauseFeaturedGridVideos();
  clearPendingBgPreview();
  els.bgModal?.classList.add('is-hidden');
}

function stagePendingPresetBackground(entry) {
  const safeSrc = extractSafeMediaSrc(entry?.src);
  if (!safeSrc) {
    return;
  }
  const mediaType = entry.type === 'video' ? 'video' : 'image';
  const defaultMuted = entry.muted !== false;

  pauseFeaturedGridVideos();
  clearPendingBgPreview();
  els.bgFormError?.classList.add('is-hidden');

  state.pendingBg = {
    mode: 'preset',
    presetId: entry.id || `slot-${entry.slot}`,
    type: mediaType,
    src: safeSrc,
    name: entry.title || `Wallpaper ${entry.slot || ''}`.trim(),
    previewUrl: safeSrc,
    isObjectUrl: false,
  };

  showBgConfirmUi(mediaType, safeSrc, state.pendingBg.name, defaultMuted);
}

function stagePendingBackground(file, forcedType = null) {
  if (!file) {
    return;
  }
  const mime = (file.type || '').toLowerCase();
  const nameLower = (file.name || '').toLowerCase();

  let mediaType = forcedType;
  if (!mediaType) {
    if (mime.startsWith('image/') || /\.(png|jpe?g|gif|webp|avif|bmp|svg)$/.test(nameLower)) {
      mediaType = 'image';
    } else if (mime.startsWith('video/') || /\.(mp4|webm|mov|m4v|ogv|ogg|mkv)$/.test(nameLower)) {
      mediaType = 'video';
    }
  } else if (
    (mediaType === 'image' && mime && !mime.startsWith('image/')) ||
    (mediaType === 'video' && mime && !mime.startsWith('video/'))
  ) {
    if (els.bgFormError) {
      els.bgFormError.textContent =
        mediaType === 'image'
          ? 'Please select a valid image file.'
          : 'Please select a valid video file (MP4, WebM, MOV, OGG, etc.).';
      els.bgFormError.classList.remove('is-hidden');
    }
    return;
  }

  if (!mediaType) {
    if (els.bgFormError) {
      els.bgFormError.textContent = 'Unsupported file type. Please pick an image or video file.';
      els.bgFormError.classList.remove('is-hidden');
    }
    return;
  }

  pauseFeaturedGridVideos();
  clearPendingBgPreview();
  els.bgFormError?.classList.add('is-hidden');

  const previewUrl = URL.createObjectURL(file);
  state.pendingBg = {
    mode: 'upload',
    type: mediaType,
    file,
    name: file.name || (mediaType === 'image' ? 'Image' : 'Video'),
    previewUrl,
    isObjectUrl: true,
  };

  showBgConfirmUi(mediaType, previewUrl, state.pendingBg.name, true);
}

async function confirmPendingBackground() {
  if (!state.pendingBg) {
    return;
  }
  const pending = state.pendingBg;
  const muted = pending.type === 'video' ? Boolean(els.bgMuteCheckbox?.checked ?? true) : true;

  if (pending.mode === 'preset') {
    applyCustomBackgroundUrl(pending.type, pending.src, muted, {
      isObjectUrl: false,
      presetId: pending.presetId,
    });
    writeStorageJson(STORAGE_KEYS.bgPreset, {
      id: pending.presetId,
      type: pending.type,
      src: pending.src,
      name: pending.name,
      muted,
    });
    await clearBgRecord();
  } else {
    applyCustomBackground(pending.type, pending.file, muted);
    try {
      window.localStorage.removeItem(STORAGE_KEYS.bgPreset);
    } catch {
      // Ignore storage errors
    }
    await saveBgRecord({ type: pending.type, blob: pending.file, muted, name: pending.name });
  }
  closeBgModal();
}

async function resetCustomBackground() {
  clearCustomBackgroundMedia();
  try {
    window.localStorage.removeItem(STORAGE_KEYS.bgPreset);
  } catch {
    // Ignore storage errors
  }
  await clearBgRecord();
  closeBgModal();
}

async function hydrateCustomBackground() {
  const savedPreset = readStorageJson(STORAGE_KEYS.bgPreset, null);
  if (savedPreset && (savedPreset.type === 'image' || savedPreset.type === 'video')) {
    const safeSrc = extractSafeMediaSrc(savedPreset.src);
    if (safeSrc) {
      applyCustomBackgroundUrl(savedPreset.type, safeSrc, savedPreset.muted !== false, {
        isObjectUrl: false,
        presetId: savedPreset.id || null,
      });
      return;
    }
  }
  const saved = await loadBgRecord();
  if (saved && saved.blob && (saved.type === 'image' || saved.type === 'video')) {
    applyCustomBackground(saved.type, saved.blob, saved.muted !== false);
  }
}

async function loadWallpapersCatalog() {
  try {
    const response = await fetch('./wallpapers.json');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error('Invalid wallpapers.json array');
    }
    state.featuredWallpapers = data.map((entry, idx) => ({
      slot: typeof entry?.slot === 'number' ? entry.slot : idx + 1,
      id: typeof entry?.id === 'string' && entry.id.trim() ? entry.id.trim() : `slot-${idx + 1}`,
      title: typeof entry?.title === 'string' ? entry.title.trim() : `Wallpaper Slot ${idx + 1}`,
      type: entry?.type === 'video' ? 'video' : 'image',
      src: typeof entry?.src === 'string' ? entry.src.trim() : '',
      description: typeof entry?.description === 'string' ? entry.description.trim() : '',
      muted: entry?.muted !== false,
      enabled: entry?.enabled !== false,
      tags: normalizeWallpaperTags(entry),
    }));
    state.wallpapersLoading = false;
    state.wallpapersError = '';
  } catch {
    state.wallpapersLoading = false;
    state.wallpapersError = 'Could not load wallpapers.json. Verify the JSON file is valid and reachable.';
  }
  renderFeaturedWallpapers();
}

function readStorageJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorageJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function hydrateLocalState() {
  const favs = readStorageJson(STORAGE_KEYS.favorites, []);
  state.favorites = new Set(Array.isArray(favs) ? favs : []);

  const recent = readStorageJson(STORAGE_KEYS.recent, []);
  state.recentIds = Array.isArray(recent) ? recent : [];

  const plays = readStorageJson(STORAGE_KEYS.plays, {});
  state.playCounts = plays && typeof plays === 'object' ? plays : {};

  const custom = readStorageJson(STORAGE_KEYS.customGames, []);
  state.customGames = Array.isArray(custom)
    ? custom.filter((item) => item && item.sourceType !== 'webport' && Boolean(extractSafeIframeSrc(item.iframe)))
    : [];

  const overrides = readStorageJson(STORAGE_KEYS.iframeOverrides, {});
  state.iframeOverrides = overrides && typeof overrides === 'object' ? overrides : {};
}

function getAllGames() {
  const mergedBase = state.baseGames.map((game) => {
    const override = state.iframeOverrides[game.id];
    return override ? { ...game, ...override } : game;
  });
  return [...mergedBase, ...state.customGames];
}

function getGameById(id) {
  return getAllGames().find((game) => game.id === id) || null;
}

/**
 * Parses an HTML <iframe> string from games.json or a direct URL into a safe src string.
 * Allows relative paths starting with "./" or "/" (not "//"), or http/https URLs.
 */
function extractSafeIframeSrc(iframeOrUrl) {
  const trimmed = String(iframeOrUrl || '').trim();
  if (!trimmed) {
    return null;
  }

  let rawSrc = '';
  if (trimmed.toLowerCase().includes('<iframe')) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(trimmed, 'text/html');
    const iframeEl = doc.querySelector('iframe');
    if (!iframeEl) {
      return null;
    }
    rawSrc = iframeEl.getAttribute('src') || '';
  } else {
    rawSrc = trimmed;
  }

  const candidate = rawSrc.trim();
  if (!candidate) {
    return null;
  }

  if (candidate.startsWith('./') || (candidate.startsWith('/') && !candidate.startsWith('//'))) {
    return candidate;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return null;
  }

  return null;
}

function getExternalGameUrl(game) {
  if (!game || game.openInNewTab !== true) {
    return null;
  }
  const candidate = game.url || extractSafeIframeSrc(game.iframe);
  return extractSafeIframeSrc(candidate);
}

function recordGamePlay(gameId) {
  state.recentIds = [gameId, ...state.recentIds.filter((id) => id !== gameId)].slice(0, 12);
  writeStorageJson(STORAGE_KEYS.recent, state.recentIds);

  state.playCounts[gameId] = (state.playCounts[gameId] || 0) + 1;
  writeStorageJson(STORAGE_KEYS.plays, state.playCounts);
}

function createIframeElement(game) {
  const safeSrc = extractSafeIframeSrc(game.iframe);
  if (!safeSrc) {
    return null;
  }

  const defaultPermissions = [
    'fullscreen',
    'autoplay',
    'gamepad',
    'clipboard-read',
    'clipboard-write',
    'cross-origin-isolated',
  ];

  // Preserve any extra allow permissions specified on the game's iframe markup
  const mergedPermissions = new Set(defaultPermissions);
  const rawIframe = String(game.iframe || '');
  if (rawIframe.toLowerCase().includes('<iframe')) {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(rawIframe, 'text/html');
      const rawAllow = doc.querySelector('iframe')?.getAttribute('allow') || '';
      for (const token of rawAllow.split(';')) {
        const cleaned = token.trim();
        if (cleaned) {
          mergedPermissions.add(cleaned);
        }
      }
    } catch {
      // Fall back to defaultPermissions
    }
  }

  const iframe = document.createElement('iframe');
  iframe.src = safeSrc;
  iframe.title = game.title;
  iframe.allowFullscreen = true;
  iframe.setAttribute('loading', 'eager');
  iframe.setAttribute('allow', Array.from(mergedPermissions).join('; '));

  // Allow cross-origin embeds (e.g. Google Forms) to load when parent page is crossOriginIsolated
  try {
    const resolved = new URL(safeSrc, window.location.href);
    if (window.crossOriginIsolated && resolved.origin !== window.location.origin) {
      iframe.setAttribute('credentialless', '');
    }
  } catch {
    // Ignore URL parsing errors
  }

  return iframe;
}

function createCustomSvgThumbnail(game) {
  const wrapper = document.createElement('div');
  wrapper.className = 'card-fallback';

  if (game.id === 'court-pong') {
    wrapper.innerHTML = `
      <svg viewBox="0 0 240 160" width="100%" height="100%" aria-hidden="true">
        <rect x="8" y="8" width="224" height="144" rx="8" fill="#0b1120" stroke="#334155" stroke-width="2" />
        <line x1="120" y1="16" x2="120" y2="144" stroke="#334155" stroke-width="2" stroke-dasharray="6 6" />
        <rect x="26" y="42" width="10" height="44" rx="4" fill="#10b981" />
        <rect x="204" y="74" width="10" height="44" rx="4" fill="#e2e8f0" />
        <circle cx="136" cy="64" r="7" fill="#f8fafc" />
      </svg>
    `;
    return wrapper;
  }

  if (game.id === 'signal-match') {
    wrapper.innerHTML = `
      <svg viewBox="0 0 240 160" width="100%" height="100%" aria-hidden="true">
        <rect x="36" y="22" width="48" height="52" rx="6" fill="#1b2742" stroke="#10b981" stroke-width="2" />
        <circle cx="60" cy="48" r="10" fill="none" stroke="#10b981" stroke-width="2.5" />
        <rect x="96" y="22" width="48" height="52" rx="6" fill="#131c31" stroke="#334155" stroke-width="1.5" />
        <rect x="156" y="22" width="48" height="52" rx="6" fill="#1b2742" stroke="#10b981" stroke-width="2" />
        <circle cx="180" cy="48" r="10" fill="none" stroke="#10b981" stroke-width="2.5" />
        <rect x="36" y="86" width="48" height="52" rx="6" fill="#131c31" stroke="#334155" stroke-width="1.5" />
        <rect x="96" y="86" width="48" height="52" rx="6" fill="#1b2742" stroke="#38bdf8" stroke-width="2" />
        <polygon points="120,101 131,121 109,121" fill="none" stroke="#38bdf8" stroke-width="2.5" />
        <rect x="156" y="86" width="48" height="52" rx="6" fill="#131c31" stroke="#334155" stroke-width="1.5" />
      </svg>
    `;
    return wrapper;
  }

  if (game.category === 'Arcade') {
    wrapper.innerHTML = `
      <svg viewBox="0 0 240 160" width="100%" height="100%" aria-hidden="true">
        <rect x="24" y="24" width="192" height="112" rx="10" fill="#0b1120" stroke="#334155" stroke-width="2" />
        <polygon points="88,48 156,80 88,112" fill="#10b981" fill-opacity="0.22" stroke="#10b981" stroke-width="2" stroke-linejoin="round" />
        <circle cx="176" cy="52" r="6" fill="#34d399" fill-opacity="0.5" />
      </svg>
    `;
    return wrapper;
  }

  if (game.category === 'Puzzle') {
    wrapper.innerHTML = `
      <svg viewBox="0 0 240 160" width="100%" height="100%" aria-hidden="true">
        <rect x="24" y="24" width="192" height="112" rx="10" fill="#0b1120" stroke="#334155" stroke-width="2" />
        <rect x="74" y="42" width="40" height="34" rx="5" fill="#38bdf8" fill-opacity="0.22" stroke="#38bdf8" stroke-width="1.8" />
        <rect x="126" y="42" width="40" height="34" rx="5" fill="#1b2742" stroke="#475569" stroke-width="1.8" />
        <rect x="74" y="84" width="40" height="34" rx="5" fill="#1b2742" stroke="#475569" stroke-width="1.8" />
        <rect x="126" y="84" width="40" height="34" rx="5" fill="#10b981" fill-opacity="0.25" stroke="#10b981" stroke-width="1.8" />
      </svg>
    `;
    return wrapper;
  }

  if (game.category === 'Action') {
    wrapper.innerHTML = `
      <svg viewBox="0 0 240 160" width="100%" height="100%" aria-hidden="true">
        <rect x="24" y="24" width="192" height="112" rx="10" fill="#0b1120" stroke="#334155" stroke-width="2" />
        <polygon points="120,40 154,108 120,92 86,108" fill="#f59e0b" fill-opacity="0.22" stroke="#f59e0b" stroke-width="2" stroke-linejoin="round" />
        <circle cx="120" cy="76" r="28" fill="none" stroke="#334155" stroke-width="1.5" stroke-dasharray="4 4" />
      </svg>
    `;
    return wrapper;
  }

  wrapper.innerHTML = `
    <svg viewBox="0 0 240 160" width="100%" height="100%" aria-hidden="true">
      <rect x="24" y="24" width="192" height="112" rx="10" fill="#0b1120" stroke="#334155" stroke-width="2" />
      <rect x="52" y="44" width="56" height="72" rx="6" fill="#1b2742" stroke="#64748b" stroke-width="1.8" />
      <rect x="132" y="44" width="56" height="72" rx="6" fill="#10b981" fill-opacity="0.2" stroke="#10b981" stroke-width="1.8" />
      <circle cx="160" cy="80" r="10" fill="none" stroke="#10b981" stroke-width="2" />
    </svg>
  `;
  return wrapper;
}

function updateMetrics() {
  const allGames = getAllGames();
  if (els.metricTotalGames) {
    els.metricTotalGames.textContent = `${allGames.length} ${allGames.length === 1 ? 'Game' : 'Games'}`;
  }
  if (els.metricFavorites) {
    const count = allGames.filter((g) => state.favorites.has(g.id)).length;
    els.metricFavorites.textContent = `${count} Saved`;
  }
}

function getFeaturedGame() {
  const allGames = getAllGames();
  return allGames.find((g) => g.featured === true) || allGames[0] || null;
}

function updateSpotlight() {
  const featured = getFeaturedGame();
  if (!featured) {
    return;
  }
  if (els.spotlightTitle) {
    els.spotlightTitle.textContent = featured.title;
  }
  if (els.spotlightMeta) {
    els.spotlightMeta.textContent = `Featured · ${featured.category} · ${featured.controls}`;
  }
  if (els.playFeaturedBtn) {
    els.playFeaturedBtn.textContent = `Play ${featured.title}`;
  }
  if (els.spotlightImg && featured.thumbnail) {
    els.spotlightImg.src = featured.thumbnail;
    els.spotlightImg.alt = `${featured.title} game cover`;
  }
}

function getFilteredGames() {
  const allGames = getAllGames();
  const query = state.searchQuery.trim().toLowerCase();

  let list = allGames.filter((game) => {
    if (state.activeNav === 'recent') {
      if (!state.recentIds.includes(game.id)) {
        return false;
      }
    }

    if (state.activeCategory === 'Favorites') {
      if (!state.favorites.has(game.id)) {
        return false;
      }
    } else if (state.activeCategory !== 'All') {
      if (game.category !== state.activeCategory) {
        return false;
      }
    }

    if (query) {
      const haystack = `${game.title} ${game.category} ${game.controls} ${game.description}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });

  if (state.activeNav === 'recent') {
    list.sort((a, b) => state.recentIds.indexOf(a.id) - state.recentIds.indexOf(b.id));
  } else if (state.sortBy === 'alpha') {
    list.sort((a, b) => a.title.localeCompare(b.title));
  } else if (state.sortBy === 'played') {
    list.sort((a, b) => (state.playCounts[b.id] || 0) - (state.playCounts[a.id] || 0));
  } else if (state.sortBy === 'featured') {
    list.sort((a, b) => Number(b.featured === true) - Number(a.featured === true));
  }

  return list;
}

function renderCatalog() {
  if (!els.gamesGrid || !els.catalogStatus || !els.catalogCount) {
    return;
  }

  updateMetrics();

  if (state.isLoading) {
    els.catalogStatus.textContent = 'Loading games from games.json...';
    els.catalogStatus.classList.remove('is-hidden');
    els.catalogMore?.classList.add('is-hidden');
    els.gamesGrid.innerHTML = '';
    return;
  }

  if (state.loadError) {
    els.catalogStatus.textContent = state.loadError;
    els.catalogStatus.classList.remove('is-hidden');
    els.catalogMore?.classList.add('is-hidden');
    els.gamesGrid.innerHTML = '';
    return;
  }

  const games = getFilteredGames();
  if (els.catalogHeading) {
    if (state.activeNav === 'recent') {
      els.catalogHeading.textContent = 'Recently Played';
    } else if (state.activeCategory === 'Favorites') {
      els.catalogHeading.textContent = 'Saved Favorites';
    } else if (state.activeCategory !== 'All') {
      els.catalogHeading.textContent = `${state.activeCategory} Games`;
    } else {
      els.catalogHeading.textContent = 'Game Library';
    }
  }

  els.catalogCount.textContent = `Showing ${games.length} ${games.length === 1 ? 'game' : 'games'}`;

  if (games.length === 0) {
    els.catalogStatus.textContent =
      state.activeNav === 'recent'
        ? 'No games played yet. Launch any game to build your recent list.'
        : state.activeCategory === 'Favorites'
          ? 'No favorite games saved yet. Click Save on any game card.'
          : 'No games match your current search or filter.';
    els.catalogStatus.classList.remove('is-hidden');
    els.catalogMore?.classList.add('is-hidden');
    els.gamesGrid.innerHTML = '';
    return;
  }

  els.catalogStatus.classList.add('is-hidden');
  els.gamesGrid.innerHTML = '';

  const visibleGames = state.isLowSpec ? games.slice(0, state.lowSpecLimit) : games;
  const remaining = games.length - visibleGames.length;
  if (els.catalogMore && els.loadMoreBtn) {
    if (state.isLowSpec && remaining > 0) {
      els.loadMoreBtn.textContent = `Show More Games (${remaining} remaining)`;
      els.catalogMore.classList.remove('is-hidden');
    } else {
      els.catalogMore.classList.add('is-hidden');
    }
  }

  const fragment = document.createDocumentFragment();
  for (const game of visibleGames) {
    const card = document.createElement('article');
    card.className = 'game-card';

    const media = document.createElement('div');
    media.className = 'card-media';
    if (game.thumbnail) {
      const img = document.createElement('img');
      img.src = game.thumbnail;
      img.alt = `${game.title} cover`;
      img.loading = 'lazy';
      img.decoding = 'async';
      if (state.isLowSpec) {
        img.fetchPriority = 'low';
      }
      img.setAttribute('referrerPolicy', 'no-referrer');
      img.addEventListener('error', () => {
        media.innerHTML = '';
        media.appendChild(createCustomSvgThumbnail(game));
      });
      media.appendChild(img);
    } else {
      media.appendChild(createCustomSvgThumbnail(game));
    }

    const body = document.createElement('div');
    body.className = 'card-body';

    const title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = game.title;

    const meta = document.createElement('p');
    meta.className = 'card-meta';
    const externalUrl = getExternalGameUrl(game);
    const plays = state.playCounts[game.id] || 0;
    const metaParts = [];
    if (game.featured === true) {
      metaParts.push('Featured');
    }
    metaParts.push(game.category, game.controls);
    if (externalUrl) {
      metaParts.push('New Tab');
    }
    if (plays > 0) {
      metaParts.push(`${plays} ${plays === 1 ? 'play' : 'plays'}`);
    }
    meta.textContent = metaParts.join(' · ');

    const desc = document.createElement('p');
    desc.className = 'card-description';
    desc.textContent = game.description;

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    let playBtn;
    if (externalUrl) {
      playBtn = document.createElement('a');
      playBtn.href = externalUrl;
      playBtn.target = '_blank';
      playBtn.rel = 'noopener noreferrer';
      playBtn.className = 'btn-primary card-play-btn';
      playBtn.textContent = 'Play';
      playBtn.addEventListener('click', () => {
        recordGamePlay(game.id);
        setTimeout(() => renderCatalog(), 0);
      });
    } else {
      playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'btn-primary card-play-btn';
      playBtn.textContent = state.activeGameId === game.id ? 'Playing' : 'Play';
      playBtn.addEventListener('click', () => launchGame(game.id));
    }

    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = 'card-icon-btn';
    const isFav = state.favorites.has(game.id);
    favBtn.setAttribute('aria-pressed', String(isFav));
    favBtn.setAttribute('aria-label', isFav ? `Remove ${game.title} from favorites` : `Save ${game.title} to favorites`);
    favBtn.title = isFav ? 'Remove favorite' : 'Save favorite';
    favBtn.innerHTML = isFav
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
    favBtn.addEventListener('click', () => toggleFavorite(game.id));

    actions.appendChild(playBtn);
    actions.appendChild(favBtn);

    if (game.isCustom) {
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'card-icon-btn card-remove-btn';
      removeBtn.setAttribute('aria-label', `Remove custom game ${game.title}`);
      removeBtn.title = 'Remove custom game';
      removeBtn.innerHTML =
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>';
      removeBtn.addEventListener('click', () => removeCustomGame(game.id));
      actions.appendChild(removeBtn);
    }

    body.appendChild(title);
    body.appendChild(meta);
    body.appendChild(desc);
    body.appendChild(actions);

    card.appendChild(media);
    card.appendChild(body);
    fragment.appendChild(card);
  }

  els.gamesGrid.appendChild(fragment);
}

function updatePlayerFavoriteButton() {
  if (!els.playerFavBtn || !state.activeGameId) {
    return;
  }
  const isFav = state.favorites.has(state.activeGameId);
  els.playerFavBtn.setAttribute('aria-pressed', String(isFav));
  els.playerFavBtn.textContent = isFav ? 'Saved' : 'Save Favorite';
}

function clearPlayerStage() {
  if (!els.playerStage) {
    return;
  }
  if (state.isLowSpec) {
    const activeFrames = els.playerStage.querySelectorAll('iframe');
    for (const frame of activeFrames) {
      try {
        frame.src = 'about:blank';
      } catch {
        // Ignore cross-origin restrictions
      }
    }
  }
  els.playerStage.innerHTML = '';
}

function mountGameIntoStage(game) {
  if (!els.playerStage) {
    return;
  }

  clearPlayerStage();

  const iframe = createIframeElement(game);
  if (!iframe) {
    return;
  }

  els.playerStage.appendChild(iframe);
  iframe.addEventListener('load', () => {
    try {
      iframe.focus();
    } catch {
      // Ignore cross-origin focus restrictions
    }
  });
}

function launchGame(gameId) {
  const game = getGameById(gameId);
  if (!game) {
    return;
  }

  const externalUrl = getExternalGameUrl(game);
  if (externalUrl) {
    recordGamePlay(game.id);
    const link = document.createElement('a');
    link.href = externalUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    renderCatalog();
    return;
  }

  if (!els.playerSection || !els.playerStage) {
    return;
  }

  const hasIframe = Boolean(extractSafeIframeSrc(game.iframe));
  state.activeGameId = game.id;

  if (hasIframe) {
    recordGamePlay(game.id);
  }

  if (els.playerTitle) {
    els.playerTitle.textContent = game.title;
  }
  if (els.playerMeta) {
    els.playerMeta.textContent = `${game.category} · ${game.controls}`;
  }
  if (els.playerDescription) {
    els.playerDescription.textContent = game.description;
  }

  mountGameIntoStage(game);
  els.playerSection.classList.remove('is-hidden');
  syncCustomBackgroundAudio();
  updatePlayerFavoriteButton();
  renderCatalog();

  els.playerSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function closePlayer() {
  if (!els.playerSection || !els.playerStage) {
    return;
  }
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
  state.activeGameId = null;
  clearPlayerStage();
  els.playerSection.classList.add('is-hidden');
  syncCustomBackgroundAudio();
  renderCatalog();
}

function restartActiveGame() {
  if (!state.activeGameId) {
    return;
  }
  const game = getGameById(state.activeGameId);
  if (!game) {
    return;
  }
  mountGameIntoStage(game);
}

function toggleFullscreen() {
  if (!els.playerStage) {
    return;
  }
  if (!document.fullscreenElement) {
    els.playerStage.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
}

function toggleFavorite(gameId) {
  if (state.favorites.has(gameId)) {
    state.favorites.delete(gameId);
  } else {
    state.favorites.add(gameId);
  }
  writeStorageJson(STORAGE_KEYS.favorites, Array.from(state.favorites));
  updatePlayerFavoriteButton();
  renderCatalog();
}

function removeCustomGame(gameId) {
  state.customGames = state.customGames.filter((g) => g.id !== gameId);
  writeStorageJson(STORAGE_KEYS.customGames, state.customGames);
  if (state.activeGameId === gameId) {
    closePlayer();
  } else {
    renderCatalog();
  }
}

function setActiveNav(navKey) {
  state.activeNav = navKey;
  state.lowSpecLimit = LOW_SPEC_BATCH_SIZE;
  for (const link of els.navLinks) {
    link.classList.toggle('is-active', link.getAttribute('data-nav') === navKey);
  }
}

function setActiveCategory(category) {
  state.activeCategory = category;
  state.lowSpecLimit = LOW_SPEC_BATCH_SIZE;
  for (const tab of els.categoryTabs) {
    const isSelected = tab.getAttribute('data-category') === category;
    tab.classList.toggle('is-active', isSelected);
    tab.setAttribute('aria-selected', String(isSelected));
  }
}

function buildExportableJson() {
  const cleanGames = getAllGames().map(
    ({ id, title, category, controls, description, thumbnail, iframe, featured, url, openInNewTab }) => {
      const entry = {
        id,
        title,
        category,
        controls,
        description,
        thumbnail: thumbnail || '',
        iframe: iframe || '',
      };
      if (featured === true) {
        entry.featured = true;
      }
      if (openInNewTab === true) {
        entry.openInNewTab = true;
      }
      if (typeof url === 'string' && url.trim()) {
        entry.url = url.trim();
      }
      return entry;
    }
  );
  return JSON.stringify(cleanGames, null, 2);
}

function openJsonModal() {
  if (!els.jsonModal || !els.jsonPreviewCode) {
    return;
  }
  els.jsonPreviewCode.textContent = buildExportableJson();
  els.jsonModal.classList.remove('is-hidden');
}

function closeJsonModal() {
  els.jsonModal?.classList.add('is-hidden');
}

function wireEvents() {
  for (const link of els.navLinks) {
    link.addEventListener('click', () => {
      const target = link.getAttribute('data-nav');

      setActiveNav(target || 'all');
      if (target === 'favorites') {
        setActiveCategory('Favorites');
      } else if (target === 'all') {
        setActiveCategory('All');
      } else if (target === 'recent') {
        setActiveCategory('All');
      }

      renderCatalog();
      document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  for (const tab of els.categoryTabs) {
    tab.addEventListener('click', () => {
      const cat = tab.getAttribute('data-category') || 'All';
      setActiveNav(cat === 'Favorites' ? 'favorites' : 'all');
      setActiveCategory(cat);
      renderCatalog();
    });
  }

  els.searchInput?.addEventListener('input', (event) => {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      state.searchQuery = target.value;
      state.lowSpecLimit = LOW_SPEC_BATCH_SIZE;
      renderCatalog();
    }
  });

  els.sortSelect?.addEventListener('change', (event) => {
    const target = event.target;
    if (target instanceof HTMLSelectElement) {
      state.sortBy = target.value;
      state.lowSpecLimit = LOW_SPEC_BATCH_SIZE;
      renderCatalog();
    }
  });

  els.loadMoreBtn?.addEventListener('click', () => {
    state.lowSpecLimit += LOW_SPEC_BATCH_SIZE;
    renderCatalog();
  });

  els.randomBtn?.addEventListener('click', () => {
    const all = getAllGames();
    if (all.length === 0) {
      return;
    }
    const playable = all.filter((g) => Boolean(extractSafeIframeSrc(g.iframe) || getExternalGameUrl(g)));
    const source = playable.length > 0 ? playable : all;
    const pool = source.length > 1 ? source.filter((g) => g.id !== state.activeGameId) : source;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) {
      launchGame(pick.id);
    }
  });

  els.playFeaturedBtn?.addEventListener('click', () => {
    const featured = getFeaturedGame();
    if (featured) {
      launchGame(featured.id);
    }
  });

  els.heroSpotlight?.addEventListener('click', () => {
    const featured = getFeaturedGame();
    if (featured) {
      launchGame(featured.id);
    }
  });

  els.playerFavBtn?.addEventListener('click', () => {
    if (state.activeGameId) {
      toggleFavorite(state.activeGameId);
    }
  });

  els.playerReloadBtn?.addEventListener('click', restartActiveGame);
  els.playerFullscreenBtn?.addEventListener('click', toggleFullscreen);
  els.playerCloseBtn?.addEventListener('click', closePlayer);

  els.inspectJsonBtn?.addEventListener('click', openJsonModal);
  els.footerJsonBtn?.addEventListener('click', openJsonModal);
  els.jsonModalClose?.addEventListener('click', closeJsonModal);

  els.copyJsonBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(buildExportableJson());
      if (els.copyJsonBtn) {
        els.copyJsonBtn.textContent = 'Copied';
        setTimeout(() => {
          if (els.copyJsonBtn) {
            els.copyJsonBtn.textContent = 'Copy JSON';
          }
        }, 1400);
      }
    } catch {
      // Clipboard fallback ignored
    }
  });

  els.downloadJsonBtn?.addEventListener('click', () => {
    const blob = new Blob([buildExportableJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'games.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });

  els.jsonModal?.addEventListener('click', (event) => {
    if (event.target === els.jsonModal) {
      closeJsonModal();
    }
  });

  els.noticeContinueBtn?.addEventListener('click', () => {
    writeStorageJson(STORAGE_KEYS.noticeDismissed, true);
    els.noticeModal?.classList.add('is-hidden');
  });

  els.settingsBtn?.addEventListener('click', openBgModal);
  els.bgModalClose?.addEventListener('click', closeBgModal);
  els.bgCancelBtn?.addEventListener('click', closeBgModal);
  els.bgConfirmCancelBtn?.addEventListener('click', closeBgModal);
  els.bgBackBtn?.addEventListener('click', showBgPickerStep);
  els.bgConfirmBtn?.addEventListener('click', () => {
    confirmPendingBackground();
  });
  els.bgResetBtn?.addEventListener('click', () => {
    resetCustomBackground();
  });

  for (const tab of els.bgFilterTabs) {
    tab.addEventListener('click', () => {
      const filterKey = tab.getAttribute('data-bg-filter') || 'featured';
      setBgFilter(filterKey);
    });
  }

  els.bgPickImageBtn?.addEventListener('click', () => {
    els.bgImageInput?.click();
  });

  els.bgPickVideoBtn?.addEventListener('click', () => {
    els.bgVideoInput?.click();
  });

  els.bgImageInput?.addEventListener('change', () => {
    const file = els.bgImageInput?.files?.[0];
    if (file) {
      stagePendingBackground(file, 'image');
    }
    if (els.bgImageInput) {
      els.bgImageInput.value = '';
    }
  });

  els.bgVideoInput?.addEventListener('change', () => {
    const file = els.bgVideoInput?.files?.[0];
    if (file) {
      stagePendingBackground(file, 'video');
    }
    if (els.bgVideoInput) {
      els.bgVideoInput.value = '';
    }
  });

  els.bgMuteCheckbox?.addEventListener('change', () => {
    if (els.bgPreviewVideo && state.pendingBg?.type === 'video') {
      els.bgPreviewVideo.muted = Boolean(els.bgMuteCheckbox.checked);
      els.bgPreviewVideo.play().catch(() => {});
    }
  });

  els.bgModal?.addEventListener('click', (event) => {
    if (event.target === els.bgModal) {
      closeBgModal();
    }
  });

  els.bgModal?.addEventListener('dragover', (event) => {
    event.preventDefault();
  });

  els.bgModal?.addEventListener('drop', (event) => {
    event.preventDefault();
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      stagePendingBackground(file);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
      event.preventDefault();
      els.searchInput?.focus();
    } else if (event.key === 'Escape') {
      if (!els.bgModal?.classList.contains('is-hidden')) {
        closeBgModal();
      } else if (!els.jsonModal?.classList.contains('is-hidden')) {
        closeJsonModal();
      } else if (state.activeGameId && !document.fullscreenElement) {
        closePlayer();
      }
    }
  });
}

function showFirstVisitNoticeIfNeeded() {
  if (!els.noticeModal) {
    return;
  }
  const dismissed = readStorageJson(STORAGE_KEYS.noticeDismissed, false);
  if (dismissed !== true) {
    els.noticeModal.classList.remove('is-hidden');
    els.noticeContinueBtn?.focus();
  }
}

function cleanupLegacyWebPortWorker() {
  if (!('serviceWorker' in navigator) || typeof navigator.serviceWorker.getRegistrations !== 'function') {
    return;
  }
  navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => {
      for (const reg of registrations) {
        const scriptUrl = reg.active?.scriptURL || reg.waiting?.scriptURL || reg.installing?.scriptURL || '';
        if (scriptUrl.includes('webport-sw.js') || (reg.scope && reg.scope.includes('/__custom-webports__/'))) {
          reg.unregister().catch(() => {});
        }
      }
    })
    .catch(() => {});
}

async function init() {
  cleanupLegacyWebPortWorker();
  if (state.isLowSpec) {
    document.documentElement.classList.add('low-spec');
    if (els.spotlightImg) {
      els.spotlightImg.decoding = 'async';
    }
  }
  hydrateLocalState();
  wireEvents();
  hydrateCustomBackground();
  loadWallpapersCatalog();
  showFirstVisitNoticeIfNeeded();
  renderCatalog();

  try {
    const response = await fetch('./games.json');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error('Invalid games.json array');
    }
    state.baseGames = data.filter((item) => item && item.id && item.title);
    state.isLoading = false;
    state.loadError = '';
  } catch {
    state.isLoading = false;
    state.loadError = 'Could not load games.json. Verify the JSON file is valid and reachable.';
  }

  updateSpotlight();
  renderCatalog();
}

init();
