// The Den's left, right and rug art, ported from happi-360.html's renderCozyRoom (the v12 lineless "gouache" pass): flat tonal
// shapes with no outlines. Left and right art is authored around its floor contact point and rugs around (280,285); cozy.tsx
// places them. The Wardrobe tiles draw them with no gradient defs, so nothing here references one, and the prototype's blurred
// shadows are two stacked low-opacity ellipses. The lights slot is the wire and bulbs, drawn in DenScene's live layer.
import React from 'react';
import { Circle, Ellipse, G, Line, Path, Polygon, Rect } from 'react-native-svg';
import { mix, type DenCtx } from './denPalettes';

export type Art = (x: DenCtx) => React.JSX.Element;
const round = { strokeLinecap: 'round' } as const;
// the prototype leaves some fabrics daylight-bright at night; a night room dims them
const dim = (x: DenCtx, c: string): string => (x.night ? mix(c, '#241F3A', 0.4) : c);

const Shadow = ({ cx = 0, cy, rx, ry, o = 0.14 }: { cx?: number; cy: number; rx: number; ry: number; o?: number }): React.JSX.Element => (
  <>
    <Ellipse cx={cx} cy={cy} rx={rx * 1.1} ry={ry * 1.35} fill="#2A1D12" opacity={o * 0.4} />
    <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#2A1D12" opacity={o * 0.75} />
  </>
);

const Monstera: Art = () => (
  <>
    <Shadow cy={4} rx={28} ry={6} o={0.16} />
    <Line x1={-13} y1={-16} x2={-16.5} y2={4} stroke="#8A613E" strokeWidth={3.2} {...round} />
    <Line x1={13} y1={-16} x2={16.5} y2={4} stroke="#755132" strokeWidth={3.2} {...round} />
    <Line x1={-14} y1={-7} x2={14} y2={-7} stroke="#8A613E" strokeWidth={2.4} {...round} />
    <Path d="M-16.5 -42 H16.5 L13.2 -11 C13 -7.5 -13 -7.5 -13.2 -11 Z" fill="#DC7C60" />
    <Path d="M6 -42 H16.5 L13.2 -11 C13.1 -8.6 9 -7.8 5 -7.6 Z" fill="#BD6247" opacity={0.7} />
    <Path d="M-11.5 -40 L-9.5 -16" stroke="#F3B79F" strokeWidth={2.6} opacity={0.6} {...round} />
    <Rect x={-18.5} y={-47} width={37} height={6.5} rx={3.2} fill="#EC9A7E" />
    <Line x1={-15} y1={-45.5} x2={12} y2={-45.5} stroke="#FFF4EB" strokeOpacity={0.45} strokeWidth={1.2} {...round} />
    <Path d="M-2 -46 Q-18 -64 -26 -84 M2 -46 Q18 -68 26 -90 M0 -46 Q-2 -74 -1 -98" fill="none" stroke="#4D7743" strokeWidth={2.3} {...round} />
    <Path d="M-26 -84 C-41 -79 -40 -57 -22 -55 C-11 -55 -10 -73 -26 -84 Z" fill="#6F9F60" />
    <Path d="M-26 -84 Q-24 -70 -20 -58" fill="none" stroke="#9AC68A" strokeOpacity={0.65} strokeWidth={1.1} {...round} />
    <Path d="M26 -90 C42 -84 40 -60 20 -57 C10 -58 10 -76 26 -90 Z" fill="#82B371" />
    <Path d="M26 -90 Q24 -74 20 -61" fill="none" stroke="#AED49E" strokeOpacity={0.65} strokeWidth={1.1} {...round} />
    <Path d="M-1 -99 C-16 -106 -20 -78 -4 -72 C12 -78 14 -106 -1 -99 Z" fill="#77A967" />
    <Path d="M-1 -97 V-76" fill="none" stroke="#A6CE96" strokeOpacity={0.65} strokeWidth={1.1} {...round} />
    <Path d="M-15 -60 C-31 -52 -32 -36 -16 -40 Z" fill="#92BE7B" />
  </>
);

const Lamp: Art = ({ night, slot }) => (
  <>
    <Polygon points="-16,-104 16,-104 54,6 -54,6" fill="#FFE899" opacity={{ night: 0.28, sunset: 0.16, day: 0, morning: 0 }[slot]} />
    <Shadow cy={4} rx={22} ry={5} />
    <Ellipse cx={0} cy={1} rx={18} ry={4.5} fill="#C99E72" />
    <Path d="M0 0 V-94 Q0 -116 16 -116" fill="none" stroke="#9C7650" strokeWidth={3} {...round} />
    <Circle cx={17} cy={-108} r={26} fill="#FFE9A8" opacity={night ? 0.16 : 0.08} />
    <Circle cx={17} cy={-108} r={15} fill="#FFE9A8" opacity={night ? 0.3 : 0.14} />
    <Path d="M2 -102 L8 -124 H26 L32 -102 Z" fill="#FFF8E2" />
    <Path d="M20 -124 H26 L32 -102 H23 Z" fill="#EFE0BD" opacity={0.55} />
    <Ellipse cx={17} cy={-102} rx={15} ry={3.2} fill="#FFE6A3" opacity={0.88} />
  </>
);

