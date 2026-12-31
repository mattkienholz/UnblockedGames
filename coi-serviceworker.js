  self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.cache === 'only-if-cached' && request.mode !== 'same-origin') {
      return;
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return;
    }
    // Let other same-origin repos (like /san-andreas/) handle their own service worker cleanly
    const scopePath = new URL(self.registration.scope).pathname;
    const reqPath = new URL(request.url).pathname;
    if (new URL(request.url).origin === self.location.origin && !reqPath.startsWith(scopePath)) {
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
