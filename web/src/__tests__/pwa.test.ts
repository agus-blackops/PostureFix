import { canRegisterServiceWorker } from '../pwa';

describe('pwa', () => {
  it('se registra en https y en localhost', () => {
    expect(canRegisterServiceWorker('https:', 'agus-blackops.github.io', true)).toBe(true);
    expect(canRegisterServiceWorker('http:', 'localhost', true)).toBe(true);
    expect(canRegisterServiceWorker('http:', '127.0.0.1', true)).toBe(true);
  });

  it('no se registra en http de verdad, en la app de escritorio ni sin la API', () => {
    expect(canRegisterServiceWorker('http:', 'ejemplo.com', true)).toBe(false);
    expect(canRegisterServiceWorker('app:', 'posturefix', true)).toBe(false);
    expect(canRegisterServiceWorker('file:', '', true)).toBe(false);
    expect(canRegisterServiceWorker('https:', 'ejemplo.com', false)).toBe(false);
  });
});
