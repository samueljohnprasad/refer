---
id: 5
type: story
title: "Hear the story, find something"
parent: epic-companion-client
covers: [R13, R14]
after: [4]
refined: true
hitl: true  # reason: AC11's on-device iPhone 11 fps measurement in HappiPlayground is a person running the device profiler, not something the agent can verify itself
risk: medium  # reason: touches a user-visible Home screen (Trail map) and extends arrive()/localSource near its 300-line cap, risking the already-shipped story 4 state machine
---

# Hear the story, find something

## Description

An Adventure's return stops being an instant state flip and becomes a moment: a skippable 12-second Return Story plays in the Bamboo Trail's world and ends on a Find card showing the Item found (or just the Bamboo, on a step with no scheduled Find) and "Wear it"/"Keep". Home also gains a real Trail map: the Bamboo Trail's 10 stops as done/current/next, with Sakura Summit a locked preview until 10 Adventures are done. Everything the story needs — the pay, the Find grant, the growth-stage bump — was already settled by story 4's `arrive()`; this story is presentation only.

## Requirements

1. **The Return Story plays once per Adventure** (R13, FR-33, FR-38)
   **Given** an Adventure is in the Returned phase and its story has not yet been seen
   **When** the person opens it from the "Hear the story" entry point
   **Then** a skippable walk plays in the Bamboo Trail's world for up to 12 seconds, showing the step's own per-adventure caption beats (not a generic reused pair), containing none of FR-35's banned words (must, should, better, best, beats, more than, less than) and never an explicit reveal phrase ("You found X") or the Item's catalog name — a caption may still describe a scene that happens to depict the find, as the prototype's own captions do on steps 1 and 10
   **And** it ends on the Find card.

2. **Skip ends the walk immediately** (R13, FR-33, FR-38)
   **Given** the Return Story is playing
   **When** the person taps Skip
   **Then** the walk stops at once and the Find card appears, showing the same Item and Bamboo as an uninterrupted play would have.

3. **Reduced motion skips straight to the card** (R13, FR-38)
   **Given** Reduce Motion is on
   **When** the person opens an unseen Return Story
   **Then** the walk never plays and the Find card appears directly.

4. **The Find card shows what was already settled, and claims nothing** (R13, FR-34, AD-C25)
   **Given** the Find card is showing
   **Then** it shows the Item found on this Adventure (or, on a step with no scheduled Find, just the Bamboo paid and a plain "Back home, safe and sound" line) and the Bamboo already paid
   **And** no pay or claim call happens here or anywhere in this flow — both were settled when the Adventure arrived (story 4's `arrive()`); this screen only renders what already happened.

5. **Wear it / Keep** (R13, FR-34)
   **Given** the Find card is showing and a real Item was found
   **When** the person taps "Wear it"
   **Then** the Item is equipped and the card closes
   **When** the person taps "Keep" instead
   **Then** the card closes and the Item stays owned but unequipped.

6. **A seen story does not replay** (R13, AD-C25)
   **Given** the person has closed this Adventure's Find card
   **When** they return to Home later while it is still the latest Returned Adventure
   **Then** the Return Story does not play again.

7. **An unseen story resumes on reopen** (R13, AD-C25)
   **Given** the person closes or backgrounds the app while the Return Story or Find card is open and not yet seen
   **When** they reopen Home
   **Then** the same story plays again from the start, with nothing paid or granted a second time.

8. **The Trail map shows done, current, and next** (R14, FR-42)
   **Given** the person opens the Trail map from Home
   **Then** the Bamboo Trail's 10 stops each show as done, current, or next
   **And** a done stop with a scheduled Find shows that Find's name; a done stop without one shows a plain "Home safe" line; the current stop reflects the Adventure's live phase; a future stop shows only "A Find waits here" when it has a scheduled Find, never an Item name.

9. **Sakura Summit stays a locked preview** (R14, FR-36)
   **Given** fewer than 10 Adventures are completed
   **When** the person opens the Trail map
   **Then** Sakura Summit shows as a greyscale preview reading "Comes after 10 Adventures", with no padlock and nothing to buy.

10. **After 10 Adventures, Happi wanders — Sakura Summit itself is not unlocked** (R14, FR-36, epic Boundaries)
    **Given** 10 Adventures are complete
    **When** the person sends another Adventure
    **Then** it pays Bamboo only with no Find, and the Trail map's footer reads "More places soon. Until then Happi wanders somewhere new and brings back Bamboo." — Sakura Summit's own world and stories are out of this epic and the preview stays locked.

11. **The Return Story holds its frame budget** (R13, AD-C21)
    **Given** the Return Story plays on an iPhone 11
    **When** measured in `HappiPlayground`
    **Then** the Bamboo Trail world holds 60 fps for the full 12-second walk.

## Constraints

- Builds only against `localSource` (AD-C22); no backend/`rpcSource` change.
- Extends story 4's `arrive()` settle step to also grant the step's scheduled Find (if any) and to carry whatever `storySeen` needs to gate replay; never recomputes the Bamboo pay formula or the `adventuresCompleted`/`stage` derivation story 4 already built.
- The Bamboo Trail's Find order and step placement (frogHat@1, backpack@5, medal@10) and its 10 distinct per-step caption pairs are ported verbatim from `.agents/happi-closet.js`'s `REGIONS`/`CHAPTERS.bamboo.stories` table, per this refinement's Decision below (the prototype overrides PRD OQ-10's "returns 4+ only" framing).
- Builds seam 4's `WorldScene` and seam 1's `storySeen`, both named in the architecture doc but not yet built.
- `localSource.ts` is already near its 300-line cap (C7) after story 4 (see Notes for the exact count); new Find/Trail state likely needs its own sibling data file rather than growing that one further.

