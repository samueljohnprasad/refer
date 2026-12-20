// Study Hearth: a walnut library bookcase on the left, a limestone fireplace and casement window on the right, a linen
// armchair, a desk with a brass lamp and a kilim rug. Ported from happi-360.html's renderHearthDen.
import React from 'react';
import { Circle, Ellipse, G, Line, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { DenCtx } from '../denPalettes';
import { SharedDefs, VGradient, isSunset } from './shared';
import type { DenDef } from './types';

const wood = (x: DenCtx): { dark: string; mid: string } => ({
  dark: x.night ? '#3E2B1F' : '#78533A',
  mid: x.night ? '#5C402E' : '#9E704F',
});

const HearthDefs = ({ x }: { x: DenCtx }): React.JSX.Element => {
  const { night } = x;
  const wallTop = night ? '#403530' : isSunset(x) ? '#F0DAC6' : '#F6EFE5';
  const wallBot = night ? '#332A26' : isSunset(x) ? '#E0C5AE' : '#EAE0D3';
  return (
    <>
      <SharedDefs x={x} />
      <VGradient id={x.ref('hearthWallGrad')} from={wallTop} to={wallBot} />
      <VGradient id={x.ref('hearthWinSky')} from={x.s.top} to={x.s.bot} />
      <VGradient id={x.ref('hearthFloor')} from={night ? '#523B2B' : '#AD7E5A'} to={night ? '#3D2B1E' : '#896040'} />
      <VGradient id={x.ref('stoneHearthGrad')} from={night ? '#76706A' : '#ECE4DA'} to={night ? '#5C5752' : '#D6CBC0'} />
      <RadialGradient id={x.ref('hearthFloorGlow')} cx=".5" cy=".2" r=".72">
        <Stop offset="0" stopColor="#FFA54F" stopOpacity={night ? 0.38 : 0.18} />
        <Stop offset="1" stopColor="#FFA54F" stopOpacity={0} />
      </RadialGradient>
      <LinearGradient id={x.ref('studyChairGrad')} x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor="#EFE0CD" />
        <Stop offset="1" stopColor="#DAC1A4" />
      </LinearGradient>
    </>
  );
};

const WindowView = ({ x }: { x: DenCtx }): React.JSX.Element => {
  const sunY = isSunset(x) ? 98 : 76;
  return (
    <>
      <Rect x={-120} y={-260} width={800} height={512} fill={x.u('hearthWallGrad')} />
      <Rect x={468} y={54} width={66} height={112} fill={x.u('hearthWinSky')} />
      <Circle cx={508} cy={sunY} r={16} fill={x.s.sun} opacity={0.35} />
      <Circle cx={508} cy={sunY} r={9} fill={x.s.core} />
      <Path d="M468 166 Q492 142 534 150 V168 H468 Z" fill={x.night ? '#243B34' : '#8DB581'} />
    </>
  );
};

const LIGHT_X = [36, 94, 152, 210, 268, 326, 384, 442, 500];
const FairyLights = ({ x, dark }: { x: DenCtx; dark: string }): React.JSX.Element => (
  <G>
    <Path d="M-20 26 Q140 48 280 28 Q420 48 580 26" fill="none" stroke={dark} strokeOpacity={0.45} strokeWidth={1} />
    {LIGHT_X.map((lx, i) => {
      const ly = 28 + Math.sin(((i % 5) / 4) * Math.PI) * 11;
      return (
        <G key={lx}>
          <Circle cx={lx} cy={ly} r={14} fill={x.u('warmGlow')} />
          <Circle cx={lx} cy={ly} r={2.6} fill="#FFFDF4" />
        </G>
      );
    })}
  </G>
);

const SHELF_Y = [46, 86, 126, 166];
const BOOK_COLORS = ['#D97C63', '#6E91B0', '#E3BF68', '#82A874', '#AE99C2', '#C9966E'];

// a cream vase or a flat book stack breaks up the row of spines; one slot on the middle shelf is left empty
const ShelfItem = ({ row, col, sy }: { row: number; col: number; sy: number }): React.JSX.Element | null => {
  const o = col * 14;
  if ((row === 0 && col === 6) || (row === 2 && col === 1)) {
    return (
      <>
        <Ellipse cx={20 + o} cy={sy - 9} rx={5.5} ry={9} fill="#F2E9DC" />
        <Rect x={17.5 + o} y={sy - 20} width={5} height={3.5} rx={1} fill="#F2E9DC" />
      </>
    );
  }
  if (row === 1 && col === 5) {
    return (
      <>
        <Rect x={12 + o} y={sy - 6} width={22} height={6} rx={1.5} fill="#D9A86C" />
        <Rect x={14 + o} y={sy - 11.5} width={19} height={5.5} rx={1.5} fill="#7D9E7A" />
      </>
    );
  }
  if (row === 1 && col === 6) return null;
  const bh = 19 + ((row + col * 2) % 4) * 3.5;
  return (
    <G transform={col === 7 && row % 2 === 0 ? `rotate(-11 ${19 + o} ${sy})` : undefined}>
      <Rect x={14 + o} y={sy - bh} width={10.5} height={bh} rx={1.6} fill={BOOK_COLORS[(row * 3 + col) % 6]} />
      <Rect x={21.5 + o} y={sy - bh} width={3} height={bh} rx={1} fill="#000000" opacity={0.1} />
      <Line x1={16 + o} y1={sy - bh + 4.5} x2={22 + o} y2={sy - bh + 4.5} stroke="#FFFDF8" strokeOpacity={0.4} strokeWidth={1} />
    </G>
  );
};

const Bookcase = ({ x }: { x: DenCtx }): React.JSX.Element => {
  const { dark, mid } = wood(x);
  return (
    <G transform="translate(18 42)">
      <Rect x={0} y={0} width={144} height={206} rx={4} fill={dark} />
      <Rect x={7} y={8} width={130} height={190} rx={2} fill={x.night ? '#2C1E15' : '#5B3E2B'} />
      {SHELF_Y.map((sy, row) => (
        <G key={sy}>
          <Rect x={7} y={sy} width={130} height={5.5} fill={mid} />
          {Array.from({ length: 8 }, (_, col) => <ShelfItem key={col} row={row} col={col} sy={sy} />)}
        </G>
      ))}
      <Line x1={16} y1={6} x2={2} y2={206} stroke="#C49363" strokeWidth={3.4} strokeLinecap="round" />
      <Line x1={34} y1={6} x2={20} y2={206} stroke="#C49363" strokeWidth={3.4} strokeLinecap="round" />
      {[38, 72, 106, 140, 174].map((ry, i) => (
        <Line key={ry} x1={14 - i * 2.5} y1={ry} x2={32 - i * 2.5} y2={ry} stroke="#C49363" strokeWidth={2.2} />
      ))}
    </G>
  );
};

const Fireplace = ({ x }: { x: DenCtx }): React.JSX.Element => {
  const { mid } = wood(x);
  return (
    <G transform="translate(404 248)">
      <G transform="translate(-19 -178)">
        <Rect x={0} y={0} width={38} height={45} rx={3} fill={mid} />
        <Rect x={2.5} y={2.5} width={33} height={40} rx={1.5} fill="#FFFDF8" />
        <Rect x={5} y={5} width={28} height={35} fill="#F5F8F2" />
        <Path d="M19 35 V15 M19 26 Q11 21 13 14 M19 22 Q27 17 25 11" fill="none" stroke="#68945B" strokeWidth={1.8} strokeLinecap="round" />
      </G>
      <Rect x={-46} y={-114} width={92} height={114} rx={5} fill={x.u('stoneHearthGrad')} />
      <Path d="M-46 -86 H46 M-46 -58 H46 M-20 -114 V-86 M20 -114 V-86 M0 -86 V-58" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={1.2} />
      <Rect x={-52} y={-122} width={104} height={9} rx={3.5} fill={mid} />
      <Line x1={-48} y1={-120.5} x2={48} y2={-120.5} stroke="#FFF4E3" strokeOpacity={0.45} strokeWidth={1} />
      <Circle cx={28} cy={-129} r={6.5} fill="#FFFDF8" />
      <Circle cx={28} cy={-129} r={5} fill="none" stroke="#D5C8B8" strokeWidth={1} />
      <Path d="M-38 -122 Q-42 -111 -37 -100" fill="none" stroke="#6E9E5E" strokeWidth={1.5} strokeLinecap="round" />
      <Ellipse cx={-40} cy={-114} rx={3} ry={2} fill="#82B370" />
      <Ellipse cx={-36} cy={-105} rx={3} ry={2} fill="#95C484" />
      <Path d="M-26 0 V-42 A26 24 0 0 1 26 -42 V0 Z" fill="#2A211D" />
      <Circle cx={0} cy={-20} r={38} fill="#FFA447" opacity={x.night ? 0.5 : 0.28} />
      <Rect x={-17} y={-8.5} width={34} height={6} rx={3} fill="#6E472B" />
      <G transform="translate(0 -7)">
        <Path d="M-13 1 C-15 -17 -4 -28 0 -35 C5 -26 15 -15 13 1 Z" fill="#FF7B42" />
        <Path d="M-7 1 C-8 -11 -2 -19 0 -24 C3 -17 8 -9 7 1 Z" fill="#FFD66E" />
      </G>
    </G>
  );
};

const CasementFrame = ({ mid }: { mid: string }): React.JSX.Element => (
  <G>
    <Rect x={468} y={54} width={66} height={112} fill="none" stroke={mid} strokeWidth={4.5} />
    <Line x1={501} y1={54} x2={501} y2={166} stroke={mid} strokeWidth={2.4} />
    <Line x1={468} y1={110} x2={534} y2={110} stroke={mid} strokeWidth={2.4} />
    <Rect x={462} y={165} width={78} height={6.5} rx={2.5} fill={mid} />
  </G>
);

const Far = ({ x, lights }: { x: DenCtx; lights: boolean }): React.JSX.Element => {
  const { dark, mid } = wood(x);
  return (
    <>
      <Rect x={-120} y={-260} width={800} height={279} fill={dark} />
      <Rect x={-120} y={19} width={800} height={14} fill={x.u('ceilAO')} />
      {[-40, 60, 160, 260, 360, 460, 560].map((bx) => <Rect key={bx} x={bx} y={0} width={14} height={27} rx={2.5} fill={mid} />)}
      <Bookcase x={x} />
      <Fireplace x={x} />
      <CasementFrame mid={mid} />
      {lights ? <FairyLights x={x} dark={dark} /> : null}
    </>
  );
};

const KILIM_DIAMONDS = [190, 235, 280, 325, 370];
const KILIM_FRINGE_Y = [272, 280, 288, 296];
const Rug = (): React.JSX.Element => (
  <G>
    <Polygon points="148,266 412,266 436,305 124,305" fill="#F2E8D9" />
    <Polygon points="160,271 400,271 418,300 142,300" fill="#DEA380" />
    {KILIM_DIAMONDS.map((dx) => <Polygon key={dx} points={`${dx},277 ${dx + 15},285.5 ${dx},294 ${dx - 15},285.5`} fill="#FAF4EC" />)}
    {KILIM_FRINGE_Y.map((fy) => {
      const k = (fy - 272) * 0.55;
      return (
        <G key={fy}>
          <Line x1={139 - k} y1={fy} x2={130 - k} y2={fy} stroke="#F2E8D9" strokeWidth={1.8} strokeLinecap="round" />
          <Line x1={421 + k} y1={fy} x2={430 + k} y2={fy} stroke="#F2E8D9" strokeWidth={1.8} strokeLinecap="round" />
        </G>
      );
    })}
  </G>
);

const Ground = ({ x }: { x: DenCtx }): React.JSX.Element => (
  <>
    <Rect x={-240} y={246} width={1040} height={110} fill={x.u('hearthFloor')} />
    <Rect x={-240} y={246} width={1040} height={18} fill={x.u('floorAO')} />
    <Ellipse cx={404} cy={264} rx={84} ry={24} fill={x.u('hearthFloorGlow')} />
    {[-120, 0, 120, 240, 360, 480, 600].map((lx) => (
      <Line key={lx} x1={lx} y1={246} x2={lx + (lx - 280) * 0.26} y2={356} stroke="#2B1D14" strokeOpacity={0.18} strokeWidth={1.3} />
    ))}
    <Rug />
  </>
);

const Armchair = ({ x }: { x: DenCtx }): React.JSX.Element => {
  const { dark } = wood(x);
  return (
    <G transform="translate(114 268)">
      <Ellipse cx={0} cy={5} rx={48} ry={7.5} fill="#2A1D12" opacity={0.15} />
      <Line x1={-22} y1={-4} x2={-26} y2={6} stroke={dark} strokeWidth={3.4} strokeLinecap="round" />
      <Line x1={26} y1={-4} x2={30} y2={6} stroke={dark} strokeWidth={3.4} strokeLinecap="round" />
      <Path d="M-28 -16 C-30 -52 -18 -62 2 -62 C22 -62 34 -52 32 -16 Z" fill={x.u('studyChairGrad')} />
      <Path d="M-26 -22 C-26 -27 30 -27 30 -22 L29 -8 C29 -4 -25 -4 -25 -8 Z" fill="#F8ECE0" />
      <Path d="M-34 -26 C-34 -36 -20 -36 -20 -26 L-20 -7 C-20 -3 -34 -3 -34 -7 Z" fill="#ECD7BE" />
      <Path d="M24 -26 C24 -36 38 -36 38 -26 L38 -7 C38 -3 24 -3 24 -7 Z" fill="#ECD7BE" />
      <G transform="translate(-54 4)">
        <Ellipse cx={0} cy={2} rx={16} ry={4} fill="#2A1D12" opacity={0.15} />
        <Path d="M-12 -24 H12 L9 -1 H-9 Z" fill="#D49567" />
        <Path d="M0 -24 V-52" stroke="#6B4F3B" strokeWidth={2.2} strokeLinecap="round" />
        <Ellipse cx={-9} cy={-42} rx={9.5} ry={6} transform="rotate(-22 -9 -42)" fill="#639959" />
        <Ellipse cx={9} cy={-46} rx={9.5} ry={6} transform="rotate(22 9 -46)" fill="#77B06B" />
        <Ellipse cx={0} cy={-56} rx={8.5} ry={6.5} fill="#6CA361" />
      </G>
    </G>
  );
};

const Desk = ({ x }: { x: DenCtx }): React.JSX.Element => {
  const { dark, mid } = wood(x);
  return (
    <G transform="translate(476 268)">
      <Ellipse cx={0} cy={5} rx={48} ry={6.5} fill="#2A1D12" opacity={0.14} />
      <Line x1={-31} y1={-33} x2={-34} y2={5} stroke={dark} strokeWidth={3.5} strokeLinecap="round" />
      <Line x1={31} y1={-33} x2={34} y2={5} stroke={dark} strokeWidth={3.5} strokeLinecap="round" />
      <Rect x={-38} y={-42} width={76} height={9} rx={3} fill={mid} />
      <Line x1={-35} y1={-40.5} x2={35} y2={-40.5} stroke="#FFF4E3" strokeOpacity={0.4} strokeWidth={1} />
      <Rect x={6} y={-20} width={23} height={22} rx={4} fill="#D1A678" />
      <Line x1={7} y1={-13} x2={28} y2={-13} stroke="#B38659" strokeOpacity={0.55} strokeWidth={1} />
      <Line x1={7} y1={-6} x2={28} y2={-6} stroke="#B38659" strokeOpacity={0.55} strokeWidth={1} />
      <Circle cx={-16} cy={-60} r={28} fill={x.u('warmGlow')} />
      <Path d="M-16 -42 V-58" stroke="#CCA244" strokeWidth={2.3} />
      <Path d="M-26 -58 L-21 -70 H-11 L-6 -58 Z" fill="#FFF8E2" />
      <Rect x={10} y={-52} width={9.5} height={10} rx={2.5} fill="#E38166" />
      <Path d="M14.5 -55 Q12.5 -61 15.5 -66" fill="none" stroke="#FFFFFF" strokeOpacity={0.78} strokeWidth={1.8} strokeLinecap="round" />
    </G>
  );
};

export const hearthDen: DenDef = (x, lights) => ({
  defs: <HearthDefs x={x} />,
  sky: <WindowView x={x} />,
  far: <Far x={x} lights={lights} />,
  ground: <Ground x={x} />,
  furniture: (
    <>
      <Armchair x={x} />
      <Desk x={x} />
    </>
  ),
});
