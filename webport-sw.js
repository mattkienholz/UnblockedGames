const WEBPORT_DB_NAME = 'pocketarcade_webports_db_v1';
const WEBPORT_STORE_NAME = 'files';
const WEBPORT_PREFIX = '/__custom-webports__/';

const MIME_BY_EXT = {
  html: 'text/html; charset=utf-8',
  htm: 'text/html; charset=utf-8',
  js: 'application/javascript; charset=utf-8',
  mjs: 'application/javascript; charset=utf-8',
  cjs: 'application/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  json: 'application/json; charset=utf-8',
  map: 'application/json; charset=utf-8',
  xml: 'application/xml; charset=utf-8',
  tmx: 'application/xml; charset=utf-8',
  tmj: 'application/json; charset=utf-8',
  txt: 'text/plain; charset=utf-8',
  csv: 'text/csv; charset=utf-8',
  wasm: 'application/wasm',
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
  bmp: 'image/bmp',
  ico: 'image/x-icon',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  oga: 'audio/ogg',
  opus: 'audio/opus',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  flac: 'audio/flac',
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  webm: 'video/webm',
  ogv: 'video/ogg',
  mov: 'video/quicktime',
  woff: 'font/woff',
  woff2: 'font/woff2',
  ttf: 'font/ttf',
  otf: 'font/otf',
  eot: 'application/vnd.ms-fontobject',
  swf: 'application/x-shockwave-flash',
  data: 'application/octet-stream',
  pck: 'application/octet-stream',
  bin: 'application/octet-stream',
  win: 'application/octet-stream',
  unx: 'application/octet-stream',
  ios: 'application/octet-stream',
  droid: 'application/octet-stream',
  wad: 'application/octet-stream',
  mem: 'application/octet-stream',
  unityweb: 'application/octet-stream',
  glb: 'model/gltf-binary',
  gltf: 'model/gltf+json',
};

const WEBPORT_HTML_GUARD_SCRIPT = `<script>(function(){
  try {
    if ('serviceWorker' in navigator && navigator.serviceWorker && typeof navigator.serviceWorker.register === 'function') {
      var dummyReg = {
        scope: location.href,
        active: { state: 'activated', postMessage: function(){} },
        installing: null,
        waiting: null,
        update: function(){ return Promise.resolve(); },
        unregister: function(){ return Promise.resolve(true); },
        addEventListener: function(){},
        removeEventListener: function(){}
      };
      navigator.serviceWorker.register = function(scriptUrl) {
        try {
          if (!window.crossOriginIsolated) {
            window.parent.postMessage({ type: 'pocketarcade-webport-needs-coi', scriptUrl: String(scriptUrl || '') }, location.origin);
          }
        } catch (e) {}
        return Promise.resolve(dummyReg);
      };
    }
  } catch (e) {}
})();</script>`;

