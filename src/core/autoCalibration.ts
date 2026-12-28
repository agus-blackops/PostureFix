/**
 * Calibración automática de PostureFix ORI.
 *
 * Hasta la 2.2 había que calibrar a mano antes de vigilar, y repetirlo cada vez
 * que el móvil cambiaba de sitio en el bolsillo. En modo automático la app
 * aprende sola la postura recta al empezar: espera a que el móvil esté en su
 * sitio, exige unos segundos quieto y se queda con el tramo más estable.
 *
 *   placing    aún en la mano: se espera a que cambie de orientación y se quede quieto
 *   learning   guardando lecturas; un movimiento grande las tira y empieza de nuevo
 *   done       hay una postura de referencia
 *
 * Lo que no puede saber es si esa postura es buena: aprende la que tengas en
 * esos segundos. Por eso la app pide sentarse recto, y por eso la referencia no
 * se va corrigiendo sola después (acabaría dando por buena la mala postura).
 *
 * Módulo puro; el estado se pasa y se devuelve.
 */
import { calibrateVectors, medianVector, mostStableWindow } from './calibration';
import { angleBetweenDeg, type Vector3 } from './orientation';

export interface AutoCalibrationConfig {
  /** Cuánto tiene que girar el móvil para creer que ya no está en la mano. */
  placedDeg: number;
  /** Si no ha girado en este tiempo, se da por hecho que ya estaba colocado. */
  assumePlacedMs: number;
  /** Quietud necesaria antes de empezar a aprender. */
  settleMs: number;
  /** Tiempo quieto que se graba. */
  learnMs: number;
  /** Separación entre lecturas guardadas. */
  sampleEveryMs: number;
  /** Un cambio mayor que este mientras aprende es que te estás acomodando. */
  restartDeg: number;
  /** Lecturas del tramo más quieto que se usa como referencia. */
  windowSize: number;
}

export const DEFAULT_AUTO_CALIBRATION: AutoCalibrationConfig = {
  placedDeg: 20,
  assumePlacedMs: 15_000,
  settleMs: 2500,
  learnMs: 8000,
  sampleEveryMs: 100,
  restartDeg: 10,
  windowSize: 40,
};

export type AutoCalibrationPhase = 'placing' | 'learning' | 'done';

export interface AutoCalibrationState {
  phase: AutoCalibrationPhase;
  /** Orientación al empezar (en la mano); `null` si aún no hay o si da igual. */
  initial: Vector3 | null;
  /** Al reaprender, el móvil ya está puesto: no se espera a que gire. */
  alreadyPlaced: boolean;
  placed: boolean;
  /** Orientación con la que se compara para saber si sigue quieto. */
  anchor: Vector3 | null;
  steadyMs: number;
  elapsedMs: number;
  learnedMs: number;
  sinceSampleMs: number;
  samples: Vector3[];
  /** Veces que hubo que empezar de nuevo por moverse. */
  restarts: number;
  result: { baseline: Vector3; spreadDeg: number } | null;
}

export interface AutoCalibrationInput {
  gravity: Vector3;
  trusted: boolean;
  moving: boolean;
  dtMs: number;
}

export function createAutoCalibration(alreadyPlaced = false): AutoCalibrationState {
  return {
    phase: 'placing',
    initial: null,
    alreadyPlaced,
    placed: alreadyPlaced,
    anchor: null,
    steadyMs: 0,
    elapsedMs: 0,
    learnedMs: 0,
    sinceSampleMs: 0,
    samples: [],
    restarts: 0,
    result: null,
  };
}

/** Vuelve a esperar quietud sin olvidar que el móvil ya está colocado. */
const restart = (state: AutoCalibrationState, anchor: Vector3 | null): AutoCalibrationState => ({
  ...state,
  phase: 'placing',
  placed: true,
  anchor,
  steadyMs: 0,
  learnedMs: 0,
  sinceSampleMs: 0,
  samples: [],
  restarts: state.restarts + 1,
});

export function autoCalibrationStep(
  previous: AutoCalibrationState,
  input: AutoCalibrationInput,
  config: AutoCalibrationConfig = DEFAULT_AUTO_CALIBRATION
): AutoCalibrationState {
  if (previous.phase === 'done') return previous;
  const dtMs = Math.max(0, input.dtMs);
  const state = { ...previous, elapsedMs: previous.elapsedMs + dtMs };
  const quiet = input.trusted && !input.moving;

  if (state.phase === 'placing') {
    if (!quiet) return { ...state, anchor: null, steadyMs: 0 };
    const initial = state.initial ?? input.gravity;
    const placed =
      state.placed ||
      angleBetweenDeg(initial, input.gravity) >= config.placedDeg ||
      state.elapsedMs >= config.assumePlacedMs;
    const still = state.anchor != null && angleBetweenDeg(state.anchor, input.gravity) < config.restartDeg;
    // La quietud en la mano no cuenta: el reloj empieza con el móvil puesto.
    const steadyMs = still && placed && state.placed ? state.steadyMs + dtMs : 0;
    const anchor = still ? state.anchor : input.gravity;
    if (steadyMs >= config.settleMs) {
      return { ...state, initial, placed, phase: 'learning', anchor, steadyMs, learnedMs: 0, sinceSampleMs: 0, samples: [input.gravity] };
    }
    return { ...state, initial, placed, anchor, steadyMs };
  }

  // Aprendiendo: un meneo suelto se salta; un cambio de postura empieza de nuevo.
  if (!quiet) return state;
  if (state.anchor && angleBetweenDeg(state.anchor, input.gravity) >= config.restartDeg) {
    return restart(state, input.gravity);
  }
  const sinceSampleMs = state.sinceSampleMs + dtMs;
  const take = sinceSampleMs >= config.sampleEveryMs;
  const samples = take ? [...state.samples, input.gravity] : state.samples;
  const next = {
    ...state,
    learnedMs: state.learnedMs + dtMs,
    sinceSampleMs: take ? 0 : sinceSampleMs,
    samples,
    // La referencia de quietud se afina con lo ya aprendido.
    anchor: take ? medianVector(samples) : state.anchor,
  };
  if (next.learnedMs < config.learnMs) return next;

  const calibration = calibrateVectors(mostStableWindow(samples, config.windowSize));
  if (!calibration || !calibration.steady) return restart(next, input.gravity);
  return { ...next, phase: 'done', result: { baseline: calibration.baseline, spreadDeg: calibration.spreadDeg } };
}

/** Avance para el anillo, de 0 a 1. Mientras se coloca el móvil, 0. */
export function autoCalibrationProgress(
  state: AutoCalibrationState,
  config: AutoCalibrationConfig = DEFAULT_AUTO_CALIBRATION
): number {
  if (state.phase === 'done') return 1;
  if (state.phase === 'placing') return 0;
  return Math.min(1, state.learnedMs / config.learnMs);
}
