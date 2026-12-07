/**
 * «Aprende» (2.2): consejos cortos de postura y ergonomía, mitos frecuentes y
 * una lista de comprobación del puesto de estudio o trabajo. Es contenido, no
 * consejo médico: la nota de `LEARN_DISCLAIMER` se enseña siempre con él. Todo
 * es puro y sin red, como el resto del núcleo.
 */

export const LEARN_DISCLAIMER =
  'Esto es información general, no un consejo médico. Si tienes un dolor que no se va, hormigueo o pérdida de fuerza, habla con un profesional de la salud.';

export type LessonCategory = 'puesto' | 'habitos' | 'movil' | 'mitos';

export const CATEGORY_NAMES: Record<LessonCategory, string> = {
  puesto: 'Tu puesto',
  habitos: 'Hábitos',
  movil: 'Móvil y mochila',
  mitos: 'Mitos',
};

export interface Lesson {
  id: string;
  category: LessonCategory;
  title: string;
  /** Una frase que se entiende sin abrir la lección. */
  summary: string;
  /** Párrafos cortos. */
  body: string[];
}

export const LESSONS: Lesson[] = [
  {
    id: 'pantalla-altura',
    category: 'puesto',
    title: 'La pantalla, a la altura de los ojos',
    summary: 'El borde de arriba de la pantalla, a la altura de tus ojos o un poco por debajo.',
    body: [
      'Si la pantalla está baja, la cabeza se adelanta y el cuello trabaja de más. Si el portátil está sobre la mesa, súbelo con una pila de libros y usa un teclado aparte si puedes.',
      'Prueba rápida: siéntate recto, cierra los ojos, ábrelos y fíjate adónde miras. Esa es la altura donde debería estar el centro de la pantalla.',
    ],
  },
  {
    id: 'silla-pies',
    category: 'puesto',
    title: 'Pies apoyados, rodillas dobladas',
    summary: 'Los pies planos en el suelo y las rodillas más o menos en ángulo recto.',
    body: [
      'Si tus pies no llegan al suelo, apóyalos sobre una caja o una mochila. Colgar las piernas presiona la parte de atrás de los muslos.',
      'Y no te hace falta cruzar las piernas siempre: si lo haces, cambia de pierna a menudo.',
    ],
  },
  {
    id: 'codos',
    category: 'puesto',
    title: 'Codos cerca del cuerpo',
    summary: 'Antebrazos apoyados o al aire, con los codos cerca y las muñecas rectas.',
    body: [
      'Teclear con los hombros subidos cansa el cuello. Acerca la silla a la mesa para que los codos queden pegados al cuerpo, más o menos doblados en ángulo recto.',
      'Las muñecas, rectas: ni dobladas hacia arriba ni hacia abajo. Un reposamuñecas sirve para descansar, no para teclear apoyado.',
    ],
  },
  {
    id: 'luz',
    category: 'puesto',
    title: 'Luz sin reflejos',
    summary: 'Ni una ventana detrás de la pantalla ni un reflejo delante.',
    body: [
      'Si ves tu reflejo en la pantalla, te inclinas sin darte cuenta para verla mejor. Coloca la pantalla de lado respecto a la ventana.',
      'Una luz suave sobre el cuaderno, desde el lado contrario a tu mano de escribir, evita sombras.',
    ],
  },
  {
    id: 'mejor-postura',
    category: 'habitos',
    title: 'La mejor postura es la siguiente',
    summary: 'No hay una postura perfecta que aguantar horas: cambiar es lo sano.',
    body: [
      'El cuerpo está hecho para moverse. Cualquier postura, incluso una buena, cansa si te quedas así mucho rato.',
      'Por eso PostureFix no solo mira el ángulo: también te propone estirar y levantarte. Cambia de postura cada media hora, más o menos.',
    ],
  },
  {
    id: 'pausa-30',
    category: 'habitos',
    title: 'Una pausa cada 30 o 45 minutos',
    summary: 'Levantarte un minuto vale más que una gran pausa al final.',
    body: [
      'Basta con levantarte, rellenar el agua o mirar por la ventana. Puedes activar el recordatorio de levantarse en Ajustes.',
      'Si estás de clase, la rutina «En clase, sin que se note» se hace sin salir de tu sitio.',
    ],
  },
  {
    id: 'veinte-veinte',
    category: 'habitos',
    title: 'La regla 20-20-20',
    summary: 'Cada 20 minutos, mira algo a 6 metros durante 20 segundos.',
    body: [
      'Es un truco muy repetido para descansar la vista de la pantalla. No cura nada, pero te obliga a levantar la mirada y a soltar el cuello.',
      'En Labs tienes la rutina «Ojos», que lo convierte en un minuto guiado.',
    ],
  },
  {
    id: 'agua',
    category: 'habitos',
    title: 'Beber agua te hace levantarte',
    summary: 'Una botella un poco lejos de la mesa es una pausa gratis.',
    body: [
      'Nadie se acuerda de levantarse, pero todos acabamos teniendo sed. Deja la botella o el vaso un poco lejos y tendrás un motivo para moverte.',
    ],
  },
  {
    id: 'dormir',
    category: 'habitos',
    title: 'Dormir y la espalda',
    summary: 'Una almohada que mantenga el cuello alineado con la espalda.',
    body: [
      'Ni demasiado alta ni demasiado baja: el cuello debería quedar en línea con el resto de la columna. Si te duele el cuello por las mañanas, prueba a cambiar la altura de la almohada.',
    ],
  },
  {
    id: 'movil-altura',
    category: 'movil',
    title: 'Sube el móvil, no bajes el cuello',
    summary: 'Cuanto más baja miras, más trabaja el cuello: levanta el móvil.',
    body: [
      'Al mirar hacia abajo, la cabeza se adelanta y los músculos del cuello tiran de más. Sube el móvil hacia la altura de los ojos y apoya el codo en el cuerpo o en la mesa.',
      'Si lo usas mucho rato, ponlo en un soporte o apóyalo en algo, en lugar de sostenerlo en las rodillas.',
    ],
  },
  {
    id: 'mochila',
    category: 'movil',
    title: 'La mochila, con las dos asas',
    summary: 'Pegada a la espalda, con las dos asas y lo pesado cerca del cuerpo.',
    body: [
      'Una sola asa te inclina hacia un lado. Ajusta las correas para que la mochila quede alta y pegada a la espalda, no colgando a la altura del trasero.',
      'Se suele recomendar que no pase del 10-15 % de tu peso. Lleva solo lo que vayas a usar ese día.',
    ],
  },
  {
    id: 'cama',
    category: 'movil',
    title: 'En la cama, con apoyo',
    summary: 'Si usas el portátil o el móvil tumbado, apoya la espalda y sube la pantalla.',
    body: [
      'Estirado boca abajo con el cuello girado es lo que más cansa. Siéntate con la espalda apoyada y coloca una almohada bajo los brazos o el portátil.',
    ],
  },
  {
    id: 'mito-recto',
    category: 'mitos',
    title: 'Mito: hay que estar siempre recto como una regla',
    summary: 'Una postura rígida también cansa; lo que ayuda es variar.',
    body: [
      'Estar muy tieso gasta energía y acaba doliendo. Una postura relajada, con la espalda apoyada y los hombros sueltos, es mejor que forzar «el pecho fuera» todo el rato.',
    ],
  },
  {
    id: 'mito-corrector',
    category: 'mitos',
    title: 'Mito: un corrector de postura te arregla la espalda',
    summary: 'Puede servir de recordatorio, pero no es una solución por sí solo.',
    body: [
      'La evidencia de que los correctores arreglen la postura a largo plazo es limitada, y si los usas sin parar tus músculos trabajan menos. Moverte y fortalecer la espalda suma más.',
      'PostureFix hace algo parecido a un recordatorio: te avisa, y eres tú quien se endereza.',
    ],
  },
  {
    id: 'mito-dolor',
    category: 'mitos',
    title: 'Mito: el dolor de espalda siempre es por la postura',
    summary: 'Influyen el sueño, el estrés, el sedentarismo y más cosas.',
    body: [
      'La postura es una parte, no la única. Dormir poco, ir con estrés y pasar horas sin moverte también cuentan. Si el dolor es fuerte o dura, consulta con un profesional.',
    ],
  },
];

