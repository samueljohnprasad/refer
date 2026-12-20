// ponytail: the prototype's four curves, once. JS/worklet versions (withTiming, entering) and CSS-transition
// versions (Reanimated `transitionTimingFunction`) come from the same numbers so both paths feel identical.
import { Easing, cubicBezier, linear } from 'react-native-reanimated';

/** --open (arrive), --ease (sheet in) */
export const OPEN = Easing.bezier(0.23, 1, 0.32, 1);
export const EASE = Easing.bezier(0.32, 0.72, 0, 1);
export const CSS_OPEN = cubicBezier(0.23, 1, 0.32, 1);

/** --spring: CSS linear() overshoot (peak 1.163 at 27%), stops copied verbatim; bare values are spread evenly between positioned ones */
const SPRING_STOPS: ReadonlyArray<number | readonly [value: number, at: number]> = [
  0, 0.009, [0.035, 0.021], [0.141, 0.044], [0.723, 0.129], [0.938, 0.167], 1.017, 1.077, 1.121,
  [1.149, 0.243], 1.159, [1.163, 0.27], 1.154, [1.129, 0.328], [1.051, 0.396], [1.017, 0.431], 0.991,
  [0.977, 0.51], [0.975, 0.571], [0.997, 0.698], [1.003, 0.769], 1,
];

function fill(stops: typeof SPRING_STOPS): { xs: number[]; ys: number[] } {
  const ys = stops.map((s) => (typeof s === 'number' ? s : s[0]));
  const xs: number[] = stops.map((s) => (typeof s === 'number' ? NaN : s[1]));
  xs[0] = 0;
  xs[xs.length - 1] = 1;
  for (let i = 1; i < xs.length; i++) {
    if (!Number.isNaN(xs[i])) continue;
    let j = i;
    while (Number.isNaN(xs[j])) j++;
    for (let k = i; k < j; k++) xs[k] = xs[i - 1] + ((xs[j] - xs[i - 1]) * (k - i + 1)) / (j - i + 1);
    i = j;
  }
  return { xs, ys };
}
const { xs: SPRING_X, ys: SPRING_Y } = fill(SPRING_STOPS);

export const SPRING = (t: number): number => {
  'worklet';
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  let i = 1;
  while (SPRING_X[i] < t) i++;
  const p = (t - SPRING_X[i - 1]) / (SPRING_X[i] - SPRING_X[i - 1]);
  return SPRING_Y[i - 1] + (SPRING_Y[i] - SPRING_Y[i - 1]) * p;
};

export const CSS_SPRING = linear(
  ...SPRING_STOPS.map((s): number | [number, `${number}%`] => (typeof s === 'number' ? s : [s[0], `${+(s[1] * 100).toFixed(1)}%`])),
);
