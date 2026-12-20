// The Bamboo Trail, ported verbatim (coordinates and colours) from .agents/happi-den.js's `bambooWorld` (:481-537):
// stalks with joints and leaf clusters across two depth planes, a hanging lantern, a fence, stone stepping-stones,
// a top/bottom frond fringe, and 14 drifting fireflies at the prototype's own period/offset/dx/dy numbers. Replaces
// the bespoke WorldScene.tsx engine 7.9 built before kit.tsx existed (story 7.11) — the same ProtoWorld/Plane/Mote
// every other Region already draws through (story 7.10).
import React from 'react';
import { Circle, Ellipse, G, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { pick, SKY } from '../denPalettes';
import type { MoteSpec, WorldArt, WorldDef } from './kit';

const GID = 'world-bamboo';

function Cluster({ bx, dir, c }: { bx: number; dir: 1 | -1; c: ReturnType<typeof pick> }): React.JSX.Element {
  return (
    <G transform={`translate(${bx} 0)`}>
      <Path d={`M0 78 C${14 * dir} 66 ${28 * dir} 68 ${36 * dir} 76 C${24 * dir} 82 ${12 * dir} 82 0 78 Z`} fill={c('#78AB6A', '#426E5B')} />
      <Path d={`M0 80 C${12 * dir} 82 ${24 * dir} 90 ${30 * dir} 98 C${18 * dir} 96 ${8 * dir} 90 0 80 Z`} fill={c('#5F9153', '#335949')} />
      <Path d={`M0 154 C${-14 * dir} 142 ${-26 * dir} 145 ${-34 * dir} 152 C${-22 * dir} 158 ${-10 * dir} 158 0 154 Z`} fill={c('#78AB6A', '#426E5B')} />
    </G>
  );
}

const STALKS = [
  { bx: 38, bw: 12, dir: 1 as const },
  { bx: 116, bw: 9, dir: -1 as const },
  { bx: 218, bw: 13, dir: 1 as const },
  { bx: 348, bw: 11, dir: -1 as const },
  { bx: 452, bw: 13, dir: 1 as const },
  { bx: 518, bw: 9, dir: -1 as const },
];
const NODE_YS = [-134, -74, -14, 46, 108, 168, 224];
const FAR_STALKS = [28, 72, 134, 182, 248, 308, 364, 426, 488, 532];
const FENCE_POSTS = [40, 120, 200, 280, 360, 440, 520];
const STONES = [
  { sx: 52, sy: 284, rx: 24, ry: 6.5 },
  { sx: 146, sy: 289, rx: 20, ry: 5.8 },
  { sx: 238, sy: 283, rx: 25, ry: 6.5 },
  { sx: 334, sy: 288, rx: 22, ry: 6 },
  { sx: 428, sy: 283, rx: 24, ry: 6.5 },
  { sx: 516, sy: 288, rx: 19, ry: 5.5 },
];

const bambooWorld: WorldDef = (slot) => {
  const c = pick(slot);
  const s = SKY[slot];
  const night = slot === 'night';
  const stalkStroke = c('#3E663D', '#1B332A');
  const nodeCol = c('#446E43', '#223D33');
  const fence = c('#9BB082', '#4B5D4B');
  const post = c('#83996B', '#3D4F3E');
  const edge = c('#739962', '#3D5445');
  const stoneEdge = c('#8E998A', '#4A544D');
  const frond = c('#4E7D4B', '#233D32');
  const frond2 = c('#689B62', '#2F5243');

  const far = (
    <>
      <Path d="M-2 252 Q95 204 215 224 Q350 244 455 208 Q515 194 562 252 V258 H-2 Z" fill={c('#B2CEB0', '#243D37', '#B5B197')} />
      {FAR_STALKS.map((bx, i) => {
        const w = 5 + (i % 3) * 2;
        const y = 58 + (i % 4) * 22;
        return (
          <G key={bx}>
            <Rect x={bx} y={-200} width={w} height={452} fill={c('#97BC96', '#2D4C43', '#9DA889')} opacity={0.72} />
            <Line x1={bx - 1} y1={y} x2={bx + w + 1} y2={y} stroke="#FFFFFF" strokeOpacity={0.28} strokeWidth={1.4} />
            <Line x1={bx - 1} y1={y - 96} x2={bx + w + 1} y2={y - 96} stroke="#FFFFFF" strokeOpacity={0.28} strokeWidth={1.4} />
          </G>
        );
      })}
    </>
  );

  const mid = (
    <>
      <G opacity={0.88}>
        <Line x1={0} y1={226} x2={560} y2={226} stroke={fence} strokeWidth={3.5} />
        <Line x1={0} y1={240} x2={560} y2={240} stroke={fence} strokeWidth={3.5} />
        {FENCE_POSTS.map((fx) => (
          <Rect key={fx} x={fx - 2.5} y={218} width={5} height={32} rx={2} fill={post} />
        ))}
      </G>
      {STALKS.map(({ bx, bw, dir }) => (
        <G key={bx}>
          <Rect x={bx} y={-200} width={bw} height={458} fill={`url(#${GID}-stalk)`} stroke={stalkStroke} strokeWidth={1.3} />
          {NODE_YS.map((ny) => (
            <React.Fragment key={ny}>
              <Rect x={bx - 1.5} y={ny} width={bw + 3} height={3.2} rx={1.5} fill={nodeCol} />
              <Line x1={bx} y1={ny + 4} x2={bx + bw} y2={ny + 4} stroke="#D8F0CB" strokeOpacity={0.45} strokeWidth={1.2} />
            </React.Fragment>
          ))}
          <Cluster bx={dir > 0 ? bx + bw : bx} dir={dir} c={c} />
        </G>
      ))}
      <G transform="translate(284 250)">
        <Circle cy={-32} r={24} fill="#FFE28A" opacity={night ? 0.45 : 0.2} />
        <Rect x={-13} y={-7} width={26} height={7} rx={2.5} fill="#8C998E" stroke="#535E55" strokeWidth={1.5} />
        <Path d="M-6 -7 L-5 -25 H5 L6 -7 Z" fill="#9BA89D" stroke="#535E55" strokeWidth={1.5} />
        <Rect x={-10} y={-28} width={20} height={4} rx={1.5} fill="#8C998E" stroke="#535E55" strokeWidth={1.4} />
        <Rect x={-8} y={-41} width={16} height={13} rx={1.5} fill={c('#FFF8DC', '#FFE58F')} stroke="#535E55" strokeWidth={1.5} />
        <Line y1={-41} y2={-28} stroke="#6E7A70" strokeWidth={1.2} />
        <Path d="M-17 -40 Q0 -54 17 -40 Z" fill="#7D8C80" stroke="#535E55" strokeWidth={1.6} strokeLinejoin="round" />
        <Circle cy={-50} r={3} fill="#8C998E" stroke="#535E55" strokeWidth={1.3} />
        <Path d="M-11 -44 Q-5 -48 2 -45" fill="none" stroke="#85B26E" strokeWidth={2.5} strokeLinecap="round" />
      </G>
    </>
  );

  const ground = (
    <>
      <Rect x={-1} y={246} width={562} height={98} fill={c('#8DB37B', '#2B4034')} />
      <Path d="M-1 262 Q140 258 280 262 T561 262 V310 Q420 314 280 310 T-1 310 Z" fill={`url(#${GID}-path)`} />
      <Path d="M-1 262 Q140 258 280 262 T561 262" fill="none" stroke={edge} strokeWidth={2.5} />
      <Path d="M-1 310 Q140 314 280 310 T561 310" fill="none" stroke={edge} strokeWidth={2.5} />
      {STONES.map(({ sx, sy, rx, ry }) => (
        <G key={sx}>
          <Ellipse cx={sx} cy={sy + 1.8} rx={rx} ry={ry} fill="#000000" opacity={0.12} />
          <Ellipse cx={sx} cy={sy} rx={rx} ry={ry} fill={c('#B8C2B4', '#67736A')} stroke={stoneEdge} strokeWidth={1.4} />
          <Ellipse cx={sx - 3} cy={sy - 1.2} rx={rx * 0.55} ry={ry * 0.45} fill="#FFFFFF" opacity={0.22} />
        </G>
      ))}
    </>
  );

  const canopy = (
    <G opacity={0.88}>
      <Path d="M12 0 Q38 22 68 28 Q42 10 24 0 Z" fill={frond} />
      <Path d="M36 0 Q64 16 92 18 Q68 4 50 0 Z" fill={frond2} />
      <Path d="M495 0 Q468 20 442 26 Q465 8 482 0 Z" fill={frond} />
    </G>
  );

  const floor = (
    <G opacity={0.88}>
      <Path d="M64 342 Q76 318 94 324 Q80 334 64 342 Z" fill={c('#568752', '#233D32')} />
      <Path d="M472 342 Q488 316 508 324 Q492 334 472 342 Z" fill={c('#568752', '#233D32')} />
    </G>
  );

  // the prototype's 14 fireflies (happi-den.js's `flies`, :522-525), ported at its own period/offset/dx/dy numbers —
  // every other Region's float-kind mote was adapted from this formula (coast.tsx's own comment)
  const motes: MoteSpec[] = Array.from({ length: 14 }, (_, i) => ({
    x: 90 + ((i * 53 + 17) % 380),
    y: 40 + ((i * 41 + 9) % 270),
    r: night ? 2.4 : 2.2,
    color: c('#E8F7D4', '#FFE875'),
    opacity: 0.7,
    kind: 'float',
    period: (6 + (i % 5)) * 1000,
    offset: i * 1700,
    dx: (i % 2 ? 1 : -1) * (10 + (i % 4) * 5),
    dy: -(14 + (i % 3) * 8),
  }));

  return {
    defs: (
      <>
        <LinearGradient id={`${GID}-sky`} x1="0" y1="0" x2="0" y2="262" gradientUnits="userSpaceOnUse">
          <Stop offset={0} stopColor={c('#BFE3DE', '#132029', '#9E7B82', '#F3D8C2')} />
          <Stop offset={0.58} stopColor={c('#DFEFE2', '#22383D', '#EAA987', '#F6E6CC')} />
          <Stop offset={1} stopColor={c('#F4F9EE', '#314B47', '#FCE3BA', '#FBF3E0')} />
        </LinearGradient>
        <LinearGradient id={`${GID}-stalk`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset={0} stopColor={c('#5B8E59', '#2A4A3E')} />
          <Stop offset={0.38} stopColor={c('#95C486', '#487562')} />
          <Stop offset={1} stopColor={c('#4A7849', '#233F34')} />
        </LinearGradient>
        <LinearGradient id={`${GID}-path`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset={0} stopColor={c('#EAE0CA', '#58534A')} />
          <Stop offset={1} stopColor={c('#D6C7AA', '#464139')} />
        </LinearGradient>
      </>
    ),
    sky: (
      <>
        <Rect x={-120} y={-400} width={800} height={662} fill={`url(#${GID}-sky)`} />
        <Circle cx={345} cy={s.y} r={28} fill={s.sun} opacity={0.35} />
        <Circle cx={345} cy={s.y} r={18} fill={s.core} />
        <Path d="M-100 248 Q20 154 145 198 Q265 130 390 192 Q495 142 660 248 Z" fill={c('#C4DBC5', '#1E3333', '#C4A39B')} opacity={0.85} />
        <G transform="translate(198 164)" fill={c('#9FBE9F', '#17292A', '#9E7E7D')} opacity={0.8}>
          <Line y1={-26} y2={12} stroke={c('#9FBE9F', '#17292A')} strokeWidth={1.8} />
          <Path d="M-12 -12 Q0 -18 12 -12 Z M-16 -3 Q0 -10 16 -3 Z M-20 7 Q0 -1 20 7 Z" />
        </G>
      </>
    ),
    far, mid, ground, canopy, floor, motes,
  } satisfies WorldArt;
};

export default bambooWorld;
