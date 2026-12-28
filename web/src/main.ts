import type { PoseLandmarker } from '@mediapipe/tasks-vision';

import {
  DEFAULT_ENGINE_CONFIG,
  MESSAGES,
  createInitialState,
  isAlerting,
  startMonitoring,
  step,
  stopMonitoring,
  type AlarmSound,
  type AlertLevel,
  type EngineAction,
  type EngineConfig,
  type EngineState,
  type Phase,
} from '../../src/core/postureEngine';
import {
  MAX_CALIBRATION_SPREAD_DEG,
  medianDistance,
  medianRecord,
} from '../../src/core/calibration';
import {
  createSmootherBank,
  smoothBankStep,
  type SmootherBank,
} from '../../src/core/oneEuro';
import {
  clearReposition,
  createReposition,
  repositionStep,
  type RepositionState,
} from '../../src/core/reposition';
import { expressionFor } from '../../src/core/expression';
import { formatDegrees, formatDuration, formatPercent } from '../../src/core/format';
import { SHAPES } from '../../src/core/shapes';
import { WebAlerts } from './alerts';
import { cameraErrorHelp } from './cameraError';
import { assessCompat, detectEnv } from './compat';
import { registerServiceWorker } from './pwa';
import { cameraLabel, isInfraredCamera, type CameraInfo } from './cameraPlan';
import { LoadingIndicator, MorphingShape, WavyRing, installMotionTokens } from './expressive';
import { createPoseLandmarker, listCameras, markGpuBroken, startCamera, stopCamera, usingCpu, type ModelQuality } from './detector';
import {
  CAUSE_LABEL,
  METRIC_KEYS,
  POSE,
  deviationFrom,
  selectSubject,
  type Landmark,
  type PostureCause,
  type PostureMetrics,
} from './postureVision';
import {
  addSession,
  compareModes,
  toCsv,
  type SessionRecord,
} from '../../src/core/sessionLog';
import {
  DEFAULT_SETTINGS,
  loadHistory,
  loadSettings,
  saveHistory,
  saveSettings,
  type WebSettings,
} from './settings';

/** La inyecta esbuild desde el package.json al construir. */
declare const __VERSION__: string;


/**
 * Cuánto vale la última postura vista. El bucle corre más rápido que la cámara,
 * así que muchos ciclos no traen fotograma nuevo; eso no significa que hayas
 * desaparecido, y la postura tampoco cambia en una décima de segundo.
 */
const RECENT_SIGHTING_MS = 1500;
/** Muestras que se necesitan para dar por buena una calibración. */
const CALIBRATION_SAMPLES = 8;
/** Tope de espera de la calibración: en portátiles lentos cuesta más. */
const CALIBRATION_TIMEOUT_MS = 8000;
const MAX_ANGLE = 70;

const PHASE_LABEL: Record<Phase, string> = {
  idle: 'En pausa',
  ok: 'Postura correcta',
  slouching: 'Te estás encorvando…',
  scare: '¡Enderézate!',
  countdown: 'Cuenta atrás',
  alarm: '¡ALERTA DE POSTURA!',
  cooldown: 'Recuperado',
};

/**
 * Colores de estado que también usa la hoja de estilos (los del sistema de
 * Apple en modo oscuro). Se repiten aquí porque el lienzo y los estilos en
 * línea necesitan el valor, no la variable CSS.
 */
const ROLE = {
  neutral: '#A39890',
  success: '#30D158',
  warning: '#FFD60A',
  error: '#FF453A',
  tint: '#FF7A29',
} as const;

/**
 * Geometría del anillo en el SVG (viewBox de 236): trazo de 16 y hueco para
 * que la onda más alta no se salga de la caja.
 */
const RING = { cx: 118, cy: 118, stroke: 16, maxAmplitude: 16 * 0.42, wavelength: 34 };
const RING_RADIUS = RING.cx - RING.stroke / 2 - RING.maxAmplitude;

const el = <T extends HTMLElement>(id: string): T => {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Falta el elemento #${id}`);
  return node as T;
};

const ui = {
  video: el<HTMLVideoElement>('video'),
  overlay: el<HTMLCanvasElement>('overlay'),
  angle: el('angle'),
  phase: el('phase'),
  cause: el('cause'),
  ringWave: el('ring-wave') as unknown as SVGPathElement,
  ringShape: el('ring-shape') as unknown as SVGPathElement,
  ringMark: el<HTMLElement>('ring-mark'),
  ringLoader: el('ring-loader'),
  ringLoaderPath: el('ring-loader-path') as unknown as SVGPathElement,
  angleCaption: el('angle-caption'),
  stageLens: el('stage-lens'),
  stageLoader: el('stage-loader'),
  stageLoaderPath: el('stage-loader-path') as unknown as SVGPathElement,
  stageTitle: el('stage-title'),
  stageText: el('stage-text'),
  stageSettings: el<HTMLButtonElement>('stage-settings'),
  cameraSelect: el<HTMLSelectElement>('set-camera'),
  cameraHint: el('camera-hint'),
  stageRetry: el<HTMLButtonElement>('stage-retry'),
  alertShape: el('alert-shape') as unknown as SVGPathElement,
  grace: el('grace'),
  graceRow: el('grace-row'),
  graceText: el('grace-text'),
  thresholdHint: el('threshold-hint'),
  gauge: el('gauge'),
  stageEmpty: el('stage-empty'),
  nav: el('nav'),
  largeTitle: el('large-title'),
  start: el<HTMLButtonElement>('start'),
  calibrate: el<HTMLButtonElement>('calibrate'),
  test: el<HTMLButtonElement>('test'),
  status: el('status'),
  alertOverlay: el('alert-overlay'),
  alertText: el('alert-text'),
  alertBody: el('alert-body'),
  alerts: el('stat-alerts'),
  badTime: el('stat-bad'),
  sessionTime: el('stat-session'),
  notice: el('aviso'),
  noticeTitle: el('aviso-titulo'),
  noticeText: el('aviso-texto'),
  noticeRecalibrate: el<HTMLButtonElement>('aviso-recalibrar'),
  noticeDismiss: el<HTMLButtonElement>('aviso-descartar'),
  historyEmpty: el('historial-vacio'),
  comparison: el('comparativa'),
  barControl: el('barra-control'),
  barAlerts: el('barra-avisos'),
  valueControl: el('valor-control'),
  valueAlerts: el('valor-avisos'),
  conclusion: el('conclusion'),
  sessions: el('sesiones'),
  legend: el('leyenda'),
  csv: el<HTMLButtonElement>('csv'),
  clearHistory: el<HTMLButtonElement>('borrar'),
  inputs: {
    controlMode: el<HTMLInputElement>('set-control'),
    thresholdDeg: el<HTMLInputElement>('set-threshold'),
    graceSeconds: el<HTMLInputElement>('set-grace'),
    volume: el<HTMLInputElement>('set-volume'),
    fps: el<HTMLInputElement>('set-fps'),
    headphones: el<HTMLInputElement>('set-headphones'),
    easAlways: el<HTMLInputElement>('set-eas'),
    voiceEnabled: el<HTMLInputElement>('set-voice'),
    notificationsEnabled: el<HTMLInputElement>('set-notify'),
    modelFull: el<HTMLInputElement>('modelo-full'),
    modelLite: el<HTMLInputElement>('modelo-lite'),
    levels: [el<HTMLInputElement>('nivel-beep'), el<HTMLInputElement>('nivel-count'), el<HTMLInputElement>('nivel-alarm')],
  },
  levelNote: el('nivel-nota'),
  fairMode: el<HTMLInputElement>('set-feria'),
  values: {
    thresholdDeg: el('val-threshold'),
    graceSeconds: el('val-grace'),
    volume: el('val-volume'),
    fps: el('val-fps'),
  },
};

