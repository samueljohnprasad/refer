// ponytail: Reanimated runs a linear() easing for CSS transitions/animations, but its typings only list strings and functions.
import { CSS_OPEN, CSS_SPRING } from '../theme/motion';

export const SPRING_EASE = CSS_SPRING as unknown as string;
export const OPEN_EASE = CSS_OPEN as unknown as string;
