// Japanese Tatami & Kotatsu Den, ported from happi-360.html's renderTatamiDen: washi plaster and a misty blossom courtyard,
// hinoki framing around shoji and a tokonoma alcove, tatami with heri borders, an andon lantern and a quilted kotatsu.
import React from 'react';
import { Circle, ClipPath, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop, Text } from 'react-native-svg';
import type { DenCtx } from '../denPalettes';
import { SharedDefs, VGradient, isSunset } from './shared';
import type { DenArt, DenDef } from './types';

interface Pal { night: boolean; sunset: boolean; wallTop: string; wallBot: string; wood: string; woodDark: string; tatamiTop: string; tatamiBot: string; heri: string }
interface Props { x: DenCtx; p: Pal }

const palFor = (x: DenCtx): Pal => {
  const night = x.night;
  const sunset = isSunset(x);
  return {
    night,
    sunset,
    wallTop: night ? '#484035' : sunset ? '#F2DFC9' : '#F6F1E4',
    wallBot: night ? '#3A332A' : sunset ? '#E4CBB0' : '#EAE2CE',
    wood: night ? '#664C38' : '#B08963',
    woodDark: night ? '#423023' : '#876345',
    tatamiTop: night ? '#5B6449' : sunset ? '#D6CD9F' : '#DCD9B0',
    tatamiBot: night ? '#49513B' : sunset ? '#C4BA8B' : '#C8C597',
    heri: night ? '#2E3F37' : '#557360',
  };
};

const Defs = ({ x, p }: Props): React.JSX.Element => (
  <>
    <SharedDefs x={x} />
    <VGradient id={x.ref('tatWall')} from={p.wallTop} to={p.wallBot} />
    <LinearGradient id={x.ref('tatGardenSky')} x1="0" y1="0" x2="0" y2="1">
      <Stop offset="0" stopColor={x.s.top} />
      <Stop offset=".58" stopColor={x.s.mid} />
      <Stop offset="1" stopColor={x.s.bot} />
    </LinearGradient>
    <VGradient id={x.ref('tatFloor')} from={p.tatamiTop} to={p.tatamiBot} />
    <VGradient id={x.ref('tatDuvet')} from={p.night ? '#9C846B' : '#E5CEB5'} to={p.night ? '#7A6551' : '#CCAFA0'} />
    <VGradient id={x.ref('tatCedar')} from="#BA8B5E" to="#946840" />
    <VGradient id={x.ref('tatFuton')} from="#708BB3" to="#4D668A" />
    <VGradient id={x.ref('tatCeil')} from={p.night ? '#1F1711' : '#6E5039'} to={p.night ? '#4A3828' : '#A9845F'} />
    <RadialGradient id={x.ref('tatWash')} cx=".5" cy=".5" r=".5">
      <Stop offset="0" stopColor="#FFD9A0" stopOpacity={p.night ? 0.2 : 0.1} />
      <Stop offset="1" stopColor="#FFD9A0" stopOpacity={0} />
    </RadialGradient>
    <RadialGradient id={x.ref('tatPool')} cx=".5" cy=".5" r=".5">
      <Stop offset="0" stopColor="#FFD58A" stopOpacity={p.night ? 0.26 : 0.12} />
      <Stop offset="1" stopColor="#FFD58A" stopOpacity={0} />
    </RadialGradient>
    <ClipPath id={x.ref('tatShojiClip')}>
      <Rect x={64} y={54} width={114} height={148} />
    </ClipPath>
  </>
);

