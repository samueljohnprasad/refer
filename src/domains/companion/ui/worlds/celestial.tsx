// The sun/moon glow shared by every happi-worlds.js Region (Aurora Fjord, Cliff Coast, Starlight Dunes, Mushroom
// Glen, Cloud Harbor), ported verbatim from its `renderCelestialDefs`/`renderCelestialOrb` (:10-35) — one factoring
// in the prototype too, not something invented for this port.
import React from 'react';
import { Circle, Path, RadialGradient, Stop } from 'react-native-svg';
import type { Sky } from '../denPalettes';

export function CelestialDefs({ id, sky, isNight, isSunset }: { id: string; sky: Sky; isNight: boolean; isSunset: boolean }): React.JSX.Element {
  const glow = isNight ? '#DCE8FF' : isSunset ? '#FF9E6D' : '#FFF3B0';
  return (
    <RadialGradient id={id} cx="50%" cy="50%" r="50%">
      <Stop offset={0} stopColor={sky.core} stopOpacity={isNight ? 0.42 : 0.55} />
      <Stop offset={0.45} stopColor={glow} stopOpacity={isNight ? 0.16 : 0.24} />
      <Stop offset={1} stopColor={glow} stopOpacity={0} />
    </RadialGradient>
  );
}

const STARS = [[52, 28, 1.0], [118, 44, 0.75], [196, 24, 1.1], [274, 38, 0.8], [348, 22, 1.05], [488, 34, 0.9], [528, 58, 0.75]] as const;

export function CelestialOrb({
  cx, cy, coronaId, sky, isNight, isSunset, skyMaskColor,
}: {
  cx: number; cy: number; coronaId: string; sky: Sky; isNight: boolean; isSunset: boolean; skyMaskColor: string;
}): React.JSX.Element {
  return (
    <>
      {(isNight || isSunset) && STARS.map(([sx, sy, sc]) => (
        <Path
          key={sx}
          d={`M${sx} ${(sy - 3.6 * sc).toFixed(1)} L${(sx + 0.9 * sc).toFixed(1)} ${(sy - 0.9 * sc).toFixed(1)} L${(sx + 3.6 * sc).toFixed(1)} ${sy} L${(sx + 0.9 * sc).toFixed(1)} ${(sy + 0.9 * sc).toFixed(1)} L${sx} ${(sy + 3.6 * sc).toFixed(1)} L${(sx - 0.9 * sc).toFixed(1)} ${(sy + 0.9 * sc).toFixed(1)} L${(sx - 3.6 * sc).toFixed(1)} ${sy} L${(sx - 0.9 * sc).toFixed(1)} ${(sy - 0.9 * sc).toFixed(1)} Z`}
          fill="#FFFFFF"
          opacity={isNight ? 0.86 : 0.38}
        />
      ))}
      <Circle cx={cx} cy={cy} r={58} fill={`url(#${coronaId})`} />
      <Circle cx={cx} cy={cy} r={26} fill={sky.sun} opacity={isNight ? 0.24 : 0.34} />
      <Circle cx={cx} cy={cy} r={isNight ? 15 : 17.5} fill={sky.core} />
      {isNight && <Circle cx={cx + 6} cy={cy - 4} r={13.5} fill={skyMaskColor} />}
    </>
  );
}
