---
title: 'Watch Happi grow up'
type: feature
ticket: '7'
created: '2026-12-05'
status: built
baseline_revision: '5a3c3d632a493ec2fae79a580abeda3cd4f830f3'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/tickets/story-watch-happi-grow-up.md'
  - '{project-root}/.agents/happi.js'
  - '{project-root}/.agents/home.html'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Happi is always drawn Grown. The rig already takes a `grow` value and `baby.ts` holds the Cub proportions, but nothing passes the snapshot's stage in, so a Cub, Little panda or Young panda never shows on Home or the Wardrobe turntable, and a stage change has no moment.

**Approach:** Map the snapshot's stage to the prototype's four growth values (0, 0.34, 0.68, 1) and hand it to Home's Happi and the Wardrobe turntable. On Home, a stage change plays one squash and swaps the size at its low point, held back while a Return Story is open; Home reads the cached stage before Happi's first draw. A dev-only Settings row sets the fake's Adventures-completed count so every stage and crossing can be reached.

## Boundaries & Constraints

**Always:**
- The stage comes from the snapshot (`Stage` → growth 0, 0.34, 0.68, 1); the client never recomputes it (AD-C8, seam 1).
- One animated Happi per screen; the Wardrobe turn is untouched (epic C1). Size and proportions only, at yaw 0.
- The first live sync after launch is the baseline: it sets the stage with no squash. Later changes with Home mounted squash once, except while a Return Story is open (the old stage is held until it has finished closing). Reduce Motion swaps with no squash.
- Home reads the cached stage before Happi's first draw, so a cached Young account never paints a Cub first.
- New code goes in new modules where a file is near the 300-line cap: `HappiRig.tsx` 300, `HomeContainer.tsx` 295, `WardrobeScreen.tsx` 288.
- The dev count setter is reached only under `__DEV__` through a lazy `require`, so no production or preview bundle holds it (epic C2).

**Never:**
- A stage-up ceremony, overlay, copy or sound; reading or writing `last_stage_seen`.
- Growth on thumbnails: Item tiles, Coat tiles and the Return Story end card (`HappiStatic`) stay Grown, as in the prototype.
- Changing any Happi outside Companion, the stage thresholds, the count or pay in `adventureJobs.ts`, Happi's box size on Home, or Boop, Pet and gaze.
- Turned-angle growth (leg lean) and the walk: 7.8 and 7.9. The Regions and their worlds: 7.10.
- Exposing a cached snapshot to the Energy card or Return Story: only its stage is exposed, because a cached `justReturnedAfterGap` would fire its telemetry twice.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Cold start, cached Young | cache stage young, live sync pending | Happi drawn Young from the first frame; the live sync with the same stage redraws nothing | Cache read fails: Happi drawn as a Cub, as today's null snapshot |
| Cold start, stale cache | cache cub, live young | Cub first, then Young at the first live sync with no squash (baseline) | None |
| Fresh install | no cache, count 0 | Cub throughout, no squash | None |
| Crossing | Return Story open, count 6→7 | Happi holds Cub while the story is open; once it has closed, one squash, swap at the low point, Little panda | Reduce Motion: Little panda at once |
| Non-crossing return | count 7→8 | No squash | None |
| Story restored after restart | cache stage already new, story unseen | New stage from first paint; closing the story plays no squash | None |
| Dev jump while mounted | dev item 0→67, Home stays mounted | One squash on the next Home focus, then Grown | None |
| Help sheet open | `happiMounted` false | Happi unmounted; remount draws the current stage with no squash | None |

</frozen-after-approval>

## Code Map

