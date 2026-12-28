import {
  DEFAULT_AUTO_CALIBRATION as CONFIG,
  autoCalibrationProgress,
  autoCalibrationStep,
  createAutoCalibration,
  type AutoCalibrationState,
} from '../autoCalibration';
import { angleBetweenDeg, type Vector3 } from '../orientation';

const DT = 50;
/** Gravedad girada `deg` grados desde «boca arriba» en la mano. */
const at = (deg: number): Vector3 => ({ x: 0, y: Math.sin((deg * Math.PI) / 180), z: Math.cos((deg * Math.PI) / 180) });
const HAND = at(20);
const POCKET = at(95);

function feed(
  state: AutoCalibrationState,
  ms: number,
  gravity: Vector3 | ((t: number) => Vector3),
  extra: { trusted?: boolean; moving?: boolean } = {}
): AutoCalibrationState {
  let next = state;
  for (let t = 0; t < ms; t += DT) {
    next = autoCalibrationStep(next, {
      gravity: typeof gravity === 'function' ? gravity(t) : gravity,
      trusted: extra.trusted ?? true,
      moving: extra.moving ?? false,
      dtMs: DT,
    });
  }
  return next;
}

const FULL = CONFIG.settleMs + CONFIG.learnMs + 500;

describe('autoCalibration', () => {
  it('aprende la postura del bolsillo, no la de la mano', () => {
    let state = feed(createAutoCalibration(), 4000, HAND);
    expect(state.phase).toBe('placing');
    state = feed(state, 1000, POCKET, { trusted: false, moving: true });
    state = feed(state, FULL, POCKET);
    expect(state.phase).toBe('done');
    expect(angleBetweenDeg(state.result!.baseline, POCKET)).toBeLessThan(0.5);
    expect(state.result!.spreadDeg).toBeLessThan(1);
  });

  it('en la mano no aprende aunque esté quieta', () => {
    expect(feed(createAutoCalibration(), CONFIG.assumePlacedMs - 1000, HAND).phase).toBe('placing');
  });

  it('si el móvil ya estaba colocado, no se queda esperando para siempre', () => {
    expect(feed(createAutoCalibration(), CONFIG.assumePlacedMs + FULL, HAND).phase).toBe('done');
  });

  it('al reaprender empieza en cuanto se queda quieto', () => {
    const state = feed(createAutoCalibration(true), FULL, POCKET);
    expect(state.phase).toBe('done');
    expect(state.elapsedMs).toBeLessThan(CONFIG.assumePlacedMs);
  });

  it('acomodarse a mitad empieza de nuevo y se queda con la postura final', () => {
    let state = feed(createAutoCalibration(true), CONFIG.settleMs + 3000, at(95));
    expect(state.phase).toBe('learning');
    state = feed(state, 200, at(75));
    expect(state.phase).toBe('placing');
    expect(state.restarts).toBe(1);
    state = feed(state, FULL, at(75));
    expect(state.phase).toBe('done');
    expect(angleBetweenDeg(state.result!.baseline, at(75))).toBeLessThan(0.5);
  });

  it('respirar o temblar un poco no la interrumpe', () => {
    const state = feed(createAutoCalibration(true), FULL, (t) => at(95 + 2 * Math.sin(t / 600)));
    expect(state.phase).toBe('done');
    expect(state.restarts).toBe(0);
    expect(angleBetweenDeg(state.result!.baseline, at(95))).toBeLessThan(3);
  });

  it('caminando no aprende nada', () => {
    const state = feed(createAutoCalibration(true), 30_000, POCKET, { moving: true });
    expect(state.phase).toBe('placing');
    expect(state.samples).toEqual([]);
  });

  it('un meneo corto mientras aprende se salta sin contar tiempo', () => {
    const learning = feed(createAutoCalibration(true), CONFIG.settleMs + 2000, POCKET);
    const shaken = feed(learning, 500, HAND, { trusted: false });
    expect(shaken.phase).toBe('learning');
    expect(shaken.learnedMs).toBe(learning.learnedMs);
  });

  it('el avance va de 0 a 1 y al acabar no cambia', () => {
    const start = createAutoCalibration(true);
    expect(autoCalibrationProgress(start)).toBe(0);
    const half = feed(start, CONFIG.settleMs + CONFIG.learnMs / 2, POCKET);
    expect(autoCalibrationProgress(half)).toBeGreaterThan(0.35);
    expect(autoCalibrationProgress(half)).toBeLessThan(0.65);
    const done = feed(half, FULL, POCKET);
    expect(autoCalibrationProgress(done)).toBe(1);
    expect(feed(done, 1000, HAND)).toBe(done);
  });
});
