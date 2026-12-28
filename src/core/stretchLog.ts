/**
 * Registro de estiramientos hechos (2.2): qué rutina se completó y cuándo. Lo
 * usan las insignias y los retos semanales. Es puro, como sessionLog: guarda,
 * lee con cuidado y resume, sin tocar almacenamiento ni interfaz.
 */
import { addDays, dayKey, startOfDay } from './progress';
import { ROUTINE_IDS, type RoutineId } from './stretches';

export interface StretchRecord {
  routineId: RoutineId;
  /** Cuándo se terminó (epoch en ms). */
  at: number;
}

/** Los más recientes; de sobra para contar rachas y retos. */
export const MAX_STRETCHES = 300;

/** Añade una rutina hecha (la más reciente primero) y recorta el exceso. */
export function addStretch(log: StretchRecord[], record: StretchRecord): StretchRecord[] {
  return [record, ...log].sort((a, b) => b.at - a.at).slice(0, MAX_STRETCHES);
}

/** Lo leído de disco: solo registros válidos, sin futuro absurdo y recortados. */
export function sanitizeStretchLog(raw: unknown, now: number = Date.now()): StretchRecord[] {
  if (!Array.isArray(raw)) return [];
  const records: StretchRecord[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const { routineId, at } = entry as Record<string, unknown>;
    if (typeof routineId !== 'string' || !(ROUTINE_IDS as readonly string[]).includes(routineId)) continue;
    if (typeof at !== 'number' || !Number.isFinite(at) || at <= 0 || at > now + 86_400_000) continue;
    records.push({ routineId: routineId as RoutineId, at });
  }
  return records.sort((a, b) => b.at - a.at).slice(0, MAX_STRETCHES);
}

export interface StretchStats {
  total: number;
  today: number;
  /** Rutinas distintas probadas alguna vez. */
  distinct: number;
}

export function stretchStats(log: StretchRecord[], now: number): StretchStats {
  const today = dayKey(now);
  return {
    total: log.length,
    today: log.filter((record) => dayKey(record.at) === today).length,
    distinct: new Set(log.map((record) => record.routineId)).size,
  };
}

/** Rutinas hechas entre `from` (incluido) y `to` (excluido). */
export function stretchesBetween(log: StretchRecord[], from: number, to: number): StretchRecord[] {
  return log.filter((record) => record.at >= from && record.at < to);
}

/** Medianoche local del lunes de la semana de `timestamp`. */
export function startOfWeek(timestamp: number): number {
  const day = startOfDay(timestamp);
  const weekday = new Date(day).getDay(); // 0 = domingo
  return addDays(day, -((weekday + 6) % 7));
}