- `src/components/ui/happy-scene/useHappiGuideMotion.ts` -- `grow` is read every render and is already a `useDerivedValue` dependency, so a changed `grow` re-derives the rig; add `squash()` beside `boop()` (shots `sy` and `sink`); fix the "static" doc comment.
- `src/components/ui/happy-scene/HappiStage.tsx` -- forwards `motion.grow` to `HappiRig`; no change.
- `src/components/ui/happy-scene/HappiRig.tsx` (300 lines) -- takes `grow`; blush, second tuft and paw pad are computed at render; Grown leaves cub slots unbound. No change.
- `src/domains/companion/ui/LiveHappi.tsx` -- Home's one Happi; calls `useHappiGuideMotion()` with no `grow`; takes `reducedMotion`.
- `src/domains/companion/ui/DenHero.tsx` -- mounts `LiveHappi` when `happiMounted`; no change.
- `src/domains/companion/data/useCompanionSnapshot.ts` -- `initialData: null`; cache read only after a failed sync; `CompanionState` is `{ enabled, snapshot }`.
- `src/domains/companion/data/snapshotCache.ts` -- `readSnapshot(userId)`; reuse.
- `src/domains/companion/data/useApplySnapshot.ts` -- `setQueryData([...SNAPSHOT_KEY, userId])` after each mutation; the cache query key must not start with `SNAPSHOT_KEY` or every focus refetches it.
- `src/domains/companion/data/source.ts` -- `Stage`.
- `src/domains/companion/data/adventureJobs.ts` -- `freshAdventure`, `goalFor`, `rollAdventure` (one Adventure per local day). Do not change.
- `src/domains/companion/data/localSource.ts` -- exports `load` and `save`.
- `src/domains/companion/data/getSource.ts` -- the `__DEV__ ||` build constant and lazy `require` pattern.
- `src/domains/companion/ui/EnergyAdventureCard.tsx` -- mounts `ReturnStoryOverlay` while `phase === 'returned' && !storySeen`; that condition is "a Return Story is open".
- `src/domains/companion/ui/ReturnStoryOverlay.tsx` -- opaque `Modal`, `animationType="fade"`.
- `src/domains/companion/ui/WardrobeScreen.tsx` (288) -- line 46 creates the turntable's motion; `snapshot` is read on line 44.
- `src/domains/home/ui/containers/HomeContainer.tsx` (295) -- line 204 `happiMounted={!helpOpen}`; change in place, no new lines.
- `src/screens/SettingsScreen/components/SettingsDevSection.tsx` (53) -- `__DEV__`-gated Developer section; add one row.
- `src/domains/companion/index.ts` -- the domain's one public entry; add the dev export.
- `.agents/happi.js` 2016-2028 (`stage()` squash: `sy` and `sink` keys), `.agents/happi-closet.js` 455-462 (`growTo`: first paint instant, later 900 ms).

## Tasks & Acceptance

