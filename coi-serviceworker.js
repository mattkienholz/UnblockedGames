/*! coi-serviceworker - enables Cross-Origin Isolation (SharedArrayBuffer) on static hosts like GitHub Pages */
/*
 * Serves Cross-Origin-Opener-Policy: same-origin and
 * Cross-Origin-Embedder-Policy: credentialless via Service Worker so
 * WebAssembly games that require SharedArrayBuffer (e.g. GTA: San Andreas,
 * Sunky Schoolhouse) work when embedded in same-origin iframes.
 */
if (typeof window === 'undefined') {
  self.addEventListener('install', () => {
    self.skipWaiting();
  });

  self.addEventListener('activate', (event) => {
    event.waitUntil(self.clients.claim());
  });

  self.addEventListener('message', (event) => {
    if (!event.data) {
      return;
    }
    if (event.data.type === 'deregister') {
      self.registration
        .unregister()
        .then(() => self.clients.matchAll())
        .then((clients) => {
          clients.forEach((client) => client.navigate(client.url));
        })
        .catch(() => {});
    }
  });

  self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.cache === 'only-if-cached' && request.mode !== 'same-origin') {
      return;
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return;
    }

    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.status === 0 || response.type === 'opaqueredirect') {
            return response;
          }

          const newHeaders = new Headers(response.headers);
          newHeaders.set('Cross-Origin-Embedder-Policy', 'credentialless');
          newHeaders.set('Cross-Origin-Opener-Policy', 'same-origin');
          newHeaders.set('Cross-Origin-Resource-Policy', 'cross-origin');

          const isNullBody =
            response.status === 101 ||
            response.status === 204 ||
            response.status === 205 ||
            response.status === 304;

          return new Response(isNullBody ? null : response.body, {
            status: response.status,
            statusText: response.statusText,
            headers: newHeaders,
          });
        })
        .catch(() => fetch(request))
    );
  });
} else {
  (function () {
    const RELOAD_KEY = 'pocketarcade_coi_reloaded_v1';

    if (window.crossOriginIsolated) {
      try {
        window.sessionStorage.removeItem(RELOAD_KEY);
      } catch {
        // Ignore sessionStorage errors
      }
      return;
    }

    if (!window.isSecureContext || !('serviceWorker' in navigator)) {
      return;
    }

    // Avoid reload loops if this page is embedded inside a cross-origin wrapper iframe
    let isTopLevel = true;
    try {
      isTopLevel = window.self === window.top;
    } catch {
      isTopLevel = false;
    }
    if (!isTopLevel) {
      return;
    }

    const scriptSrc = document.currentScript?.src || './coi-serviceworker.js';
    const scopeUrl = new URL('./', scriptSrc).href;

    const reloadOnce = () => {
      try {
        if (window.sessionStorage.getItem(RELOAD_KEY) === '1') {
          return;
        }
        window.sessionStorage.setItem(RELOAD_KEY, '1');
      } catch {
        return;
      }
      window.location.reload();
    };

    navigator.serviceWorker
      .register(scriptSrc, { scope: scopeUrl })
      .then((registration) => {
        if (registration.active && !navigator.serviceWorker.controller) {
          reloadOnce();
          return;
        }

        const watchWorker = (worker) => {
          if (!worker) {
            return;
          }
          if (worker.state === 'activated' && !navigator.serviceWorker.controller) {
            reloadOnce();
            return;
          }
          worker.addEventListener('statechange', () => {
            if (worker.state === 'activated') {
              reloadOnce();
            }
          });
        };

        watchWorker(registration.installing || registration.waiting);
        registration.addEventListener('updatefound', () => {
          watchWorker(registration.installing);
        });
      })
      .catch(() => {
        // Service worker registration blocked (e.g. private browsing / restricted policy)
      });
  })();
}
