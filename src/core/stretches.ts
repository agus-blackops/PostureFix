/**
 * Estiramientos guiados de PostureFix Labs: rutinas cortas para hacer sentado,
 * cada una con sus pasos cronometrados. Son movimientos suaves de los que se
 * recomiendan para quien pasa horas delante de una pantalla; nada de rebotes
 * ni posturas forzadas. La interfaz sólo pregunta aquí en qué paso va.
 */

export interface StretchStep {
  title: string;
  /** Lo que dice la voz y lo que se lee en pantalla. */
  instruction: string;
  seconds: number;
}

export const ROUTINE_IDS = ['cuello', 'hombros', 'espalda', 'ojos', 'munecas', 'lumbar', 'express', 'pupitre', 'piernas', 'respira'] as const;
export type RoutineId = (typeof ROUTINE_IDS)[number];

/** Dónde se puede hacer: sentado en la silla, de pie, o sin que nadie se entere. */
export type RoutineSetting = 'sentado' | 'de-pie' | 'discreta';

export interface Routine {
  id: RoutineId;
  title: string;
  subtitle: string;
  /** Dónde se puede hacer; una rutina puede valer para varios sitios. */
  where: RoutineSetting[];
  steps: StretchStep[];
}

export const SAFETY_NOTE = 'Muévete despacio y sin dolor. Si algo duele, para.';

