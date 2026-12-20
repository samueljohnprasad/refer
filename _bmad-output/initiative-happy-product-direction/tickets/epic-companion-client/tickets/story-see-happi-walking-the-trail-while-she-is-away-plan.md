---
title: 'See Happi walking the trail while she is away'
type: feature
ticket: '9'
created: '2026-12-06'
status: built
baseline_revision: '25d8c6c341be34cf870d793d508882248e890a4c'
route: full
route_source: auto
risk: medium
review: quick

review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/tickets/story-see-happi-walking-the-trail-while-she-is-away.md'
  - '{project-root}/.agents/home.html'
  - '{project-root}/.agents/happi-den.js'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** While Happi is Away, Home still draws the Den with an idle Happi, a Boop button and her ask line. `WorldScene` (the Bamboo Trail) only shifts by `progress` without wrapping, draws one daylight, and has no Happi; the Return Story walks an empty world. `ActingPose.Walk` and the depth rig exist (7.8) but nothing uses them outside `HappiPlayground`.

**Approach:** One `TrailScene` (the looping, slot-lit `WorldScene` with a walking `WalkingHappi` between its back and front layers) is Home's Away hero, the Return Story's walk and a `HappiPlayground` preview. `DenHero` swaps the room for it when the phase is Away, sets her phase line, and asks for one fresh snapshot read at the trip's end.

## Boundaries & Constraints

