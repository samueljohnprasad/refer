// v12 scene art around Happi, ported from .agents/happi-360.html (FX_OVERLAY, WRAP_PROPS, GROUND.napMat): the animated
// overlays a pose mounts (zzz, sparkles, hearts...), the wrap-around props that sit behind and in front of her body, and
// the nap mat. Each animated piece binds its own handle, and only while its pose mounts it, to the live clock in the drive.
import React from "react";
import { type DerivedValue, type SharedValue, useAnimatedProps } from "react-native-reanimated";
import { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from "react-native-svg";
import { INK } from "./art";
import type { FxKind, WrapKind } from "./happiPoses";
import { matrix } from "./pose";
import { AnimatedGroup } from "./rig/shared";
import type { HappiMatrices } from "./useHappiGuideMotion";

type Frame = Record<string, unknown>;
type At = (it: number, on: number) => Frame;
type Pose = DerivedValue<HappiMatrices>;
const TAU = Math.PI * 2;

/** a group moved every frame by `at(clock, on)`; `on` is 0 under Reduce Motion, so each effect holds a still frame there */
function Move({ pose, at, children }: { pose: Pose; at: At; children: React.ReactNode }): React.JSX.Element {
  const props = useAnimatedProps<Frame>(() => at(pose.value.rig.drive.clock, pose.value.rig.drive.on));
  return <AnimatedGroup animatedProps={props}>{children}</AnimatedGroup>;
}

/** a glyph with the prototype's white sticker outline (paint-order stroke): the outline drawn first, the colour over it */
function Sticker({ x, y, size, fill, children }: { x: number; y: number; size: number; fill: string; children: string }): React.JSX.Element {
  const text = { x, y, fontSize: size, fontFamily: "NunitoExtraBold" } as const;
  return (
    <>
      <SvgText {...text} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={4.5} strokeLinejoin="round">{children}</SvgText>
      <SvgText {...text} fill={fill}>{children}</SvgText>
    </>
  );
}

// floating-glyph loops: one item i rises p = 0..1 over its own period, drifts sideways and fades in and out
const floatAt = (i: number, offset: number, period: number, rise: number, sway: number, peak: number, still: number): At => (it, on) => {
  "worklet";
  const p = ((it + i * offset) % period) / period;
  return { matrix: matrix(Math.sin(p * TAU + i) * sway, -p * rise), opacity: on ? Math.sin(p * Math.PI) * peak : still };
};
const bobAt = (i: number, rate: number, amp: number, phase: number): At => (it) => {
  "worklet";
  return { matrix: matrix(0, Math.sin(it * rate + i * phase) * amp) };
};

const Q = [[42, 88, 22, "#8B7EC8"], [122, 24, 26, "#6D5EB0"], [202, 84, 20, "#A699D8"]] as const;
const SPARK = ["M52 72 L55 80 L63 83 L55 86 L52 94 L49 86 L41 83 L49 80 Z", "M206 66 L209 73 L216 76 L209 79 L206 86 L203 79 L196 76 L203 73 Z"] as const;
const HEARTS = [
  ["M58 84 C54 77 45 79 47 87 C48 92 54 96 58 99 C62 96 68 92 69 87 C71 79 62 77 58 84 Z", "#FF9EB5", 2.2],
  ["M204 72 C201 67 194 68 196 74 C197 78 201 81 204 83 C207 81 211 78 212 74 C214 68 207 67 204 72 Z", "#FFB8C9", 2],
  ["M188 46 C186 42 181 43 182 48 C183 50 186 52 188 54 C190 52 193 50 194 48 C195 43 190 42 188 46 Z", "#D5CEF0", 1.8],
] as const;
const BUBBLES = [[66, 148, 6], [196, 126, 8], [182, 78, 4.8]] as const;
const Z = [[0, 0, 14, "z"], [14, -22, 18, "Z"], [30, -46, 22, "Z"]] as const;
const WHITE = "#FFFFFF";

function Zzz({ pose, yaw, grow }: { pose: Pose; yaw?: SharedValue<number>; grow: number }): React.JSX.Element {
  // she is curled on the mat: the Zs rise from beside her head, which slides with the turn like the mat does
  const base: At = () => {
    "worklet";
    const age = 1 - 0.22 * (1 - grow);
    return { matrix: matrix(130 + (25 * Math.sin(((yaw?.value ?? 0) * Math.PI) / 180 - 0.68) + 28) * age, 244 - 118 * age) };
  };
  return (
    <Move pose={pose} at={base}>
      {Z.map(([x, y, size, ch], i) => (
        <Move key={i} pose={pose} at={floatAt(i, 950, 2850, 24, 4.5, 0.96, 0.85)}>
          <Sticker x={x} y={y} size={size} fill="#6C5CE7">{ch}</Sticker>
        </Move>
      ))}
    </Move>
  );
}

/** the pose's animated overlay, drawn over the whole figure */
export function FxOverlay({ kind, pose, yaw, grow }: { kind: FxKind; pose: Pose; yaw?: SharedValue<number>; grow: number }): React.JSX.Element | null {
  switch (kind) {
    case "zzz":
      return <Zzz pose={pose} yaw={yaw} grow={grow} />;
    case "questions":
      return (
        <>
          {Q.map(([x, y, size, fill], i) => (
            <Move key={i} pose={pose} at={(it) => { "worklet"; return { matrix: matrix(0, Math.sin(it * 0.004 + i * 1.9) * 5, Math.cos(it * 0.003 + i) * 9, x, y) }; }}>
              <Sticker x={x} y={y} size={size} fill={fill}>?</Sticker>
            </Move>
          ))}
        </>
      );
    case "sparkles":
      return (
        <>
          {SPARK.map((d, i) => (
            <Move key={i} pose={pose} at={(it) => { "worklet"; return { opacity: Math.min(1, 0.65 + 0.45 * Math.sin(it * 0.006 + i * 1.5)) }; }}>
              <Path d={d} fill={i ? "#F6B84C" : "#FFD166"} stroke={WHITE} strokeWidth={2} strokeLinejoin="round" />
            </Move>
          ))}
          <Move pose={pose} at={(it) => { "worklet"; return { opacity: Math.min(1, 0.65 + 0.45 * Math.sin(it * 0.006 + 3)) }; }}>
            <Circle cx={72} cy={42} r={3.5} fill="#FFE082" />
          </Move>
          <Move pose={pose} at={(it) => { "worklet"; return { opacity: Math.min(1, 0.65 + 0.45 * Math.sin(it * 0.006 + 4.5)) }; }}>
            <Circle cx={192} cy={116} r={3} fill="#FFD166" />
          </Move>
        </>
      );
    case "hearts":
      return (
        <>
          {HEARTS.map(([d, fill, w], i) => (
            <Move key={i} pose={pose} at={floatAt(i, 740, 2220, 18, 4, 0.92, 0.82)}>
              <Path d={d} fill={fill} stroke={WHITE} strokeWidth={w} />
            </Move>
          ))}
        </>
      );
    case "rays":
      return (
        <Move pose={pose} at={(it) => { "worklet"; const s = 0.92 + 0.14 * Math.sin(it * 0.007); return { matrix: matrix(0, 0, 0, 130, 96, s, s) }; }}>
          <G stroke="#F6C453" strokeWidth={3.6} strokeLinecap="round">
            <Line x1={42} y1={88} x2={30} y2={82} /><Line x1={40} y1={108} x2={26} y2={110} />
            <Line x1={218} y1={88} x2={230} y2={82} /><Line x1={220} y1={108} x2={234} y2={110} />
          </G>
        </Move>
      );
    case "aura":
      return (
        <Move pose={pose} at={(it) => { "worklet"; const s = 0.95 + 0.07 * Math.sin((it / 4800) * TAU); return { matrix: matrix(0, 0, 0, 130, 156, s, s) }; }}>
          <Ellipse cx={130} cy={156} rx={92} ry={86} fill="none" stroke="#B7CEAE" strokeWidth={2.5} strokeDasharray="7 6" opacity={0.55} />
          <Ellipse cx={130} cy={156} rx={106} ry={98} fill="none" stroke="#D3CDEB" strokeWidth={2} opacity={0.35} />
        </Move>
      );
    case "confusedFx":
      return (
        <>
          <Sticker x={42} y={80} size={24} fill="#6E8BC4">?</Sticker>
          <Move pose={pose} at={(it) => { "worklet"; return { matrix: matrix(0, Math.sin(it * 0.005) * 4) }; }}>
            <Path d="M206 78 C206 78 214 89 214 95 A8 8 0 0 1 198 95 C198 89 206 78 206 78 Z" fill="#9ED8F5" stroke={WHITE} strokeWidth={2.2} />
            <Circle cx={203} cy={94} r={1.8} fill={WHITE} />
          </Move>
        </>
      );
    case "confetti":
      return (
        <>
          <Move pose={pose} at={bobAt(0, 0.005, 5, 1.6)}><Circle cx={54} cy={76} r={4.5} fill="#FF9EB5" /></Move>
          <Move pose={pose} at={bobAt(1, 0.005, 5, 1.6)}><Rect x={198} y={64} width={8} height={8} rx={2} fill="#F6C453" /></Move>
          <Move pose={pose} at={bobAt(2, 0.005, 5, 1.6)}><Circle cx={72} cy={186} r={4} fill="#88C9A1" /></Move>
          <Move pose={pose} at={bobAt(3, 0.005, 5, 1.6)}><Rect x={194} y={168} width={9} height={5} rx={2.5} fill="#A699D8" /></Move>
          <Circle cx={130} cy={218} r={3} fill={INK} fillOpacity={0.35} />
          <Circle cx={118} cy={232} r={2.2} fill={INK} fillOpacity={0.28} />
        </>
      );
    case "windArcs":
      return (
        <G fill="none" stroke="#5EA9E6" strokeWidth={3} strokeLinecap="round" opacity={0.82}>
          <Path d="M56 172 C24 128 38 56 96 30 C138 12 184 22 212 52" />
          <Path d="M44 146 C36 102 58 60 94 44" strokeWidth={2.2} opacity={0.65} />
          <Path d="M188 26 Q204 20 218 32 Q226 42 214 54" strokeWidth={2.6} />
          <Path d="M46 196 C62 218 92 234 128 240" strokeWidth={2.4} opacity={0.7} />
        </G>
      );
    case "bubbles":
      return (
        <>
          {BUBBLES.map(([cx, cy, r], i) => (
            <Move key={i} pose={pose} at={floatAt(i, 680, 2040, 26, 4, 0.85, 0.72)}>
              <Circle cx={cx} cy={cy} r={r} fill="#E3F5FC" fillOpacity={0.72} stroke="#85C7E8" strokeWidth={1.8} />
            </Move>
          ))}
        </>
      );
    case "peekBurst":
      return (
        <Move pose={pose} at={(it) => { "worklet"; const c = (it % 2800) / 2800; return { opacity: c >= 0.48 && c <= 0.82 ? Math.sin(((c - 0.48) / 0.34) * Math.PI) : 0 }; }}>
          <G stroke="#F6C453" strokeWidth={3.4} strokeLinecap="round">
            <Line x1={44} y1={68} x2={32} y2={58} /><Line x1={38} y1={100} x2={24} y2={100} />
            <Line x1={216} y1={68} x2={228} y2={58} /><Line x1={222} y1={100} x2={236} y2={100} />
          </G>
          <Path d="M130 16 L133 23 L140 26 L133 29 L130 36 L127 29 L120 26 L127 23 Z" fill="#FFD166" />
        </Move>
      );
  }
}

const S = { stroke: INK, strokeLinejoin: "round" } as const;

/** wrap-around props: `back` is drawn behind her legs, `front` over her belly and arms but under her head */
export function WrapLayer({ kind, part }: { kind: WrapKind; part: "back" | "front" }): React.JSX.Element {
  if (kind === "surfBoard") {
    return part === "back" ? (
      <G>
        <Path d="M56 232 C76 218 148 214 206 226 C214 228 214 238 202 243 C152 252 84 252 56 238 Z" fill="#F28C40" strokeWidth={3} {...S} />
        <Path d="M62 233 C52 222 44 224 48 235 C42 238 44 246 56 242 C50 248 58 252 66 242 Z" fill="#6EB565" strokeWidth={2.6} {...S} />
        <Path d="M98 225 Q102 234 96 242 M132 223 Q136 233 130 242 M166 225 Q170 233 165 240" fill="none" stroke="#D96B27" strokeWidth={2.4} strokeLinecap="round" />
      </G>
    ) : (
      <G>
        <Path d="M68 242 Q80 232 94 244 Q110 235 126 246 Q146 236 164 246 Q182 237 198 245" fill="none" stroke="#64B5F6" strokeWidth={3.2} strokeLinecap="round" />
        <Circle cx={84} cy={233} r={3} fill="#B3E5FC" /><Circle cx={176} cy={234} r={2.8} fill="#B3E5FC" />
      </G>
    );
  }
  return part === "back" ? (
    <Ellipse cx={130} cy={204} rx={58} ry={18} fill="#FDE2EA" stroke={INK} strokeWidth={3} />
  ) : (
    <G>
      <Path d="M72 204 C72 224 188 224 188 204 C188 214 164 218 130 218 C96 218 72 214 72 204 Z" fill="#FDE2EA" strokeWidth={3} {...S} />
      <Path d="M76 208 C88 218 172 218 184 208" fill="none" stroke="#F8B8CC" strokeWidth={3.5} strokeLinecap="round" />
      <G transform="translate(86 192)">
        <Circle cx={0} cy={-6} r={14.5} fill="#FFFDF9" stroke={INK} strokeWidth={2.8} />
        <Path d="M-12 -5 C-22 -4 -22 3 -11 4 Z" fill="#F28C40" strokeWidth={2.4} {...S} />
        <Circle cx={-4} cy={-9} r={2.1} fill={INK} />
      </G>
      <G transform="translate(154 114)">
        <Path d="M8 22 C8 38 -8 40 -14 32" fill="none" stroke="#F07152" strokeWidth={6.5} strokeLinecap="round" />
        <Path d="M8 22 V-44" fill="none" stroke="#F07152" strokeWidth={7.5} strokeLinecap="round" />
        <Path d="M8 22 V-44" fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
        <Rect x={4} y={-48} width={8} height={7} rx={2} fill="#FFD166" stroke={INK} strokeWidth={2} />
      </G>
    </G>
  );
}

/** the bolster mat she curls on: it slides with the curled body as she turns, and shrinks a little with her stage */
export function NapMat({ yaw, grow }: { yaw?: SharedValue<number>; grow: number }): React.JSX.Element {
  const slide = useAnimatedProps<Frame>(() => {
    const age = 1 - 0.22 * (1 - grow);
    return { matrix: matrix(130 + 25 * Math.sin(((yaw?.value ?? 0) * Math.PI) / 180 - 0.68) * age, 240, 0, 0, 0, 0.86 + 0.14 * grow, 1) };
  });
  return (
    <AnimatedGroup animatedProps={slide}>
      <Path d="M-44 -3 C-50 -11 -38 -15 -30 -10 C-11 -14 11 -14 30 -10 C38 -15 50 -11 44 -3 C49 3.5 38 8 26 7 C9 9 -9 9 -26 7 C-38 8 -49 3.5 -44 -3 Z" fill="#FFF9EB" strokeWidth={2.6} {...S} />
      <Path d="M-32 2.5 C-12 5.5 12 5.5 32 2.5" fill="none" stroke="#E6D7BC" strokeWidth={2.2} strokeLinecap="round" />
    </AnimatedGroup>
  );
}