export const ROUTINES: Routine[] = [
  {
    id: 'cuello',
    title: 'Cuello',
    subtitle: 'Para cuando llevas rato mirando abajo',
    where: ['sentado', 'discreta'],
    steps: [
      {
        title: 'Barbilla atrás',
        instruction: 'Lleva la barbilla hacia atrás, como si hicieras papada, sin bajar la cabeza. Aguanta y suelta.',
        seconds: 20,
      },
      {
        title: 'Oreja al hombro derecho',
        instruction: 'Inclina la cabeza y acerca la oreja derecha al hombro, sin subir el hombro. Respira despacio.',
        seconds: 20,
      },
      {
        title: 'Oreja al hombro izquierdo',
        instruction: 'Ahora al otro lado: la oreja izquierda hacia el hombro izquierdo.',
        seconds: 20,
      },
      {
        title: 'Barbilla al pecho',
        instruction: 'Baja la barbilla hacia el pecho y nota cómo se estira la nuca.',
        seconds: 20,
      },
      {
        title: 'Giros lentos',
        instruction: 'Gira la cabeza despacio hacia la derecha y luego hacia la izquierda, mirando por encima del hombro.',
        seconds: 20,
      },
    ],
  },
  {
    id: 'hombros',
    title: 'Hombros',
    subtitle: 'Para soltar la tensión de arriba',
    where: ['sentado', 'de-pie'],
    steps: [
      {
        title: 'Círculos hacia atrás',
        instruction: 'Sube los hombros hacia las orejas y dibuja círculos grandes hacia atrás.',
        seconds: 20,
      },
      {
        title: 'Junta los omóplatos',
        instruction: 'Lleva los omóplatos hacia atrás y abajo, como si sujetaras un lápiz entre ellos. Aguanta tres segundos y suelta.',
        seconds: 30,
      },
      {
        title: 'Brazo derecho cruzado',
        instruction: 'Cruza el brazo derecho por delante del pecho y acércalo con la otra mano.',
        seconds: 20,
      },
      {
        title: 'Brazo izquierdo cruzado',
        instruction: 'Ahora el brazo izquierdo, acercándolo con la mano derecha.',
        seconds: 20,
      },
      {
        title: 'Abre el pecho',
        instruction: 'Entrelaza las manos detrás de la espalda, estira los brazos y abre el pecho mirando al frente.',
        seconds: 20,
      },
    ],
  },
  {
    id: 'espalda',
    title: 'Espalda',
    subtitle: 'Para despegarte de la silla',
    where: ['sentado'],
    steps: [
      {
        title: 'Gato y vaca',
        instruction: 'Manos en las rodillas. Saca pecho arqueando la espalda y luego redondéala mirando al ombligo. Despacio.',
        seconds: 30,
      },
      {
        title: 'Giro a la derecha',
        instruction: 'Siéntate recto y gira el tronco hacia la derecha, apoyando la mano en el respaldo.',
        seconds: 20,
      },
      {
        title: 'Giro a la izquierda',
        instruction: 'Vuelve al centro y gira ahora hacia la izquierda.',
        seconds: 20,
      },
      {
        title: 'Crece hacia arriba',
        instruction: 'Entrelaza los dedos y estira los brazos hacia el techo, como si te tiraran de la coronilla.',
        seconds: 20,
      },
      {
        title: 'Cuelga hacia delante',
        instruction: 'Deja caer el tronco despacio hacia las rodillas con la cabeza suelta. Sube poco a poco.',
        seconds: 20,
      },
    ],
  },
  {
    id: 'ojos',
    title: 'Ojos',
    subtitle: 'Descansar la vista de la pantalla',
    where: ['sentado', 'de-pie', 'discreta'],
    steps: [
      {
        title: 'Mira lejos',
        instruction: 'Aparta la vista de la pantalla y mira algo que esté lejos, a unos seis metros o más. Una ventana sirve.',
        seconds: 20,
      },
      {
        title: 'Parpadea',
        instruction: 'Parpadea despacio y completo, diez veces. Con la pantalla se parpadea menos y los ojos se secan.',
        seconds: 15,
      },
      {
        title: 'Cerca y lejos',
        instruction: 'Mira tu pulgar a un brazo de distancia y luego algo lejano. Alterna sin prisa.',
        seconds: 25,
      },
      {
        title: 'Círculos con la mirada',
        instruction: 'Sin mover la cabeza, dibuja con los ojos un círculo grande hacia la derecha y luego hacia la izquierda.',
        seconds: 25,
      },
      {
        title: 'Palmas sobre los ojos',
        instruction: 'Frota las palmas para calentarlas y apóyalas, sin presionar, sobre los ojos cerrados. Respira despacio.',
        seconds: 25,
      },
    ],
  },
  {
    id: 'munecas',
    title: 'Muñecas y manos',
    subtitle: 'Para quien teclea o usa el móvil mucho rato',
    where: ['sentado', 'de-pie', 'discreta'],
    steps: [
      {
        title: 'Círculos de muñeca',
        instruction: 'Con los brazos delante, dibuja círculos con las muñecas, cinco hacia un lado y cinco hacia el otro.',
        seconds: 20,
      },
      {
        title: 'Palma hacia abajo',
        instruction: 'Estira el brazo con la palma hacia abajo y, con la otra mano, tira suave de los dedos hacia ti.',
        seconds: 20,
      },
      {
        title: 'Palma hacia arriba',
        instruction: 'Ahora con la palma hacia arriba, tira suave de los dedos hacia abajo. Cambia de brazo a mitad.',
        seconds: 25,
      },
      {
        title: 'Puño y estrella',
        instruction: 'Cierra los puños con suavidad y ábrelos estirando los dedos todo lo que puedas. Repite despacio.',
        seconds: 20,
      },
      {
        title: 'Sacude las manos',
        instruction: 'Deja caer los brazos y sacude las manos sueltas unos segundos, como si se te hubieran dormido.',
        seconds: 15,
      },
    ],
  },
  {
    id: 'lumbar',
    title: 'Zona lumbar',
    subtitle: 'Para la parte baja de la espalda',
    where: ['sentado'],
    steps: [
      {
        title: 'Pelvis adelante y atrás',
        instruction: 'Sentado al borde de la silla, balancea la pelvis: arquea un poco la espalda baja y luego redondéala. Muy despacio.',
        seconds: 25,
      },
      {
        title: 'Rodilla al pecho derecha',
        instruction: 'Sujeta la rodilla derecha con las manos y acércala al pecho sin encorvar la espalda. Respira.',
        seconds: 20,
      },
      {
        title: 'Rodilla al pecho izquierda',
        instruction: 'Cambia de pierna: la rodilla izquierda hacia el pecho.',
        seconds: 20,
      },
      {
        title: 'Giro suave',
        instruction: 'Cruza una pierna sobre la otra y gira el tronco hacia el lado de arriba, con la mano en el respaldo. Cambia de lado a mitad.',
        seconds: 40,
      },
      {
        title: 'Siéntate alto',
        instruction: 'Apoya los pies en el suelo, apoya la espalda baja en el respaldo y crece hacia arriba. Quédate así.',
        seconds: 15,
      },
    ],
  },
  {
    id: 'express',
    title: 'Pausa de un minuto',
    subtitle: 'Cuando solo tienes un momento',
    where: ['sentado', 'de-pie'],
    steps: [
      {
        title: 'Crece hacia arriba',
        instruction: 'Entrelaza los dedos y estira los brazos hacia el techo. Respira hondo.',
        seconds: 15,
      },
      {
        title: 'Hombros atrás',
        instruction: 'Dibuja tres círculos grandes con los hombros hacia atrás y deja caer los brazos.',
        seconds: 15,
      },
      {
        title: 'Cuello suelto',
        instruction: 'Inclina la oreja hacia un hombro y luego hacia el otro, sin subir los hombros.',
        seconds: 15,
      },
      {
        title: 'Mira lejos',
        instruction: 'Levanta la vista y mira algo lejano mientras respiras tranquilo.',
        seconds: 15,
      },
    ],
  },
  {
    id: 'pupitre',
    title: 'En clase, sin que se note',
    subtitle: 'Movimientos pequeños para hacer en tu sitio',
    where: ['discreta', 'sentado'],
    steps: [
      {
        title: 'Omóplatos atrás',
        instruction: 'Sin levantar las manos de la mesa, junta los omóplatos hacia atrás y abajo. Aguanta tres segundos y suelta.',
        seconds: 20,
      },
      {
        title: 'Hombros arriba y abajo',
        instruction: 'Sube los hombros hacia las orejas, aguanta un segundo y suéltalos del todo. Repite despacio.',
        seconds: 20,
      },
      {
        title: 'Muñecas bajo la mesa',
        instruction: 'Baja las manos y mueve las muñecas en círculos, abre y cierra los dedos.',
        seconds: 20,
      },
      {
        title: 'Tobillos y piernas',
        instruction: 'Estira una pierna, dibuja círculos con el tobillo y cambia de pierna. Después apoya los dos pies en el suelo.',
        seconds: 30,
      },
      {
        title: 'Espalda alta',
        instruction: 'Respira hondo y, al soltar el aire, siéntate un poco más alto, con las costillas sobre la pelvis.',
        seconds: 20,
      },
    ],
  },
  {
    id: 'piernas',
    title: 'Piernas y circulación',
    subtitle: 'Para ponerte de pie después de mucho rato sentado',
    where: ['de-pie'],
    steps: [
      {
        title: 'Ponte de pie',
        instruction: 'Levántate despacio, con una mano en la mesa si lo necesitas, y reparte el peso entre los dos pies.',
        seconds: 15,
      },
      {
        title: 'Talones y puntillas',
        instruction: 'Sube a las puntillas y baja; luego levanta las puntas de los pies apoyándote en los talones. Repite.',
        seconds: 25,
      },
      {
        title: 'Gemelo derecho',
        instruction: 'Da un paso atrás con la pierna derecha, con el talón en el suelo, y nota cómo se estira el gemelo.',
        seconds: 25,
      },
      {
        title: 'Gemelo izquierdo',
        instruction: 'Cambia: la pierna izquierda atrás, con el talón en el suelo.',
        seconds: 25,
      },
      {
        title: 'Marcha en el sitio',
        instruction: 'Camina sin moverte del sitio levantando las rodillas, con calma, balanceando los brazos.',
        seconds: 30,
      },
    ],
  },
  {
    id: 'respira',
    title: 'Respirar un minuto',
    subtitle: 'Bajar la tensión antes de un examen o una charla',
    where: ['sentado', 'de-pie', 'discreta'],
    steps: [
      {
        title: 'Siéntate cómodo',
        instruction: 'Apoya los pies, suelta los hombros y pon una mano sobre el abdomen.',
        seconds: 10,
      },
      {
        title: 'Inspira por la nariz',
        instruction: 'Respira despacio por la nariz contando hasta cuatro, notando cómo se hincha el abdomen.',
        seconds: 15,
      },
      {
        title: 'Suelta el aire',
        instruction: 'Suelta el aire despacio por la boca contando hasta cuatro, o un poco más. Repite el ciclo a tu ritmo.',
        seconds: 25,
      },
      {
        title: 'Hombros sueltos',
        instruction: 'Con la última respiración, deja caer los hombros y relaja la mandíbula.',
        seconds: 10,
      },
    ],
  },
];

