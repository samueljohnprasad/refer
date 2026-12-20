// The walk, from .agents/happi.js pose(): one stride is 820 ms, two bounces per stride. Every term is scaled by
// `g` (the gait channel, 0 standing .. 1 walking, 0 under Reduce Motion), so g easing to 0 settles her with no jump.
import type { Turn } from "./types";

export const STRIDE_MS = 820;

export interface Gait {
  g: number;
  /** the stride's phase: legs and arms swing on sin and lift on cos */
  sinW: number; cosW: number;
  /** the body bounce (two per stride) and its offsets for the head bob, the ear swing and the tail wag */
  bounce: number; bob: number; earSwing: number; wag: number; tipSwing: number;
}

export function gaitOf(g: number, clockMs: number): Gait {
  "worklet";
  const theta = (2 * Math.PI * clockMs) / STRIDE_MS;
  return {
    g, sinW: Math.sin(theta), cosW: Math.cos(theta),
    bounce: Math.sin(2 * theta - Math.PI * 0.25),
    bob: Math.sin(2 * theta - 0.7), earSwing: Math.sin(2 * theta - 1.0), wag: Math.sin(2 * theta),
    tipSwing: Math.sin(2 * theta - 0.6),
  };
}

/** the whole figure: the body lifts and squashes on each bounce, leans into her heading and waddles when she faces the viewer */
export function walkRoot({ s, c, ac, a, w }: Turn): { lift: number; squash: number; lean: number; shift: number } {
  "worklet";
  const waddle = 1 + 0.32 * a;
  return {
    lift: w.g * (2.8 + 3.0 * w.bounce),
    squash: 1 + w.g * (-0.022 * w.bounce),
    lean: w.g * 3.8 * s + w.g * 3.6 * waddle * w.sinW * c,
    shift: w.g * 2.8 * waddle * w.sinW * ac,
  };
}

/**
 * legs step against each other, lift on their forward swing and pitch toward the way she faces; `zL` and `zR` are
 * happi.js's draw heights (-.70 is the bottom of the figure, the back Item behind her is -.48): the higher leg is drawn over
 */
export function walkLegs({ s, c, w }: Turn): Record<"dxL" | "dxR" | "liftL" | "liftR" | "pitchL" | "pitchR" | "scaleL" | "scaleR" | "zL" | "zR", number> {
  "worklet";
  const { g, sinW, cosW } = w;
  const stride = g * 15.5 * sinW;
  const strideR = g * (-15.5 * sinW);
  return {
    zL: 0.18 * s + 0.01 * stride * c - 0.7, zR: -0.18 * s + 0.01 * strideR * c - 0.7,
    dxL: stride * s, dxR: -stride * s,
    liftL: g * 10.5 * Math.max(0, cosW), liftR: g * 10.5 * Math.max(0, -cosW),
    pitchL: g * (-22 * sinW - 10 * Math.max(0, cosW)) * s + g * 4 * sinW * c,
    pitchR: g * (22 * sinW - 10 * Math.max(0, -cosW)) * s + g * -4 * sinW * c,
    scaleL: 1 - g * 0.05 * Math.max(0, cosW), scaleR: 1 - g * 0.05 * Math.max(0, -cosW),
  };
}

/** an arm swings against its leg: shoulder and elbow degrees to add, and the depth swing and forearm bend `projectArm` takes */
export function walkArm({ ac, w }: Turn, side: 1 | -1, hasProp: boolean): { sh: number; el: number; swingZ: number; bendZ: number } {
  "worklet";
  const { g, sinW, bounce } = w;
  if (side > 0) {
    return {
      sh: hasProp ? 30 * g : g * 8 * ac * -sinW,
      el: hasProp ? 52 * g : 0,
      swingZ: hasProp ? 0.14 * g : g * -0.48 * sinW,
      bendZ: hasProp ? 0.22 * g + 0.05 * bounce * g : g * (0.24 * Math.max(0, -sinW) - 0.08 * Math.max(0, sinW)),
    };
  }
  return {
    sh: g * 8 * ac * sinW,
    el: 0,
    swingZ: hasProp ? 0.14 * g : g * 0.48 * sinW,
    bendZ: hasProp ? 0.22 * g : g * (0.24 * Math.max(0, sinW) - 0.08 * Math.max(0, -sinW)),
  };
}
