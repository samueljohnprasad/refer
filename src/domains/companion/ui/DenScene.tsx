// The Den renderer (architecture seam 4): svg layers in a 390x460 portrait box, bottom-anchored and sliced to the
// hero. Planes shift with `camera` for the parallax sway; bulbs twinkle and motes drift off one throttled clock.
// Reduce Motion freezes all of it: no sway, bulbs fully lit, no motes.
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps, useFrameCallback, useSharedValue, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop } from 'react-native-svg';
import type { DenSlot } from '../data/source';
import type { TimeSlot } from '../domain/timeSlot';
import { BULB_GLOW, denCtx, type DenCtx } from './denPalettes';
import type { DenTheme } from '../data/roomPrefs';
import { DEN_H, DEN_W, Vignette } from './DenWall';
import { DEN_ART } from './dens';
import { cozyDen } from './dens/cozy';
import type { DenArt } from './dens/types';

const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
type AnyProps = Record<string, unknown>;

const AMP = 10; // camera sway in den units at full lean
const DEPTH = { sky: 0.12, far: 0.34, mid: 0.65, furniture: 0.88, ground: 1 } as const;
const CLOCK_STEP_MS = 50; // twinkle and drift read fine at 20 fps and repaint only the small live layer
const TWINKLE_MS = 3400;

function useDenClock(active: boolean): SharedValue<number> {
  const clock = useSharedValue(0);
  const frame = useFrameCallback(({ timestamp }) => {
    if (timestamp - clock.value >= CLOCK_STEP_MS) clock.value = timestamp;
  }, false);
  useEffect(() => {
    frame.setActive(active);
    return () => frame.setActive(false);
  }, [frame, active]);
  return clock;
}

// the camera leans toward the touch, so the scene shifts the other way; nearer planes shift further
function Plane({ depth, camera, children }: { depth: number; camera: SharedValue<number>; children: React.ReactNode }): React.JSX.Element {
  const props = useAnimatedProps<AnyProps>(() => ({ matrix: [1, 0, 0, 1, -camera.value * AMP * depth, 0] }));
  return <AnimatedG animatedProps={props}>{children}</AnimatedG>;
}

/* ───────────── fairy lights: two sagging swags under the crown moulding, in the prototype's coordinates ───────────── */
type Pt = readonly [number, number];
const SWAGS: ReadonlyArray<readonly [Pt, Pt, Pt]> = [[[-20, -31], [130, -6], [280, -28]], [[280, -28], [430, -6], [580, -31]]];
const quad = ([ax, ay]: Pt, [cx, cy]: Pt, [bx, by]: Pt, t: number): Pt => {
  const m = 1 - t;
  return [m * m * ax + 2 * m * t * cx + t * t * bx, m * m * ay + 2 * m * t * cy + t * t * by];
};
const WIRE = `M${SWAGS[0][0]} ${SWAGS.map(([, c, e]) => `Q${c} ${e}`).join(' ')}`;
// the second swag mirrors the first, so the bulbs sit symmetrically about where the swags meet
const BULB_T = [0.4, 0.65, 0.9];
const BULBS = SWAGS.flatMap(([p0, c, p1], k) => BULB_T.map((t) => quad(p0, c, p1, k ? 1 - t : t)));

// ease-in-out between half and full glow; bulb i runs i*0.55 s ahead
const twinkle = (ms: number, i: number): number => {
  'worklet';
  return 0.75 - 0.25 * Math.cos(2 * Math.PI * ((ms + i * 550) / TWINKLE_MS));
};

function Bulb({ at: [x, y], i, clock, still, ctx }: { at: Pt; i: number; clock: SharedValue<number>; still: boolean; ctx: DenCtx }): React.JSX.Element {
  const glow = useAnimatedProps<AnyProps>(() => ({ opacity: still ? 1 : twinkle(clock.value, i) }));
  return (
    <>
      <AnimatedCircle cx={x} cy={y + 2} r={15} fill={ctx.u('bulb')} animatedProps={glow} />
      <Circle cx={x} cy={y + 2.2} r={2.6} fill="#FFFDF4" />
      <Circle cx={x} cy={y + 2.2} r={1.3} fill="#FFE79E" />
    </>
  );
}

function Lights({ x, camera, clock, still }: { x: DenCtx; camera: SharedValue<number>; clock: SharedValue<number>; still: boolean }): React.JSX.Element {
  return (
    <G transform="translate(-85 120)">
      <Plane depth={DEPTH.far} camera={camera}>
        <Path d={WIRE} fill="none" stroke={x.night ? '#6D665C' : '#9E9588'} strokeOpacity={0.45} strokeWidth={1} />
        {BULBS.map((at, i) => <Bulb key={i} at={at} i={i} clock={clock} still={still} ctx={x} />)}
      </Plane>
    </G>
  );
}