export function routineDurationMs(routine: Routine): number {
  return routine.steps.reduce((total, step) => total + step.seconds * 1000, 0);
}

export interface RoutinePosition {
  /** Paso en curso; al terminar se queda en el último. */
  index: number;
  stepElapsedMs: number;
  stepRemainingMs: number;
  /** Avance del paso en curso, de 0 a 1. */
  stepProgress: number;
  /** Avance de la rutina entera, de 0 a 1. */
  progress: number;
  done: boolean;
}

/** En qué paso va una rutina tras `elapsedMs` de reloj (sin contar pausas). */
export function positionAt(routine: Routine, elapsedMs: number): RoutinePosition {
  const total = routineDurationMs(routine);
  const elapsed = Math.min(Math.max(0, elapsedMs), total);
  let start = 0;
  for (let index = 0; index < routine.steps.length; index++) {
    const length = routine.steps[index].seconds * 1000;
    const isLast = index === routine.steps.length - 1;
    if (elapsed < start + length || isLast) {
      const stepElapsedMs = Math.min(elapsed - start, length);
      return {
        index,
        stepElapsedMs,
        stepRemainingMs: length - stepElapsedMs,
        stepProgress: length > 0 ? stepElapsedMs / length : 1,
        progress: total > 0 ? elapsed / total : 1,
        done: elapsed >= total,
      };
    }
    start += length;
  }
  return { index: 0, stepElapsedMs: 0, stepRemainingMs: 0, stepProgress: 1, progress: 1, done: true };
}

