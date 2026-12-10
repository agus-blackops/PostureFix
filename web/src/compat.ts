/**
 * Compatibilidad del navegador (2.2): antes de pedir la cámara, comprobar que
 * este navegador puede con lo que PostureFix necesita y, si no, decir qué
 * hacer con palabras claras. Lo que decide es puro y se prueba; leer el
 * navegador de verdad se hace en `detectEnv`.
 */

export interface CompatEnv {
  /** `https://`, `localhost` o la app de escritorio. */
  secureContext: boolean;
  hasGetUserMedia: boolean;
  hasWebAssembly: boolean;
  hasWebGL: boolean;
  userAgent: string;
}

export interface CompatProblem {
  title: string;
  text: string;
}

export interface CompatReport {
  browser: string;
  /** Lo que impide usar la cámara: se enseña y no se sigue. */
  blockers: CompatProblem[];
  /** Lo que funciona peor pero no impide nada. */
  warnings: string[];
}

/** Los navegadores incrustados de las redes sociales casi nunca dejan usar la cámara. */
const IN_APP = /FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|Snapchat|TikTok|musical_ly|Twitter|LinkedInApp|Pinterest/i;

export function inAppBrowser(userAgent: string): string | null {
  return IN_APP.test(userAgent) ? 'el navegador de otra aplicación' : null;
}

/** Nombre y versión mayor del navegador, lo justo para avisar de uno viejo. */
export function browserInfo(userAgent: string): { name: string; major: number | null } {
  const version = (pattern: RegExp) => {
    const match = userAgent.match(pattern);
    return match ? Number(match[1]) : null;
  };
  if (/Electron\//.test(userAgent)) return { name: 'la app de escritorio', major: version(/Chrome\/(\d+)/) };
  if (/Edg(e|A|iOS)?\//.test(userAgent)) return { name: 'Edge', major: version(/Edg(?:e|A|iOS)?\/(\d+)/) };
  if (/OPR\/|Opera/.test(userAgent)) return { name: 'Opera', major: version(/OPR\/(\d+)/) };
  if (/SamsungBrowser\//.test(userAgent)) return { name: 'Samsung Internet', major: version(/SamsungBrowser\/(\d+)/) };
  if (/Firefox\/|FxiOS\//.test(userAgent)) return { name: 'Firefox', major: version(/(?:Firefox|FxiOS)\/(\d+)/) };
  if (/Chrome\/|CriOS\//.test(userAgent)) return { name: 'Chrome', major: version(/(?:Chrome|CriOS)\/(\d+)/) };
  if (/Safari\//.test(userAgent) && /Version\//.test(userAgent)) return { name: 'Safari', major: version(/Version\/(\d+)/) };
  return { name: 'este navegador', major: null };
}

/** Versión mínima de cada navegador para la que se ha compilado la app. */
const MINIMUM: Record<string, number> = { Chrome: 110, Edge: 110, Opera: 96, Firefox: 110, Safari: 16, 'Samsung Internet': 21 };

export function assessCompat(env: CompatEnv): CompatReport {
  const { name, major } = browserInfo(env.userAgent);
  const blockers: CompatProblem[] = [];
  const warnings: string[] = [];

  if (inAppBrowser(env.userAgent) && !env.hasGetUserMedia) {
    blockers.push({
      title: 'Ábrelo en tu navegador',
      text: 'Estás en el navegador interno de otra aplicación, que no deja usar la cámara. Abre este enlace en Chrome, Safari o Edge (suele estar en el menú ⋯ → «Abrir en el navegador»).',
    });
  } else if (!env.secureContext) {
    blockers.push({
      title: 'Hace falta una conexión segura',
      text: 'El navegador solo deja usar la cámara en páginas https:// o en localhost. Abre la dirección con https:// o usa la app de escritorio.',
    });
  } else if (!env.hasGetUserMedia) {
    blockers.push({
      title: 'Este navegador no deja usar la cámara',
      text: `${name === 'este navegador' ? 'Este navegador' : name[0].toUpperCase() + name.slice(1)} no ofrece acceso a la cámara. Prueba con una versión actual de Chrome, Edge, Firefox o Safari.`,
    });
  }

  if (!env.hasWebAssembly) {
    blockers.push({
      title: 'Falta WebAssembly',
      text: 'El detector de postura necesita WebAssembly y este navegador lo tiene desactivado o no lo trae. Actualiza el navegador o prueba con otro.',
    });
  }

  if (!env.hasWebGL) {
    warnings.push('Sin aceleración gráfica: el detector irá por el procesador y puede ir más lento. Elige el modelo «ligero» en Ajustes.');
  }

  const minimum = MINIMUM[name];
  if (minimum != null && major != null && major < minimum) {
    warnings.push(`${name} ${major} es antiguo (hace falta la ${minimum} o más). Actualízalo si algo no funciona.`);
  }

  return { browser: name, blockers, warnings };
}

/** Lee lo que de verdad ofrece este navegador. */
export function detectEnv(): CompatEnv {
  let hasWebGL = false;
  try {
    const canvas = document.createElement('canvas');
    hasWebGL = !!(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    hasWebGL = false;
  }
  return {
    secureContext: typeof window !== 'undefined' && window.isSecureContext !== false,
    hasGetUserMedia: typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function',
    hasWebAssembly: typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function',
    hasWebGL,
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
  };
}
