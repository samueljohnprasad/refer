import type { Stage } from './source';

/** the prototype's four growth values (.agents/happi.js STAGES): the one mapping Home and the Wardrobe share */
export const STAGE_GROW: Record<Stage, number> = { cub: 0, little: 0.34, young: 0.68, grown: 1 };
