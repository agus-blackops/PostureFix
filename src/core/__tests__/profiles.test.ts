import { DEFAULT_PROFILES, PROFILE_HINTS, PROFILE_IDS, PROFILE_LIMITS, PROFILE_NAMES, calibrationKind, sanitizeProfile, sanitizeProfiles } from '../profiles';

describe('profiles', () => {
  it('hay cinco perfiles, cada uno con nombre, descripción y valores dentro de los límites', () => {
    expect(PROFILE_IDS).toEqual(['sentado', 'de-pie', 'clase', 'estudio', 'juegos']);
    for (const id of PROFILE_IDS) {
      expect(PROFILE_NAMES[id].length).toBeGreaterThan(0);
      expect(PROFILE_HINTS[id].length).toBeGreaterThan(10);
      const profile = DEFAULT_PROFILES[id];
      expect(profile.thresholdDeg).toBeGreaterThanOrEqual(PROFILE_LIMITS.thresholdDeg.min);
      expect(profile.thresholdDeg).toBeLessThanOrEqual(PROFILE_LIMITS.thresholdDeg.max);
      expect(profile.graceSeconds).toBeGreaterThanOrEqual(PROFILE_LIMITS.graceSeconds.min);
      expect(profile.graceSeconds).toBeLessThanOrEqual(PROFILE_LIMITS.graceSeconds.max);
      expect(profile.frame).toBeNull();
    }
  });

  it('en clase solo pita y jugando no suena la alarma', () => {
    expect(DEFAULT_PROFILES.clase.maxAlertLevel).toBe('beep');
    expect(DEFAULT_PROFILES.juegos.maxAlertLevel).toBe('count');
    expect(DEFAULT_PROFILES.estudio.maxAlertLevel).toBe('count');
  });

  it('un perfil guardado en la 2.1 (sin los nuevos) recibe sus valores por defecto', () => {
    const saved = { sentado: { thresholdDeg: 30 }, 'de-pie': {}, clase: {} };
    const profiles = sanitizeProfiles(saved);
    expect(profiles.sentado.thresholdDeg).toBe(30);
    expect(profiles.estudio).toEqual(DEFAULT_PROFILES.estudio);
    expect(profiles.juegos).toEqual(DEFAULT_PROFILES.juegos);
  });

  it('lo corrupto vuelve al valor por defecto y lo fuera de rango se recorta', () => {
    const profile = sanitizeProfile({ thresholdDeg: 'mucho', graceSeconds: 999, maxAlertLevel: 'grito', ignoreBackward: 'sí' }, DEFAULT_PROFILES.sentado);
    expect(profile.thresholdDeg).toBe(DEFAULT_PROFILES.sentado.thresholdDeg);
    expect(profile.graceSeconds).toBe(PROFILE_LIMITS.graceSeconds.max);
    expect(profile.maxAlertLevel).toBe('alarm');
    expect(profile.ignoreBackward).toBe(true);
  });

  it('dice cómo está calibrado cada perfil', () => {
    expect(calibrationKind(DEFAULT_PROFILES.sentado)).toBe('none');
    const frame = { up: { x: 0, y: 1, z: 0 }, forward: null, side: null } as never;
    expect(calibrationKind({ ...DEFAULT_PROFILES.sentado, frame })).toBe('upright');
  });
});
