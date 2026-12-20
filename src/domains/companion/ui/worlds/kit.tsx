// The shared plane-wrap engine every Region but the Bamboo Trail draws through (story 7.10 Design Notes): a
// two-copy tile wrapped at 560 units, a Mote (fall/float kind) on one drift clock, and a ProtoWorld that
// assembles sky, far, mid, ground, Happi's slot, motes, canopy and floor from a WorldDef. The Bamboo Trail's own
// WorldScene code is untouched (epic C1's constraint): this is a second, parallel engine for the other six.
//
// Geometry: each world is drawn in the prototype's own coordinates inside translate(-85 120), which maps both
// viewBoxes' bottom-centre onto each other and lands Happi's feet at (148, 410) on the path band (prototype y
// 262-308, app y 382-428); the art's ground sits at app y 366. The canopy hangs from the visible top: its extra
// y offset is WORLD_H - height/s, s = max(width/390, height/460), the same box TrailScene already has.
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps, useFrameCallback, useSharedValue, type SharedValue } from 'react-native-reanimated';
import Svg, { Defs, Ellipse, G } from 'react-native-svg';
import type { TimeSlot } from '../../domain/timeSlot';

export const WORLD_W = 390;
export const WORLD_H = 460;
export const TILE = 560;
// units a depth-1 plane travels over one 0-1 leg: the prototype's TRAVEL (happi-den.js), three world widths. Every
// plane scales it by its depth, so Happi's stride (820 ms, gait.ts) and the scenery keep the prototype's pace together.
export const SHIFT = 3 * WORLD_W;
const CLOCK_STEP_MS = 50;
const MAP_X = -85;
const MAP_Y = 120;

const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
type AnyProps = Record<string, unknown>;

/** one drift clock every mote in a world rides, so Reduce Motion (which never activates it) freezes them all at once. */
export function useDriftClock(active: boolean): SharedValue<number> {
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

/** one parallax plane, tiled twice at 560 units so it never runs out of scenery as it wraps (criterion 6). */
export function Plane({ depth, progress, children }: { depth: number; progress: SharedValue<number>; children: React.ReactNode }): React.JSX.Element {
  const props = useAnimatedProps<AnyProps>(() => {
    const raw = -(progress.value * SHIFT * depth);
    const wrapped = ((raw % TILE) + TILE) % TILE - TILE; // kept in (-TILE, 0]
    return { matrix: [1, 0, 0, 1, wrapped, 0] };
  });
  return (
    <AnimatedG animatedProps={props}>
      <G>{children}</G>
      <G transform={`translate(${TILE} 0)`}>{children}</G>
    </AnimatedG>
  );
}

export type MoteKind = 'fall' | 'float';

export interface MoteSpec {
  x: number;
  y: number;
  r: number;
  color: string;
  kind: MoteKind;
  /** this mote's own period on the shared drift clock, ms */
  period: number;
  offset: number;
  dx: number;
  dy: number;
  opacity?: number;
}

// ponytail: a mote is one ellipse, not the prototype's per-kind SVG (petal/star/sparkle shape) — close enough at
// the sizes these draw at; add real per-kind shapes if a device check shows the dot reads as the wrong thing.
function Mote({ m, clock }: { m: MoteSpec; clock: SharedValue<number> }): React.JSX.Element {
  const props = useAnimatedProps<AnyProps>(() => {
    const p = ((((clock.value + m.offset) % m.period) + m.period) % m.period) / m.period;
    const base = m.opacity ?? 0.85;
    if (m.kind === 'float') {
      const wobble = Math.sin(p * Math.PI * 2);
      return { opacity: base * (0.55 + 0.35 * (0.5 + 0.5 * wobble)), matrix: [1, 0, 0, 1, wobble * m.dx, Math.sin(p * Math.PI * 4) * m.dy] };
    }
    const fade = Math.min(1, p / 0.15, (1 - p) / 0.15);
    return { opacity: fade * base, matrix: [1, 0, 0, 1, Math.sin(p * Math.PI * 2) * m.dx, p * m.dy] };
  });
  return <AnimatedEllipse cx={m.x} cy={m.y} rx={m.r} ry={m.r * 0.65} fill={m.color} animatedProps={props} />;
}

/** everything one Region draws at one time slot: gradients/defs plus the five layers and this slot's motes. The
 *  halo behind Happi and the header fade come from trailLight.ts's `regionLightFor` instead (palettes.ts), so
 *  every Region's light reads through the one place criterion 7's contrast check already covers. `canopy`/`floor`
 *  are optional: a world with nothing to hang or scatter there (as Sakura Summit has no floor sprigs) leaves them out. */
export interface WorldArt {
  defs?: React.ReactNode;
  sky: React.ReactNode;
  far: React.ReactNode;
  mid: React.ReactNode;
  ground: React.ReactNode;
  canopy?: React.ReactNode;
  floor?: React.ReactNode;
  motes: readonly MoteSpec[];
}

export type WorldDef = (slot: TimeSlot) => WorldArt;

export interface ProtoWorldProps {
  world: WorldDef;
  progress: SharedValue<number>;
  slot: TimeSlot;
  reducedMotion: boolean;
  /** the host box TrailScene already has, so the canopy can stay pinned near whatever top is visible */
  width: number;
  height: number;
  children?: React.ReactNode;
}

export function ProtoWorld({ world, progress, slot, reducedMotion, width, height, children }: ProtoWorldProps): React.JSX.Element {
  const clock = useDriftClock(!reducedMotion);
  const art = world(slot);
  const s = Math.max(width / WORLD_W, height / WORLD_H);
  const canopyY = WORLD_H - height / s;
  const vb = `0 0 ${WORLD_W} ${WORLD_H}`;
  return (
    <View className="absolute inset-0" pointerEvents="none">
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox={vb} preserveAspectRatio="xMidYMax slice">
        {art.defs ? <Defs>{art.defs}</Defs> : null}
        <G transform={`translate(${MAP_X} ${MAP_Y})`}>
          {art.sky}
          <Plane depth={0.34} progress={progress}>{art.far}</Plane>
          <Plane depth={0.65} progress={progress}>{art.mid}</Plane>
          <Plane depth={1} progress={progress}>{art.ground}</Plane>
        </G>
      </Svg>
      {children}
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox={vb} preserveAspectRatio="xMidYMax slice">
        <G transform={`translate(${MAP_X} ${MAP_Y})`}>
          {!reducedMotion && art.motes.map((m, i) => <Mote key={i} m={m} clock={clock} />)}
          {/* canopy and floor are one "front" plane in the prototype: both scroll at the same depth, tiled; the
              canopy also carries the extra offset that keeps it pinned near whatever top this host shows. */}
          {art.floor ? <Plane depth={1.28} progress={progress}>{art.floor}</Plane> : null}
        </G>
        {art.canopy ? (
          <G transform={`translate(${MAP_X} ${MAP_Y + canopyY})`}>
            <Plane depth={1.28} progress={progress}>{art.canopy}</Plane>
          </G>
        ) : null}
      </Svg>
    </View>
  );
}

export type { TimeSlot };
