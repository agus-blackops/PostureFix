/**
 * Paletas de ORI: noche violeta (oscura) y papel lila (clara). Los nombres
 * siguen a Apple: `label` para el texto, `fill` para los rellenos
 * translúcidos, `separator` para las líneas y `tint` para el acento, que en
 * ORI es magenta. El naranja de siempre se queda para lo que siempre quiso
 * decir: «enderézate». La aurora (naranja → magenta → violeta → cian) es la
 * firma de la versión y solo sale en el anillo, el logo y el botón principal.
 */
export interface Palette {
  background: string;
  tint: string;
  /** El acento cuando va como texto (en claro, más oscuro para que se lea). */
  tintText: string;
  /** Texto encima del acento y del botón aurora. */
  onTint: string;
  /** Los cuatro colores de la aurora, para trazos. */
  aurora: readonly [string, string, string, string];
  /** La aurora del botón principal: tres tonos sobre los que se lee `onTint`. */
  buttonAurora: readonly [string, string, string];
  /** Aviso en curso: el pitido y la cuenta. */
  orange: string;
  label: string;
  secondaryLabel: string;
  tertiaryLabel: string;
  quaternaryLabel: string;
  separator: string;
  fill: string;
  secondaryFill: string;
  tertiaryFill: string;
  quaternaryFill: string;
  /** Gris de «en pausa». */
  neutral: string;
  green: string;
  yellow: string;
  red: string;
  /** Texto encima de un color de estado. */
  onStatus: string;
  glassFallback: string;
  glassFallbackThick: string;
  glassHighlight: string;
  glassEdge: string;
  scrim: string;
}

export const DARK: Palette = {
  background: '#0B0812',
  tint: '#FF4D94',
  tintText: '#FF7DB0',
  onTint: '#240312',
  aurora: ['#FF7A29', '#FF3D8B', '#8B5CF6', '#22D3EE'],
  buttonAurora: ['#FF8A45', '#FF5C9E', '#A78BFA'],
  orange: '#FF8A3D',
  label: '#FFFFFF',
  secondaryLabel: 'rgba(238, 233, 250, 0.66)',
  tertiaryLabel: 'rgba(238, 233, 250, 0.42)',
  quaternaryLabel: 'rgba(238, 233, 250, 0.2)',
  separator: 'rgba(235, 228, 255, 0.12)',
  fill: 'rgba(128, 118, 152, 0.38)',
  secondaryFill: 'rgba(128, 118, 152, 0.3)',
  tertiaryFill: 'rgba(128, 118, 152, 0.22)',
  quaternaryFill: 'rgba(128, 118, 152, 0.15)',
  neutral: '#A098B2',
  green: '#30D158',
  yellow: '#FFD60A',
  red: '#FF453A',
  onStatus: '#120D1C',
  glassFallback: 'rgba(40, 32, 58, 0.62)',
  glassFallbackThick: 'rgba(27, 21, 41, 0.93)',
  glassHighlight: 'rgba(255, 255, 255, 0.14)',
  glassEdge: 'rgba(255, 255, 255, 0.06)',
  scrim: 'rgba(4, 2, 10, 0.56)',
};

export const LIGHT: Palette = {
  background: '#F6F3FB',
  tint: '#CF1D68',
  tintText: '#AD1457',
  onTint: '#FFFFFF',
  aurora: ['#F26B1D', '#E0287A', '#7444E8', '#0E9FBF'],
  buttonAurora: ['#C2410C', '#BE185D', '#6D28D9'],
  orange: '#B84A06',
  label: '#1A1426',
  secondaryLabel: 'rgba(46, 34, 68, 0.72)',
  tertiaryLabel: 'rgba(46, 34, 68, 0.5)',
  quaternaryLabel: 'rgba(46, 34, 68, 0.24)',
  separator: 'rgba(46, 34, 68, 0.14)',
  fill: 'rgba(98, 82, 128, 0.22)',
  secondaryFill: 'rgba(98, 82, 128, 0.17)',
  tertiaryFill: 'rgba(98, 82, 128, 0.12)',
  quaternaryFill: 'rgba(98, 82, 128, 0.08)',
  neutral: '#746A86',
  green: '#1B7F41',
  yellow: '#9A6100',
  red: '#CB2F24',
  onStatus: '#FFFFFF',
  glassFallback: 'rgba(255, 255, 255, 0.74)',
  glassFallbackThick: 'rgba(253, 251, 255, 0.95)',
  glassHighlight: 'rgba(255, 255, 255, 0.95)',
  glassEdge: 'rgba(46, 34, 68, 0.09)',
  scrim: 'rgba(18, 10, 32, 0.34)',
};