**Always:**
- One world component and one walking Happi for the hero, the story and the Playground; one animated Happi per screen (epic C1).
- The walking Happi is the depth rig at a fixed yaw of 90° with `ActingPose.Walk`; Reduce Motion: no scroll, no drift, `Content` at 24°. Every other phase keeps the flat rig (7.8's Never).
- The phase is read from the snapshot, never stored (epic C7); `HomeContainer` is not edited (295 of 300 lines) and no file passes 300 lines.
- The wrap changes nothing inside the Return Story's 0 to 1 walk.

**Never:**
- Draw anything for the six new Regions or their light (7.10); turn Happi at path ends; add a dependency; poll; write test files.
- Touch `EnergyAdventureCard`, `TrailMap` (carries another change), `DenScene`, `useDenTouch`, Boop, Pet or gaze in the Den, the Find card, tiles, the Wardrobe.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Ready to Away | `phase` away, completed 0-9 | Trail in the slot's light, Happi walking at 90°, line "I’m out on the Bamboo Trail.", no Boop | none |
| Wander | away, completed 10 or more | Same, line "I’m out wandering somewhere new." | none |
| Cold open mid-trip | cache says away, no sync yet | Trail and line once the cache is read; nothing drawn before it (no room flash) | cache empty: Den from defaults as today |
| Trip ends, Home open | `tripEndsAt` passes | One fresh snapshot read at the end; Den, Happi home pose, "I have a story for you." | read fails: stays on the trail until the next focus |
| SOS | help opens while away | Happi unmounted; `skip()` makes Back; Den returns when the sheet closes | none |
| Back | phase back | Den, Happi, Boop button, line "I have a story for you." | none |
| Reduce Motion | away | Still trail, Happi standing at 24°, line shown | none |
| Return Story | returned, unseen | Walk on the same world with Happi at the stage before the return (`stageFor(step - 1)`), captions at the top | story replay after restart: Home already shows the new stage, no squash |

</frozen-after-approval>

## Code Map

- `src/domains/companion/ui/WorldScene.tsx` (97) -- `Plane` shifts `progress * SHIFT * depth` with no wrap; `Stalks` far (10 at 52 spacing) and mid (7 at 86) and a front plane of two stalks; colours hard-coded day. Add per-plane wrap, `slot` light, a `children` slot between its two layers.
- `src/domains/companion/ui/ReturnStoryOverlay.tsx` (125) -- walk phase draws `WorldScene` only; `step = snapshot.adventuresCompleted`; captions at `bottom-28`.
- `src/domains/companion/ui/DenHero.tsx` (75) -- hero; `DenScene` + `LiveHappi` + `ChipRow`; receives `snapshot`, `say`, `happiMounted`.
- `src/domains/companion/ui/LiveHappi.tsx` (75) -- bubble inline (`FadeIn.delay(900)`), touch surface and Boop button; Den only.
- `src/domains/companion/ui/useDrawnGrow.ts` -- holds the old stage while the story is open; Home uses it.
- `src/domains/companion/ui/denLayout.ts` -- `heroHeight`, `denLayout` (scale `max(W/390, H/460)`); `denPalettes.ts` -- private `mix` and `warm` (export them).
- `src/domains/companion/data/useCompanionSnapshot.ts` -- `snapshot` is the live read only; `knownStage` is live else cache; `SNAPSHOT_KEY`; `useCompanionStage()` reads without syncing. `localSource` flips Away to Back lazily on read (`adventureJobs.ts`).
- `src/domains/companion/data/trailJobs.ts` `TRAIL_LENGTH` 10; `catalog.ts` `REGION_NAME`; `adventureJobs.ts` `stageFor`, `Phase`; `data/stageGrow.ts` `STAGE_GROW`.
- `src/components/ui/happy-scene/HappiStage.tsx` -- `yaw` (a SharedValue) switches on the depth rig; `halo` prop; `useHappiGuideMotion` -- `setPose`, `grow`; `ActingPose.Walk`.
- `src/components/dev/HappiPlayground.tsx` (223) -- Walk, spin, stage, angle and `useFrameReadout`; add the Trail and Return Story previews.

## Tasks & Acceptance

**Execution:**
- [x] `src/domains/companion/ui/WorldScene.tsx` + new `trailLight.ts` -- wrap each plane (`d = (progress * SHIFT * depth) % period`; far 52, mid 86, front 350 with a third stalk at 690); light per slot derived from today's day colours; `children` between the layers -- loop with no seam, four lights
- [x] new `trailLayout.ts`, `WalkingHappi.tsx`, `SayBubble.tsx` (extracted from `LiveHappi`, which uses it) -- Happi's box on the world; depth rig at 90° with Walk, 24° and Content under Reduce Motion -- criteria 1, 2, 13
- [x] new `TrailScene.tsx`, `useTrailWalk.ts` -- world plus walker from a `progress`; hero clock advances `progress` by dt/12000 on the UI thread, still under Reduce Motion -- criteria 1, 3
- [x] `data/useCompanionSnapshot.ts`, new `data/useTripEndRefresh.ts`, new `domain/phaseLine.ts` -- `knownTrip` (phase, completed; live else cache), one invalidate at the trip's end, the two lines -- criteria 6, 7, 8
- [x] `DenHero.tsx` -- nothing drawn before `settled`; Away shows `TrailScene` with the header fade (header tone), no Boop; the phase line over `say`; SOS and `happiMounted` as now -- criteria 1, 4, 5, 7 to 10
- [x] `ReturnStoryOverlay.tsx` -- Happi on the walk at `stageFor(step - 1)`, the slot's light, captions at the top -- criteria 11, 12
- [x] `components/dev/HappiPlayground.tsx` + new `HappiPlaygroundScenes.tsx` -- Trail and Return Story previews with the readout -- criterion 14

**Acceptance Criteria:**
- Given the story's 14 criteria, when each is checked as its text says, then it holds; criteria 3 (loop), 4 (legibility), 13 and 14 need a device.

## Implementation Notes

- `knownTrip` also carries `endsAt` (the refresh needs the trip's end on a cold open, before any sync) and `equipped` (criterion 7: the walking Happi has her Items from the cache read, where the live `snapshot` is still null).
- `DenHero` shows the trail only while `away && happiMounted`: opening the help sheet shows the Den without her at once, never a trail without her. `skip()` leaves the snapshot `away` with `tripEndsAt` now, so `useTripEndRefresh` fires at once for an already-over trip too (the 500 ms slack is only for a trip still running), and its read uses `cancelRefetch: false` so a read in flight, and the one-shot it may carry, is not cancelled.
- `useTripEndRefresh` also reads when the app returns to the foreground past the trip's end: a timer does not count a phone's sleep or a changed device clock, and Home's tab never re-focuses on its own. Still event-driven, no polling. A focus read already in flight at the very end can return `away` and be joined by the end read (`cancelRefetch: false`); the hero then waits for the next focus, as for a failed read.
- The header fade holds its 70% over the native toolbar band (98 pt) and clears by 144 pt, so the toolbar glyphs sit on the faded trail at the strength the contrast was worked out for. Worst case over a front stalk at 70%: day 4.64, morning 4.87, sunset 4.83, night 15.71 (sky top 5.9 to 6.3 by day); criterion 4 needs the device. It was 60% (the prototype's), which left day, morning and sunset at 4.03, 4.29 and 4.27 over a front stalk: below the 4.5:1 bar, so review raised it.
- Sunset mixes the day art 35% toward `#E58F7C`, night 75% toward `#161B33`.
- The Playground's Trail preview replaces the stage box at hero size; the Return Story preview is a full-screen Modal with the readout over it. While either runs, the Playground's own Happi is frozen so the readout measures one Happi.
- Not done, as the plan has no task for it: stopping the Den's Happi clock under the Return Story's Modal (Assumption in the story). If criterion 14 misses, look there first.

## Plan Change Log

## Review Triage Log

Quick lens, iteration 0.

| # | Finding | Verdict | Route | Evidence |
|---|---------|---------|-------|----------|
| 1 | Header glyphs under 4.5:1 over a front stalk by day, morning, sunset at 60% fade (`trailLight.ts`, `DenHero.tsx`) | medium | patch | Recomputed with the contrast script: front stalk at 60% gives day 4.03, morning 4.29, sunset 4.27 against `#44633f`; the 28-wide front plane crosses the toolbar band every 350 units. 70% gives 4.64, 4.87, 4.83. One constant, so a patch; the plan's 60% notes and the story's Decision are amended with it. |
| 2 | Den's Happi keeps animating under the Return Story Modal (`ReturnStoryOverlay`, `LiveHappi`) | maybe-false (would be medium) | defer | The code does run both clocks (`LiveHappi` has no pause), but whether it costs frames on an iPhone 11 is unmeasured; the story's Assumption names it as the first thing to look at if criterion 14 misses. A fix needs `HomeContainer` (295 of 300 lines) or `EnergyAdventureCard` (Never) and must keep 7.7's squash. Logged in `deferred-work.md`. |
| 3 | Playground one-thing-at-a-time rule holds only one way (`HappiPlayground.tsx`) | low | patch | `toggleWalk` and `toggleSpin` never clear `scene`: Walk in the Trail preview shows "Walking" over a frozen Happi and `frames.reset()` wipes the readout. Direct fix: `setScene(null)` in both. |
| 4 | After SOS the trail can return instead of the Den (`DenHero.tsx`, `useTripEndRefresh.ts`) | low | patch | `skipJob` leaves `phase: 'away'` with `tripEndsAt` now (`adventureJobs.ts:84`), and the read waited 500 ms; a sheet closed inside that window shows `onTrail`. Only the local source is reachable, so narrow; the fix is to read at once for an over trip. |

## Design Notes

- Wrap periods are the stalk spacings (a row repeats every spacing and already extends one spacing past the view), so shifts of 39, 78 and 143 px over the story's 0 to 1 sit under 52, 86 and 350: no change inside one walk. The sky does not wrap (the prototype's does not either).
- Rate: the nearest plane (depth 1.1, `SHIFT` 130) moves 143 px per 12 s, so `progress` runs 1 per 12 s in the hero and the story alike.
- Light: day is today's palette; morning is `warm` (16% to `#FFD9A8`, the prototype's); sunset mixes toward `#E58F7C` and night toward `#161B33`, both through the Den's `mix`. The fade is the header's tone: white at 70% by day, `#161B33` at 70% at night (the prototype's 60% leaves the toolbar glyphs under 4.5:1 over a front stalk).
- Layout: `s = max(W/390, H/460)`, Happi's box `233 * min(s, 1.3)` world units, feet at world (148, 410) on the path; the box's feet sit at 97.6% of its height and its centre at 50%.
- First paint: `snapshot` is null until the first sync and the cache is async, so the hero draws nothing but its surface until `settled`, then the trail or the room; otherwise a cold open mid-trip shows the room first.
- The story's Happi is `STAGE_GROW[stageFor(step - 1)]`: `arrive()` has already advanced the count, and `useDrawnGrow` cannot give the old stage to a component mounted after it.
- Captions move to the top: at the bottom they would sit over her torso now that she is on the world.

## Verification

**Commands:**
- `npx tsc --noEmit -p .` filtered to `happy-scene`, `companion`, `home`, `components/dev` -- expected: no new errors
- `npx eslint` on the changed files -- expected: no errors
- a throwaway node script outside the repo: each plane's shift at `d` and `d + period` gives the same stalk positions, and at 0, 0.5 and 1 equals the old positions -- expected: identical

**Manual checks (if no CLI):**
- iPhone 11 in `HappiPlayground`: Trail 10 s and Return Story 12 s, six Items, Grown, readout at least 58 fps each
- Home on a device: Off you go, the walk, the 3-minute loop, four slots' legibility, Reduce Motion, SOS, cold open mid-trip, Back; then the Return Story
