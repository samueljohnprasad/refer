# Thought Catcher Style Match Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the Expo Thought Catcher look and feel like `.agents/thought-catcher.html`, the design source of truth, with no behaviour change.

**Architecture:** The structure is already ported (working tree: `situation`, `isTrue`, `checkpoint` steps, `KeepCard`, `AnswersAccordion`). This plan is a style-parity pass over the existing presentation components: fix spacing-scale drift, fonts, colours, the tactile chip, the Sky drawing, icon stroke weight, and the CSS motion. A small shared `ExerciseIcon` and `Chip` replace per-site Feather icons and the inline chip copy. All logic stays in `ThoughtCatcherContainer` and `domain/`.

**Tech Stack:** Expo SDK 58, RN 0.88 (New Architecture, `boxShadow` incl. `inset`), Uniwind + Tailwind v4 (`global.css` `@theme`), react-native-reanimated 4.7.1, react-native-svg.

**Spec:** `.agents/thought-catcher.html` (page `<style>`) plus `.agents/happy-ui.css`. `happy-ui.css` is linked after the page style and wins on shared names. Tokens: `global.css` `@theme inline`. **Assumption:** "match the expo styles with this thought catcher exercise" means *Expo conforms to the HTML*, not the reverse. The HTML was last changed 2026-11-28 (a Closet hook only); the Expo components date from 2026-11-19/21, so drift is in the details below, not the structure.

## Global Constraints

