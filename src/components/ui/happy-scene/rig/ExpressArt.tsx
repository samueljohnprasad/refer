// v12 face art, ported from .agents/happi-360.html (eyeMarkup / renderCustomMouth / fluffCheeks): the whole-eye looks, the
// brow-cutter mask, the custom mouths, the snore and the puffed cheeks. Each is drawn only while its pose mounts it; the
// engine animates how visible it is (HappiMatrices.rig.eyeLooks / mouthCustomOpacity).
import React from "react";
import { type DerivedValue, useAnimatedProps } from "react-native-reanimated";
import { Circle, Ellipse, G, Path, Polygon, Rect } from "react-native-svg";
import { eyes } from "../art";
import type { EyeStyle, MouthStyle } from "../happiPoses";
import type { HappiMatrices } from "../useHappiGuideMotion";
import { AnimatedGroup, IDENTITY } from "./shared";
import type { RigPaint } from "./types";

type Paint = Pick<RigPaint, "patchColor" | "fur">;
const PINK = "#F79EB0";
const R1 = (n: number): number => Math.round(n * 10) / 10;

/** one eye's own art for a style, drawn about its socket and faded by the engine; `shockL` shocks the left eye only */
export function EyeStyleArt({ style, i, pose, paint }: {
  style: EyeStyle; i: 0 | 1; pose?: DerivedValue<HappiMatrices>; paint: Paint;
}): React.JSX.Element | null {
  const alt = useAnimatedProps(() => ({ opacity: pose?.value.rig.eyeLooks[i].alt ?? 1 }));
  if (style === "sleep" || (style === "shockL" && i === 1)) return null;
  const { patch, white, pupil } = eyes[i];
  const { cx: px, cy: py } = patch;
  const { patchColor, fur } = paint;
  const stroke = { fill: "none", stroke: fur, strokeWidth: 4.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <AnimatedGroup animatedProps={pose ? alt : IDENTITY}>
      {style === "star" && (
        <>
          <Polygon
            points={`${px},${py - 16} ${px + 4.8},${py - 5.5} ${px + 16},${py - 4.2} ${px + 7.5},${py + 3.5} ${px + 10},${py + 14.5} ${px},${py + 8.5} ${px - 10},${py + 14.5} ${px - 7.5},${py + 3.5} ${px - 16},${py - 4.2} ${px - 4.8},${py - 5.5}`}
            fill="#FFE066" stroke={fur} strokeWidth={1.8} strokeLinejoin="round"
          />
          <Circle cx={px - 3} cy={py - 3} r={2.2} fill={fur} opacity={0.85} />
        </>
      )}
      {style === "kawaii" && (
        <>
          <Ellipse {...white} fill={fur} />
          <Circle cx={pupil.cx} cy={pupil.cy - 0.5} r={14.8} fill={patchColor} />
          <Ellipse cx={pupil.cx} cy={pupil.cy + 6.5} rx={8.5} ry={4.4} fill="#A5E3D8" opacity={0.58} />
          <Circle cx={pupil.cx - 5.2} cy={pupil.cy - 6.2} r={4.8} fill={fur} />
          <Circle cx={pupil.cx + 6.2} cy={pupil.cy + 3.2} r={2.8} fill="#FFE680" />
          <Circle cx={pupil.cx - 7.5} cy={pupil.cy + 2.5} r={2.1} fill={fur} />
        </>
      )}
      {style === "laugh" && (
        <Path d={i === 0 ? `M${px - 12} ${py - 5.5} L${px + 10} ${py + 1.5} L${px - 11} ${py + 8}` : `M${px + 12} ${py - 5.5} L${px - 10} ${py + 1.5} L${px + 11} ${py + 8}`} {...stroke} />
      )}
      {style === "shockL" && (
        <>
          <Ellipse cx={white.cx} cy={white.cy} rx={R1(white.rx + 1.4)} ry={R1(white.ry + 1.4)} fill={fur} />
          <Circle cx={pupil.cx} cy={pupil.cy} r={4.6} fill={patchColor} />
        </>
      )}
    </AnimatedGroup>
  );
}

/** the brow-cutter: a patch-coloured slab over the top of the eye that drops and tilts, for determined, skeptical and worried looks */
export function BrowMask({ i, pose, patchColor }: { i: 0 | 1; pose: DerivedValue<HappiMatrices>; patchColor: string }): React.JSX.Element {
  const { cx: px, cy: py } = eyes[i].patch;
  const brow = useAnimatedProps(() => ({ matrix: pose.value.rig.eyeLooks[i].brow, opacity: pose.value.rig.eyeLooks[i].browOn }));
  return (
    <AnimatedGroup animatedProps={brow}>
      <Rect x={px - 32} y={py - 38} width={64} height={26} rx={4} fill={patchColor} />
    </AnimatedGroup>
  );
}

