import { DARK, LIGHT, type Palette } from '../palettes';

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** Contraste de la WCAG entre dos colores opacos. */
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe.each([
  ['oscura', DARK],
  ['clara', LIGHT],
] as [string, Palette][])('paleta %s', (_name, palette) => {
  it('el texto del botón se lee en toda la aurora y sobre el acento', () => {
    for (const color of [...palette.buttonAurora, palette.tint]) {
      expect(contrast(palette.onTint, color)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('los textos de color se leen sobre el fondo', () => {
    for (const color of [palette.label, palette.tintText, palette.orange, palette.green, palette.yellow, palette.red, palette.neutral]) {
      expect(contrast(color, palette.background)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
