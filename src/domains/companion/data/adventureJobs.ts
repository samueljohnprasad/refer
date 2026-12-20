// Energy -> Adventure rules, ported verbatim from .agents/happi-closet.js's RUNG/FULL_ENERGY_BAMBOO/TRIP_MS/STAGES/
// arrive (:218-221, :381-437). Pure derivations only; the server owns the state (AD-C5, AD-C10). `stage` is derived
// from `adventuresCompleted`, never stored twice.
import type { Stage } from './source';

export type Phase = 'charging' | 'ready' | 'away' | 'back' | 'returned';
export type EarnKind = 'checkin' | 'catch' | 'calm';

export const RUNG: Record<EarnKind, { e: number; b: number }> = {
  checkin: { e: 5, b: 5 },
  catch: { e: 10, b: 10 },
  calm: { e: 5, b: 5 },
};
export const FULL_ENERGY_BAMBOO = 30;
export const TRIP_MS = 30 * 60_000;

const STAGE_AT: readonly (readonly [Stage, number])[] = [['cub', 0], ['little', 7], ['young', 25], ['grown', 67]];
export const stageFor = (adventuresCompleted: number): Stage =>
  STAGE_AT.reduce((s, [id, at]) => (adventuresCompleted >= at ? id : s), 'cub' as Stage);

/** the next growth stage and the Adventure that brings it; null once Grown */
export const nextStage = (adventuresCompleted: number): { stage: Stage; at: number } | null => {
  const next = STAGE_AT.find(([, at]) => at > adventuresCompleted);
  return next ? { stage: next[0], at: next[1] } : null;
};

// the fixed {20,27,34} return-pay cycle, ported from happi-closet.js's arrive() (:433). Exported so the Find
// card can recompute what this arrival paid, derived rather than stored a second time (story 3's stageFor precedent).
export const returnPay = (adventuresCompleted: number): number => 20 + (adventuresCompleted * 7) % 21;
