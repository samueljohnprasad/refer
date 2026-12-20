# Reward Moments (Finch-style Ready Sequence + Stage-up) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give Happy full-screen, earned-milestone reward moments on iOS. When Energy fills, play a three-screen Ready sequence: "Woohoo" reward, then growth progress with Start Adventure, then "New adventure started!". When a trip crosses a growth stage, add a stage-up screen after the Find card.

**Architecture:** A persisted `chargeSeen` flag sits beside `storySeen` in `AdventureState`, and Home plays the sequence once per fill. That makes it idempotent, survives an app kill, and never plays after a quiet (crisis-match) fill. All four moments share one `MomentCard` that rises over the existing `TrailScene` (staged as a moment, per `docs/research/reward-screens-craft.md`), with a new `ConfettiRain` on the two big beats. The stage-up screen extends the existing `ReturnStoryOverlay` phase machine.

**Tech Stack:**
- Expo SDK 58 on iOS, React Native, Expo Router (`useFocusEffect`).
- Reanimated, expo-haptics, Uniwind `happy-*` tokens.
- Existing `TrailScene`, `EnergyBar`, `TripRail`, `Button`, `BambooIcon`.

**Spec:** The Design section below. It was approved in chat on 2026-12-15 (option "a": earned milestones only, plus the Finch pre-adventure flow study). The soul spec this deviates from is `docs/research/soul/04-connection-systems.md` (F5, F9, F12).

## Design

**Mobbin references (iOS, Finch):**
- "Starting an adventure" flow: Home with the "Start Adventure!" bubble, then the "has started a new adventure!" sheet, then the "New adventure started!" screen with a track and a countdown: https://mobbin.com/flows/0ca9e935-350c-418e-87ed-a2f4a4ec65c6
- "Starting today" flow: Home energy card "0 / 15", and a full-bleed "2 DAY STREAK" celebration (we take the layout only, never the streak): https://mobbin.com/flows/c4ee7e34-62f5-448e-97a6-a31167cef41c
- "Egg ready to hatch": headline, progress bar, one white CTA, quiet secondary link: https://mobbin.com/screens/faf2358e-e734-4830-b339-d3c9f618a25d
- "Claim" reward: a big object, one CTA, a quiet secondary line: https://mobbin.com/screens/ec68b7e0-e55d-4a50-be7c-c073e8d791b2
- User screenshots #9–#12: the "Woohoo! energized" screen (title, then credit line, then a "+N" pill counting up, then Continue) and the growth screen ("growing up a little!", a 1/7 evolve bar, "ready to go exploring", Start Adventure!).

**Patterns adopted from Finch:**
- The moment plays in the adventure world, not the Den, so it reads as an event.
- Progressive reveal: title first, then the credit line and reward, then the CTA last, about 1.2 s later.
- The credit line names what the user did, which matches soul F5's echo rule.
- One CTA per screen, always in the same bottom slot, and an explicit exit with no auto-dismiss.
- The card's "Off you go" button remains a fallback entry.

**Rejected from Finch:**
- Streak screens and streak repair.
- Paid currency for protection.
- An egg on every goal.
- Loss framing.
- A "remind me?" ask on reward screens.

**Sequence (Energy fills to goal on a non-quiet earn):**

| Step | Scene | Card content | CTA | Haptic |
|---|---|---|---|---|
| S1 `charged` | `TrailScene` of `nextRegion`, `ConfettiRain` | "Woohoo! Happi's fully charged!", a credit line from `filledBy`, a full `EnergyBar`, and a pill counting up to "+30 Bamboo" | Continue (fades in after 1200 ms) | Success, once |
| S2 `grow` | same scene | "Happi is growing up a little!" and an evolve box: "Grow into a <Next>", a bar `completed / next.at`, and "K more Adventures to become a <Next>!". Then "Today: <readyPreview>." A Grown Happi gets the title "Happi is ready to go exploring." and no evolve box. | **Start Adventure!** (sends), plus a "Not now" link (marks seen) | none |
| S3 `started` | same scene | "New adventure started!", `TripRail` at 0, "Happi will be back in 30 minutes with something to share." | Got it! | none |

- S3 also replaces the old `HomeSheet` ("Happi is off exploring!") when the trip is sent from the card's own "Off you go" button.

**Stage-up:** In `ReturnStoryOverlay`, when `grewTo` is set, the Find card's Wear it or Keep goes to a new `grew` phase instead of closing.
- The scene grows Happi to the new stage.
- `ConfettiRain` plays.
- The card says "Happi grew into a <Stage>!". The sub-line is "New Coats are open in the Wardrobe." for Little panda and "Bigger steps, same Happi." otherwise.
- The CTA is Lovely, and the haptic is Success.
- The "grew" line and haptic leave `ReturnFindCard`.

**Gates:**
- The Ready sequence plays only while Home is focused, so it never covers a Practice summary screen that sits above Home in the stack.
- It plays only when `phase === 'ready' && chargeSeen === false`.
- A quiet fill stores `chargeSeen: true`.
- A legacy saved state with no flag counts as seen.

