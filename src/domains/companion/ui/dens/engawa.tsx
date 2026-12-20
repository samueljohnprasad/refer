// Engawa Veranda & Zen Tea Den, ported from happi-360.html's renderEngawaDen: a Kyoto garden seen from a sunlit hinoki
// deck. The only Den with a middle plane (sudare blinds, the furin chime and the shoji wall). Full-bleed bands start at
// y=-260 so DenScene's translate(-85 120) never shows a gap above the room.
import React from 'react';
import { Circle, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { DenCtx } from '../denPalettes';
import type { DenDef } from './types';
import { SharedDefs, isSunset } from './shared';

// morning draws as day, so this is deliberately not `x.c` (which would warm a morning colour)
const nd = (x: DenCtx, day: string, night: string): string => (x.night ? night : day);
const beamCol = (x: DenCtx): string => nd(x, '#876345', '#423023');
const gravelCol = (x: DenCtx): string => (x.night ? '#49525E' : isSunset(x) ? '#EFE5DA' : '#F3F2EC');

const Defs = ({ x }: { x: DenCtx }): React.JSX.Element => {
  const { s, ref } = x;
  const glow = x.night ? '#DCE8FF' : isSunset(x) ? '#FF9E6D' : '#FFF3B0';
  const deck = x.night ? '#5E4634' : isSunset(x) ? '#D19D72' : '#D9AE82';
  return (
    <>
      <SharedDefs x={x} />
      <RadialGradient id={ref('engCorona')} cx=".5" cy=".5" r=".5">
        <Stop offset="0" stopColor={s.core} stopOpacity={x.night ? 0.42 : 0.55} />
        <Stop offset=".45" stopColor={glow} stopOpacity={x.night ? 0.16 : 0.24} />
        <Stop offset="1" stopColor={glow} stopOpacity={0} />
      </RadialGradient>
      {/* user-space so growing the sky rect upward keeps the prototype's 0..176 gradient and pads the top colour above it */}
      <LinearGradient id={ref('engSky')} x1="0" y1="0" x2="0" y2="176" gradientUnits="userSpaceOnUse">
        <Stop offset="0" stopColor={s.top} />
        <Stop offset=".58" stopColor={s.mid} />
        <Stop offset="1" stopColor={s.bot} />
      </LinearGradient>
      <LinearGradient id={ref('engDeck')} x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor={deck} />
        <Stop offset="1" stopColor={nd(x, '#BE8E60', '#483426')} />
      </LinearGradient>
      <LinearGradient id={ref('engBamboo')} x1="0" y1="0" x2="1" y2="0">
        <Stop offset="0" stopColor={nd(x, '#5D9454', '#26473C')} />
        <Stop offset=".42" stopColor={nd(x, '#9FD18D', '#457361')} />
        <Stop offset="1" stopColor={nd(x, '#4A7A43', '#1F3B31')} />
      </LinearGradient>
      <LinearGradient id={ref('engSudare')} x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor={nd(x, '#D9B98A', '#7A6549')} />
        <Stop offset="1" stopColor={nd(x, '#BA9664', '#5C4B35')} />
      </LinearGradient>
    </>
  );
};

// the prototype's renderCelestialOrb: sparkle stars at night and sunset, a corona, the sun or a moon with its cutout
const STARS: ReadonlyArray<readonly [number, number, number]> = [[52, 28, 1], [118, 44, 0.75], [196, 24, 1.1], [274, 38, 0.8], [348, 22, 1.05], [488, 34, 0.9], [528, 58, 0.75]];
const star = (cx: number, cy: number, k: number): string => {
  const a = 0.9 * k;
  const b = 3.6 * k;
  return `M${cx} ${cy - b} L${cx + a} ${cy - a} L${cx + b} ${cy} L${cx + a} ${cy + a} L${cx} ${cy + b} L${cx - a} ${cy + a} L${cx - b} ${cy} L${cx - a} ${cy - a} Z`;
};
const Orb = ({ x, cx, cy }: { x: DenCtx; cx: number; cy: number }): React.JSX.Element => {
  const { s, night } = x;
  return (
    <>
      {(night || isSunset(x)) && STARS.map(([sx, sy, k]) => <Path key={sx} d={star(sx, sy, k)} fill="#FFFFFF" opacity={night ? 0.86 : 0.38} />)}
      <Circle cx={cx} cy={cy} r={58} fill={x.u('engCorona')} />
      <Circle cx={cx} cy={cy} r={26} fill={s.sun} opacity={night ? 0.24 : 0.34} />
      <Circle cx={cx} cy={cy} r={night ? 15 : 17.5} fill={s.core} />
      {night && <Circle cx={cx + 6} cy={cy - 4} r={13.5} fill={s.top} />}
    </>
  );
};

type Blob = readonly [cx: number, cy: number, rx: number, ry: number, day: string, night: string];
const PINE: readonly Blob[] = [
  [-18, -30, 22, 11.5, '#62965B', '#24473F'], [-20, -33, 14, 6.5, '#80B577', '#335E54'], [4, -39, 24, 12.5, '#71A669', '#2D574C'],
  [2, -42, 16, 7, '#92C688', '#3E6F62'], [24, -29, 19, 10, '#699E61', '#294F46'], [22, -32, 12, 5.5, '#89BD80', '#38685B'],
];
const SAKURA: ReadonlyArray<readonly [number, number, number, string]> = [[-18, -30, 14, '#F3A9C0'], [-8, -38, 15, '#F9C2D4'], [6, -37, 16, '#FAD0DE'], [19, -27, 13, '#F4B1C6'], [2, -41, 11, '#FFE6F0'], [-16, -34, 9, '#FFE6F0']];

const Sky = ({ x }: { x: DenCtx }): React.JSX.Element => (
  <>
    <Rect x={-120} y={-260} width={800} height={436} fill={x.u('engSky')} />
    <Orb x={x} cx={382} cy={x.s.y + 8} />
    <Path d="M-80 128 Q60 94 210 116 T520 104 L660 128 Z" fill={nd(x, '#D2E3DF', '#2B3C4E')} opacity={0.65} />
    <G transform="translate(154 128)">
      <Path d="M-2 6 C-5 -10 2 -23 -7 -34 M0 -16 Q16 -24 25 -29" fill="none" stroke="#6E5344" strokeWidth={3.6} strokeLinecap="round" />
      {PINE.map(([cx, cy, rx, ry, day, night]) => <Ellipse key={`${cx}${cy}`} cx={cx} cy={cy} rx={rx} ry={ry} fill={nd(x, day, night)} />)}
    </G>
    <G transform="translate(324 128)">
      <Path d="M4 6 C2 -12 -6 -22 -18 -30 M0 -14 Q14 -20 24 -26" fill="none" stroke="#6E4E48" strokeWidth={3.2} strokeLinecap="round" />
      {SAKURA.map(([cx, cy, r, col]) => <Circle key={`${cx}${cy}`} cx={cx} cy={cy} r={r} fill={nd(x, col, '#8F6180')} opacity={0.92} />)}
    </G>
    <Rect x={-100} y={124} width={760} height={44} fill={nd(x, '#F5F0E6', '#434A54')} />
    <Rect x={-100} y={121} width={760} height={6.5} fill={nd(x, '#646C77', '#2A3038')} />
    <Path d="M-100 120 H660" stroke={nd(x, '#828B96', '#3D4550')} strokeWidth={2} strokeDasharray="14 4" />
  </>
);

const RAKE_Y = [173, 183, 193, 203, 213, 223, 233];
const NODE_Y = [74, 126, 178, 222];
// [x, width, lean]: each stalk's two leaf sprays curve the way it leans
const STALKS: ReadonlyArray<readonly [number, number, number]> = [[28, 8.5, 1], [46, 7.5, -1], [63, 6.5, 1]];

const Stalk = ({ x, bx, bw, dir }: { x: DenCtx; bx: number; bw: number; dir: number }): React.JSX.Element => {
  const e = bx + (dir > 0 ? bw : 0);
  return (
    <G>
      <Rect x={bx} y={18} width={bw} height={220} fill={x.u('engBamboo')} />
      {NODE_Y.map((ny) => <Line key={ny} x1={bx - 0.5} y1={ny} x2={bx + bw + 0.5} y2={ny} stroke={nd(x, '#446E3F', '#1C362C')} strokeWidth={1.6} />)}
      <Path d={`M${e} 86 C${bx + dir * 18} 78 ${bx + dir * 28} 82 ${bx + dir * 34} 90 C${bx + dir * 20} 92 ${bx + dir * 10} 90 ${e} 86 Z`} fill={nd(x, '#7EB570', '#3A6857')} />
      <Path d={`M${e} 88 C${bx + dir * 14} 92 ${bx + dir * 22} 99 ${bx + dir * 26} 106 C${bx + dir * 15} 104 ${bx + dir * 7} 98 ${e} 88 Z`} fill={nd(x, '#679E5B', '#2E5748')} />
    </G>
  );
};

const Far = ({ x }: { x: DenCtx }): React.JSX.Element => (
  <>
    <Rect x={-120} y={164} width={800} height={86} fill={gravelCol(x)} />
    {RAKE_Y.map((gy) => <Path key={gy} d={`M-80 ${gy} Q60 ${gy - 3.5} 180 ${gy} T440 ${gy} T660 ${gy}`} fill="none" stroke={nd(x, '#DCDAD0', '#5D6673')} strokeWidth={1.2} />)}
    <G transform="translate(216 202)">
      <Ellipse cx={0} cy={2} rx={42} ry={9} fill="none" stroke={nd(x, '#D4D2C7', '#646E7C')} strokeWidth={1.3} />
      <Ellipse cx={0} cy={1} rx={31} ry={6.2} fill={nd(x, '#83B074', '#355748')} />
      <Path d="M-19 1 C-17 -15 -2 -19 9 -8 C17 -13 25 -5 23 1 Z" fill={nd(x, '#929C95', '#56606B')} />
      <Path d="M-14 -1 C-12 -11 -2 -14 5 -7 Z" fill="#B2BCB4" opacity={0.6} />
    </G>
    <G>
      <Ellipse cx={54} cy={240} rx={56} ry={12} fill={nd(x, '#7EAD72', '#26453A')} />
      {STALKS.map(([bx, bw, dir]) => <Stalk key={bx} x={x} bx={bx} bw={bw} dir={dir} />)}
    </G>
    <G transform="translate(108 234)">
      <Ellipse cx={0} cy={3} rx={28} ry={6.5} fill={nd(x, '#74A56A', '#2B4A3E')} />
      <Path d="M-19 -15 C-21 -3 -14 2 0 2 C14 2 21 -3 19 -15 Z" fill="#828F86" />
      <Ellipse cx={0} cy={-15} rx={19} ry={5.5} fill="#A2B0A6" />
      <Ellipse cx={0} cy={-15} rx={14.5} ry={3.8} fill="#7ED8E6" />
      <Rect x={-25} y={-46} width={5.5} height={42} rx={2.5} fill={x.u('engBamboo')} />
      <Path d="M-21 -36 L-4 -26" stroke="#8EB877" strokeWidth={4.4} strokeLinecap="round" />
      <Path d="M-4 -24 Q-1 -19 -1 -14" fill="none" stroke="#E0F8FC" strokeWidth={2} strokeLinecap="round" />
    </G>
  </>
);

const Sudare = ({ x, sx }: { x: DenCtx; sx: number }): React.JSX.Element => (
  <G transform={`translate(${sx} 20)`}>
    <Rect x={0} y={0} width={138} height={24} rx={1.5} fill={x.u('engSudare')} />
    {[5, 10, 15, 20].map((ly) => <Line key={ly} x1={2} y1={ly} x2={136} y2={ly} stroke="#7D5E38" strokeOpacity={0.32} strokeWidth={0.9} />)}
    {[28, 110].map((cx) => <Line key={cx} x1={cx} y1={0} x2={cx} y2={27} stroke="#5E462E" strokeOpacity={0.7} strokeWidth={1.4} />)}
    <Rect x={-2} y={22} width={142} height={7} rx={3.5} fill="#B58E5A" />
  </G>
);

const Furin = ({ x }: { x: DenCtx }): React.JSX.Element => (
  <G transform="translate(366 20)">
    <Line x1={0} y1={0} x2={0} y2={16} stroke={beamCol(x)} strokeWidth={1.2} />
    <Path d="M-11 28 A11 11 0 1 1 11 28 Z" fill="#E3F6FC" fillOpacity={0.82} stroke="#7EAAC2" strokeWidth={1.2} />
    <Path d="M-6 21 A6 6 0 0 1 -1 19" fill="none" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" />
    <Ellipse cx={2.5} cy={24.5} rx={3.2} ry={1.7} fill="#E76F51" opacity={0.85} />
    <Line x1={0} y1={28} x2={0} y2={41} stroke="#7EAAC2" strokeWidth={1} />
    <Rect x={-4.5} y={41} width={9} height={23} rx={1.5} fill="#FFFDF8" />
    <Path d="M-2 49 Q0 46 2 49 M-2 56 Q0 53 2 56" fill="none" stroke="#6E99B0" strokeWidth={1} />
  </G>
);

const Mid = ({ x }: { x: DenCtx }): React.JSX.Element => (
  <>
    <Rect x={-120} y={-260} width={800} height={280} fill={beamCol(x)} />
    <Rect x={-120} y={20} width={800} height={12} fill={x.u('ceilAO')} />
    {[42, 198].map((sx) => <Sudare key={sx} x={x} sx={sx} />)}
    <Furin x={x} />
    <G transform="translate(426 19)">
      <Rect x={0} y={0} width={122} height={226} fill={beamCol(x)} />
      <Rect x={8} y={8} width={98} height={210} fill={nd(x, '#FFFDF8', '#D2CBB8')} />
      {[44, 80, 116, 152, 188].map((sy) => <Line key={sy} x1={8} y1={sy} x2={106} y2={sy} stroke="#B08963" strokeOpacity={0.55} strokeWidth={1.2} />)}
      {[41, 74].map((sx) => <Line key={sx} x1={sx} y1={8} x2={sx} y2={218} stroke="#B08963" strokeOpacity={0.55} strokeWidth={1.2} />)}
    </G>
  </>
);

const Ground = ({ x }: { x: DenCtx }): React.JSX.Element => (
  <>
    <Rect x={-240} y={244} width={1040} height={112} fill={x.u('engDeck')} />
    <Rect x={-240} y={244} width={1040} height={15} fill={x.u('floorAO')} />
    <Rect x={-240} y={243} width={1040} height={2.4} fill={beamCol(x)} opacity={0.65} />
    {[260, 278, 298, 320].map((py) => <Line key={py} x1={-240} y1={py} x2={800} y2={py} stroke={beamCol(x)} strokeOpacity={0.22} strokeWidth={1.3} />)}
    <Ellipse cx={280} cy={288} rx={76} ry={14} fill="#2A1D12" opacity={0.11} />
    <Ellipse cx={280} cy={285} rx={72} ry={12.5} fill="#EBE0B8" />
    <Ellipse cx={280} cy={285} rx={52} ry={8.5} fill="none" stroke="#C9B98A" strokeWidth={1.3} strokeDasharray="4 3" />
  </>
);

// the chabudai tea tray with hanami dango
const Furniture = ({ x }: { x: DenCtx }): React.JSX.Element => (
  <G transform="translate(454 282)">
    <Ellipse cx={0} cy={5.5} rx={44} ry={6.5} fill="#2A1D12" opacity={0.15} />
    <Path d="M-28 -5 L-32 5 M28 -5 L32 5" stroke={beamCol(x)} strokeWidth={3.2} strokeLinecap="round" />
    <Rect x={-36} y={-12} width={72} height={7.5} rx={3} fill="#B07E54" />
    <Line x1={-32} y1={-10.5} x2={32} y2={-10.5} stroke="#FFF4E3" strokeOpacity={0.45} strokeWidth={1} />
    <Ellipse cx={-12} cy={-14} rx={14.5} ry={3.4} fill="#FFFDF8" />
    <Line x1={-24} y1={-16.5} x2={0} y2={-16.5} stroke="#B89162" strokeWidth={1.1} />
    <Circle cx={-18} cy={-16.5} r={3.6} fill="#F7A8B8" />
    <Circle cx={-12} cy={-17} r={3.6} fill="#FFFDF9" />
    <Circle cx={-6} cy={-16.5} r={3.6} fill="#95C47E" />
    <Ellipse cx={14} cy={-18} rx={8} ry={5.6} fill="#6F9D67" />
    <Rect x={24} y={-19} width={6.5} height={6.5} rx={1.8} fill="#FFFDF8" />
    <Path d="M27 -22 Q25 -28 28 -33" fill="none" stroke="#FFFFFF" strokeOpacity={0.78} strokeWidth={1.8} strokeLinecap="round" />
  </G>
);

export const engawaDen: DenDef = (x) => ({
  defs: <Defs x={x} />,
  sky: <Sky x={x} />,
  far: <Far x={x} />,
  mid: <Mid x={x} />,
  ground: <Ground x={x} />,
  furniture: <Furniture x={x} />,
});
