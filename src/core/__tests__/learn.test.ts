import {
  CATEGORY_NAMES,
  CHECKLIST,
  LESSONS,
  checklistResult,
  lessonOfTheDay,
  lessonsIn,
  sanitizeChecklist,
  type LessonCategory,
} from '../learn';

describe('learn', () => {
  it('cada lección tiene título, resumen y cuerpo, y los identificadores no se repiten', () => {
    expect(LESSONS.length).toBeGreaterThanOrEqual(12);
    for (const lesson of LESSONS) {
      expect(lesson.title.length).toBeGreaterThan(5);
      expect(lesson.summary.length).toBeGreaterThan(10);
      expect(lesson.body.length).toBeGreaterThan(0);
      expect(lesson.body.every((paragraph) => paragraph.length > 20)).toBe(true);
    }
    expect(new Set(LESSONS.map((lesson) => lesson.id)).size).toBe(LESSONS.length);
  });

  it('todas las categorías tienen lecciones y nombre', () => {
    for (const category of Object.keys(CATEGORY_NAMES) as LessonCategory[]) {
      expect(lessonsIn(category).length).toBeGreaterThan(0);
    }
  });

  it('la lección del día es estable durante el día y cambia al siguiente', () => {
    const morning = new Date(2026, 9, 5, 8, 0).getTime();
    const night = new Date(2026, 9, 5, 23, 59).getTime();
    const tomorrow = new Date(2026, 9, 6, 0, 1).getTime();
    expect(lessonOfTheDay(morning)).toBe(lessonOfTheDay(night));
    expect(lessonOfTheDay(tomorrow)).not.toBe(lessonOfTheDay(morning));
  });

  it('da la vuelta a las lecciones sin salirse de la lista', () => {
    for (let day = 0; day < LESSONS.length * 2; day++) {
      expect(LESSONS).toContain(lessonOfTheDay(new Date(2026, 0, 1 + day, 12).getTime()));
    }
    expect(LESSONS).toContain(lessonOfTheDay(new Date(1960, 0, 1).getTime()));
  });

  it('la lista de comprobación puntúa y dice qué falta', () => {
    expect(checklistResult([])).toMatchObject({ done: 0, total: CHECKLIST.length, verdict: 'empieza' });
    const half = checklistResult(CHECKLIST.slice(0, 5).map((item) => item.id));
    expect(half).toMatchObject({ done: 5, verdict: 'bien' });
    expect(half.missing.map((item) => item.id)).toEqual(CHECKLIST.slice(5).map((item) => item.id));
    expect(checklistResult(CHECKLIST.slice(0, 8).map((item) => item.id)).verdict).toBe('casi');
    expect(checklistResult(CHECKLIST.map((item) => item.id))).toMatchObject({ ratio: 1, verdict: 'completo', missing: [] });
  });

  it('ignora identificadores desconocidos o repetidos al puntuar', () => {
    expect(checklistResult(['pies', 'pies', 'inventado']).done).toBe(1);
  });

  it('lee la lista guardada con cuidado', () => {
    expect(sanitizeChecklist(['pies', 'pies', 'luz', 3, null, 'inventado'])).toEqual(['pies', 'luz']);
    expect(sanitizeChecklist('pies')).toEqual([]);
    expect(sanitizeChecklist(undefined)).toEqual([]);
  });

  it('los identificadores de la lista no se repiten', () => {
    expect(new Set(CHECKLIST.map((item) => item.id)).size).toBe(CHECKLIST.length);
  });
});
