// Caption, Find and stop-table glue over every Region's 10-step chapter (AD-C9), ported verbatim from
// .agents/happi-closet.js's CHAPTERS/WANDER. The per-step tables themselves live in trailStories.ts (captions),
// wanderStories.ts (Wander captions) and regions.ts (Region ranges, Finds, the Wander cycle) — this file is pure
// derive over them, like adventureJobs.ts's stageFor: trailStopsFor never stores a stop twice.
import type { Region } from './catalog';
import { findFor, regionDef } from './regions';
import type { ItemId } from './source';
import { CAPTIONS } from './trailStories';

export const TRAIL_LENGTH = 10; // Adventures per Region (AD-C9)

/** the two caption beats (30%/66% of the walk) for this step, 1-70 (FR-35). */
export const captionsFor = (step: number): readonly [string, string] => CAPTIONS[step];

export interface TrailStop {
  step: number;
  state: 'done' | 'current' | 'next';
  find: ItemId | null;
}

/** the 10 stops of one Region against the Adventure count so far — derived fresh each render, never stored. */
export function trailStopsFor(region: Region, adventuresCompleted: number): TrailStop[] {
  const def = regionDef(region);
  return Array.from({ length: TRAIL_LENGTH }, (_, i) => {
    const step = def.from + i;
    const find = findFor(step);
    const state: TrailStop['state'] = step <= adventuresCompleted ? 'done' : step === adventuresCompleted + 1 ? 'current' : 'next';
    return { step, state, find };
  });
}
