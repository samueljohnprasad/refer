// ponytail: the thought as weather (.sky svg), a port of thought-catcher.html's SKY(f) — sun fades and sinks,
// the cloud darkens and grows from its base, the brow furrows, the mouth flips, rain falls as f (0-1) rises.
// The face is NOT inside the cloud group: in the prototype only `.cloud` scales.
import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path, Line, G, Rect } from 'react-native-svg';
import { FallingRain } from '@/src/components/exercise/FallingRain';

const INK = '#142414';

export function Sky({ f }: { f: number }): React.JSX.Element {
  const cloud = `rgb(${Math.round(228 - f * (228 - 169))}, ${Math.round(238 - f * (238 - 191))}, ${Math.round(224 - f * (224 - 160))})`;
  const cloudScale = 0.72 + 0.28 * f;
  return (
    <View style={{ width: '100%', aspectRatio: 200 / 130 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" viewBox="0 0 200 130">
        <G transform={`translate(0 ${f * 14})`} opacity={Math.max(0, 1 - f)}>
          <Circle cx={140} cy={46} r={24} fill="#f5b942" />
          {[...Array(8)].map((_, i) => {
            const a = (i * Math.PI) / 4;
            return <Line key={i} x1={140 + Math.cos(a) * 32} y1={46 + Math.sin(a) * 32} x2={140 + Math.cos(a) * 40} y2={46 + Math.sin(a) * 40} stroke="#f5b942" strokeWidth={4} strokeLinecap="round" />;
          })}
        </G>
        <G transform={`translate(96 102) scale(${cloudScale}) translate(-96 -102)`} fill={cloud}>
          <Circle cx={64} cy={78} r={24} />
          <Circle cx={96} cy={62} r={30} />
          <Circle cx={130} cy={80} r={22} />
          <Rect x={40} y={78} width={112} height={24} rx={12} />
        </G>
        <Circle cx={86} cy={80} r={3.5} fill={INK} />
        <Circle cx={112} cy={80} r={3.5} fill={INK} />
        <Path d="M80 72L92 75M118 72L106 75" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={Math.max(0, (f - 0.6) * 2.5)} />
        <Path d="M91 91Q99 99 107 91" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" transform={`translate(99 93) scale(1 ${1 - 2 * f}) translate(-99 -93)`} />
        <FallingRain opacity={Math.max(0, (f - 0.55) * 2.2)} color="#44633f" />
      </Svg>
    </View>
  );
}
