#!/usr/bin/env node
/**
 * Construye la versión de escritorio (webcam) en `web/dist`.
 *
 *   npm run web:build     genera los archivos
 *   npm run web:dev       los sirve en http://localhost:8080 con recarga
 *
 * Se sirve por HTTP local porque `getUserMedia` sólo funciona en un contexto
 * seguro: `localhost` o `https://`.
 */
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { version } = JSON.parse(await readFile(join(ROOT, 'package.json'), 'utf8'));
const DIST = join(ROOT, 'web', 'dist');
/** Los dos modelos que ofrece la app: precisión alta y modo ligero. */
const MODELS = ['full', 'lite'];
const modelName = (quality) => `pose_landmarker_${quality}.task`;
const modelUrl = (quality) =>
  `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_${quality}` +
  `/float16/1/${modelName(quality)}`;

/** SHA-256 esperado de cada modelo: lo bajado o ya guardado se comprueba contra él. */
const HASHES = JSON.parse(await readFile(join(ROOT, 'web', 'modelHashes.json'), 'utf8'));
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

const serve = process.argv.includes('--serve');
const skipModel = process.argv.includes('--skip-model');

const exists = async (path) => {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
};

/**
 * Los modelos de MediaPipe no se versionan: se descargan la primera vez. Si no
 * hay red, la app tira del CDN al arrancar, así que no es bloqueante.
 */
async function ensureModels() {
  for (const quality of MODELS) {
    const target = join(DIST, 'models', modelName(quality));
    if (skipModel) continue;
    if (await exists(target)) {
      // Una copia que no es la esperada (corrupta o cambiada) se vuelve a bajar.
      if (sha256(await readFile(target)) === HASHES[quality]) continue;
      console.log(`${modelName(quality)} no coincide con su hash; se vuelve a descargar.`);
    }
    await mkdir(dirname(target), { recursive: true });
    process.stdout.write(`Descargando ${modelName(quality)}… `);
    try {
      const response = await fetch(modelUrl(quality));
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      const actual = sha256(bytes);
      if (actual !== HASHES[quality]) {
        // Esto no se arregla con el CDN: un modelo distinto es motivo para parar.
        throw Object.assign(new Error(`el SHA-256 no coincide (${actual})`), { integrity: true });
      }
      await writeFile(target, bytes);
      console.log(`${(bytes.length / 1e6).toFixed(1)} MB (verificado)`);
    } catch (error) {
      if (error.integrity) throw new Error(`${modelName(quality)}: ${error.message}`);
      console.log(`no se pudo (${error.message}); la app lo bajará del CDN al arrancar`);
    }
  }
}

await mkdir(DIST, { recursive: true });

// El HTML se copia con la ruta del bundle ya resuelta.
await writeFile(join(DIST, 'index.html'), await readFile(join(ROOT, 'web', 'index.html'), 'utf8'));
// Los mismos sonidos que la app de móvil.
await cp(join(ROOT, 'assets', 'sounds'), join(DIST, 'sounds'), { recursive: true });
// El runtime WASM de MediaPipe, servido en local en vez de desde un CDN.
await cp(join(ROOT, 'node_modules', '@mediapipe', 'tasks-vision', 'wasm'), join(DIST, 'wasm'), { recursive: true });
await ensureModels();

// Archivos estáticos de la versión web: manifiesto, service worker (con la versión) e icono.
await cp(join(ROOT, 'assets', 'icon.png'), join(DIST, 'icon.png'));
const PUBLIC = join(ROOT, 'web', 'public');
for (const name of await readdir(PUBLIC)) {
  const content = await readFile(join(PUBLIC, name), 'utf8');
  await writeFile(join(DIST, name), content.replaceAll('__VERSION__', version));
}

const options = {
  entryPoints: [join(ROOT, 'web', 'src', 'main.ts')],
  outfile: join(DIST, 'app.js'),
  bundle: true,
  format: 'iife',
  target: ['chrome110', 'firefox110', 'safari16'],
  // La versión sale del package.json, para que no haya dos sitios que actualizar.
  define: { __VERSION__: JSON.stringify(version) },
  sourcemap: true,
  minify: !serve,
  logLevel: 'info',
};

if (serve) {
  const context = await esbuild.context(options);
  await context.watch();
  const { hosts, port } = await context.serve({ servedir: DIST, port: 8080 });
  console.log(`\nPostureFix escritorio en http://localhost:${port} (${hosts.join(', ')})`);
} else {
  await esbuild.build(options);
  console.log(`\nListo: ${DIST}`);
}
