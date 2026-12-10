const path = require('node:path');
const { isOwnUrl, isSafeExternalUrl, resolveInDist, validSecondInstance } = require('../security');

const DIST = path.resolve('/app/web/dist');

describe('desktop/security', () => {
  describe('isSafeExternalUrl', () => {
    it('acepta https y rechaza lo demás', () => {
      expect(isSafeExternalUrl('https://github.com/agus-blackops/PostureFix')).toBe(true);
      expect(isSafeExternalUrl('http://example.com')).toBe(false);
      expect(isSafeExternalUrl('file:///etc/passwd')).toBe(false);
      expect(isSafeExternalUrl('smb://servidor/recurso')).toBe(false);
      expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false);
      expect(isSafeExternalUrl('ms-msdt:/id PCWDiagnostic')).toBe(false);
      expect(isSafeExternalUrl('app://posturefix/index.html')).toBe(false);
    });

    it('rechaza lo que no es una URL', () => {
      expect(isSafeExternalUrl('')).toBe(false);
      expect(isSafeExternalUrl('no es una url')).toBe(false);
      expect(isSafeExternalUrl(undefined)).toBe(false);
      expect(isSafeExternalUrl(null)).toBe(false);
    });
  });

  describe('isOwnUrl', () => {
    it('solo es la propia app con su host', () => {
      expect(isOwnUrl('app://posturefix/index.html')).toBe(true);
      expect(isOwnUrl('app://posturefix')).toBe(true);
      expect(isOwnUrl('app://otro/index.html')).toBe(false);
      expect(isOwnUrl('https://posturefix/index.html')).toBe(false);
      expect(isOwnUrl('')).toBe(false);
    });
  });

  describe('resolveInDist', () => {
    it('la raíz es index.html y los archivos de dentro se resuelven', () => {
      expect(resolveInDist(DIST, '/')).toBe(path.join(DIST, 'index.html'));
      expect(resolveInDist(DIST, '')).toBe(path.join(DIST, 'index.html'));
      expect(resolveInDist(DIST, '/models/pose_landmarker_lite.task')).toBe(path.join(DIST, 'models', 'pose_landmarker_lite.task'));
    });

    it('no deja salir de la carpeta, ni con ../ ni codificado', () => {
      expect(resolveInDist(DIST, '/../secreto.txt')).toBeNull();
      expect(resolveInDist(DIST, '/..%2F..%2Fetc/passwd')).toBeNull();
      expect(resolveInDist(DIST, '/%2e%2e/%2e%2e/etc/passwd')).toBeNull();
      expect(resolveInDist(DIST, '/a/../../b')).toBeNull();
    });

    it('una carpeta hermana con el mismo prefijo no cuela', () => {
      expect(resolveInDist(DIST, '/../dist-otro/index.html')).toBeNull();
    });

    it('rechaza rutas mal codificadas y bytes nulos', () => {
      expect(resolveInDist(DIST, '/%E0%A4%A')).toBeNull();
      expect(resolveInDist(DIST, '/index.html%00.png')).toBeNull();
    });
  });

  describe('validSecondInstance', () => {
    const exists = () => true;
    const exe = path.resolve('/opt/PostureFix/PostureFix-portable-2.2.0.exe');

    it('acepta una versión y un ejecutable de PostureFix que existe', () => {
      expect(validSecondInstance({ version: '2.2.0', execPath: exe }, exists)).toEqual({ version: '2.2.0', execPath: exe });
    });

    it('rechaza un ejecutable que no se llama PostureFix', () => {
      expect(validSecondInstance({ version: '2.2.0', execPath: path.resolve('/usr/bin/calc') }, exists)).toBeNull();
      expect(validSecondInstance({ version: '2.2.0', execPath: path.resolve('/tmp/posturefix/evil.sh') }, exists)).toBeNull();
    });

    it('rechaza rutas relativas, que no existen o versiones raras', () => {
      expect(validSecondInstance({ version: '2.2.0', execPath: 'PostureFix.exe' }, exists)).toBeNull();
      expect(validSecondInstance({ version: '2.2.0', execPath: exe }, () => false)).toBeNull();
      expect(validSecondInstance({ version: '2.2.0; rm -rf /', execPath: exe }, exists)).toBeNull();
      expect(validSecondInstance({ version: 220, execPath: exe }, exists)).toBeNull();
      expect(validSecondInstance(null, exists)).toBeNull();
      expect(validSecondInstance('hola', exists)).toBeNull();
    });
  });
});