**Execution:**
- [x] `src/domains/companion/data/stageGrow.ts` -- new: `STAGE_GROW: Record<Stage, number>` = cub 0, little 0.34, young 0.68, grown 1 -- the one mapping, shared by Home and the Wardrobe.
- [x] `src/components/ui/happy-scene/useHappiGuideMotion.ts` -- add and return `squash()` (the prototype's `stage()` keys scaled up because the size swaps in one step: `sy` 0, -.09 at 130 ms, +.06 at 300, 0 at 640; `sink` 0, 5, -3, 0); export `SQUASH_LOW_MS = 130`; reword the `grow` comment -- the squash covers a one-step swap.
- [x] `src/domains/companion/data/useCompanionSnapshot.ts` -- add a cache query (key `['companion','snapshot-cache',userId]`, `readSnapshot`, `staleTime: Infinity`); `CompanionState` gains `knownStage` (live, else cached, else null), `settled` (cache read or first sync done, or no source/user) and `synced` (first sync done). `snapshot` stays the live one.
- [x] `src/domains/companion/ui/useDrawnGrow.ts` -- new: reads `useCompanionSnapshot()`; returns `{ grow, squashes }`; drawn stage starts at `knownStage ?? 'cub'`; while a Return Story is open it holds; otherwise on a difference it swaps quietly (Reduce Motion, or before the first live sync is baselined) or after `STORY_FADE_MS` (350, only when it was holding) bumps `squashes` and swaps `SQUASH_LOW_MS` later.
- [x] `src/domains/companion/ui/LiveHappi.tsx` -- `const { grow, squashes } = useDrawnGrow(reducedMotion)`; `useHappiGuideMotion({ grow })`; effect calls `motion.squash()` when `squashes` changes.
- [x] `src/domains/companion/ui/WardrobeScreen.tsx` -- line 46: `useHappiGuideMotion({ pose: ActingPose.Content, grow: STAGE_GROW[snapshot?.stage ?? 'cub'] })` plus the import.
- [x] `src/domains/home/ui/containers/HomeContainer.tsx` -- line 204: `happiMounted={!helpOpen && companion.settled}`.
- [x] `src/domains/companion/data/devCount.ts` -- new: `DEV_COUNTS = [0, 6, 7, 24, 25, 66, 67]` and `setAdventuresCompleted(n)`: `load()`, `save()` with `freshAdventure()` overridden to `{ adventuresCompleted: n, phase: 'ready', energy: goalFor(n) }`.
- [x] `src/domains/companion/data/getSource.ts` -- add `getDevCount = () => (__DEV__ ? require('./devCount') : null)`; `src/domains/companion/index.ts` -- export it.
- [x] `src/screens/SettingsScreen/components/SettingsDevSection.tsx` -- one row "Happi: Adventures completed" opening an `ActionSheetIOS` with the seven counts; sets the fake and puts Happi in Ready.

**Acceptance Criteria:**
- Given counts 0, 7, 25 and 67, when Home and the Wardrobe open, then Happi is a Cub, Little panda, Young panda and Grown panda, and Item tiles, Coat tiles and the end card are unchanged.
- Given the stage changes with Home mounted and no story open, when it lands, then one squash plays and the size swaps at its low point; none on first paint or the first live sync.
- Given the crossing Adventure's Return Story, when it has finished closing, then one squash plays; none while it is open; none if the return crosses no threshold.
- Given Reduce Motion, when the stage changes, then the new size appears at once.
- Given a production build, then no bundle holds `devCount` or `localSource`.

## Implementation Notes

- The cache query sets `networkMode: 'always'` (not in the plan): without it a device that reports offline pauses the read, `settled` never turns true and Happi never mounts.
- Review patches: the swap is now timed from the squash call (`useDrawnGrow(reducedMotion, squashRef)` returns only `grow`); Happi's stage is read through a non-syncing `useCompanionStage()` so a LiveHappi remount adds no sync; the Settings row has no subtitle.
- The last acceptance criterion's `localSource` half is not met and was not introduced here: `ReturnStoryOverlay` imports `returnPay` from `adventureJobs.ts`, which imports `localSource`. A production export holds no `devCount`. Deferred (see `deferred-work.md`).
- No test files were written (the user's standing rule); the I/O matrix rows are checked by hand in the manual checks below. Manual checks are not run: no device in this session.
- Verified: `tsc --noEmit` shows no errors in the touched files (15 pre-existing under `SettingsScreen`), `oxlint` shows nothing beyond the repo's complexity rule, and no touched file is above 300 lines (`HomeContainer` 295, `WardrobeScreen` 289).
- Left out of the commit: `TrailMap.tsx` (a blank line that predates this build) and the staged `epic-engagement-logging` ticket doc.

## Plan Change Log

## Review Triage Log

Pass 1 (quick lens): 0 high, 2 medium, 1 low, 1 false, 1 pre-existing.

| Verdict | Route | Finding and evidence |
|---------|-------|----------------------|
| medium | patch | Swap timer and squash run on different clocks: `useDrawnGrow` arms `setTimeout(swap, delay + SQUASH_LOW_MS)` in the effect, but `motion.squash()` runs only after `setSquashes` re-renders and LiveHappi's effect fires, so the size swaps before the squash's low point. Confirmed in the diff. |
| medium | patch | `useDrawnGrow` calls `useCompanionSnapshot()`, which registers the focus invalidation and `refetchOnMount: 'always'`, so each LiveHappi mount (the help sheet closing) syncs again; a later sync replaces `live.data`, which also ends a one-shot "Welcome back" earlier. Confirmed in `useCompanionSnapshot.ts`. |
| low | patch | The new Settings row has `subtitle="Sets her stage and Ready"`; AGENTS.md line 89 forbids subtitles by default and `subtitle` is optional on `SettingsItem`. |
| false | none | `TrailMap.tsx` blank line: it was already in the working tree before this build (git status at session start) and is not part of this change; it stays out of the commit. |
| low | defer | "No bundle holds `localSource`" is unmet: `ReturnStoryOverlay.tsx` imports `returnPay` from `adventureJobs.ts`, which imports `localSource` (line 6); present since story 5, not introduced here. The plan's last acceptance criterion overreached; `devCount` is absent from a production export, as verified. |

## Design Notes

**Hard swap, not a tween.** The prototype tweens `grow` over 900 ms inside its squash. Here a changed `grow` re-renders `HappiRig`, which recomputes the blush, second tuft and paw pad and rebinds the cub slots at once; tweening only the matrices would unbind the cub slots at the wrong moment for Young to Grown. So the squash hides one swap. If the person's stage comparison shows a pop, the follow-up is an animated `grow` with those render-time pieces made animated props (story 7's `unknown`).

**Why the cache exposes only the stage.** `snapshot` stays live-only. A cached snapshot carries `justReturnedAfterGap` and an unseen story, which would re-fire telemetry or reopen the overlay a frame early.

**Squash start after a story.** `EnergyAdventureCard` drops the `Modal` when `storySeen` flips; the fade-out takes about 350 ms, so the hook waits that long only when it was holding.

```ts
// useDrawnGrow's rule, in one place
if (holding) return;                      // old stage stays while a Return Story is open
if (stage === drawn) return;
if (reduced || !baselined) setDrawn(stage);            // quiet
else { after(delay, squash); after(delay + SQUASH_LOW_MS, () => setDrawn(stage)); }
```

## Verification

**Commands:**
- `npx tsc --noEmit -p .` -- expected: no new errors in the touched files
- `npx oxlint src/domains/companion src/components/ui/happy-scene src/screens/SettingsScreen/components/SettingsDevSection.tsx src/domains/home/ui/containers/HomeContainer.tsx` -- expected: no new warnings
- `wc -l` on the touched files -- expected: none above 300

**Manual checks (no CLI covers them; the story is `hitl`):**
- In a development build: Settings, Developer, "Happi: Adventures completed" at 0, 7, 25, 67; Home and the Wardrobe show the four stages; overlay Home on `home.html?stage=…&slot=…` with Reduce Motion on (story criterion 3).
- From 6, 24 and 66: Off you go, the help sheet to skip the trip, Hear the story; one squash after the story closes. Force-quit during a story and reopen: no squash.