const CatBamboo: Art = () => (
  <>
    <Shadow cy={4} rx={26} ry={5.5} o={0.13} />
    <Ellipse cx={0} cy={1} rx={22} ry={5.5} fill="#DFBE96" />
    <Rect x={-5} y={-68} width={10} height={68} rx={3} fill="#CCA578" />
    <Path d="M-5 -54 H5 M-5 -42 H5 M-5 -30 H5 M-5 -18 H5" stroke="#B38C60" strokeWidth={1.3} />
    <Ellipse cx={0} cy={-70} rx={23} ry={7.5} fill="#FFFDF8" />
    <Path d="M-12 -73 C-12 -83 12 -83 12 -73 Z" fill="#E8DDF5" />
    <Line x1={16} y1={-65} x2={20} y2={-48} stroke="#A68560" strokeWidth={1.3} />
    <Circle cx={20} cy={-46} r={4} fill="#F4A9A8" />
  </>
);

// the prototype's bouclé armchair: a curved back, pillow seat, rolled arms, an oatmeal throw and an accent cushion
const Armchair: Art = (x) => {
  const { night } = x;
  const body = night ? '#524B6B' : '#C9C0E6';
  const bodyLit = night ? '#6D6687' : '#DFD8F5';
  const arm = night ? '#625B7E' : '#D8D0F0';
  const armLit = night ? '#7A7396' : '#EAE5FA';
  return (
    <>
      <Shadow cy={5} rx={48} ry={8} />
      <Line x1={-26} y1={-5} x2={-31} y2={6} stroke="#9A724E" strokeWidth={3.6} {...round} />
      <Line x1={26} y1={-5} x2={31} y2={6} stroke="#856040" strokeWidth={3.6} {...round} />
      <Path d="M-34 -18 C-38 -52 -24 -64 0 -64 C24 -64 38 -52 34 -18 Z" fill={body} />
      <Path d="M-31 -42 C-29 -57 -17 -63 0 -63 C17 -63 29 -57 31 -42 C16 -49 -16 -49 -31 -42 Z" fill={bodyLit} opacity={0.75} />
      <Path d="M-24 -58 C-8 -62 8 -62 24 -58" fill="none" stroke="#FFF" strokeOpacity={night ? 0.25 : 0.45} strokeWidth={2} {...round} />
      <Circle cx={-12} cy={-40} r={1.8} fill={night ? '#4A4463' : '#A69CC9'} opacity={0.7} />
      <Circle cx={12} cy={-40} r={1.8} fill={night ? '#4A4463' : '#A69CC9'} opacity={0.7} />
      <Path d="M-34 -22 C-34 -28 34 -28 34 -22 L33 -8 C33 -4 -33 -4 -33 -8 Z" fill={dim(x, '#EDE8FC')} />
      <Path d="M-33 -10 H33 C33 -5 -33 -5 -33 -10 Z" fill={body} opacity={0.45} />
      <Path d="M-42 -26 C-42 -37 -26 -37 -26 -26 L-26 -8 C-26 -3 -42 -3 -42 -8 Z" fill={arm} />
      <Path d="M-42 -26 C-42 -37 -26 -37 -26 -26 C-33 -30 -37 -30 -42 -26 Z" fill={armLit} opacity={0.6} />
      <Path d="M26 -26 C26 -37 42 -37 42 -26 L42 -8 C42 -3 26 -3 26 -8 Z" fill={arm} />
      <Path d="M26 -26 C26 -37 42 -37 42 -26 C35 -30 31 -30 26 -26 Z" fill={armLit} opacity={0.6} />
      <Path d="M-41 -33 C-34 -37 -27 -33 -25 -22 C-24 -12 -26 -4 -28 1 C-34 3 -40 1 -42 -5 C-44 -14 -43 -26 -41 -33 Z" fill={dim(x, '#F8EFE0')} />
      <Path d="M-38 -31 C-36 -20 -36 -10 -37 -1" fill="none" stroke={dim(x, '#E2D3BC')} strokeWidth={1.4} strokeDasharray="2.5 2.5" />
      <Path d="M-6 -46 C2 -49 16 -48 20 -42 C22 -34 18 -25 10 -24 C0 -23 -8 -27 -10 -34 C-11 -40 -10 -44 -6 -46 Z" fill={dim(x, '#FFF9EE')} />
    </>
  );
};