**Reduce Motion:**
- No confetti and no slide-ins.
- The CTA shows at once.
- The count-up shows the final number.
- Haptics still fire, because iOS System Haptics governs them.

**Sound:** none.

## Global Constraints

- iOS only. No Android-specific work or checks.
- No new dependencies. Use only what `package.json` already has.
- No test files. The user's global rule overrides the skill's TDD steps. Each task verifies with `npx tsc --noEmit`, `npx oxlint <files>` and simulator checks.
- Type-error baseline is **315** (`npx tsc --noEmit 2>&1 | grep -c "error TS"`). It must stay 315, with zero errors in touched files.
- Copy: no streaks, no "don't lose", no guilt. Use counts, not chains (soul F8). Success haptic only on S1 and the stage-up screen. No sound.
- Styling: Uniwind `happy-*` / `energy-*` tokens and `font-display`, `text-t-*` scale classes, as in the existing companion UI.
- Motion: ease-out, nothing flashes more than 3 times per second, and Reduce Motion shows final frames (soul F11).
- Pronoun-free Happi copy, matching existing strings ("Happi is ready to explore.").
- Do not commit unless the user asks. If they ask, branch `reward-moments` (dashes only). The four companion files touched here already hold uncommitted Home-growth edits from earlier work. Commit those first, or together with this work, as the user decides.

## Review Focus

1. **Home is still mounted under a pushed Practice screen.** If the moment fires on fill, it would cover the Thought Catcher summary or the hard card. Expectation: it waits until Home is focused. Pinned in Task 5 Step 3 (`useFocusEffect` gate) and checked in Task 7 Step 3.
2. **Saved state from before this change has no `chargeSeen`.** Expectation: no surprise replay for a user sitting in Ready. Pinned in Task 1: `?? true` in `snapshotOf` and `!== false` in `chargeSeenJob`. Checked in Task 7 Step 2.
3. **Crisis-match (quiet) earn fills Energy.** Expectation: Energy and Bamboo are paid, and no moment ever plays (soul F12). Pinned in Task 1 Step 3 (`chargeSeen: quiet`). Checked in Task 7 Step 5.
4. **`send()` returns anything but `ok` from Start Adventure.** Without handling, the phase stays Ready, `chargeSeen` stays false, and the sequence reopens forever. Expectation: it closes and stays closed. Pinned in Task 4 Step 1 (`chargeSeen()` on a failed send) and Task 4 Step 2.
5. **Reduce Motion turns on after mount** (`useReducedMotion` resolves asynchronously). Without handling, the Bamboo count-up freezes mid-number. Expectation: it shows "+30". Pinned in Task 4 Step 1 (`useCountUp` returns `to` when not running).

---

### Task 1: Persist `chargeSeen` and `filledBy` through the companion data layer

**Files:**
- Modify: `src/domains/companion/data/adventureJobs.ts:37-57` (state + fresh), `:126-147` (earnJob), add `chargeSeenJob` after `storySeenJob` (`:117-124`)
- Modify: `src/domains/companion/data/source.ts:47-50` (snapshot fields), `:94-95` (port method)
- Modify: `src/domains/companion/data/localSource.ts:6` (import), `:60` (snapshotOf), `:225` (source method)
- Modify: `src/domains/companion/data/snapshotCache.ts:12-16` (DEFAULTS)
- Modify: `src/domains/companion/data/useAdventureActions.ts:11-17,44`

**Interfaces:**
- Consumes: nothing new.
- Produces:
  - `CompanionSnapshot.chargeSeen: boolean`
  - `CompanionSnapshot.filledBy: EarnKind | null`
  - `CompanionSource.chargeSeen(): Promise<Result>`
  - `AdventureActions.chargeSeen: () => Promise<Outcome>`
  - `chargeSeenJob` exported from `adventureJobs.ts`

- [ ] **Step 1: Add the fields to `AdventureState` and `freshAdventure`** (`adventureJobs.ts`)

After the `storySeen` field (line 51), add:

```ts
  /** false only while Ready's full-energy moment for the last fill is unwatched; gates its auto-open (reward moments) */
  chargeSeen: boolean;
  /** the practice whose earn filled Energy last, for that moment's credit line; null before any fill */
  filledBy: EarnKind | null;
```

Replace `freshAdventure`'s last line:

```ts
  lastOpenedAt: now.toISOString(), find: null, storySeen: true, chargeSeen: true, filledBy: null,
```

- [ ] **Step 2: Add `chargeSeenJob`** right after `storySeenJob`:

```ts
// Ready's full-energy moment has been watched or dismissed; no-op once already seen. A saved state from before this
// field existed has `undefined` here and counts as seen, so nobody waiting in Ready gets a surprise replay.
export const chargeSeenJob = () => async (): Promise<Result> => {
  const s = await load();
  const a = rollAdventure(s.adventure);
  if (a.chargeSeen !== false) return answer('already', withAdventure(s, a));
  const next = withAdventure(s, { ...a, chargeSeen: true });
  await save(next);
  return answer('ok', next);
};
```

- [ ] **Step 3: Make `earnJob` mark the fill.** Rename `_quiet` to `quiet`, replace the comment above it, and change the charging `adventure` line:

```ts
// the one earn rule, ported from happi-closet.js's earn() (:395-421): Energy while charging, Bamboo once the
// Adventure has returned. `quiet` never changes what is paid (AD-C10): it hides the chip, and on a fill it marks the
// full-energy moment already seen, so that moment never plays after a crisis match (soul F12).
export const earnJob = (kind: EarnKind, quiet: boolean) => async (): Promise<Result> => {
```

```ts
      adventure: { ...a, energy, phase: filled ? 'ready' : 'charging', ...(filled ? { chargeSeen: quiet, filledBy: kind } : {}) },
```

- [ ] **Step 4: Expose both fields on the snapshot and add the port method** (`source.ts`). After `storySeen: boolean;` (line 48), add:

```ts
  /** false only while Ready's full-energy moment is unwatched; gates its auto-open (reward moments) */
  chargeSeen: boolean;
  /** the practice whose earn filled Energy last; null before any fill */
  filledBy: EarnKind | null;
```

After `storySeen(): Promise<Result>;` (line 95), add:

```ts
  /** Ready's full-energy moment has been watched or dismissed; no-op (`already`) once seen */
  chargeSeen(): Promise<Result>;
```

- [ ] **Step 5: Wire `localSource.ts`.**
  - Add `chargeSeenJob` to the `./adventureJobs` import on line 6.
  - Change line 60 to:

    ```ts
      find: s.adventure.find, storySeen: s.adventure.storySeen,
      // saved states from before the reward moments predate both fields
      chargeSeen: s.adventure.chargeSeen ?? true, filledBy: s.adventure.filledBy ?? null,
    ```

  - After `storySeen: () => online(storySeenJob()),` (line 225), add:

    ```ts
      chargeSeen: () => online(chargeSeenJob()),
    ```

- [ ] **Step 6: Default the cache** (`snapshotCache.ts` DEFAULTS). Change the `find: null, … storySeen: true,` line to:

```ts
  find: null, region: null, nextRegion: 'bamboo', walkRegion: null, storySeen: true, chargeSeen: true, filledBy: null,
```

- [ ] **Step 7: Add the action** (`useAdventureActions.ts`). In the interface add `chargeSeen: () => Promise<Outcome>;`. In the returned object, after `storySeen`, add:

```ts
    chargeSeen: () => apply(() => source!.chargeSeen()),
```

- [ ] **Step 8: Verify types**

Run: `npx tsc --noEmit 2>&1 | grep -c "error TS"`. Expected: `315`.
Run: `npx tsc --noEmit 2>&1 | grep "companion/data"`. Expected: no output.
Run: `npx oxlint src/domains/companion/data`. Expected: no new errors.

---

### Task 2: `ConfettiRain`, falling paper for milestone moments

**Files:**
- Create: `src/components/animations/ConfettiRain.tsx`

**Interfaces:**
- Produces: `ConfettiRain({ count?: number }): React.JSX.Element | null`. It renders `absoluteFill` with `pointerEvents="none"` and returns `null` under Reduce Motion.

- [ ] **Step 1: Write the component**

