import modelHashes from '../../modelHashes.json';
import { SHA256_PATTERN, toHex, verifyModel, type Digest } from '../modelIntegrity';

const bytes = new Uint8Array([1, 2, 3, 4]);
/** Un «hash» de mentira, fijo, para no depender de `crypto.subtle` en la prueba. */
const fakeDigest = (hex: string): Digest => async () => new Uint8Array(hex.match(/../g)!.map((pair) => parseInt(pair, 16))).buffer;
const HASH = 'ab'.repeat(32);

describe('modelIntegrity', () => {
  it('pasa a hexadecimal con ceros a la izquierda', () => {
    expect(toHex(new Uint8Array([0, 1, 15, 16, 255]))).toBe('00010f10ff');
    expect(toHex(new Uint8Array([0, 255]).buffer)).toBe('00ff');
  });

  it('los hashes guardados tienen forma de SHA-256', () => {
    expect(modelHashes.full).toMatch(SHA256_PATTERN);
    expect(modelHashes.lite).toMatch(SHA256_PATTERN);
    expect(modelHashes.full).not.toBe(modelHashes.lite);
  });

  it('devuelve los bytes si el hash coincide, sin fijarse en mayúsculas', async () => {
    await expect(verifyModel(bytes, HASH, fakeDigest(HASH))).resolves.toBe(bytes);
    await expect(verifyModel(bytes, HASH.toUpperCase(), fakeDigest(HASH))).resolves.toBe(bytes);
  });

  it('rechaza un modelo con otro hash', async () => {
    await expect(verifyModel(bytes, HASH, fakeDigest('cd'.repeat(32)))).rejects.toThrow('no es el esperado');
  });

  it('rechaza un hash esperado que no tiene forma de SHA-256', async () => {
    await expect(verifyModel(bytes, 'corto', fakeDigest(HASH))).rejects.toThrow('Falta el hash');
  });
});
