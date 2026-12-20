// Which art draws which Den theme. The Cozy Den ('room') is not here: it is the slot-decorated room, cozy.tsx's cozyDen.
import { engawaDen } from './engawa';
import { hearthDen } from './hearth';
import { loftDen } from './loft';
import { tatamiDen } from './tatami';
import type { DenTheme } from '../../data/roomPrefs';
import type { TimeSlot } from '../../domain/timeSlot';
import type { DenDef, ThemedDen } from './types';

export const DEN_ART: Record<ThemedDen, DenDef> = { tatami: tatamiDen, engawa: engawaDen, hearth: hearthDen, loft: loftDen };

// Happi's floor shadow, tinted to its floor as the prototype's --happi-shadow is: [day, night]. The Cozy Den follows its rug.
type Tint = readonly [string, string];
const DEN_TINT: Record<ThemedDen, Tint> = {
  tatami: ['#B2B78A', '#444B36'], engawa: ['#AC835A', '#3D2D21'], hearth: ['#BA967C', '#4A3328'], loft: ['#CCC0AB', '#4B423B'],
};
const RUG_TINT: Record<string, Tint> = { lavender: ['#BDB5DF', '#484266'], sageoval: ['#A6BD98', '#3B4A3E'], tatami: ['#CCC09C', '#4F4639'] };
export const denShadow = (theme: DenTheme, rug: string, slot: TimeSlot): string =>
  ((theme === 'room' ? RUG_TINT[rug] ?? RUG_TINT.lavender : DEN_TINT[theme])[slot === 'night' ? 1 : 0]);
export { DEN_INFO } from './types';
