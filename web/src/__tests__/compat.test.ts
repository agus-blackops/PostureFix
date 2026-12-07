import { assessCompat, browserInfo, inAppBrowser, type CompatEnv } from '../compat';

const UA = {
  chrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  oldChrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.0.0 Safari/537.36',
  edge: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0',
  firefox: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0',
  safari: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
  oldSafari: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_8 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.2 Mobile/15E148 Safari/604.1',
  instagram: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21F90 Instagram 330.0.0.0',
  samsung: 'Mozilla/5.0 (Linux; Android 14; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36',
  electron: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) PostureFix/2.2.0 Chrome/130.0.0.0 Electron/33.0.0 Safari/537.36',
};

const ok = (userAgent: string, patch: Partial<CompatEnv> = {}): CompatEnv => ({
  secureContext: true,
  hasGetUserMedia: true,
  hasWebAssembly: true,
  hasWebGL: true,
  userAgent,
  ...patch,
});

describe('compat', () => {
  it('reconoce los navegadores y su versión', () => {
    expect(browserInfo(UA.chrome)).toEqual({ name: 'Chrome', major: 126 });
    expect(browserInfo(UA.edge)).toEqual({ name: 'Edge', major: 126 });
    expect(browserInfo(UA.firefox)).toEqual({ name: 'Firefox', major: 128 });
    expect(browserInfo(UA.safari)).toEqual({ name: 'Safari', major: 17 });
    expect(browserInfo(UA.samsung)).toEqual({ name: 'Samsung Internet', major: 25 });
    expect(browserInfo(UA.electron).name).toBe('la app de escritorio');
    expect(browserInfo('curl/8').name).toBe('este navegador');
  });

  it('un navegador actual con todo no da ningún problema', () => {
    for (const ua of [UA.chrome, UA.edge, UA.firefox, UA.safari, UA.samsung, UA.electron]) {
      const report = assessCompat(ok(ua));
      expect(report.blockers).toEqual([]);
      expect(report.warnings).toEqual([]);
    }
  });

  it('en una página sin conexión segura, dice que hace falta https', () => {
    const report = assessCompat(ok(UA.chrome, { secureContext: false, hasGetUserMedia: false }));
    expect(report.blockers).toHaveLength(1);
    expect(report.blockers[0].text).toContain('https://');
  });

  it('el navegador de otra aplicación pide abrirlo en el navegador de verdad', () => {
    expect(inAppBrowser(UA.instagram)).not.toBeNull();
    expect(inAppBrowser(UA.chrome)).toBeNull();
    const report = assessCompat(ok(UA.instagram, { hasGetUserMedia: false }));
    expect(report.blockers[0].title).toBe('Ábrelo en tu navegador');
  });

  it('sin acceso a la cámara en un contexto seguro, nombra el navegador', () => {
    const report = assessCompat(ok(UA.firefox, { hasGetUserMedia: false }));
    expect(report.blockers[0].title).toContain('no deja usar la cámara');
    expect(report.blockers[0].text).toContain('Firefox');
  });

  it('sin WebAssembly no se puede seguir', () => {
    const report = assessCompat(ok(UA.chrome, { hasWebAssembly: false }));
    expect(report.blockers.map((problem) => problem.title)).toContain('Falta WebAssembly');
  });

  it('sin WebGL avisa pero no bloquea', () => {
    const report = assessCompat(ok(UA.chrome, { hasWebGL: false }));
    expect(report.blockers).toEqual([]);
    expect(report.warnings[0]).toContain('procesador');
  });

  it('avisa de navegadores antiguos sin bloquearlos', () => {
    expect(assessCompat(ok(UA.oldChrome)).warnings[0]).toContain('Chrome 90');
    expect(assessCompat(ok(UA.oldSafari)).warnings[0]).toContain('Safari 14');
    expect(assessCompat(ok(UA.oldChrome)).blockers).toEqual([]);
  });

  it('acumula varios problemas a la vez', () => {
    const report = assessCompat(ok(UA.chrome, { hasWebAssembly: false, secureContext: false, hasGetUserMedia: false, hasWebGL: false }));
    expect(report.blockers).toHaveLength(2);
    expect(report.warnings).toHaveLength(1);
  });
});
