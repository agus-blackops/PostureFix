/**
 * Retos semanales (2.2). Cada semana (de lunes a domingo) salen tres retos,
 * elegidos de una lista que rota: la misma semana siempre da los mismos, y
 * semana a semana cambian. Todo sale del historial de sesiones y del registro
 * de estiramientos, sin guardar nada nuevo. Es puro.
 */
import { addDays, dailyStats, goodMsOf, type DayStats } from './progress';
import type { SessionRecord } from './sessionLog';
import { startOfWeek, stretchesBetween, type StretchRecord } from './stretchLog';

const MINUTE_MS = 60_000;

export type ChallengeId =
  | 'dias-objetivo'
  | 'estirar'
  | 'sesion-limpia'
  | 'sesiones'
  | 'rutinas-distintas'
  | 'buenos-minutos';

export interface Challenge {
  id: ChallengeId;
  title: string;
  description: string;
  progress: number;
  target: number;
  done: boolean;
  /** Para escribir «3 de 5 días». */
  unit: string;
}

/** Los seis retos posibles; cada semana se eligen tres seguidos de esta lista. */
const POOL: ChallengeId[] = ['dias-objetivo', 'estirar', 'sesion-limpia', 'buenos-minutos', 'rutinas-distintas', 'sesiones'];

/** Número de semana desde una referencia fija: cambia cada lunes. */
export function weekIndex(timestamp: number): number {
  const monday = new Date(startOfWeek(timestamp));
  return Math.floor(Date.UTC(monday.getFullYear(), monday.getMonth(), monday.getDate()) / (7 * 86_400_000));
}

export interface WeekData {
  days: DayStats[];
  sessions: SessionRecord[];
  stretches: StretchRecord[];
}

function weekData(history: SessionRecord[], stretches: StretchRecord[], now: number): WeekData {
  const from = startOfWeek(now);
  const to = addDays(from, 7);
  const stats = dailyStats(history.filter((record) => record.startedAt >= from && record.startedAt < to));
  return {
    days: [...stats.values()],
    sessions: history.filter((record) => record.startedAt >= from && record.startedAt < to),
    stretches: stretchesBetween(stretches, from, to),
  };
}

function build(id: ChallengeId, week: WeekData, goalMs: number, variant: number): Omit<Challenge, 'done'> {
  switch (id) {
    case 'dias-objetivo': {
      const target = 3 + (variant % 3); // 3, 4 o 5 días
      return {
        id,
        title: `Cumple tu objetivo ${target} días`,
        description: 'Llega a tu objetivo diario de buena postura en varios días de esta semana.',
        progress: week.days.filter((day) => day.goodMs >= goalMs).length,
        target,
        unit: 'días',
      };
    }
    case 'estirar': {
      const target = 3 + (variant % 3) * 2; // 3, 5 o 7
      return {
        id,
        title: `Haz ${target} rutinas de estiramientos`,
        description: 'Cualquier rutina de Labs cuenta: hasta la de un minuto.',
        progress: week.stretches.length,
        target,
        unit: 'rutinas',
      };
    }
    case 'sesion-limpia': {
      return {
        id,
        title: 'Una sesión limpia',
        description: 'Diez minutos o más con los avisos puestos y ninguna alerta.',
        progress: week.sessions.some((r) => r.alertsEnabled && r.alerts === 0 && r.durationMs >= 10 * MINUTE_MS) ? 1 : 0,
        target: 1,
        unit: 'sesión',
      };
    }
    case 'sesiones': {
      const target = 4 + (variant % 3); // 4, 5 o 6
      return {
        id,
        title: `Vigila tu postura ${target} veces`,
        description: 'Sesiones de al menos medio minuto, en el móvil o en el portátil.',
        progress: week.sessions.length,
        target,
        unit: 'sesiones',
      };
    }
    case 'rutinas-distintas': {
      return {
        id,
        title: 'Prueba tres rutinas distintas',
        description: 'Cuello, ojos, muñecas… la variedad también ayuda.',
        progress: new Set(week.stretches.map((record) => record.routineId)).size,
        target: 3,
        unit: 'rutinas',
      };
    }
    case 'buenos-minutos': {
      const target = 120 + (variant % 3) * 60; // 120, 180 o 240 minutos
      const goodMin = Math.floor(week.sessions.reduce((sum, record) => sum + goodMsOf(record), 0) / MINUTE_MS);
      return {
        id,
        title: `${target} minutos con buena postura`,
        description: 'Suma el tiempo bueno de todas tus sesiones de la semana.',
        progress: goodMin,
        target,
        unit: 'minutos',
      };
    }
  }
}

/** Los tres retos de la semana de `now`, con lo que llevas. */
export function weeklyChallenges(
  history: SessionRecord[],
  stretches: StretchRecord[],
  goalMinutes: number,
  now: number
): Challenge[] {
  const index = weekIndex(now);
  const week = weekData(history, stretches, now);
  const goalMs = Math.max(1, goalMinutes) * MINUTE_MS;
  const start = ((index % POOL.length) + POOL.length) % POOL.length;
  const variant = Math.abs(index);
  return [0, 1, 2].map((offset) => {
    const challenge = build(POOL[(start + offset) % POOL.length], week, goalMs, variant);
    const progress = Math.min(challenge.progress, challenge.target);
    return { ...challenge, progress, done: progress >= challenge.target };
  });
}

/** Cuántos retos de la semana están cumplidos, de 0 a 3. */
export function challengesDone(challenges: Challenge[]): number {
  return challenges.filter((challenge) => challenge.done).length;
}