function openWebPortDb() {
  return new Promise((resolve, reject) => {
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

function normalizeRelativePath(rawPath) {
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

function getHeadersForPath(path, storedType) {
  const lower = path.toLowerCase();
  const headers = {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Embedder-Policy': 'credentialless',
    'Cross-Origin-Resource-Policy': 'same-origin',
  };

  let effectiveName = lower;
  if (lower.endsWith('.gz')) {
    headers['Content-Encoding'] = 'gzip';
    effectiveName = lower.slice(0, -3);
  } else if (lower.endsWith('.br')) {
    headers['Content-Encoding'] = 'br';
    effectiveName = lower.slice(0, -3);
  }

  const dotIdx = effectiveName.lastIndexOf('.');
  const ext = dotIdx >= 0 ? effectiveName.slice(dotIdx + 1) : '';
  const mime = MIME_BY_EXT[ext] || storedType || 'application/octet-stream';
  headers['Content-Type'] = mime;
  return headers;
}

async function lookupPortFile(portId, filePath) {
  const db = await openWebPortDb();
  try {
    const exactKey = `${portId}/${filePath}`;
    const exact = await new Promise((resolve, reject) => {
      const tx = db.transaction(WEBPORT_STORE_NAME, 'readonly');
      const req = tx.objectStore(WEBPORT_STORE_NAME).get(exactKey);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    if (exact) {
      return exact;
    }

    // Case-insensitive fallback for web ports with mixed-case asset paths
    const lowerTarget = filePath.toLowerCase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(WEBPORT_STORE_NAME, 'readonly');
      const index = tx.objectStore(WEBPORT_STORE_NAME).index('by_port');
      const cursorReq = index.openCursor(IDBKeyRange.only(portId));
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (!cursor) {
          resolve(null);
          return;
        }
        const record = cursor.value;
        if (record && typeof record.path === 'string' && record.path.toLowerCase() === lowerTarget) {
          resolve(record);
          return;
        }
        cursor.continue();
      };
      cursorReq.onerror = () => reject(cursor.error);
    });
  } finally {
    db.close();
  }
}

function injectGuardIntoHtml(htmlText) {
  if (/<head(\s[^>]*)?>/i.test(htmlText)) {
    return htmlText.replace(/<head(\s[^>]*)?>/i, (match) => `${match}\n${WEBPORT_HTML_GUARD_SCRIPT}`);
  }
  if (/<html(\s[^>]*)?>/i.test(htmlText)) {
    return htmlText.replace(/<html(\s[^>]*)?>/i, (match) => `${match}\n<head>${WEBPORT_HTML_GUARD_SCRIPT}</head>`);
  }
  return `${WEBPORT_HTML_GUARD_SCRIPT}\n${htmlText}`;
}

async function buildFileResponse(record, normalizedPath, request) {
  const actualPath = record.path || normalizedPath;
  const headers = getHeadersForPath(actualPath, record.type || record.blob.type);
  const isHtml =
    !headers['Content-Encoding'] &&
    (actualPath.toLowerCase().endsWith('.html') || actualPath.toLowerCase().endsWith('.htm'));

  if (isHtml) {
    const rawHtml = await record.blob.text();
    const guardedHtml = injectGuardIntoHtml(rawHtml);
    return new Response(guardedHtml, { status: 200, headers });
  }

  const rangeHeader = request ? request.headers.get('range') : null;
  if (rangeHeader && !headers['Content-Encoding'] && record.blob && typeof record.blob.size === 'number') {
    const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
    if (match) {
      const total = record.blob.size;
      let start = match[1] ? parseInt(match[1], 10) : 0;
      let end = match[2] ? parseInt(match[2], 10) : total - 1;
      if (!match[1] && match[2]) {
        start = Math.max(0, total - parseInt(match[2], 10));
        end = total - 1;
      }
      if (Number.isFinite(start) && Number.isFinite(end) && start <= end && start < total) {
        end = Math.min(end, total - 1);
        const sliced = record.blob.slice(start, end + 1);
        headers['Content-Range'] = `bytes ${start}-${end}/${total}`;
        headers['Accept-Ranges'] = 'bytes';
        headers['Content-Length'] = String(end - start + 1);
        return new Response(sliced, { status: 206, headers });
      }
    }
  }

  headers['Accept-Ranges'] = 'bytes';
  if (record.blob && typeof record.blob.size === 'number') {
    headers['Content-Length'] = String(record.blob.size);
  }
  return new Response(record.blob, { status: 200, headers });
}

function parsePortContextFromUrl(urlString) {
  try {
    const parsed = new URL(urlString);
    const idx = parsed.pathname.indexOf(WEBPORT_PREFIX);
    if (idx === -1) {
      return null;
    }
    const tail = parsed.pathname.slice(idx + WEBPORT_PREFIX.length);
    const slashIdx = tail.indexOf('/');
    const rawPortId = slashIdx === -1 ? tail : tail.slice(0, slashIdx);
    const portId = decodeURIComponent(rawPortId);
    if (!/^[a-z0-9_-]+$/i.test(portId)) {
      return null;
    }
    const rest = slashIdx === -1 ? '' : decodeURIComponent(tail.slice(slashIdx + 1));
    const lastSlash = rest.lastIndexOf('/');
    const entryDir = lastSlash >= 0 ? rest.slice(0, lastSlash) : '';
    return { portId, entryDir };
  } catch {
    return null;
  }
}

async function handleWebPortRequest(requestUrl, request) {
  const prefixIndex = requestUrl.pathname.indexOf(WEBPORT_PREFIX);
  if (prefixIndex === -1) {
    return new Response('Not found', { status: 404 });
  }

  const tail = requestUrl.pathname.slice(prefixIndex + WEBPORT_PREFIX.length);
  if (tail === '__probe__' || tail === '__probe__/') {
    return new Response(
      '<!doctype html><meta charset="utf-8"><script>try{parent.postMessage({type:"pocketarcade-sw-probe",ok:true,isolated:Boolean(window.crossOriginIsolated)},location.origin);}catch(e){}</script>',
      {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'Cross-Origin-Opener-Policy': 'same-origin',
          'Cross-Origin-Embedder-Policy': 'credentialless',
          'Cross-Origin-Resource-Policy': 'same-origin',
        },
      }
    );
  }

  const slashIdx = tail.indexOf('/');
  const rawPortId = slashIdx === -1 ? tail : tail.slice(0, slashIdx);
  const rawFilePath = slashIdx === -1 ? 'index.html' : tail.slice(slashIdx + 1);

  let portId = '';
  let decodedPath = '';
  try {
    portId = decodeURIComponent(rawPortId);
    decodedPath = decodeURIComponent(rawFilePath);
  } catch {
    return new Response('Invalid path', { status: 400 });
  }

  if (!/^[a-z0-9_-]+$/i.test(portId)) {
    return new Response('Invalid port id', { status: 400 });
  }

  let normalizedPath = normalizeRelativePath(decodedPath);
  if (normalizedPath === null) {
    return new Response('Forbidden path', { status: 403 });
  }
  if (!normalizedPath || decodedPath.endsWith('/')) {
    normalizedPath = normalizedPath ? `${normalizedPath}/index.html` : 'index.html';
  }

  try {
    let record = await lookupPortFile(portId, normalizedPath);
    if (!record && !normalizedPath.endsWith('/index.html') && !normalizedPath.includes('.')) {
      record = await lookupPortFile(portId, `${normalizedPath}/index.html`);
    }

    if (!record || !record.blob) {
      return new Response('File not found in web port', {
        status: 404,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }

    return await buildFileResponse(record, normalizedPath, request);
  } catch {
    return new Response('Could not read web port file', {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
}

async function handleRootRelativeWebPortFallback(event, requestUrl) {
  try {
    const client = event.clientId ? await self.clients.get(event.clientId) : null;
    const ctx = client ? parsePortContextFromUrl(client.url) : null;
    if (!ctx) {
      return fetch(event.request);
    }

    const scopePath = new URL(self.registration.scope).pathname;
    let rawRel = requestUrl.pathname;
    if (scopePath !== '/' && rawRel.startsWith(scopePath)) {
      rawRel = rawRel.slice(scopePath.length);
    }
    let decodedRel = rawRel;
    try {
      decodedRel = decodeURIComponent(rawRel);
    } catch {
      // Keep raw path
    }

    const normalized = normalizeRelativePath(decodedRel);
    if (normalized) {
      let record = await lookupPortFile(ctx.portId, normalized);
      if (!record && ctx.entryDir) {
        record = await lookupPortFile(ctx.portId, `${ctx.entryDir}/${normalized}`);
      }
      if (record && record.blob) {
        return await buildFileResponse(record, normalized, event.request);
      }
    }
  } catch {
    // Fall through to network
  }

  return fetch(event.request);
}

async function handleIsolatedNavigation(request) {
  const response = await fetch(request);
  if (
    !response ||
    response.status === 0 ||
    response.type === 'opaqueredirect' ||
    (response.status >= 300 && response.status < 400)
  ) {
    return response;
  }

  const headers = new Headers(response.headers);
  headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  headers.set('Cross-Origin-Embedder-Policy', 'credentialless');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.cache === 'only-if-cached' && req.mode !== 'same-origin') {
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return;
  }
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (url.pathname.includes(WEBPORT_PREFIX)) {
    event.respondWith(handleWebPortRequest(url, req));
    return;
  }

  if (req.mode === 'navigate') {
    event.respondWith(handleIsolatedNavigation(req));
    return;
  }

  if (event.clientId) {
    event.respondWith(handleRootRelativeWebPortFallback(event, url));
  }
});
