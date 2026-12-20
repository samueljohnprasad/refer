// ponytail: every colour the prototype derives from `--egg` with CSS color-mix, resolved to hex in TS.
// `mix(a, b, p)` is `color-mix(in srgb, a p%, b)` (p = share of `a`).

const channels = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function mix(a: string, b: string, p: number): string {
  const [A, B] = [channels(a), channels(b)];
  return `#${A.map((x, i) => Math.round(x * p + B[i] * (1 - p)).toString(16).padStart(2, '0')).join('')}`;
}

const WHITE = '#ffffff';
const INK = '#142414'; // --label, the dark used for shadows

/** hex -> rgba() string, for translucent fills the hex tokens cannot express */
export const alpha = (hex: string, a: number): string => `rgba(${channels(hex).join(',')},${a})`;

export interface EggTints {
  /** page wash top (--egg-soft) */
  soft: string;
  /** .stage gradient top */
  stageTop: string;
  hill: string;
  hillFar: string;
  turfBack: string;
  turfFront: string;
  /** H2 pedestal radial stops */
  pedestalInner: string;
  pedestalMid: string;
  /** H3 hatch radial stops */
  hatchInner: string;
  hatchMid: string;
  /** H3 nest ellipse (drawn at .35 opacity) */
  nest: string;
  /** H9 growth strip gradient top */
  growTop: string;
}

export function eggTints(c: string): EggTints {
  return {
    soft: mix(c, WHITE, 0.38),
    stageTop: mix(c, WHITE, 0.34),
    hill: mix(c, '#d3e6c5', 0.2),
    hillFar: mix(c, '#e1eed6', 0.28),
    turfBack: mix(c, '#c5e0b0', 0.08),
    turfFront: mix(c, '#afd29a', 0.04),
    pedestalInner: mix(c, WHITE, 0.8),
    pedestalMid: mix(c, WHITE, 0.3),
    hatchInner: mix(c, WHITE, 0.85),
    hatchMid: mix(c, WHITE, 0.28),
    nest: mix(c, INK, 0.9),
    growTop: mix(c, WHITE, 0.26),
  };
}

/** --lift: the prototype's two-layer card shadow; iOS draws one, so the large layer carries it */
export const LIFT = {
  shadowColor: INK,
  shadowOffset: { width: 0, height: 10 },
  shadowOpacity: 0.08,
  shadowRadius: 14,
} as const;
