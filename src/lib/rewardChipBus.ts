// Seam 5 (arch-epic-companion-client.md:123): the neutral bus Check-in/Catch-a-thought/Calm-minute call to report
// an earn without importing Companion (AD-C1). No Companion import here — this file knows nothing about
// `CompanionSource`. `RewardChipHost` (Companion-owned) is the only subscriber.
export type RewardSourceId = 'checkin' | 'catch' | 'calm';

export interface RewardHint {
  sourceId: RewardSourceId;
  /** a crisis match on this save (AD-C10): the chip renders nothing, and this never leaves the device */
  quiet: boolean;
}

const listeners = new Set<(hint: RewardHint) => void>();

export function emitRewardHint(hint: RewardHint): void {
  listeners.forEach((fn) => fn(hint));
}

export function subscribe(listener: (hint: RewardHint) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** what a hint actually paid, once the earn has landed: Home flies this many kinds of pieces to their counters */
export interface RewardPaid {
  sourceId: RewardSourceId;
  energy: number;
  bamboo: number;
}

const paidListeners = new Set<(paid: RewardPaid) => void>();

export function emitRewardPaid(paid: RewardPaid): void {
  paidListeners.forEach((fn) => fn(paid));
}

export function subscribePaid(listener: (paid: RewardPaid) => void): () => void {
  paidListeners.add(listener);
  return () => paidListeners.delete(listener);
}
