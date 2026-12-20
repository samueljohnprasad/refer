// Neck Slot art, ported from .agents/happi.js's WARDROBE.neck table: each item is a collar and a front part (a scarf
// tail, a bow, a medal). A turning Happi draws them apart so the front can swing round and vanish behind her; every
// other caller draws NECK, the two together.
import React from 'react';
import { Circle, G, Path, Rect } from 'react-native-svg';
import { INK, rim } from './shared';

export interface NeckParts { collar: React.ReactNode; front?: React.ReactNode }

export const NECK_PARTS: Record<string, NeckParts> = {
  xmasScarf: {
    collar: (
      <>
        <Rect x={92} y={156} width={76} height={16} rx={8} fill="#D64545" {...rim} />
        <Path d="M106 156 V172 M122 156 V172 M138 156 V172 M154 156 V172" stroke="#FFF8EB" strokeWidth={4.5} />
      </>
    ),
    front: (
      <>
        <Path d="M136 165 L133 200 C133 203 136 205 140 205 L149 205 C153 205 155 203 154 200 L150 165 Z" fill="#D64545" {...rim} />
        <Path d="M135 178 H151 M134 191 H153" stroke="#FFF8EB" strokeWidth={4.5} />
        <Circle cx={136} cy={166} r={4} fill="#4A7C59" stroke={INK} strokeWidth={2} />
        <Circle cx={141} cy={168} r={2.3} fill="#D64545" />
      </>
    ),
  },
  bowtie: {
    collar: <Path d="M96 161 Q130 167 164 161" fill="none" stroke="#D64545" strokeWidth={4} strokeLinecap="round" />,
    front: (
      <>
        <Path d="M130 165 L113 155 L113 175 Z M130 165 L147 155 L147 175 Z" fill="#D64545" {...rim} />
        <Rect x={125.5} y={159.5} width={9} height={11} rx={3.5} fill="#F6C453" {...rim} />
      </>
    ),
  },
  lei: {
    collar: (
      <>
        {[
          [100, 164, '#FFB7B2'], [115, 167, '#FFDAC1'], [130, 168, '#E2F0CB'], [145, 167, '#D3CDEB'], [160, 164, '#FFB7B2'],
        ].map(([cx, cy, fill], i) => (
          <React.Fragment key={i}>
            <Circle cx={cx as number} cy={cy as number} r={i === 2 ? 8 : 7.5} fill={fill as string} {...rim} />
            <Circle cx={cx as number} cy={cy as number} r={2.2} fill={i === 2 ? '#F6C453' : '#FFF'} />
          </React.Fragment>
        ))}
      </>
    ),
  },
  bandana: {
    collar: <Rect x={94} y={157} width={72} height={10} rx={5} fill="#E07A5F" {...rim} />,
    front: (
      <>
        <Path d="M104 162 L130 194 L156 162 Q130 168 104 162 Z" fill="#E07A5F" {...rim} />
        <Path d="M113 167 L130 186 L147 167" fill="none" stroke="#FFF8EB" strokeWidth={2} strokeDasharray="3 3" strokeLinecap="round" />
      </>
    ),
  },
  medal: {
    collar: <Path d="M100 156 Q130 176 160 156" fill="none" stroke="#3B71CA" strokeWidth={6} strokeLinecap="round" />,
    front: (
      <>
        <Path d="M116 161 L130 182 L144 161" fill="none" stroke="#D64545" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
        <Circle cx={130} cy={188} r={11} fill="#F6C453" {...rim} />
        <Circle cx={130} cy={188} r={6} fill="#FFE28A" />
      </>
    ),
  },
  pearls: {
    collar: (
      <>
        {[98, 108, 119, 130, 141, 152, 162].map((x, idx) => {
          const y = 161 + Math.sin((idx / 6) * Math.PI) * 6.5;
          return (
            <React.Fragment key={x}>
              <Circle cx={x} cy={y} r={5.2} fill="#FFFDF9" stroke={INK} strokeWidth={2.2} />
              <Circle cx={x - 1.5} cy={y - 1.5} r={1.4} fill="#D3CDEB" />
            </React.Fragment>
          );
        })}
      </>
    ),
  },
};

export const NECK: Record<string, React.ReactNode> = Object.fromEntries(
  Object.entries(NECK_PARTS).map(([id, { collar, front }]) => [id, <G key={id}>{collar}{front}</G>]),
);