let settings: WebSettings = DEFAULT_SETTINGS;
let engine: EngineState = createInitialState();
let alerts: WebAlerts;
let landmarker: PoseLandmarker | null = null;
let running = false;
let timer: number | null = null;
let smoothed: PostureMetrics | null = null;
let smoother: SmootherBank<keyof PostureMetrics & string> = createSmootherBank(METRIC_KEYS);
let reposition: RepositionState = createReposition();
let lastFrameAt: number | null = null;
let lastVideoTime = -1;
let calibrationSamples: PostureMetrics[] | null = null;
let cause: PostureCause = 'none';
let history: SessionRecord[] = [];
/** Inicio de la sesión en curso, para guardarla al parar. */
let sessionStartedAt = 0;
/** Dispersión de la última calibración, en grados. */
let spreadDeg = 0;
/** El análisis es síncrono: sin esto los avisos del temporizador se apilan. */
let busy = false;
/** Momento de la última detección válida (`performance.now()`). */
let lastSeenAt = 0;
/** Últimos puntos vistos: se siguen dibujando entre fotogramas nuevos. */
let lastLandmarks: Landmark[] | null = null;
/** `true` mientras la cámara ve bien a la persona. */
let visible = false;

// Piezas de Material 3 Expressive; se crean en main(), cuando ya hay DOM.
let ring: WavyRing;
let centerShape: MorphingShape;
let ringLoader: LoadingIndicator;
let stageLoader: LoadingIndicator;
let alertShape: MorphingShape;
/** Último rótulo de estado pintado, para el rebote al cambiar. */
let lastPhaseLabel = '';
/** Si la alerta a pantalla completa estaba a la vista en el último pintado. */
let alertShown = false;

function config(): EngineConfig {
  return {
    ...DEFAULT_ENGINE_CONFIG,
    thresholdDeg: settings.thresholdDeg,
    graceMs: settings.graceSeconds * 1000,
    maxLevel: settings.maxAlertLevel,
  };
}

const LEVEL_NOTES: Record<AlertLevel, string> = {
  beep: 'Solo el pitido, y vuelve a pitar si sigues encorvado. Para clase o la biblioteca.',
  count: 'Pitido y la cuenta «uno, dos, tres», pero sin sirena ni notificación.',
  alarm: 'La secuencia entera: pitido, cuenta y alarma hasta que te enderezas.',
};

function alarmSound(): AlarmSound {
  return settings.easAlways || settings.headphones ? 'eas' : 'siren';
}

function setStatus(message: string): void {
  ui.status.textContent = message;
}

// --------------------------------------------------------------- acciones ---

function runAction(action: EngineAction): void {
  // En una sesión de control se cuenta todo pero no se avisa de nada: es el
  // grupo con el que después se compara.
  if (settings.controlMode && action.type !== 'silence') {
    return;
  }
  switch (action.type) {
    case 'beep':
      alerts.playBeep();
      break;
    case 'speak':
      alerts.speak(action.text, settings.voiceEnabled);
      break;
    case 'silence':
      alerts.stopAll();
      break;
    case 'startAlarm':
      alerts.startAlarm(alarmSound());
      break;
    case 'notify':
      alerts.notify(action.title, action.body, settings.notificationsEnabled);
      break;
    case 'haptic':
      // Un portátil no vibra; el aviso ya suena y parpadea en pantalla.
      break;
  }
}

// ------------------------------------------------------------------- bucle ---

function readPose(nowMs: number): { metrics: PostureMetrics | null; landmarks: Landmark[] | null } {
  if (!landmarker || ui.video.readyState < 2 || ui.video.currentTime === lastVideoTime) {
    return { metrics: null, landmarks: null };
  }
  lastVideoTime = ui.video.currentTime;
  let result: ReturnType<PoseLandmarker['detectForVideo']>;
  try {
    result = landmarker.detectForVideo(ui.video, nowMs);
    detectFailures = 0;
  } catch {
    onDetectFailure();
    return { metrics: null, landmarks: null };
  }
  const subject = selectSubject(result.landmarks as Landmark[][] | undefined);
  return { metrics: subject?.metrics ?? null, landmarks: subject?.landmarks ?? null };
}

/** Fotogramas seguidos en los que el detector ha fallado. */
let detectFailures = 0;
let switchingToCpu = false;