const Desk: Art = () => (
  <>
    <Shadow cy={4} rx={46} ry={6.5} o={0.13} />
    <Ellipse cx={-22} cy={0} rx={18} ry={5.5} fill="#D5CEF0" />
    <Path d="M-32 -36 L-36 3 M32 -36 L36 3" stroke="#9C734B" strokeWidth={3.4} {...round} />
    <Rect x={-40} y={-43} width={80} height={8} rx={3.5} fill="#CBA074" />
    <Line x1={-36} y1={-41.6} x2={36} y2={-41.6} stroke="#FFF9EE" strokeOpacity={0.5} strokeWidth={1} />
    <Ellipse cx={8} cy={-49} rx={10} ry={7} fill="#63855D" />
    <Path d="M18 -50 Q24 -52 22 -46" fill="none" stroke="#63855D" strokeWidth={2} {...round} />
    <Rect x={-18} y={-50} width={9} height={7} rx={2} fill="#FFFDF8" />
  </>
);

const Fireplace: Art = (x) => (
  <G transform="translate(0 -6)">
    <Shadow cy={5} rx={52} ry={7} />
    <Rect x={-42} y={-76} width={84} height={76} rx={5} fill={dim(x, '#EFE7DC')} />
    <Rect x={-48} y={-83} width={96} height={9} rx={3.5} fill="#CBA074" />
    <Path d="M-24 0 V-35 A24 22 0 0 1 24 -35 V0 Z" fill="#2E2522" />
    <Circle cx={0} cy={-18} r={40} fill="#FFA447" opacity={x.night ? 0.14 : 0.08} />
    <Circle cx={0} cy={-18} r={30} fill="#FFA447" opacity={x.night ? 0.22 : 0.14} />
    <Rect x={-14} y={-8} width={28} height={5} rx={2.5} fill="#6E472B" />
    <Path d="M-11 -6 C-13 -22 -3 -30 0 -36 C4 -28 13 -20 11 -6 Z" fill="#FF7B47" />
    <Path d="M-6 -6 C-7 -16 -1 -22 0 -26 C2 -20 7 -14 6 -6 Z" fill="#FFD166" />
    <Rect x={-32} y={-94} width={8} height={11} rx={2} fill="#FFFDF8" />
    <Ellipse cx={-28} cy={-97} rx={2} ry={3.5} fill="#FFB74D" />
  </G>
);

export const LEFT: Record<string, Art> = { monstera: Monstera, lamp: Lamp, catbamboo: CatBamboo };
export const RIGHT: Record<string, Art> = { armchair: Armchair, desk: Desk, fireplace: Fireplace };

// Rugs are authored around (280,285) and sit under Happi where cozy.tsx draws them.
const Lavender: Art = (x) => (
  <>
    <Shadow cx={280} cy={288} rx={152} ry={23} o={0.1} />
    {[-5, -1.7, 1.7, 5].map((dy) => (
      <Path key={dy} d={`M134 ${285 + dy} L124 ${285 + dy * 1.18} M426 ${285 + dy} L436 ${285 + dy * 1.18}`} stroke={dim(x, '#EFE8DD')} strokeWidth={2} {...round} />
    ))}
    <Ellipse cx={280} cy={285} rx={146} ry={21.5} fill={dim(x, '#D9D2F2')} />
    <Ellipse cx={280} cy={285} rx={124} ry={16.5} fill={dim(x, '#E8E2FA')} />
    <Ellipse cx={280} cy={285} rx={96} ry={11.5} fill="none" stroke="#FFFDF9" strokeOpacity={x.night ? 0.5 : 0.82} strokeWidth={1.5} strokeDasharray="5 4" />
  </>
);

const SageOval: Art = (x) => (
  <>
    <Shadow cx={280} cy={288} rx={152} ry={23} o={0.1} />
    <Ellipse cx={280} cy={285} rx={146} ry={21.5} fill={dim(x, '#BED2B2')} />
    <Ellipse cx={280} cy={285} rx={122} ry={16} fill={dim(x, '#DCE9D3')} />
    <Ellipse cx={280} cy={285} rx={92} ry={11} fill={dim(x, '#ECF4E7')} />
  </>
);

const Tatami: Art = (x) => (
  <>
    <Rect x={134} y={268} width={292} height={38} rx={6} fill="#2A1D12" opacity={0.09} />
    <Rect x={136} y={265} width={288} height={38} rx={5} fill={dim(x, '#E8DDB8')} stroke={dim(x, '#60784D')} strokeWidth={3} />
    <Line x1={280} y1={265} x2={280} y2={303} stroke={dim(x, '#60784D')} strokeWidth={2.4} />
    <Line x1={142} y1={274} x2={418} y2={274} stroke={dim(x, '#D8C99E')} strokeWidth={1} />
    <Line x1={142} y1={294} x2={418} y2={294} stroke={dim(x, '#D8C99E')} strokeWidth={1} />
  </>
);

export const RUGS: Record<string, Art> = { lavender: Lavender, sageoval: SageOval, tatami: Tatami };