## Boundaries

- Not here: Sakura Summit's own Region world, stories, or any seeded content beyond its locked-preview card (epic Boundary); the 3/7/14/30-day return ladder; the stage-up ceremony or any visual growth on Happi's rig (story 4's territory); any real backend find/pay RPC.
- Must not change: `arrive()`'s existing Bamboo pay formula and `adventuresCompleted`/`stage` derivation (story 4); `DenScene`/`DenSlots`/`denLayout.ts`; the Charging/Ready/Away states already built in `EnergyAdventureCard`.

## References

- parent — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/epic-companion-client.md, Requirements R13, R14
- prd — _bmad-output/initiative-happy-product-direction/prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md, FR-33, FR-34, FR-35, FR-36, FR-38, FR-42
- architecture — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md (AD-C21, AD-C25; seams 1, 4)
- design — DESIGN.md
- design — .agents/happy-ui.css
- design — .agents/home.html (Trail map markup: `SHEETS.trail`, `tmap()`)
- design — .agents/happi-closet.js (`REGIONS`, `CHAPTERS`, `chapterAt`, `nextFind`, `arrive` — ground truth for Find placement, captions, and trail stops)
- src/domains/companion/data/{adventureJobs,localSource,source}.ts (story 4's existing `arrive()`/`AdventureState`, extended here, not replaced)

## Notes

- Source conflict: R14/FR-36/OQ-10 (PRD) vs `.agents/happi-closet.js`'s `CHAPTERS` table — the PRD reads as Finds landing on the first three returns, then "4+" Bamboo-only; the prototype instead places the Bamboo Trail's three Finds at specific Adventure counts 1, 5, and 10 (frogHat@1, backpack@5, medal@10), with every other return Bamboo-only. Flagged to the user during this refinement.
- Decision: 2026-12-05 (user) — Story 5 follows the prototype's step 1/5/10 Find placement, superseding OQ-10's "4+" framing for this epic (also recorded in epic-companion-client.md's Notes).
- Correction during this refinement: the pulled entry's References cited `.agents/happi-worlds.js` for Region ground truth; that file is scenery for 5 regions explicitly out of this epic's scope (Aurora/Coastal/Desert/Meadow/Cloud). The Bamboo Trail's real `REGIONS`/`CHAPTERS` tables and `arrive()` ground truth live in `.agents/happi-closet.js` instead — corrected above.
- Assumption: a stable per-Adventure id (e.g. the `adventuresCompleted` count at send time) is minted purely so `storySeen` can gate replay per-Adventure — implementation mechanics, left to the build plan's Code Map, not a product decision.
- Flag for the implementer: `localSource.ts` is already at 298 of its 300-line cap (C7) after story 4 — see Constraints.
- Correction during validation: this entry's References carried a broken path to the architecture doc (missing the `tickets/` segment the file actually lives under, inherited from a stale copy in the epic file's own References); fixed above.
