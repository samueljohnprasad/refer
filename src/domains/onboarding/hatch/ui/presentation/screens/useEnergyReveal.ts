// ponytail: H8's timeline (prototype h8()): at 560 ms the bolt leaves Happi's chest (600 ms), lands on the bar, which springs to 5/15
// with a hit bump + burst, the count rolls 0 -> 5 (a tick every ~120 ms), and 1100 ms after landing Happi settles to `content`.
// Reduced motion shows the finished 5/15 at once. Every timer dies with the screen (a wait that outlives its screen never fires).
import { useEffect, useRef, useState } from 'react';
import type { HostInstance } from 'react-native';
import { useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import type { HappiGuideMotion } from '@/src/components/ui/happy-scene/useHappiGuideMotion';
import { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import { ENERGY } from '../../../domain/hatch';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import { buzz } from '../theme/haptics';
import { SPRING } from '../theme/motion';
import { FLY_MS, type Pt } from './EnergyFx';

const BOLT = 34;
const HOST_RATIO = 242 / 188; // the cub crop (VB_BODY) is 188 x 242
const HOST_LIFT = 14; // HatchHappi sits 14 above the turf
const ROLL_AT = [60, 180, 300, 420, 540] as const; // Math.round(5 * p) ticks over 600 ms

interface Rect { x: number; y: number; w: number; h: number }
const measure = (ref: React.RefObject<HostInstance | null>): Promise<Rect> =>
  new Promise((done) => ref.current?.measureInWindow((x, y, w, h) => done({ x, y, w, h })));

export function useEnergyReveal() {
  const { reducedMotion } = useHatchFlow();
  const settled = reducedMotion ? ENERGY.start : 0;
  const [count, setCount] = useState(settled);
  const [ariaValue, setAriaValue] = useState(settled);
  const [pop, setPop] = useState(false);
  const [fly, setFly] = useState<{ from: Pt; to: Pt } | null>(null);
  const [burst, setBurst] = useState<Pt | null>(null);
  const fill = useSharedValue(settled / ENERGY.max);
  const hit = useSharedValue(1);

  const happiRef = useRef<HostInstance>(null);
  const barRef = useRef<HostInstance>(null);
  const overlayRef = useRef<HostInstance>(null);
  const motion = useRef<HappiGuideMotion>(null);

  useEffect(() => {
    if (reducedMotion) {
      setCount(ENERGY.start);
      setAriaValue(ENERGY.start);
      fill.value = ENERGY.start / ENERGY.max;
      return;
    }
    let alive = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (ms: number, fn: () => void): void => { timers.push(setTimeout(() => alive && fn(), ms)); };

    const land = (to: Pt): void => {
      setFly(null);
      fill.value = withTiming(ENERGY.start / ENERGY.max, { duration: 700, easing: SPRING });
      hit.value = withSequence(withTiming(1.25, { duration: 160, easing: SPRING }), withTiming(1, { duration: 240, easing: SPRING }));
      setAriaValue(ENERGY.start);
      setBurst({ x: to.x + BOLT / 2, y: to.y + BOLT / 2 });
      later(700, () => setBurst(null));
      buzz();
      setPop(true);
      ROLL_AT.forEach((ms, i) => later(ms, () => setCount(i + 1)));
      later(1100, () => motion.current?.setPose(ActingPose.Content));
    };

    later(560, () => {
      void Promise.all([measure(happiRef), measure(barRef), measure(overlayRef)]).then(([happi, bar, overlay]) => {
        if (!alive) return;
        const hostH = happi.w * HOST_RATIO;
        const chestY = happi.y + happi.h - HOST_LIFT - hostH + hostH * 0.72;
        const from = { x: happi.x + happi.w / 2 - overlay.x - BOLT / 2, y: chestY - overlay.y - BOLT / 2 };
        const to = { x: bar.x + bar.w / 6 - overlay.x - BOLT / 2, y: bar.y + bar.h / 2 - overlay.y - BOLT / 2 };
        setFly({ from, to });
        later(FLY_MS, () => land(to));
      });
    });
    return () => { alive = false; timers.forEach(clearTimeout); };
  }, [reducedMotion, fill, hit]);

  return { count, ariaValue, pop, fly, burst, fill, hit, happiRef, barRef, overlayRef, motion };
}
