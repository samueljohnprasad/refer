---
title: 'Send Happi on an Adventure'
type: feature
ticket: '4'
created: '2026-12-05'
status: built
baseline_revision: '039b050333c636a9e71f8a20ad0204823560d714'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: []
review_loop_iteration: 0
context:
  - '.agents/happi-closet.js'
  - '.agents/home.html'
  - '_bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md'
  - '_bmad-output/initiative-happy-product-direction/architecture-happi-growth-and-economy/architecture-happi-growth-and-economy.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Companion's fake is phase-less (`localSource.ts`'s own header comment: "it keeps no phase and never earns from the clock"). Energy/Adventure/daily-cap is pure greenfield; `stage` is a seeded, never-advanced snapshot field; the Ledger sheet already promises "Practice fills Happi's Energy" / "After an Adventure, practice earns Bamboo" with nothing behind it; Check-in/Catch-a-thought/Calm-minute save in three different domains that must never import Companion (AD-C1), so there is no path today for a save to pay anything.

**Approach:** Add a `Phase`-driven Adventure/Energy state to the fake (new `adventureJobs.ts` sibling file: constants + pure helpers + `send`/`skip`/`arrive`/`earn`/`sync` jobs, ported verbatim from `.agents/happi-closet.js`'s `RUNG`/`CAP`/`DAY_CAP`/`FULL_ENERGY_BAMBOO`/`TRIP_MS`/`STAGES`/`goal`/`earn`/`send`/`skip`/`arrive`), derive `stage` live from `adventuresCompleted` instead of the dead stored field, and build the one new piece of cross-domain plumbing the architecture doc already named but never built — seam 5's neutral `emitRewardHint`/`RewardChipHost` bus (`src/lib/rewardChipBus.ts`) — so Check-in/Catch-a-thought/Calm-minute can report an earn without importing Companion.

## Boundaries & Constraints

**Always:** Only `src/lib/rewardChipBus.ts` (neutral, no domain import) is imported by the three Practice-side save points; `RewardChipHost` (new, Companion-owned, mounted once in `app/_layout.tsx`) is the only place that calls `CompanionSource.earn()` and owns chip rendering. Every new fake job is `load → roll → validate → mutate → save → answer`, same shape as `buyJob`. `stage` is derived (`stageFor(adventuresCompleted)`), never a second stored source of truth — `buyCoatJob`'s `coatUnlocked(coat, stage)` call is updated to pass the derived value. Away→Back and the daily rollover are lazy (checked on every `load`, via a shared `rollAdventure` helper), not a background timer — matches `.agents/happi-closet.js`'s `rollDay()`. SOS (`HomeContainer`'s two "Need to talk" triggers) calls the new `skip()` action in addition to opening the help sheet, same as the prototype's `skip()` (fast-forwards `tripEndsAt` to now; does not cancel the trip or its payout). `quiet` only ever flows from `ThoughtCatcherContainer`'s existing `draft.helpShown` (the one real crisis-match signal among the three actions today) — Check-in and Calm-minute always pass `quiet: false`, since neither currently detects crisis.

**Never:** No Return Story/Find-card narrative, no Trail map's 10-stop progress UI, no Find/Item granting on arrival (story 7.5 owns all of this — `arrive()` here pays Bamboo and advances `adventuresCompleted`/`stage` only); no notification scheduler (story 7.6); no new Today-list rows (epic-today-list's story 9.1); no backend/`rpcSource` change; no edit to `WardrobeScreen.tsx`'s existing Coat-gating UI beyond the one `stage`-source change named above; no `DenScene`/`DenSlots`/`denLayout.ts` change.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Earn while Charging, below goal | phase charging, energy 5, kind calls for +10 | energy -> 15 (capped at `goalFor`), phase stays charging | None |
| Earn crosses the goal | phase charging, energy 10, goal 15, kind +10 | energy -> 15, +30 Bamboo once, phase -> ready | None |
| Earn while Ready/Away/Back | phase ready | no mutation, outcome `not_met`, no chip | None |
| Earn while Returned, under caps | phase returned, kind paid 1x today, day total 40 | kind count -> 2, Bamboo added, capped at `DAY_CAP - paid` remaining | None |
| Earn while Returned, kind capped | kind already paid 3x today | no Bamboo added, outcome `capped`, "Logged." chip | None |
| `send()` not Ready | phase charging | no mutation, outcome `not_met` | None |
| `skip()` while Away | phase away, tripEndsAt future | tripEndsAt -> now; next `load` rolls phase to back | None |
| `skip()` not Away | phase charging/ready/back/returned | no-op, outcome `not_met` | None |
| App reopened after 4 days | `lastOpenedAt` 4 days old | next `sync()` snapshot carries `justReturnedAfterGap: true` once, `lastOpenedAt` advances to now | None |
| Quiet earn (crisis match) | `ThoughtCatcherContainer` saved with `draft.helpShown` true | energy/Bamboo apply normally; `RewardChipHost` renders nothing | None |

</frozen-after-approval>

## Code Map

- `src/domains/companion/data/adventureJobs.ts` (new) -- `Phase`, `EarnKind` types; `RUNG = {checkin:{e:5,b:5}, catch:{e:10,b:10}, calm:{e:5,b:5}}`, `CAP=3`, `DAY_CAP=120`, `FULL_ENERGY_BAMBOO=30`, `TRIP_MS=30*60_000`, `GAP_MS=3*24*60*60_000` (all ported verbatim from `.agents/happi-closet.js:218-221`); `goalFor(adventuresCompleted)` (`<8 ? 15 : 20`, `:381`); `stageFor(adventuresCompleted)` (same thresholds as `STAGES`, `:221`, reusing the `Stage` type from `source.ts`); `freshAdventure(now)`; `rollAdventure(s, now)` (lazy away->back + day rollover, mirrors `rollDay()` `:383-389`); exported job factories `sendJob`, `skipJob`, `arriveJob` (pay `20 + (adventuresCompleted*7)%21` -- the fixed {20,27,34} cycle, `:433`), `earnJob(kind, quiet)`, `syncJob()` (applies `rollAdventure` + the one-shot `justReturnedAfterGap` check against `lastOpenedAt`, advancing it every call) -- each imports `load`/`save`/`answer`/`ledgerRow`/`LEDGER_CAP`/`FakeState` from `localSource.ts` (newly exported there, see below), same `load -> roll -> validate -> mutate -> save -> answer` shape as `buyJob`.
- `src/domains/companion/data/localSource.ts` -- add `export` to `load`, `save`, `answer`, `ledgerRow`, `LEDGER_CAP`, and the `FakeState` interface (mechanical visibility change only, zero behavior change) so `adventureJobs.ts` can import them; extend `FakeState` with one nested `adventure: AdventureState` field (not flat fields -- keeps this file's growth small); `fresh()` seeds `adventure: freshAdventure()`; remove the standalone `stage: Stage` field from `FakeState`/`fresh()` (dead, never mutated per investigation) and derive it in `snapshotOf` instead: `stage: stageFor(s.adventure.adventuresCompleted)`; `buyCoatJob`'s `coatUnlocked(coat, s.stage)` call becomes `coatUnlocked(coat, stageFor(s.adventure.adventuresCompleted))`; `snapshotOf` adds `phase`, `energy`, `energyGoal: goalFor(...)`, `adventuresCompleted`, `tripEndsAt` from `s.adventure`; wire the exported `localSource` object's four new entries (`send: () => online(sendJob())`, `skip: () => online(skipJob())`, `arrive: () => online(arriveJob())`, `earn: (kind, quiet) => online(earnJob(kind, quiet))`) and replace the current trivial `sync: () => online(async () => answer('ok', await load()))` with `sync: () => online(syncJob())`. Stay at or under 300 lines -- if the nested nudges it over, trim nothing else; the budget was sized for this.
- `src/domains/companion/data/source.ts` -- extend `CompanionSnapshot` with `phase: Phase`, `energy: number`, `energyGoal: number`, `adventuresCompleted: number`, `tripEndsAt: string | null`, `justReturnedAfterGap: boolean` (import `Phase` from `adventureJobs.ts`); extend `CompanionSource` with `send(): Promise<Result>`, `skip(): Promise<Result>`, `arrive(): Promise<Result>`, `earn(kind: EarnKind, quiet: boolean): Promise<Result>`; reuse the existing `Outcome` union as-is -- `too_early`/`not_sent`/`not_away`/`not_met`/`capped` already cover every new outcome this story needs (confirmed unused today, shaped for exactly this).
- `src/domains/companion/data/snapshotCache.ts` -- extend `DEFAULTS` with the same new top-level fields (`phase: 'charging'`, `energy: 0`, `energyGoal: 15`, `adventuresCompleted: 0`, `tripEndsAt: null`, `justReturnedAfterGap: false`) for cold-cache parity; no new nested-merge line needed (these are flat top-level fields, same tier as `bamboo`/`stage` today).
- `src/domains/companion/data/useAdventureActions.ts` (new) -- `send`, `skip`, `arrive`, `earn` hook methods via the existing `apply()` wrapper (extracted below), mirrors `useWardrobeActions.ts` exactly.
- `src/domains/companion/data/useApplySnapshot.ts` (new) -- the `apply()` wrapper extracted verbatim from `useWardrobeActions.ts` (query-cache write + `writeSnapshot`), imported by both `useWardrobeActions.ts` and `useAdventureActions.ts` -- genuinely shared, not speculative (DRY).
- `src/lib/rewardChipBus.ts` (new) -- seam 5, per `arch-epic-companion-client.md` line 123: `RewardSourceId = 'checkin' | 'catch' | 'calm'`; `emitRewardHint({ sourceId, quiet }: { sourceId: RewardSourceId; quiet: boolean })` and a `subscribe(listener)` using the same tiny `Set`-of-listeners pattern `.agents/happi-closet.js`'s own `listeners`/`subscribe`/`emit` already uses (no new library). No Companion import here -- this file knows nothing about `CompanionSource`.
- `src/domains/companion/ui/RewardChipHost.tsx` (new) -- subscribes to `rewardChipBus`; on a hint, reads the cached snapshot (`[...SNAPSHOT_KEY, userId]`, same key `useCompanionSnapshot.ts` uses), calls `useAdventureActions().earn(sourceId as EarnKind, quiet)`, diffs old vs new snapshot's `bamboo`/`energy` for the "+N" amounts, and renders nothing when `quiet`, nothing when outcome is `not_met`, "Logged." when `capped`, the count-up chip otherwise (same visual language as the existing Wardrobe buy/sell flow's confirm copy -- no new chip component system). Exported from `src/domains/companion/index.ts`.
- `src/domains/companion/index.ts` -- add `RewardChipHost`, a new `EnergyAdventureCard` component (below), and `useAdventureActions` to the public barrel.
- `src/domains/companion/ui/EnergyAdventureCard.tsx` (new) -- reads `CompanionSnapshot`'s `phase`/`energy`/`energyGoal`/`tripEndsAt`; five small branches (Charging: progress bar to `energyGoal`; Ready: "Off you go" button calling `useAdventureActions().send()`; Away: a plain trail illustration + a countdown to `tripEndsAt` computed from `snapshot.serverNow`, not `Date.now()` locally; Back: "Hear the story" button calling `arrive()`; Returned: no card, or a brief "Welcome back" line when `justReturnedAfterGap`). No Trail-map stops UI (R14/story 7.5).
- `src/domains/home/ui/containers/HomeContainer.tsx` (290 lines, near the 300 cap) -- import `EnergyAdventureCard`, `RewardChipHost` from `@/src/domains/companion`; render `<EnergyAdventureCard snapshot={companion.snapshot} />` once, directly below the `DenHero`/`HomeSceneHeader` branch, only when `companion.enabled`; replace both `onPress={() => setHelpOpen(true)}` call sites (lines 169, 264) with one shared `openHelp` callback that also calls the Adventure `skip()` action. If this pushes the file over 300 lines, extract `openHelp` + the card's render branch into a one-line wrapper rather than touching anything else in the file.
- `src/domains/exercises/data/loggingEvents.ts` (51 lines) -- add `companionReturnAfterGap(): void` and `companionCapHit(kind: EarnKind): void`, same bare `posthog?.capture(...)` shape as every existing function here (metadata only, no free text); called from `RewardChipHost` (cap hit, on outcome `capped`) and from wherever `justReturnedAfterGap` is first read (gap event) -- simplest is inside `RewardChipHost`'s effect that watches the snapshot, or directly in `EnergyAdventureCard` on mount when the flag is true; pick whichever avoids a second place reading the same flag.
- `src/domains/home/ui/presentation/views/MoodCheckInView.tsx:35-39` (`handlePress`) -- add `emitRewardHint({ sourceId: 'checkin', quiet: false })` (import from `@/src/lib/rewardChipBus` only, no Companion import) alongside the existing `logEmotion`/`onAnswer` calls.
- `src/domains/thoughtCatcher/ui/containers/ThoughtCatcherContainer.tsx:112-118` (the existing `entrySaved` logging effect) -- add `emitRewardHint({ sourceId: 'catch', quiet: draft.helpShown })` in the same effect, same idempotency guard (`savedLogged.current !== entryId`) that already gates `entrySaved`.
- `src/screens/ExerciseFlowScreen/useExerciseFlowActions.ts` (`handleSave`, the `isFreshCompletion` branch) -- add `emitRewardHint({ sourceId: 'calm', quiet: false })` only when `exerciseType === 'mindful_breathing_1min'` (this handler is shared by every exercise type; only the Calm-minute one is in R12's scope here).
- `app/_layout.tsx` -- mount `<RewardChipHost />` once in the root render tree, alongside the other always-mounted providers/modals.
- Reuse, do not change: `src/domains/onboarding/domain/crisis.ts` (`matchesCrisis`, read not imported-fresh -- `ThoughtCatcherContainer` already imports it); `catalog.ts`'s `isoDay` (reused by `adventureJobs.ts` instead of redefining it); `coatCatalog.ts`'s `coatUnlocked` (signature unchanged, only its caller's `stage` argument source changes); `src/domains/onboarding/hatch/ui/presentation/screens/{EnergyCard,TodayCard}.tsx` (left exactly as-is, no import, no reference).

## Tasks & Acceptance

**Execution:**
- [x] `adventureJobs.ts` (new) -- constants, `goalFor`/`stageFor`/`rollAdventure`/`freshAdventure`, `sendJob`/`skipJob`/`arriveJob`/`earnJob`/`syncJob` -- ports `.agents/happi-closet.js`'s economy numbers and state machine verbatim
- [x] `localSource.ts` -- export the five internals, nest `adventure: AdventureState`, derive `stage`, wire the five new/changed `localSource` entries -- the fake gains a real phase/economy without growing past 300 lines (298)
- [x] `source.ts` -- extend `CompanionSnapshot`/`CompanionSource` -- the full target shape AC1-AC10 read against
- [x] `snapshotCache.ts` -- extend `DEFAULTS` -- cold-cache parity
- [x] `useApplySnapshot.ts` (new) + `useWardrobeActions.ts` (extract `apply()`) + `useAdventureActions.ts` (new) -- shared mutation wrapper, one new hook
- [x] `rewardChipBus.ts` (new) -- seam 5's neutral bus, per the architecture doc's own (unbuilt) spec
- [x] `RewardChipHost.tsx` (new) + `EnergyAdventureCard.tsx` (new) + `index.ts` (barrel) -- the subscriber/earn-caller and the Den's new phase-driven card
- [x] `HomeContainer.tsx` -- render the card, wire SOS's two triggers to `skip()`
- [x] `loggingEvents.ts` -- `companionReturnAfterGap`, `companionCapHit`
- [x] `MoodCheckInView.tsx`, `ThoughtCatcherContainer.tsx`, `useExerciseFlowActions.ts` -- one `emitRewardHint` call each, at the save points already identified

**Acceptance Criteria:**
- Given the refined story's 10 Given/When/Then requirements (story-send-happi-on-an-adventure.md), when each is exercised by inspection against the implementation, then every one holds, including AC7/AC8's explicit non-scope of the Today list's own rows.
- Given any of the three Practice save points, when its file is inspected, then it imports only `@/src/lib/rewardChipBus`, never anything under `@/src/domains/companion` (AD-C1).
- Given the app builds, when `npx tsc --noEmit` runs, then no new error appears in touched files.

## Implementation Notes

- `RewardChipHost` is mounted in `src/components/layout/RootLayoutNav.tsx`, not `app/_layout.tsx` as the Code Map literally named -- `AuthProvider` and the `QueryClientProvider` (which the host reads via `useAuth`/`useQueryClient`) are both set up inside `RootLayoutNav`, so a sibling in `app/_layout.tsx` would render outside that context and crash. Mounted alongside the file's other always-mounted overlays (`AnonymousPurchaseClaimPrompt`, `FloatingHappyAssistant`, `TransitionOverlay`), matching the plan's intent ("alongside the other always-mounted providers/modals").
- `EnergyAdventureCard`'s Away state uses plain text for the countdown rather than a custom trail illustration (the Code Map's "plain trail illustration" nice-to-have) -- out of scope to hand-build bespoke art for this pass; add if design wants visual parity before ship.
- Verified: `npx tsc --noEmit -p .` shows zero new errors in any touched or new file (checked by name, not only by the plan's directory-substring grep, which also catches one pre-existing, unrelated error in `ExerciseCompletionContainer.tsx`'s missing `../types` module -- confirmed pre-existing via `git log`/`git status`, not touched by this story). `grep -rn "domains/companion" src/domains/thoughtCatcher src/domains/exercises src/screens/ExerciseFlowScreen src/domains/home/ui/presentation/views/MoodCheckInView.tsx` returns no matches (AD-C1 holds).
- No device/simulator available in this environment, so the Manual checks above are unexercised; the I/O & Edge-Case Matrix was instead checked by code inspection against `adventureJobs.ts`'s job implementations.
- Found and fixed during implementation review (before formal review): `RewardChipHost`'s outcome check was a denylist (only excluded `not_met`), so any outcome besides `ok`/`capped` — `unknown` (e.g. a production build with no `source`), `offline` — fell through to `show({energy:0, bamboo:0})`, rendering a visible pill with empty text. Changed to an allowlist: `quiet` always suppresses, `capped` shows "Logged.", anything other than `ok` shows nothing, only `ok` computes the real chip. Re-verified with `tsc --noEmit` (same single pre-existing, unrelated error in `ExerciseCompletionContainer.tsx`) and the AD-C1 grep (still no matches).

## Plan Change Log

## Review Triage Log

Pass 1 (quick lens, 2026-12-05): 3 `patch`, 1 `false` — 0 high, 0 medium (1 of the patches is medium-equivalent, see below), 0 low (1 of the patches is low-equivalent), 0 maybe-false.
- `medium`, `patch`: `EnergyAdventureCard.tsx`'s `msLeft` computes `drift = Date.now() - new Date(serverNow).getTime()` then returns `tripEndsAt - (Date.now() - drift)` — algebraically this is just `tripEndsAt - serverNow`, a constant independent of real elapsed time, so the 1 s `setInterval` recomputes the identical frozen value every tick. Verified: the two `Date.now()` calls inside one function call are the same instant, so they cancel exactly. Violates AC2's "a clock counting down." Fix: drop the drift dance (this fake's `serverNow` is the same device's clock — there is no real skew to correct for) and compute directly against `Date.now()` each tick.
- `medium`, `patch`: `RewardChipHost.tsx`'s `companionReturnAfterGap()` call reads `after?.justReturnedAfterGap` from the query cache immediately after its own `earn()` call — but `earnJob`'s `snapshotOf` always hardcodes `justReturnedAfterGap: false` (only `syncJob` ever sets it true, and `sync()` runs through `useCompanionSnapshot.ts`'s own query, never through `RewardChipHost`). Verified by tracing both paths: this call site can never read `true`, so the AC5/R16 telemetry is dead code despite the Tasks checklist marking it done. Fix: move the one-shot fire into `EnergyAdventureCard` (which already destructures `justReturnedAfterGap` from the real `sync()`-driven snapshot), guarded by a ref so it fires once; remove the unreachable check from `RewardChipHost`.
- `low`, `patch`: `RewardChipHost.tsx` checks `if (hint.quiet) return;` before the `outcome === 'capped'` branch, so a save that is both quiet (crisis match) and cap-hit never calls `companionCapHit`. Verified against AC9's own wording ("nothing crisis-related leaves the device") — `companionCapHit(kind)` carries no crisis signal and fires for every cap-hit regardless of crisis, so it is not "crisis-related" data; AC6 says the cap-hit event fires whenever the cap is hit, with no quiet exception. Developer-facing harm: the cap-hit metric undercounts whenever a cap-hit coincides with a crisis-matched save. Fix: fire `companionCapHit` before the quiet short-circuit; quiet still suppresses only the visible chip.
- `false`: "diff includes an unrelated file outside this story's scope" (the epic-engagement-logging 6.15 ticket doc). Verified: that file was already staged in the working tree before story 4's planning or implementation began this session (present in `git status` at session start, several commits before `baseline_revision`). It is not part of story 4's change set and will be excluded from its commit by explicit pathspec, as it was from the two prior commits in this session.

## Design Notes

- `stage` moves from a stored-but-dead field to a derived one in the same story that first gives it a real lever (`adventuresCompleted`) -- storing two numbers that must stay in sync (`stage` and the count it's derived from) is the kind of drift bug this epic has already paid for once (story 3's pass-1 loopback); deriving it is strictly less code and cannot drift.
- `quiet` is real only for `catch` (the one action with an actual crisis detector wired to it today, `ThoughtCatcherContainer`'s `draft.helpShown`). `checkin`/`calm` pass `quiet: false` as a plain literal, not a guessed detector -- adding crisis detection to those two screens is out of this story's scope and not implied by any AC.
- The reward-chip bus is new code, not a reuse of something already built -- the ticket's own Notes assumed it existed; ground-truth investigation found zero occurrences anywhere in the repo. Building it is still in-scope (not a second goal): AC8's phase-aware earn calls are impossible without it, since the three save points live in domains that must not import Companion (AD-C1), and the architecture doc already specifies its exact shape, just never implemented it.
- `RewardChipHost` renders zero UI for a non-quiet, non-capped, off-phase (`not_met`) earn -- matching AC8's "no pill/chip" literally, distinct from AC6's "Logged." zero-Bamboo chip on `capped`.

## Verification

**Commands:**
- `npx tsc --noEmit -p . 2>&1 | grep -E 'domains/companion|domains/thoughtCatcher|domains/home|ExerciseFlowScreen|lib/rewardChipBus'` -- expected: no output for touched files
- `grep -rn "domains/companion" src/domains/thoughtCatcher src/domains/exercises src/screens/ExerciseFlowScreen src/domains/home/ui/presentation/views/MoodCheckInView.tsx` -- expected: no matches (AD-C1)

**Manual checks (no device available):** charging an action earns Energy and flips to Ready at goal; "Off you go" moves to Away with a counting-down clock sourced from `serverNow`; opening the help sheet while Away force-ends the trip; "Hear the story" pays Bamboo and bumps `adventuresCompleted`/`stage`; a 4th same-day Catch-a-thought save shows "Logged." with 0 Bamboo; a save made right after a crisis match shows no chip at all.