```tsx
// Falling paper for earned-milestone moments only (reward moments): one ~2.4 s pass, ease-out, no flashing (soul F11).
// `ConfettiExplosion` next door is an 80 pt radial puff; this one crosses the whole screen. Reduce Motion draws nothing.
import React, { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Easing, interpolate, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';

const COLORS = ['#f5b942', '#8fbf7a', '#8f84c4', '#e8553e', '#5B9FED', '#d3cdeb'];
const FALL_MS = 2400;

interface Piece { x: number; delay: number; w: number; h: number; spin: number; drift: number; color: string }

const piecesFor = (count: number, width: number): Piece[] =>
  Array.from({ length: count }, (_, i) => ({
    x: Math.random() * width,
    delay: Math.random() * 600,
    w: 6 + Math.random() * 4,
    h: 10 + Math.random() * 6,
    spin: (Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 360),
    drift: (Math.random() - 0.5) * 60,
    color: COLORS[i % COLORS.length],
  }));

function Paper({ piece, height }: { piece: Piece; height: number }): React.JSX.Element {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(piece.delay, withTiming(1, { duration: FALL_MS, easing: Easing.out(Easing.quad) }));
    return () => cancelAnimation(t);
  }, [piece.delay, t]);
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0, 0.85, 1], [1, 1, 0]),
    transform: [
      { translateX: piece.drift * t.value },
      { translateY: -40 + (height + 80) * t.value },
      { rotate: `${piece.spin * t.value}deg` },
    ],
  }));
  return <Animated.View style={[styles.piece, { left: piece.x, width: piece.w, height: piece.h, backgroundColor: piece.color }, style]} />;
}

export function ConfettiRain({ count = 36 }: { count?: number }): React.JSX.Element | null {
  const reduced = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const pieces = useMemo(() => piecesFor(count, width), [count, width]);
  if (reduced) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((p, i) => <Paper key={i} piece={p} height={height} />)}
    </View>
  );
}

const styles = StyleSheet.create({ piece: { position: 'absolute', top: 0, borderRadius: 2 } });
```

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit 2>&1 | grep "ConfettiRain"`. Expected: no output.
Run: `npx oxlint src/components/animations/ConfettiRain.tsx`. Expected: clean.

---

### Task 3: `MomentCard` template and shared destination copy

**Files:**
- Create: `src/domains/companion/ui/moments/MomentCard.tsx`
- Modify: `src/domains/companion/data/catalog.ts` (add `destination`, `readyPreview` after the `REGION_NAME` object, line 10 block)
- Modify: `src/domains/companion/ui/EnergyAdventureCard.tsx:64-67` (delete local copies) and `:18` (import)

**Interfaces:**
- Produces:
  - `MomentCard(props: MomentCardProps)` with `MomentCardProps = { title: string; children?: React.ReactNode; cta: string; onCta: () => void; link?: { label: string; onPress: () => void }; ctaDelay?: number }`
  - `destination(nextRegion: Region | null): string` and `readyPreview(nextRegion: Region | null): string`, both from `data/catalog.ts`

- [ ] **Step 1: Move the destination helpers into `catalog.ts`.** Paste them directly under the `REGION_NAME` object:

```ts
/** the next trip's destination: its Region's name, or 'somewhere new' past Cloud Harbor (Wander). */
export const destination = (nextRegion: Region | null): string => (nextRegion ? `the ${REGION_NAME[nextRegion]}` : 'somewhere new');
/** Ready's "Today: ..." preview, one step further removed than Away's "Exploring ..." (home.html's `where()`). */
export const readyPreview = (nextRegion: Region | null): string => (nextRegion ? `somewhere on ${destination(nextRegion)}` : 'somewhere new');
```

In `EnergyAdventureCard.tsx`, delete lines 64-67 (the two local consts and their comments). Change line 18 to:

```ts
import { destination, readyPreview, REGION_NAME, type Region } from '../data/catalog';
```

- [ ] **Step 2: Write `MomentCard.tsx`**

```tsx
// The one card every reward moment rises on (reward moments): the Find card's surface and slide, one bold headline,
// the moment's own content, then one full-width CTA and an optional quiet link. The CTA fades in after `ctaDelay` so
// the reward lands first (Finch's progressive reveal); it stays tappable throughout, so an early tap simply skips ahead.
import React from 'react';
import { Pressable, Text } from 'react-native';
import Animated, { Easing, FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/src/components/ui/Button';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';

const EASE = Easing.bezier(0.32, 0.72, 0, 1); // --ease

export interface MomentCardProps {
  title: string;
  children?: React.ReactNode;
  cta: string;
  onCta: () => void;
  /** a quiet secondary exit under the CTA */
  link?: { label: string; onPress: () => void };
  /** ms before the CTA fades in; ignored under Reduce Motion */
  ctaDelay?: number;
}

export function MomentCard({ title, children, cta, onCta, link, ctaDelay = 0 }: MomentCardProps): React.JSX.Element {
  const reduced = useReducedMotion();
  const { bottom } = useSafeAreaInsets();
  const delay = reduced ? 0 : ctaDelay;
  return (
    <Animated.View
      entering={reduced ? undefined : SlideInDown.duration(400).easing(EASE)}
      accessibilityRole="summary"
      className="absolute left-4 right-4 rounded-[28px] bg-happy-surface px-4 pb-4 pt-6"
      style={{ bottom: 24 + bottom, boxShadow: '0 12px 40px rgba(0,0,0,0.18)', borderCurve: 'continuous' }}
    >
      <Text accessibilityRole="header" className="text-center font-display text-t-h text-happy-label" style={{ lineHeight: 28 }}>{title}</Text>
      {children}
      <Animated.View entering={delay ? FadeIn.delay(delay).duration(250) : undefined} className="mt-4">
        <Button label={cta} size="lg" onPress={onCta} />
        {link && (
          <Pressable accessibilityRole="button" onPress={link.onPress} className="mt-1 min-h-11 items-center justify-center">
            <Text className="text-t-sub font-semibold text-happy-label-2">{link.label}</Text>
          </Pressable>
        )}
      </Animated.View>
    </Animated.View>
  );
}
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit 2>&1 | grep -c "error TS"`. Expected: `315`.
Run: `npx oxlint src/domains/companion/ui/moments src/domains/companion/data/catalog.ts src/domains/companion/ui/EnergyAdventureCard.tsx`. Expected: no new errors.
Simulator: the Home card's Ready text still reads "Today: somewhere on the …" and Away still reads "Exploring the …" (moved helpers, unchanged output).

---

### Task 4: `ReadyMoments`, the S1/S2/S3 sequence

**Files:**
- Create: `src/domains/companion/ui/moments/ReadyMoments.tsx`

**Interfaces:**
- Consumes:
  - `MomentCard` (Task 3), `ConfettiRain` (Task 2), `readyPreview` (Task 3).
  - `AdventureActions.send` and `AdventureActions.chargeSeen` (Task 1).
  - `CompanionSnapshot.filledBy` (Task 1).
  - `nextStage`, `FULL_ENERGY_BAMBOO` and `TRIP_MS` from `data/adventureJobs.ts`.
  - `TrailScene` props `{ regionId, progress, slot, width, height, reducedMotion, grow, gear }`.
  - `EnergyBar({ value, label })` and `TripRail({ progress })`.
- Produces: `ReadyMoments(props: ReadyMomentsProps)` with `ReadyMomentsProps = { snapshot: CompanionSnapshot; started: boolean; onStart: () => void; onClose: () => void }`.
  - `started === true` opens on, or jumps to, S3.
  - `onStart` is called before `send()` so the parent keeps it mounted across the Ready to Away phase change.
  - `onClose` is called from S3's Got it, or after a failed send.

- [ ] **Step 1: Write the file**

```tsx
// The Ready sequence (reward moments, iOS): Energy full -> "Woohoo" reward -> growth progress + Start Adventure ->
// "New adventure started!", over the next trip's world. Plays once per fill; a quiet (crisis-match) fill is stored as
// already seen, so it never plays then. Start Adventure is the only path here that sends; "Not now" marks the moment
// seen and leaves the card's own "Off you go". S3 also stands alone when the card's button sent the trip.
import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Modal, Text, useWindowDimensions, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { ConfettiRain } from '@/src/components/animations/ConfettiRain';
import { HOME_COLORS } from '@/src/components/ui/happy-home/homeColors';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { FULL_ENERGY_BAMBOO, nextStage, TRIP_MS } from '../../data/adventureJobs';
import { readyPreview } from '../../data/catalog';
import { STAGE_NAME } from '../../data/coatCatalog';
import type { CompanionSnapshot, EarnKind } from '../../data/source';
import { STAGE_GROW } from '../../data/stageGrow';
import { useAdventureActions } from '../../data/useAdventureActions';
import { BambooIcon } from '../BambooChip';
import { EnergyBar } from '../energy/EnergyBar';
import { TripRail } from '../energy/TripRail';
import { TrailScene } from '../TrailScene';
import { useTimeSlot } from '../useTimeSlot';
import { MomentCard } from './MomentCard';

type Step = 'charged' | 'grow' | 'started';

// soul F5: the moment names what the user did, not what the app counted
const FILLED_BY: Record<EarnKind, string> = {
  checkin: 'Your check-in filled Happi up.',
  catch: 'Catching that thought filled Happi up.',
  calm: 'Your calm minute filled Happi up.',
};

/** 0 -> `to` over `ms`; returns `to` whenever it is not running, so Reduce Motion arriving late never freezes mid-count */
function useCountUp(to: number, ms: number, run: boolean): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    const start = Date.now();
    const id = setInterval(() => {
      const p = Math.min(1, (Date.now() - start) / ms);
      setN(Math.round(to * p));
      if (p === 1) clearInterval(id);
    }, 32);
    return () => clearInterval(id);
  }, [to, ms, run]);
  return run ? n : to;
}

