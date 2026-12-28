/**
 * Plan diario de PostureFix ORI: tres o cuatro cosas concretas para hoy,
 * elegidas según cómo te ha ido estos días. Junta lo que en la 2.2 iba suelto:
 * el objetivo, una sesión, una rutina de estiramientos y la lección del día.
 *
 * Todo sale del historial y del registro de estiramientos, sin red. El mismo
 * día da siempre el mismo plan: lo que se mira son los días anteriores, no lo
 * que llevas hoy, que solo sirve para marcar lo que ya está hecho.
 */
import { lessonOfTheDay } from './learn';
import { addDays, dayKey, startOfDay, todayProgress } from './progress';
import { MIN_SESSION_MS, type SessionRecord } from './sessionLog';
import type { StretchRecord } from './stretchLog';
import { orderedRoutines, routineById, type Routine, type RoutineId } from './stretches';

const MINUTE_MS = 60_000;
/** Días anteriores que se miran para decidir. */
export const PLAN_LOOKBACK_DAYS = 7;
/** Duración mínima para que cuente la sesión del plan. */
export const PLAN_SESSION_MIN = 10;
/** Desde esta proporción encorvada, el plan propone espalda y cuello. */
export const HIGH_BAD_RATIO = 0.25;

export type PlanItemId = 'objetivo' | 'sesion' | 'rutina' | 'leccion';

export interface PlanItem {
  id: PlanItemId;
  title: string;
  /** Por qué toca hoy. */
  reason: string;
  done: boolean;
  /** De 0 a 1. */
  progress: number;
}

export interface DailyPlan {
  /** Día local, AAAA-MM-DD. */
  day: string;
  items: PlanItem[];
  done: number;
  /** Rutina propuesta, si entran los estiramientos. */
  routine: Routine | null;
  /** Proporción encorvada de los días anteriores, o `null` sin datos. */
  recentBadRatio: number | null;
}

export interface PlanInput {
  history: SessionRecord[];
  stretches: StretchRecord[];
  goalMinutes: number;
  profile: string;
  /** Día (AAAA-MM-DD) en que se leyó por última vez la lección, o `null`. */
  lessonReadOn: string | null;
  /** Los estiramientos son de Labs: sin acceso, no entran en el plan. */
  stretchesAvailable: boolean;
  now: number;
}

const percent = (ratio: number) => `${Math.round(ratio * 100)} %`;
const RELIEF: RoutineId[] = ['espalda', 'cuello', 'lumbar', 'hombros'];

/** Proporción de tiempo encorvado en los días anteriores a hoy. */
export function recentBadRatio(history: SessionRecord[], now: number): number | null {
  const to = startOfDay(now);
  const from = addDays(now, -PLAN_LOOKBACK_DAYS);
  const recent = history.filter((record) => record.startedAt >= from && record.startedAt < to);
  const total = recent.reduce((sum, record) => sum + record.durationMs, 0);
  if (total < MIN_SESSION_MS) return null;
  return recent.reduce((sum, record) => sum + record.badMs, 0) / total;
}

/** Meta de la sesión: un 10 % mejor que lo reciente, entre el 5 y el 40 %. */
export function sessionTarget(recent: number | null): number {
  if (recent == null) return 0.3;
  return Math.min(0.4, Math.max(0.05, Math.round(recent * 0.9 * 100) / 100));
}

const dayNumber = (now: number) => {
  const date = new Date(now);
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
};

/** La rutina de hoy: de alivio si te encorvas mucho; si no, de las de tu perfil. */
export function routineOfTheDay(recent: number | null, profile: string, now: number): Routine {
  const relief = recent != null && recent >= HIGH_BAD_RATIO;
  const options = relief
    ? RELIEF.map((id) => routineById(id)).filter((routine): routine is Routine => routine != null)
    : orderedRoutines(profile).slice(0, 4);
  return options[dayNumber(now) % options.length];
}

export function dailyPlan(input: PlanInput): DailyPlan {
  const { history, stretches, goalMinutes, profile, lessonReadOn, stretchesAvailable, now } = input;
  const day = dayKey(now);
  const recent = recentBadRatio(history, now);
  const goal = todayProgress(history, goalMinutes, now);
  const target = sessionTarget(recent);
  const today = history.filter((record) => dayKey(record.startedAt) === day);
  const longest = today.reduce((max, record) => Math.max(max, record.durationMs), 0);
  const sessionDone = today.some(
    (record) => record.durationMs >= PLAN_SESSION_MIN * MINUTE_MS && record.badMs / record.durationMs <= target
  );
  const lesson = lessonOfTheDay(now);

  const items: PlanItem[] = [
    {
      id: 'objetivo',
      title: `${goalMinutes} min con buena postura`,
      reason: goal.met ? 'Objetivo cumplido.' : `Llevas ${Math.floor(goal.goodMs / MINUTE_MS)} min.`,
      done: goal.met,
      progress: goal.ratio,
    },
    {
      id: 'sesion',
      title: `Una sesión con menos del ${percent(target)} encorvado`,
      reason:
        recent == null
          ? `De ${PLAN_SESSION_MIN} minutos o más. Con unos días de datos, la meta se ajusta a ti.`
          : `De ${PLAN_SESSION_MIN} minutos o más. Estos días vas por el ${percent(recent)}.`,
      done: sessionDone,
      // El tiempo solo no la cumple: sin llegar a la meta se queda a medias.
      progress: sessionDone ? 1 : Math.min(0.9, longest / (PLAN_SESSION_MIN * MINUTE_MS)),
    },
  ];

  const routine = stretchesAvailable ? routineOfTheDay(recent, profile, now) : null;
  if (routine) {
    const routineDone = stretches.some((record) => record.routineId === routine.id && dayKey(record.at) === day);
    items.push({
      id: 'rutina',
      title: `Estirar: ${routine.title.toLowerCase()}`,
      reason: recent != null && recent >= HIGH_BAD_RATIO ? 'Te has encorvado bastante estos días.' : routine.subtitle,
      done: routineDone,
      progress: routineDone ? 1 : 0,
    });
  }

  const lessonDone = lessonReadOn === day;
  items.push({ id: 'leccion', title: lesson.title, reason: 'La lección de hoy, en un minuto.', done: lessonDone, progress: lessonDone ? 1 : 0 });

  return { day, items, done: items.filter((item) => item.done).length, routine, recentBadRatio: recent };
}

/** Lo guardado en disco: un día con forma de día, o nada. */
export function sanitizeLessonDay(raw: unknown): string | null {
  return typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : null;
}