// Plane 1: warm plaster and the open courtyard garden seen through the shoji
const BLOSSOMS: ReadonlyArray<readonly [number, number, number]> = [[76, 86, 11], [92, 82, 12], [108, 79, 10], [122, 74, 8], [84, 92, 9], [102, 88, 9]];
const Sky = ({ x, p }: Props): React.JSX.Element => {
  const { s } = x;
  const { night, sunset } = p;
  const sunY = sunset ? 96 : 74;
  // moonlit blossom stays pink; pure white read as cloud over the moon
  const blossomA = night ? '#C9A3B8' : sunset ? '#F0866B' : '#F8BDD0';
  const blossomB = night ? '#E3C6D6' : sunset ? '#FAD1A2' : '#FFE4EE';
  return (
    <>
      <Rect x={-120} y={-260} width={800} height={512} fill={x.u('tatWall')} />
      <Ellipse cx={288} cy={150} rx={250} ry={150} fill={x.u('tatWash')} />
      <G clipPath={x.u('tatShojiClip')}>
        <Rect x={60} y={50} width={122} height={156} fill={x.u('tatGardenSky')} />
        <Circle cx={150} cy={sunY} r={24} fill={s.sun} opacity={0.38} />
        <Circle cx={150} cy={sunY} r={10.5} fill={s.core} />
        <Rect x={60} y={132} width={122} height={40} fill={night ? '#3B424C' : '#F2ECE0'} />
        <Rect x={58} y={129} width={126} height={5} fill={night ? '#262D38' : '#6D747E'} />
        <Path d="M60 204 Q102 156 146 172 T186 164 V206 H60 Z" fill={night ? '#DCE8F2' : '#A1C494'} />
        <Path d="M60 204 Q92 174 134 184 T186 178 V206 H60 Z" fill={night ? '#C6D8E8' : '#82AC76'} />
        <Rect x={74} y={70} width={4} height={132} fill={night ? '#4C7568' : '#77A866'} />
        <Rect x={84} y={82} width={3.2} height={120} fill={night ? '#3E6357' : '#8BB97A'} />
        <G transform="translate(150 186)">
          <Circle cx={0} cy={-18} r={14} fill={x.u('warmGlow')} />
          <Rect x={-3.5} y={-14} width={7} height={14} fill="#929B93" />
          <Rect x={-6.5} y={-22} width={13} height={8} rx={1.5} fill="#FFF3C4" />
          <Path d="M-12 -21 Q0 -31 12 -21 Z" fill="#7D877F" />
        </G>
        <Path d="M60 88 Q94 94 128 76" fill="none" stroke="#7A5A54" strokeWidth={2} strokeLinecap="round" />
        <G opacity={night ? 0.85 : 0.94}>
          {BLOSSOMS.map(([cx, cy, r], i) => (
            <Circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? blossomB : blossomA} />
          ))}
        </G>
      </G>
    </>
  );
};

