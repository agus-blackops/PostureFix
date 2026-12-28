import {
  ROUTINES,
  ROUTINE_IDS,
  orderedRoutines,
  positionAt,
  routineById,
  routineDurationMs,
  routinesFor,
  stepStartMs,
} from '../stretches';

const routine = ROUTINES[0];

describe('stretches', () => {
  it('cada rutina dura entre uno y dos minutos y medio', () => {
    for (const each of ROUTINES) {
      expect(routineDurationMs(each)).toBeGreaterThanOrEqual(55_000);
      expect(routineDurationMs(each)).toBeLessThanOrEqual(150_000);
      expect(each.steps.every((step) => step.seconds > 0 && step.instruction.length > 0)).toBe(true);
    }
  });

  it('sabe en qué paso va', () => {
    expect(positionAt(routine, 0)).toMatchObject({ index: 0, stepElapsedMs: 0, done: false });
    const second = routine.steps[0].seconds * 1000 + 5000;
    expect(positionAt(routine, second)).toMatchObject({ index: 1, stepElapsedMs: 5000 });
    expect(positionAt(routine, second).stepRemainingMs).toBe(routine.steps[1].seconds * 1000 - 5000);
  });

  it('al acabar se queda en el último paso y marca la rutina como hecha', () => {
    const end = positionAt(routine, routineDurationMs(routine) + 10_000);
    expect(end).toMatchObject({ index: routine.steps.length - 1, done: true, progress: 1, stepRemainingMs: 0 });
  });

  it('un tiempo negativo cuenta como el principio', () => {
    expect(positionAt(routine, -500)).toMatchObject({ index: 0, progress: 0 });
  });

  it('calcula dónde empieza cada paso', () => {
    expect(stepStartMs(routine, 0)).toBe(0);
    expect(stepStartMs(routine, 2)).toBe((routine.steps[0].seconds + routine.steps[1].seconds) * 1000);
    expect(stepStartMs(routine, 99)).toBe(routineDurationMs(routine));
  });

  it('hay diez rutinas, cada una con su identificador y sin repetir', () => {
    expect(ROUTINES).toHaveLength(10);
    expect(ROUTINES.map((each) => each.id).sort()).toEqual([...ROUTINE_IDS].sort());
    expect(new Set(ROUTINES.map((each) => each.title)).size).toBe(ROUTINES.length);
  });

  it('cada paso tiene título e instrucción y ninguna rutina queda sin sitio', () => {
    for (const each of ROUTINES) {
      expect(each.where.length).toBeGreaterThan(0);
      expect(each.steps.every((step) => step.title.length > 0)).toBe(true);
    }
  });

  it('busca una rutina por identificador', () => {
    expect(routineById('ojos')?.title).toBe('Ojos');
    expect(routineById('no-existe')).toBeUndefined();
  });

  it('las rutinas discretas son para hacer en clase', () => {
    expect(routinesFor('discreta').map((each) => each.id)).toContain('pupitre');
    expect(routinesFor('de-pie').map((each) => each.id)).toContain('piernas');
  });

  it('ordena según el perfil sin perder ninguna', () => {
    expect(orderedRoutines('clase')[0].id).toBe('pupitre');
    expect(orderedRoutines('de-pie')[0].id).toBe('piernas');
    expect(orderedRoutines('sentado')[0].id).toBe('espalda');
    expect(orderedRoutines('algo-raro').map((each) => each.id)).toEqual([...ROUTINE_IDS]);
    expect(orderedRoutines('juegos')).toHaveLength(ROUTINES.length);
  });
});
