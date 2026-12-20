// Attic Loft & Hobby Hideaway, ported from happi-360.html's renderLoftDen: a pine gable roof, a recessed skylight with its
// light shaft, a limewashed brick chimney, then a daybed, easel and hobby desk on honey-pine planks. The prototype's
// blurs, drop-shadows and the reframe-book / pin-label bits (live scrapbook state) are not drawn.
import React from 'react';
import { Circle, Ellipse, G, Line, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';
import type { DenCtx } from '../denPalettes';
import { isSunset, SharedDefs } from './shared';
import type { DenDef } from './types';

// the wall and roof reach up to this far above the prototype's y=0 so the taller Den frame never shows an edge
const BLEED = 260;
const WALL_H = 252;
const ROOF_H = 185;
const SHADOW = '#2A1D12';

const tones = (x: DenCtx) => {
  const sunset = isSunset(x);
  return {
    wallTop: x.night ? '#473C36' : sunset ? '#F5E1CD' : '#FAF3E8',
    wallBot: x.night ? '#3A312C' : sunset ? '#E9D0B9' : '#F0E6D7',
    pineTop: x.night ? '#634A37' : '#C5986E',
    pineBot: x.night ? '#4D3828' : '#A67B53',
    pineDark: x.night ? '#402E22' : '#876142',
  };
};
type Tones = ReturnType<typeof tones>;

// holds the top colour over the bleed, so the blend from y=0 down is the prototype's own
const BleedGradient = ({ id, from, to, h }: { id: string; from: string; to: string; h: number }): React.JSX.Element => (
  <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <Stop offset="0" stopColor={from} />
    <Stop offset={BLEED / (BLEED + h)} stopColor={from} />
    <Stop offset="1" stopColor={to} />
  </LinearGradient>
);

const Gradients = ({ x, t }: { x: DenCtx; t: Tones }): React.JSX.Element => {
  const { night, s, ref } = x;
  return (
    <>
      <BleedGradient id={ref('loftWall')} from={t.wallTop} to={t.wallBot} h={WALL_H} />
      <BleedGradient id={ref('loftRoof')} from={t.pineTop} to={t.pineBot} h={ROOF_H} />
      <LinearGradient id={ref('loftSky')} x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor={s.top} />
        <Stop offset="1" stopColor={s.bot} />
      </LinearGradient>
      <LinearGradient id={ref('loftBeam')} x1="0" y1="0" x2="0.85" y2="1">
        <Stop offset="0" stopColor={s.beam} stopOpacity={night ? 0.16 : 0.3} />
        <Stop offset=".65" stopColor={s.beam} stopOpacity={night ? 0.06 : 0.1} />
        <Stop offset="1" stopColor={s.beam} stopOpacity={0} />
      </LinearGradient>
      <LinearGradient id={ref('loftFloor')} x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor={night ? '#5E4734' : '#DDB486'} />
        <Stop offset="1" stopColor={night ? '#4A3728' : '#C49668'} />
      </LinearGradient>
      <LinearGradient id={ref('loftBrick')} x1="0" y1="0" x2="1" y2="0">
        <Stop offset="0" stopColor={night ? '#825447' : '#D18A73'} />
        <Stop offset=".72" stopColor={night ? '#744A3E' : '#C47D67'} />
        <Stop offset="1" stopColor={night ? '#5E3B31' : '#B06D58'} />
      </LinearGradient>
    </>
  );
};

const PLANK_LINES: ReadonlyArray<readonly [number, number, number, number]> = [[-80, 54, 176, 0], [-80, 114, 232, 0], [640, 54, 384, 0], [640, 114, 328, 0]];
// both roof slopes and the band above them are one polygon, so no hairline shows where they would meet at the apex
const Sky = ({ x, t }: { x: DenCtx; t: Tones }): React.JSX.Element => (
  <>
    <Rect x={-120} y={-BLEED} width={800} height={WALL_H + BLEED} fill={x.u('loftWall')} />
    <Polygon points={`-80,${-BLEED} 640,${-BLEED} 640,${ROOF_H} 280,0 -80,${ROOF_H}`} fill={x.u('loftRoof')} />
    {PLANK_LINES.map(([x1, y1, x2, y2]) => (
      <Line key={x1 + y1} x1={x1} y1={y1} x2={x2} y2={y2} stroke={t.pineDark} strokeOpacity={0.16} strokeWidth={1.2} />
    ))}
  </>
);

const Skylight = ({ x, t }: { x: DenCtx; t: Tones }): React.JSX.Element => (
  <>
    <Polygon points="18,120 132,62 114,32 0,90" fill={x.u('loftSky')} stroke={t.pineDark} strokeWidth={3.2} strokeLinejoin="round" />
    <Line x1={66} y1={95} x2={48} y2={65} stroke={t.pineDark} strokeWidth={2.2} />
    <Circle cx={90} cy={60} r={11} fill={x.s.sun} opacity={0.35} />
    <Circle cx={90} cy={60} r={6} fill={x.s.core} />
    <Polygon points="22,122 130,66 262,258 104,258" fill={x.u('loftBeam')} />
  </>
);

const HERBS = [
  { hx: -16, col: '#7CA56B', tip: '#95BD82' },
  { hx: 6, col: '#9B8EC7', tip: '#B9ADE3' },
  { hx: 28, col: '#6E9862', tip: '#89B37C' },
];
const Herbs = (): React.JSX.Element => (
  <G transform="translate(206 76.5)">
    {HERBS.map(({ hx, col, tip }) => (
      <G key={hx}>
        <Line x1={hx} y1={0} x2={hx} y2={12} stroke="#9C7A58" strokeWidth={1.2} />
        <Path d={`M${hx} 12 L${hx - 5} 34 M${hx} 12 L${hx} 38 M${hx} 12 L${hx + 5} 34`} stroke="#648056" strokeWidth={1.2} strokeLinecap="round" />
        <Ellipse cx={hx - 5} cy={24} rx={2.8} ry={5} transform={`rotate(-14 ${hx - 5} 24)`} fill={col} />
        <Ellipse cx={hx + 5} cy={25} rx={2.8} ry={5} transform={`rotate(14 ${hx + 5} 25)`} fill={col} />
        <Ellipse cx={hx} cy={33} rx={3.2} ry={5.5} fill={tip} />
        <Rect x={hx - 3.5} y={11} width={7} height={2.4} rx={1} fill="#CFA170" />
      </G>
    ))}
  </G>
);

const BRICK_ROWS = Array.from({ length: 12 }, (_, r) => r);
const Chimney = ({ x, t }: { x: DenCtx; t: Tones }): React.JSX.Element => (
  <G transform="translate(376 58)">
    <Rect x={0} y={0} width={46} height={190} fill={x.u('loftBrick')} />
    {BRICK_ROWS.map((r) => {
      const y = 14 + r * 15;
      const off = (r % 2) * 10;
      return (
        <G key={r}>
          <Line x1={0} y1={y} x2={46} y2={y} stroke="#F7EAE0" strokeOpacity={0.38} strokeWidth={1.1} />
          <Line x1={12 + off} y1={y - 15} x2={12 + off} y2={y} stroke="#F7EAE0" strokeOpacity={0.32} strokeWidth={1} />
          <Line x1={32 - off * 0.5} y1={y - 15} x2={32 - off * 0.5} y2={y} stroke="#F7EAE0" strokeOpacity={0.32} strokeWidth={1} />
        </G>
      );
    })}
    <Rect x={-7} y={112} width={60} height={6} rx={2.5} fill={t.pineDark} />
  </G>
);

const BULBS: ReadonlyArray<readonly [number, number]> = [[66, 132], [110, 128], [150, 92], [218, 90], [280, 94], [342, 90], [410, 92], [450, 128], [494, 132]];
const Lights = ({ x, t }: { x: DenCtx; t: Tones }): React.JSX.Element => (
  <G>
    <Path d="M36 126 Q104 148 164 76 Q280 108 396 76 Q456 148 524 126" fill="none" stroke={t.pineDark} strokeOpacity={0.42} strokeWidth={1} />
    {BULBS.map(([lx, ly]) => (
      <G key={lx}>
        <Circle cx={lx} cy={ly} r={14} fill={x.u('warmGlow')} />
        <Circle cx={lx} cy={ly} r={2.5} fill="#FFFDF4" />
      </G>
    ))}
  </G>
);

const FLOOR_LINES = [-120, 0, 120, 240, 360, 480, 600];
const Ground = ({ x, t }: { x: DenCtx; t: Tones }): React.JSX.Element => (
  <>
    <Rect x={-240} y={246} width={1040} height={110} fill={x.u('loftFloor')} />
    <Rect x={-240} y={246} width={1040} height={18} fill={x.u('floorAO')} />
    {FLOOR_LINES.map((fx) => (
      <Line key={fx} x1={fx} y1={246} x2={fx + (fx - 280) * 0.25} y2={356} stroke={t.pineDark} strokeOpacity={0.16} strokeWidth={1.3} />
    ))}
    <Ellipse cx={280} cy={288} rx={148} ry={22.5} fill={SHADOW} opacity={0.09} />
    <Ellipse cx={280} cy={285} rx={144} ry={21} fill="#F9F4EA" />
    <Ellipse cx={280} cy={285} rx={116} ry={15.5} fill="none" stroke="#E3D8C5" strokeWidth={1.4} strokeDasharray="6 4" />
    <Ellipse cx={280} cy={285} rx={82} ry={10} fill="none" stroke="#ECE2D0" strokeWidth={1.2} />
  </>
);

const Easel = ({ t }: { t: Tones }): React.JSX.Element => (
  <G transform="translate(54 0)">
    <Line x1={0} y1={-72} x2={-16} y2={5} stroke="#BA8D62" strokeWidth={3} strokeLinecap="round" />
    <Line x1={0} y1={-72} x2={16} y2={5} stroke="#A67B53" strokeWidth={3} strokeLinecap="round" />
    <Rect x={-18} y={-62} width={36} height={42} rx={2.5} fill="#FFFDF9" />
    <Rect x={-15} y={-59} width={30} height={36} fill="#F2F7F1" />
    <Path d="M-15 -26 Q-4 -36 8 -28 T15 -30 V-23 H-15 Z" fill="#A5D494" />
    <Line x1={-8} y1={-56} x2={-8} y2={-24} stroke="#75A664" strokeWidth={2.4} />
    <Circle cx={6} cy={-48} r={4} fill="#F7E29B" />
    <Rect x={-21} y={-21} width={42} height={4.5} rx={2.2} fill={t.pineDark} />
  </G>
);

const LeftFlank = ({ t }: { t: Tones }): React.JSX.Element => (
  <G transform="translate(88 266)">
    <Ellipse cx={14} cy={5} rx={76} ry={8} fill={SHADOW} opacity={0.13} />
    <Path d="M-44 -12 C-46 -38 -36 -46 -6 -46 C24 -46 32 -38 30 -12 Z" fill="#D0C6E0" />
    <Rect x={-44} y={-15} width={74} height={11} rx={5} fill="#DFD7EC" />
    <Rect x={-34} y={-37} width={19} height={17} rx={5.5} transform="rotate(-5 -24 -28)" fill="#F9DDA6" />
    <Rect x={-12} y={-37} width={19} height={17} rx={5.5} transform="rotate(4 -2 -28)" fill="#F4B2AB" />
    <Ellipse cx={-38} cy={-4} rx={22} ry={13} fill="#E3927B" />
    <Path d="M-46 -15 Q-42 -4 -46 7 M-30 -15 Q-34 -4 -30 7" fill="none" stroke="#C77660" strokeOpacity={0.55} strokeWidth={1.2} />
    <G transform="translate(22 -14) rotate(14)">
      <Rect x={-2.4} y={-30} width={4.8} height={22} rx={1.5} fill="#7D5432" />
      <Ellipse cx={0} cy={-2} rx={9} ry={11} fill="#E3AE74" />
      <Circle cx={0} cy={-3} r={3} fill="#4A321F" />
    </G>
    <Easel t={t} />
  </G>
);

const RightFlank = ({ t }: { t: Tones }): React.JSX.Element => (
  <G transform="translate(468 268)">
    <Ellipse cx={0} cy={5} rx={54} ry={7.5} fill={SHADOW} opacity={0.13} />
    <Line x1={-30} y1={-37} x2={-34} y2={4} stroke={t.pineDark} strokeWidth={3.2} strokeLinecap="round" />
    <Line x1={30} y1={-37} x2={34} y2={4} stroke={t.pineDark} strokeWidth={3.2} strokeLinecap="round" />
    <Rect x={-38} y={-44} width={76} height={7.5} rx={3} fill={t.pineTop} />
    <Line x1={-35} y1={-42.5} x2={35} y2={-42.5} stroke="#FFF6E5" strokeOpacity={0.45} strokeWidth={1} />
    <Rect x={-8} y={-54} width={7} height={10} rx={2} fill="#FFFDF8" />
    <Line x1={-6} y1={-54} x2={-8} y2={-61} stroke="#E07A5F" strokeWidth={1.4} strokeLinecap="round" />
    <Line x1={-3} y1={-54} x2={-1} y2={-62} stroke="#6C92B4" strokeWidth={1.4} strokeLinecap="round" />
    <Rect x={-26} y={-54} width={8.5} height={10} rx={2.2} fill="#7CBAB0" />
    <Path d="M-21.5 -57 Q-23.5 -63 -20.5 -68" fill="none" stroke="#FFFFFF" strokeOpacity={0.78} strokeWidth={1.7} strokeLinecap="round" />
    <G transform="translate(14 0)">
      <Rect x={-22} y={-14} width={44} height={18} rx={3} fill="#D1A678" />
      <Line x1={-21} y1={-5} x2={21} y2={-5} stroke="#B38659" strokeOpacity={0.5} strokeWidth={1.1} />
      <Rect x={-19} y={-23} width={38} height={9} rx={2.5} fill="#DF745F" />
      <Path d="M13 -23 L19 -41 L-11 -41 L-17 -23" fill="#F2EAE0" />
      <G transform="translate(-1 -23) scale(1 0.38)">
        <Circle cx={0} cy={0} r={11} fill="#2A2E2C" />
        <Circle cx={0} cy={0} r={4.2} fill="#F6C453" />
        <Line x1={-9} y1={0} x2={9} y2={0} stroke="#FFFFFF" strokeOpacity={0.34} strokeWidth={1.4} />
      </G>
      <Path d="M12 -24 L5 -22" stroke="#D9A84E" strokeWidth={1.6} strokeLinecap="round" />
    </G>
  </G>
);

export const loftDen: DenDef = (x, lights) => {
  const t = tones(x);
  return {
    defs: (
      <>
        <SharedDefs x={x} />
        <Gradients x={x} t={t} />
      </>
    ),
    sky: <Sky x={x} t={t} />,
    far: (
      <>
        <Path d="M-60 176 L280 2 L620 176" fill="none" stroke={t.pineDark} strokeWidth={10} strokeLinejoin="round" />
        <Rect x={148} y={68} width={264} height={8.5} rx={2} fill={t.pineDark} />
        <Skylight x={x} t={t} />
        <Herbs />
        <Chimney x={x} t={t} />
        {lights && <Lights x={x} t={t} />}
      </>
    ),
    ground: <Ground x={x} t={t} />,
    furniture: (
      <>
        <LeftFlank t={t} />
        <RightFlank t={t} />
      </>
    ),
  };
};
