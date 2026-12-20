# Home Screen UI Port: match `home.html` exactly in Expo (UI phase) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make everything `home.html` draws on the Home screen, and the sheets and views it opens, look and behave visually the same in the Expo app, using the app's real data wherever a seam already exists and a thin local seam where it does not yet.

**Architecture:** Home keeps its two compositions (legacy hero, and the Companion Den hero where `companion.enabled`). All new UI is built as small presentational components over shared tokens, composed only in the Companion branch. One shared sheet primitive (`HomeSheet`) replaces three hand-rolled bottom-sheet Modals, so every sheet has the prototype's scrim, rise, title and X close. Data the prototype keeps in `localStorage` (Today tasks, quests) gets a local AsyncStorage / fixture seam this phase; the earn, claim and ledger wiring is Phase 2.

**Tech Stack:** Expo SDK 58, React Native 0.88 (New Architecture: `boxShadow` incl. `inset`, `filter`, `transformOrigin` are available), Uniwind (Tailwind v4 classes, tokens in `global.css`), react-native-reanimated 4.7, react-native-svg 15, expo-linear-gradient, expo-router, `@gorhom/bottom-sheet` (not used here), AsyncStorage, `react-native-safe-area-context`.

**Spec:** `.agents/home.html` (live: `http://127.0.0.1:5500/.agents/home.html`), `.agents/happy-ui.css` (loads after the page and wins on `--display`, `--bw`, `.qr`, `.row`), `DESIGN.md`. Prior art that this plan builds on and must not contradict: `docs/superpowers/specs/2026-09-06-home-screen-polish-design.md`, BMAD stories 7.1 to 7.11 under `_bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/`.

## Scope

**In (Phase 1, this plan): visuals.** Header chips, speech bubble, Energy and Adventure card (all five phases), Trail map sheet, Bamboo ledger sheet, Today card and rows, Check-in sheet, Calm sheet, Today edit/add/task sheets, Quests view, Return Story overlay and Find card, help row, reflections polish, reward burst, and a final parity pass.

**Out (Phase 2, a separate plan):** Today progress read from the activity log; rows paying Energy or Bamboo; Quests progress, claim and the nightly auto-claim; Today task sync to the backend; reminder scheduling from a task's time; the Account view audit fixes found in Task 13.

**Not ported, on purpose:** the HTML tab bar (the app uses native tabs), the "Skip ahead (prototype)" button, the sample paywall and sample sign-in sheets and the arrival asks (`?welcome`, `?second`: paywall, reminder, sign-in) because the app has its own RevenueCat paywall, `SignInBottomSheet` and reminder flows, and the `?query` preview switches.

## Global Constraints

- **No test files.** The user's standing rule overrides this skill's TDD template: no unit, integration, e2e or snapshot tests, and no "write the failing test" steps. Every task verifies with `tsc`, `oxlint` and a side-by-side parity check against the HTML instead.
- **300 lines per file maximum** (epic constraint C7). Split before crossing it.
- **Reduce Motion:** every looping or entrance animation checks `useReducedMotion()` (`@/src/hooks/useReducedMotion`) and shows its final state still. Under the prototype's `prefers-reduced-motion` rule, `animation:none; transition:none` applies to everything.
- **No new dependency.** Everything needed is already in `package.json`, including `@react-native-community/datetimepicker` via `src/components/TimePickerModal.tsx`.
- **Copy is verbatim from `home.html`**, including curly quotes (`’`, `“ ”`) and the middle dot `·`.
- **Tokens, not literals:** colours and radii come from Uniwind classes (`bg-happy-*`, `text-t-*`, `rounded-pill`) first; hex only inside SVG props and style objects, taken from `HOME_COLORS` / `HAPPY_COLORS`.
- **Fonts:** body is Nunito, one display line per screen is Fredoka (`font-display`). `home.html`'s `font-weight:700` on Fredoka resolves to 600 because only 500 and 600 are imported there: use plain `font-display`.
- **The legacy hero branch is untouched.** `HomeSceneHeader` and the inline `MoodCheckInView` card keep working for builds where `companion.enabled` is false.
- **Do not touch the hatch onboarding code** (`src/domains/onboarding/hatch/**`). It has near-twins of some pieces (`MarchingStripes`, `EnergyCard`, `TodayCard`); this plan copies the idea into Home's own modules and notes the twin in a header comment. Promote to one shared module only on a third use.
- **Commits:** only when the user says to commit. Explicit pathspecs, never `git add -A`, never push. Leave alone the staged file `_bmad-output/initiative-happy-product-direction/tickets/epic-engagement-logging/tickets/story-clinician-review-of-the-catch-stop-and-the-hard-entry-card.md`, and do not stage story 7.11's uncommitted work (`src/domains/companion/ui/WorldScene.tsx`, `trailLight.ts`, `worlds/{bamboo.tsx,palettes.ts,registry.ts}` and `story-give-the-bamboo-trail-its-real-world-art-plan.md`).
- **Commands.** `TSC` below means `npx tsc --noEmit -p . 2>&1 | grep -E '<path-regex>'` and the expected output is empty (the repo carries about 315 unrelated errors, so never run it unfiltered). `LINT` means `npx oxlint <paths>`; expected: no errors (existing complexity warnings are fine).

## Decisions made on the user's behalf (change any before Task 1)

| # | Decision | Default taken | Why |
|---|----------|---------------|-----|
| D1 | Header: custom JS header like the HTML, or keep the native toolbar? | **Keep the native `Stack.Toolbar`** (help, account, record, settings). The chip row under it gains the Quests flag and exact chip styling. | The toolbar is platform glass, shipped in 7.x, and carries Record and Settings, which the HTML never had. A custom header would drop them or move them. The only visible difference: chips sit under the bar, not in one row with it. |
| D2 | Mood check-in | **Companion builds:** moves into a sheet opened from the Today "Check in" row, as in the HTML. Legacy builds keep the inline card. | The HTML has no inline faces card. |
| D3 | App-only blocks the HTML lacks (ask button, tone card, Record "+" and Settings toolbar buttons) | **Kept**, restyled to the same card tokens only. | They are shipped product behavior from other epics; a UI port must not delete features. |
| D4 | Tab bar, "Skip ahead", sample paywall and sample sign-in | **Not ported.** | Native tabs; prototype-only controls; real flows exist. |
| D5 | Where shared UI lives | **`src/components/ui/happy-home/`** (neutral, like `happy-scene/`), because Companion and Home both use `HomeSheet`, icons and colours and neither may import the other. | Keeps AD-C1: nothing imports a deeper path of another domain. |

## What already matches (do not redo)

