// Hat Slot art, ported from .agents/happi.js's WARDROBE.hat table.
import React from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { INK, rim } from './shared';

export const HEADPHONES_BAND = 'M53 98 C53 28 209 28 209 98';

export interface HatParts { before: React.ReactNode; tip?: React.ReactNode; after?: React.ReactNode }

// `tip` is the part a turning Happi swings on its own (the pom-pom, the bobble, the sprout); every other caller draws HAT, the
// parts together in this order.
export const HAT_PARTS: Record<string, HatParts> = {
  santa: {
    before: (
      <>
        <Path d="M98 48 C100 18 124 4 150 12 C164 16 173 27 175 38 C161 33 148 34 142 48 Z" fill="#D64545" {...rim} />
      </>
    ),
    tip: (
      <>
        <Circle cx={176} cy={39} r={9.5} fill="#FFFFFF" {...rim} />
      </>
    ),
    after: (
      <>
        <Rect x={93} y={40} width={74} height={15} rx={7.5} fill="#FFFFFF" {...rim} />
      </>
    ),
  },
  crown: {
    before: (
      <>
        <Path d="M108 46 L105 22 L119 33 L131 17 L143 33 L157 22 L154 46 Z" fill="#F6C453" {...rim} />
        <Rect x={107} y={42} width={48} height={7} rx={3.5} fill="#E5A93B" {...rim} />
        <Circle cx={131} cy={31} r={3} fill="#D64545" />
        <Circle cx={116} cy={36} r={2.2} fill="#5B9BD5" />
        <Circle cx={146} cy={36} r={2.2} fill="#5B9BD5" />
      </>
    ),
  },
  beanie: {
    before: (
      <>
        <Path d="M97 49 C97 23 165 23 165 49 Z" fill="#E07A5F" {...rim} />
        <Path d="M115 29 V46 M131 26 V46 M147 29 V46" stroke={INK} strokeWidth={2} strokeOpacity={0.35} strokeLinecap="round" />
      </>
    ),
    tip: (
      <>
        <Circle cx={131} cy={20} r={8.5} fill="#FFF8EB" {...rim} />
      </>
    ),
    after: (
      <>
        <Rect x={94} y={42} width={74} height={12} rx={6} fill="#F2CC8F" {...rim} />
      </>
    ),
  },
  sproutHat: {
    before: null,
    tip: (
      <>
        <Path d="M131 44 Q130 26 133 17" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        <Path d="M133 21 C118 18 114 6 126 6 C133 6 135 14 133 21 Z" fill="#95C17B" {...rim} />
        <Path d="M133 21 C146 16 152 6 141 5 C134 5 133 13 133 21 Z" fill="#B5D89C" {...rim} />
      </>
    ),
  },
  witch: {
    before: (
      <>
        <Path d="M104 45 C110 22 126 2 149 4 C144 16 146 28 158 45 Z" fill="#5E4B8B" {...rim} />
        <Path d="M105 42 H157" stroke="#F6C453" strokeWidth={5} strokeLinecap="round" />
        <Rect x={126} y={37} width={10} height={9} rx={2} fill="#F6C453" stroke={INK} strokeWidth={2} />
        <Ellipse cx={131} cy={46} rx={48} ry={8.5} fill="#5E4B8B" {...rim} />
      </>
    ),
    tip: (
      <>
        <Circle cx={151} cy={8} r={4.5} fill="#F6C453" stroke={INK} strokeWidth={2} />
      </>
    ),
  },
  frogHat: {
    before: (
      <>
        <Path d="M95 48 C98 25 164 25 167 48 Z" fill="#88B978" {...rim} />
        <Circle cx={114} cy={27} r={9.5} fill="#88B978" {...rim} />
        <Circle cx={114} cy={26.5} r={4} fill={INK} />
        <Circle cx={112.5} cy={25} r={1.5} fill="#FFF" />
        <Circle cx={148} cy={27} r={9.5} fill="#88B978" {...rim} />
        <Circle cx={148} cy={26.5} r={4} fill={INK} />
        <Circle cx={146.5} cy={25} r={1.5} fill="#FFF" />
        <Path d="M125 38 Q131 42 137 38" fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
        <Path d="M87 50 Q131 41 175 50 Q131 57 87 50 Z" fill="#A5CF96" {...rim} />
      </>
    ),
  },
  chef: {
    before: (
      <>
        <Path d="M103 40 C90 34 92 14 111 16 C117 6 145 6 151 16 C170 14 172 34 159 40 Z" fill="#FFFFFF" {...rim} />
        <Path d="M117 24 V38 M131 22 V38 M145 24 V38" stroke="#CBD5C5" strokeWidth={2.2} strokeLinecap="round" />
        <Rect x={102} y={38} width={58} height={11} rx={4} fill="#FFFFFF" {...rim} />
      </>
    ),
  },
  // front-on frame of happi.js's per-yaw headphones (pose() 5B A); a turning Happi draws them with HeadphonesRig instead
  headphones: {
    before: (
      <>
        <Path d={HEADPHONES_BAND} fill="none" stroke={INK} strokeWidth={8.5} strokeLinecap="round" />
        <Path d={HEADPHONES_BAND} fill="none" stroke="#D3CDEB" strokeWidth={4} strokeLinecap="round" />
        <Ellipse cx={53} cy={108} rx={10} ry={21} fill="#9FA8DA" {...rim} />
        <Ellipse cx={53} cy={108} rx={5.5} ry={12} fill="#D3CDEB" />
        <Ellipse cx={209} cy={108} rx={10} ry={21} fill="#9FA8DA" {...rim} />
        <Ellipse cx={209} cy={108} rx={5.5} ry={12} fill="#D3CDEB" />
      </>
    ),
  },
};

export const HAT: Record<string, React.ReactNode> = Object.fromEntries(
  Object.entries(HAT_PARTS).map(([id, { before, tip, after }]) => [id, <G key={id}>{before}{tip}{after}</G>]),
);