// Plane 2: hinoki ceiling beam, ranma transom, shoji screens, framed print, tokonoma alcove, wainscot, hanging lantern
const SHOJI_ROWS = [77, 101, 125, 149, 173];
// the alcove sits inside the phone's visible band (about x 90..470), so its scroll and bonsai are never cut
const TOKO_X = 344;
const TOKO_W = 124;
const Tokonoma = ({ x, p }: Props): React.JSX.Element => (
  <G transform={`translate(${TOKO_X} 52.5)`}>
    <Rect x={0} y={0} width={TOKO_W} height={148} fill={p.night ? '#2F2922' : '#E5DEC8'} />
    <Rect x={0} y={0} width={TOKO_W} height={22} fill={x.u('ceilAO')} />
    <Rect x={TOKO_W - 3.5} y={0} width={3.5} height={148} fill={p.woodDark} />
    <Rect x={0} y={138} width={TOKO_W} height={10} fill={p.woodDark} />
    <Line x1={3} y1={139.5} x2={TOKO_W - 3} y2={139.5} stroke="#D4B084" strokeOpacity={0.45} strokeWidth={1} />
    <G transform="translate(14 12)">
      <Line x1={20} y1={-5} x2={8} y2={2} stroke={p.wood} strokeWidth={1} />
      <Line x1={20} y1={-5} x2={32} y2={2} stroke={p.wood} strokeWidth={1} />
      <Rect x={2} y={2} width={36} height={84} rx={1} fill="#C9D4C3" />
      <Rect x={7} y={10} width={26} height={68} fill="#FFFDF8" />
      <Rect x={-1} y={0} width={42} height={3.8} rx={1.9} fill={p.woodDark} />
      <Rect x={-1} y={85} width={42} height={4.2} rx={2.1} fill={p.woodDark} />
      {['和', '敬', '静'].map((ch, i) => (
        <Text key={ch} x={20} y={30 + i * 17} textAnchor="middle" fill="#3B352E" fontSize={10} fontWeight="600">{ch}</Text>
      ))}
    </G>
    <G transform="translate(88 138)">
      <Rect x={-18} y={-5} width={36} height={5} rx={1.5} fill="#3A2B22" />
      <Path d="M-13 -16 H13 L10 -5 H-10 Z" fill="#4E7385" />
      <Path d="M-2 -16 C-9 -29 7 -35 -5 -47" fill="none" stroke="#75523B" strokeWidth={4.2} strokeLinecap="round" />
      <Path d="M-3 -33 Q9 -36 14 -41" fill="none" stroke="#75523B" strokeWidth={2.6} strokeLinecap="round" />
      <Ellipse cx={-10} cy={-47} rx={14} ry={6.5} fill="#4D7E4A" />
      <Ellipse cx={-12} cy={-49} rx={9} ry={3.8} fill="#6EA36A" opacity={0.7} />
      <Ellipse cx={12} cy={-40} rx={12} ry={5.5} fill="#5F945B" />
      <Ellipse cx={11} cy={-42} rx={7.5} ry={3} fill="#81B57C" opacity={0.65} />
    </G>
  </G>
);

// sao-buchi ceiling: boards seamed across, battens running back to the same far vanishing point the tatami heri use
const CEIL_VP_Y = 418;
const CEIL_SEAMS = [10, -2, -17, -36, -60, -92, -132];
const BATTENS = Array.from({ length: 15 }, (_, i) => -28 + i * 44);
const battenTop = (x0: number): number => 280 + ((x0 - 280) * (CEIL_VP_Y + 260)) / (CEIL_VP_Y - 14);
const Ceiling = ({ x, p }: Props): React.JSX.Element => (
  <>
    <Rect x={-120} y={-260} width={800} height={280} fill={x.u('tatCeil')} />
    {CEIL_SEAMS.map((y) => (
      <Line key={y} x1={-120} y1={y} x2={680} y2={y} stroke={p.woodDark} strokeOpacity={0.4} strokeWidth={0.8} />
    ))}
    {BATTENS.map((x0) => (
      <React.Fragment key={x0}>
        <Line x1={x0} y1={14} x2={battenTop(x0)} y2={-260} stroke={p.woodDark} strokeWidth={2.6} />
        <Line x1={x0 + 1.8} y1={14} x2={battenTop(x0) + 1.8} y2={-260} stroke="#F3D7AE" strokeOpacity={0.12} strokeWidth={0.9} />
      </React.Fragment>
    ))}
    <Rect x={-120} y={13} width={800} height={7} fill={p.wood} />
    <Line x1={-120} y1={13.6} x2={680} y2={13.6} stroke="#F3D7AE" strokeOpacity={0.3} strokeWidth={1} />
  </>
);

// hashira: square posts frame each bay; the alcove's toko-bashira gets a rounder, lighter face
const Post = ({ at, p, round }: { at: number; p: Pal; round?: boolean }): React.JSX.Element => (
  <>
    <Rect x={at} y={47} width={6.5} height={199} rx={round ? 2.5 : 0} fill={round ? (p.night ? '#7A5B42' : '#C29A6E') : p.wood} />
    <Line x1={at + 1.4} y1={52.5} x2={at + 1.4} y2={244} stroke="#F3D7AE" strokeOpacity={0.28} strokeWidth={1} />
    <Line x1={at + 6} y1={52.5} x2={at + 6} y2={244} stroke={p.woodDark} strokeOpacity={0.7} strokeWidth={1} />
  </>
);

