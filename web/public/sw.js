// PostureFix web: modo sin conexión. La versión se pone al compilar (__VERSION__).
const VERSION = '__VERSION__';
const CACHE = `posturefix-web-${VERSION}`;
// Lo mínimo para abrir la app; el modelo y el WASM pesan mucho y se guardan al usarlos.
const SHELL = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'icon.png'];
// Lo que no cambia entre versiones: se sirve de la copia guardada si existe.
const PESADO = /\/(models|wasm|sounds)\//;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('posturefix-web-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (PESADO.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
      )
    );
    return;
  }

  // El resto: primero la red (para tener siempre lo último) y, sin conexión, la copia.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request).then((hit) => hit || caches.match('index.html')))
  );
});
