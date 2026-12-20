// The Return Story (FR-33, AD-C25): a short skippable walk of Happi along `snapshot.walkRegion`'s world, two caption
// beats (its own pair for steps 1-70, that Find place's Wander pair from step 71, story 7.10 criteria 9-10 and 14),
// ending on a Find card, then, when the trip crossed a stage threshold, on a stage-up moment (StageUpCard). She is drawn
// at the stage Home drew before she returned. The Adventure already settled at arrive() — "Wear it"/"Keep" never pay or
// grant anything, they only call the existing equip job; storySeen() is called only when that last step is finished.
// Reduce Motion skips straight to the card.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Modal, Platform, Pressable, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, cancelAnimation, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConfettiRain } from '@/src/components/animations/ConfettiRain';
import { HOME_COLORS } from '@/src/components/ui/happy-home/homeColors';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { returnPay, stageFor } from '../data/adventureJobs';
import { itemById } from '../data/catalog';
import { regionAt, wanderPlace } from '../data/regions';
import type { CompanionSnapshot } from '../data/source';
import { STAGE_GROW } from '../data/stageGrow';
import { captionsFor } from '../data/trailJobs';
import { useAdventureActions } from '../data/useAdventureActions';
import { useWardrobeActions } from '../data/useWardrobeActions';
import { StageUpCard } from './moments/StageUpCard';
import { ReturnFindCard } from './ReturnFindCard';
import { TrailScene } from './TrailScene';
import { useTimeSlot } from './useTimeSlot';
import { WALK_MS } from './useTrailWalk';

// the captions show from 30 to 60 percent and from 66 to 96 percent of the walk, one at a time (home.html `beats`)
const BEATS = [[0.3, 0.6], [0.66, 0.96]] as const;
const POP = Easing.bezier(0.34, 1.56, 0.64, 1); // --spring

function captionIn() {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ scale: 0.8 }] },
    animations: { opacity: withTiming(1, { duration: 350, easing: POP }), transform: [{ scale: withTiming(1, { duration: 350, easing: POP }) }] },
  };
}

export interface ReturnStoryOverlayProps {
  snapshot: CompanionSnapshot;
  onClose: () => void;
}

export function ReturnStoryOverlay({ snapshot, onClose }: ReturnStoryOverlayProps): React.JSX.Element {
  const reducedMotion = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const { top } = useSafeAreaInsets();
  const slot = useTimeSlot();
  const { storySeen } = useAdventureActions();
  const { equip } = useWardrobeActions();
  const progress = useSharedValue(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [phase, setPhase] = useState<'walk' | 'card' | 'grew'>('walk');
  const [caption, setCaption] = useState('');
  const onCard = useRef(false); // once the card is up the walk never re-arms behind it, whatever Reduce Motion does next

  const step = snapshot.adventuresCompleted; // the step this Return Story is for (arrive() already advanced it)
  // steps 1-70 have their own pair; past Cloud Harbor each trip revisits one Find's place and its Wander pair (criterion 14)
  const lines = useMemo(() => (regionAt(step) ? captionsFor(step) : wanderPlace(step).lines), [step]);
  const item = snapshot.find ? itemById(snapshot.find) : undefined;
  const bamboo = useMemo(() => returnPay(Math.max(0, step - 1)), [step]);
  // arrive() has already advanced the count, so the stage she walked out at is the one before it
  const grow = STAGE_GROW[stageFor(step - 1)];
  const grewTo = stageFor(step) !== stageFor(step - 1) ? stageFor(step) : undefined;

  const showCard = (): void => {
    onCard.current = true;
    setPhase('card');
  };

  // stops the walk where it is: the world stays behind the card, as in the prototype, and no caption timer can fire after it
  const endWalk = (): void => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    cancelAnimation(progress);
    setCaption('');
    showCard();
  };

  useEffect(() => {
    if (onCard.current) return;
    // the Reduce Motion preference arrives asynchronously: a walk that had already begun ends on the card
    if (reducedMotion) {
      endWalk();
      return;
    }
    progress.value = withTiming(1, { duration: WALK_MS, easing: Easing.linear });
    BEATS.forEach(([from, to], i) => {
      timers.current.push(setTimeout(() => setCaption(lines[i]), WALK_MS * from));
      timers.current.push(setTimeout(() => setCaption(''), WALK_MS * to));
    });
    timers.current.push(setTimeout(showCard, WALK_MS));
    return () => { timers.current.forEach(clearTimeout); timers.current = []; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  // `accessibilityLiveRegion` is Android-only, so VoiceOver is told each caption directly
  useEffect(() => {
    if (caption && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(caption);
  }, [caption]);

  const finish = (): void => {
    void storySeen();
    onClose();
  };
  // a trip that crossed a stage threshold earns its own moment after the Find card; storySeen waits for it, so a kill
  // mid-moment replays the story (idempotent: arrive() already paid)
  const close = (): void => (grewTo && phase === 'card' ? setPhase('grew') : finish());
  const wearIt = (): void => {
    // equip() toggles worn/not-worn; only call it when not already worn, or it would unequip instead (reachable
    // via "Unseen replay": the player could equip this Item in the Wardrobe before the overlay next mounts)
    if (item && snapshot.closet.equipped[item.slot] !== item.id) void equip(item.id, item.slot);
    close();
  };

  return (
    <Modal visible transparent={false} animationType="fade" onRequestClose={close}>
      <View className="flex-1" style={{ backgroundColor: HOME_COLORS.story }}>
        <TrailScene
          regionId={snapshot.walkRegion}
          progress={progress}
          slot={slot}
          width={width}
          height={height}
          reducedMotion={reducedMotion}
          grow={phase === 'grew' && grewTo ? STAGE_GROW[grewTo] : grow}
          gear={snapshot.closet.equipped}
        />
        {phase === 'walk' && (
          <>
            {/* home.html's `role="status"` caption: the live region stays mounted while the caption inside it comes and goes */}
            <View pointerEvents="none" accessibilityLiveRegion="polite" className="absolute left-4 right-4" style={{ top: 72 + top }}>
              {!!caption && (
                <Animated.View
                  entering={reducedMotion ? undefined : captionIn}
                  className="rounded-[18px] bg-happy-surface px-4 py-3"
                  style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}
                >
                  <Text className="text-center text-t-sub font-nunito-bold text-happy-label" style={{ lineHeight: 20 }}>{caption}</Text>
                </Animated.View>
              )}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Skip"
              onPress={endWalk}
              className="absolute right-3 min-h-11 justify-center rounded-pill bg-happy-surface/90 px-4"
              style={{ top: 12 + top }}
            >
              <Text className="text-t-sub font-nunito-bold text-happy-label">Skip</Text>
            </Pressable>
          </>
        )}
        {phase === 'card' && <ReturnFindCard item={item} bamboo={bamboo} onWear={wearIt} onKeep={close} />}
        {phase === 'grew' && grewTo && (
          <>
            <ConfettiRain />
            <StageUpCard stage={grewTo} onDone={finish} />
          </>
        )}
      </View>
    </Modal>
  );
}