const Far = ({ x, p, lights }: Props & { lights: boolean }): React.JSX.Element => {
  const { wood, woodDark } = p;
  const kumiko = { stroke: wood, strokeOpacity: 0.52, strokeWidth: 1.1 };
  const paper = p.night ? '#CFC8B8' : '#FFFDF8';
  return (
    <>
      <Ceiling x={x} p={p} />
      <Rect x={-120} y={20} width={800} height={14} fill={x.u('ceilAO')} />
      {/* ranma only over the shoji bay; plaster runs up to the ceiling elsewhere */}
      <Rect x={18} y={20} width={214} height={27} fill={p.night ? '#4D3B2B' : '#E9D9BE'} />
      {Array.from({ length: 10 }, (_, i) => (
        <Line key={i} x1={36 + i * 20} y1={20} x2={36 + i * 20} y2={47} stroke={wood} strokeOpacity={0.55} strokeWidth={1.1} />
      ))}
      <Rect x={-120} y={47} width={800} height={5.5} fill={wood} />
      <Line x1={-120} y1={47.6} x2={680} y2={47.6} stroke="#F3D7AE" strokeOpacity={0.3} strokeWidth={1} />

      <Rect x={18} y={52.5} width={46} height={148} fill={paper} />
      <Rect x={178} y={52.5} width={52} height={148} fill={paper} />
      {SHOJI_ROWS.map((sy) => (
        <React.Fragment key={sy}>
          <Line x1={18} y1={sy} x2={64} y2={sy} {...kumiko} />
          <Line x1={178} y1={sy} x2={230} y2={sy} {...kumiko} />
        </React.Fragment>
      ))}
      <Line x1={41} y1={52.5} x2={41} y2={200.5} {...kumiko} />
      <Line x1={204} y1={52.5} x2={204} y2={200.5} {...kumiko} />
      <Rect x={18} y={52.5} width={46} height={148} fill="none" stroke={woodDark} strokeWidth={2} />
      <Rect x={178} y={52.5} width={52} height={148} fill="none" stroke={woodDark} strokeWidth={2} />
      <Rect x={14} y={199.5} width={220} height={7} rx={2} fill={x.u('tatCedar')} />

      {/* centred in the bay between the posts, above Happi's head */}
      <G transform="translate(270 66)">
        <Rect x={0} y={0} width={36} height={43} rx={3} fill={woodDark} />
        <Rect x={2.5} y={2.5} width={31} height={38} rx={1.5} fill="#FFFDF8" />
        <Rect x={5} y={5} width={26} height={33} fill="#F8F3E8" />
        <Circle cx={18} cy={18} r={7} fill="#E36E60" opacity={0.88} />
        <Path d="M5 33 Q14 25 22 29 Q27 31 31 27 V38 H5 Z" fill="#8FB580" />
      </G>

      <Tokonoma x={x} p={p} />

      <Rect x={-120} y={206} width={800} height={42} fill={p.wallBot} />
      <Rect x={-120} y={204.5} width={800} height={2.5} fill={wood} />
      <Rect x={-120} y={244} width={800} height={3} fill={woodDark} />
      <Post at={232} p={p} />
      <Post at={TOKO_X - 6.5} p={p} round />
      {lights && (
        <G>
          <Line x1={274} y1={0} x2={274} y2={24} stroke={woodDark} strokeWidth={1.5} />
          <Circle cx={274} cy={34} r={32} fill={x.u('warmGlow')} />
          <Rect x={261} y={24} width={26} height={19} rx={5} fill="#FFF9EA" />
          <Line x1={262} y1={30.5} x2={286} y2={30.5} stroke={wood} strokeOpacity={0.45} strokeWidth={0.9} />
          <Line x1={262} y1={37} x2={286} y2={37} stroke={wood} strokeOpacity={0.45} strokeWidth={0.9} />
        </G>
      )}
    </>
  );
};

