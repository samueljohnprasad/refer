// Cliff Coast, ported verbatim (coordinates and colours) from .agents/happi-worlds.js's `renderCoastalWorld`
// (:192-334): the Amalfi-style promontory with villas, lighthouse and two sailboats, a travertine balustrade with
// Vietri urn trees, and overhanging bougainvillea as the canopy (the prototype's front plane sits above y=170, so
// it is all canopy here — there is no floor scatter, as Sakura Summit has none either). Morning draws as day (the
// Decision log: the five happi-worlds.js Regions, unlike the Bamboo Trail and Sakura Summit, do not warm it).
import React from 'react';
import { Circle, Ellipse, G, Line, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';
import { SKY } from '../denPalettes';
import { CelestialDefs, CelestialOrb } from './celestial';
import type { MoteSpec, WorldArt, WorldDef } from './kit';
import type { TimeSlot } from '../../domain/timeSlot';

const GID = 'world-coastal';

function Sailboat({ sx, sy, sc = 1 }: { sx: number; sy: number; sc?: number }): React.JSX.Element {
  return (
    <G transform={`translate(${sx} ${sy}) scale(${sc})`}>
      <Path d="M0 0 L0 -22 C7 -16 11 -8 12 -2 Z" fill="#FFFFFF" opacity={0.95} />
      <Path d="M-1.5 -2 L-10 -3 C-8 -10 -5 -15 -1.5 -19 Z" fill="#FFF0E3" opacity={0.9} />
      <Path d="M-11 0 H13 L10 4.2 H-8.5 Z" fill="#C85640" />
      <Line x1={-9} y1={6.2} x2={9} y2={6.2} stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={1.3} strokeLinecap="round" />
    </G>
  );
}

function UrnTree({ tx, flip = 1, isNight }: { tx: number; flip?: 1 | -1; isNight: boolean }): React.JSX.Element {
  const leaf = isNight ? '#2B5949' : '#4E8F5E';
  const leafBright = isNight ? '#366E5B' : '#62A872';
  const leafBrightest = isNight ? '#43806B' : '#77BE86';
  return (
    <G transform={`translate(${tx} 250) scale(${flip} 1)`}>
      <Ellipse cx={0} cy={2} rx={20} ry={4} fill="#000000" opacity={0.12} />
      <Path d="M-14 -24 H14 C16 -14 13 -4 10 0 H-10 C-13 -4 -16 -14 -14 -24 Z" fill="#DE7B58" />
      <Path d="M2 -24 H14 C16 -14 13 -4 10 0 H2 Z" fill="#000000" opacity={0.09} />
      <Path d="M-14.2 -16 H14.2" stroke="#FFFDF9" strokeWidth={3.4} />
      <Path d="M-14.2 -16 H14.2" stroke="#2B6CB0" strokeWidth={1.8} strokeDasharray="3.5 3.5" />
      <Rect x={-16.5} y={-28} width={33} height={5} rx={2.5} fill="#E88E6D" />
      <Path d="M-3 -28 C-4 -39 -1 -46 -6 -55 L0 -56 C3 -46 2 -38 4 -28 Z" fill="#78533D" />
      <Circle cx={-15} cy={-60} r={16} fill={leaf} />
      <Circle cx={15} cy={-58} r={15} fill={leaf} />
      <Circle cx={0} cy={-72} r={19} fill={leafBright} />
      <Circle cx={-6} cy={-75} r={13} fill={leafBrightest} />
      <Ellipse cx={-12} cy={-58} rx={4} ry={2.8} transform="rotate(-18 -12 -58)" fill="#FFD166" />
      <Circle cx={-10} cy={-59} r={1} fill="#FFF8D6" />
      <Ellipse cx={11} cy={-62} rx={4} ry={2.8} transform="rotate(15 11 -62)" fill="#FFD166" />
      <Circle cx={10} cy={-63} r={1} fill="#FFF8D6" />
      <Ellipse cx={1} cy={-73} rx={4} ry={2.8} fill="#FFD166" />
      <Circle cx={-16} cy={-26} r={5.5} fill="#E65C8A" />
      <Circle cx={-11} cy={-23} r={4.5} fill="#FF85A9" />
      <Circle cx={-18} cy={-20} r={4} fill="#F26B97" />
    </G>
  );
}

const BALUSTERS = [20, 56, 92, 128, 164, 200, 236, 272, 308, 344, 380, 416, 452, 488, 524];
const TRIANGLES = [48, 142, 236, 330, 424, 518];

const coastWorld: WorldDef = (slotIn) => {
  const slot: TimeSlot = slotIn === 'morning' ? 'day' : slotIn; // the five happi-worlds.js Regions draw morning as day
  const isNight = slot === 'night';
  const isSunset = slot === 'sunset';
  const sky = SKY[slot];
  const skyTop = isNight ? '#101F3B' : isSunset ? '#D96B59' : '#62BFE8';
  const balustradeTop = isNight ? '#8E9BB0' : '#FFFDF9';
  const balustradeRail = isNight ? '#626E82' : '#DFD5C5';
  const balusterFill = isNight ? '#7F8CA1' : '#FAF5EC';
  const groundFill = isNight ? '#2F4744' : '#8EC088';
  const edge = isNight ? '#746F82' : '#DFCCB4';

  const far = (
    <>
      <Rect x={-1} y={202} width={562} height={50} fill={`url(#${GID}-sea)`} />
      <Path d="M-1 244 Q70 240 140 244 T280 244 T420 244 T561 244" fill="none" stroke="#FFFFFF" strokeOpacity={isNight ? 0.25 : 0.65} strokeWidth={2} />
      {[32, 134, 246, 352, 462].map((wx, idx) => (
        <Line key={wx} x1={wx} y1={214 + (idx % 3) * 8} x2={wx + 40} y2={214 + (idx % 3) * 8} stroke="#FFFFFF" strokeOpacity={isNight ? 0.3 : 0.58} strokeWidth={1.5} strokeLinecap="round" />
      ))}
      <Sailboat sx={226} sy={214} sc={0.95} />
      <Sailboat sx={386} sy={209} sc={0.72} />
    </>
  );

  const mid = (
    <>
      <Rect x={-1} y={219} width={562} height={5.5} fill={balustradeTop} />
      <Line x1={-1} y1={224.5} x2={561} y2={224.5} stroke={balustradeRail} strokeWidth={1.4} />
      <Rect x={-1} y={244} width={562} height={6} fill={isNight ? '#78859B' : '#EFE7DA'} />
      {BALUSTERS.map((bx) => (
        <Path
          key={bx}
          d={`M${bx - 3.5} 225 H${bx + 3.5} C${bx + 1.8} 231 ${bx + 4.5} 237 ${bx + 3.5} 244 H${bx - 3.5} C${bx - 4.5} 237 ${bx - 1.8} 231 ${bx - 3.5} 225 Z`}
          fill={balusterFill}
        />
      ))}
      <UrnTree tx={78} flip={1} isNight={isNight} />
      <UrnTree tx={476} flip={-1} isNight={isNight} />
    </>
  );

  const ground = (
    <>
      <Rect x={-1} y={246} width={562} height={98} fill={groundFill} />
      <Rect x={-1} y={261} width={562} height={47} fill={`url(#${GID}-path)`} />
      <Line x1={-1} y1={261} x2={561} y2={261} stroke={edge} strokeWidth={2.8} />
      <Line x1={-1} y1={308} x2={561} y2={308} stroke={edge} strokeWidth={2.8} />
      {TRIANGLES.map((tx, idx) => (
        <G key={tx}>
          <Polygon
            points={`${tx},275 ${tx + 15},284.5 ${tx},294 ${tx - 15},284.5`}
            fill={idx % 2 ? '#E59F71' : '#5FA8D3'}
            opacity={isNight ? 0.35 : 0.52}
          />
          <Polygon points={`${tx},278.5 ${tx + 8},284.5 ${tx},290.5 ${tx - 8},284.5`} fill="#FFFDF9" opacity={isNight ? 0.2 : 0.55} />
        </G>
      ))}
    </>
  );

  // the prototype's front plane sits above y=170 here (no floor scatter), so this is canopy-only, like Sakura Summit
  const canopy = (
    <G opacity={0.94}>
      <Path d="M-10 4 Q28 16 68 8" fill="none" stroke="#6E4E3A" strokeWidth={3} strokeLinecap="round" />
      <Path d="M6 0 C14 16 32 18 42 6 C30 2 18 0 6 0 Z" fill="#4E8F5E" />
      <Path d="M36 0 C44 14 60 15 70 4 C58 0 46 0 36 0 Z" fill="#62A872" />
      <Path d="M18 10 C12 20 24 26 30 16 C36 24 46 18 40 9 Z" fill="#E65C8A" />
      <Circle cx={28} cy={14} r={2} fill="#FFF3B0" />
      <Path d="M570 4 Q532 16 492 8" fill="none" stroke="#6E4E3A" strokeWidth={3} strokeLinecap="round" />
      <Path d="M554 0 C546 16 528 18 518 6 C530 2 542 0 554 0 Z" fill="#4E8F5E" />
      <Path d="M524 0 C516 14 500 15 490 4 C502 0 514 0 524 0 Z" fill="#62A872" />
      <Path d="M542 10 C548 20 536 26 530 16 C524 24 514 18 520 9 Z" fill="#E65C8A" />
      <Circle cx={532} cy={14} r={2} fill="#FFF3B0" />
    </G>
  );

  // float-kind motes (Aurora/Coast/Glen glow): ported from happi-worlds.js's adapter, same drift formula as the
  // Bamboo Trail's own fireflies (happi-den.js's `flies`)
  const motes: MoteSpec[] = Array.from({ length: 14 }, (_, i) => ({
    x: 90 + ((i * 53 + 17) % 380),
    y: 40 + ((i * 41 + 9) % 270),
    r: i % 2 ? 2.1 : 1.5,
    color: i % 3 === 0 ? '#FFD166' : '#FFFFFF',
    opacity: 0.78,
    kind: 'float',
    period: (6 + (i % 5)) * 1000,
    offset: i * 1100,
    dx: (i % 2 ? 1 : -1) * (10 + (i % 4) * 5),
    dy: 14 + (i % 3) * 8,
  }));

  return {
    defs: (
      <>
        <CelestialDefs id={`${GID}-corona`} sky={sky} isNight={isNight} isSunset={isSunset} />
        <LinearGradient id={`${GID}-sky`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset={0} stopColor={skyTop} />
          <Stop offset={0.56} stopColor={isNight ? '#203A63' : isSunset ? '#F4A261' : '#B5E7F7'} />
          <Stop offset={1} stopColor={isNight ? '#325380' : isSunset ? '#FDE5BA' : '#F4FCFE'} />
        </LinearGradient>
        <LinearGradient id={`${GID}-sea`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset={0} stopColor={isNight ? '#122E4D' : isSunset ? '#2E6A80' : '#1B8CB0'} />
          <Stop offset={0.52} stopColor={isNight ? '#1B4168' : isSunset ? '#498999' : '#2DB7C4'} />
          <Stop offset={1} stopColor={isNight ? '#25537D' : isSunset ? '#72AEB5' : '#78DCE3'} />
        </LinearGradient>
        <LinearGradient id={`${GID}-path`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset={0} stopColor={isNight ? '#5C5968' : '#FCF6EC'} />
          <Stop offset={1} stopColor={isNight ? '#474452' : '#EADAC3'} />
        </LinearGradient>
      </>
    ),
    sky: (
      <>
        <Rect x={-120} y={0} width={800} height={252} fill={`url(#${GID}-sky)`} />
        <CelestialOrb cx={422} cy={sky.y + 4} coronaId={`${GID}-corona`} sky={sky} isNight={isNight} isSunset={isSunset} skyMaskColor={skyTop} />
        <Path d="M236 184 Q256 170 278 179 Q302 164 328 178 Q348 171 364 184 Z" fill="#FFFFFF" opacity={isNight ? 0.14 : 0.68} />
        <Path d="M-20 208 C22 168 78 158 138 172 C172 180 198 194 218 208 Z" fill={isNight ? '#263B57' : isSunset ? '#9E7876' : '#89B396'} />
        <Path d="M58 166 C98 162 138 172 178 192 L128 208 L48 208 Z" fill="#000000" opacity={0.08} />
        <Path
          d="M62 172 C59 156 61 144 64 138 C67 144 69 156 66 172 Z M76 174 C74 161 75 151 77.5 146 C80 151 81 161 79 174 Z"
          fill={isNight ? '#1A3336' : '#3E6E58'}
        />
        <G transform="translate(96 172)">
          <Rect x={-12} y={-11} width={16} height={11} rx={1} fill={isNight ? '#8E7A8A' : '#FCEADE'} />
          <Polygon points="-13,-11 -4,-17 5,-11" fill="#D96B52" />
          <Rect x={6} y={-8} width={14} height={8} rx={1} fill={isNight ? '#7E8299' : '#FFE5EC'} />
          <Polygon points="5,-8 13,-13 21,-8" fill="#E07A5F" />
        </G>
        <G transform="translate(148 178)">
          {(isNight || isSunset) && (
            <>
              <Polygon points="0,-42 -105,-68 -105,-20" fill="#FFF3B0" opacity={isNight ? 0.3 : 0.18} />
              <Polygon points="0,-42 105,-68 105,-20" fill="#FFF3B0" opacity={isNight ? 0.3 : 0.18} />
            </>
          )}
          <Rect x={-9.5} y={-4} width={19} height={6} rx={1.5} fill={isNight ? '#6D7A8F' : '#E6E1D6'} />
          <Path d="M-7.5 -4 L-5 -36 H5 L7.5 -4 Z" fill="#FFFFFF" />
          <Path d="M-6.8 -13 L-6.1 -22 H6.1 L6.8 -13 Z M-5.5 -28 L-5 -36 H5 L5.5 -28 Z" fill="#DF5645" />
          <Rect x={-7} y={-38.5} width={14} height={3} rx={1} fill="#3B4252" />
          <Rect x={-5} y={-45} width={10} height={6.5} rx={1} fill="#FFF3B0" />
          <Path d="M-6.8 -45 Q0 -53 6.8 -45 Z" fill="#DF5645" />
        </G>
      </>
    ),
    far, mid, ground, canopy, motes,
  } satisfies WorldArt;
};

export default coastWorld;
