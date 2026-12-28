import { addDays } from '../progress';
import { MAX_STRETCHES, addStretch, sanitizeStretchLog, startOfWeek, stretchStats, stretchesBetween } from '../stretchLog';

/** Viernes 25 de septiembre de 2026 a las 18:00, hora local. */
const NOW = new Date(2026, 8, 25, 18, 0).getTime();

describe('stretchLog', () => {
  it('añade la más reciente primero', () => {
    const log = addStretch(addStretch([], { routineId: 'cuello', at: NOW - 1000 }), { routineId: 'ojos', at: NOW });
    expect(log.map((record) => record.routineId)).toEqual(['ojos', 'cuello']);
  });

  it('recorta el exceso quedándose con lo reciente', () => {
    let log: ReturnType<typeof addStretch> = [];
    for (let i = 0; i < MAX_STRETCHES + 20; i++) log = addStretch(log, { routineId: 'ojos', at: NOW + i });
    expect(log).toHaveLength(MAX_STRETCHES);
    expect(log[0].at).toBe(NOW + MAX_STRETCHES + 19);
  });

  it('lee de disco solo lo válido', () => {
    const raw = [
      { routineId: 'ojos', at: NOW },
      { routineId: 'inventada', at: NOW },
      { routineId: 'cuello', at: 'ayer' },
      { routineId: 'cuello', at: NOW + 10 * 86_400_000 },
      { routineId: 'cuello', at: -5 },
      null,
      'texto',
      { routineId: 'lumbar', at: NOW - 5000 },
    ];
    expect(sanitizeStretchLog(raw, NOW)).toEqual([
      { routineId: 'ojos', at: NOW },
      { routineId: 'lumbar', at: NOW - 5000 },
    ]);
    expect(sanitizeStretchLog('nada', NOW)).toEqual([]);
  });

  it('cuenta lo de hoy, el total y las rutinas distintas', () => {
    const log = [
      { routineId: 'ojos' as const, at: NOW },
      { routineId: 'ojos' as const, at: NOW - 3600_000 },
      { routineId: 'cuello' as const, at: addDays(NOW, -2) },
    ];
    expect(stretchStats(log, NOW)).toEqual({ total: 3, today: 2, distinct: 2 });
  });

  it('la semana empieza el lunes, también un domingo', () => {
    const monday = new Date(2026, 8, 21).getTime();
    expect(startOfWeek(NOW)).toBe(monday);
    expect(startOfWeek(new Date(2026, 8, 27, 23, 0).getTime())).toBe(monday); // domingo
    expect(startOfWeek(monday)).toBe(monday);
    expect(startOfWeek(new Date(2026, 8, 28, 0, 5).getTime())).toBe(addDays(monday, 7));
  });

  it('filtra por tramo con el final excluido', () => {
    const log = [
      { routineId: 'ojos' as const, at: 100 },
      { routineId: 'ojos' as const, at: 200 },
      { routineId: 'ojos' as const, at: 300 },
    ];
    expect(stretchesBetween(log, 100, 300).map((record) => record.at)).toEqual([100, 200]);
  });
});
