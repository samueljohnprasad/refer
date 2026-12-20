---
title: 'Hear the story, find something'
type: feature
ticket: '5'
created: '2026-12-05'
status: built
baseline_revision: '2defd38c5d3f0432c8c9c1b703ed7b63ec1ab958'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md
  - .agents/happi-closet.js
  - .agents/home.html
  - .agents/happy-ui.css
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** An Adventure's return today is an instant, narrative-less state flip — story 4's `arrive()` just pays Bamboo and bumps the growth counter. There is no Return Story, no Find card, and no Trail map, so R13/R14's "found something" moment doesn't exist yet.

**Approach:** Extend `arrive()` to also grant the Bamboo Trail's scheduled Find (step 1/5/10) and seed a per-adventure `storySeen` flag; add a `ReturnStoryOverlay` (a short walk in a new `WorldScene` + two captions, skippable, reduced-motion-aware) that auto-opens whenever the Adventure is Returned and unseen, ending on a Find card (Wear it/Keep, no claim call); add a `TrailMap` sheet, reachable from a compact row on the Energy/Adventure card, showing the 10 stops done/current/next and a locked Sakura Summit preview.

## Boundaries & Constraints

**Always:**
- `arrive()`'s existing Bamboo pay formula and `adventuresCompleted`/`stage` derivation (story 4) stay untouched; this story only adds find-granting and `storySeen` alongside them.
- Find placement and captions for the Bamboo Trail are the prototype's exact step 1/5/10 table (frogHat/backpack/medal) and its 10 per-step caption pairs, ported verbatim from `.agents/happi-closet.js`'s `CHAPTERS[0]`.
- A caption may describe a scene depicting the find (as the prototype's own text does on steps 1 and 10) but never an explicit reveal phrase ("You found X"), the Item's catalog name, or an FR-35 banned word.
- `useReducedMotion()` true skips the walk straight to the Find card; nothing waits on an animation.
- `storySeen` gates whether the overlay auto-opens on Home mount/snapshot change; the story replays until it is set, and nothing is paid or granted a second time on replay.
- "Wear it" is the existing equip job; "Keep" just closes the overlay; neither makes a claim/pay call — both were already settled at `arrive()`.

**Never:**
- Sakura Summit's own world, stories, or any content beyond its locked-preview card (epic Boundary) — it stays a grey, unopenable preview.
- Any change to `DenScene`/`DenSlots`/`denLayout.ts`, `EnergyAdventureCard`'s Charging/Ready/Away branches, or the Today list (epic-today-list's territory).
- The 3/7/14/30-day return ladder, the stage-up ceremony, or any visual rig growth.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|---|---|---|---|
| First find | `arrive()` completes step 1 | `find: 'frogHat'` granted to owned + snapshot, `storySeen: false`, overlay opens with caption set 1, card shows "Froggy Bucket Hat" + Bamboo | none |
| No-find step | `arrive()` completes step 2 (or any non-1/5/10, incl. >10) | `find: null`, overlay opens, card shows "Back home, safe and sound" + Bamboo only | none |
| Skip mid-walk | user taps Skip during the walk | walk stops at once, card renders with the same find/Bamboo | none |
| Reduced motion | `useReducedMotion()` true, overlay opens | walk never renders, card shows directly | none |
| Wear it | user taps "Wear it" on a real find | find equipped via the existing equip job, overlay closes, `storySeen: true` | equip call fails offline: overlay still closes and `storySeen` still sets — retried like any other equip call |
| Keep | user taps "Keep" | overlay closes, `storySeen: true`, item stays owned, unequipped | none |
| Unseen replay | app closed/backgrounded mid-overlay, `storySeen` still false | next Home mount reopens the overlay from the start | none |
| Trail map mid-trail | opened at `adventuresCompleted=6` | stops 1–6 done (5 shows "backpack" found, others "Home safe"), 7 current, 8–10 next (10 shows "A Find waits here") | none |
| Trail map, 10+ done | `adventuresCompleted>=10` | all 10 stops done, footer reads the Wander line, Sakura preview still locked | none |

</frozen-after-approval>

## Code Map

