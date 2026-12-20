import { useEffect } from 'react';
import { useFrameCallback, useSharedValue, type SharedValue } from 'react-native-reanimated';

// both from home.html: the Return Story's one-shot walk is 12 s per leg (WALK_MS), the Away hero's endless loop 24 s (LEG_MS).
// Either way worlds/kit.tsx's SHIFT is the scenery's distance per leg, so the pace is set here and nowhere else.
export const WALK_MS = 12_000;
const LEG_MS = 24_000;
const MAX_STEP_MS = 64; // a stalled frame (or a return from the background) advances the scenery one step, not a leap

/** The Away hero's clock: `progress` advances with the UI-thread frame clock, so the scenery moves at one steady pace
 *  with nothing on the JS thread. It is only held, not reset, while `active` is false (Reduce Motion, or no trail). */
export function useTrailWalk(active: boolean): SharedValue<number> {
  const progress = useSharedValue(0);
  const frame = useFrameCallback(({ timeSincePreviousFrame }) => {
    progress.value += Math.min(timeSincePreviousFrame ?? 0, MAX_STEP_MS) / LEG_MS;
  }, false);
  useEffect(() => {
    frame.setActive(active);
    return () => frame.setActive(false);
  }, [frame, active]);
  return progress;
}