/**
 * Si el detector falla varios fotogramas seguidos, casi siempre es la GPU: se
 * rehace por CPU sin parar la vigilancia. Antes fallaba en silencio y la app
 * nunca veía a nadie.
 */
function onDetectFailure(): void {
  detectFailures += 1;
  if (detectFailures < 5 || switchingToCpu || usingCpu()) return;
  switchingToCpu = true;
  markGpuBroken();
  setStatus('El detector falla con la tarjeta gráfica; cambiando al procesador…');
  createPoseLandmarker(setStatus, settings.modelQuality)
    .then((cpu) => {
      const previous = landmarker;
      landmarker = cpu;
      previous?.close();
      detectFailures = 0;
      setStatus('Detector listo (por procesador).');
    })
    .catch((error) => setStatus(`No se pudo cargar el detector: ${(error as Error).message}`))
    .finally(() => {
      switchingToCpu = false;
    });
}

function tick(): void {
  if (busy) return;
  busy = true;
  try {
    detect();
  } finally {
    busy = false;
  }
}

function detect(): void {
  const nowMs = performance.now();
  const dtMs = lastFrameAt == null ? 1000 / settings.fps : Math.min(nowMs - lastFrameAt, 2000);
  lastFrameAt = nowMs;

  const { metrics, landmarks } = readPose(nowMs);
  if (landmarks) {
    lastLandmarks = landmarks;
  }

  if (metrics) {
    lastSeenAt = nowMs;
    const smoothing = smoothBankStep(smoother, metrics, dtMs);
    smoother = smoothing.bank;
    smoothed = smoothing.value;
    if (calibrationSamples) {
      calibrationSamples.push(metrics);
    }
  }

  const baseline = settings.baseline;
  visible = nowMs - lastSeenAt < RECENT_SIGHTING_MS;
  drawOverlay(visible ? lastLandmarks : null);
  const trusted = visible && !calibrationSamples;
  const deviation = baseline && smoothed && trusted ? deviationFrom(baseline, smoothed) : null;
  cause = deviation?.cause ?? 'none';

  // Si te pierde de vista y al recuperarte el ángulo ha dado un salto, lo más
  // probable es que se haya movido el portátil, no tu espalda. Se mira la
  // medida **cruda**, que salta en el primer fotograma bueno: la suavizada
  // tarda un segundo largo en llegar y para entonces ya no se distingue de
  // alguien que se ha encorvado despacio.
  if (baseline) {
    const antes = reposition.suspected;
    const crudo = metrics ? deviationFrom(baseline, metrics).deg : engine.deviationDeg;
    reposition = repositionStep(reposition, { deviationDeg: crudo, trusted, dtMs });
    if (reposition.suspected !== antes) {
      renderNotice();
    }
  }

  if (engine.phase === 'idle') {
    engine = { ...engine, deviationDeg: deviation?.deg ?? engine.deviationDeg };
  } else {
    const result = step(
      engine,
      {
        deviationDeg: deviation?.deg ?? engine.deviationDeg,
        dtMs,
        // Con la cámara recolocada las medidas no significan nada.
        trusted: trusted && !reposition.suspected,
      },
      config()
    );
    engine = result.state;
    result.actions.forEach(runAction);
  }

  render();
}

function restartLoop(): void {
  if (timer != null) window.clearInterval(timer);
  timer = window.setInterval(tick, Math.round(1000 / settings.fps));
}

// -------------------------------------------------------------- pintado ---

function drawOverlay(landmarks: Landmark[] | null): void {
  const canvas = ui.overlay;
  const { clientWidth: width, clientHeight: height } = canvas;
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const context = canvas.getContext('2d');
  if (!context) return;
  context.clearRect(0, 0, width, height);
  if (!landmarks) return;

  const point = (index: number) => ({ x: landmarks[index].x * width, y: landmarks[index].y * height });
  const shoulders = [point(POSE.leftShoulder), point(POSE.rightShoulder)];
  const ears = [point(POSE.leftEar), point(POSE.rightEar)];

  context.strokeStyle =
    engine.phase === 'alarm' && !settings.controlMode ? ROLE.error : cause === 'none' ? ROLE.success : ROLE.warning;
  context.lineWidth = 4;
  context.lineCap = 'round';

  context.beginPath();
  context.moveTo(shoulders[0].x, shoulders[0].y);
  context.lineTo(shoulders[1].x, shoulders[1].y);
  context.stroke();

  // Las verticales oreja→hombro son justo lo que se acorta al encorvarse.
  for (const [ear, shoulder] of [
    [ears[0], shoulders[0]],
    [ears[1], shoulders[1]],
  ]) {
    context.beginPath();
    context.moveTo(ear.x, ear.y);
    context.lineTo(shoulder.x, shoulder.y);
    context.stroke();
  }

  context.fillStyle = context.strokeStyle;
  for (const { x, y } of [...shoulders, ...ears]) {
    context.beginPath();
    context.arc(x, y, 6, 0, Math.PI * 2);
    context.fill();
  }
}

