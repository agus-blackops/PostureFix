import { challengesDone, weekIndex, weeklyChallenges } from '../challenges';
import { addDays } from '../progress';
import type { SessionRecord } from '../sessionLog';
import type { StretchRecord } from '../stretchLog';

const MIN = 60_000;
/** Viernes 25 de septiembre de 2026 a las 18:00, hora local. */
const NOW = new Date(2026, 8, 25, 18, 0).getTime();
const MONDAY = new Date(2026, 8, 21, 10, 0).getTime();

function session(at: number, goodMin: number, badMin = 0, extra: Partial<SessionRecord> = {}): SessionRecord {
  return { startedAt: at, durationMs: (goodMin + badMin) * MIN, badMs: badMin * MIN, alerts: 0, source: 'movil', alertsEnabled: true, ...extra };
}

describe('challenges', () => {
  it('cada semana salen tres retos distintos', () => {
    const challenges = weeklyChallenges([], [], 30, NOW);
    expect(challenges).toHaveLength(3);
    expect(new Set(challenges.map((challenge) => challenge.id)).size).toBe(3);
    expect(challenges.every((challenge) => challenge.progress === 0 && !challenge.done)).toBe(true);
  });

  it('la misma semana da siempre los mismos y la siguiente cambia', () => {
    const ids = (now: number) => weeklyChallenges([], [], 30, now).map((challenge) => challenge.id);
    expect(ids(MONDAY)).toEqual(ids(NOW));
    expect(ids(addDays(NOW, 7))).not.toEqual(ids(NOW));
    expect(weekIndex(addDays(NOW, 7))).toBe(weekIndex(NOW) + 1);
  });

  it('en ocho semanas aparecen todos los retos', () => {
    const seen = new Set<string>();
    for (let week = 0; week < 8; week++) {
      for (const challenge of weeklyChallenges([], [], 30, addDays(NOW, week * 7))) seen.add(challenge.id);
    }
    expect(seen).toEqual(new Set(['dias-objetivo', 'estirar', 'sesion-limpia', 'sesiones', 'rutinas-distintas', 'buenos-minutos']));
  });

  /** Devuelve el reto con ese id en alguna de las semanas próximas. */
  function findWeek(id: string): number {
    for (let week = 0; week < 8; week++) {
      const now = addDays(NOW, week * 7);
      if (weeklyChallenges([], [], 30, now).some((challenge) => challenge.id === id)) return now;
    }
    throw new Error(`no aparece ${id}`);
  }

  it('cuenta los días con el objetivo cumplido de esta semana, no de la anterior', () => {
    const now = findWeek('dias-objetivo');
    const monday = addDays(now, -((new Date(now).getDay() + 6) % 7));
    const history = [
      session(monday + 10 * 60 * MIN, 30),
      session(addDays(monday, 1) + 10 * 60 * MIN, 45),
      session(addDays(monday, 2) + 10 * 60 * MIN, 5), // no llega
      session(addDays(monday, -1) + 10 * 60 * MIN, 60), // semana anterior
    ];
    const challenge = weeklyChallenges(history, [], 30, addDays(monday, 4)).find((each) => each.id === 'dias-objetivo');
    expect(challenge?.progress).toBe(2);
    expect(challenge?.done).toBe(false);
  });

  it('los estiramientos de la semana cuentan y no pasan del objetivo', () => {
    const now = findWeek('estirar');
    const stretches: StretchRecord[] = Array.from({ length: 20 }, (_, i) => ({ routineId: 'ojos', at: now - i * 1000 }));
    const challenge = weeklyChallenges([], stretches, 30, now).find((each) => each.id === 'estirar');
    expect(challenge?.done).toBe(true);
    expect(challenge?.progress).toBe(challenge?.target);
  });

  it('una sesión limpia necesita diez minutos y ninguna alerta', () => {
    const now = findWeek('sesion-limpia');
    const at = now - 60_000;
    const find = (history: SessionRecord[]) => weeklyChallenges(history, [], 30, now).find((each) => each.id === 'sesion-limpia');
    expect(find([session(at, 15)])?.done).toBe(true);
    expect(find([session(at, 15, 0, { alerts: 1 })])?.done).toBe(false);
    expect(find([session(at, 5)])?.done).toBe(false);
    expect(find([session(at, 15, 0, { alertsEnabled: false })])?.done).toBe(false);
  });

  it('cuenta las rutinas distintas, no las repetidas', () => {
    const now = findWeek('rutinas-distintas');
    const challenge = (log: StretchRecord[]) => weeklyChallenges([], log, 30, now).find((each) => each.id === 'rutinas-distintas');
    const same = [1, 2, 3, 4].map((i) => ({ routineId: 'ojos' as const, at: now - i * 1000 }));
    expect(challenge(same)?.progress).toBe(1);
    const varied = (['ojos', 'cuello', 'lumbar'] as const).map((routineId, i) => ({ routineId, at: now - i * 1000 }));
    expect(challenge(varied)?.done).toBe(true);
  });

  it('suma minutos buenos y sesiones', () => {
    const now = findWeek('buenos-minutos');
    const history = [session(now - 10 * MIN, 100), session(now - 3600_000, 90, 10)];
    const challenge = weeklyChallenges(history, [], 30, now).find((each) => each.id === 'buenos-minutos');
    expect(challenge?.progress).toBe(Math.min(190, challenge?.target ?? 0));
  });

  it('cuenta cuántos retos están hechos', () => {
    expect(challengesDone(weeklyChallenges([], [], 30, NOW))).toBe(0);
    expect(challengesDone([{ id: 'estirar', title: '', description: '', progress: 3, target: 3, done: true, unit: '' }])).toBe(1);
  });
});
