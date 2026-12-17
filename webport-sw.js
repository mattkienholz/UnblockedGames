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
  unityweb: 'application/octet-stream',
  glb: 'model/gltf-binary',
  gltf: 'model/gltf+json',
};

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
      cursorReq.onerror = () => reject(cursorReq.error);
    });
  } finally {
    db.close();
  }
}

async function handleWebPortRequest(requestUrl) {
  const prefixIndex = requestUrl.pathname.indexOf(WEBPORT_PREFIX);
  if (prefixIndex === -1) {
    return new Response('Not found', { status: 404 });
  }

  const tail = requestUrl.pathname.slice(prefixIndex + WEBPORT_PREFIX.length);
  if (tail === '__probe__' || tail === '__probe__/') {
    return new Response(
      '<!doctype html><meta charset="utf-8"><script>try{parent.postMessage({type:"pocketarcade-sw-probe",ok:true},location.origin);}catch(e){}</script>',
      {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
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

    const headers = getHeadersForPath(record.path || normalizedPath, record.type || record.blob.type);
    return new Response(record.blob, { status: 200, headers });
  } catch {
    return new Response('Could not read web port file', {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
}

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return;
  }
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    return;
  }
  if (!url.pathname.includes(WEBPORT_PREFIX)) {
    return;
  }
  event.respondWith(handleWebPortRequest(url));
});
