/**
 * El logo de ORI: una cabeza y una espalda dentro de un anillo. En la app está
 * vivo: la espalda se curva con tu inclinación y se endereza contigo.
 *
 * Coordenadas de un cuadro de 100 × 100. Con `bend` 0 es una línea recta y con
 * 1, la espalda encorvada del logo de siempre.
 */
export interface OriMarkShape {
  head: { x: number; y: number };
  spine: string;
}

const lerp = (a: number, b: number, k: number) => Math.round((a + (b - a) * k) * 100) / 100;

export function oriMark(bend: number): OriMarkShape {
  const k = Number.isFinite(bend) ? Math.min(1, Math.max(0, bend)) : 0;
  const p = (straight: number, curved: number) => lerp(straight, curved, k);
  return {
    head: { x: p(50, 58), y: p(29, 33) },
    spine: `M${p(50, 53)} ${p(41, 43)} C${p(50, 40)} ${p(51, 48)} ${p(50, 40)} ${p(62, 64)} ${p(50, 52)} ${p(74, 74)}`,
  };
}