- `src/domains/companion/data/trailJobs.ts` (new) -- step→find map and the 10 per-step captions, ported from `.agents/happi-closet.js`'s `CHAPTERS[0]`; `findFor(step)`, `captionsFor(step)`, `trailStopsFor(adventuresCompleted)` — pure derive, no stored duplicate state (story 3's `stageFor` precedent)
- `src/domains/companion/data/adventureJobs.ts` -- extend `AdventureState` with `find: ItemId | null`, `storySeen: boolean`; `arriveJob` looks up `findFor` for the step just completed, grants it into `owned` (reuse the existing grant pattern), sets `storySeen: false`; add `storySeenJob` (flips `storySeen: true`, no-op if already true) — the Bamboo pay formula is untouched
- `src/domains/companion/data/localSource.ts` (298/300 lines — extract a sibling file if this pushes over) -- wire the `storySeen` job; `snapshotOf()` gains `find`, `region`, `storySeen` flat fields from `s.adventure`
- `src/domains/companion/data/source.ts` -- `CompanionSnapshot` gains `find: ItemId | null`, `region: FindRegion | null`, `storySeen: boolean`; `CompanionSource` gains `storySeen(): Promise<Result>` — no `adventureId` param, see Design Notes
- `src/domains/companion/data/useAdventureActions.ts` -- add a `storySeen` wrapper, same convention as `send`/`skip`/`arrive`/`earn`
- `src/domains/companion/ui/WorldScene.tsx` (new) -- mirrors `DenScene.tsx`'s `Plane`/`SharedValue`/`useFrameCallback` convention; `{regionId, progress, reducedMotion}`; reduced motion freezes the frame callback exactly as `DenScene` does
- `src/domains/companion/ui/ReturnStoryOverlay.tsx` (new) -- full-screen `Modal`; `{snapshot, onClose}`; walk phase (12s, `WorldScene` + 2 caption beats at 30%/66% from `trailJobs.ts`, a Skip button) unless reduced motion, then the Find card; calls `storySeen()` on close
- `src/domains/companion/ui/TrailMap.tsx` (new) -- `Modal` sheet, `LedgerSheet.tsx`'s `{visible, onClose}` pattern; renders `trailStopsFor(snapshot.adventuresCompleted)` and the Sakura Summit locked-preview footer
- `src/domains/companion/ui/EnergyAdventureCard.tsx` -- a `phase==='returned' && !storySeen` effect opens `ReturnStoryOverlay` (mirrors the existing `gapLogged` one-shot effect); a new compact trail row opens `TrailMap`
- `src/domains/companion/index.ts` -- export `WorldScene`, `ReturnStoryOverlay`, `TrailMap` (+ prop types)
- Reuse, unchanged: `catalog.ts` (`ItemId`/`FindRegion`/`REGION_NAME`), `useReducedMotion` hook, the existing equip job ("Wear it")

## Tasks & Acceptance

**Execution:**
- [x] `src/domains/companion/data/trailJobs.ts` -- create step/find/caption tables + `trailStopsFor` -- ground truth ported verbatim, no duplicate stored state
- [x] `src/domains/companion/data/adventureJobs.ts` -- extend `AdventureState`/`arriveJob`, add `storySeenJob` -- grants the find and seeds `storySeen` without touching the pay formula
- [x] `src/domains/companion/data/localSource.ts` -- wire `storySeen`, extend `snapshotOf()` -- extracted `lookJobs.ts` as the sibling file (298 -> 252 lines) to stay under the 300-line cap
- [x] `src/domains/companion/data/source.ts` -- extend `CompanionSnapshot`/`CompanionSource` -- typed surface for the new fields/call
- [x] `src/domains/companion/data/useAdventureActions.ts` -- add `storySeen` wrapper -- same convention as the existing four
- [x] `src/domains/companion/ui/WorldScene.tsx` -- create -- the Return Story's visual dependency (seam 4)
- [x] `src/domains/companion/ui/ReturnStoryOverlay.tsx` -- create -- AC1–AC7
- [x] `src/domains/companion/ui/TrailMap.tsx` -- create -- AC8–AC10
- [x] `src/domains/companion/ui/EnergyAdventureCard.tsx` -- wire overlay auto-open + trail row -- integration point
- [x] `src/domains/companion/index.ts` -- export the new public surface -- seam 3

**Acceptance Criteria:**
- Given a real-find step (1/5/10), when `arrive()` settles, then `storySeen` is false and the overlay opens on the next Home render showing that find (AC1, AC4)
- Given the rendered captions, when checked against FR-35's banned-word list, then none appear and none use an explicit reveal phrase or the Item's catalog name (AC1)
- Given fewer than 10 Adventures, when the Trail map opens, then Sakura Summit shows locked with no padlock and nothing buyable (AC9)
- Given 10+ Adventures, when another Adventure is sent, then it pays Bamboo only and the Trail map's footer reads the Wander line (AC10)

## Implementation Notes