function render(): void {
  const deviation = engine.deviationDeg;
  ui.angle.textContent = formatDegrees(deviation);
  const phaseLabel =
    settings.controlMode && isAlerting(engine.phase)
      ? 'Mala postura registrada (sin avisar)'
      : PHASE_LABEL[engine.phase];
  if (phaseLabel !== lastPhaseLabel) {
    ui.phase.textContent = phaseLabel;
    // Rebote del estado: se quita y se vuelve a poner la clase para relanzarlo.
    if (lastPhaseLabel) {
      ui.phase.classList.remove('pop');
      void ui.phase.offsetWidth;
      ui.phase.classList.add('pop');
    }
    lastPhaseLabel = phaseLabel;
  }
  ui.cause.textContent = !settings.baseline
    ? 'Sin calibrar'
    : !visible
      ? 'No te veo: colócate frente a la cámara'
      : engine.phase === 'idle'
        ? 'Listo para vigilar'
        : (settings.controlMode ? 'Sesión de control · ' : '') +
          CAUSE_LABEL[deviation >= settings.thresholdDeg ? cause : 'none'];

  // Los mismos colores por fase que el móvil (phaseColor en src/theme/index.tsx).
  // En una sesión de control nada pasa del amarillo: no se está avisando.
  const warned = !settings.controlMode;
  const color =
    engine.phase === 'alarm' && warned
      ? ROLE.error
      : (engine.phase === 'scare' || engine.phase === 'countdown') && warned
        ? ROLE.tint
        : engine.phase === 'idle'
          ? ROLE.neutral
          : engine.phase === 'ok' || engine.phase === 'cooldown'
            ? ROLE.success
            : ROLE.warning;
  // Basta teñir el contenedor: anillo y píldora de estado lo heredan por
  // currentColor. El resplandor del fondo sigue al mismo color.
  ui.gauge.style.color = color;
  document.documentElement.style.setProperty('--glow', color);

  // El anillo ondulado y la forma del centro dicen cuánto urge enderezarse.
  const { urgency, shape } = expressionFor(engine.phase, settings.controlMode);
  ring.set(deviation / MAX_ANGLE, urgency);
  centerShape.set(SHAPES[shape], urgency * 0.25);
  ui.ringMark.style.transform = `rotate(${Math.min(1, settings.thresholdDeg / MAX_ANGLE) * 360}deg)`;

  const graceRatio = engine.badMs / (settings.graceSeconds * 1000);
  const showGrace = engine.phase === 'slouching' && graceRatio > 0;
  ui.graceRow.hidden = !showGrace;
  ui.thresholdHint.hidden = showGrace;
  if (showGrace) {
    const left = Math.max(0, settings.graceSeconds * (1 - graceRatio));
    ui.graceText.textContent = settings.controlMode
      ? 'Mala postura: se está registrando sin avisar'
      : `Pitido en ${left.toFixed(1).replace('.', ',')} s si no te enderezas`;
    ui.grace.style.width = cssPercent(graceRatio);
  } else {
    ui.thresholdHint.textContent = `Umbral ${formatDegrees(settings.thresholdDeg)} · la marca blanca del anillo`;
  }

  ui.alerts.textContent = String(engine.totalAlerts);
  ui.badTime.textContent = formatDuration(engine.sessionBadMs);
  ui.sessionTime.textContent = formatDuration(engine.sessionMs);

  const showCountdown = engine.phase === 'countdown' && !settings.controlMode;
  const showAlarm = engine.phase === 'alarm' && !settings.controlMode;
  ui.alertOverlay.className = showAlarm ? 'alert alarm' : showCountdown ? 'alert countdown' : 'alert hidden';
  if (showAlarm || showCountdown) {
    alertShape.set(showAlarm ? SHAPES.burst12 : SHAPES.flower8, showAlarm ? 0.35 : 0.2);
    alertShown = true;
  } else if (alertShown) {
    // Oculta, la forma deja de girar y de pedir fotogramas.
    alertShape.set(SHAPES.flower8, 0);
    alertShown = false;
  }
  if (showCountdown) {
    ui.alertText.textContent = String(Math.max(1, engine.countsSpoken));
    ui.alertBody.textContent = '';
  } else if (showAlarm) {
    ui.alertText.textContent = '¡ENDERÉZATE!';
    ui.alertBody.textContent = MESSAGES.notificationBody;
  }
}

// --------------------------------------------------------------- avisos ---

/** Aviso de sensor movido o de calibración poco fiable, con sus acciones. */
function renderNotice(): void {
  const movida = reposition.suspected;
  const calibracionFloja = spreadDeg > MAX_CALIBRATION_SPREAD_DEG;

  ui.notice.hidden = !movida && !calibracionFloja;
  ui.notice.classList.toggle('grave', movida);
  ui.noticeDismiss.hidden = !movida;

  if (movida) {
    ui.noticeTitle.textContent = '¿Se ha movido la cámara?';
    ui.noticeText.textContent =
      'Después de perderte de vista, el ángulo ha dado un salto grande: la postura que guardaste ya no describe tu espalda. La vigilancia está en pausa hasta que recalibres.';
  } else if (calibracionFloja) {
    ui.noticeTitle.textContent = 'Calibración poco fiable';
    ui.noticeText.textContent = `Las medidas bailaban ±${spreadDeg.toFixed(
      1
    )}° mientras calibrabas. Siéntate recto, quédate quieto y repite para que el ángulo sea exacto.`;
  }
}

// ------------------------------------------------------------ historial ---

/** Guarda la sesión que acaba de terminar (si duró lo suficiente). */
function recordSession(): void {
  if (sessionStartedAt === 0) return;
  const record: SessionRecord = {
    startedAt: sessionStartedAt,
    durationMs: engine.sessionMs,
    badMs: engine.sessionBadMs,
    alerts: engine.totalAlerts,
    source: 'webcam',
    alertsEnabled: !settings.controlMode,
  };
  sessionStartedAt = 0;
  const updated = addSession(history, record);
  if (updated !== history) {
    history = updated;
    saveHistory(history);
  }
  // Los contadores se reinician para que la próxima sesión empiece limpia.
  engine = { ...createInitialState(), deviationDeg: engine.deviationDeg };
  renderHistory();
}

/** Para leer: con espacio antes del % y coma decimal, como en español. */
const percent = (ratio: number) => formatPercent(ratio);
/** Para CSS: sin espacio, o el navegador descarta la declaración entera. */
const cssPercent = (ratio: number) => `${Math.min(100, Math.max(0, ratio * 100)).toFixed(1)}%`;