The Den scene, Trail worlds (incl. 7.11's Bamboo art once committed), the Wardrobe, the Return Story's walk logic, `HelpSheet` copy, `ReflectionsSection` copy, `FaceIcon` paths, `ProgressRing`, the `Button` primitive's tactile rim, and the full `happy-*` token set in `global.css`.

## Gap inventory (what differs today, and the task that closes it)

| `home.html` | Expo today | Task |
|-------------|-----------|------|
| Tokens: `--energy-2`, bolt tile `#fff4d8`, badge ink `#8a5a00`, trail-current lavender, quest dot, two-layer `--lift` shadow | missing | 1 |
| One `.sheet` pattern: scrim fade, rise 300 ms, 24 pt title, 44 pt X close | three ad-hoc Modals with a bottom "Close" button | 2 |
| Quests view (daily, weekly stars, special), flag button with red dot | absent | 3 |
| Header chips: count (tint), Bamboo (icon + number only), Quests, hanger (bare icon) | white count chip, "N Bamboo" text chip, filled-circle Shirt icon | 4 |
| Bubble hangs over Happi's head with a tail and replays on change | fixed at the right edge, no tail | 5 |
| Energy card: white, 24 pt radius, lift shadow, bolt tile, striped bar, trip thumb, clock pill, four-leg rail with Happi and gift, Trail pips row, and the "Happi is off exploring!" sheet after Off you go | grey flat card, plain bar, text-only phases, no sheet | 6 |
| Trail map: vertical node timeline with numbers, ticks, gems, face on the current stop | flat dot list | 7 |
| Ledger: `.res` list, balance row, one explainer paragraph | similar list, two short notes | 8 |
| Today card with rows, Edit pill, ⋯, dashed "+ Add a task"; Check-in and Calm sheets | absent (inline faces card instead) | 9 |
| Edit today, Add to today, task editor, task action sheets | absent | 10 |
| Return Story: single caption at a time, world stays behind a floating Find card, Fredoka headline, found-line copy | stacked captions, white screen swap, item name only | 11 |
| Help row icon, deck floats over the Den edge, curly quotes in reflections, reward burst | none of these | 12 |
| Everything, side by side, all four time slots | n/a | 13 |

## Reference states (how to see the same screen in both)

- **HTML:** `http://127.0.0.1:5500/.agents/home.html?demo&name=Samuel` in a 390 pt wide window (the app frame is 390 x 844). Add `&slot=morning|day|sunset|night` for light. Drive the Adventure from the browser console with the prototype's own `Closet` object (`.agents/happi-closet.js`: `Closet.earn('catch')` repeatedly fills Energy to Ready, `Closet.send()` goes Away, `Closet.skip()` goes Back, then tap "Hear the story").
- **Expo:** an iPhone 14 simulator (390 x 844, so the frames are the same size) with a dev or preview build (Companion on). Phases come from the real flow: check in and catch thoughts to fill Energy, "Off you go", then Settings dev section to set adventures 0 to 91 for Trail map states. Use an iPhone 11 device only for the frame-rate readout in `/dev/happi-playground`.
- Compare the **named region only**; tolerance is 2 pt on positions and exact on colours.

## File Structure

**Create (neutral):** `src/components/ui/happy-home/{homeColors.ts, homeIcons.tsx, HomeSheet.tsx}`

**Create (Companion):** `src/domains/companion/ui/energy/{MarchingStripes.tsx, EnergyBar.tsx, TripRail.tsx}`, `src/domains/companion/ui/sayPlacement.ts`, `src/domains/companion/ui/ReturnFindCard.tsx`

**Create (Home):**
- components: `HangerButton.tsx`, `QuestsButton.tsx`, `TodayCard.tsx`, `TodayRow.tsx`, `HomeHelpRow.tsx`, `BurstHost.tsx`, `MoodFaces.tsx`
- views: `CheckInSheet.tsx`, `CalmSheet.tsx`, `TodaySheetHost.tsx`, `TaskList.tsx`, `TaskTemplates.tsx`, `TaskEditor.tsx`, `QuestsView.tsx`, `QuestRow.tsx`
- containers: `CompanionDeck.tsx`, `useMoodCheckIn.ts`
- data: `todayTasks.ts`, `useTodayTasks.ts`, `questsFixture.ts`, `useQuests.ts`
- route: `app/tabs/screens/(gamification)/quests.tsx`

**Modify:** `global.css`, `src/domains/home/ui/presentation/views/HelpSheet.tsx`, `.../containers/HelpRowWithSheet.tsx`, `.../containers/HomeContainer.tsx`, `.../presentation/components/HomeCountChip.tsx`, `.../presentation/views/MoodCheckInView.tsx`, `.../presentation/views/ReflectionsSection.tsx`, `src/domains/companion/ui/{BambooChip.tsx, DenHero.tsx, EnergyAdventureCard.tsx, TrailMap.tsx, LedgerSheet.tsx, SayBubble.tsx, LiveHappi.tsx, ReturnStoryOverlay.tsx}`, `src/domains/companion/ui/worlds/WorldThumb.tsx`, `src/domains/companion/data/regions.ts`, `src/domains/companion/index.ts`, `app/tabs/screens/(gamification)/_layout.tsx`

## Review Focus

Things the spec implies but no screenshot pins, most likely to bite first. Each is checked in the task named, as a device or simulator check (no tests).

1. **Looping animations left running** after a card unmounts or Reduce Motion is on (striped bar, rail stripes, stride, trail-pip pulse, quest claim pop). Cleanup on unmount and a still frame under Reduce Motion. Tasks 6, 7, 11.
2. **Large text and long titles:** Today row titles and the Energy card label at Dynamic Type "Larger Accessibility Sizes"; a sheet taller than the screen must scroll (cap 82 percent, Trail map 94 percent). Tasks 2, 6, 9.
3. **A phase flips while a surface is open:** the trip ends while the Trail map is open; the countdown reaches 0:00; a task becomes done behind an open sheet. Cards and sheets update in place with no remount flash. Tasks 6, 7, 9.
4. **Empty and extreme data:** zero tasks ("Nothing planned for today. Add something small."), every task paused or skipped, 12 or more tasks, Bamboo 0 and 1000 or more, Wander (adventures at 70 and beyond, no next Region), ledger loading and failed. Tasks 6 to 10.
5. **Night and safe areas:** header glyphs white at night, bubble legible over the night Den, notched and non-notched bottom padding on every sheet, Return Story's Skip under the status bar. Tasks 2, 4, 5, 11.

---

## Task 1: Colour tokens, lift shadow and icon set

**Files:**
- Modify: `global.css` (after line 83, the `--color-happy-danger` line)
- Create: `src/components/ui/happy-home/homeColors.ts`
- Create: `src/components/ui/happy-home/homeIcons.tsx`

**Interfaces:**
- Produces: `HOME_COLORS`, `LIFT_SHADOW` (homeColors); `BoltIcon`, `CheckIcon`, `FaceMark`, `GiftIcon`, `GemIcon`, `ChevronRight`, `BackIcon`, `CloseIcon`, `MoreIcon`, `FlagIcon`, `HangerIcon`, `LifebuoyIcon`, `StarIcon` (homeIcons), each `({ size?: number; color?: string }) => JSX.Element` unless noted.
- Uniwind classes added: `bg-energy`, `bg-energy-2`, `bg-energy-tint`, `text-energy-ink`, `bg-ink-rim`, `bg-leaf`, `bg-trail-now`, `bg-trail-now-ring`, `bg-quest-dot`.

- [ ] **Step 1: Add the tokens to `global.css`**

Edit `global.css`: replace this line

```css
  --color-happy-danger: #B3402E;
```

with

```css
  --color-happy-danger: #B3402E;

  /* Home (home.html :root + page styles): Energy, Trail and Quests accents */
  --color-energy: #f5b942;
  --color-energy-2: #f2a33a;
  --color-energy-tint: #fff4d8;
  --color-energy-ink: #8a5a00;
  --color-ink-rim: #29452a;
  --color-leaf: #8fbf7a;
  --color-trail-now: #8f84c4;
  --color-trail-now-ring: #d3cdeb;
  --color-quest-dot: #e8553e;
```

- [ ] **Step 2: Create `homeColors.ts`**

```ts
// The few home.html colours that happy-ui.css / HAPPY_COLORS (@/lib/tokens) do not carry. SVG props and style objects
// need hex, so these mirror the Uniwind tokens added to global.css in the same change.
export const HOME_COLORS = {
  energy: '#f5b942',
  energy2: '#f2a33a',
  energyTint: '#fff4d8',
  energyInk: '#8a5a00',
  boltStroke: '#e0951c',
  inkRim: '#29452a',
  leaf: '#8fbf7a',
  rail: '#e9eee6',
  railFrom: '#94c47f',
  railGoalRing: '#dbe8d4',
  railMeRing: '#cfe3c6',
  trailNow: '#8f84c4',
  trailNowRing: '#d3cdeb',
  questDot: '#e8553e',
  danger: '#b3402e',
  scrim: 'rgba(0,0,0,0.4)',
} as const;

/** home.html `--lift`: two layers, which a single shadowColor/shadowOffset object cannot draw. */
export const LIFT_BOX_SHADOW = '0 1px 2px rgba(20,36,20,0.06), 0 10px 28px rgba(20,36,20,0.08)';
export const LIFT_SHADOW = { boxShadow: LIFT_BOX_SHADOW } as const;
```

- [ ] **Step 3: Create `homeIcons.tsx`** (every path is copied from `home.html`)

```tsx
// Home's icons, path data verbatim from .agents/home.html. Stroke icons take `color`; filled art ignores it.
import React from 'react';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

export interface IconProps { size?: number; color?: string }

function Stroke({ size = 22, color = '#44633f', width = 2, children }: IconProps & { width?: number; children: React.ReactNode }): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" accessible={false}>
      {children}
    </Svg>
  );
}

export const BoltIcon = ({ size = 22 }: IconProps): React.JSX.Element => (
  <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
    <Path d="M13.5 2 4.5 13.5h6L9.5 22l9-11.5h-6Z" fill="#f5b942" stroke="#e0951c" strokeWidth={1.5} strokeLinejoin="round" />
  </Svg>
);

export const CheckIcon = ({ size = 26, color = '#ffffff' }: IconProps): React.JSX.Element => (
  <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
    <Path d="M6 12.5l4 4 8-9" fill="none" stroke={color} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

/** Happi's face mark: the Trail rail's walker, the "current stop" node and the "back" tile */
export const FaceMark = ({ size = 26 }: IconProps): React.JSX.Element => (
  <Svg width={size} height={size} viewBox="0 0 32 32" accessible={false}>
    <Circle cx={16} cy={17} r={11} fill="#fff" />
    <Circle cx={8} cy={8} r={4} fill="#2b2b2b" />
    <Circle cx={24} cy={8} r={4} fill="#2b2b2b" />
    <Ellipse cx={12} cy={17} rx={3} ry={3.6} fill="#2b2b2b" />
    <Ellipse cx={20} cy={17} rx={3} ry={3.6} fill="#2b2b2b" />
    <Circle cx={12.6} cy={16} r={1} fill="#fff" />
    <Circle cx={20.6} cy={16} r={1} fill="#fff" />
    <Ellipse cx={16} cy={22} rx={1.6} ry={1.1} fill="#2b2b2b" />
  </Svg>
);

export const GiftIcon = ({ size = 22, color = '#44633f' }: IconProps): React.JSX.Element => (
  <Stroke size={size} color={color}>
    <Rect x={3} y={8} width={18} height={4} rx={1} />
    <Path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5" />
  </Stroke>
);

/** the Find marker on a Trail stop */
export const GemIcon = ({ size = 20 }: IconProps): React.JSX.Element => (
  <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
    <Path d="M12 3l7.5 9-7.5 9-7.5-9z" fill="#f5b942" stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
  </Svg>
);

export const ChevronRight = ({ size = 18, color = '#767676' }: IconProps): React.JSX.Element => (
  <Stroke size={size} color={color} width={2.4}><Path d="M9 6l6 6-6 6" /></Stroke>
);
export const BackIcon = ({ size = 22, color = '#44633f' }: IconProps): React.JSX.Element => (
  <Stroke size={size} color={color} width={2.4}><Path d="M15 5l-7 7 7 7" /></Stroke>
);
export const CloseIcon = ({ size = 20, color = '#4b4b4b' }: IconProps): React.JSX.Element => (
  <Stroke size={size} color={color} width={2.4}><Path d="M6 6l12 12M18 6L6 18" /></Stroke>
);
export const MoreIcon = ({ size = 22, color = '#767676' }: IconProps): React.JSX.Element => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color} accessible={false}>
    <Circle cx={5} cy={12} r={2} /><Circle cx={12} cy={12} r={2} /><Circle cx={19} cy={12} r={2} />
  </Svg>
);
export const FlagIcon = ({ size = 22, color = '#44633f' }: IconProps): React.JSX.Element => (
  <Stroke size={size} color={color}><Path d="M5 21V4" /><Path d="M5 4h12l-2.5 4L17 12H5" /></Stroke>
);
export const HangerIcon = ({ size = 22, color = '#44633f' }: IconProps): React.JSX.Element => (
  <Stroke size={size} color={color}>
    <Circle cx={12} cy={5.5} r={2} />
    <Path d="M12 7.5V10" />
    <Path d="M12 10 3.6 16.2a1.6 1.6 0 0 0 1 2.9h14.8a1.6 1.6 0 0 0 1-2.9L12 10" />
  </Stroke>
);
export const LifebuoyIcon = ({ size = 20, color = '#4b4b4b' }: IconProps): React.JSX.Element => (
  <Stroke size={size} color={color}>
    <Circle cx={12} cy={12} r={9} />
    <Circle cx={12} cy={12} r={3.5} />
    <Path d="M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9" />
  </Stroke>
);

/** Weekly milestone star: `on` = claimed, `ready` = reached but unclaimed */
export const StarIcon = ({ size = 22, on, ready }: IconProps & { on?: boolean; ready?: boolean }): React.JSX.Element => (
  <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
    <Path
      d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2 6.4 20.2l1.1-6.3L2.9 9.5l6.3-.9Z"
      fill={on ? '#f5b942' : ready ? '#fff4d8' : '#ececec'}
      stroke={on ? '#e0951c' : ready ? '#f5b942' : '#d6d6d6'}
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
  </Svg>
);
```

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit -p . 2>&1 | grep -E 'happy-home'`
Expected: no output.
Run: `npx oxlint src/components/ui/happy-home`
Expected: no errors.

- [ ] **Step 5: Commit** (only if the user has asked for commits)

```bash
git add global.css src/components/ui/happy-home/homeColors.ts src/components/ui/happy-home/homeIcons.tsx
git commit -m "feat(home): add the Energy and Trail colour tokens, lift shadow and icon set" -- global.css src/components/ui/happy-home/homeColors.ts src/components/ui/happy-home/homeIcons.tsx
```

---

## Task 2: One sheet primitive for every Home sheet

**Files:**
- Create: `src/components/ui/happy-home/HomeSheet.tsx`
- Modify: `src/domains/home/ui/presentation/views/HelpSheet.tsx` (drop its own title)
- Modify: `src/domains/home/ui/containers/HelpRowWithSheet.tsx` (`HelpSheetModal` uses `HomeSheet`; seven call sites pick it up)
- Modify: `src/domains/home/ui/containers/HomeContainer.tsx` (replace the inline help Modal with `HelpSheetModal`)

**Interfaces:**
- Consumes: `HOME_COLORS`, `CloseIcon` (Task 1).
- Produces: `HomeSheet({ visible: boolean; title: string; onClose: () => void; tall?: boolean; children: ReactNode })`. Used by Tasks 7, 8, 9, 10 and the help sheet.

`home.html` `.sheet`: scrim `rgba(0,0,0,.4)` fading in 200 ms; sheet rises 300 ms on `cubic-bezier(.32,.72,0,1)`; max height 82 percent (`.tall` 94 percent); padding 24 / 16 / 24 + safe-bottom; radius 24 on top; title 24 pt bold, line 1.15, right padding 44; X close at top 12, right 12, 44 pt circle on `surface-2`. The whole sheet scrolls, X included.

- [ ] **Step 1: Create `HomeSheet.tsx`**

```tsx
// home.html's one `.sheet`: scrim, rise, title and X close, shared by every Home sheet (Help, Check-in, Calm, Today
// editing, Trail map, Bamboo ledger). The X lives inside the scrolling content, as in the prototype.
import React from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { Easing, FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { HOME_COLORS } from './homeColors';
import { CloseIcon } from './homeIcons';

const RISE = Easing.bezier(0.32, 0.72, 0, 1); // --ease

export interface HomeSheetProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  /** `.sheet.tall`: 94 percent of the screen instead of 82 */
  tall?: boolean;
  children: React.ReactNode;
}

export function HomeSheet({ visible, title, onClose, tall = false, children }: HomeSheetProps): React.JSX.Element {
  const reduced = useReducedMotion();
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <View className="flex-1 justify-end">
        <Animated.View
          entering={reduced ? undefined : FadeIn.duration(200)}
          className="absolute inset-0"
          style={{ backgroundColor: HOME_COLORS.scrim }}
        >
          <Pressable accessibilityRole="button" accessibilityLabel="Close" className="flex-1" onPress={onClose} />
        </Animated.View>
        <Animated.View
          entering={reduced ? undefined : SlideInDown.duration(300).easing(RISE)}
          accessibilityViewIsModal
          className="rounded-t-3xl bg-happy-bg"
          style={{ maxHeight: tall ? '94%' : '82%' }}
        >
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" bounces={false}>
            <View style={{ paddingTop: 24, paddingHorizontal: 16, paddingBottom: 24 + bottom }}>
              <Text accessibilityRole="header" className="pr-11 text-t-h font-bold text-happy-label" style={{ lineHeight: 28, letterSpacing: -0.24 }}>
                {title}
              </Text>
              {children}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              className="absolute right-3 top-3 h-11 w-11 items-center justify-center rounded-full bg-happy-surface-2"
            >
              <CloseIcon />
            </Pressable>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}
```

- [ ] **Step 2: Make `HelpSheet` body-only**

In `src/domains/home/ui/presentation/views/HelpSheet.tsx` replace

```tsx
    <View className="px-1">
      <Text className="text-t-h font-bold leading-tight text-happy-label">Need to talk to someone?</Text>
      <Text className="text-t-body text-happy-label-2 mt-2 mb-4">
```

with

```tsx
    <View>
      <Text className="text-t-body font-medium text-happy-label-2 mt-2 mb-4">
```

- [ ] **Step 3: Move `HelpSheetModal` onto `HomeSheet`**

`HelpSheetModal` is shared by seven call sites (`ExercisesTabHeader`, `ABCSummaryStep`, `abcFeelingStep`, `abcWritingStep`, `baHelp`, and through `HelpRowWithSheet` the Exercises, Insights and Timeline screens), so this one edit restyles the help sheet everywhere, which is the intent (every prototype tab shares one `.sheet`). The file's second export, `HelpRowWithSheet`, is unchanged.

In `src/domains/home/ui/containers/HelpRowWithSheet.tsx` replace the imports and the `HelpSheetModal` function (lines 4 to 18) with:

```tsx
import React, { useState } from 'react';
import { Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { HomeSheet } from '@/src/components/ui/happy-home/HomeSheet';
import { Text } from '@/src/components/ui/Text';
import { HelpSheet } from '../presentation/views/HelpSheet';

export function HelpSheetModal({ visible, onClose }: { visible: boolean; onClose: () => void }): React.JSX.Element {
  return (
    <HomeSheet visible={visible} title="Need to talk to someone?" onClose={onClose}>
      <HelpSheet />
    </HomeSheet>
  );
}
```

(`View` and `Modal` are no longer imported; `Pressable`, `Feather`, `Text`, `useState` stay because `HelpRowWithSheet` below still uses them.)

- [ ] **Step 4: Use it in `HomeContainer`**

In `HomeContainer.tsx`: change the import line `import { View, ScrollView, Text, Pressable, Modal } from 'react-native';` to `import { View, ScrollView, Text, Pressable } from 'react-native';`; remove `import { HelpSheet } from '../presentation/views/HelpSheet';`; add `import { HelpSheetModal } from './HelpRowWithSheet';`; and replace the block

```tsx
      <Modal visible={helpOpen} transparent animationType="slide" onRequestClose={() => setHelpOpen(false)}>
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-happy-bg rounded-t-3xl p-5 pb-8">
            <HelpSheet />
          </View>
        </View>
      </Modal>
```

with

```tsx
      <HelpSheetModal visible={helpOpen} onClose={() => setHelpOpen(false)} />
```

- [ ] **Step 5: Verify**

Run: `npx tsc --noEmit -p . 2>&1 | grep -E 'happy-home|HomeContainer|HelpSheet|HelpRowWithSheet'` Expected: no output.
Run: `npx oxlint src/components/ui/happy-home src/domains/home` Expected: no errors.
Parity (iPhone 14 simulator vs HTML): tap "Need to talk to someone now?" on both. Compare the sheet: scrim darkness, 24 pt radius, 24 pt title, the X at top-right, the three rows. Confirm the sheet rises (not slides with the scrim) and that VoiceOver reads "Close" for the X and the scrim. Review Focus 2 and 5: set Dynamic Type to the largest accessibility size and confirm the sheet scrolls; on an iPhone with a home indicator the last line clears it.

- [ ] **Step 6: Commit** (only if asked)

```bash
git add src/components/ui/happy-home/HomeSheet.tsx src/domains/home/ui/presentation/views/HelpSheet.tsx src/domains/home/ui/containers/HelpRowWithSheet.tsx src/domains/home/ui/containers/HomeContainer.tsx
git commit -m "feat(home): one sheet primitive with the prototype's scrim, rise and X close" -- src/components/ui/happy-home/HomeSheet.tsx src/domains/home/ui/presentation/views/HelpSheet.tsx src/domains/home/ui/containers/HelpRowWithSheet.tsx src/domains/home/ui/containers/HomeContainer.tsx
```

---

## Task 3: The Quests view and its route

`home.html` `.questv`: a full-screen view on `surface-2` with a sticky tint bar (back chevron, "Quests" 20 pt extra-bold), then three sections of white 24 pt cards: **Daily Quests** (three, "New ones at midnight"), **Weekly Milestones** (six areas with three stars each, "Resets Monday"), **Special Quests** (five, "Once each", each with a collapsible Hint). Claim buttons turn a finished quest into "✓ Claimed". This task builds the view over a fixture; Phase 2 swaps the fixture for the activity log and the claim for the ledger.

**Files:**
- Create: `src/domains/home/data/questsFixture.ts`, `src/domains/home/data/useQuests.ts`
- Create: `src/domains/home/ui/presentation/views/QuestRow.tsx`, `src/domains/home/ui/presentation/views/QuestsView.tsx`
- Create: `app/tabs/screens/(gamification)/quests.tsx`
- Modify: `app/tabs/screens/(gamification)/_layout.tsx`, `src/domains/companion/index.ts`

**Interfaces:**
- Consumes: `HOME_COLORS`, `StarIcon`, `BackIcon` (Task 1); `BambooIcon` (exported from the Companion index in Step 1).
- Produces: `QuestItem`, `QUESTS`, `STEPS`, `targetOf`, `claimKeyOf` (questsFixture); `useQuests(): { items: readonly QuestItem[]; isClaimed(key): boolean; claim(key): void; claimable: number }` (shared across screens, so the Home flag dot and this view agree); `QuestsView({ onBack })`.

- [ ] **Step 1: Export `BambooIcon` from the Companion index**

In `src/domains/companion/index.ts` add one line after the `REGIONS` export:

```ts
export { BambooIcon } from './ui/BambooChip';
```

- [ ] **Step 2: Create `questsFixture.ts`**

```ts
// UI-phase stand-in for home.html's DQ / AREAS / SQ tables (Quests, AD-C19). Progress here is a fixed sample; Phase 2
// replaces `QUESTS` with definitions computed over the activity log, and `claim` with a ledger write.
export type QuestSection = 'daily' | 'weekly' | 'special';

export interface QuestItem {
  key: string;
  section: QuestSection;
  emoji: string;
  title: string;
  /** daily and special: progress toward `target`; weekly rows use `days` and the 2 / 4 / 6 steps instead */
  n: number;
  target: number;
  reward: number;
  hint?: string;
  days?: number;
}

/** weekly milestone steps, in days this week */
export const STEPS = [2, 4, 6] as const;

export const QUESTS: readonly QuestItem[] = [
  { key: 'quest:dq-checkin:day', section: 'daily', emoji: '🙂', title: 'Check in once', n: 1, target: 1, reward: 10 },
  { key: 'quest:dq-catch:day', section: 'daily', emoji: '💭', title: 'Catch a thought', n: 0, target: 1, reward: 10 },
  { key: 'quest:dq-journal:day', section: 'daily', emoji: '📓', title: 'Write in your journal', n: 0, target: 1, reward: 10 },
  { key: 'quest:wk-Feel', section: 'weekly', emoji: '🙂', title: 'Feel', n: 0, target: 6, reward: 15, days: 3 },
  { key: 'quest:wk-Reflect', section: 'weekly', emoji: '📓', title: 'Reflect', n: 0, target: 6, reward: 15, days: 1 },
  { key: 'quest:wk-Think', section: 'weekly', emoji: '💭', title: 'Think', n: 0, target: 6, reward: 15, days: 0 },
  { key: 'quest:wk-Calm', section: 'weekly', emoji: '🍃', title: 'Calm', n: 0, target: 6, reward: 15, days: 0 },
  { key: 'quest:wk-Habits', section: 'weekly', emoji: '💧', title: 'Habits', n: 0, target: 6, reward: 15, days: 0 },
  { key: 'quest:wk-Grow', section: 'weekly', emoji: '🌱', title: 'Grow', n: 0, target: 6, reward: 15, days: 0 },
  { key: 'quest:sq-adv:all', section: 'special', emoji: '🎒', title: 'Send Happi on an Adventure', n: 0, target: 1, reward: 100, hint: 'Fill the Energy bar, then tap Off you go.' },
  { key: 'quest:sq-little:all', section: 'special', emoji: '🐼', title: 'Grow into a Little panda', n: 0, target: 7, reward: 150, hint: 'Comes after 7 Adventures.' },
  { key: 'quest:sq-dress:all', section: 'special', emoji: '🎀', title: 'Own three things in the Wardrobe', n: 0, target: 3, reward: 50, hint: 'Buy them with Bamboo or find them on Adventures.' },
  { key: 'quest:sq-days:all', section: 'special', emoji: '📅', title: 'Show up on 7 different days', n: 1, target: 7, reward: 100, hint: 'Any activity counts. The days don’t need to be in a row.' },
  { key: 'quest:sq-kinds:all', section: 'special', emoji: '🌈', title: 'Try 5 kinds of practice', n: 1, target: 5, reward: 80, hint: 'Check in, journal, catch a thought, an exercise, calm, a habit or a lesson.' },
];

/** a weekly row shows its next reachable step: the first reached and unclaimed one, else the first not yet reached (home.html `next || top`) */
export function targetOf(q: QuestItem, isClaimed: (key: string) => boolean): number {
  if (q.section !== 'weekly') return q.target;
  const days = q.days ?? 0;
  return STEPS.find((s) => days >= s && !isClaimed(`${q.key}:${s}`)) ?? STEPS.find((s) => days < s) ?? 6;
}

export const claimKeyOf = (q: QuestItem, target: number): string => (q.section === 'weekly' ? `${q.key}:${target}` : q.key);
export const progressOf = (q: QuestItem): number => (q.section === 'weekly' ? q.days ?? 0 : q.n);
```

- [ ] **Step 3: Create `useQuests.ts`**

```ts
// One in-memory claim set shared by every screen that reads it, so the Home flag's dot and the Quests view agree.
// ponytail: resets with the app; Phase 2 replaces `claim` with the ledger-backed claim and the set with the ledger.
import { useSyncExternalStore } from 'react';
import { claimKeyOf, progressOf, QUESTS, targetOf, type QuestItem } from './questsFixture';

const claimed = new Set<string>();
const listeners = new Set<() => void>();
let version = 0;
const subscribe = (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const getVersion = (): number => version;
const isClaimed = (key: string): boolean => claimed.has(key);
const claim = (key: string): void => { claimed.add(key); version += 1; listeners.forEach((l) => l()); };

export interface QuestsState {
  items: readonly QuestItem[];
  isClaimed: (key: string) => boolean;
  claim: (key: string) => void;
  /** how many rows are finished and unclaimed: the Home flag's dot */
  claimable: number;
}

export function useQuests(): QuestsState {
  useSyncExternalStore(subscribe, getVersion);
  const claimable = QUESTS.filter((q) => {
    const target = targetOf(q, isClaimed);
    return progressOf(q) >= target && !isClaimed(claimKeyOf(q, target));
  }).length;
  return { items: QUESTS, isClaimed, claim, claimable };
}
```

- [ ] **Step 4: Create `QuestRow.tsx`**

```tsx
// One `.q` row of the Quests view: emoji tile, title with a progress bar (daily, special) or three stars (weekly), and
// at the end a reward pill, a Claim button or "✓ Claimed". Copy and sizes from home.html `.q`.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { HOME_COLORS } from '@/src/components/ui/happy-home/homeColors';
import { StarIcon } from '@/src/components/ui/happy-home/homeIcons';
import { BambooIcon } from '@/src/domains/companion';
import { claimKeyOf, progressOf, STEPS, targetOf, type QuestItem } from '../../../data/questsFixture';

export interface QuestRowProps {
  item: QuestItem;
  isClaimed: (key: string) => boolean;
  onClaim: (key: string) => void;
  last: boolean;
}

function Hint({ text }: { text: string }): React.JSX.Element {
  const [open, setOpen] = useState(false);
  return (
    <View className="mt-1">
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen((o) => !o)} className="min-h-6 justify-center">
        <Text className="text-t-foot font-bold text-happy-accent">Hint</Text>
      </Pressable>
      {open && <Text className="text-t-foot text-happy-label-2">{text}</Text>}
    </View>
  );
}

export function QuestRow({ item, isClaimed, onClaim, last }: QuestRowProps): React.JSX.Element {
  const target = targetOf(item, isClaimed);
  const key = claimKeyOf(item, target);
  const n = progressOf(item);
  const met = n >= target;
  const got = isClaimed(key);
  const weekly = item.section === 'weekly';
  const fill = Math.min(1, n / target);
  return (
    <View
      className="flex-row items-center gap-3 py-3"
      style={{ borderBottomWidth: last ? 0 : 2, borderBottomColor: '#e5e5e5', opacity: got ? 0.6 : 1 }}
    >
      <View className="h-11 w-11 items-center justify-center rounded-[14px] bg-happy-tint">
        <Text style={{ fontSize: 24, lineHeight: 30 }}>{item.emoji}</Text>
      </View>
      <View className="min-w-0 flex-1">
        <Text className="text-t-sub font-extrabold text-happy-label" style={{ lineHeight: 19 }}>{item.title}</Text>
        {weekly ? (
          <>
            <View className="mt-1.5 flex-row gap-1">
              {STEPS.map((s) => <StarIcon key={s} on={isClaimed(`${item.key}:${s}`)} ready={n >= s} />)}
            </View>
            <Text className="mt-1 text-t-foot font-semibold text-happy-label-3">{n} of 6 days this week</Text>
          </>
        ) : (
          <>
            <View
              accessible
              accessibilityRole="image"
              accessibilityLabel={`${Math.min(n, target)} of ${target}`}
              className="mt-1.5 h-2.5 overflow-hidden rounded-pill bg-happy-surface-2"
            >
              <View className="h-full rounded-pill" style={{ width: `${fill * 100}%`, backgroundColor: met ? HOME_COLORS.leaf : HOME_COLORS.energy }} />
            </View>
            {item.section === 'special' && item.hint ? <Hint text={item.hint} /> : (
              <Text className="mt-1 text-t-foot font-semibold text-happy-label-3">{Math.min(n, target)} / {target}</Text>
            )}
          </>
        )}
      </View>
      {got ? (
        <Text className="text-t-foot font-extrabold text-happy-accent">✓ Claimed</Text>
      ) : met ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Claim ${item.reward} Bamboo for ${item.title}`}
          onPress={() => onClaim(key)}
          className="min-h-10 flex-row items-center gap-1 rounded-pill bg-happy-ink pl-2.5 pr-3"
          style={{ borderBottomWidth: 3, borderBottomColor: HOME_COLORS.inkRim }}
        >
          <BambooIcon size={16} />
          <Text className="text-t-foot font-extrabold text-white">Claim {item.reward}</Text>
        </Pressable>
      ) : (
        <View accessible accessibilityLabel={`${item.reward} Bamboo`} className="flex-row items-center gap-1 rounded-pill bg-happy-surface-2 py-1.5 pl-1.5 pr-2.5">
          <BambooIcon size={16} />
          <Text className="text-t-foot font-extrabold text-happy-label-2">{item.reward}</Text>
        </View>
      )}
    </View>
  );
}
```

- [ ] **Step 5: Create `QuestsView.tsx`**

```tsx
// home.html `.questv`: a sticky tint bar (back, "Quests"), then Daily Quests, Weekly Milestones and Special Quests as
// white cards on a soft ground, and the "never counts days in a row" footnote.
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackIcon } from '@/src/components/ui/happy-home/homeIcons';
import { useQuests } from '../../../data/useQuests';
import type { QuestSection } from '../../../data/questsFixture';
import { QuestRow } from './QuestRow';

const SECTIONS: ReadonlyArray<{ id: QuestSection; title: string; note: string }> = [
  { id: 'daily', title: 'Daily Quests', note: 'New ones at midnight' },
  { id: 'weekly', title: 'Weekly Milestones', note: 'Resets Monday' },
  { id: 'special', title: 'Special Quests', note: 'Once each' },
];

export function QuestsView({ onBack }: { onBack: () => void }): React.JSX.Element {
  const { top, bottom } = useSafeAreaInsets();
  const { items, isClaimed, claim } = useQuests();
  return (
    <ScrollView className="flex-1 bg-happy-surface-2" stickyHeaderIndices={[0]} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 + bottom }}>
      <View className="min-h-14 flex-row items-center bg-happy-tint pl-2" style={{ paddingTop: top }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={onBack} className="h-11 w-11 items-center justify-center rounded-full active:bg-happy-sep">
          <BackIcon />
        </Pressable>
        <Text accessibilityRole="header" className="text-t-lead font-extrabold text-happy-label">Quests</Text>
      </View>
      <View className="px-4">
        {SECTIONS.map((s) => {
          const rows = items.filter((q) => q.section === s.id);
          return (
            <View key={s.id} className="mt-4">
              <View className="mb-2 flex-row items-baseline justify-between px-1">
                <Text className="text-t-lead font-extrabold text-happy-label">{s.title}</Text>
                <Text className="text-t-foot font-semibold text-happy-label-3">{s.note}</Text>
              </View>
              <View className="rounded-3xl bg-happy-bg px-4 py-1">
                {rows.map((q, i) => <QuestRow key={q.key} item={q} isClaimed={isClaimed} onClaim={claim} last={i === rows.length - 1} />)}
              </View>
            </View>
          );
        })}
        <Text className="mt-3 text-t-foot text-happy-label-3">
          Finished a quest but forgot to claim it? Happi adds it for you when the day or week ends. Quests never count days in a row.
        </Text>
      </View>
    </ScrollView>
  );
}
```

- [ ] **Step 6: Create the route and register it**

`app/tabs/screens/(gamification)/quests.tsx`:

```tsx
import { useRouter } from 'expo-router';
import { QuestsView } from '@/src/domains/home/ui/presentation/views/QuestsView';

export default function QuestsRoute() {
  const router = useRouter();
  return <QuestsView onBack={() => router.back()} />;
}
```

In `app/tabs/screens/(gamification)/_layout.tsx`, add inside the `<Stack>` after the `challenges` screen:

```tsx
      <Stack.Screen
        name="quests"
        options={{
          headerShown: false,
          freezeOnBlur: true,
          animation: "slide_from_right",
        }}
      />
```

- [ ] **Step 7: Verify**

Run: `npx tsc --noEmit -p . 2>&1 | grep -E 'Quest|quests|gamification|companion/index'` Expected: no output.
Run: `npx oxlint src/domains/home app/tabs/screens` Expected: no errors.
Parity: temporarily open the route from the Settings dev section or `npx uri-scheme open "<scheme>://tabs/screens/quests" --ios`. Compare with the HTML Quests view (tap the flag): bar height 56 plus safe area, section titles 20 pt, card radius 24, row dividers 2 pt, the claim button's 3 pt rim, "✓ Claimed" after tapping Claim, stars filled or pale, Hint toggling. Review Focus 4: a weekly row at 6 of 6 with every star claimed shows "✓ Claimed" and no Claim button.

- [ ] **Step 8: Commit** (only if asked)

```bash
git add src/domains/home/data/questsFixture.ts src/domains/home/data/useQuests.ts src/domains/home/ui/presentation/views/QuestRow.tsx src/domains/home/ui/presentation/views/QuestsView.tsx "app/tabs/screens/(gamification)/quests.tsx" "app/tabs/screens/(gamification)/_layout.tsx" src/domains/companion/index.ts
git commit -m "feat(home): add the Quests view over a fixture, with its route" -- src/domains/home/data/questsFixture.ts src/domains/home/data/useQuests.ts src/domains/home/ui/presentation/views/QuestRow.tsx src/domains/home/ui/presentation/views/QuestsView.tsx "app/tabs/screens/(gamification)/quests.tsx" "app/tabs/screens/(gamification)/_layout.tsx" src/domains/companion/index.ts
```

---

## Task 4: Header chips, exactly

`home.html` header actions (right-aligned): count chip, Bamboo chip, Quests flag, hanger, help, account. Per D1 the native toolbar keeps help and account (plus the app's Record and Settings); this task makes the four chips in the row under it match: **count** = 32 pt pill on `tint`, ring plus number in accent, **Bamboo** = icon plus the number only (no word) on a white pill with a 1 pt ring, **Quests** = 22 pt flag in a 44 pt target with a 10 pt red dot (`#e8553e`, 2 pt white ring) while anything is claimable, **hanger** = the bare 22 pt hanger glyph, no filled circle. Glyphs turn white at night.

**Files:**
- Modify: `src/domains/companion/ui/BambooChip.tsx`, `src/domains/companion/ui/DenHero.tsx`
- Modify: `src/domains/home/ui/presentation/components/HomeCountChip.tsx`
- Create: `src/domains/home/ui/presentation/components/HangerButton.tsx`, `.../QuestsButton.tsx`
- Modify: `src/domains/home/ui/containers/HomeContainer.tsx`

**Interfaces:**
- Consumes: `HangerIcon`, `FlagIcon` (Task 1); `useQuests().claimable` (Task 3).
- Produces: `DenHero` gains `leading?: ReactNode` (rendered first in the chip row); `HomeCountChip` gains `look?: 'scene' | 'tint'`; `HangerButton({ onPress; night })`; `QuestsButton({ onPress; night; claimable })`.

- [ ] **Step 1: Bamboo chip shows the number only**

In `BambooChip.tsx` replace the accessibility props and the label:

```tsx
      accessibilityLabel={`${bamboo} Bamboo`}
      accessibilityHint="Opens your Bamboo history"
```

with

```tsx
      accessibilityLabel={`Bamboo ${bamboo}. Open history`}
```

and replace

```tsx
        <Text className="text-t-foot font-extrabold text-happy-label" style={{ fontVariant: ['tabular-nums'] }}>
          {bamboo} Bamboo
        </Text>
```

with

```tsx
        <Text className="text-t-foot font-extrabold text-happy-accent" style={{ fontVariant: ['tabular-nums'] }}>
          {bamboo}
        </Text>
```

Also update the comment above the component: remove "the label uses `happy-label`, which swaps in dark appearance, so it keeps 4.5:1" (accent `#44633f` on white is about 7:1).

- [ ] **Step 2: Add the tint look to `HomeCountChip`**

In `HomeCountChip.tsx` replace

```tsx
const LOOK = {
  day: { chip: 'bg-white/95 border-black/[0.06]', track: '#e4eee0', value: '#44633f' },
  night: { chip: 'bg-[#1b2b1b]/90 border-white/10', track: '#2e432e', value: '#8cb886' },
} as const;

export interface HomeCountChipProps {
  night: boolean;
  lifetimeCount: number;
  weeklyCount: number;
}

export function HomeCountChip({ night, lifetimeCount, weeklyCount }: HomeCountChipProps): React.JSX.Element {
  const look = LOOK[night ? 'night' : 'day'];
  return (
    <View className={`flex-row items-center gap-1.5 h-8 px-3 rounded-pill border shadow-sm ${look.chip}`}>
```

with

```tsx
const LOOK = {
  day: { chip: 'border bg-white/95 border-black/[0.06] shadow-sm', track: '#e4eee0', value: '#44633f' },
  night: { chip: 'border bg-[#1b2b1b]/90 border-white/10 shadow-sm', track: '#2e432e', value: '#8cb886' },
  // the Den hero (home.html `.count`): a flat tint pill, the same at every time of day
  tint: { chip: 'bg-happy-tint', track: '#e4eee0', value: '#44633f' },
} as const;

export interface HomeCountChipProps {
  night: boolean;
  lifetimeCount: number;
  weeklyCount: number;
  look?: 'scene' | 'tint';
}

export function HomeCountChip({ night, lifetimeCount, weeklyCount, look: variant = 'scene' }: HomeCountChipProps): React.JSX.Element {
  const look = LOOK[variant === 'tint' ? 'tint' : night ? 'night' : 'day'];
  return (
    <View className={`flex-row items-center gap-1.5 h-8 px-3 rounded-pill ${look.chip}`}>
```

- [ ] **Step 3: Create `HangerButton.tsx` and `QuestsButton.tsx`**

`src/domains/home/ui/presentation/components/HangerButton.tsx`:

```tsx
// The Wardrobe's entry point (story 7.2), drawn as home.html's `#hang`: the bare hanger glyph in a 44 pt target.
// Home composes it so Companion code never imports another domain.
import React from 'react';
import { Pressable } from 'react-native';
import { HangerIcon } from '@/src/components/ui/happy-home/homeIcons';

export function HangerButton({ onPress, night }: { onPress: () => void; night: boolean }): React.JSX.Element {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Wardrobe"
      accessibilityHint="Dress Happi"
      className="h-11 w-11 items-center justify-center rounded-full active:bg-happy-tint"
    >
      <HangerIcon color={night ? '#ffffff' : '#44633f'} />
    </Pressable>
  );
}
```

`src/domains/home/ui/presentation/components/QuestsButton.tsx`:

```tsx
// home.html `#qst`: the Quests flag, with a red dot while a reward is waiting to be claimed.
import React from 'react';
import { Pressable, View } from 'react-native';
import { HOME_COLORS } from '@/src/components/ui/happy-home/homeColors';
import { FlagIcon } from '@/src/components/ui/happy-home/homeIcons';

export interface QuestsButtonProps { onPress: () => void; night: boolean; claimable: number }

export function QuestsButton({ onPress, night, claimable }: QuestsButtonProps): React.JSX.Element {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={claimable ? `Quests, ${claimable} to claim` : 'Quests'}
      className="h-11 w-11 items-center justify-center rounded-full active:bg-happy-tint"
    >
      <FlagIcon color={night ? '#ffffff' : '#44633f'} />
      {claimable > 0 && (
        <View
          className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: HOME_COLORS.questDot, boxShadow: '0 0 0 2px #ffffff' }}
        />
      )}
    </Pressable>
  );
}
```

- [ ] **Step 4: Let `DenHero` render a leading chip**

In `DenHero.tsx` replace

```tsx
function ChipRow({ snapshot, children }: { snapshot: CompanionSnapshot | null; children: React.ReactNode }): React.JSX.Element {
  return (
    <View className="absolute left-4 top-[98px] z-10 h-11 flex-row items-center gap-2">
      {children}
      {snapshot ? <BambooEntry bamboo={snapshot.bamboo} /> : null}
    </View>
  );
}
```

with

```tsx
function ChipRow({ snapshot, leading, children }: { snapshot: CompanionSnapshot | null; leading?: React.ReactNode; children: React.ReactNode }): React.JSX.Element {
  return (
    <View className="absolute left-4 top-[98px] z-10 h-11 flex-row items-center gap-2">
      {leading}
      {snapshot ? <BambooEntry bamboo={snapshot.bamboo} /> : null}
      {children}
    </View>
  );
}
```

then in `DenHeroProps` add after `happiMounted: boolean;`:

```tsx
  /** the first chip in the row, before Bamboo (the lifetime-count chip) */
  leading?: React.ReactNode;
```

and change the signature `export function DenHero({ snapshot, slot, say, poseOverride, happiMounted, children }: DenHeroProps)` to include `leading`, and `<ChipRow snapshot={snapshot}>{children}</ChipRow>` to `<ChipRow snapshot={snapshot} leading={leading}>{children}</ChipRow>`.

- [ ] **Step 5: Wire `HomeContainer`**

In `HomeContainer.tsx`: remove `import { Shirt } from 'lucide-react-native';`; add

```tsx
import { useQuests } from '../../data/useQuests';
import { HangerButton } from '../presentation/components/HangerButton';
import { QuestsButton } from '../presentation/components/QuestsButton';
```

delete the whole local `HangerButton` function and its comment (the block starting `// the hanger (story 7.2)`); add inside `HomeContainer` next to the other handlers:

```tsx
  const { claimable } = useQuests();
  const handleQuestsPress = useCallback(() => router.push('/tabs/screens/quests'), []);
```

and replace the `DenHero` element's children:

```tsx
          <DenHero
            snapshot={companion.snapshot}
            slot={slot}
            say={say}
            poseOverride={poseOverride}
            happiMounted={!helpOpen && companion.settled}
            leading={lifetimeCount > 0 ? <HomeCountChip look="tint" night={night} lifetimeCount={lifetimeCount} weeklyCount={weeklyCount} /> : null}
          >
            <QuestsButton night={night} claimable={claimable} onPress={handleQuestsPress} />
            <HangerButton night={night} onPress={handleWardrobePress} />
          </DenHero>
```

- [ ] **Step 6: Verify**

Run: `npx tsc --noEmit -p . 2>&1 | grep -E 'DenHero|BambooChip|HomeCountChip|HangerButton|QuestsButton|HomeContainer'` Expected: no output.
Run: `npx oxlint src/domains/home src/domains/companion/ui` Expected: no errors.
Parity: chip row at all four slots (`?slot=`; in the app set the device clock or the dev slot control). Compare chip heights (32), padding, the number-only Bamboo chip, the Quests dot (visible because the Task 3 fixture has a claimable daily quest), the bare hanger. Night: flag and hanger glyphs white. Tap each: Bamboo opens the ledger, flag opens Quests, hanger opens the Wardrobe. Review Focus 5: VoiceOver reads "Quests, 1 to claim".

- [ ] **Step 7: Commit** (only if asked)

```bash
git add src/domains/companion/ui/BambooChip.tsx src/domains/companion/ui/DenHero.tsx src/domains/home/ui/presentation/components/HomeCountChip.tsx src/domains/home/ui/presentation/components/HangerButton.tsx src/domains/home/ui/presentation/components/QuestsButton.tsx src/domains/home/ui/containers/HomeContainer.tsx
git commit -m "feat(home): match the header chips and add the Quests flag" -- src/domains/companion/ui/BambooChip.tsx src/domains/companion/ui/DenHero.tsx src/domains/home/ui/presentation/components/HomeCountChip.tsx src/domains/home/ui/presentation/components/HangerButton.tsx src/domains/home/ui/presentation/components/QuestsButton.tsx src/domains/home/ui/containers/HomeContainer.tsx
```

---

## Task 5: The speech bubble hangs over Happi's head

`home.html` `.say` + `placeSay()`: a white bubble (max 220 pt, padding 10 / 14 / 11, radius 18, 2 pt ring at 8 percent ink with a 4 pt bottom edge, Fredoka 15 pt) centred over Happi's head, clamped 12 pt from both sides, never above the header band, with an 11 pt tail pointing down at her. It pops in (scale .8 to 1, 450 ms on the spring) after .9 s the first time, and instantly on later lines (a mood answer, the trip's line). Today's `SayBubble` is a fixed 148 pt box at the right edge with no tail.

**Files:**
- Create: `src/domains/companion/ui/sayPlacement.ts`
- Modify: `src/domains/companion/ui/SayBubble.tsx` (rewrite), `LiveHappi.tsx`, `DenHero.tsx`

**Interfaces:**
- Produces: `SAY_HEADER_FLOOR`, `HEAD_TOP_AT`, `SayAnchor`, `placeSay(...)`, `headAnchor(box)`; `SayBubble({ say, headX, headTop, heroWidth })`.

- [ ] **Step 1: Create `sayPlacement.ts`**

```ts
// home.html `placeSay()`: centre the bubble over Happi's head, 12 pt in from each side, 16 pt above the head, never
// above the header band; the tail tip follows the head, kept 22 pt inside the bubble's ends.
export const SAY_HEADER_FLOOR = 146; // the native toolbar band (98) + the 44 pt chip row + 4, like home.html's `headFloor`
/** the head's top as a share of Happi's figure box. A calibration knob: tune it against home.html (Task 5, Step 5). */
export const HEAD_TOP_AT = 0.1;

export interface SayAnchor { headX: number; headTop: number; heroWidth: number }

export interface SayPlacement { left: number; top: number; tailX: number }

export function placeSay({ headX, headTop, heroWidth, bubbleWidth, bubbleHeight }: SayAnchor & { bubbleWidth: number; bubbleHeight: number }): SayPlacement {
  const left = Math.min(Math.max(headX - bubbleWidth / 2, 12), heroWidth - bubbleWidth - 12);
  const top = Math.max(SAY_HEADER_FLOOR, headTop - bubbleHeight - 16);
  const tailX = Math.min(Math.max(headX - left, 22), bubbleWidth - 22);
  return { left, top, tailX };
}

/** where the head is, from a figure box in hero points */
export const headAnchor = (box: { left: number; top: number; width: number; height: number }): Pick<SayAnchor, 'headX' | 'headTop'> => ({
  headX: box.left + box.width / 2,
  headTop: box.top + box.height * HEAD_TOP_AT,
});
```

- [ ] **Step 2: Rewrite `SayBubble.tsx`**

```tsx
// Happi's speech bubble (home.html `.say`), shared by the Den's Happi and the trail's. It hangs over her head with a tail
// pointing down at it, pops in after .9 s the first time and at once when the line changes (a mood answer, the trip's line).
import React, { useEffect, useRef, useState } from 'react';
import { Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { placeSay, type SayAnchor } from './sayPlacement';

const POP = Easing.bezier(0.34, 1.56, 0.64, 1); // --spring
const RING = 'rgba(20,36,20,0.08)';

export interface SayBubbleProps extends SayAnchor { say: string }

export function SayBubble({ say, headX, headTop, heroWidth }: SayBubbleProps): React.JSX.Element {
  const reduced = useReducedMotion();
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const shown = useSharedValue(reduced ? 1 : 0);
  const firstLine = useRef(true);

  useEffect(() => {
    const delay = firstLine.current ? 900 : 0;
    firstLine.current = false;
    if (reduced) { shown.value = 1; return; }
    shown.value = 0;
    shown.value = withDelay(delay, withTiming(1, { duration: 450, easing: POP }));
  }, [say, reduced, shown]);

  const onLayout = (e: LayoutChangeEvent): void => {
    const { width, height } = e.nativeEvent.layout;
    setSize((s) => (s && s.w === width && s.h === height ? s : { w: width, h: height }));
  };
  const place = size ? placeSay({ headX, headTop, heroWidth, bubbleWidth: size.w, bubbleHeight: size.h }) : null;
  const pop = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ scale: 0.8 + 0.2 * shown.value }] }));

  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: place?.left ?? 0, top: place?.top ?? 0, opacity: place ? 1 : 0 }}>
      <Animated.View style={[pop, { transformOrigin: `${place?.tailX ?? 26}px 100%` }]}>
        <View
          onLayout={onLayout}
          className="max-w-[220px] rounded-[18px] bg-white px-3.5 pb-[11px] pt-2.5"
          style={{ borderWidth: 2, borderBottomWidth: 4, borderColor: RING }}
        >
          <Text className="font-display text-t-sub text-happy-label" style={{ lineHeight: 19, letterSpacing: -0.075 }}>{say}</Text>
        </View>
        <View
          style={{
            position: 'absolute', left: (place?.tailX ?? 26) - 8.5, bottom: -8, width: 11, height: 11,
            backgroundColor: '#ffffff', borderColor: RING, borderRightWidth: 2, borderBottomWidth: 2,
            borderBottomRightRadius: 3, transform: [{ rotate: '45deg' }],
          }}
        />
      </Animated.View>
    </View>
  );
}
```

- [ ] **Step 3: Pass the anchor from both heroes**

In `LiveHappi.tsx` replace

```tsx
      {!!say && <SayBubble say={say} top={layout.height * 0.27} />}
```

with

```tsx
      {!!say && <SayBubble say={say} heroWidth={layout.width} {...headAnchor(layout.body)} />}
```

and add `import { headAnchor } from './sayPlacement';`.

In `DenHero.tsx`, in `AwayHero` replace

```tsx
      {!!line && <SayBubble say={line} top={layout.height * 0.27} />}
```

with

```tsx
      {!!line && <SayBubble say={line} heroWidth={layout.width} {...headAnchor({ left: box.left, top: box.top, width: box.size, height: box.size })} />}
```

add `const box = trailLayout(layout.width, layout.height);` as the first line of `AwayHero`'s body, and add `import { trailLayout } from './trailLayout';` and `import { headAnchor } from './sayPlacement';`.

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit -p . 2>&1 | grep -E 'SayBubble|sayPlacement|LiveHappi|DenHero'` Expected: no output.
Run: `npx oxlint src/domains/companion/ui` Expected: no errors.

- [ ] **Step 5: Calibrate `HEAD_TOP_AT` against the HTML**

With the HTML and the app in the same state (day slot, Happi idle, the line "Good to see you."), measure the vertical gap from the bubble's tail tip to the top of Happi's head in each. Adjust `HEAD_TOP_AT` in `sayPlacement.ts` until the two gaps match within 2 pt. Then check: tap a mood face (Companion: via the Check-in sheet once Task 9 lands; before that, the legacy card path is not shown) or change the line via the trip phase; the bubble replays with no delay; during Away the bubble sits over the walking Happi; a long line stays 12 pt inside both edges; Reduce Motion shows the bubble at once.

- [ ] **Step 6: Commit** (only if asked)

```bash
git add src/domains/companion/ui/sayPlacement.ts src/domains/companion/ui/SayBubble.tsx src/domains/companion/ui/LiveHappi.tsx src/domains/companion/ui/DenHero.tsx
git commit -m "feat(companion): hang the speech bubble over Happi's head with a tail" -- src/domains/companion/ui/sayPlacement.ts src/domains/companion/ui/SayBubble.tsx src/domains/companion/ui/LiveHappi.tsx src/domains/companion/ui/DenHero.tsx
```

---

## Task 6: The Energy and Adventure card, all five phases

`home.html` `.energy`: a white card, radius 24, padding 16, the two-layer lift shadow, floating 28 pt over the Den's lower edge. A heading row (34 pt tile, 15 pt extra-bold label), then per phase: **charging** a 16 pt striped bar; **ready** the "Today:" line and a full-width "Off you go" button, entering with a 450 ms pop; **away** a 56 x 42 thumb of the Region, "Exploring …", a clock pill, and a 44 pt rail with four legs, Happi's face riding its leading edge toward a gift; **back** a tint "find" tile and "Hear the story"; **returned** the trip summary. A Trail row (ten pips, label, chevron) closes every phase.

**Files:**
- Create: `src/domains/companion/ui/energy/MarchingStripes.tsx`, `EnergyBar.tsx`, `TripRail.tsx`
- Modify: `src/domains/companion/ui/EnergyAdventureCard.tsx` (rewrite), `src/domains/companion/ui/worlds/WorldThumb.tsx`, `src/domains/home/ui/containers/HomeContainer.tsx`

**Interfaces:**
- Consumes: `LIFT_SHADOW`, `HOME_COLORS`, `BoltIcon`, `FaceMark`, `GiftIcon`, `ChevronRight` (Task 1); `TRIP_MS` (`../data/adventureJobs`); `trailStopsFor`, `TRAIL_LENGTH`, `TrailStop` (`../data/trailJobs`).
- Produces: `EnergyBar({ value: number; label: string })` (value 0 to 1); `TripRail({ progress: number })` (0 to 1); `WorldThumb({ region; slot?; muted? })` (replaces the always-muted thumb).

- [ ] **Step 1: `MarchingStripes.tsx`**

```tsx
// The diagonal stripes of the Energy bar and the trip rail (home.html `.nbar i`, `.track .rail i`: -45deg 7/7 on a 19.8 pt
// tile, sliding one tile per 1.1 s on a linear loop so it never seams). A twin of hatch's MarchingStripes, kept apart on
// purpose (that one reads hatch's context). The slide is a transform on the UI thread; Reduce Motion shows it still.
import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';

const TILE = 19.8;
const WIDTH = 480; // wider than any card; the fill clips it
const HEIGHT = 16;
const XML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs><pattern id="s" width="${TILE}" height="${TILE}" patternUnits="userSpaceOnUse">
    <polygon points="0,0 9.9,0 0,9.9" fill="#fff" fill-opacity=".22"/>
    <polygon points="${TILE},0 ${TILE},9.9 9.9,${TILE} 0,${TILE}" fill="#fff" fill-opacity=".22"/>
  </pattern></defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#s)"/></svg>`;

export function MarchingStripes(): React.JSX.Element {
  const reduced = useReducedMotion();
  const x = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    x.value = withRepeat(withTiming(TILE, { duration: 1100, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(x);
  }, [reduced, x]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { left: -20, right: undefined, width: WIDTH }, style]}>
      <SvgXml xml={XML} width={WIDTH} height={HEIGHT} />
    </Animated.View>
  );
}
```

- [ ] **Step 2: `EnergyBar.tsx`**

```tsx
// home.html `.nbar`: a 16 pt pill on surface-2 with an inset shadow; the fill is the energy gradient with marching
// stripes and a 4 pt highlight, easing to its new width on the spring and giving the bar a scaleY bump (`.hit`).
import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { HOME_COLORS } from '@/src/components/ui/happy-home/homeColors';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { MarchingStripes } from './MarchingStripes';

