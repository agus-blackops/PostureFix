import { Platform, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { oriMark } from '../core/oriMark';
import { MOTION } from '../core/spring';
import { useTheme } from '../theme';
import { useReducedMotion, useSpringValue } from './motion';

/** El degradado va por la propiedad nativa en iOS/Android y por CSS en la web. */
export const gradientStyle = (image: string): ViewStyle =>
  (Platform.OS === 'web' ? { backgroundImage: image } : { experimental_backgroundImage: image }) as ViewStyle;

/** La aurora como relleno o trazo de un SVG: `url(#id)`. */
export function AuroraGradient({ id }: { id: string }) {
  const { colors } = useTheme();
  const [orange, magenta, violet, cyan] = colors.aurora;
  return (
    <Defs>
      <LinearGradient id={id} x1="0" y1="1" x2="1" y2="0">
        <Stop offset="0" stopColor={orange} />
        <Stop offset="0.35" stopColor={magenta} />
        <Stop offset="0.68" stopColor={violet} />
        <Stop offset="1" stopColor={cyan} />
      </LinearGradient>
    </Defs>
  );
}

/** El logo vivo de ORI: la espalda se curva con `bend` (0 recta, 1 encorvada). */
export function OriMark({ size, bend = 0 }: { size: number; bend?: number }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const shown = useSpringValue(bend, MOTION.spatialDefault, reduced);
  const { head, spine } = oriMark(shown);
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <AuroraGradient id="ori-mark" />
      <Circle cx={50} cy={50} r={44} stroke="url(#ori-mark)" strokeWidth={8} fill="none" />
      <Circle cx={head.x} cy={head.y} r={6.5} fill={colors.label} />
      <Path d={spine} stroke={colors.label} strokeWidth={7} strokeLinecap="round" fill="none" />
    </Svg>
  );
}
