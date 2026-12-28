/**
 * Comprobación de integridad de los modelos de MediaPipe. El modelo que va con
 * la app lo verifica la compilación; este módulo es para el que se baja del CDN
 * cuando falta el local: no se usa si su SHA-256 no es el esperado.
 */

export const SHA256_PATTERN = /^[0-9a-f]{64}$/i;

export function toHex(bytes: ArrayBuffer | Uint8Array): string {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let out = '';
  for (let i = 0; i < view.length; i++) out += view[i].toString(16).padStart(2, '0');
  return out;
}

export type Digest = (data: Uint8Array) => Promise<ArrayBuffer>;

/** Calcula el SHA-256 con la API del navegador; falla en contextos no seguros. */
export const browserDigest: Digest = async (data) => {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error('Este navegador no puede comprobar el modelo (hace falta https o localhost)');
  // Copia a un ArrayBuffer propio: `digest` no acepta vistas sobre memoria compartida.
  return subtle.digest('SHA-256', data.slice().buffer);
};

/** Devuelve los bytes si su hash coincide con el esperado; si no, lanza un error. */
export async function verifyModel(bytes: Uint8Array, expected: string, digest: Digest = browserDigest): Promise<Uint8Array> {
  if (!SHA256_PATTERN.test(expected)) throw new Error('Falta el hash del modelo');
  const actual = toHex(await digest(bytes));
  if (actual !== expected.toLowerCase()) {
    throw new Error('El modelo descargado no es el esperado; no se usa');
  }
  return bytes;
}
