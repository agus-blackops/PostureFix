/**
 * Versión instalable y sin conexión (2.2). El service worker solo se registra
 * en https y en localhost: dentro de la app de escritorio (`app://`) no hace
 * falta, porque los archivos ya están en el equipo.
 */
export function canRegisterServiceWorker(protocol: string, hostname: string, hasApi: boolean): boolean {
  if (!hasApi) return false;
  if (protocol === 'https:') return true;
  return protocol === 'http:' && (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]');
}

export function registerServiceWorker(): void {
  if (typeof navigator === 'undefined' || typeof location === 'undefined') return;
  if (!canRegisterServiceWorker(location.protocol, location.hostname, 'serviceWorker' in navigator)) return;
  // Tras cargar la página, para no competir con el arranque.
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {
      // Sin service worker la app sigue funcionando; solo no hay modo sin conexión.
    });
  });
}
