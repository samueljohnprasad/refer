import { REGION_NAME, type Region } from '../data/catalog';
import type { Phase } from '../data/source';

const WANDERING_LINE = 'I’m out wandering somewhere new.';

// the phases that speak for themselves: where she is while Away (it agrees with the card under the hero), and a story at Back
const OWN_LINE: Partial<Record<Phase, (nextRegion: Region | null) => string>> = {
  away: (nextRegion) => (nextRegion ? `I’m out on the ${REGION_NAME[nextRegion]}.` : WANDERING_LINE),
  back: () => 'I have a story for you.',
};

/** What Happi says for the Adventure's phase, in place of the ask line; any other phase keeps the ask line `say`. */
export const phaseLine = (trip: { phase: Phase; nextRegion: Region | null } | null, say?: string): string | undefined =>
  (trip && OWN_LINE[trip.phase]?.(trip.nextRegion)) ?? say;
