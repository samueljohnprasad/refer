// Coat recolour for the rig (AD-C21): patch recolours every ink outline, fur recolours every white-fur fill.
// Split out of HappiRig.tsx/HappiStatic (AGENTS.md's 300-line cap) since both read it.
import { INK, STROKE, WHITE } from './art';

export interface HappiColour {
  coat: { patch: string; fur: string };
  heart: string;
}

/** the coat's ink colour, or the default INK when no colour is given (HappiRig/HappiStatic's existing callers) */
export const patchOf = (colour?: HappiColour): string => colour?.coat.patch ?? INK;
/** the coat's fur colour, or the default WHITE */
export const furOf = (colour?: HappiColour): string => colour?.coat.fur ?? WHITE;

/** the ink fill+stroke style every outline path uses (legs, torso, arms, ears, head) */
export function patchInkOf(colour?: HappiColour): { fill: string; stroke: string; strokeWidth: number; strokeLinejoin: 'round' } {
  const patch = patchOf(colour);
  return { fill: patch, stroke: patch, strokeWidth: STROKE, strokeLinejoin: 'round' };
}

/** the stroke-only style for line-art paths (tufts, belly fold, mouth, happy-eyes) */
export function patchLineOf(colour?: HappiColour): { fill: 'none'; stroke: string; strokeLinecap: 'round'; strokeLinejoin: 'round' } {
  return { fill: 'none', stroke: patchOf(colour), strokeLinecap: 'round', strokeLinejoin: 'round' };
}
