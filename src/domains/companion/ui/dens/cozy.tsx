// The Cozy Den, ported from happi-360.html's renderCozyRoom (the v12 painterly "gouache" pass): lineless tonal shapes in the
// prototype's 560x340 box, mapped onto the scene the way the other Dens are (see types.ts). The wall, left, right and rug
// are the player's Den slots; the prototype's stateful props (scrapbook polaroid, books, plant level) draw at their defaults.
// The prototype's blur and drop-shadow filters are radial gradients and stacked low-opacity shapes, as in shared.tsx. The
// phone's hero shows ~95 units above the prototype's top edge, so a ceiling and the crown moulding sit there.
import React from 'react';
import { Circle, ClipPath, Ellipse, G, Line, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { DenSlot } from '../../data/source';
import { mix, type DenCtx } from '../denPalettes';
import { LEFT, RIGHT, RUGS } from '../DenSlots';
import { isSunset, SharedDefs, VGradient } from './shared';
import type { DenArt } from './types';

const CROWN = -35; // the crown moulding's trim line; the ceiling is above it
const FLOOR = 248;
const WINDOW_STARS: ReadonlyArray<readonly [number, number]> = [[68, 48], [90, 38], [130, 44], [142, 66], [76, 74]];
const BOOKS = ['#E07A5F', '#6C92B4', '#E9C46A']; // the prototype's default shelf; the last book leans
const POTHOS: ReadonlyArray<readonly [number, number, number]> = [[80, 46, -18], [78, 56, -24], [80, 66, -12], [91, 48, 20], [92, 59, 18], [89, 71, 14]];
const FLOOR_LINES = [-140, -30, 80, 190, 300, 410, 520, 630];
const PANELS = Array.from({ length: 16 }, (_, i) => -114 + i * 54);

type Den = Record<DenSlot, string>;

const CozyDefs = ({ x }: { x: DenCtx }): React.JSX.Element => {
  const { s, w, night, ref } = x;
  return (
    <>
      <SharedDefs x={x} />
      <VGradient id={ref('czCeil')} from={mix(w.trim, w.wains, 0.4)} to={w.wains} />
      <VGradient id={ref('czWall')} from={w.top} to={w.bot} />
      <VGradient id={ref('czFloor')} from={w.floorTop} to={w.floorBot} />
      <VGradient id={ref('czOak')} from="#DDB88C" to="#B98D5E" />
      <RadialGradient id={ref('czGlow')} cx=".3" cy=".4" r=".7">
        <Stop offset="0" stopColor={night ? w.top : '#FFFDF6'} stopOpacity={night ? 0.12 : 0.52} />
        <Stop offset=".55" stopColor={w.top} stopOpacity={0.25} />
        <Stop offset="1" stopColor={w.bot} stopOpacity={0} />
      </RadialGradient>
      <LinearGradient id={ref('czSky')} x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor={s.top} />
        <Stop offset=".58" stopColor={s.mid} />
        <Stop offset="1" stopColor={s.bot} />
      </LinearGradient>
      <RadialGradient id={ref('czSun')} cx=".5" cy=".5" r=".5">
        <Stop offset="0" stopColor={s.sun} stopOpacity={0.55} />
        <Stop offset=".6" stopColor={s.sun} stopOpacity={0.22} />
        <Stop offset="1" stopColor={s.sun} stopOpacity={0} />
      </RadialGradient>
      <LinearGradient id={ref('czBeam')} x1=".1" y1="0" x2=".85" y2="1">
        <Stop offset="0" stopColor={s.beam} stopOpacity={night ? 0.14 : isSunset(x) ? 0.34 : 0.32} />
        <Stop offset=".65" stopColor={s.beam} stopOpacity={night ? 0.05 : 0.12} />
        <Stop offset="1" stopColor={s.beam} stopOpacity={0} />
      </LinearGradient>
      <LinearGradient id={ref('czCurtain')} x1="0" y1="0" x2="1" y2="0">
        <Stop offset="0" stopColor={night ? '#484457' : '#EAE6F2'} />
        <Stop offset=".48" stopColor={night ? '#5B566E' : '#FAF8FC'} />
        <Stop offset="1" stopColor={night ? '#3F3B4D' : '#E1DCEB'} />
      </LinearGradient>
      <ClipPath id={ref('czWin')}>
        <Path d="M52 72 A52 46 0 0 1 156 72 L156 170 L52 170 Z" />
      </ClipPath>
    </>
  );
};

// the limewash wall with a sun-washed glow, under a pale ceiling and a soft crown moulding
const Sky = ({ x }: { x: DenCtx }): React.JSX.Element => (
  <>
    <Rect x={-120} y={-140} width={800} height={CROWN - 11 + 140} fill={x.u('czCeil')} />
    <Rect x={-120} y={CROWN - 11} width={800} height={11} fill={x.w.wains} />
    <Rect x={-120} y={CROWN - 11} width={800} height={1.2} fill="#FFF" opacity={0.5} />
    <Rect x={-120} y={CROWN} width={800} height={FLOOR + 4 - CROWN} fill={x.u('czWall')} />
    <Rect x={-120} y={CROWN} width={800} height={FLOOR + 4 - CROWN} fill={x.u('czGlow')} />
    <Rect x={-120} y={CROWN} width={800} height={2.5} fill={x.w.trim} opacity={0.55} />
    <Rect x={-120} y={CROWN + 2.5} width={800} height={18} fill={x.u('ceilAO')} />
  </>
);

// recessed panels drawn as a tonal inset and a lit lower edge: no outline strokes
const Wainscot = ({ w }: { w: DenCtx['w'] }): React.JSX.Element => (
  <>
    <Rect x={-140} y={192} width={840} height={58} fill={w.wains} />
    <Rect x={-140} y={191} width={840} height={3.2} fill={w.trim} opacity={0.55} />
    <Rect x={-140} y={194.2} width={840} height={1.6} fill="#FFF" opacity={0.65} />
    {PANELS.map((px) => (
      <G key={px}>
        <Rect x={px} y={203} width={38} height={31} rx={3} fill={w.trim} fillOpacity={0.22} />
        <Rect x={px + 1.5} y={204.5} width={35} height={28} rx={2.2} fill={w.wains} />
        <Line x1={px + 2} y1={232.5} x2={px + 36} y2={232.5} stroke="#FFF" strokeOpacity={0.7} strokeWidth={1.2} />
      </G>
    ))}
    <Rect x={-140} y={241} width={840} height={8} fill={w.wains} />
    <Rect x={-140} y={240} width={840} height={1.4} fill={w.trim} opacity={0.45} />
  </>
);

// an arched garden window with sheer drapes, a brass rod, an oak sill and a mug, and the sunbeam it throws across the room
const Window = ({ x }: { x: DenCtx }): React.JSX.Element => {
  const { s, w, night, c, u } = x;
  return (
    <G transform="translate(68 22) scale(.88)">
      <Path d="M47 72 A57 51 0 0 1 161 72 L161 173 L47 173 Z" fill="#2A241E" opacity={0.06} />
      <G clipPath={u('czWin')}>
        <Rect x={46} y={20} width={116} height={154} fill={u('czSky')} />
        {WINDOW_STARS.map(([cx, cy]) => <Circle key={cx} cx={cx} cy={cy} r={1.2} fill="#FFF" opacity={s.stars} />)}
        <Circle cx={126} cy={s.y} r={28} fill={u('czSun')} />
        <Circle cx={126} cy={s.y} r={s.coreR} fill={s.core} />
        {night && <Circle cx={131} cy={s.y - 3} r={8} fill={s.top} />}
        <Path d="M54 84 Q70 73 86 81 Q98 75 110 83 Z" fill="#FFF" opacity={night ? 0.12 : 0.72} />
        <Path d="M46 170 Q84 126 122 145 T166 132 V174 H46 Z" fill={c('#A6C998', '#2B423B')} />
        <Path d="M46 170 Q76 146 110 156 T166 148 V174 H46 Z" fill={c('#80A973', '#1F332D')} />
      </G>
      <Line x1={104} y1={26} x2={104} y2={170} stroke="#FCF9F2" strokeWidth={3} />
      <Line x1={52} y1={112} x2={156} y2={112} stroke="#FCF9F2" strokeWidth={3} />
      <Path d="M52 72 A52 46 0 0 1 156 72 L156 170 L52 170 Z" fill="none" stroke="#FCF9F3" strokeWidth={5} />
      <Path d="M50 72 A54 48 0 0 1 158 72 L158 171 L50 171 Z" fill="none" stroke={w.trim} strokeOpacity={0.55} strokeWidth={1.2} />
      <Line x1={30} y1={42} x2={178} y2={42} stroke="#C59D64" strokeWidth={2.4} strokeLinecap="round" />
      <Circle cx={30} cy={42} r={3} fill="#DDB67A" />
      <Circle cx={178} cy={42} r={3} fill="#DDB67A" />
      <Path d="M36 42 C48 42 56 68 54 96 C52 112 45 118 42 124 C49 138 51 158 46 174 L33 174 C31 130 31 74 36 42 Z" fill={u('czCurtain')} opacity={0.93} />
      <Path d="M172 42 C160 42 152 68 154 96 C156 112 163 118 166 124 C159 138 157 158 162 174 L175 174 C177 130 177 74 172 42 Z" fill={u('czCurtain')} opacity={0.93} />
      <Path d="M33 122 Q40 126 44 123 M164 123 Q168 126 175 122" fill="none" stroke="#CFA163" strokeWidth={2} strokeLinecap="round" />
      <Rect x={40} y={170} width={128} height={9} rx={4} fill="#2A241E" opacity={0.07} />
      <Rect x={40} y={170} width={128} height={7} rx={3.5} fill={u('czOak')} />
      <Line x1={44} y1={171.2} x2={164} y2={171.2} stroke="#FFF9EE" strokeOpacity={0.55} strokeWidth={1} />
      <Ellipse cx={133.5} cy={170.5} rx={7} ry={1.8} fill="#5A422B" opacity={0.22} />
      <Rect x={128} y={158.5} width={11.5} height={11.5} rx={3} fill="#FFFDF9" />
      <Rect x={135.5} y={158.5} width={4} height={11.5} rx={2} fill="#ECE4D8" opacity={0.65} />
      <Path d="M139.5 161 A3 3 0 0 1 139.5 167" fill="none" stroke="#DCD2C4" strokeWidth={1.6} />
      <Path d="M131 155 Q129 149 132 144 M135 155 Q138 149 135 143" fill="none" stroke="#FFF" strokeOpacity={0.6} strokeWidth={1.8} strokeLinecap="round" />
      <Polygon points="56,74 156,74 308,278 124,278" fill={u('czBeam')} />
    </G>
  );
};

// the botanical print, centred above Happi's head, with its one pinned polaroid
const Print = (): React.JSX.Element => (
  <G transform="translate(267 60)">
    <Rect x={1} y={3.5} width={42} height={50} rx={3.5} fill="#2A1D12" opacity={0.08} />
    <Rect x={0} y={0} width={42} height={50} rx={3.5} fill="#C9A276" />
    <Rect x={2.5} y={2.5} width={37} height={45} rx={2} fill="#FFFDF9" />
    <Rect x={6} y={6} width={30} height={38} rx={1.5} fill="#F2F6EE" />
    <Path d="M21 39 Q20 26 21 15" fill="none" stroke="#648A58" strokeWidth={1.3} strokeLinecap="round" />
    <Path d="M21 30 C13 28 11 21 15 18 C18 21 20 25 21 30 Z" fill="#85B076" />
    <Path d="M21 24 C29 22 31 15 27 12 C24 15 22 19 21 24 Z" fill="#9BC38C" />
    <Path d="M21 19 C15 17 14 12 17 10 C19 12 20 15 21 19 Z" fill="#A8CE9A" />
    <G transform="translate(32 34) rotate(8)">
      <Rect x={0.4} y={1.2} width={14} height={16.5} rx={1.2} fill="#2A1D12" opacity={0.12} />
      <Rect x={0} y={0} width={14} height={16.5} rx={1.2} fill="#FFFDF9" />
      <Rect x={1.8} y={1.8} width={10.4} height={9.5} fill="#DCD5F2" />
    </G>
  </G>
);

// a round oak clock and a floating shelf with books and a trailing pothos, scaled to fit the phone's right side
const Shelf = ({ u }: { u: DenCtx['u'] }): React.JSX.Element => (
  <G transform="translate(360 76) scale(.82)">
    <Circle cx={92} cy={-10} r={15} fill="#2A1D12" opacity={0.07} />
    <Circle cx={92} cy={-13} r={14.5} fill="#CCA578" />
    <Circle cx={92} cy={-13} r={12} fill="#FFFDF9" />
    <Line x1={92} y1={-13} x2={92} y2={-19.5} stroke="#5A5046" strokeWidth={1.5} strokeLinecap="round" />
    <Line x1={92} y1={-13} x2={97.5} y2={-11} stroke="#5A5046" strokeWidth={1.5} strokeLinecap="round" />
    <Circle cx={92} cy={-13} r={1.5} fill="#C59B6D" />
    <Rect x={4} y={48} width={108} height={4} rx={2} fill="#2A2016" opacity={0.08} />
    <Rect x={16} y={48} width={3.2} height={10} rx={1.5} fill="#B68B5E" />
    <Rect x={97} y={48} width={3.2} height={10} rx={1.5} fill="#B68B5E" />
    <Rect x={0} y={42} width={116} height={7} rx={3.2} fill={u('czOak')} />
    <Line x1={3} y1={43.2} x2={113} y2={43.2} stroke="#FFF9EE" strokeOpacity={0.55} strokeWidth={1} />
    {BOOKS.map((fill, i) => {
      const bx = 9 + i * 9.2;
      const bh = 20 + (i % 3) * 4.2;
      const by = 42 - bh;
      return (
        <G key={fill} transform={i === BOOKS.length - 1 ? `rotate(-9 ${bx + 4} 42)` : undefined}>
          <Rect x={bx} y={by} width={8} height={bh} rx={1.8} fill={fill} />
          <Rect x={bx + 5.6} y={by} width={2.4} height={bh} rx={1} fill="#000" opacity={0.09} />
          <Line x1={bx + 1.8} y1={by + 4.5} x2={bx + 5.8} y2={by + 4.5} stroke="#FFF" strokeOpacity={0.48} strokeWidth={1} />
        </G>
      );
    })}
    <Path d="M79 27 C77 35 79 42 87 42 C95 42 97 35 95 27 Z" fill="#FAF4EA" />
    <Path d="M89 27 C95 27 97 35 95 42 H87 C91 39 92 33 89 27 Z" fill="#E6DAC8" opacity={0.6} />
    <Path d="M83 27 C74 19 80 12 87 21 C94 12 100 19 91 27 Z" fill="#7EA96E" />
    <Path d="M82 35 Q77 52 80 68 M90 36 Q93 54 89 74" fill="none" stroke="#6B945B" strokeWidth={1.3} strokeLinecap="round" />
    {POTHOS.map(([px, py, rot]) => <Ellipse key={`${px}-${py}`} cx={px} cy={py} rx={3.4} ry={2.2} transform={`rotate(${rot} ${px} ${py})`} fill="#92BD7A" />)}
  </G>
);

const Ground = ({ x, den }: { x: DenCtx; den: Den }): React.JSX.Element => (
  <>
    <Rect x={-240} y={FLOOR} width={1040} height={108} fill={x.u('czFloor')} />
    <Rect x={-240} y={FLOOR} width={1040} height={20} fill={x.u('floorAO')} />
    {FLOOR_LINES.map((px) => (
      <Line key={px} x1={px} y1={FLOOR} x2={px + (px - 280) * 0.28} y2={356} stroke="#8C6747" strokeOpacity={0.16} strokeWidth={1.3} />
    ))}
    {(RUGS[den.rug] ?? RUGS.lavender)(x)}
  </>
);

// the left piece and the right piece, on the floor in front of the wainscot, inside the phone's visible width
const Furniture = ({ x, den }: { x: DenCtx; den: Den }): React.JSX.Element => (
  <>
    <G transform="translate(136 268) scale(.95)">{(LEFT[den.left] ?? LEFT.monstera)(x)}</G>
    <G transform="translate(424 268) scale(.95)">{(RIGHT[den.right] ?? RIGHT.armchair)(x)}</G>
  </>
);

export const cozyDen = (x: DenCtx, den: Den): DenArt => ({
  defs: <CozyDefs x={x} />,
  sky: <Sky x={x} />,
  far: (
    <>
      <Wainscot w={x.w} />
      <Window x={x} />
      <Print />
      <Shelf u={x.u} />
    </>
  ),
  ground: <Ground x={x} den={den} />,
  furniture: <Furniture x={x} den={den} />,
});
