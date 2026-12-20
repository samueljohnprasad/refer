// AD-24: the only module that calls posthog.capture for the ask, ladder, save, recall and tone paths, plus
// Companion's reward-cap and return-after-gap telemetry (seam 6: a Practice-side file, so it reads
// `RewardSourceId` off the neutral `lib/rewardChipBus`, never a Companion import — AD-C1).
// Call sites never call posthog directly, and every property here is an enum, number, boolean or id — never
// free text (AD-7). `rung` uses this spine's 1-4 numbering (AD-13); rung 1 and rung 4 have no event here.
import { posthog } from '@/src/config/posthog';
import type { RewardSourceId } from '@/src/lib/rewardChipBus';
import type { AskWindow } from '@/src/domains/home/domain/resolveHomeAsk';
import type { TrapChoice } from '../domain/trap';
import type { Tone } from './prefs';

export function askShown(window: AskWindow): void {
  posthog?.capture('ask_shown', { window });
}

export function stepUpOffered(): void {
  posthog?.capture('step_up_offered');
}

export function stepUpChosen(choice: 'write' | 'stop'): void {
  posthog?.capture('step_up_chosen', { choice });
}

export function rungStarted(rung: 2 | 3): void {
  posthog?.capture('rung_started', { rung });
}

export function recallShown(): void {
  posthog?.capture('recall_shown');
}

export function recallForgotten(): void {
  posthog?.capture('recall_forgotten');
}

export function toneOffered(): void {
  posthog?.capture('tone_offered');
}

export function toneChanged(tone: Tone): void {
  posthog?.capture('tone_changed', { tone });
}

export interface EntrySaved {
  entryId: string;
  rung: 2 | 3;
  trap: TrapChoice | null;
  hard: boolean;
  sync: 'synced' | 'queued';
}

export function entrySaved({ entryId, rung, trap, hard, sync }: EntrySaved): void {
  posthog?.capture('entry_saved', { entry_id: entryId, rung, trap, hard, sync });
}

export function companionReturnAfterGap(): void {
  posthog?.capture('companion_return_after_gap');
}

export function companionCapHit(kind: RewardSourceId): void {
  posthog?.capture('companion_cap_hit', { kind });
}
