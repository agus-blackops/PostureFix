import { dailyPlan, recentBadRatio, routineOfTheDay, sanitizeLessonDay, sessionTarget, type PlanInput } from '../dailyPlan';
import { addDays } from '../progress';
import type { SessionRecord } from '../sessionLog';

const MIN = 60_000;
/** Lunes 4 de enero de 2027 a las 18:00, hora local. */
const NOW = new Date(2027, 0, 4, 18, 0).getTime();

const session = (daysAgo: number, minutes: number, badRatio: number): SessionRecord => ({
  startedAt: addDays(NOW, -daysAgo) + 10 * 60 * MIN,
  durationMs: minutes * MIN,
  badMs: minutes * MIN * badRatio,
  alerts: 0,
  source: 'movil',
  alertsEnabled: true,
});

const plan = (patch: Partial<PlanInput> = {}) =>
  dailyPlan({ history: [], stretches: [], goalMinutes: 30, profile: 'sentado', lessonReadOn: null, stretchesAvailable: true, now: NOW, ...patch });

const item = (result: ReturnType<typeof plan>, id: string) => result.items.find((each) => each.id === id);

describe('dailyPlan', () => {
  it('sin datos propone las cuatro cosas, sin nada hecho', () => {
    const result = plan();
    expect(result.items.map((each) => each.id)).toEqual(['objetivo', 'sesion', 'rutina', 'leccion']);
    expect(result).toMatchObject({ day: '2027-01-04', done: 0, recentBadRatio: null });
  });

  it('mira los siete días anteriores, sin contar hoy ni lo viejo', () => {
    expect(recentBadRatio([session(0, 60, 1), session(1, 30, 0.2), session(7, 30, 0.4), session(8, 60, 1)], NOW)).toBeCloseTo(0.3);
    expect(recentBadRatio([session(0, 60, 1)], NOW)).toBeNull();
  });

  it('la meta es un 10 % mejor que lo reciente, con límites', () => {
    expect(sessionTarget(null)).toBe(0.3);
    expect(sessionTarget(0.3)).toBeCloseTo(0.27);
    expect(sessionTarget(0.9)).toBe(0.4);
    expect(sessionTarget(0)).toBe(0.05);
  });

  it('la sesión solo cuenta si dura lo suficiente y cumple la meta', () => {
    const past = session(1, 60, 0.3); // meta: 27 %
    expect(item(plan({ history: [past, session(0, 12, 0.2)] }), 'sesion')?.done).toBe(true);
    expect(item(plan({ history: [past, session(0, 12, 0.5)] }), 'sesion')).toMatchObject({ done: false, progress: 0.9 });
    expect(item(plan({ history: [past, session(0, 5, 0)] }), 'sesion')).toMatchObject({ done: false, progress: 0.5 });
  });

  it('si te encorvas mucho propone una rutina de alivio', () => {
    for (let day = 0; day < 8; day++) {
      expect(['espalda', 'cuello', 'lumbar', 'hombros']).toContain(routineOfTheDay(0.5, 'juegos', addDays(NOW, day)).id);
    }
  });

  it('la rutina varía según el día, pero no durante el día', () => {
    const ids = [0, 1, 2, 3].map((day) => routineOfTheDay(null, 'estudio', addDays(NOW, day)).id);
    expect(new Set(ids).size).toBe(4);
    expect(routineOfTheDay(null, 'estudio', addDays(NOW, 0)).id).toBe(routineOfTheDay(null, 'estudio', NOW).id);
  });

  it('marca la rutina y la lección hechas hoy, no las de ayer', () => {
    const routineId = plan().routine!.id;
    const done = plan({ stretches: [{ routineId, at: NOW - MIN }], lessonReadOn: '2027-01-04' });
    expect(item(done, 'rutina')?.done).toBe(true);
    expect(item(done, 'leccion')?.done).toBe(true);
    expect(done.done).toBe(2);
    expect(plan({ stretches: [{ routineId, at: addDays(NOW, -1) }], lessonReadOn: '2027-01-03' }).done).toBe(0);
  });

  it('lo que haces hoy no cambia el plan de hoy', () => {
    const titles = (history: SessionRecord[]) => plan({ history }).items.map((each) => each.title);
    expect(titles([session(1, 60, 0.3), session(0, 60, 1)])).toEqual(titles([session(1, 60, 0.3)]));
  });

  it('sin acceso a los estiramientos el plan sigue teniendo tres cosas', () => {
    const result = plan({ stretchesAvailable: false });
    expect(result.routine).toBeNull();
    expect(result.items.map((each) => each.id)).toEqual(['objetivo', 'sesion', 'leccion']);
  });

  it('lee con cuidado el día guardado', () => {
    expect(sanitizeLessonDay('2027-01-04')).toBe('2027-01-04');
    expect(sanitizeLessonDay('ayer')).toBeNull();
    expect(sanitizeLessonDay(20270104)).toBeNull();
  });
});