- `localSource.ts` was at 298/300 lines; extracted the self-contained Looks jobs (`saveLookJob`/`wearLookJob`/`shuffleJob`/`clearJob`) into a new sibling `lookJobs.ts`, same circular-import shape `adventureJobs.ts` already uses with `localSource.ts`. `localSource.ts` is now 252 lines.
- `adventureJobs.ts`'s private `returnPay(adventuresCompleted)` is now exported: the Find card recomputes the amount paid for the arrival it is showing (`returnPay(adventuresCompleted - 1)`, pre-increment) instead of the snapshot storing a second paid-amount field — same derive-don't-duplicate call as `stageFor`.
- `snapshotOf()`'s `region` is derived (`'bamboo'` for steps 1-10, `null` past the Trail/Wander) rather than stored, since this story only ever plays the Bamboo Trail.
- `WorldScene` renders one simplified bamboo-forest parallax world (sky/far stalks/mid stalks/path/foreground, plus a frozen-under-reduced-motion leaf drift) rather than porting `.agents/happi-worlds.js`'s art verbatim — that file isn't in this story's context, and Sakura Summit's world is out of scope by the epic Boundary, so there was nothing else to port. `regionId` is accepted for the architecture contract but not yet branched on.
- `snapshotCache.ts`'s `DEFAULTS` constant (untouched by the Code Map) needed `find`/`region`/`storySeen` added to typecheck — it already documents itself as "a field a later story adds is absent from older caches," so this is exactly that case, not a scope deviation.
- Found-step trail labels use the catalog's display name (e.g. "Explorer Backpack found"), not the item id, since the I/O matrix's lowercase ids ("backpack") read as shorthand, not literal UI copy.
- Pre-review fix (caught before the Quick lens ran): `TrailMap.tsx`'s Sakura Summit card read "Further down the trail" and the Wander footer read "Past the Trail's end, every Adventure is a wander — Bamboo only, no new Find" — both deviated from the exact copy AC9/AC10 require ("Comes after 10 Adventures" / "More places soon. Until then Happi wanders somewhere new and brings back Bamboo."). Corrected to the required strings verbatim.
- Pre-review fix: the current stop's label was a static "Happi is here" regardless of phase, failing AC8's "the current stop reflects the Adventure's live phase." `TrailMap` now takes a `phase` prop (wired from `EnergyAdventureCard`) and uses the mockup's own `NOTE` map (`charging:'Next up'`, `ready:'Ready to go'`, `away:'Happi is out there now'`, `back:'Back with a story'`, `returned:'Next up'`).

## Plan Change Log

## Review Triage Log

**Pass 1 (quick lens, 2026-12-05):** 2 `patch`, 1 `false`.

- `src/domains/companion/data/adventureJobs.ts:63` (`rollAdventure`) — **medium, patch.** Verified: the day-rollover branch forces `phase: 'charging'` whenever `phase === 'returned'`, with no check of `storySeen`. If the device's calendar day turns over while a Return Story is still unseen, `phase` flips away from `'returned'` before the overlay's `phase === 'returned' && !storySeen` gate can ever fire again — the narrative is permanently skipped and `storySeen` is stranded `false` (harmlessly inert once `phase` is no longer `'returned'`, but the plan's own frozen Boundary says the story "replays until it is set"). The Find item itself is not lost (already in `owned[]`). Fix: only roll `'returned'` to `'charging'` when `storySeen` is already true.
- `src/domains/companion/ui/ReturnStoryOverlay.tsx:65-68` (`wearIt`) — **medium, patch.** Verified: the existing `equip` job (`localSource.ts`'s `equipJob`) is a toggle (`wearingIt ? delete : set`), not an idempotent "ensure worn." If the found Item is already equipped when the card is shown (reachable via the plan's own "Unseen replay" row — the overlay can reopen after the player has visited the Wardrobe in between), tapping "Wear it" unequips it instead, the opposite of the label. Fix: only call `equip` when the Item is not already the worn piece in that slot (`snapshot.closet.equipped[item.slot] !== item.id`), which the overlay already receives via `snapshot`.
- Plan's I/O matrix row "Trail map mid-trail" (6 completed) — **false.** The row's parenthetical names step 5's "backpack found" label but not step 1's, reading as if step 1 (also a done find-step) should show "Home safe." The frozen AC8 text is unambiguous — "a done stop with a scheduled Find shows that Find's name" applies to every done find-step, not only the one the row happened to call out — and `trailStopsFor` implements exactly that for both step 1 and step 5. No code defect; the matrix's example was just not exhaustive.

## Design Notes

- `storySeen()` drops the architecture doc's `adventureId` parameter: the fake only ever has one in-flight or just-returned Adventure, so a bare no-arg call reading current state is simpler and avoids minting an id nobody else reads yet — the same kind of fake-vs-spec simplification story 4 made (e.g. its `RootLayoutNav` mount deviation).
- Trail stops are derived (`trailStopsFor(adventuresCompleted)`), never stored, following story 3's `stageFor` precedent against dual-source-of-truth bugs.
- The step/find/caption tables live in `trailJobs.ts`, not `localSource.ts`, specifically to protect the 300-line cap story 4 already pushed close to.
- `FindCard` is not a separate file: its content (item/Bamboo, Wear it/Keep) is small and only ever rendered inside `ReturnStoryOverlay`, so it stays an inline sub-render there rather than a third new UI file.

## Verification

**Commands:**
- `npx tsc --noEmit 2>&1 | grep -i companion` -- expected: no new errors beyond the one pre-existing, unrelated `ExerciseCompletionContainer.tsx` error
- `grep -rn "from .@/src/domains/companion" src/screens src/domains/exercises src/domains/thoughtCatcher src/domains/home/ui/presentation 2>/dev/null` -- expected: no new Practice-side Companion import (AD-C1)

**Manual checks (if no CLI):**
- Compare the 10 rendered captions against `.agents/happi-closet.js`'s `CHAPTERS[0].stories` verbatim.
- AC11 (60fps on iPhone 11 in `HappiPlayground`) is `hitl`: a person runs the on-device profile, not checkable here.
