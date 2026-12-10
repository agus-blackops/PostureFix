/**
 * Comprobaciones de seguridad del envoltorio de escritorio, separadas de
 * `main.js` para poder probarlas sin Electron.
 */
const path = require('node:path');

/** Solo se abren en el navegador enlaces https; nada de `file:`, `smb:` ni esquemas propios. */
function isSafeExternalUrl(raw) {
  try {
    const url = new URL(String(raw));
    return url.protocol === 'https:' && url.hostname.length > 0;
  } catch {
    return false;
  }
}

/** Las páginas de la propia app se sirven por `app://posturefix/…`. */
function isOwnUrl(raw) {
  try {
    const url = new URL(String(raw));
    return url.protocol === 'app:' && url.hostname === 'posturefix';
  } catch {
    return false;
  }
}

/**
 * Ruta del archivo de `dist` que pide una URL `app://`, o `null` si se sale
 * de la carpeta. Compara con `path.relative`, no con `startsWith`: así
 * `web/dist-otro/` no cuela como si fuera `web/dist/`.
 */
function resolveInDist(dist, pathname) {
  let relative;
  try {
    relative = pathname === '/' || pathname === '' ? 'index.html' : decodeURIComponent(pathname.slice(1));
  } catch {
    return null;
  }
  if (relative.includes('\0')) return null;
  const filePath = path.resolve(dist, relative);
  const inside = path.relative(path.resolve(dist), filePath);
  if (inside === '' || inside.startsWith('..') || path.isAbsolute(inside)) return null;
  return filePath;
}

/**
 * Datos que manda una segunda copia al abrirse. Solo se acepta una versión
 * con forma de versión y un ejecutable que exista, con ruta absoluta y cuyo
 * nombre sea de PostureFix: otro proceso no puede hacer que la app relance
 * cualquier programa.
 */
function validSecondInstance(data, exists) {
  if (!data || typeof data !== 'object') return null;
  const { version, execPath } = data;
  if (typeof version !== 'string' || !/^[0-9][0-9A-Za-z.-]{0,30}$/.test(version)) return null;
  if (typeof execPath !== 'string' || !path.isAbsolute(execPath)) return null;
  if (!/posturefix/i.test(path.basename(execPath))) return null;
  if (!exists(execPath)) return null;
  return { version, execPath };
}

module.exports = { isSafeExternalUrl, isOwnUrl, resolveInDist, validSecondInstance };