function renderHistory(): void {
  const hasHistory = history.length > 0;
  ui.historyEmpty.hidden = hasHistory;
  ui.comparison.hidden = !hasHistory;
  ui.legend.hidden = !hasHistory;
  if (!hasHistory) {
    ui.sessions.replaceChildren();
    return;
  }

  const { control, withAlerts, improvement } = compareModes(history);
  ui.barControl.style.width = cssPercent(control.badRatio);
  ui.barAlerts.style.width = cssPercent(withAlerts.badRatio);
  ui.valueControl.textContent = control.sessions ? percent(control.badRatio) : '—';
  ui.valueAlerts.textContent = withAlerts.sessions ? percent(withAlerts.badRatio) : '—';

  ui.conclusion.textContent =
    improvement == null
      ? `Faltan datos para comparar: ${control.sessions} sesión(es) de control y ${withAlerts.sessions} con avisos.`
      : improvement > 0
        ? `Con los avisos se pasa un ${percent(improvement)} menos de tiempo encorvado.`
        : `Con los avisos no baja el tiempo encorvado (${percent(-improvement)} más).`;

  // Una barra por sesión, de la más antigua a la más reciente.
  const recent = history.slice(0, 24).reverse();
  ui.sessions.replaceChildren(
    ...recent.map((record) => {
      const ratio = record.durationMs > 0 ? record.badMs / record.durationMs : 0;
      const bar = document.createElement('div');
      bar.className = `sesion ${record.alertsEnabled ? 'avisos' : 'control'}`;
      const fill = document.createElement('i');
      fill.style.height = cssPercent(ratio);
      bar.appendChild(fill);
      bar.title = [
        new Date(record.startedAt).toLocaleString(),
        record.alertsEnabled ? 'con avisos' : 'control (sin avisos)',
        `${(record.durationMs / 60000).toFixed(1)} min`,
        `${percent(ratio)} encorvado`,
        `${record.alerts} alerta(s)`,
      ].join(' · ');
      return bar;
    })
  );
}

