---
title: "Home opens on Happi's Den"
type: feature
ticket: '1'
created: '2026-12-04'
status: built
baseline_revision: '6b21ee31dd2a53ab39bcd4b4a4e08967c728f362'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - '_bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md'
  - 'DESIGN.md'
  - '.agents/home.html'
  - '.agents/happi-den.js'
  - '.agents/happi.js'
  - '.agents/happi-closet.js'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Home's hero is a static scene. Happi cannot live in a room, react to touch, or carry a Bamboo balance, and the shared Happi motion sits inside onboarding, so nothing else can build on it without importing onboarding.

**Approach:** Move the Happi motion to `src/components/ui/happy-scene/`, then add the `companion` domain: a `CompanionSource` port with a build-constant-gated `localSource` fake, a snapshot cache, and a `DenHero` that Home composes in place of today's hero on development and preview builds only. Hatch's final step makes the first-time call.

## Boundaries & Constraints

**Always:** Companion imports no other domain; Home composes it. Nothing outside `src/domains/companion` imports it except via `src/domains/companion/index.ts`. No file under Companion or `happy-scene/` imports onboarding. Source is chosen by `__DEV__ || process.env.EXPO_PUBLIC_COMPANION_FAKE === '1'`, and `localSource` is required only inside that constant's branch. `localSource` never stores `phase`, never earns from the clock, and returns the closed `Outcome` set. The client never computes pay. 300-line file cap; no new dependency. Every string passes the FR-35 word list: no streak, loss, urgency or guilt copy.

**Never:** Wardrobe, hanger button, Items on Happi, Energy and Adventure card, pay pills, Return Story, Trail map (tickets 7.2 to 7.6). Welcome pose after a gap (FR-30). Rest Mode (parked). Legacy coin wallet and Rewards Shop. Amending the hatch screens beyond the one call at the final step. Rewriting onboarding's own screens beyond import paths.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Den on Home | fake on, hatched user, no network, 390×844 | Den hero ≥ 420 px, Happi ≥ 190 px, five slots visible, five tabs, deck and count chip intact | none |
| Clock slot | clock 05:59, 06:00, 11:00, 17:00, 21:00 | Night, Morning, Daytime, Sunset, Night; pose evening, wave, content, content, evening; flips within 60 s with no remount | none |
| Boop and Pet | tap Happi; rub across head; "Boop Happi" button | ~0.6 s squash; cheek and nod; balance and counters unchanged; repeatable | under Reduce Motion expression changes, no movement |
| Gaze | touch a point, Reduce Motion off | eyes follow, settle after ~2 s idle | Reduce Motion on: eyes stay centred |
| Help sheet | open from toolbar or help row | no Happi mounted; back when it closes | none |
| Hatch gift | `init` runs, then repeats (lost reply or relaunch) | balance 100, one +100 ledger row, Beanie owned; repeat returns `already`, balance still 100 | first call fails offline: marked pending, retried on each Home open until `ok` or `already` |
| Date shift | balance 100, device date +30 days | balance 100, no new ledger row | none |
| Offline relaunch | had loaded once, dev switch answers offline | Den and balance from last snapshot | no cache yet: Den renders from defaults, no balance chip |
| Production | production-profile build | today's hero, no Den, chip or ledger; bundle has no `localSource` | none |

</frozen-after-approval>

## Code Map