export function lessonsIn(category: LessonCategory): Lesson[] {
  return LESSONS.filter((lesson) => lesson.category === category);
}

/**
 * La lección del día: una distinta cada día y estable durante el mismo día
 * (la misma entre reinicios de la app).
 */
export function lessonOfTheDay(timestamp: number): Lesson {
  const date = new Date(timestamp);
  const dayNumber = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  return LESSONS[((dayNumber % LESSONS.length) + LESSONS.length) % LESSONS.length];
}

export interface ChecklistItem {
  id: string;
  text: string;
  /** Qué hacer si no se cumple. */
  fix: string;
}

export const CHECKLIST: ChecklistItem[] = [
  { id: 'pies', text: 'Tengo los pies apoyados en el suelo o en un reposapiés.', fix: 'Apóyalos sobre una caja o una mochila.' },
  { id: 'rodillas', text: 'Mis rodillas están más o menos en ángulo recto.', fix: 'Sube o baja un poco la silla, o usa un cojín.' },
  { id: 'respaldo', text: 'Mi espalda baja se apoya en el respaldo.', fix: 'Acércate al fondo del asiento o pon un cojín pequeño tras la espalda baja.' },
  { id: 'codos', text: 'Mis codos quedan cerca del cuerpo, doblados en ángulo recto.', fix: 'Acerca la silla a la mesa y baja los hombros.' },
  { id: 'munecas', text: 'Mis muñecas están rectas al teclear.', fix: 'Aleja un poco el teclado y apoya los antebrazos.' },
  { id: 'pantalla-altura', text: 'La parte de arriba de la pantalla queda a la altura de mis ojos.', fix: 'Sube el portátil con libros o un soporte.' },
  { id: 'pantalla-distancia', text: 'La pantalla está a un brazo de distancia.', fix: 'Aléjala o acércala hasta leer sin inclinarte.' },
  { id: 'luz', text: 'No hay reflejos en la pantalla ni una ventana detrás.', fix: 'Gira la pantalla o cierra la persiana.' },
  { id: 'pausas', text: 'Me levanto o cambio de postura cada media hora.', fix: 'Activa el recordatorio de levantarse en Ajustes.' },
  { id: 'agua', text: 'Tengo agua cerca y me levanto a rellenarla.', fix: 'Deja la botella a unos pasos de la mesa.' },
];

export interface ChecklistResult {
  done: number;
  total: number;
  /** De 0 a 1. */
  ratio: number;
  /** Los pasos que faltan, en orden. */
  missing: ChecklistItem[];
  verdict: 'empieza' | 'bien' | 'casi' | 'completo';
}

export function checklistResult(checked: readonly string[]): ChecklistResult {
  const valid = new Set(CHECKLIST.map((item) => item.id));
  const done = new Set(checked.filter((id) => valid.has(id)));
  const missing = CHECKLIST.filter((item) => !done.has(item.id));
  const ratio = CHECKLIST.length > 0 ? done.size / CHECKLIST.length : 0;
  return {
    done: done.size,
    total: CHECKLIST.length,
    ratio,
    missing,
    verdict: ratio >= 1 ? 'completo' : ratio >= 0.8 ? 'casi' : ratio >= 0.4 ? 'bien' : 'empieza',
  };
}

/** Lo guardado en disco: solo los identificadores que existen, sin repetir. */
export function sanitizeChecklist(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set(CHECKLIST.map((item) => item.id));
  return [...new Set(raw.filter((id): id is string => typeof id === 'string' && valid.has(id)))];
}