function downloadCsv(): void {
  const blob = new Blob([toCsv(history)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `posturefix-sesiones-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  // Revocar en el mismo tick puede cancelar la descarga en algunos navegadores.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// -------------------------------------------------------------- acciones ---

/**
 * Arranque en curso de cámara y detector. Empezar y calibrar a la vez (o la
 * tecla C justo después de pulsar Empezar) antes abrían dos cámaras y dos
 * detectores; ahora esperan al mismo arranque.
 */
let detectorStarting: Promise<boolean> | null = null;

function ensureDetector(): Promise<boolean> {
  // Hace falta el detector y además la cámara: tras un cambio de cámara
  // fallido puede haber lo primero sin lo segundo.
  if (landmarker && ui.video.srcObject) return Promise.resolve(true);
  detectorStarting ??= startDetector().finally(() => {
    detectorStarting = null;
  });
  return detectorStarting;
}

/** La cámara abierta ahora mismo, o `null`. */
let openedCamera: CameraInfo | null = null;

/**
 * Rellena el selector de cámaras. Hasta que hay permiso el navegador no da los
 * nombres, así que la lista buena sale al encender la cámara la primera vez.
 */
async function refreshCameraList(): Promise<CameraInfo[] | null> {
  let cameras: CameraInfo[];
  try {
    cameras = await listCameras();
  } catch {
    return null;
  }
  const select = ui.cameraSelect;
  select.replaceChildren(new Option('Automática', ''));
  cameras.forEach((camera, index) => {
    if (camera.deviceId) select.add(new Option(cameraLabel(camera, index), camera.deviceId));
  });
  // Una elegida que ya no está conectada sigue en la lista, para no perderla.
  if (settings.cameraId && !cameras.some((camera) => camera.deviceId === settings.cameraId)) {
    select.add(new Option('Elegida (no conectada)', settings.cameraId));
  }
  select.value = settings.cameraId ?? '';

  if (cameras.length === 0) {
    ui.cameraHint.textContent = 'El sistema no ve ninguna cámara.';
  } else if (openedCamera) {
    const current = openedCamera;
    const name = cameraLabel(current, Math.max(0, cameras.findIndex((c) => c.deviceId === current.deviceId)));
    ui.cameraHint.textContent = isInfraredCamera(current.label)
      ? `Usando ${name}: es la de reconocer la cara y puede no verte bien. Elige otra si la hay.`
      : `Usando ${name}.`;
  } else {
    ui.cameraHint.textContent =
      cameras.length === 1 ? 'Hay 1 cámara.' : `Hay ${cameras.length} cámaras. Los nombres salen al encenderla.`;
  }
  return cameras;
}

/** Cambia de cámara sin parar la vigilancia ni recargar el detector. */
async function switchCamera(): Promise<void> {
  if (!ui.video.srcObject) {
    void refreshCameraList();
    return;
  }
  setStatus('Cambiando de cámara…');
  stopCamera(ui.video);
  ui.stageEmpty.hidden = false;
  setStage('Cambiando de cámara…', 'Un momento.', true);
  try {
    const opened = await startCamera(ui.video, settings.cameraId);
    openedCamera = { deviceId: opened.deviceId ?? '', label: opened.label };
    ui.stageEmpty.hidden = true;
    stageLoader.stop();
    const name = opened.label ? cameraLabel({ deviceId: '', label: opened.label }, 0) : 'otra cámara';
    setStatus(
      settings.cameraId && opened.deviceId !== settings.cameraId
        ? `La cámara elegida no arranca; sigo con ${name}. Conviene recalibrar.`
        : `Cámara cambiada: ${name}. Conviene recalibrar.`
    );
  } catch (error) {
    openedCamera = null;
    const cameras = await refreshCameraList();
    const help = cameraErrorHelp(error as { name?: string; message?: string }, navigator.userAgent, cameras?.length ?? null);
    setStage(help.title, help.text, false, help.settingsUrl, true);
    setStatus(`${help.title} (${(error as Error)?.message ?? 'sin detalles'})`);
  }
  void refreshCameraList();
}

/** Ajustes del sistema que arreglan el último error de cámara, si los hay. */
let stageSettingsUrl: string | null = null;

/**
 * Abre los ajustes del sistema. En la app de escritorio, `window.open` pasa por
 * Electron, que se lo da al sistema; en el navegador basta con navegar al
 * enlace: el navegador pregunta y abre Configuración sin salir de la página.
 */
function openCameraSettings(): void {
  if (!stageSettingsUrl) return;
  if (/Electron/.test(navigator.userAgent)) window.open(stageSettingsUrl, '_blank');
  else window.location.href = stageSettingsUrl;
}

/** Mensaje del recuadro de la cámara mientras está apagada. */
function setStage(title: string, text: string, loading: boolean, settingsUrl: string | null = null, retry = false): void {
  ui.stageTitle.textContent = title;
  ui.stageText.textContent = text;
  stageSettingsUrl = settingsUrl;
  ui.stageSettings.hidden = settingsUrl == null;
  ui.stageRetry.hidden = !retry;
  ui.stageLens.hidden = loading;
  // En SVG, `hidden` no es una propiedad: hay que tocar el atributo.
  ui.stageLoader.toggleAttribute('hidden', !loading);
  if (loading) stageLoader.start();
  else stageLoader.stop();
}

async function startDetector(): Promise<boolean> {
  // Antes de pedir la cámara: ¿puede este navegador con lo que hace falta?
  const compat = assessCompat(detectEnv());
  if (compat.blockers.length > 0) {
    const [problem] = compat.blockers;
    setStage(problem.title, problem.text, false, null, false);
    setStatus(`${problem.title}.`);
    return false;
  }
  try {
    setStage('Encendiendo la cámara…', 'Si el navegador lo pregunta, dale permiso para usarla.', true);
    setStatus('Pidiendo permiso de cámara…');
    stopCamera(ui.video);
    const opened = await startCamera(ui.video, settings.cameraId);
    openedCamera = { deviceId: opened.deviceId ?? '', label: opened.label };
    void refreshCameraList();
    if (!landmarker) {
      setStage('Cargando el detector…', 'Es un modelo de unos megas que se guarda en este equipo.', true);
      setStatus('Cargando el detector de postura…');
      landmarker = await createPoseLandmarker(setStatus, settings.modelQuality);
    }
    // La primera inferencia compila los kernels y puede tardar segundos: se
    // hace aquí para que no se coma la ventana de calibración.
    setStatus('Preparando el detector…');
    await warmUp();
    restartLoop();
    stageLoader.stop();
    ui.stageEmpty.hidden = true;
    setStatus('Cámara lista. El vídeo no sale de este equipo.');
    return true;
  } catch (error) {
    stopCamera(ui.video);
    openedCamera = null;
    const cameras = await refreshCameraList();
    const help = cameraErrorHelp(error as { name?: string; message?: string }, navigator.userAgent, cameras?.length ?? null);
    setStage(help.title, help.text, false, help.settingsUrl, true);
    setStatus(`${help.title} (${(error as Error)?.message ?? 'sin detalles'})`);
    return false;
  }
}

/** Primera inferencia en vacío, para pagar el arranque antes de vigilar. */
async function warmUp(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  try {
    if (landmarker && ui.video.readyState >= 2) {
      landmarker.detectForVideo(ui.video, performance.now());
      lastVideoTime = ui.video.currentTime;
    }
  } catch {
    // Si falla, el bucle lo reintentará en el siguiente fotograma.
  }
}

/** Cuenta los cambios de modelo: solo el último se queda con el detector. */
let rebuildGeneration = 0;

/**
 * Cambiar de modelo obliga a rehacer el detector. Antes un fallo al cargar
 * el nuevo dejaba la app sin detector y en silencio, y un segundo cambio
 * mientras cargaba el primero se ignoraba (el detector quedaba a `null`), así
 * que se usaba un modelo distinto del elegido. Ahora el de antes sigue
 * funcionando hasta que el nuevo está listo, y gana el último que se pidió.
 */
async function rebuildDetector(): Promise<void> {
  if (!landmarker) return;
  const generation = ++rebuildGeneration;
  const quality = settings.modelQuality;
  setStatus('Cambiando de modelo…');
  try {
    const nuevo = await createPoseLandmarker(setStatus, quality);
    if (generation !== rebuildGeneration) {
      // Mientras cargaba, se pidió otro modelo: este ya no sirve.
      nuevo.close();
      return;
    }
    const previo = landmarker;
    landmarker = nuevo;
    previo?.close();
    await warmUp();
    setStatus(`Detector listo (precisión ${quality === 'full' ? 'alta' : 'ligera'}).`);
  } catch (error) {
    if (generation !== rebuildGeneration) return;
    // El detector de antes sigue funcionando: se vuelve a su ajuste.
    update({ modelQuality: quality === 'full' ? 'lite' : 'full' });
    setStatus(`No se pudo cargar el otro modelo (${(error as Error).message}). Sigue el de antes.`);
  }
}

/** `true` mientras se calibra: dos calibraciones a la vez se pisarían. */
let calibrating = false;

async function calibrate(): Promise<void> {
  if (calibrating) return;
  calibrating = true;
  ui.calibrate.disabled = true;
  ui.start.disabled = true;
  try {
    await runCalibration();
  } finally {
    calibrating = false;
    showCalibrationLoader(false);
    ui.calibrate.disabled = false;
    ui.calibrate.textContent = 'Calibrar';
    ui.start.disabled = false;
  }
}

/** Mientras se calibra, el centro del anillo enseña el indicador de carga. */
function showCalibrationLoader(on: boolean): void {
  ui.ringLoader.toggleAttribute('hidden', !on);
  ui.angle.hidden = on;
  ui.angleCaption.textContent = on ? 'No te muevas…' : 'de inclinación';
  if (on) ringLoader.start();
  else ringLoader.stop();
}

async function runCalibration(): Promise<void> {
  if (!(await ensureDetector())) return;
  setStatus('Siéntate recto y no te muevas…');
  showCalibrationLoader(true);
  calibrationSamples = [];

  // Se espera a juntar muestras, no un tiempo fijo: en un portátil lento cada
  // fotograma puede tardar bastante más de lo previsto.
  const deadline = Date.now() + CALIBRATION_TIMEOUT_MS;
  while ((calibrationSamples?.length ?? 0) < CALIBRATION_SAMPLES && Date.now() < deadline) {
    ui.calibrate.textContent = `Calibrando… ${calibrationSamples?.length ?? 0}/${CALIBRATION_SAMPLES}`;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  const samples = calibrationSamples ?? [];
  calibrationSamples = null;

  if (samples.length < 3) {
    setStatus('No te he visto lo suficiente. Colócate frente a la cámara y repite.');
    return;
  }

  // Mediana en vez de media: un par de fotogramas malos ya no tuercen la
  // referencia de toda la sesión.
  const baseline = medianRecord(samples, METRIC_KEYS) as PostureMetrics | null;
  if (!baseline) {
    setStatus('No te he visto lo suficiente. Colócate frente a la cámara y repite.');
    return;
  }

  // Y se mide cuánto bailaban las muestras, para poder decir si hay que repetir.
  spreadDeg = medianDistance(samples, baseline, (sample, centro) => deviationFrom(centro, sample).deg);
  const steady = spreadDeg <= MAX_CALIBRATION_SPREAD_DEG;

  smoother = createSmootherBank(METRIC_KEYS);
  reposition = clearReposition(createReposition());
  smoothed = baseline;
  update({ baseline });
  renderNotice();
  setStatus(
    steady
      ? 'Postura guardada. Ya puedes empezar a vigilar.'
      : `Postura guardada, pero te movías (±${spreadDeg.toFixed(1)}°). Conviene repetir.`
  );
  alerts.speak(
    steady ? 'Postura guardada.' : 'Postura guardada, pero te movías. Conviene repetir.',
    settings.voiceEnabled
  );
}

async function start(): Promise<void> {
  if (calibrating) return;
  await alerts.unlock();
  if (!settings.baseline) {
    await calibrate();
    if (!settings.baseline) return;
  }
  if (!(await ensureDetector())) return;

  await alerts.requestNotifications(settings.notificationsEnabled);
  await alerts.requestWakeLock();
  engine = startMonitoring(engine);
  sessionStartedAt = Date.now();
  running = true;
  ui.start.textContent = 'Parar vigilancia';
  ui.start.setAttribute('aria-pressed', 'true');
  ui.start.classList.add('stop');
  setStatus('Vigilando tu postura.');
  render();
}

function stop(): void {
  const result = stopMonitoring(engine);
  engine = result.state;
  result.actions.forEach(runAction);
  recordSession();
  alerts.stopAll();
  void alerts.releaseWakeLock();
  running = false;
  ui.start.textContent = 'Empezar a vigilar';
  ui.start.setAttribute('aria-pressed', 'false');
  ui.start.classList.remove('stop');
  setStatus('En pausa.');
  render();
}

/** Reproduce la secuencia, hasta el nivel de aviso elegido, sin tener que encorvarse. */
async function preview(): Promise<void> {
  if (ui.test.disabled) return;
  await alerts.unlock();
  ui.test.disabled = true;
  ui.test.textContent = 'Sonando…';
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  alerts.playBeep();
  if (settings.maxAlertLevel === 'beep') {
    await wait(DEFAULT_ENGINE_CONFIG.scareMs);
  } else {
    for (const number of MESSAGES.counts) {
      await wait(DEFAULT_ENGINE_CONFIG.countStepMs);
      alerts.speak(number, settings.voiceEnabled);
    }
    await wait(DEFAULT_ENGINE_CONFIG.countStepMs);
    if (settings.maxAlertLevel === 'alarm') {
      alerts.speak(MESSAGES.alarm, settings.voiceEnabled);
      alerts.startAlarm(alarmSound());
      await wait(3500);
    }
  }
  alerts.stopAll();
  ui.test.disabled = false;
  ui.test.textContent = 'Probar alerta';
}

// -------------------------------------------------------------- ajustes ---

function update(patch: Partial<WebSettings>): void {
  settings = { ...settings, ...patch };
  saveSettings(settings);
  alerts.setVolume(settings.volume);
  syncInputs();
  render();
}

function syncInputs(): void {
  ui.inputs.thresholdDeg.value = String(settings.thresholdDeg);
  ui.inputs.graceSeconds.value = String(settings.graceSeconds);
  ui.inputs.volume.value = String(settings.volume);
  ui.inputs.fps.value = String(settings.fps);
  ui.inputs.headphones.checked = settings.headphones;
  ui.inputs.easAlways.checked = settings.easAlways;
  ui.inputs.voiceEnabled.checked = settings.voiceEnabled;
  ui.inputs.notificationsEnabled.checked = settings.notificationsEnabled;
  ui.inputs.controlMode.checked = settings.controlMode;
  ui.inputs.modelFull.checked = settings.modelQuality === 'full';
  ui.inputs.modelLite.checked = settings.modelQuality === 'lite';
  for (const radio of ui.inputs.levels) radio.checked = radio.value === settings.maxAlertLevel;
  ui.levelNote.textContent = LEVEL_NOTES[settings.maxAlertLevel];
  ui.fairMode.checked = fairModeOn;

  // Tramo recorrido de cada deslizador, pintado en el acento como en iOS.
  for (const range of [ui.inputs.thresholdDeg, ui.inputs.graceSeconds, ui.inputs.volume, ui.inputs.fps]) {
    const min = Number(range.min);
    const max = Number(range.max);
    range.style.setProperty('--fill', cssPercent((Number(range.value) - min) / (max - min)));
  }

  ui.values.thresholdDeg.textContent = `${settings.thresholdDeg}°`;
  ui.values.graceSeconds.textContent = `${settings.graceSeconds} s`;
  ui.values.volume.textContent = `${Math.round(settings.volume * 100)} %`;
  ui.values.fps.textContent = `${settings.fps} fps`;
}

/** Preajuste para el stand y los valores a los que volver al salir. */
const FAIR_PRESET = { thresholdDeg: 18, graceSeconds: 1, volume: 1 } as const;
let fairModeOn = false;
let beforeFair: Pick<WebSettings, 'thresholdDeg' | 'graceSeconds' | 'volume'> | null = null;

function toggleFairMode(): void {
  if (fairModeOn && beforeFair) {
    fairModeOn = false;
    update(beforeFair);
    beforeFair = null;
    setStatus('Modo feria desactivado.');
    return;
  }
  beforeFair = {
    thresholdDeg: settings.thresholdDeg,
    graceSeconds: settings.graceSeconds,
    volume: settings.volume,
  };
  fairModeOn = true;
  update(FAIR_PRESET);
  setStatus('Modo feria: la secuencia completa tarda unos 5 s.');
}

function bindInputs(): void {
  for (const radio of [ui.inputs.modelFull, ui.inputs.modelLite]) {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      update({ modelQuality: radio.value === 'lite' ? 'lite' : 'full' });
      void rebuildDetector();
    });
  }
  for (const radio of ui.inputs.levels) {
    radio.addEventListener('change', () => {
      if (radio.checked) update({ maxAlertLevel: radio.value as AlertLevel });
    });
  }
  ui.fairMode.addEventListener('change', toggleFairMode);
  ui.noticeRecalibrate.addEventListener('click', () => void calibrate());
  ui.stageSettings.addEventListener('click', openCameraSettings);
  ui.stageRetry.addEventListener('click', () => void calibrate());
  ui.cameraSelect.addEventListener('change', () => {
    update({ cameraId: ui.cameraSelect.value || null });
    void switchCamera();
  });
  navigator.mediaDevices?.addEventListener?.('devicechange', () => void refreshCameraList());
  void refreshCameraList();
  ui.noticeDismiss.addEventListener('click', () => {
    reposition = clearReposition(reposition);
    renderNotice();
  });
  ui.inputs.controlMode.addEventListener('change', () => update({ controlMode: ui.inputs.controlMode.checked }));
  ui.csv.addEventListener('click', downloadCsv);
  ui.clearHistory.addEventListener('click', () => {
    if (history.length === 0 || !confirm('¿Borrar todas las sesiones guardadas?')) return;
    history = [];
    saveHistory(history);
    renderHistory();
  });
  ui.inputs.thresholdDeg.addEventListener('input', () => update({ thresholdDeg: Number(ui.inputs.thresholdDeg.value) }));
  ui.inputs.graceSeconds.addEventListener('input', () => update({ graceSeconds: Number(ui.inputs.graceSeconds.value) }));
  ui.inputs.volume.addEventListener('input', () => update({ volume: Number(ui.inputs.volume.value) }));
  ui.inputs.fps.addEventListener('input', () => {
    update({ fps: Number(ui.inputs.fps.value) });
    if (landmarker) restartLoop();
  });
  ui.inputs.headphones.addEventListener('change', () => update({ headphones: ui.inputs.headphones.checked }));
  ui.inputs.easAlways.addEventListener('change', () => update({ easAlways: ui.inputs.easAlways.checked }));
  ui.inputs.voiceEnabled.addEventListener('change', () => update({ voiceEnabled: ui.inputs.voiceEnabled.checked }));
  ui.inputs.notificationsEnabled.addEventListener('change', () => {
    update({ notificationsEnabled: ui.inputs.notificationsEnabled.checked });
    void alerts.requestNotifications(settings.notificationsEnabled);
  });
}

/**
 * Atajos de teclado: Espacio empieza o para, C calibra y P prueba la alerta.
 * No actúan mientras se escribe o con el foco en un control, que ya tiene su
 * propio uso de esas teclas.
 */
function bindShortcuts(): void {
  document.addEventListener('keydown', (event) => {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target && (target.closest('input, select, textarea, button, label, [contenteditable]') || target.isContentEditable)) {
      return;
    }
    if (event.code === 'Space') {
      event.preventDefault();
      if (!ui.start.disabled) ui.start.click();
    } else if (event.key === 'c' || event.key === 'C') {
      void calibrate();
    } else if (event.key === 'p' || event.key === 'P') {
      void preview();
    }
  });
}

/** El título grande se recoge en la barra de cristal al desplazarse, como en iOS. */
function bindLargeTitle(): void {
  if (!('IntersectionObserver' in window)) return;
  new IntersectionObserver(([entry]) => ui.nav.classList.toggle('scrolled', !entry.isIntersecting), {
    rootMargin: '-52px 0px 0px 0px',
  }).observe(ui.largeTitle);
}

function main(): void {
  installMotionTokens();
  ring = new WavyRing(ui.ringWave, {
    cx: RING.cx,
    cy: RING.cy,
    radius: RING_RADIUS,
    maxAmplitude: RING.maxAmplitude,
    wavelength: RING.wavelength,
  });
  centerShape = new MorphingShape(ui.ringShape, { cx: RING.cx, cy: RING.cy, radius: 78 });
  ringLoader = new LoadingIndicator(ui.ringLoaderPath, { cx: 30, cy: 30, radius: 26 });
  stageLoader = new LoadingIndicator(ui.stageLoaderPath, { cx: 32, cy: 32, radius: 28 });
  // Radios con margen: al rebotar, el muelle estira la forma más allá de su tamaño.
  alertShape = new MorphingShape(ui.alertShape, { cx: 170, cy: 170, radius: 150 }, SHAPES.flower8);

  const marca = document.getElementById('version');
  if (marca) marca.textContent = `v${__VERSION__}`;

  settings = loadSettings();
  history = loadHistory();
  alerts = new WebAlerts();
  alerts.setVolume(settings.volume);
  syncInputs();
  bindInputs();
  bindShortcuts();
  bindLargeTitle();
  render();
  renderHistory();
  renderNotice();

  ui.start.addEventListener('click', () => (running ? stop() : void start()));
  ui.calibrate.addEventListener('click', () => void calibrate());
  ui.test.addEventListener('click', () => void preview());

  // Al volver de otra pestaña hay que recuperar el bloqueo de pantalla.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && running && !alerts.hasWakeLock) {
      void alerts.requestWakeLock();
    }
  });

  // Cerrar la ventana en mitad de una sesión no debe perder la medición.
  window.addEventListener('beforeunload', () => {
    if (running) recordSession();
    alerts.stopAll();
    stopCamera(ui.video);
  });

  const compat = assessCompat(detectEnv());
  setStatus(compat.warnings[0] ?? 'Pulsa «Calibrar» para encender la cámara y guardar tu postura.');
  registerServiceWorker();
}

main();