- **No tests.** Standing user rule: never write test cases (unit, e2e, snapshot). Verification is `npx tsc --noEmit`, `npx oxlint` and the side-by-side checklist at the end.
- **No commits or pushes** unless the user asks. The working tree is already dirty (this feature's structural port plus unrelated Companion work). Do not stage, revert or reformat anything outside the files listed. Use `git diff --stat` as the checkpoint instead of a commit.
- **Spacing scale:** Tailwind v4 numeric utilities are `N x 4px`. The prototype's `--sp-5` (24) is `6`, `--sp-6` (32) is `8`, `--sp-7` (48) is `12`. `sp-1..sp-4` equal `1..4`. Never write `5` where the prototype says `--sp-5` (that is 20, not 24).
- **`rem` in the prototype is 17px** (`html{font-size:17px}`).
- **Body default** (happy-ui `body`): Nunito, weight 500, line-height 1.45, size 17px. RN `Text` has no such default, so any prototype text that inherits 17px needs an explicit `text-t-body`.
- **Fredoka (`font-display`) is used only on** `.ask .say h1` and `.keep .rf`. The verdict headline (`.verdict h1`) and the rating word (`.read b`) are **Nunito**. Do not add `font-display` elsewhere.
- **Rims are `boxShadow`, not borders**, where the prototype uses `box-shadow` (inset rims on the writing fields, the tactile chip rim). `border-bottom` stays a real border where the prototype uses one (`.btn`).
- **Colours** are the prototype hexes: sep `#e5e5e5`, rim `#cfcfcf`, surface-2 `#f7f7f7`, tint `#f2f8ef`, ink `#5f7f58`, ink-rim `#29452a`, accent `#44633f`, label `#142414`, label-2 `#4b4b4b`, wash/hue-catch `#e6f0e2`. The page's `--warm` (`#eef3ea`) is overridden by happy-ui's `--tint` on picked chips.
- **Motion pattern:** `Animated.View className=... entering={...}` as in `src/domains/home/ui/moments/MomentHost.tsx`. Reanimated's default `ReduceMotion.System` must stay in effect (no overrides).
- **Expo-only steps** (trap chips, recall chip, `SavedEntryCard` hard variant, `RecallWhySheet`) keep their behaviour. They pick up the new look only through the shared `Chip` / chrome.

## Review Focus

Failure modes the spec implies that the tasks do not otherwise force, most likely first. Each is a manual check inside its owning task:

1. **Keyboard open on a writing step:** the footer now pads `16 + bottom inset`. Continue must stay visible and not leave a big dead band above the keyboard. (Task 2)
2. **Largest accessibility text size:** fixed `leading-[Npx]` can clip. Check one chip row and the sentence bubble at the largest Dynamic Type size. (Tasks 3 and 4)
3. **Reduce Motion on:** no slide, pop or fade (rain is already static). (Task 8)
4. **Sky at f = 0, 0.5, 1:** the face must stay inside the cloud (smile, flat, frown). This is the core of the rewrite. (Task 5)
5. **Tapping a suggestion unmounts the chip mid-press** (`hidden` once there are words). The pressed state must not stick or warn. (Task 3)

---

## Prototype → Expo delta map (what each task fixes)

| # | Prototype | Expo today | Task |
|---|---|---|---|
| 1 | `.ask` margin `16 0 24` | `mt-4 mb-5` = 16/20 | 4 |
| 2 | `.me` (17px/1.35) then `.ask`, margins collapse to 16 | bubble `mb-4` + ask `mt-4` = 32; bubble text has no size (RN 14) | 4 |
| 3 | `.ask` (24) then `.qrs` (16) collapse to 24 | isTrue chips `mt-4` = 40 | 3 |
| 4 | `.btn` padding `12 24`; press sinks (translateY 2 and rim 4→2) | `px-5` = 20; press only translates | 2 |
| 5 | footer bottom `16 + safe-area` | `pb-6` = 24, no inset | 2 |
| 6 | toast `bottom 80 + inset`, padding `12 24` | `bottom-28` (112), `px-5` | 2 |
| 7 | icons stroke 2.5 | Feather (stroke 2) | 1, 2, 6, 7 |
| 8 | `.qr` answer chip: white, 2px sep border, 3px rim, sinks; picked = tint + ink | flat grey chips | 3 |
| 9 | `.qr[data-use]` suggestion: flat, weight 500, picked = tint + inset ink ring | `#eef3ea` + border, weight 600 | 3 |
| 10 | `.tb` padding `24 24 16`; `.tb`/`.frame` rims are inset shadows (no height change) | `pt-5`; real `borderBottom` | 4 |
| 11 | textarea min-heights 9rem/6rem = 153/102, line-heights 1.3/1.4 | 144/96, no leading | 4 |
| 12 | intro `.scene svg` fills width (viewBox 160x120) | container 160:96 letterboxes the art | 4 |
| 13 | `.read b` Nunito; `.ctl` `padding-top 24` | `font-display`; no pad | 5 |
| 14 | Sky: cloud scales about its base (96,102); face unscaled; mouth scaleY about its centre; rain `--accent` | face scales with cloud and drifts; mouth scales about the group origin; rain `#5f7f58` | 5 |
| 15 | `.keep` background `--wash` `#e6f0e2` | `bg-happy-tint` | 6 |
| 16 | `.verdict h1` Nunito 24/700 | `font-display` | 6 |
| 17 | `.ans` chevron: rotated 9px border | Feather chevron | 6 |
| 18 | `.btn.ghost.save` disabled looks the same | `opacity: .7` | 6 |
| 19 | sheet paragraphs 17px; `p` margins collapse | no size; `mt-4`, `mt-2` | 7 |
| 20 | `enter`, `pop`, progress fill, toast, Happi fade | none | 8 |

---

### Task 1: `ExerciseIcon`, the prototype's stroke-2.5 line icons

**Files:**
- Create: `src/domains/thoughtCatcher/ui/presentation/components/ExerciseIcon.tsx`

**Interfaces:**
- Produces: `ExerciseIcon({ name, size?, color }: { name: IconName; size?: number; color: string })` where `IconName = 'back' | 'close' | 'arrow' | 'chevron' | 'bookmark' | 'bookmarkPlus' | 'bookmarkCheck'`. `size` defaults to 22 (the prototype's `IC()` size).

- [ ] **Step 1: Capture the baseline** (reused by every later task)

Run:
```bash
cd /Users/samuel.prasad/Desktop/sam/refer
npx tsc --noEmit 2>&1 | grep -c "error TS"      # record this number as BASE_TSC
npx tsc --noEmit 2>&1 | grep "src/domains/thoughtCatcher" || echo "thoughtCatcher: clean"
```
Expected: a number (the earlier session saw 315) and `thoughtCatcher: clean`. Write BASE_TSC down; later tasks must not exceed it.

- [ ] **Step 2: Create the component**

```tsx
// ponytail: the prototype's inline line icons (`IC()` in thought-catcher.html): 24-grid paths drawn at stroke 2.5.
// Feather's glyphs are stroke 2 and read lighter next to the rest of the page.
import React from 'react';
import Svg, { Path } from 'react-native-svg';

const PATHS = {
  back: 'M15 5l-7 7 7 7',
  close: 'M6 6l12 12M18 6L6 18',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  chevron: 'M9 6l6 6-6 6',
  bookmark: 'M6 3h12v18l-6-4-6 4Z',
  bookmarkPlus: 'M6 3h12v18l-6-4-6 4ZM12 7v6M9 10h6',
  bookmarkCheck: 'M6 3h12v18l-6-4-6 4ZM9 10l2 2 4-4',
} as const;

export type IconName = keyof typeof PATHS;

export function ExerciseIcon({ name, size = 22, color }: { name: IconName; size?: number; color: string }): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d={PATHS[name]} stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
```
(`bookmark` is kept for parity with the prototype's `BOOKMARK` constant; drop it if oxlint flags the unused key.)

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit 2>&1 | grep -c "error TS"` → must be ≤ BASE_TSC. Run: `npx oxlint src/domains/thoughtCatcher` → exit 0.

---

### Task 2: Chrome statics: header icons, footer, buttons, toast

**Files:**
- Modify: `src/domains/thoughtCatcher/ui/presentation/components/ExerciseChrome.tsx` (whole file below)

**Interfaces:**
- Consumes: `ExerciseIcon` (Task 1).
- Produces: `ExerciseHeader`, `ExerciseFooter`, `Toast` with **unchanged props** (the view needs no edit for this task).

- [ ] **Step 1: Replace the file**

```tsx
// ponytail: header (back, three stage segments, Get help, close), footer and toast — the wizard's frame.
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ExerciseIcon } from './ExerciseIcon';

export interface ExerciseHeaderProps {
  progress: readonly number[];
  progressText: string;
  canGoBack: boolean;
  onBack: () => void;
  onHelp: () => void;
  onClose: () => void;
}

export function ExerciseHeader({ progress, progressText, canGoBack, onBack, onHelp, onClose }: ExerciseHeaderProps): React.JSX.Element {
  const { top } = useSafeAreaInsets();
  return (
    <View className="flex-row items-center gap-3 px-3" style={{ paddingTop: 8 + top }}>
      <Pressable onPress={onBack} disabled={!canGoBack} accessibilityRole="button" accessibilityLabel="Back" style={{ opacity: canGoBack ? 1 : 0 }} className="h-11 w-11 items-center justify-center rounded-pill active:scale-[0.92]">
        <ExerciseIcon name="back" size={24} color="#142414" />
      </Pressable>
      <View className="flex-1 flex-row gap-1.5" accessibilityRole="progressbar" accessibilityLabel="Progress" accessibilityValue={{ text: progressText }}>
        {progress.map((pct, i) => (
          <View key={i} className="h-2 flex-1 overflow-hidden rounded-pill bg-happy-sep">
            <View className="h-full rounded-pill bg-happy-ink" style={{ width: `${pct}%` }} />
          </View>
        ))}
      </View>
      <Pressable onPress={onHelp} accessibilityRole="button" className="min-h-11 justify-center px-2">
        <Text className="text-t-foot font-semibold text-happy-label-2">Get help</Text>
      </Pressable>
      <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Exit exercise" className="h-11 w-11 items-center justify-center rounded-pill active:scale-[0.92]">
        <ExerciseIcon name="close" size={24} color="#142414" />
      </Pressable>
    </View>
  );
}

export interface ExerciseFooterProps {
  nextLabel: string;
  nextEnabled: boolean;
  onNext: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

// `.btn`: padding 12/24, a 4px rim under it; pressed it sinks (face moves 2px, rim shrinks to 2px).
// The ghost button has no rim, so it only moves.
export function ExerciseFooter({ nextLabel, nextEnabled, onNext, secondaryLabel, onSecondary }: ExerciseFooterProps): React.JSX.Element {
  const { bottom } = useSafeAreaInsets();
  const [down, setDown] = React.useState(false);
  const sunk = down && nextEnabled;
  return (
    <View className="flex-row gap-3 px-4 pt-3" style={{ paddingBottom: 16 + bottom }}>
      {secondaryLabel ? (
        <Pressable onPress={onSecondary} accessibilityRole="button" className="min-h-14 items-center justify-center rounded-pill bg-happy-surface-2 px-6 active:translate-y-0.5">
          <Text className="text-lg font-bold text-happy-label">{secondaryLabel}</Text>
        </Pressable>
      ) : null}
      <Pressable
        onPress={onNext}
        onPressIn={() => setDown(true)}
        onPressOut={() => setDown(false)}
        disabled={!nextEnabled}
        accessibilityRole="button"
        accessibilityState={{ disabled: !nextEnabled }}
        className="min-h-14 flex-1 items-center justify-center rounded-pill px-6"
        style={{ backgroundColor: nextEnabled ? '#5f7f58' : '#e5e5e5', borderBottomWidth: sunk ? 2 : 4, borderBottomColor: nextEnabled ? '#29452a' : '#cfcfcf', transform: [{ translateY: sunk ? 2 : 0 }] }}
      >
        <Text className="text-lg font-bold" style={{ color: nextEnabled ? '#fff' : '#4b4b4b' }}>{nextLabel}</Text>
      </Pressable>
    </View>
  );
}

// `#toast`: bottom 48 + 32 + safe-area, padding 12/24, 16px side margins.
export function Toast({ message }: { message: string | null }): React.JSX.Element | null {
  const { bottom } = useSafeAreaInsets();
  if (!message) return null;
  return (
    <View pointerEvents="none" className="absolute inset-x-4 items-center" style={{ bottom: 80 + bottom }} accessibilityLiveRegion="polite">
      <View className="rounded-pill bg-happy-label px-6 py-3"><Text className="text-center text-t-body font-bold text-white">{message}</Text></View>
    </View>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit 2>&1 | grep -c "error TS"` → ≤ BASE_TSC; `npx oxlint src/domains/thoughtCatcher` → exit 0.
Device check (Review Focus 1): open the situation step, focus the field, confirm Continue sits just above the keyboard with no oversized gap. Check the bottom gap on a home-indicator phone is `16 + 34`. Press Continue: the face drops 2px and the rim thins.

---

### Task 3: `Chip` (tactile answers, flat suggestions) and `QuickReplies`

**Files:**
- Create: `src/domains/thoughtCatcher/ui/presentation/components/Chip.tsx`
- Modify: `src/domains/thoughtCatcher/ui/presentation/components/QuickReplies.tsx`
- Modify: `src/domains/thoughtCatcher/ui/presentation/views/ThoughtCatcherView.tsx` (the `chip` helper, `trapChip`, `isTrueStep`, the starter row)

**Interfaces:**
- Consumes: nothing new.
- Produces: `Chip({ kind: 'suggestion' | 'answer'; label: string; on?: boolean; onPress: () => void; role?: 'button' | 'radio'; hint?: string })`; `QuickReplies` gains `kind?: 'suggestion' | 'answer'` (default `'suggestion'`).

**Why two kinds (from `happy-ui.css`):** `.qr` is *tactile*: white, 2px `#e5e5e5` border, a 3px rim beneath, sinks on press, and when picked becomes tint + ink border + ink rim. `.qr[data-use]` (examples, recent thoughts, the balanced samples) is *flat*: `#f7f7f7`, weight 500, no border; when in use it gets tint + an inset 2px ink ring. The starter chips (`data-start`) render **tactile** in the prototype as shipped (the CSS comment says starters should be flat, but the markup uses `.qrs`, not `.starters`). This plan follows the rendered page. To make starters flat, change one prop in Step 3d.

- [ ] **Step 1: Create `Chip.tsx`**

```tsx
// ponytail: happy-ui.css `.qr`. An answer is tactile (white, 2px rim, 3px rim beneath that it sinks into; picked = tint + ink).
// A suggestion that fills a field (`.qr[data-use]`) is flat and only rings when it is the thing in use.
import React from 'react';
import { Pressable, Text } from 'react-native';

export type ChipKind = 'suggestion' | 'answer';

const INK = '#5f7f58';
const TINT = '#f2f8ef';
const SEP = '#e5e5e5';

export interface ChipProps {
  kind: ChipKind;
  label: string;
  on?: boolean;
  onPress: () => void;
  role?: 'button' | 'radio';
  hint?: string;
}

export function Chip({ kind, label, on = false, onPress, role = 'button', hint }: ChipProps): React.JSX.Element {
  const [down, setDown] = React.useState(false);
  const answer = kind === 'answer';
  const style = answer
    ? { backgroundColor: on ? TINT : '#fff', borderWidth: 2, borderColor: on ? INK : SEP, boxShadow: `0 ${down ? 1 : 3}px 0 ${on ? INK : SEP}`, transform: [{ translateY: down ? 2 : 0 }] }
    : { backgroundColor: on || down ? TINT : '#f7f7f7', boxShadow: on ? `inset 0 0 0 2px ${INK}` : undefined };
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setDown(true)}
      onPressOut={() => setDown(false)}
      accessibilityRole={role}
      accessibilityState={{ selected: on }}
      accessibilityHint={hint}
      className="min-h-11 max-w-full justify-center rounded-pill px-4 py-2"
      style={style}
    >
      <Text className={`text-t-sub leading-[19.5px] text-happy-label ${answer ? 'font-semibold' : 'font-medium'}`}>{label}</Text>
    </Pressable>
  );
}
```

- [ ] **Step 2: Rewrite `QuickReplies.tsx`**

```tsx
// ponytail: tap-to-fill chips (`.qrs`). Examples hide once there are words, starters stay.
import React from 'react';
import { View } from 'react-native';
import { Chip, type ChipKind } from './Chip';

export interface QuickRepliesProps {
  items: readonly string[];
  onPick: (text: string) => void;
  selected?: string;
  hidden?: boolean;
  kind?: ChipKind;
}

export function QuickReplies({ items, onPick, selected, hidden, kind = 'suggestion' }: QuickRepliesProps): React.JSX.Element | null {
  if (hidden) return null;
  return (
    <View className="mt-4 flex-row flex-wrap gap-2">
      {items.map((text) => (
        <Chip key={text} kind={kind} label={text} on={selected !== undefined && selected.trim() === text} onPress={() => onPick(text)} />
      ))}
    </View>
  );
}
```

- [ ] **Step 3: Update `ThoughtCatcherView.tsx`**

3a. Imports: add `import { Chip } from '../components/Chip';`.

3b. Delete the local `chip` helper (the `const chip = (key, label, on, onPress, hint?) => (...)` block) and replace `trapChip`:

```tsx
  const trapChip = (choice: TrapChoice) => {
    const on = draft.trap === choice;
    return <Chip key={choice} kind="answer" role="radio" label={t(TRAP_LABEL_KEYS[choice])} on={on} onPress={() => p.onTrap(choice)} hint={on ? t('thoughtCatcher.trapSelectedA11y') : undefined} />;
  };
```

3c. `isTrueStep`: the chips sit right under the ask (24 gap from the collapsed `.ask`/`.qrs` margins), so drop `mt-4`:

```tsx
      <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
        {REALITY.map(([v, label]) => <Chip key={v} kind="answer" role="radio" label={label} on={draft.isTrue === v} onPress={() => p.onIsTrue(v)} />)}
      </View>
```

3d. The starter row in `writing()` (the `key === 'balanced'` line with `p.stems`) becomes tactile:

```tsx
        {key === 'balanced' && <QuickReplies kind="answer" items={p.stems.map((n) => t(`thoughtCatcher.stem.${n}`))} onPick={(stem) => p.onStarter(`${stem} `)} />}
```

Leave the trap step's "More…" pressable as it is (a flat disclosure, not an answer).

- [ ] **Step 4: Verify**

Run `npx tsc --noEmit 2>&1 | grep -c "error TS"` → ≤ BASE_TSC; `npx oxlint src/domains/thoughtCatcher` → exit 0.
Device check: isTrue chips are white with a visible rim and sink when pressed; the picked one is pale green with a green rim. Suggestion chips on the thought step are flat grey, weight medium; tapping one fills the field and the row hides without a stuck pressed state or a warning (Review Focus 5). At the largest Dynamic Type size, a two-line chip does not clip (Review Focus 2).
To flip starters to flat: change `kind="answer"` to `kind="suggestion"` on the 3d line.

---

### Task 4: Ask header, sentence bubble, writing fields, intro art

**Files:**
- Modify: `src/domains/thoughtCatcher/ui/presentation/components/AskHeader.tsx`
- Modify: `src/domains/thoughtCatcher/ui/presentation/components/SentenceBubble.tsx`
- Modify: `src/domains/thoughtCatcher/ui/presentation/components/WritingField.tsx`
- Modify: `src/domains/thoughtCatcher/ui/presentation/views/ThoughtCatcherView.tsx` (intro art container)

- [ ] **Step 1: `AskHeader.tsx`: bottom margin 24 and the h1 letter-spacing**

Change the row's classes from `flex-row items-end gap-2 mt-4 mb-5` to:
```tsx
      <View className="mt-4 mb-6 flex-row items-end gap-2">
```
and the question `Text` to add `letterSpacing: -0.24` (h1 is `-.01em` x 24):
```tsx
          <Text accessibilityRole="header" className="font-display text-t-h font-semibold leading-[28px] text-happy-label" style={{ letterSpacing: -0.24 }}>{question}</Text>
```

- [ ] **Step 2: `SentenceBubble.tsx`: collapse the double margin, give the text its real size**

In the prototype `.me` (margin-bottom 16) is followed by `.ask` (margin-top 16): the margins collapse to 16. RN does not collapse, so the bubble carries no bottom margin and the ask's `mt-4` supplies the 16. Replace the wrapper and the text classes:

```tsx
    <View className="items-end">
      <View className="max-w-[85%] bg-happy-ink px-4 py-3" style={{ borderRadius: 16, borderBottomRightRadius: 4 }}>
        <Text numberOfLines={4} className="text-t-body font-medium leading-[23px] text-white">
```
(`.me p` inherits 17px and `line-height: 1.35` = 22.95.)

- [ ] **Step 3: `WritingField.tsx`: inset rims, 24px top padding, real min-heights and line-heights**

Replace the file body below the props with:

```tsx
export function WritingField({ kind, value, placeholder, label, maxLength, onChange, autoFocus }: WritingFieldProps): React.JSX.Element {
  const input = (
    <TextInput
      multiline
      autoFocus={autoFocus}
      value={value}
      onChangeText={onChange}
      maxLength={maxLength}
      placeholder={placeholder}
      placeholderTextColor="#6b6b6b"
      accessibilityLabel={label}
      textAlignVertical="top"
      className={`font-bold text-happy-label ${kind === 'viewfinder' ? 'min-h-[153px] text-t-h leading-[31px]' : 'min-h-[102px] text-t-lead leading-[28px]'}`}
    />
  );
  if (kind === 'viewfinder') return <View className="rounded-3xl bg-happy-surface-2 px-4 pt-4 pb-3">{input}</View>;
  if (kind === 'bubble') {
    return <View className="rounded-[36px] px-6 pt-6 pb-4" style={{ backgroundColor: '#f6ecd8', boxShadow: 'inset 0 -5px 0 #ead7b5' }}>{input}</View>;
  }
  return (
    <View className="rounded-3xl p-3" style={{ backgroundColor: '#ecd496', boxShadow: 'inset 0 -5px 0 #d8b86e' }}>
      <View className="px-4 pt-3 pb-4" style={{ backgroundColor: '#fffaf0', borderRadius: 10 }}>{input}</View>
    </View>
  );
}
```
Update the file's top comment to: `// Rims are inset box-shadows (as in the prototype), so they never change a field's height.` (min-heights are the prototype's `9rem` / `6rem` at 17px per rem.)

- [ ] **Step 4: Intro art ratio**

In `ThoughtCatcherView.tsx` the intro art container has `aspectRatio: 160 / 96`, but the art's viewBox is 160x120 (`ExerciseArt` `Scene`, `exercise-art.js` `svg()`), so the art is letterboxed 20% small. Change to:
```tsx
            <View className="overflow-hidden rounded-3xl" style={{ backgroundColor: '#e6f0e2', aspectRatio: 4 / 3 }}>
```

- [ ] **Step 5: Verify**

`npx tsc --noEmit` ≤ BASE_TSC; `npx oxlint src/domains/thoughtCatcher` exit 0.
Device check: on the thought step the bubble above the Happi row is 16 apart (not 32); the bubble text is 17px; the thought field's rim is a darker band inside the bottom edge and the field height does not change when the rim is added. If `leading-[31px]` or `leading-[28px]` shifts the caret or clips the placeholder on a multiline field, remove only the leading class from that variant (known RN multiline quirk) and note it. Intro art fills the card width.

---

### Task 5: Believability step: the word, the control spacing, and the Sky drawing

**Files:**
- Modify: `src/domains/thoughtCatcher/ui/presentation/components/Sky.tsx` (whole file)
- Modify: `src/domains/thoughtCatcher/ui/presentation/components/BelievabilityScale.tsx`

**Interfaces:**
- `Sky({ f: number })` unchanged (f is 0..1). `FallingRain` already accepts `color`.

- [ ] **Step 1: Replace `Sky.tsx`**

Geometry copied from the prototype's `SKY(f)` (viewBox 200x130). The cloud scales about its base `(96,102)`; the face is *outside* the cloud group and never scales; the mouth scales in Y about its own centre `(99,93)`.

```tsx
// ponytail: the thought as weather (.sky svg), a port of thought-catcher.html's SKY(f) — sun fades and sinks,
// the cloud darkens and grows from its base, the brow furrows, the mouth flips, rain falls as f (0-1) rises.
// The face is NOT inside the cloud group: in the prototype only `.cloud` scales.
import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path, Line, G, Rect } from 'react-native-svg';
import { FallingRain } from '@/src/components/exercise/FallingRain';

const INK = '#142414';

export function Sky({ f }: { f: number }): React.JSX.Element {
  const cloud = `rgb(${Math.round(228 - f * (228 - 169))}, ${Math.round(238 - f * (238 - 191))}, ${Math.round(224 - f * (224 - 160))})`;
  const cloudScale = 0.72 + 0.28 * f;
  return (
    <View style={{ width: '100%', aspectRatio: 200 / 130 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" viewBox="0 0 200 130">
        <G transform={`translate(0 ${f * 14})`} opacity={Math.max(0, 1 - f)}>
          <Circle cx={140} cy={46} r={24} fill="#f5b942" />
          {[...Array(8)].map((_, i) => {
            const a = (i * Math.PI) / 4;
            return <Line key={i} x1={140 + Math.cos(a) * 32} y1={46 + Math.sin(a) * 32} x2={140 + Math.cos(a) * 40} y2={46 + Math.sin(a) * 40} stroke="#f5b942" strokeWidth={4} strokeLinecap="round" />;
          })}
        </G>
        <G transform={`translate(96 102) scale(${cloudScale}) translate(-96 -102)`} fill={cloud}>
          <Circle cx={64} cy={78} r={24} />
          <Circle cx={96} cy={62} r={30} />
          <Circle cx={130} cy={80} r={22} />
          <Rect x={40} y={78} width={112} height={24} rx={12} />
        </G>
        <Circle cx={86} cy={80} r={3.5} fill={INK} />
        <Circle cx={112} cy={80} r={3.5} fill={INK} />
        <Path d="M80 72L92 75M118 72L106 75" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={Math.max(0, (f - 0.6) * 2.5)} />
        <Path d="M91 91Q99 99 107 91" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" transform={`translate(99 93) scale(1 ${1 - 2 * f}) translate(-99 -93)`} />
        <FallingRain opacity={Math.max(0, (f - 0.55) * 2.2)} color="#44633f" />
      </Svg>
    </View>
  );
}
```

- [ ] **Step 2: `BelievabilityScale.tsx`: the word is Nunito, and the control block has `padding-top 24`**

Wrap everything below the sky box in a `pt-6` view and drop `font-display` from the word. The prototype's `.fill .ctl{padding-top: var(--sp-5)}` sits between `.mid` and `.read`, whose own top margin is 16.

```tsx
export function BelievabilityScale({ value, was, label, note, onChange }: BelievabilityScaleProps): React.JSX.Element {
  return (
    <View className="flex-1">
      <View className="min-h-[140px] flex-1 items-center justify-center overflow-hidden">
        <View className="w-full max-w-[240px]">
          <Sky f={value / 10} />
        </View>
      </View>
      <View className="pt-6">
        <Text className="mt-4 mb-2 text-t-title font-bold leading-[31px] text-happy-label" accessibilityElementsHidden>
          {WORD(value)}
        </Text>
        <PrototypeSlider value={value} onChange={onChange} label={label} valueText={WORD(value)}>
          {Array.from({ length: 10 }, (_, i) => (
            <View key={i} className="flex-1">
              <View
                className="flex-1 rounded-lg"
                style={i < value
                  ? { backgroundColor: '#5f7f58', borderBottomWidth: 4, borderBottomColor: '#29452a' }
                  : { backgroundColor: '#f7f7f7', borderWidth: 2, borderColor: '#cfcfcf' }}
              />
              {was != null && was > 0 && i === was - 1 && (
                <View className="absolute self-center" style={{ top: -10, borderWidth: 6, borderColor: 'transparent', borderTopColor: '#29452a' }} />
              )}
            </View>
          ))}
        </PrototypeSlider>
        <View className="mt-2 flex-row justify-between" accessibilityElementsHidden>
          <Text className="text-t-foot font-semibold text-happy-label-2">Not at all</Text>
          <Text className="text-t-foot font-semibold text-happy-label-2">Completely</Text>
        </View>
        {note ? <Text className="mt-2 min-h-[18px] text-t-foot font-semibold text-happy-label-2" accessibilityLiveRegion="polite">{note}</Text> : null}
      </View>
    </View>
  );
}
```
The ten segments are the existing block, copied unchanged (it already matches `.segs`, the 16x44 thumb and the `.was` marker).

- [ ] **Step 3: Verify**

`npx tsc --noEmit` ≤ BASE_TSC; `npx oxlint src/domains/thoughtCatcher` exit 0.
Device check (Review Focus 4): drag the slider to 0, 5 and 10 and open the page in a browser at `http://127.0.0.1:5500/.agents/thought-catcher.html`. At 0 the sun shows and the cloud is small, with a smile inside it. At 5 the mouth is a flat line. At 10 the cloud is full size, with a frown, furrowed brows and rain in `#44633f`. At no point does the face leave the cloud.

---

### Task 6: Keepsake and summary: wash, Nunito verdict, accordion chevron, icons

**Files:**
- Modify: `src/domains/thoughtCatcher/ui/presentation/components/KeepCard.tsx`
- Modify: `src/domains/thoughtCatcher/ui/presentation/components/AnswersAccordion.tsx`
- Modify: `src/domains/thoughtCatcher/ui/presentation/views/ThoughtCatcherView.tsx` (`verdict`, `deeper`, the save button, the `Feather` import)

- [ ] **Step 1: `KeepCard.tsx`**

- Remove `import { Feather } from '@expo/vector-icons';` and add `import { ExerciseIcon } from './ExerciseIcon';`.
- Card background is `--wash`: change `className="rounded-3xl bg-happy-tint px-3 pt-3 pb-6"` to `className="rounded-3xl bg-hue-catch px-3 pt-3 pb-6"`.
- Arrow: `<Feather name="arrow-right" size={20} color="#4b4b4b" />` becomes `<ExerciseIcon name="arrow" size={20} color="#4b4b4b" />`.
- The fairer thought line gets the h1 letter-spacing (`-.01em` x 28): add `style={{ letterSpacing: -0.28 }}` to the `font-display text-t-title` `Text`.

- [ ] **Step 2: `AnswersAccordion.tsx`**

Replace the Feather chevron with the prototype's rotated 9px border (`::after`: 45° closed, -135° open). Remove the Feather import and use:

```tsx
        <View style={{ width: 9, height: 9, borderRightWidth: 2, borderBottomWidth: 2, borderColor: '#142414', transform: [{ rotate: open ? '-135deg' : '45deg' }] }} />
```
in place of `<Feather name={open ? 'chevron-up' : 'chevron-down'} .../>`.

- [ ] **Step 3: `ThoughtCatcherView.tsx`**

3a. Remove `import { Feather } from '@expo/vector-icons';`; add `import { ExerciseIcon } from '../components/ExerciseIcon';`.

3b. `verdict`: Nunito, h1 tracking and line-height (happy-ui `h1` is 1.2 x 24 = 29):
```tsx
        <Text accessibilityRole="header" className="text-t-h font-bold leading-[29px] text-happy-label" style={{ letterSpacing: -0.24 }}>{title}</Text>
```

3c. `deeper` chevron:
```tsx
      <ExerciseIcon name="chevron" size={22} color="#44633f" />
```
in place of `<Feather name="chevron-right" size={18} color="#44633f" />`.

3d. Save button: `px-6`, no opacity change when saved (the prototype's disabled ghost looks the same), prototype icons:
```tsx
        <Pressable
          onPress={p.onSaveCard}
          disabled={draft.cardSaved}
          accessibilityRole="button"
          className="mt-4 min-h-14 flex-row items-center justify-center gap-2 rounded-pill bg-happy-surface-2 px-6"
        >
          <ExerciseIcon name={draft.cardSaved ? 'bookmarkCheck' : 'bookmarkPlus'} size={22} color="#142414" />
          <Text className="text-t-body font-bold text-happy-label">{draft.cardSaved ? 'Saved to coping cards' : 'Save for a difficult moment'}</Text>
        </Pressable>
```

- [ ] **Step 4: Verify**

`npx tsc --noEmit` ≤ BASE_TSC; `npx oxlint src/domains/thoughtCatcher` exit 0. Confirm no remaining `Feather` import in `ExerciseChrome`, `KeepCard`, `AnswersAccordion`, `ThoughtCatcherView`: `/usr/bin/grep -n "Feather" src/domains/thoughtCatcher/ui/presentation/components/{ExerciseChrome,KeepCard,AnswersAccordion}.tsx src/domains/thoughtCatcher/ui/presentation/views/ThoughtCatcherView.tsx` → no output. (`SavedEntryCard` keeps its own Feather check: Expo-only, out of scope.)
Device check: the keepsake card is pale sage (`#e6f0e2`), not near-white. The verdict headline is Nunito bold, not Fredoka. The accordion chevron is a thin "v" that flips on open.

---

### Task 7: Crisis sheet spacing and type

**Files:**
- Modify: `src/domains/thoughtCatcher/ui/presentation/components/CrisisSheet.tsx`

Still an RN `Modal`: see "Open decisions". This task only aligns the look.

- [ ] **Step 1: Apply the edits**

- Replace `import { Feather } ...` with `import { ExerciseIcon } from './ExerciseIcon';` and `import { useSafeAreaInsets } from 'react-native-safe-area-context';`.
- Inside the component: `const { bottom } = useSafeAreaInsets();`
- Sheet container: `<View className="rounded-t-3xl bg-happy-bg px-4 pt-6" style={{ paddingBottom: 24 + bottom }}>`
- Close button icon: `<ExerciseIcon name="close" size={22} color="#4b4b4b" />`
- Paragraphs inherit 17px in the prototype, so add `text-t-body` to all three. Margins follow the collapsed `.sheet p` rules (8 above / 16 below, adjacent paragraphs collapse to 16):
  - "988 Suicide…": `className="mt-2 mb-4 text-t-body font-medium text-happy-label-2"` (unchanged margins).
  - "In danger right now?": `className="mt-2 mb-4 text-t-body font-medium text-happy-label-2"` (was `mt-4`).
  - "Happy isn’t an emergency service…": `className="mb-4 text-t-body font-medium text-happy-label-2"` (was `mt-2 mb-4`; the previous paragraph's `mb-4` already gives the 16 gap).
- Buttons: `px-5` becomes `px-6` on Call 988, Text 988 and Keep writing.

- [ ] **Step 2: Verify**

`npx tsc --noEmit` ≤ BASE_TSC; `npx oxlint src/domains/thoughtCatcher` exit 0. Device check: open "Get help"; the sheet's bottom padding clears the home indicator, buttons are 56 tall and full width, and the spacing reads as in the prototype's sheet.

---

### Task 8: Motion: step enter, keepsake pop, progress fill, toast, Happi fade

**Files:**
- Modify: `src/domains/thoughtCatcher/ui/presentation/views/ThoughtCatcherView.tsx` (step wrapper)
- Modify: `src/domains/thoughtCatcher/ui/presentation/components/KeepCard.tsx` (pop)
- Modify: `src/domains/thoughtCatcher/ui/presentation/components/ExerciseChrome.tsx` (progress fill, toast)
- Modify: `src/domains/thoughtCatcher/ui/presentation/components/AskHeader.tsx` (Happi fade)

All easing is the prototype's `--ease`: `cubic-bezier(.32,.72,0,1)`, `--dur` 280ms. Keep reanimated's default `ReduceMotion.System`.

- [ ] **Step 1: Shared easing constant**

Add to `ExerciseChrome.tsx` (and import it where needed):
```tsx
export const EXERCISE_EASE = Easing.bezier(0.32, 0.72, 0, 1);
```
with `import Animated, { Easing, FadeInDown, FadeOut, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';`.

- [ ] **Step 2: Progress segments animate their fill (`.bar i` `transition: width`)**

Add a small component to `ExerciseChrome.tsx` and use it in the header in place of the inner `View`:
```tsx
function Segment({ pct }: { pct: number }): React.JSX.Element {
  const w = useSharedValue(pct);
  React.useEffect(() => { w.value = withTiming(pct, { duration: 280, easing: EXERCISE_EASE }); }, [pct, w]);
  const fill = useAnimatedStyle(() => ({ width: `${w.value}%` }));
  return (
    <View className="h-2 flex-1 overflow-hidden rounded-pill bg-happy-sep">
      <Animated.View className="h-full rounded-pill bg-happy-ink" style={fill} />
    </View>
  );
}
```
and in `ExerciseHeader`: `{progress.map((pct, i) => <Segment key={i} pct={pct} />)}`.

- [ ] **Step 3: Toast fades and rises (`#toast` `transition: opacity, transform`)**

Replace `Toast` so the wrapper is always mounted and the inner card enters and exits:
```tsx
export function Toast({ message }: { message: string | null }): React.JSX.Element {
  const { bottom } = useSafeAreaInsets();
  return (
    <View pointerEvents="none" className="absolute inset-x-4 items-center" style={{ bottom: 80 + bottom }} accessibilityLiveRegion="polite">
      {message ? (
        <Animated.View
          key={message}
          entering={FadeInDown.duration(280).easing(EXERCISE_EASE).withInitialValues({ opacity: 0, transform: [{ translateY: 16 }] })}
          exiting={FadeOut.duration(280)}
          className="rounded-pill bg-happy-label px-6 py-3"
        >
          <Text className="text-center text-t-body font-bold text-white">{message}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}
```

- [ ] **Step 4: Each step eases in (`main` `animation: enter`)**

In `ThoughtCatcherView.tsx`, add `import Animated, { FadeInDown } from 'react-native-reanimated';` and `import { EXERCISE_EASE } from '../components/ExerciseChrome';` (merge with the existing chrome import). Wrap the step blocks inside the `ScrollView` (all the `{step === ... && ...}` lines) in:
```tsx
        <Animated.View
          key={step}
          entering={FadeInDown.duration(280).easing(EXERCISE_EASE).withInitialValues({ opacity: 0, transform: [{ translateY: 8 }] })}
          style={{ flexGrow: 1 }}
        >
          {/* move the ten existing lines `{step === 'intro' && (...)}` through `{step === 'summary' && summary()}` in here, unchanged */}
        </Animated.View>
```
`flexGrow: 1` keeps the believability step's `flex-1` layout working.

- [ ] **Step 5: Keepsake pops (`.keep` `animation: pop .5s`)**

In `KeepCard.tsx`: `import Animated, { ZoomIn } from 'react-native-reanimated';` and `import { EXERCISE_EASE } from './ExerciseChrome';`; change the outer `<View className="rounded-3xl bg-hue-catch ...">` to
```tsx
    <Animated.View entering={ZoomIn.duration(500).easing(EXERCISE_EASE).withInitialValues({ opacity: 0, transform: [{ scale: 0.6 }] })} className="rounded-3xl bg-hue-catch px-3 pt-3 pb-6" accessibilityLabel={props.kind === 'caught' ? 'The thought you caught' : 'Your fairer thought'}>
```
and close with `</Animated.View>`.

- [ ] **Step 6: Happi steps aside while typing (`.typing .ask .happi`)**

In `AskHeader.tsx`: hide = 200ms ease-in with scale .96; show = 250ms ease-out. Replace the Happi wrapper `View`:
```tsx
  const shown = useSharedValue(happiHidden ? 0 : 1);
  React.useEffect(() => {
    shown.value = withTiming(happiHidden ? 0 : 1, { duration: happiHidden ? 200 : 250, easing: happiHidden ? Easing.in(Easing.ease) : Easing.out(Easing.ease) });
  }, [happiHidden, shown]);
  const fade = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ scale: 0.96 + 0.04 * shown.value }] }));
  ...
  {happi ? <Animated.View style={[{ width: 84, aspectRatio: 220 / 246, marginBottom: -4 }, fade]}>{happi}</Animated.View> : null}
```
with `import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';`.

- [ ] **Step 7: Verify**

`npx tsc --noEmit` ≤ BASE_TSC; `npx oxlint src/domains/thoughtCatcher` exit 0.
Device check (Review Focus 3): Reduce Motion off: each step rises 8px and fades in; the stage bar fills smoothly; the toast slides up on "Saved to coping cards"; the keepsake pops; Happi fades while the keyboard is up and returns after. Reduce Motion on: none of those animate.

---

## Final side-by-side check

Run the app on a device or simulator and open the prototype at `http://127.0.0.1:5500/.agents/thought-catcher.html` in a 390px-wide window. Walk both through the same flow and compare each screen: **intro, what happened, what did your mind say, believability (0 / 5 / 10), is it true, fairer way, believability now, summary (caught only and full), help sheet.**

| Check | Expect |
|---|---|
| Question row | Happi + tinted bubble with tail, 24px gap below, Fredoka question |
| Sentence bubble | 17px text, 16px above the question row |
| Chips | answers tactile with rim; suggestions flat |
| Fields | viewfinder grey; thought bubble cream with darker bottom band; fair frame yellow with white card |
| Sky | cloud grows from its base, face stays inside |
| Keepsake | sage wash card, Nunito verdict |
| Footer | 56px pill, 16px + inset below, sinks on press |

Run once at the end: `npx tsc --noEmit 2>&1 | grep -c "error TS"` (≤ BASE_TSC), `npx oxlint src/domains/thoughtCatcher` (exit 0), `git diff --stat -- src/domains/thoughtCatcher`.

## Not building

- **Sky value transition** (`.sky ... transition .28s`): the Sky re-renders per slider step with no easing. Add when it reads jumpy on device (drive `f` through a shared value).
- **Press spring easing** (`--spring` on `.btn` / `.qr`): state swaps are instant.
- **Footer backdrop blur**: the prototype's footer is a flex sibling, not an overlay, so there is nothing behind it to blur.
- **`max-width: 40ch` on `.sub`**, **placeholder weight 600** (RN cannot style the placeholder weight separately).
- **Expo-only screens**: the `SavedEntryCard` hard variant, `RecallChip`, `RecallWhySheet`, the trap step layout. They have no prototype counterpart.

## Open decisions (for the user, none block execution)

1. **Starter chips:** the rendered prototype shows them tactile, while the CSS comment says flat. The plan follows the render (Task 3, one-prop flip).
2. **`CrisisSheet` and `RecallWhySheet` still use RN `Modal`.** Your standing rule is `NativeSheet` for sheets. The crisis sheet is safety-critical, so this plan restyles it only. Migrating it to `NativeSheet` is a separate follow-up.
3. **Fonts on body text:** `global.css` sets `--font-sans: "Nunito"`, but no component sets a body family explicitly. Confirm on device that body text renders in Nunito (not the system font); if not, add `font-nunito` to the screen root. That one class would fix every Nunito row in the delta map.