- `src/domains/onboarding/ui/containers/{happiPoses,happiMotionEngine,useHappiGuideMotion,useHappiAnimatedProps}.ts` -- move to `src/components/ui/happy-scene/`. `happiPoses.ts:4` imports onboarding `GoalId` and keys five poses by it (lines 69-73).
- `src/domains/onboarding/ui/presentation/components/{HappiStage,HappiIcon,ThoughtCloud}.tsx` -- move with them (`HappiIcon` is used by Account and imports all four; it is not in AD-C23's list but leaving it behind keeps a shared consumer in onboarding). `ThoughtCloud` is imported by `useHappiAnimatedProps`.
- `src/domains/onboarding/domain/enums.ts:2` -- `GoalId` lives here (8 importers). Move the enum to `src/types/goal.ts`; this file re-exports it so those importers do not change.
- 35 importers use absolute `@/src/domains/onboarding/ui/...` deep paths: Home (4), Thought Catcher, Lessons picker, Account, Insights empty state, `components/exercise/steps/*`, ABC (2), Behavioral Activation (2), legacy chat (8), hatch (13 under `hatch/ui/presentation/`). A prefix replace repoints them. `HappiHeadSvg.tsx` and `HappiGuideStage.tsx` are dead; leave them and mention.
- `src/domains/onboarding/domain/crisis.ts` -- not Happi motion, no move needed. Thought Catcher (`ThoughtCatcherContainer.tsx:12,268`), ABC (`useAbcCrisisGuard.ts`) and BA (`baHelp.tsx`) keep stepping Happi aside through their own props; the import-path edit must not change that.
- `src/domains/home/ui/containers/HomeContainer.tsx` (240 lines) -- composes the hero (`HomeSceneHeader` at :158), count chip is inside `HomeSceneHeader.tsx:43-65`, `helpOpen` state at :36 with the modal at :222-228, `crisisActive` hardcoded at :95.
- `src/domains/home/data/homePrefs.ts` -- copy its versioned key, defaults merge and serialized read-modify-write chain for the snapshot cache.
- `src/domains/onboarding/hatch/ui/containers/HatchOnboardingContainer.tsx:113-128` -- `finish()`; add the first-time call before `onComplete()`.
- `src/components/ui/happy-scene/HappiRig.tsx` -- shared rig, unchanged here (yaw, gear and colour props are story 7.2's).
- `src/hooks/useReducedMotion.ts` -- Reduce Motion hook, already used by the Happi hook.
- `eas.json` -- profiles `simulator-preview`, `ios-simulator`, `development`, `preview`, `production`; only `production` sets `env` today.
- `.agents/happi-den.js` (slot art, palettes, motes, bulbs, parallax), `.agents/home.html` (chip, ledger sheet, copy), `.agents/happi.js` (boop, pet, gaze numbers), `.agents/happi-closet.js` (Beanie, seed, starter pieces) -- vanilla SVG and DOM; every one needs an RN port. `react-native-svg` 15.16, Reanimated 4.7, gesture-handler 3.3, `expo-haptics` are installed.

## Tasks & Acceptance

**Execution:**
- [x] `src/types/goal.ts`, `src/domains/onboarding/domain/enums.ts` -- extract `GoalId`, re-export from onboarding -- clears the one onboarding import in `happiPoses`
- [x] the 7 files above and the 35 importers -- `git mv` into `src/components/ui/happy-scene/`, repoint imports, run `tsc` -- move first, nothing else changes (criterion 12)
- [x] `src/domains/companion/domain/timeSlot.ts` -- pure `timeSlot(now)` returning `morning | day | sunset | night` (boundaries 06/11/17/21) and its home pose -- the mockup's key names, not the arch doc's `evening`
- [x] `src/domains/companion/data/source.ts` -- `Outcome` (20 values), `CompanionSnapshot`, `LedgerRow`, and `CompanionSource` with `init(tz)`, `sync()`, `ledger(cursor?)`; later stories add the other methods -- the port every story reads through
- [x] `src/domains/companion/data/localSource.ts` -- AsyncStorage fake seeded from `happi-closet.js`: `init` pays 100 and grants the Beanie once, `ledger` newest first, `sync` returns the snapshot, a dev-only offline switch makes calls answer `offline`
- [x] `src/domains/companion/data/snapshotCache.ts` -- `companion:snapshot:<user_id>` plus an init-pending marker; a returned snapshot always replaces the cache
- [x] `src/domains/companion/data/getSource.ts`, `useCompanionSnapshot.ts` -- constant-gated `require`, react-query `sync` with cache fallback, retry of a pending `init` on each Home open
- [x] `src/domains/companion/ui/{DenScene,denPalettes,DenSlots}.tsx` -- port the five slots, four skies, motes, bulbs, parallax to `react-native-svg` + Reanimated; static under Reduce Motion
- [x] `src/domains/companion/ui/{DenHero,useDenTouch}.tsx` -- Den plus live Happi (moved `HappiStage`), tap squash, rub nod, touch gaze, "Boop Happi" button, `timeSlot` re-check each minute, Reduce Motion behaviour
- [x] `src/domains/companion/ui/{BambooChip,LedgerSheet}.tsx` -- chip ("N Bamboo", 44 px target), ledger sheet newest first with a two-line explainer
- [x] `src/domains/companion/index.ts` -- public entry: `DenHero`, `useCompanionSnapshot`, `initCompanion`
- [x] `src/domains/home/ui/containers/HomeContainer.tsx` -- when the constant is on, render `DenHero` instead of `HomeSceneHeader`, keep the count chip, unmount Happi while `helpOpen`; constant off keeps today's hero
- [x] `src/domains/onboarding/hatch/ui/containers/HatchOnboardingContainer.tsx` -- call `initCompanion` in `finish()`, never block `onComplete()`
- [x] `eas.json` -- `EXPO_PUBLIC_COMPANION_FAKE=1` in `development`, `preview`, `simulator-preview`; `production` untouched

**Acceptance Criteria:** the 12 Given/When/Then criteria in the story file, verbatim; each is covered by a task above or the I/O matrix.

## Implementation Notes

- User chose to proceed on a dirty tree (2026-12-04). Uncommitted backend story 1 work is present and is not part of this story: `supabase/migrations/20261203000000_practice_completion_triggers.sql`, `src/domains/practice/`, `src/domains/insights/data/insightObservation.repo.ts`, `src/domains/thoughtCatcher/ui/containers/ThoughtCatcherContainer.tsx`, `src/hooks/useExerciseFlow.ts`, `src/hooks/useExerciseMutation.ts`, `src/screens/ExerciseFlowScreen/`, `src/types/exerciseFlow.ts`. Review of this story must exclude them. `ThoughtCatcherContainer.tsx` appears in both: only its Happi import lines belong here.
- No test files: user rule (never write tests unless asked).

## Plan Change Log

## Review Triage Log

Round 1 (2026-12-04, lens: quick). No intent_gap or bad_plan entries, so no loopback.

| # | Finding | Verdict | Route | Evidence |
|---|---------|---------|-------|----------|
| 1 | Gaze and camera lean dead under the 64×64 "Boop Happi" Pressable (`LiveHappi.tsx:40-50`) | low | rejected | Real: the Pressable is a later sibling of the touch surface, so touches that start on it never reach `onTouchStart`. Harm is a missed eye glance and sway on a small region while the squash still plays, so a person cannot tell anything is missing; the fix needs coordinate plumbing or an a11y change that cannot be checked without a device. Known minor gap, surfaced to the human. |
| 2 | Default fake Den shows four slots, lights branch unreachable (`localSource.ts:13`, `DenScene.tsx:136`) | low | patch | Real: `STARTER_DEN.lights` is `''` and nothing sets `fairy`. Criterion 1 names lights among the five slots and criterion 5 needs bulbs on screen to be switched off, so a hatched fake user must show them. One-word seed change. |
| 3 | Bamboo chip text and ledger numeral fail 4.5:1 in dark appearance (`BambooChip.tsx`, `LedgerSheet.tsx:55`) | medium | patch | Real: `--color-happy-accent` (#44633f) is not redefined in `global.css`'s dark block while `happy-surface` becomes #1a2a1a, about 2.2:1; `app.json` sets `userInterfaceStyle: automatic`. Criterion 7 requires 4.5:1. |
| 4 | Camera lean not reset when `LiveHappi` unmounts (`useDenTouch.ts:67-70`, `:93-97`) | low | patch | Real: cleanup clears the 2.2 s gaze timer that would call `settle`, and `camera` lives in `DenHero`, so opening help within 2 s of a touch leaves the Den shifted until the next touch. One-line reset. |
| 5 | Reduce Motion expression overdrives the mouth (`useDenTouch.ts:75`) | low | patch | Real: `Cheer` has `mouth: 1`, so `1 + 0.6` is drawn at Y scale 1.6 (`happiMotionEngine.ts:198`). One clamp. |
| 6 | Motes, front foliage and vignette painted under Happi; `halo` ported but unused (`DenScene.tsx`, `DenHero.tsx`) | low | rejected | Real but negligible: the foliage and the 0.16 vignette sit at the corners, clear of Happi, and the motes are 1.8-unit specks. Fixing it means splitting `DenScene` into back and front components composed around Happi. |
| 7 | `Result.snapshot` nullable and `ledger` rejects, against arch seam 1 (`source.ts:29`) | low | rejected | The plan's own tasks keep the cache in a separate `snapshotCache`, so offline has no snapshot to return; the type is explicit and commented, and the code compiles against it. Later stories read the real type, not the doc. Making it non-null moves the cache into the source. |
| 8 | `useTimeSlot` added to the public entry; `HomeContainer` owns the minute check and runs it in production (`index.ts:5`, `HomeContainer.tsx:100`) | low | rejected | Home needs the slot for the toolbar tint and night copy, so it cannot sit only inside `DenHero`. Production runs a no-op timer: `setSlot` with an unchanged value bails out, and the hero is unchanged. No named harm. |
| 9 | Static `StyleSheet`/inline styles where `AGENTS.md:41` says Tailwind (`LiveHappi.tsx:40`, `DenScene.tsx:121`, `BambooChip.tsx:32`) | low | patch | Real for the two `View`s with `StyleSheet.absoluteFill`; `absolute inset-0` is already used in the repo. The `Svg` cannot take `className`, and `fontVariant: tabular-nums` as a style is the repo's own pattern (`EnergyCard.tsx:48`, `flSummary.tsx:74`), so both stay. |
| 10 | Fake state and init-pending marker are device-global, cache is per user (`localSource.ts:8`, `snapshotCache.ts:10`) | low | rejected | Real for a second account on one dev or preview device, but it only affects the fake, and a per-user key needs the user id plumbed into a source whose port has none. |

## Design Notes

Defaults the sources leave open (each reversible; flagged at the checkpoint):
- Parallax follows the PRD and AD-C21, with the camera swaying toward the touch point and off under Reduce Motion; the mockup's `home.html` leaves the room still.
- Chip label and button name follow the criteria ("N Bamboo", "Boop Happi"), not the mockup's wording.
- Ledger explainer is trimmed to two lines. When the ledger call fails the sheet shows the balance, the explainer and a neutral "History shows when you're back online."
- "Hatched user" is the presence of a cached snapshot or a pending-init marker; `init(tz)` takes `Intl.DateTimeFormat().resolvedOptions().timeZone`.
- Slot key is `sunset` (mockup and story); the arch doc's `evening` collides with Night's pose name.

```ts
// bundle gate: a top-level import always bundles; this branch is stripped in production
const COMPANION_FAKE = __DEV__ || process.env.EXPO_PUBLIC_COMPANION_FAKE === '1';
export const getSource = (): CompanionSource | null =>
  COMPANION_FAKE ? require('./localSource').localSource : null;
```

## Verification

**Commands:**
- `npx tsc --noEmit` -- expected: no new errors over the 315 baseline
- `npx oxlint src/domains/companion src/components/ui/happy-scene src/domains/home src/domains/onboarding` -- expected: no new warnings
- `grep -rn "domains/onboarding" src/domains/companion src/components/ui/happy-scene` -- expected: no output
- `grep -rn "domains/companion" src app --include='*.ts' --include='*.tsx' | grep -v "domains/companion/index\|^src/domains/companion"` -- expected: only `domains/companion` entry imports
- `EXPO_PUBLIC_COMPANION_FAKE= npx expo export --platform ios` then search the bundle for `localSource` and the fake's storage key -- expected: neither found

**Manual checks (if no CLI):**
- On a development build: 390×844 Home, five tabs, deck reachable, count chip in place; Boop, rub and button; Reduce Motion on; help sheet unmounts Happi; hatch gives 100 once; date +30 days leaves 100.
- Open onboarding, hatch, Thought Catcher, ABC, Behavioral Activation, Lessons picker, Account, Insights empty state and mood check-in: Happi looks and moves as before, and steps aside after a crisis phrase.
