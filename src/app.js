const STORAGE_KEYS = {
  favorites: 'pocketarcade_favorites_v1',
  recent: 'pocketarcade_recent_v1',
  plays: 'pocketarcade_plays_v1',
  customGames: 'pocketarcade_custom_games_v1',
  iframeOverrides: 'pocketarcade_iframe_overrides_v1',
  noticeDismissed: 'pocketarcade_notice_dismissed_v1',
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
  customBgMuted: true,
  pendingBg: null,
  addModalMode: 'link',
  titleManuallyEdited: false,
  pendingWebPort: null,
  activeWebPortBlobUrls: [],
  webPortSwStatus: 'unknown',
  mountNonce: 0,
};

const els = {
  navLinks: Array.from(document.querySelectorAll('[data-nav]')),
  randomBtn: document.getElementById('random-game-btn'),
  playFeaturedBtn: document.getElementById('play-featured-btn'),
  heroAddBtn: document.getElementById('hero-add-btn'),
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
  playerCoiNotice: document.getElementById('player-coi-notice'),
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
  footerAddBtn: document.getElementById('footer-add-btn'),
  footerJsonBtn: document.getElementById('footer-json-btn'),
  addModal: document.getElementById('add-modal'),
  addModalTitle: document.getElementById('add-modal-title'),
  addModalSubtitle: document.getElementById('add-modal-subtitle'),
  addModalClose: document.getElementById('add-modal-close'),
  addCancelBtn: document.getElementById('add-cancel-btn'),
  addSubmitBtn: document.getElementById('add-submit-btn'),
  addGameForm: document.getElementById('add-game-form'),
  addModeTabs: Array.from(document.querySelectorAll('[data-add-mode]')),
  addLinkPane: document.getElementById('add-link-pane'),
  addWebportPane: document.getElementById('add-webport-pane'),
  pasteLinkBtn: document.getElementById('paste-link-btn'),
  linkPreviewStatus: document.getElementById('link-preview-status'),
  webportDropzone: document.getElementById('webport-dropzone'),
  webportEmptyState: document.getElementById('webport-empty-state'),
  webportSummaryState: document.getElementById('webport-summary-state'),
  webportFolderName: document.getElementById('webport-folder-name'),
  webportFolderStats: document.getElementById('webport-folder-stats'),
  webportChangeBtn: document.getElementById('webport-change-btn'),
  webportEntryRow: document.getElementById('webport-entry-row'),
  webportEntrySelect: document.getElementById('webport-entry-select'),
  pickWebportFolderBtn: document.getElementById('pick-webport-folder-btn'),
  pickWebportFileBtn: document.getElementById('pick-webport-file-btn'),
  webportFolderInput: document.getElementById('webport-folder-input'),
  webportFileInput: document.getElementById('webport-file-input'),
  addExtraDetails: document.getElementById('add-extra-details'),
  gameTitleInput: document.getElementById('game-title-input'),
  gameCategoryInput: document.getElementById('game-category-input'),
  gameControlsInput: document.getElementById('game-controls-input'),
  gameIframeInput: document.getElementById('game-iframe-input'),
  gameDescInput: document.getElementById('game-desc-input'),
  addFormError: document.getElementById('add-form-error'),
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
  footerBgBtn: document.getElementById('footer-bg-btn'),
  bgModal: document.getElementById('bg-modal'),
  bgModalClose: document.getElementById('bg-modal-close'),
  bgModalSubtitle: document.getElementById('bg-modal-subtitle'),
  bgPickerStep: document.getElementById('bg-picker-step'),
  bgConfirmStep: document.getElementById('bg-confirm-step'),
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

function clearCustomBackgroundMedia() {
  detachAudioUnlock();
  if (state.customBgUrl) {
    URL.revokeObjectURL(state.customBgUrl);
    state.customBgUrl = null;
  }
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

function applyCustomBackground(type, blob, muted = true) {
  if (!els.customBgLayer || !blob) {
    return;
  }
  clearCustomBackgroundMedia();

  const url = URL.createObjectURL(blob);
  state.customBgUrl = url;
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

function clearPendingBgPreview() {
  if (state.pendingBg?.previewUrl) {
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

function showBgPickerStep() {
  clearPendingBgPreview();
  els.bgFormError?.classList.add('is-hidden');
  els.bgConfirmStep?.classList.add('is-hidden');
  els.bgPickerStep?.classList.remove('is-hidden');
  if (els.bgModalSubtitle) {
    els.bgModalSubtitle.textContent = 'Choose an image or animated video for the site background.';
  }
  if (els.bgResetBtn) {
    els.bgResetBtn.classList.toggle('is-hidden', !state.customBgType);
  }
}

function openBgModal() {
  if (!els.bgModal) {
    return;
  }
  showBgPickerStep();
  els.bgModal.classList.remove('is-hidden');
}

function closeBgModal() {
  clearPendingBgPreview();
  els.bgModal?.classList.add('is-hidden');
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

  clearPendingBgPreview();
  els.bgFormError?.classList.add('is-hidden');

  const previewUrl = URL.createObjectURL(file);
  state.pendingBg = {
    type: mediaType,
    file,
    name: file.name || (mediaType === 'image' ? 'Image' : 'Video'),
    previewUrl,
  };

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
      els.bgConfirmCaption.textContent = `Confirm "${state.pendingBg.name}" as your background image?`;
    }
  } else {
    if (els.bgModalSubtitle) {
      els.bgModalSubtitle.textContent =
        'Review your animated video, choose your audio preference, and click Confirm.';
    }
    if (els.bgMuteCheckbox) {
      els.bgMuteCheckbox.checked = true;
    }
    els.bgMuteRow?.classList.remove('is-hidden');
    if (els.bgPreviewVideo) {
      els.bgPreviewVideo.src = previewUrl;
      els.bgPreviewVideo.muted = true;
      els.bgPreviewVideo.classList.remove('is-hidden');
      els.bgPreviewVideo.play().catch(() => {});
    }
    if (els.bgConfirmCaption) {
      els.bgConfirmCaption.textContent = `Confirm "${state.pendingBg.name}" as your animated background?`;
    }
  }
}

async function confirmPendingBackground() {
  if (!state.pendingBg) {
    return;
  }
  const { type, file, name } = state.pendingBg;
  const muted = type === 'video' ? Boolean(els.bgMuteCheckbox?.checked ?? true) : true;

  applyCustomBackground(type, file, muted);
  await saveBgRecord({ type, blob: file, muted, name });
  closeBgModal();
}

async function resetCustomBackground() {
  clearCustomBackgroundMedia();
  await clearBgRecord();
  closeBgModal();
}

async function hydrateCustomBackground() {
  const saved = await loadBgRecord();
  if (saved && saved.blob && (saved.type === 'image' || saved.type === 'video')) {
    applyCustomBackground(saved.type, saved.blob, saved.muted !== false);
  }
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
  state.customGames = Array.isArray(custom) ? custom : [];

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

const WEBPORT_DB_NAME = 'pocketarcade_webports_db_v1';
const WEBPORT_STORE_NAME = 'files';
const WEBPORT_VIRTUAL_PREFIX = './__custom-webports__/';

const WEBPORT_MIME_BY_EXT = {
  html: 'text/html',
  htm: 'text/html',
  js: 'application/javascript',
  mjs: 'application/javascript',
  cjs: 'application/javascript',
  css: 'text/css',
  json: 'application/json',
  tmj: 'application/json',
  tmx: 'application/xml',
  wasm: 'application/wasm',
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
  ico: 'image/x-icon',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  opus: 'audio/opus',
  m4a: 'audio/mp4',
  mp4: 'video/mp4',
  webm: 'video/webm',
  woff: 'font/woff',
  woff2: 'font/woff2',
  ttf: 'font/ttf',
  otf: 'font/otf',
  swf: 'application/x-shockwave-flash',
  xml: 'application/xml',
  txt: 'text/plain',
  data: 'application/octet-stream',
  pck: 'application/octet-stream',
  win: 'application/octet-stream',
  unx: 'application/octet-stream',
  ios: 'application/octet-stream',
  droid: 'application/octet-stream',
  wad: 'application/octet-stream',
  mem: 'application/octet-stream',
  unityweb: 'application/octet-stream',
};

function openWebPortDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(WEBPORT_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(WEBPORT_STORE_NAME)) {
        const store = db.createObjectStore(WEBPORT_STORE_NAME, { keyPath: 'key' });
        store.createIndex('by_port', 'portId', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveWebPortFiles(portId, entries, onProgress = null) {
  const db = await openWebPortDb();
  try {
    const BATCH_SIZE = 32;
    let savedCount = 0;
    for (let i = 0; i < entries.length; i += BATCH_SIZE) {
      const chunk = entries.slice(i, i + BATCH_SIZE);
      await new Promise((resolve, reject) => {
        const tx = db.transaction(WEBPORT_STORE_NAME, 'readwrite');
        const store = tx.objectStore(WEBPORT_STORE_NAME);
        for (const item of chunk) {
          store.put({
            key: `${portId}/${item.path}`,
            portId,
            path: item.path,
            type: item.file.type || '',
            blob: item.file,
          });
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      savedCount += chunk.length;
      if (typeof onProgress === 'function') {
        onProgress(savedCount, entries.length);
      }
    }
  } finally {
    db.close();
  }
}

async function loadWebPortFiles(portId) {
  const db = await openWebPortDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(WEBPORT_STORE_NAME, 'readonly');
      const index = tx.objectStore(WEBPORT_STORE_NAME).index('by_port');
      const req = index.getAll(IDBKeyRange.only(portId));
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

async function deleteWebPortFiles(portId) {
  if (!portId) {
    return;
  }
  try {
    const db = await openWebPortDb();
    try {
      await new Promise((resolve, reject) => {
        const tx = db.transaction(WEBPORT_STORE_NAME, 'readwrite');
        const index = tx.objectStore(WEBPORT_STORE_NAME).index('by_port');
        const cursorReq = index.openCursor(IDBKeyRange.only(portId));
        cursorReq.onsuccess = () => {
          const cursor = cursorReq.result;
          if (!cursor) {
            return;
          }
          cursor.delete();
          cursor.continue();
        };
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  } catch {
    // Ignore storage cleanup errors
  }
}

let webPortSwCheckPromise = null;

function probeWebPortServiceWorker() {
  return new Promise((resolve) => {
    const probeFrame = document.createElement('iframe');
    probeFrame.style.display = 'none';
    probeFrame.setAttribute('aria-hidden', 'true');

    let settled = false;
    const finish = (ok) => {
      if (settled) {
        return;
      }
      settled = true;
      window.removeEventListener('message', onMessage);
      clearTimeout(timer);
      probeFrame.remove();
      resolve(ok);
    };

    const onMessage = (event) => {
      if (
        event.origin === window.location.origin &&
        event.data &&
        event.data.type === 'pocketarcade-sw-probe' &&
        event.data.ok === true
      ) {
        finish(true);
      }
    };

    const timer = window.setTimeout(() => finish(false), 1200);
    window.addEventListener('message', onMessage);
    probeFrame.src = `${WEBPORT_VIRTUAL_PREFIX}__probe__`;
    document.body.appendChild(probeFrame);
  });
}

async function ensureWebPortServiceWorker() {
  if (state.webPortSwStatus === 'ready') {
    return true;
  }
  if (state.webPortSwStatus === 'unavailable') {
    return false;
  }
  if (webPortSwCheckPromise) {
    return webPortSwCheckPromise;
  }

  webPortSwCheckPromise = (async () => {
    if (!('serviceWorker' in navigator) || !window.isSecureContext) {
      state.webPortSwStatus = 'unavailable';
      return false;
    }

    try {
      // Remove any older narrow-scope worker so the root-scope worker handles all web port paths cleanly
      if (typeof navigator.serviceWorker.getRegistrations === 'function') {
        const existing = await navigator.serviceWorker.getRegistrations();
        for (const reg of existing) {
          if (reg.scope && reg.scope.includes('/__custom-webports__/')) {
            await reg.unregister().catch(() => {});
          }
        }
      }

      const registration = await navigator.serviceWorker.register('./webport-sw.js', {
        scope: './',
      });
      registration.update().catch(() => {});

      const worker = registration.active || registration.waiting || registration.installing;
      if (worker && worker.state !== 'activated') {
        await new Promise((resolve) => {
          const timer = window.setTimeout(resolve, 3000);
          const onState = () => {
            if (worker.state === 'activated' || worker.state === 'redundant') {
              worker.removeEventListener('statechange', onState);
              clearTimeout(timer);
              resolve();
            }
          };
          worker.addEventListener('statechange', onState);
        });
      }

      if (!registration.active) {
        state.webPortSwStatus = 'unavailable';
        return false;
      }

      const intercepted = await probeWebPortServiceWorker();
      state.webPortSwStatus = intercepted ? 'ready' : 'unavailable';
      return intercepted;
    } catch {
      state.webPortSwStatus = 'unavailable';
      return false;
    }
  })();

  return webPortSwCheckPromise;
}

function encodePathSegments(relPath) {
  return String(relPath || '')
    .split('/')
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

function normalizePortFilePath(rawPath) {
  const parts = [];
  for (const segment of String(rawPath || '').replace(/\\/g, '/').split('/')) {
    if (!segment || segment === '.') {
      continue;
    }
    if (segment === '..') {
      return null;
    }
    parts.push(segment);
  }
  return parts.join('/');
}

function resolveRelativePortPath(baseDir, targetRef) {
  const clean = String(targetRef || '').split('#')[0].split('?')[0].trim();
  if (!clean) {
    return null;
  }
  if (/^(https?:|data:|blob:|mailto:|tel:|javascript:|#)/i.test(clean) || clean.startsWith('//')) {
    return null;
  }
  const combined = clean.startsWith('/') ? clean.slice(1) : baseDir ? `${baseDir}/${clean}` : clean;
  const parts = [];
  for (const seg of combined.replace(/\\/g, '/').split('/')) {
    if (!seg || seg === '.') {
      continue;
    }
    if (seg === '..') {
      if (parts.length > 0) {
        parts.pop();
      }
      continue;
    }
    parts.push(seg);
  }
  return parts.join('/');
}

function guessMimeFromPath(filePath, fallbackType = '') {
  if (fallbackType) {
    return fallbackType;
  }
  const lower = String(filePath || '').toLowerCase();
  const dot = lower.lastIndexOf('.');
  const ext = dot >= 0 ? lower.slice(dot + 1) : '';
  return WEBPORT_MIME_BY_EXT[ext] || 'application/octet-stream';
}

function revokeActiveWebPortBlobs() {
  if (!Array.isArray(state.activeWebPortBlobUrls) || state.activeWebPortBlobUrls.length === 0) {
    return;
  }
  for (const url of state.activeWebPortBlobUrls) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // Ignore revoke errors
    }
  }
  state.activeWebPortBlobUrls = [];
}

async function buildWebPortFallbackBlobUrl(portId, entryPath) {
  const records = await loadWebPortFiles(portId);
  if (records.length === 0) {
    return null;
  }

  const byPath = new Map();
  const byLowerPath = new Map();
  for (const rec of records) {
    if (rec && rec.path && rec.blob) {
      byPath.set(rec.path, rec);
      byLowerPath.set(rec.path.toLowerCase(), rec);
    }
  }

  const entryRec =
    byPath.get(entryPath) ||
    byLowerPath.get(String(entryPath || '').toLowerCase()) ||
    records.find((r) => /\.html?$/i.test(r.path));
  if (!entryRec) {
    return null;
  }

  const blobUrlMap = {};
  const lowerUrlMap = {};
  const createdUrls = [];

  // First pass: create blob URLs for binary / non-CSS / non-JS assets
  for (const rec of records) {
    if (rec.path === entryRec.path) {
      continue;
    }
    if (/\.(css|mjs)$/i.test(rec.path)) {
      continue;
    }
    const mime = guessMimeFromPath(rec.path, rec.type || rec.blob.type);
    const typedBlob = rec.blob.type === mime ? rec.blob : new Blob([rec.blob], { type: mime });
    const url = URL.createObjectURL(typedBlob);
    createdUrls.push(url);
    blobUrlMap[rec.path] = url;
    lowerUrlMap[rec.path.toLowerCase()] = url;
  }

  // Second pass: rewrite relative ES module imports inside .mjs files
  for (const rec of records) {
    if (!/\.mjs$/i.test(rec.path)) {
      continue;
    }
    const jsDir = rec.path.includes('/') ? rec.path.slice(0, rec.path.lastIndexOf('/')) : '';
    let jsText = await rec.blob.text();
    jsText = jsText.replace(
      /(\b(?:import|export)\s+(?:[^'"]*?\s+from\s+)?|\bimport\s*\(\s*)(['"])(\.\.?\/[^'"]+)\2/g,
      (match, prefix, quote, ref) => {
        const resolved = resolveRelativePortPath(jsDir, ref);
        if (!resolved) {
          return match;
        }
        const mapped = blobUrlMap[resolved] || lowerUrlMap[resolved.toLowerCase()];
        return mapped ? `${prefix}${quote}${mapped}${quote}` : match;
      }
    );
    const jsBlob = new Blob([jsText], { type: 'application/javascript' });
    const url = URL.createObjectURL(jsBlob);
    createdUrls.push(url);
    blobUrlMap[rec.path] = url;
    lowerUrlMap[rec.path.toLowerCase()] = url;
  }

  // Third pass: rewrite relative url(...) inside CSS files
  for (const rec of records) {
    if (!/\.css$/i.test(rec.path)) {
      continue;
    }
    const cssDir = rec.path.includes('/') ? rec.path.slice(0, rec.path.lastIndexOf('/')) : '';
    let cssText = await rec.blob.text();
    cssText = cssText.replace(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/gi, (match, quote, ref) => {
      const resolved = resolveRelativePortPath(cssDir, ref);
      if (!resolved) {
        return match;
      }
      const mapped = blobUrlMap[resolved] || lowerUrlMap[resolved.toLowerCase()];
      return mapped ? `url("${mapped}")` : match;
    });
    const cssBlob = new Blob([cssText], { type: 'text/css' });
    const url = URL.createObjectURL(cssBlob);
    createdUrls.push(url);
    blobUrlMap[rec.path] = url;
    lowerUrlMap[rec.path.toLowerCase()] = url;
  }

  const entryDir = entryRec.path.includes('/') ? entryRec.path.slice(0, entryRec.path.lastIndexOf('/')) : '';
  const rawHtml = await entryRec.blob.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, 'text/html');

  const lookupUrl = (ref) => {
    const resolved = resolveRelativePortPath(entryDir, ref);
    if (!resolved) {
      return null;
    }
    return blobUrlMap[resolved] || lowerUrlMap[resolved.toLowerCase()] || null;
  };

  const rewriteAttrs = [
    ['script[src]', 'src'],
    ['link[href]', 'href'],
    ['img[src]', 'src'],
    ['audio[src]', 'src'],
    ['video[src]', 'src'],
    ['video[poster]', 'poster'],
    ['source[src]', 'src'],
    ['iframe[src]', 'src'],
    ['embed[src]', 'src'],
    ['object[data]', 'data'],
  ];

  for (const [selector, attr] of rewriteAttrs) {
    for (const node of doc.querySelectorAll(selector)) {
      const val = node.getAttribute(attr);
      const mapped = lookupUrl(val);
      if (mapped) {
        node.setAttribute(attr, mapped);
      }
    }
  }

  // Inject early runtime shim so fetch(), XHR, Workers, Audio, and DOM attributes resolve folder files
  const safeMapJson = JSON.stringify(lowerUrlMap).replace(/</g, '\\u003c');
  const safeBaseDir = JSON.stringify(entryDir).replace(/</g, '\\u003c');
  const safeOrigin = JSON.stringify(window.location.origin).replace(/</g, '\\u003c');
  const shimScript = doc.createElement('script');
  shimScript.textContent = `(function(){
    var MAP=${safeMapJson};
    var BASE=${safeBaseDir};
    var HOST_ORIGIN=${safeOrigin};
    function lookupKey(candidate){
      var parts=[];
      var segs=String(candidate||'').replace(/\\\\/g,'/').split('/');
      for(var i=0;i<segs.length;i++){
        var s=segs[i];
        if(!s||s==='.')continue;
        if(s==='..'){if(parts.length)parts.pop();continue;}
        parts.push(s);
      }
      var joined=parts.join('/').toLowerCase();
      if(MAP[joined])return MAP[joined];
      if(BASE){
        var prefixed=(BASE+'/'+joined).toLowerCase();
        if(MAP[prefixed])return MAP[prefixed];
      }
      return null;
    }
    function resolveUrl(input){
      if(typeof input!=='string')return input;
      var trimmed=input.trim();
      if(!trimmed||/^(data:|blob:|about:|javascript:|#)/i.test(trimmed)||trimmed.indexOf('//')===0)return input;
      var clean=trimmed.split('#')[0].split('?')[0];
      if(/^https?:/i.test(clean)){
        try{
          var parsed=new URL(clean);
          if(parsed.origin===HOST_ORIGIN){
            var decodedPath=parsed.pathname;
            try{decodedPath=decodeURIComponent(decodedPath);}catch(e){}
            var hit=lookupKey(decodedPath);
            if(hit)return hit;
          }
        }catch(e){}
        return input;
      }
      try{clean=decodeURIComponent(clean);}catch(e){}
      var combined=clean.charAt(0)==='/'?clean.slice(1):(BASE?BASE+'/'+clean:clean);
      return lookupKey(combined)||lookupKey(clean)||input;
    }
    try{
      if('serviceWorker' in navigator&&navigator.serviceWorker&&typeof navigator.serviceWorker.register==='function'){
        var dummyReg={scope:HOST_ORIGIN+'/',active:{state:'activated',postMessage:function(){}},installing:null,waiting:null,update:function(){return Promise.resolve();},unregister:function(){return Promise.resolve(true);},addEventListener:function(){},removeEventListener:function(){}};
        navigator.serviceWorker.register=function(scriptUrl){
          try{
            if(!window.crossOriginIsolated){
              window.parent.postMessage({type:'pocketarcade-webport-needs-coi',scriptUrl:String(scriptUrl||'')},HOST_ORIGIN);
            }
          }catch(e){}
          return Promise.resolve(dummyReg);
        };
      }
    }catch(e){}
    var origFetch=window.fetch;
    if(origFetch){
      window.fetch=function(resource,init){
        if(typeof resource==='string'){
          return origFetch.call(this,resolveUrl(resource),init);
        }
        if(resource&&typeof resource.url==='string'){
          var mapped=resolveUrl(resource.url);
          if(mapped!==resource.url){
            return origFetch.call(this,new Request(mapped,resource),init);
          }
        }
        return origFetch.call(this,resource,init);
      };
    }
    var origOpen=XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open=function(method,url){
      var args=Array.prototype.slice.call(arguments);
      if(typeof url==='string'){args[1]=resolveUrl(url);}
      return origOpen.apply(this,args);
    };
    if(window.Audio){
      var OrigAudio=window.Audio;
      window.Audio=function(src){
        return new OrigAudio(typeof src==='string'?resolveUrl(src):src);
      };
      window.Audio.prototype=OrigAudio.prototype;
    }
    if(window.Worker){
      var OrigWorker=window.Worker;
      window.Worker=function(scriptUrl,opts){
        var resolved=typeof scriptUrl==='string'?resolveUrl(scriptUrl):scriptUrl;
        if(typeof resolved==='string'&&resolved.indexOf('blob:')===0&&(!opts||opts.type!=='module')){
          var boot='var MAP='+JSON.stringify(MAP)+';var BASE='+JSON.stringify(BASE)+';function r(u){if(typeof u!=="string")return u;var c=u.trim().split("#")[0].split("?")[0];if(/^(https?:|data:|blob:)/i.test(c))return u;var p=(c.charAt(0)==="/"?c.slice(1):(BASE?BASE+"/"+c:c)).replace(/^\\.\\//,"").toLowerCase();return MAP[p]||MAP[c.toLowerCase()]||u;}var of=self.fetch;if(of){self.fetch=function(x,i){return of.call(this,typeof x==="string"?r(x):x,i);};}var oo=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u){var a=[].slice.call(arguments);if(typeof u==="string")a[1]=r(u);return oo.apply(this,a);};var oi=self.importScripts;if(oi){self.importScripts=function(){var a=[].slice.call(arguments).map(r);return oi.apply(self,a);};}importScripts('+JSON.stringify(resolved)+');';
          var wUrl=URL.createObjectURL(new Blob([boot],{type:'application/javascript'}));
          return new OrigWorker(wUrl,opts);
        }
        return new OrigWorker(resolved,opts);
      };
      window.Worker.prototype=OrigWorker.prototype;
    }
    var origSetAttr=Element.prototype.setAttribute;
    Element.prototype.setAttribute=function(name,value){
      if(typeof name==='string'&&typeof value==='string'){
        var low=name.toLowerCase();
        if(low==='src'||low==='href'||low==='data'||low==='poster'){
          return origSetAttr.call(this,name,resolveUrl(value));
        }
      }
      return origSetAttr.call(this,name,value);
    };
    function patchProp(proto,prop){
      if(!proto)return;
      var desc=Object.getOwnPropertyDescriptor(proto,prop);
      if(!desc||!desc.set)return;
      Object.defineProperty(proto,prop,{
        configurable:true,
        enumerable:desc.enumerable,
        get:desc.get,
        set:function(v){return desc.set.call(this,typeof v==='string'?resolveUrl(v):v);}
      });
    }
    patchProp(window.HTMLScriptElement&&HTMLScriptElement.prototype,'src');
    patchProp(window.HTMLImageElement&&HTMLImageElement.prototype,'src');
    patchProp(window.HTMLAudioElement&&HTMLAudioElement.prototype,'src');
    patchProp(window.HTMLSourceElement&&HTMLSourceElement.prototype,'src');
    patchProp(window.HTMLLinkElement&&HTMLLinkElement.prototype,'href');
  })();`;

  if (doc.head) {
    doc.head.insertBefore(shimScript, doc.head.firstChild);
  } else if (doc.documentElement) {
    doc.documentElement.insertBefore(shimScript, doc.documentElement.firstChild);
  }

  const finalHtml = `<!doctype html>\n${doc.documentElement.outerHTML}`;
  const entryBlob = new Blob([finalHtml], { type: 'text/html' });
  const entryUrl = URL.createObjectURL(entryBlob);
  createdUrls.push(entryUrl);
  state.activeWebPortBlobUrls = createdUrls;
  return entryUrl;
}

/**
 * Parses an HTML <iframe> string from games.json or a direct/bare website URL into a safe src string.
 * Supports relative paths ("./" or "/"), http/https URLs, and bare hostnames (auto-prefixed with https://).
 * Strictly blocks javascript:, data:, vbscript:, file:, blob:, and protocol-relative URLs.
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
  if (!candidate || /\s/.test(candidate)) {
    return null;
  }

  if (/^(javascript|data|vbscript|file|blob|about):/i.test(candidate)) {
    return null;
  }

  if (candidate.startsWith('./') || (candidate.startsWith('/') && !candidate.startsWith('//'))) {
    if (candidate.split('/').includes('..')) {
      return null;
    }
    return candidate;
  }

  if (candidate.startsWith('//')) {
    return null;
  }

  let urlToParse = candidate;
  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(candidate);
  if (!hasScheme) {
    if (/^(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(candidate)) {
      urlToParse = `http://${candidate}`;
    } else if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(\/.*)?$/i.test(candidate)) {
      urlToParse = `https://${candidate}`;
    } else {
      return null;
    }
  }

  try {
    const parsed = new URL(urlToParse);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      if (!parsed.hostname || (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost')) {
        return null;
      }
      return parsed.href;
    }
  } catch {
    return null;
  }

  return null;
}

function formatReadableName(raw) {
  const cleaned = String(raw || '')
    .replace(/\.(html?|swf|zip)$/i, '')
    .replace(/^[0-9]+[-_]+/, '')
    .replace(/[-_+]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) {
    return '';
  }
  return cleaned
    .split(' ')
    .map((word) => (word.length > 0 ? word[0].toUpperCase() + word.slice(1) : ''))
    .join(' ')
    .slice(0, 48);
}

function suggestTitleFromLinkInput(rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) {
    return '';
  }

  if (trimmed.toLowerCase().includes('<iframe')) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(trimmed, 'text/html');
    const iframeEl = doc.querySelector('iframe');
    const iframeTitle = iframeEl?.getAttribute('title')?.trim();
    if (iframeTitle) {
      return iframeTitle.slice(0, 48);
    }
  }

  const safeSrc = extractSafeIframeSrc(trimmed);
  if (!safeSrc) {
    return '';
  }

  if (safeSrc.startsWith('./') || safeSrc.startsWith('/')) {
    const parts = safeSrc
      .split('?')[0]
      .split('#')[0]
      .split('/')
      .filter((p) => p && p !== '.' && p !== 'games');
    const last = parts[parts.length - 1] || '';
    const target = /^index\.html?$/i.test(last) && parts.length > 1 ? parts[parts.length - 2] : last;
    let decodedTarget = target || 'Custom Game';
    try {
      decodedTarget = decodeURIComponent(decodedTarget);
    } catch {
      // Keep raw segment if percent-encoding is malformed
    }
    return formatReadableName(decodedTarget);
  }

  try {
    const parsed = new URL(safeSrc);
    const segments = parsed.pathname
      .split('/')
      .filter(Boolean)
      .map((s) => {
        try {
          return decodeURIComponent(s);
        } catch {
          return s;
        }
      });

    const skip = new Set(['index.html', 'index.htm', 'play', 'game', 'games', 'embed', 'en', 'us', 'app']);
    for (let i = segments.length - 1; i >= 0; i -= 1) {
      const seg = segments[i];
      if (!skip.has(seg.toLowerCase()) && !/^\d+$/.test(seg)) {
        const nice = formatReadableName(seg);
        if (nice) {
          return nice;
        }
      }
    }

    const host = parsed.hostname.replace(/^www\./i, '');
    const hostBase = host.split('.')[0] || host;
    return formatReadableName(hostBase);
  } catch {
    return '';
  }
}

function isGamePlayable(game) {
  if (!game) {
    return false;
  }
  if (game.sourceType === 'webport' && game.webportId) {
    return true;
  }
  return Boolean(extractSafeIframeSrc(game.iframe));
}

function createIframeElement(game, customSrc = null) {
  const safeSrc = customSrc || extractSafeIframeSrc(game.iframe);
  if (!safeSrc) {
    return null;
  }

  const iframe = document.createElement('iframe');
  iframe.src = safeSrc;
  iframe.title = game.title;
  iframe.allowFullscreen = true;
  iframe.setAttribute('loading', 'eager');
  iframe.setAttribute(
    'allow',
    'fullscreen; autoplay; gamepad; clipboard-read; clipboard-write; cross-origin-isolated'
  );
  if (game.isCustom && game.sourceType !== 'webport' && /^https?:/i.test(safeSrc)) {
    iframe.setAttribute('referrerpolicy', 'no-referrer');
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

function updateSpotlight() {
  const featured = getAllGames()[0];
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
    const plays = state.playCounts[game.id] || 0;
    const sourceBadge = game.sourceType === 'webport' ? ' · Web Port' : '';
    meta.textContent =
      plays > 0
        ? `${game.category}${sourceBadge} · ${game.controls} · ${plays} ${plays === 1 ? 'play' : 'plays'}`
        : `${game.category}${sourceBadge} · ${game.controls}`;

    const desc = document.createElement('p');
    desc.className = 'card-description';
    desc.textContent = game.description;

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'btn-primary card-play-btn';
    playBtn.textContent = state.activeGameId === game.id ? 'Playing' : 'Play';
    playBtn.addEventListener('click', () => launchGame(game.id));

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
  state.mountNonce += 1;
  revokeActiveWebPortBlobs();
  els.playerCoiNotice?.classList.add('is-hidden');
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

function renderStageMessage(text) {
  if (!els.playerStage) {
    return;
  }
  els.playerStage.innerHTML = '';
  const msg = document.createElement('div');
  msg.className = 'player-stage-status';
  msg.textContent = text;
  els.playerStage.appendChild(msg);
}

async function mountWebPortIntoStage(game, nonce) {
  renderStageMessage('Loading local web port...');

  try {
    const swReady = await ensureWebPortServiceWorker();
    if (nonce !== state.mountNonce || !els.playerStage) {
      return;
    }

    let iframeSrc = null;
    if (swReady) {
      const files = await loadWebPortFiles(game.webportId);
      if (nonce !== state.mountNonce) {
        return;
      }
      if (files.length === 0) {
        renderStageMessage(
          'This local web port is no longer stored in browser storage. Please remove and re-add the folder.'
        );
        return;
      }
      const entry = game.webportEntry || 'index.html';
      iframeSrc = `${WEBPORT_VIRTUAL_PREFIX}${encodeURIComponent(game.webportId)}/${encodePathSegments(entry)}`;
    } else {
      iframeSrc = await buildWebPortFallbackBlobUrl(game.webportId, game.webportEntry || 'index.html');
      if (nonce !== state.mountNonce) {
        revokeActiveWebPortBlobs();
        return;
      }
      if (!iframeSrc) {
        renderStageMessage(
          'Could not locate index.html for this web port in browser storage. Please re-add the folder.'
        );
        return;
      }
    }

    const iframe = createIframeElement(game, iframeSrc);
    if (!iframe || !els.playerStage) {
      return;
    }

    els.playerStage.innerHTML = '';
    els.playerStage.appendChild(iframe);
    iframe.addEventListener('load', () => {
      try {
        iframe.focus();
      } catch {
        // Ignore cross-origin focus restrictions
      }
    });
  } catch {
    if (nonce === state.mountNonce) {
      renderStageMessage('Could not load this web port folder. Try removing and adding it again.');
    }
  }
}

function mountGameIntoStage(game) {
  if (!els.playerStage) {
    return;
  }

  clearPlayerStage();
  const nonce = state.mountNonce;

  if (game.sourceType === 'webport' && game.webportId) {
    mountWebPortIntoStage(game, nonce);
    return;
  }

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
  if (!game || !els.playerSection || !els.playerStage) {
    return;
  }

  const playable = isGamePlayable(game);
  state.activeGameId = game.id;

  if (playable) {
    state.recentIds = [game.id, ...state.recentIds.filter((id) => id !== game.id)].slice(0, 12);
    writeStorageJson(STORAGE_KEYS.recent, state.recentIds);

    state.playCounts[game.id] = (state.playCounts[game.id] || 0) + 1;
    writeStorageJson(STORAGE_KEYS.plays, state.playCounts);
  }

  if (els.playerTitle) {
    els.playerTitle.textContent = game.title;
  }
  if (els.playerMeta) {
    const sourceBadge = game.sourceType === 'webport' ? ' · Web Port' : '';
    els.playerMeta.textContent = `${game.category}${sourceBadge} · ${game.controls}`;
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
  const target = state.customGames.find((g) => g.id === gameId);
  state.customGames = state.customGames.filter((g) => g.id !== gameId);
  writeStorageJson(STORAGE_KEYS.customGames, state.customGames);
  if (target?.sourceType === 'webport' && target.webportId) {
    deleteWebPortFiles(target.webportId);
  }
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

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B';
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function setAddModalMode(mode) {
  state.addModalMode = mode === 'webport' ? 'webport' : 'link';
  els.addFormError?.classList.add('is-hidden');

  for (const tab of els.addModeTabs) {
    const isSelected = tab.getAttribute('data-add-mode') === state.addModalMode;
    tab.classList.toggle('is-active', isSelected);
    tab.setAttribute('aria-selected', String(isSelected));
  }

  els.addLinkPane?.classList.toggle('is-hidden', state.addModalMode !== 'link');
  els.addWebportPane?.classList.toggle('is-hidden', state.addModalMode !== 'webport');

  if (state.addModalMode === 'link') {
    els.gameIframeInput?.focus();
  }
}

function resetPendingWebPortUi() {
  state.pendingWebPort = null;
  els.webportSummaryState?.classList.add('is-hidden');
  els.webportEmptyState?.classList.remove('is-hidden');
  if (els.webportEntrySelect) {
    els.webportEntrySelect.innerHTML = '';
  }
  if (els.webportFolderInput) {
    els.webportFolderInput.value = '';
  }
  if (els.webportFileInput) {
    els.webportFileInput.value = '';
  }
}

function updateLinkPreview() {
  if (!els.gameIframeInput || !els.linkPreviewStatus) {
    return;
  }
  const raw = els.gameIframeInput.value.trim();
  if (!raw) {
    els.linkPreviewStatus.classList.add('is-hidden');
    els.linkPreviewStatus.classList.remove('is-invalid');
    return;
  }

  const safeSrc = extractSafeIframeSrc(raw);
  els.linkPreviewStatus.classList.remove('is-hidden');
  if (safeSrc) {
    els.linkPreviewStatus.classList.remove('is-invalid');
    els.linkPreviewStatus.textContent = `Ready to embed: ${safeSrc}`;
    if (!state.titleManuallyEdited && els.gameTitleInput) {
      const suggested = suggestTitleFromLinkInput(raw);
      if (suggested) {
        els.gameTitleInput.value = suggested;
      }
    }
  } else {
    els.linkPreviewStatus.classList.add('is-invalid');
    els.linkPreviewStatus.textContent = 'Enter a website URL (e.g. example.com), ./games/ path, or <iframe> tag.';
  }
}

function isIgnoredSystemFile(relPath) {
  const lower = String(relPath || '').toLowerCase();
  return (
    lower.startsWith('__macosx/') ||
    lower.includes('/__macosx/') ||
    lower.endsWith('/.ds_store') ||
    lower === '.ds_store' ||
    lower.endsWith('/thumbs.db') ||
    lower === 'thumbs.db'
  );
}

function rankHtmlEntryFiles(htmlPaths) {
  return [...htmlPaths].sort((a, b) => {
    const aLower = a.toLowerCase();
    const bLower = b.toLowerCase();
    const aIsRootIndex = aLower === 'index.html' || aLower === 'index.htm';
    const bIsRootIndex = bLower === 'index.html' || bLower === 'index.htm';
    if (aIsRootIndex !== bIsRootIndex) return aIsRootIndex ? -1 : 1;

    const aIsIndex = /(^|\/)index\.html?$/.test(aLower);
    const bIsIndex = /(^|\/)index\.html?$/.test(bLower);
    if (aIsIndex !== bIsIndex) return aIsIndex ? -1 : 1;

    const aDepth = a.split('/').length;
    const bDepth = b.split('/').length;
    if (aDepth !== bDepth) return aDepth - bDepth;

    return a.localeCompare(b);
  });
}

async function extractTitleFromHtmlFile(file) {
  try {
    const slice = await file.slice(0, 16384).text();
    const match = slice.match(/<title[^>]*>([^<]{1,80})<\/title>/i);
    if (!match) {
      return '';
    }
    const decoded = match[1].replace(/\s+/g, ' ').trim();
    if (!decoded || /^(document|index|game|unity webgl player)$/i.test(decoded)) {
      return '';
    }
    return decoded.slice(0, 48);
  } catch {
    return '';
  }
}

async function stagePendingWebPortEntries(rawEntries, fallbackFolderName = '') {
  els.addFormError?.classList.add('is-hidden');

  const cleaned = [];
  for (const item of rawEntries) {
    if (!item || !item.file) {
      continue;
    }
    const norm = normalizePortFilePath(item.path || item.file.name);
    if (!norm || isIgnoredSystemFile(norm)) {
      continue;
    }
    cleaned.push({ path: norm, file: item.file });
  }

  if (cleaned.length === 0) {
    if (els.addFormError) {
      els.addFormError.textContent = 'No readable game files were found in the selected folder.';
      els.addFormError.classList.remove('is-hidden');
    }
    return;
  }

  // Strip redundant nested single-folder wrappers (e.g. "MyZip/ButterscotchWeb/index.html" -> "index.html")
  let folderName = fallbackFolderName;
  let normalizedFiles = cleaned;

  while (normalizedFiles.length > 0 && normalizedFiles.every((item) => item.path.includes('/'))) {
    const firstSegments = new Set(normalizedFiles.map((item) => item.path.split('/')[0]));
    if (firstSegments.size !== 1) {
      break;
    }
    const [onlyPrefix] = Array.from(firstSegments);
    if (!onlyPrefix) {
      break;
    }
    folderName = folderName || onlyPrefix;
    normalizedFiles = normalizedFiles
      .map((item) => ({
        path: item.path.slice(onlyPrefix.length + 1),
        file: item.file,
      }))
      .filter((item) => item.path.length > 0);
  }

  const htmlPaths = rankHtmlEntryFiles(
    normalizedFiles.map((item) => item.path).filter((p) => /\.html?$/i.test(p))
  );

  if (htmlPaths.length === 0) {
    if (els.addFormError) {
      els.addFormError.textContent =
        'No index.html or .html file was found. Please select the web port folder that contains index.html.';
      els.addFormError.classList.remove('is-hidden');
    }
    return;
  }

  const totalSize = normalizedFiles.reduce((sum, item) => sum + (item.file.size || 0), 0);
  const selectedEntry = htmlPaths[0];
  const displayFolderName = folderName || selectedEntry.replace(/\.html?$/i, '') || 'Web Port';

  state.pendingWebPort = {
    folderName: displayFolderName,
    files: normalizedFiles,
    htmlFiles: htmlPaths,
    selectedEntry,
    totalSize,
  };

  if (els.webportFolderName) {
    els.webportFolderName.textContent = displayFolderName;
  }
  if (els.webportFolderStats) {
    const fileLabel = normalizedFiles.length === 1 ? '1 file' : `${normalizedFiles.length} files`;
    const sampleNames = normalizedFiles
      .slice(0, 4)
      .map((f) => f.path)
      .join(', ');
    const moreSuffix = normalizedFiles.length > 4 ? ', ...' : '';
    els.webportFolderStats.textContent = `${fileLabel} · ${formatBytes(totalSize)} · Entry: ${selectedEntry} (${sampleNames}${moreSuffix})`;
  }
  if (els.webportEntrySelect) {
    els.webportEntrySelect.innerHTML = '';
    for (const htmlPath of htmlPaths) {
      const opt = document.createElement('option');
      opt.value = htmlPath;
      opt.textContent = htmlPath;
      els.webportEntrySelect.appendChild(opt);
    }
    els.webportEntrySelect.value = selectedEntry;
  }
  els.webportEntryRow?.classList.toggle('is-hidden', htmlPaths.length <= 1);
  els.webportEmptyState?.classList.add('is-hidden');
  els.webportSummaryState?.classList.remove('is-hidden');

  if (!state.titleManuallyEdited && els.gameTitleInput) {
    const genericNames = new Set(['build', 'dist', 'web', 'www', 'html5', 'export', 'public', 'game', 'index']);
    let suggested = formatReadableName(displayFolderName);
    if (!suggested || genericNames.has(suggested.toLowerCase())) {
      const entryItem = normalizedFiles.find((item) => item.path === selectedEntry);
      const htmlTitle = entryItem ? await extractTitleFromHtmlFile(entryItem.file) : '';
      if (htmlTitle) {
        suggested = htmlTitle;
      }
    }
    if (suggested) {
      els.gameTitleInput.value = suggested;
    }
  }
}

async function readDirectoryEntryRecursive(dirEntry, prefix = '') {
  const results = [];
  const reader = dirEntry.createReader();

  const readBatch = () =>
    new Promise((resolve, reject) => {
      reader.readEntries(resolve, reject);
    });

  let batch = await readBatch();
  while (batch.length > 0) {
    for (const entry of batch) {
      const entryPath = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isFile) {
        const file = await new Promise((resolve, reject) => {
          entry.file(resolve, reject);
        });
        results.push({ path: entryPath, file });
      } else if (entry.isDirectory) {
        const nested = await readDirectoryEntryRecursive(entry, entryPath);
        results.push(...nested);
      }
    }
    batch = await readBatch();
  }

  return results;
}

async function handleWebPortDrop(dataTransfer) {
  if (!dataTransfer) {
    return;
  }
  const items = Array.from(dataTransfer.items || []);
  const entries = [];
  let rootFolderName = '';

  const fsEntries = items
    .map((item) => (typeof item.webkitGetAsEntry === 'function' ? item.webkitGetAsEntry() : null))
    .filter(Boolean);

  if (fsEntries.length > 0) {
    if (fsEntries.length === 1 && fsEntries[0].isDirectory) {
      rootFolderName = fsEntries[0].name;
    }
    for (const entry of fsEntries) {
      if (entry.isDirectory) {
        const sub = await readDirectoryEntryRecursive(entry, entry.name);
        entries.push(...sub);
      } else if (entry.isFile) {
        const file = await new Promise((resolve, reject) => {
          entry.file(resolve, reject);
        });
        entries.push({ path: entry.name, file });
      }
    }
  } else {
    for (const file of Array.from(dataTransfer.files || [])) {
      entries.push({ path: file.webkitRelativePath || file.name, file });
    }
  }

  await stagePendingWebPortEntries(entries, rootFolderName);
}

function openAddModal(prefillGame = null, initialMode = 'link') {
  if (!els.addModal) {
    return;
  }
  els.addFormError?.classList.add('is-hidden');
  resetPendingWebPortUi();
  state.titleManuallyEdited = false;

  if (prefillGame) {
    state.editingGameId = prefillGame.id;
    state.titleManuallyEdited = Boolean(prefillGame.title);
    if (els.gameTitleInput) els.gameTitleInput.value = prefillGame.title || '';
    if (els.gameCategoryInput) els.gameCategoryInput.value = prefillGame.category || 'Arcade';
    if (els.gameControlsInput) els.gameControlsInput.value = prefillGame.controls || 'Keyboard / Mouse';
    if (els.gameDescInput) els.gameDescInput.value = prefillGame.description || '';
    if (els.gameIframeInput) els.gameIframeInput.value = prefillGame.iframe || '';
    if (els.addExtraDetails) els.addExtraDetails.open = true;
    setAddModalMode('link');
    updateLinkPreview();
  } else {
    state.editingGameId = null;
    els.addGameForm?.reset();
    if (els.addExtraDetails) els.addExtraDetails.open = false;
    els.linkPreviewStatus?.classList.add('is-hidden');
    setAddModalMode(initialMode);
  }

  els.addModal.classList.remove('is-hidden');
  if (state.addModalMode === 'link') {
    els.gameIframeInput?.focus();
  }
}

function closeAddModal() {
  state.editingGameId = null;
  state.titleManuallyEdited = false;
  resetPendingWebPortUi();
  els.linkPreviewStatus?.classList.add('is-hidden');
  els.addModal?.classList.add('is-hidden');
  els.addGameForm?.reset();
}

function buildExportableJson() {
  const cleanGames = getAllGames().map(({ id, title, category, controls, description, thumbnail, iframe, sourceType, webportEntry }) => ({
    id,
    title,
    category,
    controls,
    description,
    thumbnail: thumbnail || '',
    iframe:
      sourceType === 'webport'
        ? `<iframe src="./games/${id}/${webportEntry || 'index.html'}" title="${String(title || '').replace(/"/g, '&quot;')}" loading="lazy" allowfullscreen></iframe>`
        : iframe || '',
  }));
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

async function handleAddGameSubmit(event) {
  event.preventDefault();
  if (!els.addFormError) {
    return;
  }

  const category = els.gameCategoryInput?.value || 'Arcade';
  const controls = els.gameControlsInput?.value.trim() || 'Keyboard / Mouse';
  const customDesc = els.gameDescInput?.value.trim() || '';

  if (state.addModalMode === 'webport') {
    const pending = state.pendingWebPort;
    if (!pending || pending.files.length === 0) {
      els.addFormError.textContent = 'Please select or drop a web port folder containing index.html first.';
      els.addFormError.classList.remove('is-hidden');
      return;
    }

    const entryPath = els.webportEntrySelect?.value || pending.selectedEntry || 'index.html';
    const title =
      els.gameTitleInput?.value.trim() ||
      formatReadableName(pending.folderName) ||
      'Custom Web Port';
    const description =
      customDesc || `Local web port (${pending.files.length} files, entry: ${entryPath}).`;

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const id = `webport-${slug || 'game'}-${Date.now().toString(36)}`;

    const submitBtn = els.addSubmitBtn;
    const prevBtnText = submitBtn?.textContent || 'Add & Play';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Saving Web Port...';
    }

    try {
      await saveWebPortFiles(id, pending.files, (done, total) => {
        if (submitBtn) {
          submitBtn.textContent = `Saving files (${done}/${total})...`;
        }
      });
      const newGame = {
        id,
        title,
        category,
        controls,
        description,
        thumbnail: '',
        iframe: '',
        isCustom: true,
        sourceType: 'webport',
        webportId: id,
        webportEntry: entryPath,
        webportFileCount: pending.files.length,
        webportSizeBytes: pending.totalSize,
      };

      state.customGames.push(newGame);
      writeStorageJson(STORAGE_KEYS.customGames, state.customGames);

      closeAddModal();
      setActiveNav('all');
      setActiveCategory('All');
      renderCatalog();
      launchGame(id);
    } catch {
      els.addFormError.textContent =
        'Could not save web port files to browser storage. The folder may exceed your browser storage quota.';
      els.addFormError.classList.remove('is-hidden');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = prevBtnText;
      }
    }
    return;
  }

  if (!els.gameIframeInput) {
    return;
  }

  const rawIframe = els.gameIframeInput.value.trim();
  const safeSrc = extractSafeIframeSrc(rawIframe);
  if (!safeSrc) {
    els.addFormError.textContent =
      'Please paste a valid website link (like example.com or https://...), a ./games/ path, or an <iframe> tag.';
    els.addFormError.classList.remove('is-hidden');
    els.gameIframeInput.focus();
    return;
  }

  const title = els.gameTitleInput?.value.trim() || suggestTitleFromLinkInput(rawIframe) || 'Custom Game';
  const description = customDesc || `Custom ${category.toLowerCase()} game added to local catalog.`;
  const normalizedIframe = `<iframe src="${safeSrc}" title="${title.replace(/"/g, '&quot;')}" loading="lazy" allowfullscreen></iframe>`;

  if (state.editingGameId) {
    const existingBase = state.baseGames.find((g) => g.id === state.editingGameId);
    if (existingBase) {
      state.iframeOverrides[existingBase.id] = {
        title,
        category,
        controls,
        description,
        iframe: normalizedIframe,
      };
      writeStorageJson(STORAGE_KEYS.iframeOverrides, state.iframeOverrides);
      const updatedId = existingBase.id;
      closeAddModal();
      renderCatalog();
      launchGame(updatedId);
      return;
    }
  }

  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const id = `custom-${slug || 'game'}-${Date.now().toString(36)}`;

  const newGame = {
    id,
    title,
    category,
    controls,
    description,
    thumbnail: '',
    iframe: normalizedIframe,
    isCustom: true,
    sourceType: 'link',
  };

  state.customGames.push(newGame);
  writeStorageJson(STORAGE_KEYS.customGames, state.customGames);

  closeAddModal();
  setActiveNav('all');
  setActiveCategory('All');
  renderCatalog();
  launchGame(id);
}

function wireEvents() {
  for (const link of els.navLinks) {
    link.addEventListener('click', () => {
      const target = link.getAttribute('data-nav');
      if (target === 'add') {
        openAddModal();
        return;
      }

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
    const playable = all.filter((g) => isGamePlayable(g));
    const source = playable.length > 0 ? playable : all;
    const pool = source.length > 1 ? source.filter((g) => g.id !== state.activeGameId) : source;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) {
      launchGame(pick.id);
    }
  });

  els.playFeaturedBtn?.addEventListener('click', () => {
    const first = getAllGames()[0];
    if (first) {
      launchGame(first.id);
    }
  });

  els.heroAddBtn?.addEventListener('click', () => openAddModal());

  els.heroSpotlight?.addEventListener('click', () => {
    const first = getAllGames()[0];
    if (first) {
      launchGame(first.id);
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

  els.footerAddBtn?.addEventListener('click', () => openAddModal());
  els.addModalClose?.addEventListener('click', closeAddModal);
  els.addCancelBtn?.addEventListener('click', closeAddModal);
  els.addGameForm?.addEventListener('submit', handleAddGameSubmit);

  for (const tab of els.addModeTabs) {
    tab.addEventListener('click', () => {
      const mode = tab.getAttribute('data-add-mode') || 'link';
      setAddModalMode(mode);
    });
  }

  els.gameIframeInput?.addEventListener('input', () => {
    els.addFormError?.classList.add('is-hidden');
    updateLinkPreview();
  });

  els.gameTitleInput?.addEventListener('input', () => {
    state.titleManuallyEdited = Boolean(els.gameTitleInput?.value.trim());
  });

  els.pasteLinkBtn?.addEventListener('click', async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && els.gameIframeInput) {
        els.gameIframeInput.value = text.trim();
        els.addFormError?.classList.add('is-hidden');
        updateLinkPreview();
        els.gameIframeInput.focus();
      }
    } catch {
      if (els.addFormError) {
        els.addFormError.textContent = 'Clipboard paste was blocked by the browser. Press Ctrl+V (or Cmd+V) in the link box.';
        els.addFormError.classList.remove('is-hidden');
      }
      els.gameIframeInput?.focus();
    }
  });

  els.pickWebportFolderBtn?.addEventListener('click', () => {
    els.webportFolderInput?.click();
  });

  els.pickWebportFileBtn?.addEventListener('click', () => {
    els.webportFileInput?.click();
  });

  els.webportChangeBtn?.addEventListener('click', () => {
    resetPendingWebPortUi();
  });

  els.webportFolderInput?.addEventListener('change', async () => {
    const files = Array.from(els.webportFolderInput?.files || []);
    if (files.length > 0) {
      const entries = files.map((file) => ({
        path: file.webkitRelativePath || file.name,
        file,
      }));
      await stagePendingWebPortEntries(entries);
    }
    if (els.webportFolderInput) {
      els.webportFolderInput.value = '';
    }
  });

  els.webportFileInput?.addEventListener('change', async () => {
    const file = els.webportFileInput?.files?.[0];
    if (file) {
      await stagePendingWebPortEntries([{ path: file.name, file }], file.name.replace(/\.html?$/i, ''));
    }
    if (els.webportFileInput) {
      els.webportFileInput.value = '';
    }
  });

  els.webportEntrySelect?.addEventListener('change', () => {
    if (state.pendingWebPort && els.webportEntrySelect) {
      state.pendingWebPort.selectedEntry = els.webportEntrySelect.value;
      if (els.webportFolderStats) {
        const fileLabel =
          state.pendingWebPort.files.length === 1
            ? '1 file'
            : `${state.pendingWebPort.files.length} files`;
        els.webportFolderStats.textContent = `${fileLabel} · ${formatBytes(state.pendingWebPort.totalSize)} · Entry: ${state.pendingWebPort.selectedEntry}`;
      }
    }
  });

  els.webportDropzone?.addEventListener('dragover', (event) => {
    event.preventDefault();
    els.webportDropzone?.classList.add('is-dragover');
  });

  els.webportDropzone?.addEventListener('dragleave', () => {
    els.webportDropzone?.classList.remove('is-dragover');
  });

  els.webportDropzone?.addEventListener('drop', async (event) => {
    event.preventDefault();
    els.webportDropzone?.classList.remove('is-dragover');
    await handleWebPortDrop(event.dataTransfer);
  });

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

  els.addModal?.addEventListener('click', (event) => {
    if (event.target === els.addModal) {
      closeAddModal();
    }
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

  els.footerBgBtn?.addEventListener('click', openBgModal);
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

  window.addEventListener('message', async (event) => {
    if (
      event.origin !== window.location.origin ||
      !event.data ||
      event.data.type !== 'pocketarcade-webport-needs-coi'
    ) {
      return;
    }

    if (window.crossOriginIsolated) {
      return;
    }

    const isTopLevel = window.top === window.self;
    if (isTopLevel) {
      try {
        const alreadyReloaded = window.sessionStorage.getItem('pocketarcade_coi_reloaded_v1') === '1';
        if (!alreadyReloaded) {
          const swReady = await ensureWebPortServiceWorker();
          if (swReady) {
            window.sessionStorage.setItem('pocketarcade_coi_reloaded_v1', '1');
            if (state.activeGameId) {
              window.sessionStorage.setItem('pocketarcade_relaunch_game_v1', state.activeGameId);
            }
            window.location.reload();
            return;
          }
        }
      } catch {
        // Ignore sessionStorage errors
      }
    }

    if (els.playerCoiNotice) {
      els.playerCoiNotice.textContent = isTopLevel
        ? 'This web port requires SharedArrayBuffer (cross-origin isolation). Refresh the page once over HTTPS or localhost so the service worker can enable it.'
        : 'This web port requires SharedArrayBuffer, which browsers restrict inside embedded previews. Open this site in its own standalone browser tab (such as GitHub Pages or the direct app URL) to play it.';
      els.playerCoiNotice.classList.remove('is-hidden');
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
      event.preventDefault();
      els.searchInput?.focus();
    } else if (event.key === 'Escape') {
      if (!els.bgModal?.classList.contains('is-hidden')) {
        closeBgModal();
      } else if (!els.addModal?.classList.contains('is-hidden')) {
        closeAddModal();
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

async function init() {
  if (state.isLowSpec) {
    document.documentElement.classList.add('low-spec');
    if (els.spotlightImg) {
      els.spotlightImg.decoding = 'async';
    }
  }
  hydrateLocalState();
  wireEvents();
  hydrateCustomBackground();
  ensureWebPortServiceWorker();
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

  try {
    const pendingRelaunchId = window.sessionStorage.getItem('pocketarcade_relaunch_game_v1');
    if (pendingRelaunchId) {
      window.sessionStorage.removeItem('pocketarcade_relaunch_game_v1');
      if (getGameById(pendingRelaunchId)) {
        launchGame(pendingRelaunchId);
      }
    }
  } catch {
    // Ignore sessionStorage errors
  }
}

init();
