// Shoes Slot art. ponytail: no mockup art for this slot either — original shapes, same note as glasses.tsx.
import React from 'react';
import { Ellipse, G, Path, Rect } from 'react-native-svg';
import { INK } from './shared';

export const SHOES: Record<string, React.ReactNode> = {
  slippers: (
    <G>
      <Ellipse cx={109} cy={239} rx={15} ry={7} fill="#E57A84" />
      <Ellipse cx={152} cy={239} rx={15} ry={7} fill="#E57A84" />
    </G>
  ),
  sneakers: (
    <G>
      <Path d="M94 230 H124 Q130 230 130 239 V243 H94 Q90 243 90 239 Z" fill="#FFFFFF" stroke={INK} strokeWidth={2} />
      <Path d="M137 230 H167 Q173 230 173 239 V243 H137 Q133 243 133 239 Z" fill="#FFFFFF" stroke={INK} strokeWidth={2} />
      <Path d="M94 237 H130 M137 237 H173" stroke="#D64545" strokeWidth={2.4} />
    </G>
  ),
  rainboots: (
    <G>
      <Rect x={94} y={214} width={30} height={29} rx={8} fill="#F6C453" stroke={INK} strokeWidth={2} />
      <Rect x={137} y={214} width={30} height={29} rx={8} fill="#F6C453" stroke={INK} strokeWidth={2} />
    </G>
  ),
};