/* ───────────── motes: eight specks drifting up and fading ───────────── */
const MOTES = Array.from({ length: 8 }, (_, i) => ({
  cx: (i * 61 + 23) % DEN_W,
  cy: 120 + ((i * 37 + 11) % 300),
  dx: (i % 2 ? 1 : -1) * (6 + (i % 3) * 4),
  dur: (7 + (i % 4) * 2) * 1000,
  offset: i * 1300,
}));

function Mote({ m, peak, clock }: { m: (typeof MOTES)[number]; peak: number; clock: SharedValue<number> }): React.JSX.Element {
  const props = useAnimatedProps<AnyProps>(() => {
    const p = ((clock.value + m.offset) % m.dur) / m.dur;
    return { opacity: peak * Math.min(1, p / 0.18, (1 - p) / 0.18), matrix: [1, 0, 0, 1, m.dx * p, -46 * p] };
  });
  return <AnimatedG animatedProps={props}><Circle cx={m.cx} cy={m.cy} r={1.8} fill="#FFFDF0" /></AnimatedG>;
}

const When = ({ on, children }: { on: boolean; children: React.ReactNode }): React.JSX.Element | null => (on ? <>{children}</> : null);

function Motes({ x, clock }: { x: DenCtx; clock: SharedValue<number> }): React.JSX.Element {
  return <>{MOTES.map((m) => <Mote key={m.cx} m={m} peak={x.night ? 0.35 : 0.55} clock={clock} />)}</>;
}

/* ───────────── scene ───────────── */
export interface DenSceneProps {
  den: Record<DenSlot, string>;
  slot: TimeSlot;
  reducedMotion: boolean;
  /** -1..1, the camera's lean; the caller drives it from touch */
  camera: SharedValue<number>;
  /** which Den is drawn; the Cozy Den (default) is the slot-decorated room, the others come furnished */
  theme?: DenTheme;
}

// every Den is drawn in the prototype's 560x340 box; this maps it onto the 390x460 one, as worlds/kit.tsx does the trails
function ThemedPlanes({ art, camera }: { art: DenArt; camera: SharedValue<number> }): React.JSX.Element {
  return (
    <G transform="translate(-85 120)">
      <Plane depth={DEPTH.sky} camera={camera}>{art.sky}</Plane>
      <Plane depth={DEPTH.far} camera={camera}>{art.far}</Plane>
      {art.mid && <Plane depth={DEPTH.mid} camera={camera}>{art.mid}</Plane>}
      <Plane depth={DEPTH.ground} camera={camera}>{art.ground}</Plane>
      {art.furniture && <Plane depth={DEPTH.furniture} camera={camera}>{art.furniture}</Plane>}
    </G>
  );
}

const Layer = ({ children }: { children: React.ReactNode }): React.JSX.Element => (
  <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox={`0 0 ${DEN_W} ${DEN_H}`} preserveAspectRatio="xMidYMax slice">
    {children}
  </Svg>
);

let sceneCount = 0;
// memoised: the art only changes with the slot or the Den, never with the Home state around it
export const DenScene = React.memo(function DenScene({ den, slot, reducedMotion, camera, theme = 'room' }: DenSceneProps): React.JSX.Element {
  const [id] = useState(() => ++sceneCount);
  const x = denCtx(slot, den.wall, id);
  const clock = useDenClock(!reducedMotion);
  const cozy = theme === 'room';
  const art = cozy ? cozyDen(x, den) : DEN_ART[theme](x, den.lights === 'fairy');
  return (
    <View className="absolute inset-0" pointerEvents="none">
      <Layer>
        <Defs>{art.defs}</Defs>
        <ThemedPlanes art={art} camera={camera} />
      </Layer>
      <Layer>
        <Defs>
          <RadialGradient id={x.ref('bulb')} cx=".5" cy=".5" r=".5">
            <Stop offset="0" stopColor="#FFE899" stopOpacity={BULB_GLOW[slot]} />
            <Stop offset="1" stopColor="#FFE899" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <When on={cozy && den.lights === 'fairy'}><Lights x={x} camera={camera} clock={clock} still={reducedMotion} /></When>
        <When on={!reducedMotion}><Motes x={x} clock={clock} /></When>
      </Layer>
      <Layer>
        <Vignette id={x.ref('vig')} />
      </Layer>
    </View>
  );
});
