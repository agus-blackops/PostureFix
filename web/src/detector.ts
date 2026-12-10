import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
import modelHashes from '../modelHashes.json';
import { verifyModel } from './modelIntegrity';
import {
  betterCamera,
  cameraAttempts,
  isPermissionError,
  type CameraInfo,
  type VideoConstraints,
} from './cameraPlan';

/**
 * Dos modelos de MediaPipe Pose. El grande sitúa los puntos con más exactitud
 * —que es de lo que salen todas las medidas— a cambio de más trabajo por
 * fotograma; en un portátil que vaya justo, el ligero mantiene el ritmo.
 */
export type ModelQuality = 'lite' | 'full';

export const MODEL_INFO: Record<ModelQuality, { name: string; sizeMB: number }> = {
  lite: { name: 'pose_landmarker_lite.task', sizeMB: 5.8 },
  full: { name: 'pose_landmarker_full.task', sizeMB: 9.4 },
};

const cdnUrl = (quality: ModelQuality) =>
  `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_${quality}` +
  `/float16/1/${MODEL_INFO[quality].name}`;

type ModelSource = { modelAssetPath: string } | { modelAssetBuffer: Uint8Array };

/**
 * Prefiere el modelo servido junto a la app (que la compilación ya verificó);
 * si no está, lo baja del CDN y comprueba su SHA-256 antes de usarlo.
 */
async function resolveModel(quality: ModelQuality): Promise<{ source: ModelSource; local: boolean }> {
  const local = `models/${MODEL_INFO[quality].name}`;
  try {
    const response = await fetch(local, { method: 'HEAD' });
    if (response.ok) return { source: { modelAssetPath: local }, local: true };
  } catch {
    // Servido desde otro sitio o sin el modelo copiado: tiramos del CDN.
  }
  const response = await fetch(cdnUrl(quality));
  if (!response.ok) throw new Error(`No se pudo bajar el modelo (HTTP ${response.status})`);
  const bytes = await verifyModel(new Uint8Array(await response.arrayBuffer()), modelHashes[quality]);
  return { source: { modelAssetBuffer: bytes }, local: false };
}

/**
 * La GPU ya falló en este equipo: los detectores siguientes van por CPU. Pasa
 * en portátiles sin aceleración gráfica o con el controlador en la lista negra
 * del navegador: el detector de GPU se crea sin quejarse, pero luego falla en
 * cada fotograma y nunca ve a nadie.
 */
let gpuBroken = false;

/** Marca la GPU como rota (lo usa el bucle cuando la detección falla seguida). */
export function markGpuBroken(): void {
  gpuBroken = true;
}

export function usingCpu(): boolean {
  return gpuBroken;
}

/** Prueba un detector con una imagen en blanco: si la GPU no sirve, falla aquí. */
function works(landmarker: PoseLandmarker): boolean {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    canvas.getContext('2d')?.fillRect(0, 0, 64, 64);
    landmarker.detectForVideo(canvas, 1);
    return true;
  } catch {
    return false;
  }
}

/**
 * Carga MediaPipe Pose. Intenta primero con GPU, comprueba que de verdad
 * funciona, y si no, usa la CPU.
 */
export async function createPoseLandmarker(
  log: (message: string) => void,
  quality: ModelQuality = 'full'
): Promise<PoseLandmarker> {
  const vision = await FilesetResolver.forVisionTasks('wasm');
  log(`Cargando el modelo (${MODEL_INFO[quality].sizeMB} MB)…`);
  const { source, local } = await resolveModel(quality);
  log(local ? 'Cargando el modelo…' : 'Modelo verificado; preparando el detector…');

  const options = (delegate: 'GPU' | 'CPU') => ({
    baseOptions: { ...source, delegate },
    runningMode: 'VIDEO' as const,
    // Se piden varias personas para poder quedarnos con la más cercana a la
    // cámara: en un sitio con gente alrededor, la de delante es la que importa.
    numPoses: 3,
  });

  if (!gpuBroken) {
    try {
      const gpu = await PoseLandmarker.createFromOptions(vision, options('GPU'));
      if (works(gpu)) return gpu;
      gpu.close();
    } catch {
      // Sin WebGL: a la CPU.
    }
    gpuBroken = true;
    log('La tarjeta gráfica no sirve para el detector; uso el procesador…');
  }
  return PoseLandmarker.createFromOptions(vision, options('CPU'));
}

/** Las cámaras que ve el sistema. Sin permiso todavía, sin nombres. */
export async function listCameras(): Promise<CameraInfo[]> {
  if (!navigator.mediaDevices?.enumerateDevices) return [];
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices
    .filter((device) => device.kind === 'videoinput')
    .map((device) => ({ deviceId: device.deviceId, label: device.label }));
}

export interface OpenedCamera {
  stream: MediaStream;
  deviceId: string | null;
  label: string;
}

async function open(video: HTMLVideoElement, constraints: VideoConstraints): Promise<OpenedCamera> {
  const stream = await navigator.mediaDevices.getUserMedia({ video: constraints, audio: false });
  try {
    video.srcObject = stream;
    await video.play();
  } catch (error) {
    stream.getTracks().forEach((track) => track.stop());
    throw error;
  }
  const track = stream.getVideoTracks()[0];
  return { stream, deviceId: track?.getSettings().deviceId ?? null, label: track?.label ?? '' };
}

/**
 * Abre la webcam. Todo el vídeo se queda en el navegador.
 *
 * Prueba las cámaras en orden (ver `cameraAttempts`) hasta que una se abre: si
 * la elegida ya no está, está ocupada o no acepta el tamaño, sigue con las
 * demás. Un error de permiso para en seco: otra cámara no lo arreglaría. Si
 * acaba abierta la de infrarrojos y hay una normal, se cambia a la normal.
 */
export async function startCamera(video: HTMLVideoElement, preferredId: string | null = null): Promise<OpenedCamera> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new DOMException('Este navegador no deja usar la cámara', 'NotSupportedError');
  }
  const cameras = await listCameras().catch(() => []);
  let lastError: unknown = null;
  for (const constraints of cameraAttempts(preferredId, cameras)) {
    let opened: OpenedCamera;
    try {
      opened = await open(video, constraints);
    } catch (error) {
      if (isPermissionError(error)) throw error;
      lastError = error;
      continue;
    }
    // Con el permiso ya concedido el sistema da los nombres: ¿hay una mejor?
    const named = await listCameras().catch(() => []);
    const better = betterCamera(opened.label, named);
    if (better && better !== opened.deviceId) {
      try {
        opened.stream.getTracks().forEach((track) => track.stop());
        return await open(video, { width: { ideal: 640 }, height: { ideal: 480 }, deviceId: { exact: better } });
      } catch {
        return open(video, constraints);
      }
    }
    return opened;
  }
  throw lastError ?? new DOMException('No hay ninguna cámara', 'NotFoundError');
}

export function stopCamera(video: HTMLVideoElement): void {
  const stream = video.srcObject as MediaStream | null;
  stream?.getTracks().forEach((track) => track.stop());
  video.srcObject = null;
}
