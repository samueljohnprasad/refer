// Face (glasses) Slot art. ponytail: no mockup art for this slot — happi.js never drew it either — so these
// are small original shapes, swap for a real port if the product wants one.
import React from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { INK } from './shared';

export const GLASSES: Record<string, React.ReactNode> = {
  blush: (
    <G>
      <Ellipse cx={97} cy={124} rx={10} ry={6} fill="#FFA6BA" opacity={0.55} />
      <Ellipse cx={166} cy={127} rx={10} ry={6} fill="#FFA6BA" opacity={0.55} />
    </G>
  ),
  roundSpecs: (
    <G>
      <Circle cx={99} cy={107} r={19} fill="none" stroke={INK} strokeWidth={3} />
      <Circle cx={165} cy={110} r={19} fill="none" stroke={INK} strokeWidth={3} />
      <Path d="M118 107 Q131 100 146 109" fill="none" stroke={INK} strokeWidth={3} />
    </G>
  ),
  sleepMask: <Rect x={76} y={98} width={110} height={24} rx={12} fill="#5E4B8B" stroke={INK} strokeWidth={2.5} />,
  monocle: (
    <G>
      <Circle cx={165} cy={110} r={19} fill="none" stroke="#F6C453" strokeWidth={3} />
      <Path d="M181 122 Q188 140 178 152" fill="none" stroke="#F6C453" strokeWidth={2} />
    </G>
  ),
  starShades: (
    <G>
      <Circle cx={99} cy={107} r={18} fill="#2F3136" />
      <Circle cx={165} cy={110} r={18} fill="#2F3136" />
      <Path d="M118 107 Q131 100 146 109" fill="none" stroke="#2F3136" strokeWidth={3} />
      <Path d="M99 100 L101.4 105 L106.8 105.5 L102.8 109.2 L103.9 114.5 L99 111.8 L94.1 114.5 L95.2 109.2 L91.2 105.5 L96.6 105 Z" fill="#FFE066" />
    </G>
  ),
  heartShades: (
    <G>
      <Circle cx={99} cy={107} r={18} fill="#E57A84" opacity={0.85} />
      <Circle cx={165} cy={110} r={18} fill="#E57A84" opacity={0.85} />
      <Path d="M118 107 Q131 100 146 109" fill="none" stroke={INK} strokeWidth={3} />
    </G>
  ),
};

// the sleep mask's strap goes round the head whichever way she faces; only a turning Happi draws it (happi.js 1434)
export const MASK_STRAP = 'M56 104 Q131 96 206 104';