/** Cuándo empieza el paso `index`, para saltar al anterior o al siguiente. */
export function stepStartMs(routine: Routine, index: number): number {
  const clamped = Math.min(Math.max(0, index), routine.steps.length);
  return routine.steps.slice(0, clamped).reduce((total, step) => total + step.seconds * 1000, 0);
}

export function routineById(id: string): Routine | undefined {
  return ROUTINES.find((routine) => routine.id === id);
}

/** Las rutinas que valen para un sitio: sentado, de pie o discretas. */
export function routinesFor(setting: RoutineSetting): Routine[] {
  return ROUTINES.filter((routine) => routine.where.includes(setting));
}

/**
 * Qué rutinas conviene enseñar primero según el perfil de vigilancia: en
 * clase, las discretas; de pie, las de piernas; el resto, las de espalda y
 * ojos. Siempre salen todas; solo cambia el orden.
 */
const PRIORITY: Record<string, RoutineId[]> = {
  sentado: ['espalda', 'lumbar', 'cuello', 'ojos'],
  'de-pie': ['piernas', 'hombros', 'express'],
  clase: ['pupitre', 'ojos', 'respira'],
  estudio: ['ojos', 'cuello', 'munecas', 'express'],
  juegos: ['munecas', 'ojos', 'express', 'piernas'],
};

export function orderedRoutines(profile: string): Routine[] {
  const first = PRIORITY[profile] ?? [];
  const rank = (routine: Routine) => {
    const index = first.indexOf(routine.id);
    return index === -1 ? first.length : index;
  };
  return [...ROUTINES].sort((a, b) => rank(a) - rank(b) || ROUTINE_IDS.indexOf(a.id) - ROUTINE_IDS.indexOf(b.id));
}