// Plane 4: tatami mats with heri borders and a tufted zabuton
// rush weave: rows tighten toward the wall like the mats recede
const WEAVE = Array.from({ length: 22 }, (_, i) => 250 + i * 4.8 + i * i * 0.06);
// zabuton corner tassels, at the cushion's four corners
const TASSELS: ReadonlyArray<readonly [number, number, number]> = [[209, 283, -1], [351, 283, 1], [213, 295, -1], [347, 295, 1]];
const Ground = ({ x, p }: Props): React.JSX.Element => {
  const heri = { stroke: p.heri, strokeWidth: 3.6 };
  // muted plum by night so the cushion sits in the dim room instead of glowing over it
  const zab = p.night
    ? { edge: '#8A7DB0', top: '#A396CA', knot: '#5E5382' }
    : { edge: '#B2A5DB', top: '#CDC3EE', knot: '#8C7EBC' };
  return (
    <>
      <Rect x={-240} y={246} width={1040} height={110} fill={x.u('tatFloor')} />
      {WEAVE.map((ty) => (
        <Line key={ty} x1={-240} y1={ty} x2={800} y2={ty} stroke="#2F2C1C" strokeOpacity={p.night ? 0.12 : 0.07} strokeWidth={0.8} />
      ))}
      <Ellipse cx={280} cy={298} rx={240} ry={52} fill={x.u('tatPool')} />
      <Rect x={-240} y={246} width={1040} height={18} fill={x.u('floorAO')} />
      <Line x1={-240} y1={247} x2={800} y2={247} stroke={p.heri} strokeWidth={3} />
      <Line x1={-240} y1={297} x2={800} y2={297} {...heri} />
      <Line x1={-240} y1={299.6} x2={800} y2={299.6} stroke="#FFF8DC" strokeOpacity={0.14} strokeWidth={1} />
      <Line x1={145} y1={247} x2={108} y2={356} {...heri} />
      <Line x1={415} y1={247} x2={452} y2={356} {...heri} />
      <Line x1={280} y1={297} x2={280} y2={356} {...heri} />
      <G>
        <Ellipse cx={280} cy={290} rx={80} ry={14} fill="#1E140C" opacity={p.night ? 0.28 : 0.13} />
        {TASSELS.map(([tx, ty, dir]) => (
          <Circle key={`${tx}-${ty}`} cx={tx + dir * 1.5} cy={ty} r={2.1} fill={zab.knot} />
        ))}
        <Path d="M210 283 Q280 271 350 283 Q356 290 346 295 Q280 305 214 295 Q204 290 210 283 Z" fill={zab.edge} />
        <Ellipse cx={280} cy={285} rx={54} ry={9.5} fill={zab.top} />
        <Path d="M232 281 Q280 275 328 281" fill="none" stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={1.4} strokeLinecap="round" />
        <Ellipse cx={280} cy={285.5} rx={2.6} ry={1.6} fill={zab.knot} />
      </G>
    </>
  );
};

