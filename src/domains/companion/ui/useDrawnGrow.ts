// The stage Home's Happi is drawn at, and when a change of it plays a squash. The snapshot's stage moves the moment an
// Adventure returns, behind its Return Story, so the old stage is held until the story has closed. The first live sync
// after launch is the baseline (a stale cache corrects quietly), and Reduce Motion swaps with no squash.
import { useEffect, useRef, useState, type RefObject } from 'react';
import { SQUASH_LOW_MS } from '@/src/components/ui/happy-scene/useHappiGuideMotion';
import type { Stage } from '../data/source';
import { STAGE_GROW } from '../data/stageGrow';
import { useCompanionStage } from '../data/useCompanionSnapshot';

const STORY_FADE_MS = 350; // ReturnStoryOverlay's Modal fades out about this long after EnergyAdventureCard drops it

/** `squashRef` holds the Happi's squash(); the swap to the new size is timed from the moment it is called */
export function useDrawnGrow(reducedMotion: boolean, squashRef: RefObject<(() => void) | null>): number {
  const { snapshot, knownStage, synced } = useCompanionStage();
  const storyOpen = snapshot?.phase === 'returned' && !snapshot.storySeen; // when EnergyAdventureCard mounts the story
  const stage: Stage = knownStage ?? 'cub';
  // a cached stage is drawn from the first frame; with nothing known, a Cub is what every new account starts as
  const [drawn, setDrawn] = useState<Stage>(stage);
  const holding = useRef(false);
  const baselined = useRef(synced);

  useEffect(() => {
    if (storyOpen) { holding.current = true; return; }
    if (stage === drawn) { holding.current = false; return; }
    if (reducedMotion || !baselined.current) { setDrawn(stage); return; }
    let swap: ReturnType<typeof setTimeout> | undefined;
    const squash = setTimeout(() => {
      squashRef.current?.();
      swap = setTimeout(() => setDrawn(stage), SQUASH_LOW_MS);
    }, holding.current ? STORY_FADE_MS : 0);
    return () => { clearTimeout(squash); clearTimeout(swap); };
  }, [storyOpen, stage, drawn, reducedMotion, squashRef]);

  // after the effect above, so the sync that lands the live stage is itself still baselined
  useEffect(() => { if (synced) baselined.current = true; }, [synced]);

  return STAGE_GROW[drawn];
}
