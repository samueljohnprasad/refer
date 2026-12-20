// ponytail: the light around H3's egg (CSS 154-163, 176-178, 182-184): the egg-tinted wash, the nest, the spinning rays that fade in at 1.4 s,
// the white flash and the eight sparks at the burst. `animation: ... both` holds the FIRST keyframe during the delay, so (as in the
// prototype) a small flash blob and eight tiny dots sit on the egg while it wobbles. Reduced motion: wash, nest and rays only.
import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';
import { eggTints } from '../theme/eggTheme';
import { OPEN_EASE } from './hatchEase';

const FILL = StyleSheet.absoluteFill;
const XMLNS = 'xmlns="http://www.w3.org/2000/svg"';
/** --energy */
const ENERGY = '#f5b942';

const washXml = (c: string): string => {
  const t = eggTints(c);
  return `<svg ${XMLNS} viewBox="0 0 100 100" preserveAspectRatio="none"><defs><radialGradient id="w" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(50 66) scale(70 45)"><stop offset="0" stop-color="${t.hatchInner}"/><stop offset=".6" stop-color="${t.hatchMid}"/><stop offset="1" stop-color="${t.hatchMid}" stop-opacity="0"/></radialGradient></defs><rect width="100" height="100" fill="url(#w)"/></svg>`;
};

/** repeating-conic-gradient(white .7 0-8deg, transparent 8-24deg) under mask radial-gradient(#000 20%, transparent 66%), farthest-corner r = 280*sqrt2 */
const RAYS = (() => {
  const pt = (deg: number): string => `${(280 + 400 * Math.sin((deg * Math.PI) / 180)).toFixed(1)} ${(280 - 400 * Math.cos((deg * Math.PI) / 180)).toFixed(1)}`;
  const wedges = Array.from({ length: 15 }, (_, k) => `<path d="M280 280L${pt(k * 24)}A400 400 0 0 1 ${pt(k * 24 + 8)}Z"/>`).join('');
  return `<svg ${XMLNS} viewBox="0 0 560 560"><defs><radialGradient id="r" cx="280" cy="280" r="396" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".2" stop-color="#fff" stop-opacity=".7"/><stop offset=".66" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><g fill="url(#r)">${wedges}</g></svg>`;
})();

const FLASH_XML = `<svg ${XMLNS} viewBox="0 0 130 130"><defs><radialGradient id="f" cx="65" cy="65" r="91.9" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset=".38" stop-color="#fff" stop-opacity=".85"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="130" height="130" fill="url(#f)"/></svg>`;

const GLOW_IN = {
  animationName: { from: { opacity: 0 }, to: { opacity: 0.55 } },
  animationDuration: '600ms', animationDelay: '1400ms', animationTimingFunction: 'ease', animationFillMode: 'both',
} as const;
const SPIN = {
  animationName: { from: { transform: [{ rotate: '0deg' }] }, to: { transform: [{ rotate: '360deg' }] } },
  animationDuration: '24s', animationIterationCount: 'infinite', animationTimingFunction: 'linear',
} as const;
const FLASH = {
  animationName: { from: { opacity: 1, transform: [{ scale: 0.3 }] }, to: { opacity: 0, transform: [{ scale: 3.4 }] } },
  animationDuration: '700ms', animationDelay: '1380ms', animationTimingFunction: OPEN_EASE, animationFillMode: 'both',
} as const;

/** burst target [x, y] per spark; odd ones are the small white ones */
const SPARKS: ReadonlyArray<readonly [number, number]> = [[-90, -60], [80, -70], [-110, 10], [110, 0], [-40, -110], [50, -105], [0, -130], [-70, 50]];
const SPARK_STYLES = SPARKS.map(([x, y]) => ({
  animationName: {
    from: { opacity: 1, transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 0.3 }] },
    to: { opacity: 0, transform: [{ translateX: x }, { translateY: y }, { scale: 1 }] },
  },
  animationDuration: '700ms', animationDelay: '1400ms', animationTimingFunction: OPEN_EASE, animationFillMode: 'both',
} as const));

/** behind the cub and egg: wash, nest, rays */
export function HatchBackdrop({ c, still }: { c: string; still: boolean }): React.JSX.Element {
  const t = useMemo(() => eggTints(c), [c]);
  const wash = useMemo(() => washXml(c), [c]);
  return (
    <>
      <View style={FILL} pointerEvents="none"><SvgXml xml={wash} width="100%" height="100%" preserveAspectRatio="none" /></View>
      <Animated.View
        pointerEvents="none"
        style={[{ position: 'absolute', left: '50%', marginLeft: -280, bottom: -160, width: 560, height: 560, opacity: 0.55 }, still ? null : GLOW_IN]}
      >
        <Animated.View style={[FILL, still ? null : SPIN]}><SvgXml xml={RAYS} width={560} height={560} /></Animated.View>
      </Animated.View>
      <View
        pointerEvents="none"
        style={{ position: 'absolute', left: '50%', marginLeft: -115, bottom: 96, width: 230, height: 46, borderRadius: '50%', backgroundColor: t.nest, opacity: 0.35 }}
      />
    </>
  );
}

/** in front of the egg: the flash and the sparks of the burst (nothing in reduced motion) */
export function HatchBurst({ still }: { still: boolean }): React.JSX.Element | null {
  if (still) return null;
  return (
    <>
      <Animated.View
        pointerEvents="none"
        style={[{ position: 'absolute', left: '50%', marginLeft: -65, bottom: 150, width: 130, height: 130, opacity: 0 }, FLASH]}
      >
        <SvgXml xml={FLASH_XML} width={130} height={130} />
      </Animated.View>
      {SPARK_STYLES.map((anim, i) => {
        const size = i % 2 ? 9 : 12;
        return (
          <Animated.View
            key={i}
            pointerEvents="none"
            style={[{ position: 'absolute', left: '50%', bottom: 200, width: size, height: size, borderRadius: size / 2, backgroundColor: i % 2 ? '#ffffff' : ENERGY, opacity: 0 }, anim]}
          />
        );
      })}
    </>
  );
}
