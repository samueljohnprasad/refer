// Sakura Summit, ported verbatim (coordinates and colours) from .agents/happi-den.js's `sakuraWorld` (:539-588):
// Fuji with its snowcap, a lake, blossom trees, a torii gate and a stream of fallen petals. No floor layer in the
// prototype (it draws only a canopy of branches at the top); every slot but night warms toward the prototype's own.
import React from 'react';
import { Circle, Ellipse, G, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { pick, SKY } from '../denPalettes';
import type { WorldArt, WorldDef, MoteSpec } from './kit';

const GID = 'world-sakura';

function Tree({ tx, k, c }: { tx: number; k: number; c: ReturnType<typeof pick> }): React.JSX.Element {
  return (
    <G transform={`translate(${tx} 250) scale(${k})`}>
      <Path d="M-9 0 C-6 -26 -4 -52 -16 -78 L-9 -82 C2 -58 3 -34 8 0 Z" fill="#6D4C48" />
      <Path d="M-4 -48 Q16 -64 26 -80 L21 -83 Q10 -68 -5 -56 Z" fill="#6D4C48" />
      <Circle cx={-28} cy={-84} r={24} fill={c('#F3A6BD', '#9E6B8E')} />
      <Circle cx={24} cy={-82} r={23} fill={c('#F3A6BD', '#9E6B8E')} />
      <Circle cx={-4} cy={-102} r={29} fill={c('#F9BDD0', '#B882A6')} />
      <Circle cx={-22} cy={-90} r={20} fill={c('#FDD1DF', '#CCA0BD')} />
      <Circle cx={18} cy={-88} r={19} fill={c('#FDD1DF', '#CCA0BD')} />
      <Circle cx={0} cy={-106} r={22} fill={c('#FFE6EE', '#DEC0D4')} />
      {([[-18, -94], [-4, -112], [12, -96], [-10, -82], [18, -82]] as const).map(([bx, by]) => (
        <Circle key={`${bx},${by}`} cx={bx} cy={by} r={2.5} fill="#FFF" opacity={0.75} />
      ))}
    </G>
  );
}

const sakuraWorld: WorldDef = (slot) => {
  const c = pick(slot);
  const s = SKY[slot];
  const night = slot === 'night';
  const edge = c('#D5C3CD', '#6D5E75');
  const path0 = c('#F6EEF1', '#59505E');
  const path1 = c('#E5D8DF', '#473F4C');

  const far = (
    <>
      <Rect x={-1} y={218} width={562} height={34} fill={c('#CFE2F2', '#2C3559', '#E7B5B8')} />
      {[65, 190, 320, 445].map((rx) => (
        <Line key={rx} x1={rx} y1={229} x2={rx + 42} y2={229} stroke="#FFF" strokeOpacity={0.45} strokeWidth={1.4} strokeLinecap="round" />
      ))}
      <Path d="M-2 250 Q88 206 196 228 Q315 246 425 210 Q502 196 562 250 V256 H-2 Z" fill={c('#EABFD1', '#473B5E')} />
      {([[78, 214, 24], [108, 218, 20], [428, 210, 26], [462, 215, 22]] as const).map(([cx, cy, r]) => (
        <Circle key={cx} cx={cx} cy={cy} r={r} fill={c('#F7D4E2', '#5D4B75')} />
      ))}
    </>
  );

  const mid = (
    <>
      <Tree tx={104} k={1.02} c={c} />
      <Tree tx={482} k={0.88} c={c} />
      <G transform="translate(342 250)">
        <Path d="M-58 -36 Q0 -43 58 -36 L55 -30 Q0 -36 -55 -30 Z" fill="#2B2628" />
        <Rect x={-52} y={-31} width={104} height={5.5} rx={2} fill="#D6493E" />
        <Rect x={-44} y={-20} width={88} height={4.5} rx={1.5} fill="#D6493E" />
        <Rect x={-36} y={-31} width={7.5} height={31} fill="#C83E34" />
        <Rect x={28.5} y={-31} width={7.5} height={31} fill="#C83E34" />
        <Rect x={-38} y={-5} width={11.5} height={5} rx={1} fill="#3B3537" />
        <Rect x={26.5} y={-5} width={11.5} height={5} rx={1} fill="#3B3537" />
        <Rect x={-4} y={-31} width={8} height={15} rx={1} fill="#E9C46A" />
      </G>
    </>
  );

  const ground = (
    <>
      <Rect x={-1} y={246} width={562} height={98} fill={c('#A6C49A', '#33423D')} />
      <Rect x={-1} y={263} width={562} height={45} fill={`url(#${GID}-path)`} />
      <Line x1={-1} y1={263} x2={561} y2={263} stroke={edge} strokeWidth={2.4} />
      <Line x1={-1} y1={308} x2={561} y2={308} stroke={edge} strokeWidth={2.4} />
      {[70, 182, 294, 406, 518].map((jx) => (
        <Line key={jx} x1={jx} y1={265} x2={jx - 12} y2={306} stroke="#CFC0C8" strokeOpacity={0.4} strokeWidth={1.4} />
      ))}
      {([[44, 269], [54, 272], [164, 302], [176, 304], [286, 268], [398, 303], [410, 300], [512, 270]] as const).map(([px, py]) => (
        <Ellipse key={`${px},${py}`} cx={px} cy={py} rx={4.5} ry={2} fill="#F7B2C6" />
      ))}
    </>
  );

  // the prototype's canopy repeats once per tile edge (x~0-76 and x~482-570), so it tiles at 560 like every plane
  const canopy = (
    <G opacity={0.94}>
      <Path d="M-10 8 Q34 18 76 10" fill="none" stroke="#6D4C48" strokeWidth={3.5} strokeLinecap="round" />
      <Circle cx={18} cy={8} r={18} fill="#F9BDD0" />
      <Circle cx={48} cy={10} r={15} fill="#FFE0EA" />
      <Circle cx={72} cy={8} r={12} fill="#F9BDD0" />
      <Path d="M570 10 Q524 20 482 12" fill="none" stroke="#6D4C48" strokeWidth={3.5} strokeLinecap="round" />
      <Circle cx={540} cy={8} r={18} fill="#F9BDD0" />
      <Circle cx={508} cy={11} r={15} fill="#FFE0EA" />
      <Circle cx={484} cy={9} r={12} fill="#F9BDD0" />
    </G>
  );

  const motes: MoteSpec[] = Array.from({ length: 14 }, (_, i) => {
    const x = 90 + ((i * 61 + 13) % 390);
    const y = -120 + ((i * 53) % 310);
    return {
      x, y, r: 3.2, kind: 'fall', color: i % 2 ? '#FFD4E2' : '#F7A8C0',
      period: (10 + (i % 5) * 2.2) * 1000, offset: i * 2300, dx: 70 + (i % 4) * 22, dy: 300 + (i % 3) * 30,
    };
  });

  return {
    defs: (
      <>
        <LinearGradient id={`${GID}-sky`} x1="0" y1="0" x2="0" y2="260" gradientUnits="userSpaceOnUse">
          <Stop offset={0} stopColor={c('#C9DCF5', '#1B1934', '#98739B', '#F2D2CF')} />
          <Stop offset={0.55} stopColor={c('#EBDDF0', '#332B54', '#F0A39A', '#FADFD0')} />
          <Stop offset={1} stopColor={c('#FDEEF4', '#4B3C68', '#FDE2C4', '#FFF1DE')} />
        </LinearGradient>
        <LinearGradient id={`${GID}-fuji`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset={0} stopColor={c('#8FA4CE', '#4B4A78')} />
          <Stop offset={1} stopColor={c('#C9C8E3', '#353259')} />
        </LinearGradient>
        <LinearGradient id={`${GID}-path`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset={0} stopColor={path0} />
          <Stop offset={1} stopColor={path1} />
        </LinearGradient>
      </>
    ),
    sky: (
      <>
        <Rect x={-120} y={-400} width={800} height={660} fill={`url(#${GID}-sky)`} />
        <Circle cx={350} cy={s.y} r={30} fill={s.sun} opacity={0.38} />
        <Circle cx={350} cy={s.y} r={19} fill={s.core} />
        <Path d="M115 242 Q212 195 256 106 L294 106 Q338 195 435 242 Z" fill={`url(#${GID}-fuji)`} />
        <Path d="M275 106 L294 106 Q338 195 435 242 L292 242 Q284 176 275 106 Z" fill="#000" opacity={0.07} />
        <Path
          d="M236 144 Q248 125 256 106 L294 106 Q302 125 314 144 L301 137 L291 148 L280 135 L268 149 L256 136 L246 146 Z"
          fill={c('#FFFFFF', '#E6E9F8')}
        />
        <Path d="M148 212 Q185 198 222 210 Q258 196 298 208 Q340 198 386 212 Z" fill="#FFF" opacity={night ? 0.16 : 0.65} />
      </>
    ),
    far, mid, ground, canopy, motes,
  } satisfies WorldArt;
};

export default sakuraWorld;