const SPRING = Easing.bezier(0.34, 1.56, 0.64, 1);

export function EnergyBar({ value, label }: { value: number; label: string }): React.JSX.Element {
  const reduced = useReducedMotion();
  const fill = useSharedValue(value);
  const hit = useSharedValue(1);
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    fill.value = withTiming(value, { duration: reduced ? 0 : 700, easing: SPRING });
    if (!reduced) hit.value = withSequence(withTiming(1.25, { duration: 160 }), withTiming(1, { duration: 240 }));
  }, [value, reduced, fill, hit]);
  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));
  const barStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: hit.value }] }));
  return (
    <Animated.View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      className="mt-3 h-4 overflow-hidden rounded-pill bg-happy-surface-2"
      style={[{ boxShadow: 'inset 0 1px 2px rgba(20,36,20,0.08)' }, barStyle]}
    >
      <Animated.View className="absolute bottom-0 left-0 top-0 overflow-hidden rounded-pill" style={fillStyle}>
        <LinearGradient colors={[HOME_COLORS.energy, HOME_COLORS.energy2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
        <MarchingStripes />
        <View className="absolute left-2 right-2 top-[3px] h-1 rounded-[2px]" style={{ backgroundColor: 'rgba(255,255,255,0.4)' }} />
      </Animated.View>
    </Animated.View>
  );
}
```

- [ ] **Step 3: `TripRail.tsx`**

```tsx
// home.html `.track`: a 44 pt lane with a 14 pt rail, the filled stretch (green gradient, marching stripes) reaching Happi's
// face chip, four legs marked by 1.5 pt white ticks, and a gift at the far end. Happi strides (a 640 ms lift and tilt).
import React, { useEffect, useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { HOME_COLORS, LIFT_BOX_SHADOW } from '@/src/components/ui/happy-home/homeColors';
import { FaceMark, GiftIcon } from '@/src/components/ui/happy-home/homeIcons';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { MarchingStripes } from './MarchingStripes';

const CHIP = 44;

export function TripRail({ progress }: { progress: number }): React.JSX.Element {
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const p = useSharedValue(progress);
  const stride = useSharedValue(0);
  const span = Math.max(0, width - CHIP);

  useEffect(() => {
    p.value = withTiming(progress, { duration: reduced ? 0 : 1000, easing: Easing.linear });
  }, [progress, reduced, p]);
  useEffect(() => {
    if (reduced) return;
    stride.value = withRepeat(withTiming(1, { duration: 640, easing: Easing.inOut(Easing.ease) }), -1, true);
    return () => cancelAnimation(stride);
  }, [reduced, stride]);

  const meStyle = useAnimatedStyle(() => ({ left: span * p.value }));
  const fillStyle = useAnimatedStyle(() => ({ width: CHIP / 2 + span * p.value }));
  const strideStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -2 * stride.value }, { rotate: `${4 * stride.value}deg` }] }));

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Happi is on the way"
      className="mt-3 h-11"
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
    >
      <View className="absolute left-0 right-0 top-[15px] h-3.5 overflow-hidden rounded-pill" style={{ backgroundColor: HOME_COLORS.rail, boxShadow: 'inset 0 1px 2px rgba(20,36,20,0.08)' }}>
        <Animated.View className="absolute bottom-0 left-0 top-0 overflow-hidden rounded-pill" style={fillStyle}>
          <LinearGradient colors={[HOME_COLORS.railFrom, '#5f7f58']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
          <MarchingStripes />
        </Animated.View>
        {[1, 2, 3, 4].map((k) => (
          <View key={k} className="absolute bottom-0 top-0 bg-white" style={{ left: CHIP / 2 + (span * k) / 4 - 1.5, width: 1.5 }} />
        ))}
      </View>
      <View
        className="absolute right-0 top-0 h-11 w-11 items-center justify-center rounded-full bg-happy-tint"
        style={{ boxShadow: `inset 0 0 0 2px ${HOME_COLORS.railGoalRing}` }}
      >
        <GiftIcon />
      </View>
      <Animated.View
        className="absolute top-0 z-10 h-11 w-11 items-center justify-center rounded-full bg-white"
        style={[meStyle, { boxShadow: `0 0 0 3px ${HOME_COLORS.railMeRing}, ${LIFT_BOX_SHADOW}` }]}
      >
        <Animated.View style={strideStyle}><FaceMark /></Animated.View>
      </Animated.View>
    </View>
  );
}
```

- [ ] **Step 4: `WorldThumb` takes a slot and a muted flag**

Replace the whole of `src/domains/companion/ui/worlds/WorldThumb.tsx` with:

```tsx
// A region's world as a plain thumbnail: one un-shifted tile, no motes and no Happi. `muted` is the Trail map's "next
// place" look (greyscale at 45 percent, nothing to buy or unlock); the Energy card's trip thumb is full colour.
import React from 'react';
import { View } from 'react-native';
import Svg, { Defs, G } from 'react-native-svg';
import type { Region } from '../../data/catalog';
import type { TimeSlot } from '../../domain/timeSlot';
import { BUILT_WORLDS } from './registry';

export interface WorldThumbProps { region: Region; slot?: TimeSlot; muted?: boolean }

export function WorldThumb({ region, slot = 'day', muted = false }: WorldThumbProps): React.JSX.Element {
  const world = BUILT_WORLDS[region] ?? BUILT_WORLDS.bamboo;
  if (!world) return <View className="h-full w-full bg-happy-sep" />;
  const art = world(slot);
  return (
    <View className="h-full w-full overflow-hidden" pointerEvents="none" style={muted ? { filter: 'grayscale(1)', opacity: 0.45 } : undefined}>
      <Svg width="100%" height="100%" viewBox="-15 120 453 340" preserveAspectRatio="xMidYMax slice">
        {art.defs ? <Defs>{art.defs}</Defs> : null}
        <G transform="translate(-85 120)">
          {art.sky}
          {art.far}
          {art.mid}
          {art.ground}
          {art.canopy}
          {art.floor}
        </G>
      </Svg>
    </View>
  );
}
```

(`BUILT_WORLDS.bamboo` is the fallback for a Region with no art yet; it resolves once story 7.11's registry change is committed and is `undefined` (grey tile) before then, so the file compiles either way. Task 7 passes `muted` and the slot.)

- [ ] **Step 5: Rewrite `EnergyAdventureCard.tsx`**

```tsx
// The Den's phase-driven Energy and Adventure card, drawn as home.html's `.energy` (advCard + tmap): a white card on the
// lift shadow that floats 28 pt over the Den's lower edge. Charging fills a striped bar; Ready previews today's
// destination; Away shows a clock and a four-leg rail with Happi riding toward a gift; Back opens the Return Story;
// Returned summarises the trip. The Trail row sits inside the card after every phase and opens the Trail map. The
// Return Story auto-opens once an Adventure is Returned and unseen (AD-C25). Behaviour is unchanged since 7.4 to 7.10.
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { Easing, withTiming } from 'react-native-reanimated';
import { Button } from '@/src/components/ui/Button';
import { HomeSheet } from '@/src/components/ui/happy-home/HomeSheet';
import { HOME_COLORS, LIFT_SHADOW } from '@/src/components/ui/happy-home/homeColors';
import { BoltIcon, ChevronRight, FaceMark } from '@/src/components/ui/happy-home/homeIcons';
import { companionReturnAfterGap } from '@/src/domains/exercises/data/loggingEvents';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { TRIP_MS } from '../data/adventureJobs';
import { REGION_NAME, type Region } from '../data/catalog';
import { STAGE_NAME } from '../data/coatCatalog';
import { regionDef } from '../data/regions';
import type { CompanionSnapshot } from '../data/source';
import { TRAIL_LENGTH, trailStopsFor, type TrailStop } from '../data/trailJobs';
import { useAdventureActions } from '../data/useAdventureActions';
import { EnergyBar } from './energy/EnergyBar';
import { TripRail } from './energy/TripRail';
import { ReturnStoryOverlay } from './ReturnStoryOverlay';
import { TrailMap } from './TrailMap';
import { useTimeSlot } from './useTimeSlot';
import { WorldThumb } from './worlds/WorldThumb';

const POP = Easing.bezier(0.34, 1.56, 0.64, 1); // --spring
function popIn() {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ scale: 0.92 }] },
    animations: { opacity: withTiming(1, { duration: 450, easing: POP }), transform: [{ scale: withTiming(1, { duration: 450, easing: POP }) }] },
  };
}