/** the custom mouths, in the smile's own coordinates (the muzzle's centre is 131.75, 134) */
export function MouthArt({ kind, paint: { patchColor: ink, fur } }: { kind: MouthStyle; paint: Paint }): React.JSX.Element {
  const stroke = (w: number) => ({ fill: "none", stroke: ink, strokeWidth: w, strokeLinecap: "round", strokeLinejoin: "round" } as const);
  switch (kind) {
    case "grin":
      return (
        <G>
          <Path d="M119 131 Q131.75 133 144.5 131 C145 142.5 139.5 147.5 131.75 147.5 C124 147.5 118.5 142.5 119 131 Z" fill={fur} stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />
          <Path d="M126 132.5 V146 M131.75 132.8 V147.2 M137.5 132.5 V146" {...stroke(1.8)} />
        </G>
      );
    case "laugh":
      return (
        <G>
          <Path d="M120 131.5 Q131.75 135 143.5 131.5 C144 142.5 139 147.5 131.75 147.5 C124.5 147.5 119.5 142.5 120 131.5 Z" fill={ink} stroke={ink} strokeWidth={2.2} strokeLinejoin="round" />
          <Ellipse cx={131.75} cy={143.2} rx={6.2} ry={3.6} fill={PINK} />
        </G>
      );
    case "smirk":
      return (
        <G>
          <Path d="M124.5 134.8 Q133 136.5 139.8 131.4" {...stroke(2.6)} />
          <Path d="M138.8 130.5 Q141.2 131.5 140.4 133.5" {...stroke(1.8)} />
        </G>
      );
    case "hmph":
      return <Path d="M126.5 135.8 Q131.75 132.2 137 135.8" {...stroke(2.5)} />;
    case "uhh":
      return (
        <G>
          <Path d="M122.5 138.5 C121.5 132.5 135 130 140.8 134.5 C143 136.5 141.5 141.2 136.5 141.8 C131 142.4 123.5 143 122.5 138.5 Z" fill={ink} stroke={ink} strokeWidth={2.2} strokeLinejoin="round" />
          <Ellipse cx={135.2} cy={138.8} rx={4.2} ry={2.4} transform="rotate(-12 135.2 138.8)" fill={PINK} />
          <Path d="M144.2 133.5 Q146.5 136 144.8 139" {...stroke(2)} />
        </G>
      );
    case "pucker":
      return <Path d="M128.5 130.5 C134 130.5 134.5 134.5 130.5 135.2 C134.8 136 134.5 140.5 128.5 140.2" {...stroke(2.5)} />;
    case "blep":
      return (
        <G>
          <Path d="M127.6 134.2 C127.2 141.2 130 144.5 132.4 144.5 C134.8 144.5 136.8 141 136.2 134.2 Z" fill={PINK} stroke={ink} strokeWidth={2.1} strokeLinejoin="round" />
          <Path d="M124.22 132.15 Q125.97 136 128.43 134.95 Q130.53 134.25 131.93 132.5 Q133.32 134.6 135.43 134.95 Q137.88 136 139.28 132.5" {...stroke(2.4)} />
        </G>
      );
  }
}

/** the sleeping mouth: a tiny open "o" and a snore bubble that swells and shrinks with her breath */
export function SnoreMouth({ pose, paint: { patchColor: ink, fur } }: { pose: DerivedValue<HappiMatrices>; paint: Paint }): React.JSX.Element {
  const bubble = useAnimatedProps(() => ({ matrix: pose.value.rig.detail.snoreBubble }));
  return (
    <G>
      <Ellipse cx={131.75} cy={134.2} rx={3.1} ry={2.4} fill={ink} />
      <AnimatedGroup animatedProps={bubble}>
        <Circle cx={8} cy={-4} r={7.5} fill="#E3F4FC" fillOpacity={0.84} stroke={ink} strokeWidth={2} />
        <Circle cx={5.5} cy={-6.5} r={2} fill={fur} />
      </AnimatedGroup>
    </G>
  );
}

/** puffed cloud-edge cheeks over the head's own outline (gentle & kind) */
export function FluffCheeks({ paint: { patchColor, fur } }: { paint: Paint }): React.JSX.Element {
  const edge = { fill: fur, stroke: patchColor, strokeWidth: 2.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <G pointerEvents="none">
      <Path d="M51 114 C41 117 41 131 50 135 C42 141 48 154 61 152" {...edge} />
      <Path d="M210 116 C220 119 220 133 211 137 C219 143 213 156 200 154" {...edge} />
      <Ellipse cx={66} cy={136} rx={14} ry={9} fill="#FF9CB4" fillOpacity={0.3} />
      <Ellipse cx={195} cy={138} rx={14} ry={9} fill="#FF9CB4" fillOpacity={0.3} />
    </G>
  );
}