// Plane 5: andon lantern and folded indigo futon on the left, the quilted kotatsu on the right
const Andon = ({ x, p }: Props): React.JSX.Element => {
  const grid = { stroke: p.wood, strokeOpacity: 0.5, strokeWidth: 1 };
  return (
    <G transform="translate(132 268)">
      <Ellipse cx={14} cy={5} rx={54} ry={8} fill="#2A1D12" opacity={0.13} />
      <G transform="translate(-22 -2)">
        <Circle cx={0} cy={-22} r={34} fill={x.u('warmGlow')} />
        <Rect x={-12} y={-44} width={24} height={38} rx={3} fill="#FFF8E3" />
        <Line x1={-11} y1={-31} x2={11} y2={-31} {...grid} />
        <Line x1={-11} y1={-19} x2={11} y2={-19} {...grid} />
        <Line x1={0} y1={-43} x2={0} y2={-7} {...grid} />
        <Rect x={-12} y={-44} width={24} height={38} rx={3} fill="none" stroke={p.woodDark} strokeWidth={1.8} />
        <Path d="M-10 -6 V2 M10 -6 V2" stroke={p.woodDark} strokeWidth={2.2} strokeLinecap="round" />
      </G>
      <Path d="M-3 -9 C-3 -19 55 -19 57 -9 L59 3 C34 9 10 9 -5 3 Z" fill={x.u('tatFuton')} />
      <Path d="M0 -16 C2 -24 51 -24 53 -16 L55 -6 C32 -2 10 -2 -2 -6 Z" fill="#7390B8" />
      <Path d="M8 -13 H45 M10 -8 H46" stroke="#E2EEFC" strokeOpacity={0.45} strokeWidth={1.1} strokeDasharray={[3, 3]} />
      <Ellipse cx={18} cy={-22} rx={14.5} ry={5.8} fill="#FFFDF8" />
    </G>
  );
};

const Kotatsu = ({ x }: { x: DenCtx }): React.JSX.Element => (
  <G transform="translate(414 276) scale(0.88)">
    <Ellipse cx={0} cy={8} rx={60} ry={9} fill="#2A1D12" opacity={0.14} />
    <Ellipse cx={-47} cy={2} rx={15} ry={5.5} fill="#D5B897" />
    <Ellipse cx={47} cy={2} rx={15} ry={5.5} fill="#C79E90" />
    <Path d="M-35 -30 C-46 -15 -53 -1 -48 5 C-36 10 -18 11 0 11 C18 11 36 10 48 5 C53 -1 46 -15 35 -30 Z" fill={x.u('tatDuvet')} />
    <Path
      d="M-22 -28 Q-27 -10 -30 7 M0 -28 V10 M22 -28 Q27 -10 30 7 M-44 -11 Q0 -8 44 -11 M-47 0 Q0 3 47 0"
      fill="none" stroke="#FFF9F0" strokeOpacity={0.52} strokeWidth={1.7}
    />
    <Rect x={-38} y={-37} width={76} height={8.5} rx={4} fill={x.u('tatCedar')} />
    <Line x1={-34} y1={-35.2} x2={34} y2={-35.2} stroke="#FFF6E5" strokeOpacity={0.45} strokeWidth={1.1} />
    <Path d="M-22 -41 C-20 -36 -6 -36 -4 -41 Z" fill="#6E4E37" />
    <Circle cx={-16} cy={-43.2} r={4} fill="#F28C28" />
    <Circle cx={-10} cy={-43.2} r={4} fill="#FFA145" />
    <Circle cx={-13} cy={-46.8} r={3.8} fill="#F28C28" />
    <Circle cx={-14} cy={-48} r={1.1} fill="#FFF3C4" />
    <Ellipse cx={10} cy={-42.5} rx={8} ry={5.8} fill="#6C9165" />
    <Ellipse cx={8} cy={-44.5} rx={3.2} ry={1.6} fill="#92B88A" opacity={0.65} />
    <Rect x={22} y={-44.5} width={7.5} height={7.5} rx={2.2} fill="#FFFDF8" />
    <Path d="M24 -48 Q22 -54 25 -59 M28 -48 Q31 -54 28 -60" fill="none" stroke="#FFFFFF" strokeOpacity={0.78} strokeWidth={1.8} strokeLinecap="round" />
  </G>
);

export const tatamiDen: DenDef = (x, lights): DenArt => {
  const p = palFor(x);
  return {
    defs: <Defs x={x} p={p} />,
    sky: <Sky x={x} p={p} />,
    far: <Far x={x} p={p} lights={lights} />,
    ground: <Ground x={x} p={p} />,
    furniture: (
      <>
        <Andon x={x} p={p} />
        <Kotatsu x={x} />
      </>
    ),
  };
};