export interface ReadyMomentsProps {
  snapshot: CompanionSnapshot;
  /** true once a trip is being sent, from here or from the card: shows "New adventure started!" */
  started: boolean;
  /** called before send(), so the parent keeps this mounted across the Ready -> Away phase change */
  onStart: () => void;
  onClose: () => void;
}

export function ReadyMoments({ snapshot, started, onStart, onClose }: ReadyMomentsProps): React.JSX.Element {
  const reduced = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const slot = useTimeSlot();
  const progress = useSharedValue(0); // Happi stands at the trail's start
  const { send, chargeSeen } = useAdventureActions();
  const [step, setStep] = useState<Step>(started ? 'started' : 'charged');
  useEffect(() => { if (started) setStep('started'); }, [started]);
  const bamboo = useCountUp(FULL_ENERGY_BAMBOO, 700, !reduced && step === 'charged');
  const next = nextStage(snapshot.adventuresCompleted);
  const left = next ? next.at - snapshot.adventuresCompleted : 0;

  useEffect(() => {
    if (step === 'charged') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const say: Record<Step, string> = {
      charged: `Happi is fully charged. Plus ${FULL_ENERGY_BAMBOO} Bamboo.`,
      grow: next ? `${left} more Adventures to become a ${STAGE_NAME[next.stage]}.` : 'Happi is ready to go exploring.',
      started: `New adventure started. Back in ${TRIP_MS / 60_000} minutes.`,
    };
    AccessibilityInfo.announceForAccessibility(say[step]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const start = (): void => {
    onStart();
    // a refused send leaves Ready with the moment unseen, which would reopen it forever: mark it seen and close
    void send().then((outcome) => {
      if (outcome === 'ok') return;
      void chargeSeen();
      onClose();
    });
  };
  const notNow = (): void => void chargeSeen();

  return (
    <Modal visible transparent={false} animationType="fade" onRequestClose={step === 'started' ? onClose : notNow}>
      <View className="flex-1" style={{ backgroundColor: HOME_COLORS.story }}>
        <TrailScene
          regionId={snapshot.nextRegion}
          progress={progress}
          slot={slot}
          width={width}
          height={height}
          reducedMotion={reduced}
          grow={STAGE_GROW[snapshot.stage]}
          gear={snapshot.closet.equipped}
        />
        {step === 'charged' && (
          <>
            <ConfettiRain />
            <MomentCard key="charged" title="Woohoo! Happi's fully charged!" cta="Continue" onCta={() => setStep('grow')} ctaDelay={1200}>
              {!!snapshot.filledBy && (
                <Text className="mt-1 text-center text-t-body font-semibold text-happy-label-2">{FILLED_BY[snapshot.filledBy]}</Text>
              )}
              <View className="mt-3"><EnergyBar value={1} label="Energy full" /></View>
              <View className="mt-3 flex-row items-center gap-1.5 self-center rounded-pill bg-energy-tint px-4 py-2">
                <BambooIcon size={18} />
                <Text className="font-display text-t-sub font-bold text-happy-label" style={{ fontVariant: ['tabular-nums'] }}>+{bamboo} Bamboo</Text>
              </View>
            </MomentCard>
          </>
        )}
        {step === 'grow' && (
          <MomentCard
            key="grow"
            title={next ? 'Happi is growing up a little!' : 'Happi is ready to go exploring.'}
            cta="Start Adventure!"
            onCta={start}
            link={{ label: 'Not now', onPress: notNow }}
          >
            {next && (
              <View className="mt-3 rounded-[18px] bg-happy-surface-2 p-3" style={{ borderCurve: 'continuous' }}>
                <Text className="text-t-sub font-extrabold text-happy-label">Grow into a {STAGE_NAME[next.stage]}</Text>
                <View className="mt-2">
                  <EnergyBar value={snapshot.adventuresCompleted / next.at} label={`${snapshot.adventuresCompleted} of ${next.at} adventures`} />
                </View>
                <Text className="mt-2 text-t-foot font-semibold text-happy-label-2">
                  {left} more {left === 1 ? 'Adventure' : 'Adventures'} to become a {STAGE_NAME[next.stage]}!
                </Text>
              </View>
            )}
            <Text className="mt-3 text-center text-t-body font-semibold text-happy-label-2">Today: {readyPreview(snapshot.nextRegion)}.</Text>
          </MomentCard>
        )}
        {step === 'started' && (
          <MomentCard key="started" title="New adventure started!" cta="Got it!" onCta={onClose}>
            <View className="mt-3"><TripRail progress={0} /></View>
            <Text className="mt-3 text-center text-t-body font-semibold text-happy-label-2">
              Happi will be back in {TRIP_MS / 60_000} minutes with something to share.
            </Text>
          </MomentCard>
        )}
      </View>
    </Modal>
  );
}
```

- [ ] **Step 2: Check the failed-send path by reading the code.** Confirm `start()` calls `chargeSeen()` and `onClose()` on every non-`ok` outcome (Review Focus #4). Confirm `useCountUp` returns `to` when `run` is false (Review Focus #5).

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit 2>&1 | grep "moments/"`. Expected: no output.
Run: `npx oxlint src/domains/companion/ui/moments`. Expected: clean. If oxlint flags the `eslint-disable` comment as unknown, delete that comment line.

---

### Task 5: Mount the sequence on Home's Energy card (focus-gated) and retire the "off exploring" sheet

**Files:**
- Modify: `src/domains/companion/ui/EnergyAdventureCard.tsx`
  - imports at `:6-8` and `:12`
  - hooks at `:134-147`
  - the Ready button at `:175`
  - the sheet and overlay block at `:225-229`

**Interfaces:**
- Consumes: `ReadyMoments` (Task 4) and `CompanionSnapshot.chargeSeen` (Task 1).
- Produces: no new exports.

- [ ] **Step 1: Imports.**
  - Line 6 becomes `import React, { useCallback, useEffect, useReducer, useRef, useState } from 'react';`
  - Line 8 becomes `import { router, useFocusEffect } from 'expo-router';`
  - Delete line 12 (the `HomeSheet` import).
  - Add `import { ReadyMoments } from './moments/ReadyMoments';` after the `ReturnStoryOverlay` import.

- [ ] **Step 2: Rename the sheet state.** Replace `const [goneOpen, setGoneOpen] = useState(false);` with:

```ts
  const [started, setStarted] = useState(false);
```

- [ ] **Step 3: Add the focus gate** directly after that line, before the `useEffect`. Hooks must stay above `if (!snapshot) return null`.

```ts
  // Home stays mounted under a pushed Practice screen; a fill there must wait for Home, never cover a summary
  const [focused, setFocused] = useState(true);
  useFocusEffect(useCallback(() => { setFocused(true); return () => setFocused(false); }, []));
```

- [ ] **Step 4: The Ready button sends through S3.** Replace the "Off you go" `Button`'s `onPress` with:

```tsx
          <Button label="Off you go" size="lg" onPress={() => { setStarted(true); void send().then((outcome) => outcome !== 'ok' && setStarted(false)); }} />
```

- [ ] **Step 5: Replace the `HomeSheet` block** (`<HomeSheet visible={goneOpen} …>…</HomeSheet>`) with:

```tsx
      {focused && ((phase === 'ready' && snapshot.chargeSeen === false) || started) && (
        <ReadyMoments snapshot={snapshot} started={started} onStart={() => setStarted(true)} onClose={() => setStarted(false)} />
      )}
```

Keep the `ReturnStoryOverlay` line below it unchanged. Update the file's header comment's last sentence to read: "The Return Story auto-opens once an Adventure is Returned and unseen (AD-C25); the Ready moments auto-open once per fill while Home is focused (reward moments)."

- [ ] **Step 6: Verify**

Run: `npx tsc --noEmit 2>&1 | grep -c "error TS"`. Expected: `315`.
Run: `/usr/bin/grep -n "HomeSheet\|goneOpen" src/domains/companion/ui/EnergyAdventureCard.tsx`. Expected: no output.
Run: `npx oxlint src/domains/companion/ui/EnergyAdventureCard.tsx`. Expected: no new errors.

---

### Task 6: Stage-up moment after the Find card

**Files:**
- Create: `src/domains/companion/ui/moments/StageUpCard.tsx`
- Modify: `src/domains/companion/ui/ReturnStoryOverlay.tsx:51` (phase type), `:100-103` (close flow), `:121` (grow), `:149` (render)
- Modify: `src/domains/companion/ui/ReturnFindCard.tsx:16-19,24-31,33,39-42,60` (drop `grewTo`)

**Interfaces:**
- Consumes: `MomentCard` (Task 3), `ConfettiRain` (Task 2), and `STAGE_NAME` from `data/coatCatalog.ts`.
- Produces:
  - `StageUpCard({ stage: Stage; onDone: () => void })`.
  - `ReturnFindCardProps` loses `grewTo`.

- [ ] **Step 1: Confirm which stage opens Coats.**

Run: `/usr/bin/grep -n "STAGE_ORDER" src/domains/companion/data/coatCatalog.ts`.
Expected: `STAGE_ORDER` is `['cub', 'little', ...]`, so `minStage: 1` means `little`. If it differs, use the stage at index 1 in Step 2's `stage === 'little'` check.

- [ ] **Step 2: Write `StageUpCard.tsx`**

```tsx
// Growth stage-up (reward moments): the trip that crosses a STAGE_AT threshold gets its own moment after the Find
// card, over the world it walked. One of the two places Success fires (soul F9 deviation, see 04-connection-systems).
import React, { useEffect } from 'react';
import { AccessibilityInfo, Text } from 'react-native';
import * as Haptics from 'expo-haptics';
import { STAGE_NAME } from '../../data/coatCatalog';
import type { Stage } from '../../data/source';
import { MomentCard } from './MomentCard';

export function StageUpCard({ stage, onDone }: { stage: Stage; onDone: () => void }): React.JSX.Element {
  const title = `Happi grew into a ${STAGE_NAME[stage]}!`;
  const sub = stage === 'little' ? 'New Coats are open in the Wardrobe.' : 'Bigger steps, same Happi.';
  useEffect(() => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    AccessibilityInfo.announceForAccessibility(`${title} ${sub}`);
  }, [title, sub]);
  return (
    <MomentCard title={title} cta="Lovely" onCta={onDone}>
      <Text className="mt-1 text-center text-t-body font-semibold text-happy-label-2">{sub}</Text>
    </MomentCard>
  );
}
```

- [ ] **Step 3: Strip the grew line from `ReturnFindCard.tsx`.**
  - Delete the `expo-haptics`, `STAGE_NAME` and `Stage` imports (lines 16, 17, 19).
  - Delete the `grewTo` prop and its doc comment from the interface.
  - Change the signature to `({ item, bamboo, onWear, onKeep }: ReturnFindCardProps)`.
  - Replace lines 39-42 with:

    ```ts
      // home.html `C.announce`: said once as the card appears, as the Skip pill goes away
      useEffect(() => { AccessibilityInfo.announceForAccessibility(`${line} Plus ${bamboo} Bamboo.`); }, [line, bamboo]);
    ```

  - Delete the `{!!grew && …}` Text (line 60).

  Then run `/usr/bin/grep -rn "grewTo" src app --include='*.tsx'`. Expected: only `ReturnStoryOverlay.tsx`.

- [ ] **Step 4: Add the `grew` phase to `ReturnStoryOverlay.tsx`.**
  - Imports: add `import { ConfettiRain } from '@/src/components/animations/ConfettiRain';` and `import { StageUpCard } from './moments/StageUpCard';`.
  - Line 51 becomes `const [phase, setPhase] = useState<'walk' | 'card' | 'grew'>('walk');`
  - Replace `close` (lines 100-103) with:

    ```ts
      const finish = (): void => {
        void storySeen();
        onClose();
      };
      // a trip that crossed a stage threshold earns its own moment after the Find card; storySeen waits for it, so a kill
      // mid-moment replays the story (idempotent: arrive() already paid)
      const close = (): void => (grewTo && phase === 'card' ? setPhase('grew') : finish());
    ```

  - On `TrailScene`, change `grow={grow}` to `grow={phase === 'grew' && grewTo ? STAGE_GROW[grewTo] : grow}`.
  - Replace the `{phase === 'card' && <ReturnFindCard … />}` line (149) with:

    ```tsx
            {phase === 'card' && <ReturnFindCard item={item} bamboo={bamboo} onWear={wearIt} onKeep={close} />}
            {phase === 'grew' && grewTo && (
              <>
                <ConfettiRain />
                <StageUpCard stage={grewTo} onDone={finish} />
              </>
            )}
    ```

  `wearIt` already ends with `close()`, so Wear it also leads to the stage-up when `grewTo` is set.

- [ ] **Step 5: Verify**

Run: `npx tsc --noEmit 2>&1 | grep -c "error TS"`. Expected: `315`.
Run: `npx oxlint src/domains/companion/ui/ReturnStoryOverlay.tsx src/domains/companion/ui/ReturnFindCard.tsx src/domains/companion/ui/moments`. Expected: no new errors.

---

### Task 7: Soul-spec deviation note and iOS simulator walkthrough

**Files:**
- Modify: `docs/research/soul/04-connection-systems.md`. Insert after the F12 catalogue table, before `## System: Empty, error, absence/return states`.

- [ ] **Step 1: Append the deviation note**

```markdown
### Deviation (2026-12-15): Reward moments for earned milestones

Product decision ("a": earned milestones only), modelled on Finch's pre-adventure flow, with the layout only
(https://mobbin.com/flows/0ca9e935-350c-418e-87ed-a2f4a4ec65c6). It departs from three rules above, on purpose and narrowly:

- F5 (no confetti on routine closes): confetti plays only on Energy full (about once a day at most) and on a growth stage-up (3 in a lifetime). Routine saves keep their closing line and chip.
- F9 (Success only at Day 7/15): Success also fires on those two moments. Every other haptic is unchanged. iOS System Haptics turns it off; there is no in-app toggle yet.
- F12 (≤1 surprise per 7 days, none in days 1–5): these are earned, announced milestones, not surprises, so the cap does not count them. They still never play after a crisis-match earn (a quiet fill is stored as seen) and never over a Practice summary (Home-focus gate).

Kept: no streaks, chains or loss framing; no paid repair; sound off; Reduce Motion shows final frames with no confetti.
Plan: `docs/superpowers/plans/2026-12-15-reward-moments.md`.
```

- [ ] **Step 2: Legacy-state check (Review Focus #2).** On a simulator build from before this change, sitting in Ready, install the new build and open Home. Expected: no moment plays, and the card still shows "Off you go". If no such build is handy, read `localSource.ts` and confirm `chargeSeen ?? true` instead.

- [ ] **Step 3: Fill-from-Practice check (Review Focus #1).** Fresh state, `npx expo run:ios`.
  1. Save a Thought Catcher entry (+10).
  2. Do a check-in (+5) from its own screen.
  3. While the Practice summary shows, expect the "+N Energy" chip only, with no full-screen moment.
  4. Go back to Home. Expect S1 to play: confetti, Success haptic, "Woohoo! Happi's fully charged!", the credit line "Your check-in filled Happi up.", "+0" counting to "+30 Bamboo", and Continue fading in at about 1.2 s.

- [ ] **Step 4: Sequence check.**
  1. Continue leads to S2. Expect "Happi is growing up a little!", "Grow into a Little panda", the bar at 0 of 7, "7 more Adventures to become a Little panda!" and "Today: somewhere on the …".
  2. Start Adventure! leads to S3 with "New adventure started!", the rail and "back in 30 minutes".
  3. Got it! leads to Home showing Away with its countdown.
  4. Kill and relaunch. Expect no replay.
  5. Repeat to Ready, then tap "Not now". Expect the card's "Off you go". Tapping it goes straight to S3.

- [ ] **Step 5: Quiet-fill check (Review Focus #3).** From Charging at 10/15, trigger a check-in whose text matches the crisis list, so `quiet: true` is emitted. Expect Energy 15/15 and the card to show Ready, with no chip and no moment, even after returning to Home.

- [ ] **Step 6: Stage-up check.** Temporarily change `STAGE_AT`'s `['little', 7]` to `['little', 1]` in `adventureJobs.ts` (**do not commit this**).
  1. Send, skip ahead via SOS or wait, then Hear the story.
  2. Wear it or Keep leads to the stage-up: confetti, Success, "Happi grew into a Little panda!", "New Coats are open in the Wardrobe." and Happi drawn bigger.
  3. Lovely returns to Home.
  4. Revert `STAGE_AT`, and confirm with `git diff src/domains/companion/data/adventureJobs.ts | /usr/bin/grep "little"` that only the original line remains.

- [ ] **Step 7: Reduce Motion check.** Settings, then Accessibility, then Motion, then Reduce Motion on, and repeat Step 4. Expect no confetti and no slide. "+30 Bamboo" is shown at once and Continue is visible at once.

- [ ] **Step 8: Final type gate**

Run: `npx tsc --noEmit 2>&1 | grep -c "error TS"`. Expected: `315`.

- [ ] **Step 9: Hand back.** Report results to the user. Commit only if asked: branch `reward-moments`, and stage only this plan's files plus whatever the user decides about the earlier uncommitted Home and Thought Catcher edits.