const msLeft = (tripEndsAt: string): number => Math.max(0, new Date(tripEndsAt).getTime() - Date.now());

function useCountdown(tripEndsAt: string | null): number {
  const [ms, setMs] = useState(() => (tripEndsAt ? msLeft(tripEndsAt) : 0));
  useEffect(() => {
    if (!tripEndsAt) return;
    setMs(msLeft(tripEndsAt));
    const id = setInterval(() => setMs(msLeft(tripEndsAt)), 1000);
    return () => clearInterval(id);
  }, [tripEndsAt]);
  return ms;
}

const clock = (ms: number): string => {
  const total = Math.ceil(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

const ORDINAL = (n: number): string => {
  if (n % 100 >= 11 && n % 100 <= 13) return `${n}th`;
  return `${n}${(['th', 'st', 'nd', 'rd'] as const)[n % 10] ?? 'th'}`;
};

/** the next trip's destination: its Region's name, or 'somewhere new' past Cloud Harbor (Wander). */
const destination = (nextRegion: Region | null): string => (nextRegion ? `the ${REGION_NAME[nextRegion]}` : 'somewhere new');
const readyPreview = (nextRegion: Region | null): string => (nextRegion ? `somewhere on ${destination(nextRegion)}` : 'somewhere new');

const PIP: Record<TrailStop['state'], object> = {
  done: { backgroundColor: '#5f7f58' },
  current: { backgroundColor: HOME_COLORS.trailNow, boxShadow: `0 0 0 2px ${HOME_COLORS.trailNowRing}` },
  next: { backgroundColor: '#f7f7f7', boxShadow: 'inset 0 0 0 1.5px #cfcfcf' },
};

function TrailRow({ adventuresCompleted, nextRegion, onPress }: { adventuresCompleted: number; nextRegion: Region | null; onPress: () => void }): React.JSX.Element {
  const wander = nextRegion === null;
  const region = nextRegion ?? 'cloud'; // the map's scene at Wander: Cloud Harbor, all done
  const stops = trailStopsFor(region, adventuresCompleted);
  const pos = adventuresCompleted + 1 - regionDef(region).from + 1;
  const label = wander ? 'Wander · more soon' : `${REGION_NAME[region]} · ${pos} of ${TRAIL_LENGTH}`;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Trail map. ${wander ? 'Wander, more places soon' : `${REGION_NAME[region]}, adventure ${pos} of ${TRAIL_LENGTH}`}`}
      className="mt-3 min-h-11 w-full flex-row items-center gap-3 border-t border-happy-sep pt-3"
    >
      <View className="flex-row gap-1">
        {stops.map((s) => <View key={s.step} className="h-[9px] w-[9px] rounded-full" style={PIP[s.state]} />)}
      </View>
      <Text className="text-t-foot font-bold text-happy-label-2">{label}</Text>
      <View className="ml-auto"><ChevronRight /></View>
    </Pressable>
  );
}

function Heading({ tile, children }: { tile: React.ReactNode; children: React.ReactNode }): React.JSX.Element {
  return (
    <View className="flex-row items-center gap-2">
      {tile}
      <View className="flex-1">{children}</View>
    </View>
  );
}
const Label = ({ children }: { children: React.ReactNode }): React.JSX.Element => (
  <Text className="text-t-sub font-extrabold text-happy-label" style={{ lineHeight: 19 }}>{children}</Text>
);
const Sub = ({ children }: { children: React.ReactNode }): React.JSX.Element => (
  <Text className="text-t-foot font-semibold text-happy-label-2">{children}</Text>
);
const BoltTile = (): React.JSX.Element => (
  <View className="h-[34px] w-[34px] items-center justify-center rounded-xl bg-energy-tint"><BoltIcon /></View>
);
const FindTile = (): React.JSX.Element => (
  <View className="h-[34px] w-[34px] items-center justify-center rounded-xl bg-happy-tint"><FaceMark /></View>
);

export interface EnergyAdventureCardProps {
  snapshot: CompanionSnapshot | null;
}

export function EnergyAdventureCard({ snapshot }: EnergyAdventureCardProps): React.JSX.Element | null {
  const { send, arrive } = useAdventureActions();
  const reduced = useReducedMotion();
  const slot = useTimeSlot();
  const msRemaining = useCountdown(snapshot?.tripEndsAt ?? null);
  const gapLogged = useRef(false);
  const justReturnedAfterGap = snapshot?.justReturnedAfterGap ?? false;
  const [trailOpen, setTrailOpen] = useState(false);
  const [goneOpen, setGoneOpen] = useState(false);
  useEffect(() => {
    if (justReturnedAfterGap && !gapLogged.current) {
      gapLogged.current = true;
      companionReturnAfterGap();
    }
  }, [justReturnedAfterGap]);
  if (!snapshot) return null;
  const { phase, energy, energyGoal, adventuresCompleted, storySeen, stage, region, nextRegion } = snapshot;

  let body: React.JSX.Element;
  if (phase === 'charging') {
    const pct = Math.max(0, Math.min(1, energyGoal > 0 ? energy / energyGoal : 0));
    body = (
      <>
        <Heading tile={<BoltTile />}>
          <Label>
            {ORDINAL(adventuresCompleted + 1)} adventure · <Text className="font-display text-t-lead font-semibold">{energy}</Text> / {energyGoal}
          </Label>
        </Heading>
        <EnergyBar value={pct} label={`${energy} of ${energyGoal} energy`} />
      </>
    );
  } else if (phase === 'ready') {
    body = (
      <>
        <Heading tile={<BoltTile />}><Label>Happi is ready to explore.</Label></Heading>
        <Text className="mt-2 text-t-sub font-semibold text-happy-label-2">Today: {readyPreview(nextRegion)}.</Text>
        <View className="mt-3"><Button label="Off you go" size="lg" onPress={() => { void send(); setGoneOpen(true); }} /></View>
      </>
    );
  } else if (phase === 'away') {
    const progress = Math.max(0, Math.min(1, 1 - msRemaining / TRIP_MS));
    body = (
      <>
        <View className="flex-row items-center gap-2">
          <View className="aspect-[4/3] w-14 overflow-hidden rounded-xl" style={{ boxShadow: '0 0 0 1px #e5e5e5' }}>
            <WorldThumb region={nextRegion ?? 'bamboo'} slot={slot} />
          </View>
          <View className="flex-1">
            <Label>Exploring {destination(nextRegion)}</Label>
            <Sub>Back with something to share</Sub>
          </View>
          <View className="rounded-pill bg-happy-tint px-3 py-[5px]">
            <Text className="font-display text-t-sub font-bold text-happy-accent" style={{ fontVariant: ['tabular-nums'] }}>{clock(msRemaining)}</Text>
          </View>
        </View>
        <TripRail progress={progress} />
      </>
    );
  } else if (phase === 'back') {
    body = (
      <>
        <Heading tile={<FindTile />}><Label>Happi is back with a story.</Label></Heading>
        <View className="mt-3"><Button label="Hear the story" size="lg" onPress={() => void arrive()} /></View>
      </>
    );
  } else if (justReturnedAfterGap) {
    body = <Heading tile={<BoltTile />}><Label>Welcome back</Label></Heading>;
  } else {
    const from = region ? `the ${REGION_NAME[region]}` : 'somewhere new';
    body = (
      <Heading tile={<BoltTile />}>
        <Label>Back from {from}</Label>
        <Sub>{adventuresCompleted} {adventuresCompleted === 1 ? 'Adventure' : 'Adventures'} · {STAGE_NAME[stage]}. Practice earns Bamboo now.</Sub>
      </Heading>
    );
  }

  const popsIn = (phase === 'ready' || phase === 'back') && !reduced;
  return (
    <>
      <Animated.View key={phase} entering={popsIn ? popIn : undefined} className="mx-4 -mt-7 rounded-3xl bg-happy-surface p-4" style={LIFT_SHADOW}>
        {body}
        <TrailRow adventuresCompleted={adventuresCompleted} nextRegion={nextRegion} onPress={() => setTrailOpen(true)} />
      </Animated.View>
      <HomeSheet visible={goneOpen} title="Happi is off exploring!" onClose={() => setGoneOpen(false)}>
        <Text className="mb-4 mt-2 text-t-body font-medium text-happy-label-2">Happi will be back in 30 minutes with something to share.</Text>
        <Button label="Got it" size="lg" onPress={() => setGoneOpen(false)} />
      </HomeSheet>
      <TrailMap visible={trailOpen} adventuresCompleted={adventuresCompleted} nextRegion={nextRegion} phase={phase} onClose={() => setTrailOpen(false)} />
      {phase === 'returned' && !storySeen && <ReturnStoryOverlay snapshot={snapshot} onClose={() => {}} />}
    </>
  );
}
```

- [ ] **Step 6: Stop the deck panel covering the floating card (Companion only)**

In `HomeContainer.tsx` change the panel's className

```tsx
        <View className="px-4 -mt-7 pt-8 pb-12 rounded-t-[28px] bg-happy-bg">
```

to

```tsx
        <View className={companion.enabled ? 'px-4 pt-3 pb-12' : 'px-4 -mt-7 pt-8 pb-12 rounded-t-[28px] bg-happy-bg'}>
```

(Task 9 replaces this interim with `CompanionDeck`.)

- [ ] **Step 7: Verify**

Run: `npx tsc --noEmit -p . 2>&1 | grep -E 'EnergyAdventureCard|energy/|WorldThumb|TrailMap|HomeContainer'` Expected: no output. (`TrailMap` still passes its old `WorldThumb` call; `WorldThumb`'s new props are optional, so it compiles until Task 7.)
Run: `npx oxlint src/domains/companion/ui` Expected: no errors.
Parity, per phase against the HTML (use the console `Closet` driver and the Expo flow): **charging** (bolt tile, "1st adventure · 5 / 15" with the Fredoka count, bar fill and the bump when energy changes), **ready** (pop entrance, "Today: somewhere on the Bamboo Trail.", button, then the "Happi is off exploring!" sheet with "Got it"), **away** (thumb, clock counting down, rail leg ticks, Happi's stride, gift), **back** (find tile, button), **returned** (summary). Card top overlaps the Den by 28 pt; side margins 16; shadow reads as the HTML's. Review Focus 1: leave Home and confirm no continuous UI-thread work remains (Perf Monitor); Reduce Motion: stripes and stride are still. Review Focus 3: shorten the trip (dev skip) and watch Away flip to Back with no remount flash and the clock stopping at 0:00. Review Focus 2: largest Dynamic Type, "Exploring the Starlight Dunes" wraps without clipping the clock pill.

- [ ] **Step 8: Commit** (only if asked)

```bash
git add src/domains/companion/ui/energy src/domains/companion/ui/EnergyAdventureCard.tsx src/domains/companion/ui/worlds/WorldThumb.tsx src/domains/home/ui/containers/HomeContainer.tsx
git commit -m "feat(companion): draw the Energy and Adventure card as home.html does, all five phases" -- src/domains/companion/ui/energy src/domains/companion/ui/EnergyAdventureCard.tsx src/domains/companion/ui/worlds/WorldThumb.tsx src/domains/home/ui/containers/HomeContainer.tsx
```

---

## Task 7: The Trail map as a node timeline

`home.html` `SHEETS.trail`: title "Trail map", lede "{Region}. {n} of 10 done.", then ten stops as a vertical timeline: a 44 pt node per stop (a sage tick when done, Happi's face with a pulsing lavender ring when current, the stop number on a grey node otherwise), a gem on Find stops, a solid sage connector below done stops and a dotted grey one otherwise, "Adventure N" with a note under it; then the "Next place" footer (64 x 48 greyed thumb, or the "More places soon" line). Tall sheet (94 percent). It opens scrolled to the current stop when that stop is below 55 percent of the sheet.

**Files:**
- Modify: `src/components/ui/happy-home/HomeSheet.tsx` (add `scrollY`)
- Modify: `src/domains/companion/ui/TrailMap.tsx` (rewrite)
- Modify: `src/domains/companion/data/trailJobs.ts` (remove the now-unused `DOT_CLASS`)

**Interfaces:**
- Consumes: `HomeSheet` (Task 2), `CheckIcon`, `FaceMark`, `GemIcon` (Task 1), `WorldThumb({ region, slot, muted })` (Task 6), `trailStopsFor`, `TrailStop`, `itemById`, `regionAfter`, `regionDef`.
- Produces: `HomeSheet` gains `scrollY?: number | null` (scrolls the sheet there when it opens or the value changes); `TrailMap` keeps its props (`visible`, `adventuresCompleted`, `nextRegion`, `phase`, `onClose`).

- [ ] **Step 1: Let `HomeSheet` scroll to a position**

In `HomeSheet.tsx`: change `import React from 'react';` to `import React, { useEffect, useRef } from 'react';`; in `HomeSheetProps` add after `tall?: boolean;`

```tsx
  /** scrolls the sheet to this offset when it opens (the Trail map opens at its current stop) */
  scrollY?: number | null;
```

change the signature to `({ visible, title, onClose, tall = false, scrollY = null, children }: HomeSheetProps)`; add inside the component, after `const { bottom } = useSafeAreaInsets();`

```tsx
  const scroller = useRef<ScrollView>(null);
  const placed = useRef(false);
  // scroll once per opening, as soon as there is both a position and laid-out content
  const place = (): void => {
    if (!visible || scrollY == null || placed.current) return;
    placed.current = true;
    scroller.current?.scrollTo({ y: scrollY, animated: false });
  };
  useEffect(() => { if (!visible) placed.current = false; }, [visible]);
  useEffect(place, [visible, scrollY]); // eslint-disable-line react-hooks/exhaustive-deps
```

and give the scroll view the ref and the size callback: `<ScrollView ref={scroller} onContentSizeChange={place} showsVerticalScrollIndicator={false} …>`.

- [ ] **Step 2: Rewrite `TrailMap.tsx`**

```tsx
// The Trail map sheet (home.html SHEETS.trail; AC8-AC10): the current Region's 10 stops as a node timeline, a gem on each
// Find stop, and a footer previewing the next Region (a plain greyed thumbnail, nothing to buy). Past Cloud Harbor the map
// shows it complete with nothing current and "Wander" in the footer. The current stop's note follows the live phase.
import React, { useEffect, useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Line } from 'react-native-svg';
import { HomeSheet } from '@/src/components/ui/happy-home/HomeSheet';
import { HOME_COLORS } from '@/src/components/ui/happy-home/homeColors';
import { CheckIcon, FaceMark, GemIcon } from '@/src/components/ui/happy-home/homeIcons';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import type { Phase } from '../data/adventureJobs';
import { itemById, REGION_NAME, type Region } from '../data/catalog';
import { regionAfter, regionDef } from '../data/regions';
import { trailStopsFor, type TrailStop } from '../data/trailJobs';
import { useTimeSlot } from './useTimeSlot';
import { WorldThumb } from './worlds/WorldThumb';

const NOTE: Record<Phase, string> = {
  charging: 'Next up', ready: 'Ready to go', away: 'Happi is out there now', back: 'Back with a story', returned: 'Next up',
};

const NODE_CLASS: Record<TrailStop['state'], string> = {
  done: 'bg-happy-ink',
  current: 'bg-white',
  next: 'bg-happy-surface-2',
};
const NODE_STYLE: Record<TrailStop['state'], object> = {
  done: { borderBottomWidth: 4, borderBottomColor: HOME_COLORS.inkRim },
  current: { boxShadow: `0 0 0 3px ${HOME_COLORS.trailNowRing}` },
  next: { borderBottomWidth: 4, borderBottomColor: '#cfcfcf' },
};

// the `tpulse` ring: a translucent 7 pt halo that breathes in and out (1.8 s) around the current node
function PulseRing(): React.JSX.Element {
  const reduced = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    t.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) }), -1, true);
    return () => cancelAnimation(t);
  }, [reduced, t]);
  const style = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ scale: 0.86 + 0.14 * t.value }] }));
  return <Animated.View pointerEvents="none" className="absolute rounded-full" style={[{ left: -7, top: -7, width: 58, height: 58, backgroundColor: 'rgba(211,205,235,0.55)' }, style]} />;
}

function Node({ stop }: { stop: TrailStop }): React.JSX.Element {
  return (
    <View className={`h-11 w-11 items-center justify-center rounded-full ${NODE_CLASS[stop.state]}`} style={NODE_STYLE[stop.state]}>
      {stop.state === 'current' && <PulseRing />}
      {stop.state === 'done' ? <CheckIcon /> : stop.state === 'current' ? <FaceMark /> : (
        <Text className="font-display text-t-body text-happy-label-3">{stop.step}</Text>
      )}
      {stop.find ? (
        <View className="absolute -right-[5px] -top-[5px]" style={{ opacity: stop.state === 'done' ? 1 : 0.55 }}><GemIcon /></View>
      ) : null}
    </View>
  );
}

// solid sage below a done stop, a dotted grey line below the rest (`.tcol::after`)
function Connector({ done }: { done: boolean }): React.JSX.Element {
  return (
    <View pointerEvents="none" className="absolute" style={{ left: 21.5, top: 48, bottom: -20, width: 3 }}>
      <Svg width={3} height="100%">
        <Line
          x1={1.5} y1={done ? 0 : 1.5} x2={1.5} y2="100%"
          stroke={done ? '#5f7f58' : '#cfcfcf'} strokeWidth={3}
          strokeLinecap={done ? 'butt' : 'round'} strokeDasharray={done ? undefined : '0.1 6'}
        />
      </Svg>
    </View>
  );
}

function subLine(stop: TrailStop, phase: Phase): string {
  const find = stop.find ? itemById(stop.find) : undefined;
  if (stop.state === 'done') return find ? `Found: ${find.name}` : 'Home safe';
  if (stop.state === 'current') return NOTE[phase];
  return find ? 'A Find waits here' : '';
}

function NextPlace({ region }: { region: Region }): React.JSX.Element {
  const slot = useTimeSlot();
  const next = regionAfter(region);
  if (!next) {
    return (
      <View className="mt-3 border-t border-happy-sep pt-3">
        <Text className="text-t-foot font-semibold text-happy-label-2">More places soon. Until then Happi wanders somewhere new and brings back Bamboo.</Text>
      </View>
    );
  }
  return (
    <View
      accessible
      accessibilityLabel={`Next place: ${REGION_NAME[next]}. Comes after ${regionDef(region).to} Adventures.`}
      className="mt-3 flex-row items-center gap-3 border-t border-happy-sep pt-3"
    >
      <View className="aspect-[4/3] w-16 overflow-hidden rounded-[10px]"><WorldThumb region={next} slot={slot} muted /></View>
      <Text className="flex-1 text-t-foot font-semibold text-happy-label-2">Next place: {REGION_NAME[next]}. Comes after {regionDef(region).to} Adventures.</Text>
    </View>
  );
}

export interface TrailMapProps {
  visible: boolean;
  adventuresCompleted: number;
  /** the Region the map currently shows (the next trip's); null past Cloud Harbor (Wander) */
  nextRegion: Region | null;
  phase: Phase;
  onClose: () => void;
}

export function TrailMap({ visible, adventuresCompleted, nextRegion, phase, onClose }: TrailMapProps): React.JSX.Element {
  const { height } = useWindowDimensions();
  const [listY, setListY] = useState(0);
  const [currentY, setCurrentY] = useState<number | null>(null);
  const region = nextRegion ?? 'cloud'; // at Wander the map shows Cloud Harbor, all ten stops done, none current
  const stops = trailStopsFor(region, adventuresCompleted);
  const done = stops.filter((s) => s.state === 'done').length;
  // only scroll when the current stop is below the fold, so the title and Close stay in view for early stops
  const sheetHeight = height * 0.94;
  const rowY = currentY == null ? null : listY + currentY;
  const scrollY = rowY != null && rowY > sheetHeight * 0.55 ? rowY - sheetHeight * 0.35 : null;
  return (
    <HomeSheet visible={visible} title="Trail map" onClose={onClose} tall scrollY={scrollY}>
      <Text className="mb-4 mt-2 text-t-body font-medium text-happy-label-2">{REGION_NAME[region]}. {done} of 10 done.</Text>
      <View className="mt-3" onLayout={(e) => setListY(e.nativeEvent.layout.y)}>
        {stops.map((stop, i) => {
          const sub = subLine(stop, phase);
          return (
            <View
              key={stop.step}
              accessible
              accessibilityLabel={`Adventure ${stop.step}${sub ? `, ${sub}` : ''}`}
              accessibilityState={{ selected: stop.state === 'current' }}
              className="flex-row gap-3 pb-6"
              onLayout={stop.state === 'current' ? (e) => setCurrentY(e.nativeEvent.layout.y) : undefined}
            >
              <View className="w-11">
                <Node stop={stop} />
                {i < stops.length - 1 && <Connector done={stop.state === 'done'} />}
              </View>
              <View className="min-h-11 flex-1 justify-center">
                <Text className="text-t-sub font-extrabold text-happy-label">Adventure {stop.step}</Text>
                {sub ? <Text className="text-t-foot font-semibold text-happy-label-2">{sub}</Text> : null}
              </View>
            </View>
          );
        })}
      </View>
      <NextPlace region={region} />
    </HomeSheet>
  );
}
```

- [ ] **Step 3: Remove the orphaned `DOT_CLASS`**

Run `grep -rn "DOT_CLASS" src`. Expected: only its definition in `src/domains/companion/data/trailJobs.ts` (Task 6 and this task removed both readers). Delete the `DOT_CLASS` export and its two-line comment from `trailJobs.ts`.

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit -p . 2>&1 | grep -E 'TrailMap|HomeSheet|trailJobs|WorldThumb'` Expected: no output.
Run: `npx oxlint src/domains/companion src/components/ui/happy-home` Expected: no errors.
Parity: open the Trail map at adventures 0, 3, 9 and 10 (Settings dev section) and in Wander (70 and 75): node sizes, tick, face with the pulsing ring, gems on Find steps 1, 5 and 10 of each Region (pale until done), connectors, notes ("Found: Froggy Bucket Hat" or the item's catalog name, "Home safe", "Ready to go"), and the footer thumbnail greyed at 45 percent. At adventure 9 the sheet opens scrolled so the current stop sits about a third of the way down. Review Focus 3: keep the map open while a trip ends; the current note changes from "Happi is out there now" to "Back with a story" in place. Review Focus 1: closing the sheet stops the pulse.

- [ ] **Step 5: Commit** (only if asked)

```bash
git add src/components/ui/happy-home/HomeSheet.tsx src/domains/companion/ui/TrailMap.tsx src/domains/companion/data/trailJobs.ts
git commit -m "feat(companion): draw the Trail map as a node timeline" -- src/components/ui/happy-home/HomeSheet.tsx src/domains/companion/ui/TrailMap.tsx src/domains/companion/data/trailJobs.ts
```

---

## Task 8: The Bamboo ledger sheet

`home.html` `SHEETS.ledger`: title "Your Bamboo"; a lede row (26 pt stalk, the balance in 28 pt extra-bold accent); the `.res` list (rows 12 pt padded, 1 pt dividers, event 15 pt semibold with the date under it, a signed amount at the right); one explainer paragraph. The data states (loading, ready, failed) from 7.x stay.

**Files:**
- Modify: `src/domains/companion/ui/LedgerSheet.tsx`

- [ ] **Step 1: Replace the sheet shell and footers**

In `LedgerSheet.tsx`, replace the imports

```tsx
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Button } from '@/src/components/ui/Button';
```

with

```tsx
import { Text, View } from 'react-native';
import { HomeSheet } from '@/src/components/ui/happy-home/HomeSheet';
```

replace the `EMPTY_LINE` map and `History` function with

```tsx
const FAILED_LINE = "History shows when you're back online.";

// nothing is said while history loads, so an empty line never claims there is none
function History({ rows, state }: Ledger): React.JSX.Element {
  if (rows.length) return <>{rows.map((row) => <Row key={row.key} row={row} />)}</>;
  if (state === 'ready') return <Text className="border-t border-happy-sep py-3 text-t-lead font-bold text-happy-accent">Nothing yet</Text>;
  return state === 'failed' ? <Note>{FAILED_LINE}</Note> : <></>;
}
```

and replace the `LedgerSheet` function body's `return` with

```tsx
  return (
    <HomeSheet visible={visible} title="Your Bamboo" onClose={onClose}>
      <View className="mb-4 mt-2 flex-row items-center gap-2">
        <BambooIcon size={26} />
        <Text className="text-t-title font-extrabold text-happy-accent">{bamboo}</Text>
      </View>
      <View className="border-b border-happy-sep">
        <History {...ledger} />
      </View>
      <Text className="mt-3 text-t-foot text-happy-label-3">
        Practice fills Happi’s Energy. When Happi comes back from an Adventure, practice earns Bamboo. It never runs out or goes away.
      </Text>
    </HomeSheet>
  );
```

(The `Row` component and `day`/`signed` helpers are unchanged: they already match `.res li a`. The history list is no longer in its own `ScrollView`; `HomeSheet` scrolls the whole sheet, as the prototype's `.sheet` does.)

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit -p . 2>&1 | grep -E 'LedgerSheet'` Expected: no output.
Run: `npx oxlint src/domains/companion/ui/LedgerSheet.tsx` Expected: no errors.
Parity: tap the Bamboo chip in both. Compare the balance row, row spacing and dividers, the explainer wording, the empty ("Nothing yet" in 20 pt accent) and failed states (airplane mode), and a long ledger (50 rows) scrolling as one sheet. Review Focus 4: balance 0 and 1000 or more do not clip.

- [ ] **Step 3: Commit** (only if asked)

```bash
git add src/domains/companion/ui/LedgerSheet.tsx
git commit -m "feat(companion): draw the Bamboo ledger on the shared sheet" -- src/domains/companion/ui/LedgerSheet.tsx
```

---

## Task 9: The Today card, the Check-in and Calm sheets, and the Companion deck

`home.html` `#today`: a white card, radius 28, lift shadow, a Fredoka "Today" (or "{Name}’s today") header with an Edit pill, then rows (60 pt, radius 18, a 42 pt icon tile, the title, and a "+5" Energy or Bamboo badge while that kind pays), done rows in tint with a sage tick tile, skipped rows at 55 percent, a ⋯ button per row, and a dashed "+ Add a task". "Check in" opens the faces sheet ("How’s today going?"); "One calm minute" opens the Calm sheet (a 60 s bar). Link rows (journal, a thought, a CBT exercise, the next lesson) navigate.

This task also creates `CompanionDeck`, the Companion branch's whole area under the hero, replacing the interim className from Task 6.

**Files:**
- Create: `src/domains/home/data/todayTasks.ts`, `src/domains/home/data/useTodayTasks.ts`
- Create: `src/domains/home/domain/moods.ts`
- Create: `src/domains/home/ui/presentation/components/{TodayArt.tsx, TodayRow.tsx, TodayCard.tsx, MoodFaces.tsx, ClaimNudge.tsx}`
- Create: `src/domains/home/ui/presentation/views/{CalmBody.tsx, TodaySheetHost.tsx}`
- Create: `src/domains/home/ui/containers/{useMoodCheckIn.ts, CompanionDeck.tsx}`
- Modify: `src/domains/home/ui/presentation/components/FaceIcon.tsx`, `src/domains/home/ui/presentation/views/MoodCheckInView.tsx`, `src/domains/home/ui/containers/HomeContainer.tsx`, `src/domains/companion/index.ts`

**Interfaces:**
- Consumes: `HomeSheet`, icons, `HOME_COLORS`, `LIFT_SHADOW`; `EnergyAdventureCard`, `useAdventureActions` (Companion index); `RUNG` (exported in Step 1); `useUserProfile` (`@/hooks/data/useUserProfile`, `data?.displayName`); `emitRewardHint` (`@/src/lib/rewardChipBus`).
- Produces: the task model (`TodayTask`, `TaskKind`, `Repeat`, `KIND`, `REPEAT`, `HABITS`, `SEED`, `isDue`, `subLine`, `rowsFor`, `TodayRowVM`); `useTodayTasks()`; `useMoodCheckIn(onAnswer)`; `CompanionDeck` props `{ snapshot; night; onMoodAnswer }` plus a `below` slot for the app's own blocks (Step 8).

- [ ] **Step 1: Export `RUNG` from the Companion index**

In `src/domains/companion/index.ts` add

```ts
export { RUNG, type Phase } from './data/adventureJobs';
```

- [ ] **Step 2: Create `todayTasks.ts`**

```ts
// home.html's Today list model (AD-C18): a list the user edits, each task tied to a kind of activity. Ticking, editing or
// deleting a row never pays. This phase keeps the list on the device; Phase 2 reads "done" from the activity log.
import { RUNG, type Phase } from '@/src/domains/companion';

export type TaskKind = 'checkin' | 'journal' | 'catch' | 'practice' | 'calm' | 'habit' | 'lesson';
export type Repeat = 'daily' | 'weekdays' | 'weekends';

export interface TodayTask {
  id: string;
  kind: TaskKind;
  title: string;
  emoji?: string;
  times: number;
  repeat: Repeat;
  remind?: string;
  paused?: boolean;
}

/** `art` is a key of TodayArt's filled icons, or an emoji; `route` makes the row a link instead of a button */
export const KIND: Record<TaskKind, { title: string; art: string; area: string; route?: string }> = {
  checkin: { title: 'Check in', art: 'sun', area: 'Feel' },
  journal: { title: 'Write in your journal', art: '📓', area: 'Reflect', route: '/tabs/journal' },
  catch: { title: 'Catch a thought', art: 'bubble', area: 'Think', route: '/tabs/screens/thought-catcher' },
  practice: { title: 'Try a CBT exercise', art: '🧩', area: 'Think', route: '/tabs/exercises' },
  calm: { title: 'One calm minute', art: 'leaf', area: 'Calm' },
  habit: { title: 'A habit of your own', art: '💧', area: 'Habits' },
  lesson: { title: 'Next lesson', art: '🗺️', area: 'Grow', route: '/tabs/journeys' },
};

export const REPEAT: Record<Repeat, string> = { daily: 'Every day', weekdays: 'Weekdays', weekends: 'Weekends' };

export const HABITS: ReadonlyArray<readonly [emoji: string, title: string, times: number]> = [
  ['💧', 'Drink water', 3], ['🚶', 'Walk outside', 1], ['🧘', 'Stretch', 1], ['🛏️', 'Bed on time', 1], ['📵', 'Phone down at dinner', 1],
];

export const EMOJIS = ['💧', '🚶', '🧘', '🛏️', '📵', '🍎', '📚', '☀️', '🌙', '🎵'] as const;

/** hatch seeds four; the user changes them */
export const SEED: TodayTask[] = (['checkin', 'catch', 'calm', 'journal'] as const).map((kind, i) => ({
  id: `t${i + 1}`, kind, title: KIND[kind].title, times: 1, repeat: 'daily' as const,
}));

export const isDue = (t: TodayTask, d: Date = new Date()): boolean =>
  !t.paused && (t.repeat === 'daily' || (t.repeat === 'weekdays') === (d.getDay() % 6 !== 0));

export const subLine = (t: TodayTask): string =>
  [REPEAT[t.repeat], t.times > 1 ? `${t.times} times a day` : '', t.remind ? `Reminder ${t.remind}` : '', t.paused ? 'Paused' : ''].filter(Boolean).join(' · ');

export interface TodayRowVM {
  id: string;
  title: string;
  art: string;
  done: boolean;
  skipped: boolean;
  /** "2 of 3 today", or "Skipped today" */
  sub?: string;
  /** the badge: Energy before the trip ('e'), Bamboo after ('b'); absent when nothing is paid */
  pay?: { kind: 'e' | 'b'; amount: number };
  route?: string;
  taskKind: TaskKind;
}

export interface RowContext {
  skipped: readonly string[];
  /** completions today for a task; Phase 1 knows check-ins and the habits ticked this session */
  countOf: (task: TodayTask) => number;
  phase: Phase;
}

/** due rows, skipped ones last, each with its done state and pay badge (home.html todayCard) */
export function rowsFor(tasks: readonly TodayTask[], { skipped, countOf, phase }: RowContext): TodayRowVM[] {
  const pay = phase === 'charging' ? 'e' : phase === 'returned' ? 'b' : null; // nothing is paid in between, so no amount shows
  return tasks
    .filter((t) => isDue(t))
    .sort((a, b) => Number(skipped.includes(a.id)) - Number(skipped.includes(b.id)))
    .map((t) => {
      const n = countOf(t);
      const done = n >= t.times;
      const skip = skipped.includes(t.id);
      const rung = t.kind === 'checkin' || t.kind === 'catch' || t.kind === 'calm' ? RUNG[t.kind] : undefined;
      const kind = pay && !skip && !(t.kind === 'checkin' && done) ? pay : null; // the first check-in of a day pays once
      return {
        id: t.id,
        title: t.title,
        art: t.emoji ?? KIND[t.kind].art,
        done,
        skipped: skip,
        sub: skip ? 'Skipped today' : t.times > 1 ? `${Math.min(n, t.times)} of ${t.times} today` : undefined,
        pay: kind && rung ? { kind, amount: kind === 'e' ? rung.e : rung.b } : undefined,
        route: skip ? undefined : KIND[t.kind].route,
        taskKind: t.kind,
      };
    });
}
```

- [ ] **Step 3: Create `useTodayTasks.ts`**

```ts
// The Today list on the device (home.html `happy.tasks` / `happy.skips`). ponytail: AsyncStorage only; Phase 2 syncs it.
import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SEED, type TodayTask } from './todayTasks';

const TASKS_KEY = '@happy/home_tasks';
const SKIPS_KEY = '@happy/home_skips';

const dayKey = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

export interface TodayTasksState {
  tasks: TodayTask[];
  /** ids skipped today */
  skipped: string[];
  upsert: (task: TodayTask) => void;
  remove: (id: string) => void;
  move: (id: string, by: -1 | 1) => void;
  togglePause: (id: string) => void;
  toggleSkip: (id: string) => void;
}

export function useTodayTasks(): TodayTasksState {
  const [tasks, setTasks] = useState<TodayTask[]>(SEED);
  const [skipped, setSkipped] = useState<string[]>([]);

  useEffect(() => {
    void AsyncStorage.getItem(TASKS_KEY).then((raw) => { if (raw) try { setTasks(JSON.parse(raw) as TodayTask[]); } catch { /* keep the seed */ } });
    void AsyncStorage.getItem(SKIPS_KEY).then((raw) => {
      if (!raw) return;
      try { const s = JSON.parse(raw) as { day: string; ids: string[] }; if (s.day === dayKey()) setSkipped(s.ids); } catch { /* none skipped */ }
    });
  }, []);

  const save = useCallback((next: TodayTask[]) => { setTasks(next); void AsyncStorage.setItem(TASKS_KEY, JSON.stringify(next)); }, []);
  const upsert = useCallback((task: TodayTask) => save(tasks.some((t) => t.id === task.id) ? tasks.map((t) => (t.id === task.id ? task : t)) : [...tasks, task]), [tasks, save]);
  const remove = useCallback((id: string) => save(tasks.filter((t) => t.id !== id)), [tasks, save]);
  const move = useCallback((id: string, by: -1 | 1) => {
    const i = tasks.findIndex((t) => t.id === id);
    const j = i + by;
    if (i < 0 || j < 0 || j >= tasks.length) return;
    const next = [...tasks];
    [next[i], next[j]] = [next[j], next[i]];
    save(next);
  }, [tasks, save]);
  const togglePause = useCallback((id: string) => save(tasks.map((t) => (t.id === id ? { ...t, paused: !t.paused } : t))), [tasks, save]);
  const toggleSkip = useCallback((id: string) => {
    const next = skipped.includes(id) ? skipped.filter((x) => x !== id) : [...skipped, id];
    setSkipped(next);
    void AsyncStorage.setItem(SKIPS_KEY, JSON.stringify({ day: dayKey(), ids: next }));
  }, [skipped]);

  return { tasks, skipped, upsert, remove, move, togglePause, toggleSkip };
}
```

- [ ] **Step 4: Create `TodayArt.tsx`, `TodayRow.tsx`, `TodayCard.tsx`**

`TodayArt.tsx`:

```tsx
// The three small filled icons home.html's Today rows draw (ART.sun / bubble / leaf, 32-unit boxes), or an emoji.
import React from 'react';
import { Text } from 'react-native';
import { SvgXml } from 'react-native-svg';

const wrap = (p: string): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${p}</svg>`;
const ART: Record<string, string> = {
  sun: wrap('<circle cx="16" cy="16" r="11" fill="#f5b942"/><circle cx="12" cy="14" r="1.7" fill="#8a5a00"/><circle cx="20" cy="14" r="1.7" fill="#8a5a00"/><path d="M11 19q5 4.5 10 0" stroke="#8a5a00" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  bubble: wrap('<circle cx="17" cy="14" r="10" fill="#9cc8ec"/><circle cx="8" cy="25" r="3" fill="#9cc8ec"/><circle cx="4.5" cy="29" r="1.6" fill="#9cc8ec"/><ellipse cx="13.5" cy="10.5" rx="3" ry="2" fill="#fff" opacity=".6"/>'),
  leaf: wrap('<path d="M6 26C6 13 14 6 27 5c0 13-7 21-19 21Z" fill="#8fbf7a"/><path d="M8 24C13 18 17 14 22 10" stroke="#5f7f58" stroke-width="2" stroke-linecap="round"/>'),
};

export function TodayArt({ art, size = 26 }: { art: string; size?: number }): React.JSX.Element {
  const xml = ART[art];
  if (xml) return <SvgXml xml={xml} width={size} height={size} accessible={false} />;
  return <Text style={{ fontSize: size - 2, lineHeight: size + 4 }}>{art}</Text>;
}
```

`TodayRow.tsx`:

```tsx
// One `.trow` (home.html todayCard): a 60 pt row with an icon tile, the title, and a pay badge, plus the ⋯ button.
// Done rows go tint with a sage tick tile; skipped rows dim to 55 percent. A row with a `route` is a link.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { BoltIcon, CheckIcon, MoreIcon } from '@/src/components/ui/happy-home/homeIcons';
import { BambooIcon } from '@/src/domains/companion';
import type { TodayRowVM } from '../../../data/todayTasks';
import { TodayArt } from './TodayArt';

const label = (r: TodayRowVM): string =>
  `${r.title}${r.done ? ', done' : r.skipped ? ', skipped today' : ''}${r.pay ? `, ${r.pay.amount} ${r.pay.kind === 'e' ? 'energy' : 'Bamboo'}` : ''}`;

function Badge({ pay }: { pay: NonNullable<TodayRowVM['pay']> }): React.JSX.Element {
  const energy = pay.kind === 'e';
  return (
    <View className={`flex-row items-center gap-[3px] rounded-pill py-1 pl-1.5 pr-2.5 ${energy ? 'bg-energy-tint' : 'bg-happy-tint'}`}>
      {energy ? <BoltIcon size={14} /> : <BambooIcon size={14} />}
      <Text className={`text-t-foot font-extrabold ${energy ? 'text-energy-ink' : 'text-happy-accent'}`}>+{pay.amount}</Text>
    </View>
  );
}

export function TodayRow({ row, onPress, onMore }: { row: TodayRowVM; onPress: () => void; onMore: () => void }): React.JSX.Element {
  return (
    <View className="flex-row items-center gap-1">
      <Pressable
        onPress={onPress}
        accessibilityRole={row.route ? 'link' : 'button'}
        accessibilityLabel={label(row)}
        className={`min-h-[60px] min-w-0 flex-1 flex-row items-center gap-3 rounded-[18px] py-2 pl-2 pr-3 active:scale-[0.98] ${row.done ? 'bg-happy-tint' : 'bg-happy-surface-2'}`}
        style={row.skipped ? { opacity: 0.55 } : undefined}
      >
        <View className={`h-[42px] w-[42px] items-center justify-center rounded-[13px] ${row.done ? 'bg-happy-ink' : 'bg-white'}`}>
          {row.done ? <CheckIcon /> : <TodayArt art={row.art} />}
        </View>
        <View className="flex-1">
          <Text className={`text-t-body font-extrabold ${row.done ? 'text-happy-accent' : 'text-happy-label'}`}>{row.title}</Text>
          {row.sub ? <Text className="text-t-foot font-semibold text-happy-label-3">{row.sub}</Text> : null}
        </View>
        {row.pay ? <Badge pay={row.pay} /> : null}
      </Pressable>
      <Pressable
        onPress={onMore}
        accessibilityRole="button"
        accessibilityLabel={`More for ${row.title}`}
        className="h-[60px] w-9 items-center justify-center rounded-[14px]"
      >
        <MoreIcon />
      </Pressable>
    </View>
  );
}
```

`TodayCard.tsx`:

```tsx
// home.html `#today`: "{Name}’s today" (or "Today") with an Edit pill, the rows, and a dashed "+ Add a task".
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { LIFT_SHADOW } from '@/src/components/ui/happy-home/homeColors';
import type { TodayRowVM } from '../../../data/todayTasks';
import { TodayRow } from './TodayRow';

export interface TodayCardProps {
  name: string;
  rows: TodayRowVM[];
  onRow: (row: TodayRowVM) => void;
  onMore: (id: string) => void;
  onEdit: () => void;
  onAdd: () => void;
}

export function TodayCard({ name, rows, onRow, onMore, onEdit, onAdd }: TodayCardProps): React.JSX.Element {
  return (
    <View className="rounded-[28px] bg-happy-surface p-4" style={LIFT_SHADOW}>
      <View className="flex-row items-center justify-between gap-2">
        <Text accessibilityRole="header" className="font-display text-t-h text-happy-label" style={{ lineHeight: 28 }}>
          {name ? `${name}’s today` : 'Today'}
        </Text>
        <Pressable onPress={onEdit} accessibilityRole="button" accessibilityLabel="Edit today" className="min-h-9 justify-center rounded-pill bg-happy-tint px-3">
          <Text className="text-t-foot font-extrabold text-happy-accent">Edit</Text>
        </Pressable>
      </View>
      <View className="mt-3 gap-2">
        {rows.map((row) => <TodayRow key={row.id} row={row} onPress={() => onRow(row)} onMore={() => onMore(row.id)} />)}
      </View>
      {rows.length === 0 && <Text className="mb-4 mt-2 text-t-body font-medium text-happy-label-2">Nothing planned for today. Add something small.</Text>}
      <Pressable
        onPress={onAdd}
        accessibilityRole="button"
        className="mt-2 min-h-[52px] w-full flex-row items-center justify-center gap-2 rounded-[18px]"
        style={{ borderWidth: 2, borderStyle: 'dashed', borderColor: '#e5e5e5' }}
      >
        <Text className="text-t-sub font-bold text-happy-accent">+ Add a task</Text>
      </Pressable>
    </View>
  );
}
```

- [ ] **Step 5: Split the mood check-in into a hook and a faces row**

Create `src/domains/home/domain/moods.ts` (the scale, moved out of `MoodCheckInView` so presentation and container both read it):

```ts
import { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';

export type MoodKey = 'terrible' | 'bad' | 'okay' | 'good' | 'great';

export const MOODS: ReadonlyArray<{ key: MoodKey; label: string; emotionId: number; pose: ActingPose }> = [
  { key: 'terrible', label: 'Terrible', emotionId: 1, pose: ActingPose.Content },
  { key: 'bad', label: 'Bad', emotionId: 2, pose: ActingPose.Content },
  { key: 'okay', label: 'Okay', emotionId: 3, pose: ActingPose.Wave },
  { key: 'good', label: 'Good', emotionId: 4, pose: ActingPose.Proud },
  { key: 'great', label: 'Great', emotionId: 5, pose: ActingPose.Cheer },
];

export type Mood = (typeof MOODS)[number];
```

`FaceIcon.tsx` already declares `MoodKey`; make `moods.ts` the one definition. In `src/domains/home/ui/presentation/components/FaceIcon.tsx` replace the line

```ts
export type MoodKey = 'terrible' | 'bad' | 'okay' | 'good' | 'great';
```

with

```ts
import type { MoodKey } from '../../../domain/moods';

export type { MoodKey };
```

(keep it below the file's existing imports; every current importer of `MoodKey` from `FaceIcon` keeps working.)

Create `src/domains/home/ui/containers/useMoodCheckIn.ts`:

```ts
// The five-step mood scale the app logs (home.moods), shared by the inline card (legacy hero) and the Check-in sheet.
// Happi answers each one with a pose; no score, no streak. Wraps useEmotionLogger, which does the logging.
import { useCallback, useEffect, useState } from 'react';
import { useEmotionLogger } from '@/hooks/data/useEmotionLogger';
import type { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import { moodBand, type MoodBand } from '@/src/domains/exercises/domain/mood';
import { emitRewardHint } from '@/src/lib/rewardChipBus';
import { MOODS, type Mood, type MoodKey } from '../../domain/moods';

export function useMoodCheckIn(onAnswer: (pose: ActingPose, band: MoodBand) => void): { mood: MoodKey | null; pick: (m: Mood) => void } {
  const { logEmotion, emotionCounts } = useEmotionLogger(new Date());
  const [mood, setMood] = useState<MoodKey | null>(null);

  // restore today's already-logged mood (home.html reads `happy.mood` keyed by day on load)
  useEffect(() => {
    const logged = MOODS.find((m) => (emotionCounts.get(m.emotionId) ?? 0) > 0);
    if (logged) setMood(logged.key);
  }, [emotionCounts]);

  const pick = useCallback((m: Mood) => {
    setMood(m.key);
    logEmotion(m.emotionId);
    emitRewardHint({ sourceId: 'checkin', quiet: false });
    onAnswer(m.pose, moodBand(m.emotionId));
  }, [logEmotion, onAnswer]);

  return { mood, pick };
}
```

Create `src/domains/home/ui/presentation/components/MoodFaces.tsx` (home.html `.faces`: no dimming of the unpicked faces; the picked face fills tint, scales 1.14 with a squash landing):

```tsx
import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { MOODS, type Mood } from '../../../domain/moods';
import { FaceIcon, type MoodKey } from './FaceIcon';

const SPRING = Easing.bezier(0.34, 1.56, 0.64, 1);

function Face({ m, selected, onPress }: { m: Mood; selected: boolean; onPress: () => void }): React.JSX.Element {
  const reduced = useReducedMotion();
  const scale = useSharedValue(selected ? 1.14 : 1);
  useEffect(() => { scale.value = withTiming(selected ? 1.14 : 1, { duration: reduced ? 0 : 350, easing: SPRING }); }, [selected, reduced, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={onPress} className="min-h-11 flex-1 items-center gap-1.5 py-2">
      <Animated.View className={`h-11 w-11 items-center justify-center rounded-full ${selected ? 'bg-happy-tint' : 'bg-happy-surface'}`} style={[style, { transformOrigin: '50% 100%' }]}>
        <FaceIcon mood={m.key} size={32} color={selected ? '#44633f' : '#4b4b4b'} />
      </Animated.View>
      <Text className="text-t-cap" style={{ color: selected ? '#142414' : '#4b4b4b', fontWeight: selected ? '800' : '600' }}>{m.label}</Text>
    </Pressable>
  );
}

export function MoodFaces({ mood, onPick }: { mood: MoodKey | null; onPick: (m: Mood) => void }): React.JSX.Element {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="How’s today going?" className="-mx-1 mt-3 flex-row justify-between">
      {MOODS.map((m) => <Face key={m.key} m={m} selected={mood === m.key} onPress={() => onPick(m)} />)}
    </View>
  );
}
```

Replace the whole of `MoodCheckInView.tsx` (the legacy inline card) with:

```tsx
// ponytail: the inline mood card for the legacy hero (companion off); the Den hero asks in a sheet instead (TodaySheetHost).
import React from 'react';
import { Text, View } from 'react-native';
import type { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import type { MoodBand } from '@/src/domains/exercises/domain/mood';
import { MOODS } from '../../../domain/moods';
import { useMoodCheckIn } from '../../containers/useMoodCheckIn';
import { MoodFaces } from '../components/MoodFaces';

export interface MoodCheckInViewProps {
  night: boolean;
  onAnswer: (pose: ActingPose, band: MoodBand) => void;
}

export function MoodCheckInView({ night, onAnswer }: MoodCheckInViewProps): React.JSX.Element {
  const { mood, pick } = useMoodCheckIn(onAnswer);
  const selectedLabel = MOODS.find((m) => m.key === mood)?.label.toLowerCase();
  return (
    <View className="rounded-[20px] bg-happy-surface-2 p-4">
      <Text className="text-t-sub font-bold text-happy-label-2">
        {selectedLabel
          ? <>{night ? 'Today was ' : 'Today is '}<Text className="font-extrabold text-happy-label">{selectedLabel}</Text></>
          : night ? 'How was today?' : 'How’s today going?'}
      </Text>
      <MoodFaces mood={mood} onPick={pick} />
    </View>
  );
}
```

- [ ] **Step 6: Create the Calm body and the one sheet host**

home.html has a single `#sheet` whose title and body change; `TodaySheetHost` is that: one `HomeSheet` whose content follows `sheet`, so moving between sheets later (Edit today to a task's editor) swaps content in place instead of closing and re-opening. This step hosts the Check-in and Calm sheets; Task 10 adds the rest.

`src/domains/home/ui/presentation/views/CalmBody.tsx` (home.html `SHEETS.calm` and `.cbar`: the bar fills over 60 s; Reduce Motion leaves it empty):

```tsx
import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Button } from '@/src/components/ui/Button';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';

export function CalmBody({ onDone }: { onDone: () => void }): React.JSX.Element {
  const reduced = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    p.value = withTiming(1, { duration: 60_000, easing: Easing.linear });
    return () => cancelAnimation(p);
  }, [reduced, p]);
  const fill = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));
  return (
    <>
      <Text className="mb-4 mt-2 text-t-body font-medium text-happy-label-2">
        Put the phone down if you like. Breathe in slowly, then let it out. There is nothing to get right.
      </Text>
      <View accessible={false} importantForAccessibility="no-hide-descendants" className="mb-2 mt-6 h-2 overflow-hidden rounded bg-happy-surface-2">
        <Animated.View className="h-full bg-happy-ink" style={fill} />
      </View>
      <View className="mt-3"><Button label="I’m done" size="lg" onPress={onDone} /></View>
    </>
  );
}
```

`src/domains/home/ui/presentation/views/TodaySheetHost.tsx`:

```tsx
// home.html's single `#sheet`: one HomeSheet whose title and body change with `sheet`.
import React from 'react';
import { HomeSheet } from '@/src/components/ui/happy-home/HomeSheet';
import type { Mood } from '../../../domain/moods';
import type { MoodKey } from '../components/FaceIcon';
import { MoodFaces } from '../components/MoodFaces';
import { CalmBody } from './CalmBody';

export type DeckSheet = { kind: 'checkin' } | { kind: 'calm' };

export interface TodaySheetHostProps {
  sheet: DeckSheet | null;
  night: boolean;
  mood: MoodKey | null;
  onPick: (m: Mood) => void;
  onCalmDone: () => void;
  onClose: () => void;
}

function titleOf(sheet: DeckSheet | null, night: boolean, mood: MoodKey | null): string {
  if (!sheet) return '';
  if (sheet.kind === 'calm') return 'One calm minute';
  return night ? (mood ? 'Today was…' : 'How was today?') : (mood ? 'Today is…' : 'How’s today going?');
}

export function TodaySheetHost({ sheet, night, mood, onPick, onCalmDone, onClose }: TodaySheetHostProps): React.JSX.Element {
  return (
    <HomeSheet visible={sheet !== null} title={titleOf(sheet, night, mood)} onClose={onClose}>
      {sheet?.kind === 'checkin' && <MoodFaces mood={mood} onPick={(m) => { onPick(m); onClose(); }} />}
      {sheet?.kind === 'calm' && <CalmBody onDone={onCalmDone} />}
    </HomeSheet>
  );
}
```

- [ ] **Step 7: Create `CompanionDeck.tsx`**

This is the Companion branch's whole area under the hero: the Energy card, the Today card, the day-0 reflections slot, and the sheets. It owns the sheet state (one active sheet at a time, like the prototype's single `#sheet`). Tasks 10 and 12 extend it.

```tsx
// Everything under the Den hero (home.html `.deck`): the Energy card floating over the Den's edge, the Today card and its
// sheets, then whatever Home passes as `below` (the ask button, tone card, reflections, help row). One sheet at a time.
import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { emitRewardHint } from '@/src/lib/rewardChipBus';
import type { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import type { MoodBand } from '@/src/domains/exercises/domain/mood';
import { useUserProfile } from '@/hooks/data/useUserProfile';
import { EnergyAdventureCard, type CompanionState } from '@/src/domains/companion';
import { rowsFor, type TodayRowVM } from '../../data/todayTasks';
import { useTodayTasks } from '../../data/useTodayTasks';
import { TodayCard } from '../presentation/components/TodayCard';
import { TodaySheetHost, type DeckSheet } from '../presentation/views/TodaySheetHost';
import { useMoodCheckIn } from './useMoodCheckIn';

export interface CompanionDeckProps {
  snapshot: CompanionState['snapshot'];
  night: boolean;
  onMoodAnswer: (pose: ActingPose, band: MoodBand) => void;
  /** the app's own blocks after the Today card, in order */
  below?: React.ReactNode;
}

export function CompanionDeck({ snapshot, night, onMoodAnswer, below }: CompanionDeckProps): React.JSX.Element {
  const { data: profile } = useUserProfile();
  const { tasks, skipped } = useTodayTasks();
  const { mood, pick } = useMoodCheckIn(onMoodAnswer);
  const [sheet, setSheet] = useState<DeckSheet | null>(null);
  const close = useCallback(() => setSheet(null), []);

  const rows = rowsFor(tasks, { skipped, countOf: (t) => (t.kind === 'checkin' && mood ? 1 : 0), phase: snapshot?.phase ?? 'charging' });
  const onRow = useCallback((row: TodayRowVM) => {
    if (row.route) { router.push(row.route as never); return; }
    if (row.taskKind === 'checkin') setSheet({ kind: 'checkin' });
    if (row.taskKind === 'calm') setSheet({ kind: 'calm' });
  }, []);

  return (
    <View className="pb-12">
      <EnergyAdventureCard snapshot={snapshot} />
      <View className="mt-3 px-4">
        <TodayCard
          name={profile?.displayName ?? ''}
          rows={rows}
          onRow={onRow}
          onMore={() => undefined}
          onEdit={() => undefined}
          onAdd={() => undefined}
        />
        {below}
      </View>
      <TodaySheetHost
        sheet={sheet}
        night={night}
        mood={mood}
        onPick={pick}
        onCalmDone={() => { emitRewardHint({ sourceId: 'calm', quiet: false }); close(); }}
        onClose={close}
      />
    </View>
  );
}
```

(`onMore`, `onEdit` and `onAdd` are wired in Task 10, which adds the edit, add, editor and task-action sheets. `CompanionState` is the Companion index's exported hook type; its `snapshot` is `CompanionSnapshot | null`, the same value `DenHero` and `EnergyAdventureCard` already take.)

- [ ] **Step 8: Compose it in `HomeContainer`**

In `HomeContainer.tsx` replace the block from `{companion.enabled && <EnergyAdventureCard snapshot={companion.snapshot} />}` through the end of the panel `</View>` (the long block ending `Need to talk to someone now?` row) with a Companion-or-legacy split. The pieces that stay in both paths (ask button, tone card, reflections, claim nudge, help row) are collected once as `below` so neither path duplicates them. First, above the `return (`, add:

```tsx
  const below = (
    <>
      <HomePrimaryAction button={ask.button} onCatch={handleCatchThought} onBreathe={handleBreathe} />
      {ask.toneCard && (
        <ToneCard
          current={tone}
          onPick={(picked) => { setTone(picked); toneChanged(picked); dismissToneCard(); }}
          onKeep={dismissToneCard}
        />
      )}
      {mostRecent && (
        <ReflectionsSection
          mostRecent={mostRecent}
          count={lifetimeCount}
          isPersonal={isPersonal}
          showClaimNudge={showClaimNudge}
          onLater={handleLater}
          onSave={() => signInSheetRef.current?.present()}
        />
      )}
      {!mostRecent && isGuestOrAnonymous && showClaimNudge && (
        <ClaimNudge onLater={handleLater} onSave={() => signInSheetRef.current?.present()} />
      )}
      <Pressable onPress={openHelp} className="mt-12 min-h-13 flex-row items-center gap-2 border-t border-happy-sep">
        <Text className="text-t-sub font-semibold text-happy-label-2">Need to talk to someone now?</Text>
      </Pressable>
    </>
  );
```

`HomeContainer.tsx` is 295 lines, so the existing inline "Keep it safe" block moves out verbatim into its own component. Create `src/domains/home/ui/presentation/components/ClaimNudge.tsx`:

```tsx
// "Keep it safe": the guest's nudge to sign in when there is no reflection card to hang it on (home.html `.claim`).
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button } from '@/src/components/ui/Button';

export function ClaimNudge({ onLater, onSave }: { onLater: () => void; onSave: () => void }): React.JSX.Element {
  return (
    <View className="mt-8 flex-row items-center justify-between rounded-[20px] border border-happy-sep bg-happy-surface p-4">
      <View className="flex-1 pr-3">
        <Text className="text-t-sub font-bold text-happy-label">Keep it safe</Text>
        <Text className="mt-0.5 text-t-foot text-happy-label-3">Sign in so your reflections survive a new phone.</Text>
      </View>
      <View className="flex-row items-center gap-2">
        <Pressable hitSlop={8} onPress={onLater} className="min-h-11 justify-center px-2">
          <Text className="text-t-foot font-medium text-happy-label-3">Later</Text>
        </Pressable>
        <Button label="Save" size="sm" fullWidth={false} width={76} height={36} onPress={onSave} />
      </View>
    </View>
  );
}
```

Then render the two compositions:

```tsx
      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="pb-6">
        {companion.enabled ? (
          <>
            <DenHero
              snapshot={companion.snapshot}
              slot={slot}
              say={say}
              poseOverride={poseOverride}
              happiMounted={!helpOpen && companion.settled}
              leading={lifetimeCount > 0 ? <HomeCountChip look="tint" night={night} lifetimeCount={lifetimeCount} weeklyCount={weeklyCount} /> : null}
            >
              <QuestsButton night={night} claimable={claimable} onPress={handleQuestsPress} />
              <HangerButton night={night} onPress={handleWardrobePress} />
            </DenHero>
            <CompanionDeck snapshot={companion.snapshot} night={night} onMoodAnswer={handleMoodAnswer} below={below} />
          </>
        ) : (
          <>
            <HomeSceneHeader night={night} pose={poseOverride ?? pose} say={say} lifetimeCount={lifetimeCount} weeklyCount={weeklyCount} />
            <View className="px-4 -mt-7 pt-8 pb-12 rounded-t-[28px] bg-happy-bg">
              <MoodCheckInView night={night} onAnswer={handleMoodAnswer} />
              {below}
            </View>
          </>
        )}
      </ScrollView>
```

and delete the interim className conditional from Task 6, the old standalone `EnergyAdventureCard` line, and the old panel. Add imports: `import { CompanionDeck } from './CompanionDeck';`, `import { ClaimNudge } from '../presentation/components/ClaimNudge';`; remove the now-unused `EnergyAdventureCard` import and the unused `Button` import if nothing else uses it.

- [ ] **Step 9: Verify**

Run: `npx tsc --noEmit -p . 2>&1 | grep -E 'todayTasks|useTodayTasks|Today|CompanionDeck|CalmBody|MoodFaces|MoodCheckInView|useMoodCheckIn|ClaimNudge|HomeContainer'` Expected: no output.
Run: `npx oxlint src/domains/home` Expected: no errors.
Parity: Today card against the HTML at the same phase and slot. Rows: tile, title, Energy badge "+5"/"+10" while charging (Check in +5, Catch a thought +10, One calm minute +5; Journal shows no badge because the app's earn kinds are check-in, catch and calm), Bamboo badge in Returned, none while Ready, Away or Back. Tap Check in: the sheet title is "How’s today going?" (or "How was today?" at night); pick a face: the sheet closes, Happi answers with the pose and a bubble, the row turns done (tint, sage tick, no badge), and the reward chip from `RewardChipHost` shows. Tap One calm minute: the bar fills over 60 s, "I’m done" closes and earns. Journal, Catch a thought, CBT exercise and Next lesson rows navigate. Legacy build (companion off): the inline faces card still renders and works. Review Focus 4: rename tasks via AsyncStorage seed removal to see "Nothing planned for today. Add something small."; 12 tasks scroll; Review Focus 2: a long custom title wraps beside the badge.

- [ ] **Step 10: Commit** (only if asked)

```bash
git add src/domains/home/data/todayTasks.ts src/domains/home/data/useTodayTasks.ts src/domains/home/ui/presentation/components/TodayArt.tsx src/domains/home/ui/presentation/components/TodayRow.tsx src/domains/home/ui/presentation/components/TodayCard.tsx src/domains/home/ui/presentation/components/MoodFaces.tsx src/domains/home/ui/presentation/components/ClaimNudge.tsx src/domains/home/ui/presentation/views/CalmBody.tsx src/domains/home/ui/presentation/views/TodaySheetHost.tsx src/domains/home/ui/presentation/components/FaceIcon.tsx src/domains/home/ui/presentation/views/MoodCheckInView.tsx src/domains/home/domain/moods.ts src/domains/home/ui/containers/useMoodCheckIn.ts src/domains/home/ui/containers/CompanionDeck.tsx src/domains/home/ui/containers/HomeContainer.tsx src/domains/companion/index.ts
git commit -m "feat(home): add the Today card with its Check-in and Calm sheets, and the Companion deck" -- src/domains/home/data/todayTasks.ts src/domains/home/data/useTodayTasks.ts src/domains/home/ui/presentation/components/TodayArt.tsx src/domains/home/ui/presentation/components/TodayRow.tsx src/domains/home/ui/presentation/components/TodayCard.tsx src/domains/home/ui/presentation/components/MoodFaces.tsx src/domains/home/ui/presentation/components/ClaimNudge.tsx src/domains/home/ui/presentation/views/CalmBody.tsx src/domains/home/ui/presentation/views/TodaySheetHost.tsx src/domains/home/ui/presentation/components/FaceIcon.tsx src/domains/home/ui/presentation/views/MoodCheckInView.tsx src/domains/home/domain/moods.ts src/domains/home/ui/containers/useMoodCheckIn.ts src/domains/home/ui/containers/CompanionDeck.tsx src/domains/home/ui/containers/HomeContainer.tsx src/domains/companion/index.ts
```

---

## Task 10: Edit today, Add to today, the task editor and the row actions

`home.html` sheets over the Today list: **Edit today** (every task as a row with ↑ ↓ to reorder, then "Add a task"), **Add to today** (practice templates, habit templates, "Make your own"), the **task editor** (name, icon, what counts, how often, times a day, reminder, save, pause, delete with a second tap) and the **row actions** (Skip today, Edit, Pause for now). All render in the one sheet host from Task 9.

**Files:**
- Modify: `src/domains/home/data/todayTasks.ts` (add `newDraft`)
- Modify: `src/components/ui/happy-home/HomeSheet.tsx` (keyboard avoidance)
- Create: `src/domains/home/ui/presentation/views/{TodaySheetParts.tsx, TaskList.tsx, TaskTemplates.tsx, TaskEditor.tsx, TaskActions.tsx}`
- Modify: `src/domains/home/ui/presentation/views/TodaySheetHost.tsx`, `src/domains/home/ui/containers/CompanionDeck.tsx`

**Interfaces:**
- Consumes: `TodayTasksState` (`useTodayTasks`, Task 9), `TodayArt`, `TimePickerModal` (`@/src/components/TimePickerModal`, props `visible`, `initial`, `onCancel`, `onConfirm({hour,minute})`).
- Produces: `DeckSheet` extended with `tasks | add | edit | task`; `TodaySheetHost` props gain `state: TodayTasksState` and `setSheet`; `newDraft(kind?, habit?)`.

- [ ] **Step 1: Add `newDraft` to `todayTasks.ts`**

Append:

```ts
/** a blank task for the editor: a template's kind (and, for a habit template, its emoji, name and count), or "Make your own" */
export const newDraft = (kind: TaskKind = 'habit', habit?: readonly [emoji: string, title: string, times: number]): TodayTask => ({
  id: `t${Date.now()}`,
  kind,
  title: habit ? habit[1] : kind === 'habit' ? '' : KIND[kind].title,
  emoji: habit ? habit[0] : kind === 'habit' ? '💧' : undefined,
  times: habit ? habit[2] : 1,
  repeat: 'daily',
});
```

- [ ] **Step 2: Let a sheet with a text field clear the keyboard**

In `HomeSheet.tsx` add `KeyboardAvoidingView` to the `react-native` import and replace the opening `<View className="flex-1 justify-end">` and its closing `</View>` with `<KeyboardAvoidingView behavior="padding" className="flex-1 justify-end">` and `</KeyboardAvoidingView>`.

- [ ] **Step 3: Create `TodaySheetParts.tsx`**

```tsx
// The pieces home.html's Today sheets share: a surface-2 row (`.en` / `.tpl button`), an outlined pill button (`.sso button`),
// a sub-heading (`.sheet h4`), the lede (`.lede`) and the fine print (`.fine`).
import React from 'react';
import { Pressable, Text, View } from 'react-native';

export const Lede = ({ children }: { children: React.ReactNode }): React.JSX.Element => (
  <Text className="mb-4 mt-2 text-t-body font-medium text-happy-label-2">{children}</Text>
);
export const Fine = ({ children }: { children: React.ReactNode }): React.JSX.Element => (
  <Text className="mt-3 text-t-foot text-happy-label-3">{children}</Text>
);
export const Subhead = ({ children }: { children: React.ReactNode }): React.JSX.Element => (
  <Text accessibilityRole="header" className="mx-1 mt-4 text-t-foot font-bold text-happy-label-2">{children}</Text>
);

export interface SheetRowProps { icon: React.ReactNode; title: string; sub?: string; onPress: () => void }
export function SheetRow({ icon, title, sub, onPress }: SheetRowProps): React.JSX.Element {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" className="min-h-14 flex-row items-center gap-3 rounded-2xl bg-happy-surface-2 px-3 py-2">
      <View className="w-8 items-center">{icon}</View>
      <View className="flex-1">
        <Text className="text-t-sub font-bold text-happy-label">{title}</Text>
        {sub ? <Text className="text-t-foot font-semibold text-happy-label-3">{sub}</Text> : null}
      </View>
    </Pressable>
  );
}

export function SheetButton({ label, onPress }: { label: string; onPress: () => void }): React.JSX.Element {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="min-h-[52px] items-center justify-center rounded-pill bg-happy-surface"
      style={{ borderWidth: 2, borderColor: '#e5e5e5' }}
    >
      <Text className="text-t-body font-bold text-happy-label">{label}</Text>
    </Pressable>
  );
}
```

- [ ] **Step 4: Create `TaskList.tsx` and `TaskTemplates.tsx`**

`TaskList.tsx` (home.html `SHEETS.tasks`):

```tsx
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button } from '@/src/components/ui/Button';
import { KIND, subLine, type TodayTask } from '../../../data/todayTasks';
import { TodayArt } from '../components/TodayArt';
import { Lede, SheetRow } from './TodaySheetParts';

function Move({ label, a11y, disabled, onPress }: { label: string; a11y: string; disabled: boolean; onPress: () => void }): React.JSX.Element {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={a11y} accessibilityState={{ disabled }} className="h-11 w-11 items-center justify-center rounded-full" style={{ opacity: disabled ? 0.25 : 1 }}>
      <Text className="text-xl font-extrabold text-happy-accent">{label}</Text>
    </Pressable>
  );
}

export interface TaskListProps {
  tasks: readonly TodayTask[];
  onEdit: (t: TodayTask) => void;
  onMove: (id: string, by: -1 | 1) => void;
  onAdd: () => void;
}

export function TaskList({ tasks, onEdit, onMove, onAdd }: TaskListProps): React.JSX.Element {
  return (
    <>
      <Lede>Tap a task to change it. Move them into the order you like.</Lede>
      <View className="gap-2">
        {tasks.map((t, i) => (
          <View key={t.id} className="flex-row items-center gap-1">
            <View className="min-w-0 flex-1">
              <SheetRow icon={<TodayArt art={t.emoji ?? KIND[t.kind].art} size={28} />} title={t.title} sub={subLine(t)} onPress={() => onEdit(t)} />
            </View>
            <Move label="↑" a11y={`Move ${t.title} up`} disabled={i === 0} onPress={() => onMove(t.id, -1)} />
            <Move label="↓" a11y={`Move ${t.title} down`} disabled={i === tasks.length - 1} onPress={() => onMove(t.id, 1)} />
          </View>
        ))}
      </View>
      <View className="mt-3"><Button label="Add a task" size="lg" onPress={onAdd} /></View>
    </>
  );
}
```

`TaskTemplates.tsx` (home.html `SHEETS.add`):

```tsx
import React from 'react';
import { Text, View } from 'react-native';
import { HABITS, KIND, newDraft, type TaskKind, type TodayTask } from '../../../data/todayTasks';
import { TodayArt } from '../components/TodayArt';
import { SheetRow, Subhead } from './TodaySheetParts';

const PRACTICE = (Object.keys(KIND) as TaskKind[]).filter((k) => k !== 'habit');

export function TaskTemplates({ onPick }: { onPick: (draft: TodayTask) => void }): React.JSX.Element {
  return (
    <>
      <Subhead>Your practice</Subhead>
      <View className="mt-3 gap-2">
        {PRACTICE.map((k) => (
          <SheetRow key={k} icon={<TodayArt art={KIND[k].art} size={26} />} title={KIND[k].title} sub={KIND[k].area} onPress={() => onPick(newDraft(k))} />
        ))}
      </View>
      <Subhead>Habits</Subhead>
      <View className="mt-3 gap-2">
        {HABITS.map((h) => (
          <SheetRow key={h[1]} icon={<Text style={{ fontSize: 22 }}>{h[0]}</Text>} title={h[1]} sub={h[2] > 1 ? `${h[2]} times a day` : 'Once a day'} onPress={() => onPick(newDraft('habit', h))} />
        ))}
        <SheetRow icon={<Text style={{ fontSize: 22 }}>✏️</Text>} title="Make your own" sub="Name it, pick how often" onPress={() => onPick(newDraft())} />
      </View>
    </>
  );
}
```

- [ ] **Step 5: Create `TaskEditor.tsx` and `TaskActions.tsx`**

`TaskEditor.tsx` (home.html `SHEETS.edit`; `<select>` becomes a wrapped chip row because React Native has no select, and `<input type=time>` becomes a field that opens the app's `TimePickerModal`):

```tsx
import React, { useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Button } from '@/src/components/ui/Button';
import { HOME_COLORS } from '@/src/components/ui/happy-home/homeColors';
import { TimePickerModal } from '@/src/components/TimePickerModal';
import { EMOJIS, KIND, REPEAT, type Repeat, type TaskKind, type TodayTask } from '../../../data/todayTasks';
import { Fine, SheetButton } from './TodaySheetParts';

const pad = (n: number): string => String(n).padStart(2, '0');
const KINDS = Object.keys(KIND) as TaskKind[];

function Chip({ label, on, onPress, square }: { label: string; on: boolean; onPress: () => void; square?: boolean }): React.JSX.Element {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      className={`min-h-10 items-center justify-center rounded-pill ${square ? 'w-11' : 'px-3'} ${on ? 'bg-happy-tint' : 'bg-happy-surface'}`}
      style={{ borderWidth: 2, borderColor: on ? '#44633f' : '#e5e5e5' }}
    >
      <Text className={`${square ? 'text-[22px]' : 'text-t-sub font-bold'} ${on ? 'text-happy-accent' : 'text-happy-label-2'}`}>{label}</Text>
    </Pressable>
  );
}

const Field = ({ label, children }: { label: string; children: React.ReactNode }): React.JSX.Element => (
  <View className="mt-3">
    <Text className="text-t-foot font-bold text-happy-label-2">{label}</Text>
    <View className="mt-1.5">{children}</View>
  </View>
);
const box = { borderWidth: 2, borderColor: '#e5e5e5' } as const;

export interface TaskEditorProps {
  draft: TodayTask;
  isNew: boolean;
  onSave: (t: TodayTask) => void;
  onTogglePause: (t: TodayTask) => void;
  onDelete: (t: TodayTask) => void;
}

export function TaskEditor({ draft, isNew, onSave, onTogglePause, onDelete }: TaskEditorProps): React.JSX.Element {
  const [t, setT] = useState(draft);
  const [armed, setArmed] = useState(false);
  const [picking, setPicking] = useState(false);
  const input = useRef<TextInput>(null);
  const set = <K extends keyof TodayTask>(key: K, value: TodayTask[K]): void => setT((x) => ({ ...x, [key]: value }));
  const save = (): void => {
    const title = t.title.trim();
    if (!title) { input.current?.focus(); return; }
    onSave({ ...t, title });
  };
  const [h, m] = (t.remind ?? '20:00').split(':').map(Number);
  return (
    <>
      <Field label="Name">
        <TextInput ref={input} value={t.title} onChangeText={(v) => set('title', v)} maxLength={40} autoCorrect={false} className="min-h-[52px] rounded-[14px] bg-happy-surface px-3 text-t-body font-semibold text-happy-label" style={box} />
      </Field>
      <Field label="Icon">
        <View className="flex-row flex-wrap gap-2">
          {EMOJIS.map((e) => <Chip key={e} square label={e} on={t.emoji === e} onPress={() => set('emoji', e)} />)}
        </View>
      </Field>
      <Field label="Counts when you">
        <View className="flex-row flex-wrap gap-2">
          {KINDS.map((k) => <Chip key={k} label={k === 'habit' ? 'Tick it yourself (a habit)' : KIND[k].title} on={t.kind === k} onPress={() => set('kind', k)} />)}
        </View>
      </Field>
      <Field label="How often">
        <View className="flex-row flex-wrap gap-2">
          {(Object.keys(REPEAT) as Repeat[]).map((r) => <Chip key={r} label={REPEAT[r]} on={t.repeat === r} onPress={() => set('repeat', r)} />)}
        </View>
      </Field>
      <Field label="Times a day">
        <View className="flex-row items-center gap-3">
          <Pressable accessibilityRole="button" accessibilityLabel="Fewer" onPress={() => set('times', Math.max(1, t.times - 1))} className="h-11 w-11 items-center justify-center rounded-full bg-happy-surface" style={box}>
            <Text className="text-[22px] font-extrabold text-happy-accent">−</Text>
          </Pressable>
          <Text className="min-w-5 text-center text-t-lead font-bold text-happy-label">{t.times}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="More" onPress={() => set('times', Math.min(5, t.times + 1))} className="h-11 w-11 items-center justify-center rounded-full bg-happy-surface" style={box}>
            <Text className="text-[22px] font-extrabold text-happy-accent">+</Text>
          </Pressable>
        </View>
      </Field>
      <Field label="Reminder (optional)">
        <View className="flex-row items-center gap-3">
          <Pressable accessibilityRole="button" onPress={() => setPicking(true)} className="min-h-[52px] flex-1 justify-center rounded-[14px] bg-happy-surface px-3" style={box}>
            <Text className="text-t-body font-semibold text-happy-label">{t.remind ?? 'None'}</Text>
          </Pressable>
          {t.remind ? (
            <Pressable accessibilityRole="button" onPress={() => set('remind', undefined)} className="min-h-11 justify-center px-2">
              <Text className="text-t-sub font-bold text-happy-accent">Clear</Text>
            </Pressable>
          ) : null}
        </View>
      </Field>
      <View className="mt-3"><Button label={isNew ? 'Add to today' : 'Save'} size="lg" onPress={save} /></View>
      {isNew ? null : (
        <>
          <View className="mt-3"><SheetButton label={t.paused ? 'Resume' : 'Pause for now'} onPress={() => onTogglePause(t)} /></View>
          <Pressable
            accessibilityRole="button"
            onPress={() => { if (!armed) { setArmed(true); return; } onDelete(t); }}
            className="mt-2 min-h-11 items-center justify-center"
          >
            <Text className="text-t-sub font-bold" style={{ color: HOME_COLORS.danger }}>{armed ? 'Tap again to delete' : 'Delete task'}</Text>
          </Pressable>
        </>
      )}
      <Fine>Changing or deleting a task never takes back anything Happi earned.</Fine>
      <TimePickerModal
        visible={picking}
        initial={{ hour: h, minute: m }}
        onCancel={() => setPicking(false)}
        onConfirm={({ hour, minute }) => { set('remind', `${pad(hour)}:${pad(minute)}`); setPicking(false); }}
      />
    </>
  );
}
```

`TaskActions.tsx` (home.html `SHEETS.task`):

```tsx
import React from 'react';
import { View } from 'react-native';
import { subLine, type TodayTask } from '../../../data/todayTasks';
import { Fine, Lede, SheetButton } from './TodaySheetParts';

export interface TaskActionsProps {
  task: TodayTask;
  skipped: boolean;
  onSkip: () => void;
  onEdit: () => void;
  onTogglePause: () => void;
}

export function TaskActions({ task, skipped, onSkip, onEdit, onTogglePause }: TaskActionsProps): React.JSX.Element {
  return (
    <>
      <Lede>{subLine(task)}</Lede>
      <View className="gap-2">
        <SheetButton label={skipped ? 'Undo skip' : 'Skip today'} onPress={onSkip} />
        <SheetButton label="Edit" onPress={onEdit} />
        <SheetButton label={task.paused ? 'Resume' : 'Pause for now'} onPress={onTogglePause} />
      </View>
      <Fine>Skipping is fine. It pays nothing and takes nothing away.</Fine>
    </>
  );
}
```

- [ ] **Step 6: Extend `TodaySheetHost.tsx`**

Replace the file's type, props, `titleOf` and component with:

```tsx
export type DeckSheet =
  | { kind: 'checkin' }
  | { kind: 'calm' }
  | { kind: 'tasks' }
  | { kind: 'add' }
  | { kind: 'edit'; draft: TodayTask; isNew: boolean }
  | { kind: 'task'; id: string };

export interface TodaySheetHostProps {
  sheet: DeckSheet | null;
  setSheet: (s: DeckSheet | null) => void;
  state: TodayTasksState;
  night: boolean;
  mood: MoodKey | null;
  onPick: (m: Mood) => void;
  onCalmDone: () => void;
}

function titleOf(sheet: DeckSheet | null, night: boolean, mood: MoodKey | null, state: TodayTasksState): string {
  if (!sheet) return '';
  switch (sheet.kind) {
    case 'calm': return 'One calm minute';
    case 'tasks': return 'Edit today';
    case 'add': return 'Add to today';
    case 'edit': return sheet.isNew ? 'New task' : 'Edit task';
    case 'task': return state.tasks.find((t) => t.id === sheet.id)?.title ?? '';
    default: return night ? (mood ? 'Today was…' : 'How was today?') : (mood ? 'Today is…' : 'How’s today going?');
  }
}

export function TodaySheetHost({ sheet, setSheet, state, night, mood, onPick, onCalmDone }: TodaySheetHostProps): React.JSX.Element {
  const close = (): void => setSheet(null);
  const editing = (t: TodayTask): void => setSheet({ kind: 'edit', draft: t, isNew: !state.tasks.some((x) => x.id === t.id) });
  const task = sheet?.kind === 'task' ? state.tasks.find((t) => t.id === sheet.id) : undefined;
  return (
    <HomeSheet visible={sheet !== null} title={titleOf(sheet, night, mood, state)} onClose={close}>
      {sheet?.kind === 'checkin' && <MoodFaces mood={mood} onPick={(m) => { onPick(m); close(); }} />}
      {sheet?.kind === 'calm' && <CalmBody onDone={onCalmDone} />}
      {sheet?.kind === 'tasks' && <TaskList tasks={state.tasks} onEdit={editing} onMove={state.move} onAdd={() => setSheet({ kind: 'add' })} />}
      {sheet?.kind === 'add' && <TaskTemplates onPick={editing} />}
      {sheet?.kind === 'edit' && (
        <TaskEditor
          key={sheet.draft.id}
          draft={sheet.draft}
          isNew={sheet.isNew}
          onSave={(t) => { state.upsert(t); close(); }}
          onTogglePause={(t) => { state.togglePause(t.id); close(); }}
          onDelete={(t) => { state.remove(t.id); close(); }}
        />
      )}
      {sheet?.kind === 'task' && task && (
        <TaskActions
          task={task}
          skipped={state.skipped.includes(task.id)}
          onSkip={() => { state.toggleSkip(task.id); close(); }}
          onEdit={() => editing(task)}
          onTogglePause={() => { state.togglePause(task.id); close(); }}
        />
      )}
    </HomeSheet>
  );
}
```

and update its imports to add `TaskList`, `TaskTemplates`, `TaskEditor`, `TaskActions`, `type TodayTask` (from `../../../data/todayTasks`) and `type TodayTasksState` (from `../../../data/useTodayTasks`).

(Pause and Delete show only for an existing task. Pause acts on the saved task and closes the sheet, like the prototype's `data-pause`, so unsaved edits in the open editor are dropped.)

- [ ] **Step 7: Wire `CompanionDeck`**

In `CompanionDeck.tsx` replace the `useTodayTasks` destructure and handlers so the deck holds the whole state object, ticks habits, and opens the new sheets:

```tsx
  const todayTasks = useTodayTasks();
  const { tasks, skipped } = todayTasks;
  const [ticks, setTicks] = useState<Record<string, number>>({});
```

```tsx
  const rows = rowsFor(tasks, {
    skipped,
    countOf: (t) => (t.kind === 'habit' ? ticks[t.id] ?? 0 : t.kind === 'checkin' && mood ? 1 : 0),
    phase: snapshot?.phase ?? 'charging',
  });
  const onRow = useCallback((row: TodayRowVM) => {
    if (row.skipped) { setSheet({ kind: 'task', id: row.id }); return; }
    if (row.taskKind === 'habit') {
      if (row.done) setSheet({ kind: 'task', id: row.id });
      else setTicks((t) => ({ ...t, [row.id]: (t[row.id] ?? 0) + 1 })); // ponytail: a tick lasts the session; Phase 2 logs it
      return;
    }
    if (row.route) { router.push(row.route as never); return; }
    if (row.taskKind === 'checkin') setSheet({ kind: 'checkin' });
    if (row.taskKind === 'calm') setSheet({ kind: 'calm' });
  }, []);
```

change the `TodayCard` handlers to `onMore={(id) => setSheet({ kind: 'task', id })}`, `onEdit={() => setSheet({ kind: 'tasks' })}`, `onAdd={() => setSheet({ kind: 'add' })}`, and the host element to

```tsx
      <TodaySheetHost
        sheet={sheet}
        setSheet={setSheet}
        state={todayTasks}
        night={night}
        mood={mood}
        onPick={pick}
        onCalmDone={() => { emitRewardHint({ sourceId: 'calm', quiet: false }); close(); }}
      />
```

Remove the now-unused `onClose` prop use (`close` stays for `onCalmDone`).

- [ ] **Step 8: Verify**

Run: `npx tsc --noEmit -p . 2>&1 | grep -E 'TodaySheet|TaskList|TaskTemplates|TaskEditor|TaskActions|todayTasks|CompanionDeck|HomeSheet'` Expected: no output.
Run: `npx oxlint src/domains/home src/components/ui/happy-home` Expected: no errors.
Parity against the HTML (Edit on the Today header, a row's ⋯, "+ Add a task"): Edit today rows (icon 28, title, grey sub line "Every day"), ↑ ↓ with the first up and last down dimmed to 25 percent; Add to today with its two sub-headings and "Make your own"; the editor's fields, chip states, stepper clamped 1 to 5, delete asking twice ("Tap again to delete"), "Pause for now" greying the row out of Today; row actions with "Skip today" dimming the row to 55 percent and sorting it last. Saving an empty name focuses the field and saves nothing. The keyboard never covers the Save button. Tasks survive an app restart (AsyncStorage). Review Focus 4: delete every task, then the empty line shows and "+ Add a task" still works; pause all four; add a thirteenth.

- [ ] **Step 9: Commit** (only if asked)

```bash
git add src/domains/home/data/todayTasks.ts src/components/ui/happy-home/HomeSheet.tsx src/domains/home/ui/presentation/views/TodaySheetParts.tsx src/domains/home/ui/presentation/views/TaskList.tsx src/domains/home/ui/presentation/views/TaskTemplates.tsx src/domains/home/ui/presentation/views/TaskEditor.tsx src/domains/home/ui/presentation/views/TaskActions.tsx src/domains/home/ui/presentation/views/TodaySheetHost.tsx src/domains/home/ui/containers/CompanionDeck.tsx
git commit -m "feat(home): edit, add and manage Today tasks in the shared sheet" -- src/domains/home/data/todayTasks.ts src/components/ui/happy-home/HomeSheet.tsx src/domains/home/ui/presentation/views/TodaySheetParts.tsx src/domains/home/ui/presentation/views/TaskList.tsx src/domains/home/ui/presentation/views/TaskTemplates.tsx src/domains/home/ui/presentation/views/TaskEditor.tsx src/domains/home/ui/presentation/views/TaskActions.tsx src/domains/home/ui/presentation/views/TodaySheetHost.tsx src/domains/home/ui/containers/CompanionDeck.tsx
```

---

## Task 11: The Return Story as the prototype draws it

`home.html` `.story`: the Region's world fills the screen on `#dfe9dc`; a **Skip** pill (top-right, under the status bar); **one** caption at a time in a white card (first line from 30 to 60 percent of the 12 s walk, second from 66 to 96 percent), each popping in on the spring; when the walk ends, or Skip is tapped, the **world stays** and a white Find card rises over it: a 128 pt circle thumbnail overlapping the card's top by 64 pt, a Fredoka headline ("Found a Froggy Bucket Hat!" or "Back home, safe and sound."), "+N Bamboo for the trip", then "Wear it" over a "Keep" link, or a single "Lovely". Today's overlay stacks both captions and swaps to a plain white screen for the card.

**Files:**
- Modify: `src/domains/companion/data/regions.ts` (add `FOUND_LINE`)
- Create: `src/domains/companion/ui/ReturnFindCard.tsx`
- Modify: `src/domains/companion/ui/ReturnStoryOverlay.tsx`

**Interfaces:**
- Produces: `FOUND_LINE: Readonly<Record<string, string>>` (item id to headline); `ReturnFindCard({ item?; bamboo; onWear; onKeep })` where `item` is the catalog Item (`{ id; name; slot }`) or undefined for a no-Find step.

- [ ] **Step 1: Port the Find headlines**

Append to `regions.ts` (copied from `.agents/happi-closet.js` `REGIONS[*].foundLine`, lines 36 to 54; Wander has none):

```ts
/** the Return Story's Find headline per Item (happi-closet.js REGIONS[*].foundLine) */
export const FOUND_LINE: Readonly<Record<string, string>> = {
  frogHat: 'Found a Froggy Bucket Hat!', backpack: 'Found an Explorer Backpack!', medal: 'Found a Gold Medal!',
  lei: 'Found a Blossom Lei!', wings: 'Found Fairy Wings!', crown: 'Found a Crown!',
  beanie: 'Found a Cosy Beanie!', xmasScarf: 'Found a Nordic Scarf!', sweater: 'Found a Cosy Sweater!',
  starShades: 'Found Star Shades!', guitar: 'Found a Ukulele!', shell: 'Found a Shell!',
  bandana: 'Found a Bandana!', witch: 'Found a Wizard Hat!', cape: 'Found a Star Cape!',
  rainboots: 'Found Rainboots!', sproutHat: 'Found a Sprout Hat!', pearls: 'Found Pearls!',
  headphones: 'Found Cozy Headphones!', jetpack: 'Found a Jetpack!', heartShades: 'Found Heart Shades!',
};
```

- [ ] **Step 2: Create `ReturnFindCard.tsx`**

```tsx
// home.html `.fcard`: the Find card that rises over the world when the walk ends. A 128 pt tint circle holds the Find on
// Happi, overlapping the card's top by 64 pt; then the headline, the Bamboo line and the choice. The Adventure already
// settled at arrive(): "Wear it" and "Keep" never pay or grant anything.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { Easing, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg from 'react-native-svg';
import { Button } from '@/src/components/ui/Button';
import { GEAR_CROP, type GearSlot } from '@/src/components/ui/happy-scene/gearArt';
import { HappiStatic } from '@/src/components/ui/happy-scene/HappiRig';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { FOUND_LINE } from '../data/regions';
import { BambooIcon } from './BambooChip';

const EASE = Easing.bezier(0.32, 0.72, 0, 1); // --ease

export interface ReturnFindCardProps {
  item?: { id: string; name: string; slot: GearSlot };
  bamboo: number;
  onWear: () => void;
  onKeep: () => void;
}

export function ReturnFindCard({ item, bamboo, onWear, onKeep }: ReturnFindCardProps): React.JSX.Element {
  const reduced = useReducedMotion();
  const { bottom } = useSafeAreaInsets();
  const line = item ? FOUND_LINE[item.id] ?? `Found ${item.name}!` : 'Back home, safe and sound.';
  return (
    <Animated.View
      entering={reduced ? undefined : SlideInDown.duration(400).easing(EASE)}
      accessibilityRole="summary"
      className="absolute left-4 right-4 rounded-[28px] bg-white px-4 pb-4"
      style={{ bottom: 24 + bottom, boxShadow: '0 12px 40px rgba(0,0,0,0.18)' }}
    >
      {item ? (
        <View className="-mt-16 mb-2 h-32 w-32 self-center overflow-hidden rounded-full bg-happy-tint" style={{ boxShadow: '0 0 0 6px #ffffff' }}>
          <Svg viewBox={GEAR_CROP[item.slot]} width="100%" height="100%">
            <HappiStatic yaw={item.slot === 'back' ? 150 : 24} gear={{ [item.slot]: item.id }} />
          </Svg>
        </View>
      ) : (
        <View className="h-6" />
      )}
      <Text accessibilityRole="header" className="text-center font-display text-t-h text-happy-label" style={{ lineHeight: 28 }}>{line}</Text>
      <View className="mt-1 flex-row items-center justify-center gap-1.5">
        <BambooIcon size={18} />
        <Text className="text-t-body font-semibold text-happy-label-2">+{bamboo} Bamboo for the trip</Text>
      </View>
      {item ? (
        <>
          <View className="mt-3"><Button label="Wear it" size="lg" onPress={onWear} /></View>
          <Pressable accessibilityRole="button" onPress={onKeep} className="mt-1 min-h-11 items-center justify-center">
            <Text className="text-t-sub font-semibold text-happy-label-2">Keep</Text>
          </Pressable>
        </>
      ) : (
        <View className="mt-3"><Button label="Lovely" size="lg" onPress={onKeep} /></View>
      )}
    </Animated.View>
  );
}
```

(The prototype draws the Find on Happi cheering; `HappiStatic` has no pose, so this stays the resting frame. Logged as a known gap in Task 13.)

- [ ] **Step 3: Rewrite `ReturnStoryOverlay.tsx`**

Keep the file's header comment and imports for `returnPay`, `stageFor`, `itemById`, `regionAt`, `wanderPlace`, `STAGE_GROW`, `captionsFor`, `useAdventureActions`, `useWardrobeActions`, `TrailScene`, `useTimeSlot`, `WALK_MS` and the `ReturnStoryOverlayProps` interface. Replace the rest, from the `BEAT_1_AT` constants to the end of the file, with:

```tsx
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

export function ReturnStoryOverlay({ snapshot, onClose }: ReturnStoryOverlayProps): React.JSX.Element {
  const reducedMotion = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const { top } = useSafeAreaInsets();
  const slot = useTimeSlot();
  const { storySeen } = useAdventureActions();
  const { equip } = useWardrobeActions();
  const progress = useSharedValue(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [phase, setPhase] = useState<'walk' | 'card'>(reducedMotion ? 'card' : 'walk');
  const [caption, setCaption] = useState('');

  const step = snapshot.adventuresCompleted; // the step this Return Story is for (arrive() already advanced it)
  // steps 1-70 have their own pair; past Cloud Harbor each trip revisits one Find's place and its Wander pair (criterion 14)
  const lines = useMemo(() => (regionAt(step) ? captionsFor(step) : wanderPlace(step).lines), [step]);
  const item = snapshot.find ? itemById(snapshot.find) : undefined;
  const bamboo = useMemo(() => returnPay(Math.max(0, step - 1)), [step]);
  // arrive() has already advanced the count, so the stage she walked out at is the one before it
  const grow = STAGE_GROW[stageFor(step - 1)];

  useEffect(() => {
    if (reducedMotion) return;
    progress.value = withTiming(1, { duration: WALK_MS, easing: Easing.linear });
    BEATS.forEach(([from, to], i) => {
      timers.current.push(setTimeout(() => setCaption(lines[i]), WALK_MS * from));
      timers.current.push(setTimeout(() => setCaption(''), WALK_MS * to));
    });
    timers.current.push(setTimeout(() => setPhase('card'), WALK_MS));
    return () => { timers.current.forEach(clearTimeout); timers.current = []; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  // Skip stops the walk where it is: the world stays behind the card, as in the prototype
  const skip = (): void => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    cancelAnimation(progress);
    setCaption('');
    setPhase('card');
  };
  const close = (): void => {
    void storySeen();
    onClose();
  };
  const wearIt = (): void => {
    // equip() toggles worn/not-worn; only call it when not already worn, or it would unequip instead (reachable
    // via "Unseen replay": the player could equip this Item in the Wardrobe before the overlay next mounts)
    if (item && snapshot.closet.equipped[item.slot] !== item.id) void equip(item.id, item.slot);
    close();
  };

  return (
    <Modal visible transparent={false} animationType="fade" onRequestClose={close}>
      <View className="flex-1" style={{ backgroundColor: '#dfe9dc' }}>
        <TrailScene
          regionId={snapshot.walkRegion}
          progress={progress}
          slot={slot}
          width={width}
          height={height}
          reducedMotion={reducedMotion}
          grow={grow}
          gear={snapshot.closet.equipped}
        />
        {phase === 'walk' && (
          <>
            {!!caption && (
              <View pointerEvents="none" className="absolute left-4 right-4" style={{ top: 72 + top }}>
                <Animated.View
                  key={caption}
                  entering={captionIn}
                  className="rounded-[18px] bg-white px-4 py-3"
                  style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}
                >
                  <Text className="text-center text-t-sub font-bold text-happy-label" style={{ lineHeight: 20 }}>{caption}</Text>
                </Animated.View>
              </View>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Skip"
              onPress={skip}
              className="absolute right-3 min-h-11 justify-center rounded-pill px-4"
              style={{ top: 12 + top, backgroundColor: 'rgba(255,255,255,0.9)' }}
            >
              <Text className="text-t-sub font-bold text-happy-label">Skip</Text>
            </Pressable>
          </>
        )}
        {phase === 'card' && <ReturnFindCard item={item} bamboo={bamboo} onWear={wearIt} onKeep={close} />}
      </View>
    </Modal>
  );
}
```

Update the imports at the top of the file: `import React, { useEffect, useMemo, useRef, useState } from 'react';`, `import { Modal, Pressable, Text, useWindowDimensions, View } from 'react-native';`, `import Animated, { Easing, cancelAnimation, useSharedValue, withTiming } from 'react-native-reanimated';`, `import { useSafeAreaInsets } from 'react-native-safe-area-context';`; add `import { ReturnFindCard } from './ReturnFindCard';`; delete the imports no longer used (`Svg`, `Button`, `GEAR_CROP`, `HappiStatic`, `BambooIcon`).

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit -p . 2>&1 | grep -E 'ReturnStory|ReturnFindCard|regions'` Expected: no output.
Run: `npx oxlint src/domains/companion` Expected: no errors.
Parity: finish a trip and open the story (HTML: "Hear the story"). Compare a Find step (adventure 1: "Found a Froggy Bucket Hat!", the 128 pt circle overlapping, "+N Bamboo for the trip", "Wear it" over "Keep") and a no-Find step (adventure 2: "Back home, safe and sound.", "Lovely"); one caption at a time, none between 60 and 66 percent; Skip mid-walk leaves the world where it was; the world is visible behind the card; Skip sits under the status bar and notch; Reduce Motion goes straight to the card over the still world. Review Focus 5: on an iPhone with a Dynamic Island the Skip pill clears it. Review Focus 1: the caption timers do not fire after Skip (no caption reappears behind the card).

- [ ] **Step 5: Commit** (only if asked)

```bash
git add src/domains/companion/data/regions.ts src/domains/companion/ui/ReturnFindCard.tsx src/domains/companion/ui/ReturnStoryOverlay.tsx
git commit -m "feat(companion): draw the Return Story and its Find card as home.html does" -- src/domains/companion/data/regions.ts src/domains/companion/ui/ReturnFindCard.tsx src/domains/companion/ui/ReturnStoryOverlay.tsx
```

---

## Task 12: The help row, reflection quotes and the reward burst

Three finishing details: the Home help row's lifebuoy icon (`.help button`), the reflection's curly quotes (`.was::before/::after`), and the reward burst (`homeBurst`): a 46 pt energy-coloured ring and six dots that fly out from the Today row's badge when a check-in or calm minute earns.

**Files:**
- Create: `src/domains/home/ui/presentation/components/HomeHelpRow.tsx`, `src/domains/home/ui/presentation/components/BurstHost.tsx`
- Modify: `src/domains/home/ui/containers/HomeContainer.tsx`, `src/domains/home/ui/presentation/views/ReflectionsSection.tsx`, `src/domains/home/ui/presentation/components/TodayRow.tsx`, `TodayCard.tsx`, `src/domains/home/ui/containers/CompanionDeck.tsx`

**Interfaces:**
- Produces: `HomeHelpRow({ onPress })`; `BurstHost({ anchors, rootRef })` (subscribes to `@/src/lib/rewardChipBus`); `TodayCard` gains `onAnchor?: (kind: TaskKind, view: View | null) => void`.

- [ ] **Step 1: Create `HomeHelpRow.tsx` and use it**

```tsx
// home.html `.help`: a hairline, then a 52 pt row: lifebuoy and "Need to talk to someone now?".
import React from 'react';
import { Pressable, Text } from 'react-native';
import { LifebuoyIcon } from '@/src/components/ui/happy-home/homeIcons';

export function HomeHelpRow({ onPress }: { onPress: () => void }): React.JSX.Element {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" className="mt-12 min-h-[52px] flex-row items-center gap-2 border-t border-happy-sep">
      <LifebuoyIcon />
      <Text className="text-t-sub font-semibold text-happy-label-2">Need to talk to someone now?</Text>
    </Pressable>
  );
}
```

In `HomeContainer.tsx`, in the `below` fragment replace the help `Pressable` block with `<HomeHelpRow onPress={openHelp} />` and add `import { HomeHelpRow } from '../presentation/components/HomeHelpRow';`. Remove `Pressable` and `Text` from the `react-native` import if nothing else in the file uses them (`grep -n "Pressable\|<Text" HomeContainer.tsx`).

- [ ] **Step 2: Curly quotes in the reflection**

In `ReflectionsSection.tsx` replace

```tsx
        <Text className="text-t-sub text-happy-label-3">"{mostRecent.thought}"</Text>
```

with

```tsx
        <Text className="text-t-sub text-happy-label-3">“{mostRecent.thought}”</Text>
```

- [ ] **Step 3: Create `BurstHost.tsx`**

```tsx
// home.html `homeBurst`: when a check-in or calm minute earns, a ring and six dots fly out from the Today row's badge
// (or the row itself once its badge has gone). Nothing under Reduce Motion, and nothing after a crisis match (`quiet`).
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { HOME_COLORS } from '@/src/components/ui/happy-home/homeColors';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';
import { subscribe } from '@/src/lib/rewardChipBus';

const OPEN = Easing.bezier(0.23, 1, 0.32, 1); // --open
const DOTS = [[-30, -26], [28, -30], [-40, 6], [40, 2], [-8, -42], [14, -40]] as const;

function Dot({ t, dx, dy, white }: { t: SharedValue<number>; dx: number; dy: number; white: boolean }): React.JSX.Element {
  const style = useAnimatedStyle(() => ({
    opacity: 1 - t.value,
    transform: [{ translateX: dx * t.value }, { translateY: dy * t.value }, { scale: 1 - 0.7 * t.value }],
  }));
  return (
    <Animated.View
      style={[
        { position: 'absolute', left: -4, top: -4, width: 8, height: 8, borderRadius: 4, backgroundColor: white ? '#ffffff' : HOME_COLORS.energy },
        white ? { boxShadow: `0 0 0 1.5px ${HOME_COLORS.energy}` } : null,
        style,
      ]}
    />
  );
}

function Burst({ x, y }: { x: number; y: number }): React.JSX.Element {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withTiming(1, { duration: 600, easing: OPEN }); }, [t]);
  const ring = useAnimatedStyle(() => ({ opacity: 1 - t.value, transform: [{ scale: 0.2 + 1.5 * t.value }] }));
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x, top: y }}>
      <Animated.View style={[{ position: 'absolute', left: -23, top: -23, width: 46, height: 46, borderRadius: 23, borderWidth: 3, borderColor: HOME_COLORS.energy }, ring]} />
      {DOTS.map(([dx, dy], i) => <Dot key={i} t={t} dx={dx} dy={dy} white={i % 2 === 0} />)}
    </View>
  );
}

export interface BurstHostProps {
  /** a Today row's badge (or row) per kind, filled by the rows as they mount */
  anchors: React.RefObject<Record<string, View | null>>;
  /** the view the bursts are positioned inside */
  rootRef: React.RefObject<View | null>;
}

export function BurstHost({ anchors, rootRef }: BurstHostProps): React.JSX.Element {
  const reduced = useReducedMotion();
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  useEffect(() => subscribe((hint) => {
    const target = anchors.current?.[hint.sourceId];
    const root = rootRef.current;
    if (reduced || hint.quiet || !target || !root) return;
    target.measureInWindow((tx, ty, tw, th) => root.measureInWindow((rx, ry) => {
      const id = Date.now();
      setBursts((b) => [...b, { id, x: tx + tw / 2 - rx, y: ty + th / 2 - ry }]);
      setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 700);
    }));
  }), [anchors, rootRef, reduced]);
  return <>{bursts.map((b) => <Burst key={b.id} x={b.x} y={b.y} />)}</>;
}
```

- [ ] **Step 4: Register the anchors**

In `TodayRow.tsx` add the prop and attach it. Change the props to

```tsx
export interface TodayRowProps { row: TodayRowVM; onPress: () => void; onMore: () => void; onAnchor?: (view: View | null) => void }
```

change `Badge` to `function Badge({ pay, anchor }: { pay: NonNullable<TodayRowVM['pay']>; anchor?: (view: View | null) => void }): React.JSX.Element` and put `ref={anchor}` and `collapsable={false}` on its outer `View`; change the row to `export function TodayRow({ row, onPress, onMore, onAnchor }: TodayRowProps)`, give the outer wrapper `<View ref={row.pay ? undefined : onAnchor} collapsable={false} className="flex-row items-center gap-1">`, and render the badge as `{row.pay ? <Badge pay={row.pay} anchor={onAnchor} /> : null}`.

In `TodayCard.tsx` add `onAnchor?: (kind: TaskKind, view: View | null) => void;` to `TodayCardProps` (import `type TaskKind` from `../../../data/todayTasks`), destructure it, and render `<TodayRow … onAnchor={(v) => onAnchor?.(row.taskKind, v)} />`.

In `CompanionDeck.tsx`: add `const anchors = useRef<Record<string, View | null>>({});` and `const rootRef = useRef<View>(null);` (import `useRef`), put `ref={rootRef} collapsable={false}` on the root `<View className="pb-12">`, pass `onAnchor={(kind, v) => { anchors.current[kind] = v; }}` to `TodayCard`, and render `<BurstHost anchors={anchors} rootRef={rootRef} />` as the last child of the root view (import it from `../presentation/components/BurstHost`).

- [ ] **Step 5: Verify**

Run: `npx tsc --noEmit -p . 2>&1 | grep -E 'HomeHelpRow|BurstHost|TodayRow|TodayCard|CompanionDeck|ReflectionsSection|HomeContainer'` Expected: no output.
Run: `npx oxlint src/domains/home` Expected: no errors.
Parity: pick a mood in the Check-in sheet (while Energy is charging): a ring and six dots burst from the Check in row's "+5" badge, then the reward chip shows. Complete a calm minute: burst on its row. No burst with Reduce Motion on. The help row shows the lifebuoy and sits 48 pt below the last block with a hairline above; the reflection's quote marks are curly.

- [ ] **Step 6: Commit** (only if asked)

```bash
git add src/domains/home/ui/presentation/components/HomeHelpRow.tsx src/domains/home/ui/presentation/components/BurstHost.tsx src/domains/home/ui/presentation/components/TodayRow.tsx src/domains/home/ui/presentation/components/TodayCard.tsx src/domains/home/ui/presentation/views/ReflectionsSection.tsx src/domains/home/ui/containers/HomeContainer.tsx src/domains/home/ui/containers/CompanionDeck.tsx
git commit -m "feat(home): add the help row icon, curly quotes and the reward burst" -- src/domains/home/ui/presentation/components/HomeHelpRow.tsx src/domains/home/ui/presentation/components/BurstHost.tsx src/domains/home/ui/presentation/components/TodayRow.tsx src/domains/home/ui/presentation/components/TodayCard.tsx src/domains/home/ui/presentation/views/ReflectionsSection.tsx src/domains/home/ui/containers/HomeContainer.tsx src/domains/home/ui/containers/CompanionDeck.tsx
```

---

## Task 13: The parity pass

No new code unless a comparison fails. This is the gate that says the UI phase is done.

**Files:** whatever a failed comparison points at. Record each fix under its row below.

- [x] **Step 1: Static checks across everything touched** — tsc clean, lint only pre-existing complexity warnings, no file over 300 lines (checked 2026-12-08).

```bash
npx tsc --noEmit -p . 2>&1 | grep -E 'happy-home|domains/home|domains/companion|app/tabs/screens/\(gamification\)'
npx oxlint src/domains/home src/domains/companion src/components/ui/happy-home
wc -l $(git ls-files -m -o --exclude-standard -- src app | grep -E '\.tsx?$') | awk '$1>300 && $2!="total"'
```

Expected: the first two print nothing (lint may print the repo's existing complexity warnings); the third prints no file over 300 lines. Fix anything it names before continuing.

- [ ] **Step 2: Side-by-side, slot by slot**

On the iPhone 14 simulator (390 x 844) against the HTML in a 390 pt window, for each of morning, day, sunset and night, capture and compare these states. Tolerance: 2 pt on positions, exact on colours. Tick each in this plan as it passes.

| Region | States |
|--------|--------|
| Header chip row | with and without a lifetime count; Quests dot on and off; night glyphs |
| Speech bubble | idle line; after a mood answer; Away line; a 12-word line (edge clamp) |
| Energy card | charging at 0, 7, 15; ready; away at 10 percent and 90 percent; back; returned; Wander |
| Today card | default four rows; one done; one skipped; one paused (hidden); empty; with a named user |
| Reflections | one reflection; several; with and without the "Keep it safe" row |
| Help row | position and icon |
| Sheets | Help; Check-in (before and after a pick); Calm; Bamboo ledger (empty, short, long); Trail map (adventure 0, 3, 9, 10, 35, 72); Edit today; Add to today; editor (new, existing); task actions |
| Views | Quests (all three sections, a claimed row, an unmet weekly row) |
| Return Story | walk with each caption; Skip mid-walk; Find card; no-Find card |

- [ ] **Step 3: The Account view (audit only)**

`AccountScreen` was ported to `.acctv` earlier. Open it beside the HTML Account view (signed in) and list every visible difference (hero crop, tile sizes, switch colours, row heights, Delete card gap) under "Account differences" at the foot of this plan, for Phase 2. Do not fix them here.

- [ ] **Step 4: Reduce Motion, Dynamic Type, Night**

Turn Reduce Motion on: the striped bar and rail, Happi's stride, the Trail pip pulse, the bubble's pop, the sheet rise, the Find card's rise and the reward burst are all still or instant, and the Return Story goes straight to its card. Set Dynamic Type to the largest accessibility size: Today rows, the Energy card, sheets and the Quests view wrap and scroll without clipping and every control stays 44 pt. Set the device clock to night: header glyphs white, bubble legible, the Return Story and sheets unchanged.

- [ ] **Step 5: Frame rate**

On an iPhone 11 device, open `/dev/happi-playground`: run the Trail for 10 s and the Return Story for 12 s with Home's new always-on animations (stripes, stride) mounted behind: the UI-thread frame readout averages at least 58 fps for each (the epic's 60 fps gate allowing for readout error, as stories 7.8 to 7.11 read it). Then leave Home and confirm the Perf Monitor falls to idle (no looping animation left running).

- [ ] **Step 6: Known gaps to carry, not fix**

Record in the pull request description: the native toolbar placement (D1); the Find thumbnail drawn at rest, not cheering (`HappiStatic` has no pose); the Trail map's current-stop pulse is an approximation of the box-shadow keyframes; the editor's "Counts when you" is a chip row, not a `<select>`; `HEAD_TOP_AT` calibrated by eye; the Return Story under Reduce Motion goes straight to the card instead of tap-through captions (an earlier accessibility choice, unchanged).

- [ ] **Step 7: Commit any fixes** (only if asked)

Explicit pathspecs for the files each fix touched; message `fix(home): <what the comparison found>`.

---

## Phase 2 (the next plan, not this one)

- Today progress and "done" from the activity log; every kind pays its rung (`journal`, `practice`, `habit`, `lesson` included), the daily cap, and the "first check-in of a day pays once" rule; the burst for habits.
- Quests computed over the log (picks fixed per day, weekly areas, specials), claim as a ledger write, and the nightly auto-claim with its "kept for you" line.
- Today task sync to the backend; a task's reminder time scheduling a notification.
- The Account differences listed in Task 13, Step 3.
- The legacy (non-Companion) hero retired once Companion ships to production.

## Account differences

Recorded during Task 13, Step 3 by reading code and CSS only (no simulator). Signed-in Account only; the guest branch (`Guest Profile`, `Sign in to save progress`, `Sign in or create account`, A:77-90, 135-140) has no prototype counterpart (the prototype opens the sign-in sheet instead) and is not listed. Tolerance: 2 pt on positions, exact on colours. The prototype is `home.html` with `happy-ui.css` linked after it (so `--bw` is 1px, body line-height is 1.45, weights come from `--w-body` 500 / `--w-strong` 700).

Path key: **A** `src/screens/AccountScreen/AccountScreen.tsx`, **R** `app/tabs/screens/(settings)/account.tsx`, **H** `.agents/home.html`, **U** `.agents/happy-ui.css`, **G** `global.css`, **I** `src/components/ui/happy-scene/HappiIcon.tsx`, **M** `src/components/modals/SignOutConfirmationModal.tsx`, **L** `src/locales/en/settings.json`, **T** `src/theme/typography.ts`. Contrast ratios computed from the hex values in G.

| # | Difference | App (file:line) | Prototype (file:line) | Gap |
|---|---|---|---|---|
| 1 | Typeface of all Account text | No `font-nunito*` or `font-body` class on any `<Text>` (A:76-180); Uniwind sets no default family and there is no `defaultProps` patch in `src/` or `app/` | Nunito everywhere: body `font-family` (H:33), `.hero b` and `.tile b` inherit it (H:276, 283) | Probably the platform system font on every heading, caption and row. Confirm on device. Same pattern in `HelpSheet.tsx:17-18` |
| 2 | Header bar content | Native Stack header with a centred title "Account", 18 pt / 700, `#142414` (R:15-28) | `.bar` holds only the back button, no title (H:272, 499) | One extra element (title) |
| 3 | Back button box and colour | 40 x 40 box, `hitSlop` 12, chevron stroke `#142414` (R:29-45) | `.ib` 44 x 44, chevron `currentColor` = `--accent` `#44633f` (H:50, 499) | Colour `#142414` vs `#44633f` (exact miss); visual box -4 pt (hit area 64 pt, fine). Chevron centre x unverified (prototype 30 pt) |
| 4 | Header vs hero in dark | Header `#f2f8ef` and title/chevron `#142414` hard-coded (R:20, 22, 26, 39); hero is `bg-happy-tint`, which becomes `#1a2f1a` in dark (A:72, G:383) | Light only (`color-scheme: light`, H:25) | In dark, a light header over a dark hero: visible seam. Needs a token, not a hex |
| 5 | Hero bottom corners | `rounded-b-[28px]` (A:72) | Square, full-bleed (H:273) | 28 pt radius vs 0 |
| 6 | Hero to first heading | `pt-5` = 20 pt (A:94) | Hero `margin-bottom` 24 collapses with h3 `margin-top` 16, so 24 (H:273, 278) | -4 pt |
| 7 | Hero Happi crop and scale | `HappiIcon size={76}` inside the 96 pt circle (A:74); viewBox `20 20 195 155`, so drawn 76 x 60.4, scale 0.390 (I:14, 33) | svg fills the 96 x 96 circle, viewBox `40 -14 180 184`, scale 0.522 (H:274-275, 512) | Happi about 25% smaller (0.390 vs 0.522); about 10 pt empty ring plus about 8 pt letterbox top and bottom; the window starts at y 20 vs -14 (less headroom shown) |
| 8 | Hero Happi ring and shadow | `border border-happy-sep/50` and `shadow-sm` (A:73) | None (H:274) | 1 pt ring and a drop shadow to remove |
| 9 | Hero Happi outfit | `HappiIcon` takes only `pose` and `size`, no gear (I:16-19, A:74) | `Closet.applyTo(hp)` dresses the equipped gear (H:512) | Likely missing outfit; needs a device check with a non-default outfit |
| 10 | Hero heading face and weight | `font-display text-t-h font-extrabold`: Fredoka 24 pt, weight 800 (A:76); Fredoka is loaded at 400-700 only (T:10-13) | Nunito 24 px / 700 (H:276) | Typeface Fredoka vs Nunito; weight 800 vs 700 |
| 11 | Curly quotes | `"You're signed in"` (A:77), `can't` (A:167): straight apostrophes | `You’re signed in` (H:500), `can’t` (H:478): U+2019 | 2 strings. No middle dot appears in the Account view itself; see #24 |
| 12 | Hero height | Fixed boxes 146 pt (8 + 96 + 12 + 4 + 2 + 24 + 4); text line boxes unset (G:24-31 define no `--line-height`) | Fixed boxes 144 pt; body line-height 1.45 (U:34) gives 34.8 + 18.85 line boxes, hero about 197.7 pt | Estimate: app hero 2 to 8 pt shorter (depends on resolved face). Device check |
| 13 | Section heading weight (4 headings) | `font-semibold` 600 (A:95, 110, 124, 132) | `--w-body` 500 (H:278) | 600 vs 500 |
| 14 | Section heading top gap (3 headings: Reminders, Your data, Account) | `mt-6` = 24 pt (A:110, 124, 132) | `margin-top` 16 (H:278) | +8 pt each, +24 pt in total |
| 15 | Tile gap | `gap-3` = 12 pt (A:96) | `gap: 8px` (H:280) | +4 pt (tiles 173 pt wide vs 175 pt at 390 pt) |
| 16 | Tile caption weight | `font-semibold` 600 (A:98, 102) | Inherits 500 (H:282) | 600 vs 500 |
| 17 | Tile numeral size and face | "Practices completed" `font-display text-t-title font-bold`, Fredoka 28 pt (A:99); "This week" `text-t-lead`, 20 pt (A:105) | Both Nunito 34 px / 700 (`--t-num`; H:283, 15) | -6 pt and -14 pt; typeface; the app's two numerals differ (28 vs 20), the prototype's match (34 and 34) |
| 18 | Tile height | 16 + caption + 4 + numeral + 16, about 86 pt (estimate; A:97-99) | 16 + 17.4 + 2 + 49.3 + 16 = about 100.7 pt (H:281-283, U:34) | About -14 pt. Device check |
| 19 | Tile and card outline | `border border-happy-sep/50`, 1 pt, on 2 tiles and 4 cards (A:97, 101, 111, 125, 133, 148) | No border (H:279, 281) | 1 pt hairline (`#e5e5e5` at 50%) on 6 surfaces |
| 20 | Row label weight | `font-semibold` 600 on Daily reminder, Backup, Sign out, Delete account (A:113, 127, 143, 150) | `--w-body` 500 (H:288) | 600 vs 500 |
| 21 | Backup value colour | `text-happy-label-3` `#767676`, 4.54:1 on white (A:128) | `--label-2` `#4b4b4b`, 8.72:1 (H:291) | Exact colour miss |
| 22 | Switch off colour | `#e5e5e5` for both `trackColor.false` and `ios_backgroundColor` (A:117, 119), 1.26:1 on the white card | `color-mix(--label-3 45%, transparent)` over white = `#c1c1c1` (H:292), 1.80:1 | Off track `#e5e5e5` vs `#c1c1c1`. On colour `#44633f`, thumb white and 51 x 31 match |
| 23 | Switch touch target and label | Only the native Switch (51 x 31) responds; the row text is inert; no `accessibilityLabel` (A:112-120) | The whole 56 pt row is the `role="switch"` button (H:288, 505) | Hit target 31 pt tall (below 44) vs 56 pt; accessible name missing |
| 24 | Reminder time row and picker | Toggle on schedules a fixed 20:00 at once; no Time row (A:44-56) | On shows a second row "Time" + value (H:506) and opens a sheet "Morning · 8:00 AM / Evening · 8:00 PM / Pick a time" (H:480-481, 531) | Missing row (+57 pt in the card when on), missing picker, two middle-dot labels |
| 25 | Bottom padding | `paddingBottom: 64` (A:71) | 24 pt + safe-area bottom (H:270), 58 pt with a 34 pt inset | +6 pt on a home-indicator phone, +40 pt without |
| 26 | Dark: Backup value | `text-happy-label-3`, `#5a6a5a` on card `#1a2a1a` = 2.62:1 (A:128, G:381, 388) | Light only | Fails 4.5:1. Using `label-2` (as #21 asks) gives 6.63:1 |
| 27 | Dark: Delete account text | `text-happy-danger` `#B3402E` on `bg-happy-surface` = 2.65:1 (A:150, G:83, 381) | `--danger` `#B3402E` on white, 5.69:1 (H:297) | `text-happy-danger-ink` (G:389) gives 4.78:1 |
| 28 | Dark: hard-coded ring and switch colours | Ring track `#e5e5e5` (11.99:1, glaring), ring value `#44633f` on `#1a2a1a` = 2.23:1 (A:104); switch on `#44633f` = 2.23:1 against the card (A:117) | Light only (H:286-287, 294) | No dark tokens; value and on-track fall under 3:1 |
| 29 | Delete confirm form | Centred card, radius 16, padding 20, no close button; scrim `absolute inset-0` inside the screen, so the native header stays undimmed (A:162-164) | Bottom sheet, radius 24 top only, padding 24 16 24+inset, 44 x 44 close button top right, scrim `rgba(0,0,0,.4)` over the whole app (H:65-68, 478) | Sheet vs dialog; radius, padding, close button; header band not dimmed. Scrim alpha matches (A:163 `bg-black/40`) |
| 30 | Delete confirm buttons | 8 pt gap (`mb-2`) between Delete and Keep (A:172); flat red fill, no rim | No gap (H:56, 119); `.btn.warn` keeps the 4 pt `#29452a` bottom rim because it does not override `border-bottom` (H:56, 298) | +8 pt; 4 pt dark-green rim under the red button (prototype quirk, decide whether to port) |
| 31 | Dark: Keep my account | `text-happy-label-3` `#5a6a5a` on `#0f1a0f` = 3.10:1 (A:179, G:380, 388) | Same token, 4.54:1 on white (H:119) | Fails 4.5:1 for 13 pt text in dark only |
| 32 | Sign-out confirm | Native iOS sheet (330 pt detent): icon badge, title "Sign Out?", "Are you sure you want to sign out? You'll need to sign in again to access your journals.", side-by-side "Cancel" and "Sign Out" with icons (M:59-116, L:221) | Sheet: "Sure you want to sign out?", "Happi will be here when you’re back.", stacked full-width "Sign out" + text button "Stay signed in" (H:476-477) | 4 strings differ, layout differs (badge, side-by-side buttons) |

Matches (no Phase 2 work): page `#f7f7f7`; hero tint `#f2f8ef`; avatar 96 pt, white fill; hero top padding 8 and bottom 24; hero subtitle 13 pt / 500 / `#4b4b4b`; section headings 13 pt, `#4b4b4b`, side inset 4, bottom 8; tile padding 16, radius 24; card radius 24, padding 16, row min-height 56; Delete card gap 16 pt (A:148 `mt-4` = H:296); ring 22 pt, r 7.5, stroke 3.5, `#44633f` on `#e5e5e5` (`ProgressRing.tsx:21-37` = H:284-287); Backup value 15 pt / 500; Keep-my-account 13 pt / 500 / `#767676` / 44 pt; Delete CTA 56 pt, white on `#B3402E` (5.69:1); all section titles, labels and "Backed up just now", "Joined {Month YYYY}".

Could not determine from code alone: resolved font face and line boxes on device (#1, #10, #12, #17, #18); whether Uniwind applies the `prefers-color-scheme` block at G:378 (all dark rows); whether native header height and chevron x equal the prototype's `inset + 44` and 30 pt (#3); whether `HappiIcon` can show the equipped outfit (#9).
