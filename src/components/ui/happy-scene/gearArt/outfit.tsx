// Outfit Slot art, ported from .agents/happi.js's WARDROBE.outfit table. Sleeves reuse the body's own
// upper-arm paths (art.ts) so they line up with the arm underneath at any pose.
import React from 'react';
import { Circle, G, Path, Rect } from 'react-native-svg';
import { paths } from '../art';
import { INK, rim } from './shared';

export interface OutfitParts { top: React.ReactNode; skirt?: React.ReactNode; rest?: React.ReactNode }

// `skirt` is the flare a turning Happi swishes on its own (a dress, a raincoat); every other caller draws OUTFIT: top, skirt
// and rest together in this order.
export const OUTFIT_PARTS: Record<string, OutfitParts> = {
  dress: {
    top: (
      <>
        <Rect x={82} y={150} width={96} height={76} fill="#E57A84" />
        <Path d="M108 150 V176 H152 V150" fill="#FFF5F6" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      </>
    ),
    skirt: (
      <>
        <Path d="M92 201 L80 227 C95 233 112 234 130 234 C148 234 165 233 180 227 L168 201 C154 205 142 206 130 206 C118 206 106 205 92 201 Z" fill="#FFF5F6" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <Path d="M93 199 Q130 206 167 199" fill="none" stroke="#F6C453" strokeWidth={4} strokeLinecap="round" />
      </>
    ),
    rest: (
      <>
        <Path d="M81 158 A10 10 0 0 1 101 158 L101 171 Q91 174 81 171 Z" fill="#E57A84" {...rim} />
        <Path d="M159 158 A10 10 0 0 1 179 158 L179 171 Q169 174 159 171 Z" fill="#E57A84" {...rim} />
      </>
    ),
  },
  sweater: {
    top: (
      <>
        <Rect x={80} y={146} width={100} height={86} fill="#4A7C59" />
        <Path d="M82 183 L92 176 L102 183 L112 176 L122 183 L132 176 L142 183 L152 176 L162 183 L172 176 L180 183" fill="none" stroke="#FFF8EB" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M82 195 H178" stroke="#D64545" strokeWidth={4} />
        <Path d="M82 216 H178" stroke="#3A6347" strokeWidth={8} />
        <Path d={paths.upperArmL} fill="#4A7C59" {...rim} />
        <Path d={paths.upperArmR} fill="#4A7C59" {...rim} />
      </>
    ),
  },
  overalls: {
    top: (
      <>
        <Rect x={82} y={193} width={96} height={38} fill="#5B8FB9" stroke={INK} strokeWidth={2.5} />
        <Rect x={108} y={172} width={44} height={26} rx={5} fill="#5B8FB9" stroke={INK} strokeWidth={2.8} />
        <Rect x={107} y={146} width={8} height={31} fill="#5B8FB9" stroke={INK} strokeWidth={2.5} />
        <Rect x={145} y={146} width={8} height={31} fill="#5B8FB9" stroke={INK} strokeWidth={2.5} />
        <Circle cx={111} cy={176} r={2.6} fill="#F6C453" stroke={INK} strokeWidth={1.5} />
        <Circle cx={149} cy={176} r={2.6} fill="#F6C453" stroke={INK} strokeWidth={1.5} />
      </>
    ),
  },
  raincoat: {
    top: (
      <>
        <Rect x={80} y={146} width={100} height={84} fill="#F6C453" />
      </>
    ),
    skirt: (
      <>
        <Path d="M92 208 L85 227 C100 231 115 232 130 232 C145 232 160 231 175 227 L168 208 Z" fill="#F6C453" {...rim} />
      </>
    ),
    rest: (
      <>
        <Rect x={124} y={174} width={12} height={4.5} rx={2.2} fill="#5C4033" stroke={INK} strokeWidth={1.8} />
        <Rect x={124} y={191} width={12} height={4.5} rx={2.2} fill="#5C4033" stroke={INK} strokeWidth={1.8} />
        <Rect x={124} y={208} width={12} height={4.5} rx={2.2} fill="#5C4033" stroke={INK} strokeWidth={1.8} />
        <Path d={paths.upperArmL} fill="#F6C453" {...rim} />
        <Path d={paths.upperArmR} fill="#F6C453" {...rim} />
      </>
    ),
  },
  hoodie: {
    top: (
      <>
        <Rect x={80} y={146} width={100} height={86} fill="#9FA8DA" />
        <Path d="M108 194 L113 182 H147 L152 194 V212 H108 Z" fill="#8C96CC" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
        <Path d="M122 164 V183 M138 164 V183" stroke="#FFFFFF" strokeWidth={2.8} strokeLinecap="round" />
        <Path d="M82 217 H178" stroke="#7E88C0" strokeWidth={7} />
        <Path d={paths.upperArmL} fill="#9FA8DA" {...rim} />
        <Path d={paths.upperArmR} fill="#9FA8DA" {...rim} />
      </>
    ),
  },
  tuxedo: {
    top: (
      <>
        <Rect x={80} y={146} width={100} height={86} fill="#2F3136" />
        <Path d="M113 150 L130 198 L147 150 Z" fill="#FFFFFF" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
        <Path d="M105 150 L130 198 L114 150 Z M155 150 L130 198 L146 150 Z" fill={INK} />
        <Path d="M130 163 L121 158 V168 Z M130 163 L139 158 V168 Z" fill="#D64545" stroke={INK} strokeWidth={1.8} />
        <Path d={paths.upperArmL} fill="#2F3136" {...rim} />
        <Path d={paths.upperArmR} fill="#2F3136" {...rim} />
      </>
    ),
  },
};

export const OUTFIT: Record<string, React.ReactNode> = Object.fromEntries(
  Object.entries(OUTFIT_PARTS).map(([id, { top, skirt, rest }]) => [id, <G key={id}>{top}{skirt}{rest}</G>]),
);
