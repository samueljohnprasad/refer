---
id: 9
type: story
title: "See Happi walking the trail while she is away"
parent: epic-companion-client
covers: [R21]
after: [8]
refined: true
hitl: true
risk: medium
---

# See Happi walking the trail while she is away

## Description

While Happi is Away, Home's hero is the Bamboo Trail instead of the room: the bamboo scrolls past without end and Happi walks forward in profile with her Items on, using 7.8's walk. The header stays readable, Boop is gone, and her bubble says where she is; at Back the room returns with "I have a story for you." The Return Story shows the same walking Happi on the same world. A person does three kinds of check: watching the Away hero and the Return Story on a device (criteria 1 to 13), a long run for the loop's seam (criterion 3), and timing both on an iPhone 11 (criterion 14).

## Requirements

1. **The room gives way to the trail** (R21, FR-30)
   **Given** Home in the Ready phase with the fake on
   **When** a person taps "Off you go"
   **Then** the hero becomes the Bamboo Trail at the Den's own size, with the count chip, Bamboo chip, hanger and the Energy and Adventure card in place and working
   **And** no part of the room (wall, window, furniture) shows, and Happi stands on the path in profile (Profile right, 90°), with the bamboo passing her from right to left.

2. **She really walks** (R21; 7.8 criterion 8)
   **Given** the Away hero
   **When** a person watches her for 10 seconds
   **Then** her arms swing against her legs, her legs step and lift, her body bounces and her head bobs, one stride about 820 ms, as the Walk in `HappiPlayground` at 90°
   **And** her worn Items (hat, glasses, neck, outfit, back, shoes) all show, the hat, neck, back and outfit sway with the gait as in 7.8's walk, and she is the Happi Home's standing one is: the same stage and the same Items.

3. **The bamboo loops with no seam** (R21)
   **Given** the Away hero left running for 3 minutes
   **When** a person watches the scenery
   **Then** it scrolls at one steady pace with no gap, jump or pop, and no plane ever runs out of bamboo across the hero's width
   **And** a plane's picture one of its own stalk spacings later is identical to the first, so no plane has a seam at its wrap
   **And** the nearest plane moves at about 12 px per second in the world's 390-unit box, within 10%, which is the Return Story's own rate.

4. **The header stays readable** (R21)
   **Given** the Away hero at morning, day, sunset and night
   **When** a person looks at the toolbar buttons, the count chip and the Bamboo chip
   **Then** each is readable against the trail at 4.5:1 or better (epic C6), with a soft fade under the header in the header's own tone (light over a light trail, dark over the night trail)
   **And** the trail is drawn in that slot's light, four in all: morning is the day art warmed as in the prototype, day, sunset and night.

5. **Boop is off while she is away** (R2, R21)
   **Given** the Away hero
   **When** a person looks for it, taps Happi or rubs across her
   **Then** no "Boop Happi" button is on screen or in the accessibility tree, and a tap or rub does nothing (no squash, no pet, no gaze, no change to her walk)
   **And** at Back and Returned the Boop button, Boop, Pet and gaze work as 7.1 built them.

6. **Her line while she is away** (R21, FR-30)
   **Given** Away with Adventures-completed 0 to 9, and again with 10 or more
   **When** the hero is on screen
   **Then** her bubble reads "I’m out on the Bamboo Trail." for 0 to 9 and "I’m out wandering somewhere new." for 10 or more, in place of any ask line
   **And** it agrees with the card's "Exploring the Bamboo Trail" or "Exploring somewhere new" under it.

7. **Opened mid-trip** (R21, FR-30)
   **Given** an Adventure still running and the app closed
   **When** Home opens cold and the snapshot comes from the cache
   **Then** the trail is there from the first paint with no flash of the room, and the Away line is on screen with the bubble's usual entrance
   **And** Happi never shows without her Items.

8. **At Back the room returns with a story** (R21, FR-30)
   **Given** Away, with Home open (or opened after the trip's end)
   **When** the trip's countdown reaches zero (a tester moves the device clock past the trip's end)
   **Then** the trail gives way to the Den in one step, Happi stands in her home pose for the slot, her bubble reads "I have a story for you.", the Boop button is back, and the card offers "Hear the story"
   **And** with Home open it flips within 2 seconds of zero, with no need to leave and return
   **And** in Charging, Ready and Returned her bubble is the ask line as before this story.

9. **SOS brings her home** (R11, R21, FR-37)
   **Given** Away
   **When** a person opens SOS (the help button)
   **Then** no Happi is mounted while the help sheet is open and the hero is the Den with the Back state
   **And** when the sheet closes Happi stands in the Den with "I have a story for you."
   **And** with Home open and no SOS, she keeps walking until the trip's end.

10. **No flash across the swap** (R5, R21)
    **Given** the phase changing between Ready and Away, and between Away and Back
    **When** it changes
    **Then** every frame of a frame-stepped screen recording shows the room or the trail, never both, and never an empty hero or a bare Happi.

11. **The Return Story shows the same walking Happi** (R13, R21, FR-33)
    **Given** a returned Adventure with the fake on
    **When** the Return Story plays
    **Then** Happi walks the same Bamboo Trail world in profile, the same walk with her Items on, in the light of the current time slot, with Skip available from the first frame and the two captions at 30% and 66% of the 12 s walk, clear of her face
    **And** the walk ends on the Find card as before.

12. **The story keeps 7.7's growth** (R19, R21)
    **Given** an Adventure that returns Happi across a stage threshold (dev count 6 returning to 7)
    **When** the Return Story plays and then closes
    **Then** the story's Happi is drawn at the stage Home drew before she returned, and Home's growth squash still plays as the story closes
    **And** the Find card's Happi stays Grown.

13. **Reduce Motion keeps the trail still** (R3, R21, FR-30, FR-38)
    **Given** Reduce Motion on and Happi Away
    **When** a person looks at Home
    **Then** the trail is still (no scroll, no drifting leaves) with Happi standing in the prototype's three-quarter pose (24°), her Items on, matching `home.html` under Reduce Motion within 3% of her height, and the Away line shown
    **And** the Return Story still lands straight on the Find card, as 7.5 built it.

14. **60 fps on an iPhone 11** (R21; epic Done when 3)
    **Given** an iPhone 11 with six Items worn at the Grown stage, and `HappiPlayground`, which gains a Trail control (the Away hero's trail with Happi walking) and a Return Story control (the story's walk), each showing the frame readout
    **When** a person runs the Trail for 10 seconds and the Return Story's walk for its 12 seconds
    **Then** the on-screen frame readout, which counts UI-thread frames, averages at least 58 frames per second for each
    **And** a person watching the real Return Story on Home (Hear the story) sees no stutter, with the Den's Happi mounted under it.

## Constraints

- Always: the hero and the Return Story draw one world component and one walking Happi, and one animated Happi per screen (epic C1).
- Always: no new dependency and no file over 300 lines (epic C7); `HomeContainer` is at 295, so the phase line and the hero swap live in `DenHero`, which already gets the snapshot.
- Always: Reduce Motion plays no walk, no scroll and no drift.
- Never: store or recompute the phase (epic C7); it is read from the snapshot.
- Never: any guilt or urgency copy (epic C5), and no "Happi is waiting".

## Boundaries

Not here:
- The six further Regions, their worlds and their light, the Find placement and the 60 caption pairs: 7.10 (the Bamboo Trail's own sunset and night light are here).
- A path with ends, where Happi turns around (PRD FR-30's wording): the trail runs forward without end, as the prototype and the epic's Assumption have it.
- The Energy and Adventure card, the Trail map and the Find card.
- The room, Boop, Pet and gaze when she is not Away.

Must not change: the Den and its Happi in Charging, Ready, Back and Returned; the Find card; the Return Story's scenery positions over its 12 s walk (the same at progress 0, 0.5 and 1 in the same light, so the loop's wrap changes nothing inside one walk); the Home deck and its place; Home's front-on look; Item tiles, Coat tiles and the Wardrobe turntable.

## References

- parent — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/epic-companion-client.md, R21 (and R2, R11, R13, R19)
- prd — _bmad-output/initiative-happy-product-direction/prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md, FR-30 (Den states), FR-33 (Return Story), FR-37 (No pseudo-actions), FR-38
- architecture — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md, AD-C21 and AD-C25, seams 1 and 4
- design — DESIGN.md
- design — .agents/happy-ui.css
- design — .agents/home.html (`trailOn`, `trailOff`, `lineFor`, `refresh`, `.scene.away`)
- design — .agents/happi-den.js (`World.mount`, `scroll`, `wrap`, `bambooWorld`)
- src/domains/companion/ui/DenHero.tsx
- src/domains/companion/ui/LiveHappi.tsx
- src/domains/companion/ui/WorldScene.tsx
- src/domains/companion/ui/ReturnStoryOverlay.tsx
- src/components/ui/happy-scene/happiPoses.ts
- src/components/dev/HappiPlayground.tsx

## Notes

- Decision: 2026-12-06 (Claude, delegated by the user) — Happi walks forward only, with no turn at the path's ends: PRD FR-30 says Happi turns at each end of the path, but `home.html` `trailOn` never ends the path (progress is never clamped, the planes tile) and the epic's Assumption has her walk in place at a fixed yaw. The prototype is the contract. The PRD text is not edited here.
- Decision: 2026-12-06 (Claude, delegated by the user) — the wandering line starts at 10 Adventures completed, not "above 10": the next trip is the 11th, the card already reads "Exploring somewhere new" from 10, and 7.10 replaces it with Sakura Summit's name then.
- Decision: 2026-12-06 (Claude, delegated by the user) — the Bamboo Trail gets sunset and night light here, from the prototype's slot palettes: Home's header controls turn white at night and would sit on a pale day-lit trail. The six new Regions' light stays in 7.10.
- Decision: 2026-12-06 (Claude, delegated by the user) — the header fade follows the header's tone (white at 70% by day, a dark plum at night). The prototype's `.scene.away::after` is white at every slot, which would sit under white night controls, and its 60% leaves the toolbar glyphs at 4.03 to 4.29:1 over a front stalk by day, morning and sunset (70% gives 4.64 or better); these are deliberate differences.
- Decision: 2026-12-06 (Claude, delegated by the user) — the story's Happi is drawn at the stage Home drew, held until the story closes, so 7.7's squash still plays on Home as it closes (7.7's decision stands).
- Decision: 2026-12-06 (Claude, delegated by the user) — the hero's scenery runs at the Return Story's own rate (the nearest plane, depth 1.1 and a 130 px shift over 12 s, about 12 px per second in the 390-unit box), so the two read as one walk; the prototype's 24 s leg is its own scale.
- Decision: 2026-12-06 (Claude, delegated by the user) — Away to Back flips with Home open: the snapshot only re-reads on mount and focus (`useCompanionSnapshot`), so the hero asks for one fresh read at the trip's end, with no polling and no stored phase (epic C7). Criterion 8 depends on it.
- Decision: 2026-12-06 (Claude, delegated by the user) — the walking Happi is drawn as Home's standing Happi is: same stage and Items. Home's `LiveHappi` passes no Coat or Heart colour today, so a worn Coat shows on the Wardrobe only; that gap is not this story's.
- Assumption: criterion 14's 58 fps is this story's reading of the epic's 60 fps, allowing for readout error, as in 7.8; the readout counts UI-thread frames.
- Assumption: under the Return Story's Modal, the Den's Happi stays mounted (7.7's squash needs her) but does not animate while the walk shows, so one Happi animates; if criterion 14 misses, that is the first thing to look at.
- Note: `LiveHappi`'s bubble enters with a 0.9 s fade-in delay, so "the Away line from the first paint" means the line is set from the first render and shows with that entrance.
- Assumption: `HappiPlayground` has no Trail or Return Story control today; criterion 14 and the epic's Done when 3 need them, so this story adds them, with the frame readout 7.8 built.
- Assumption: Away uses the depth rig at a fixed yaw of 90°, and `ActingPose.Walk` is set when the hero turns Away and stopped (`Content`) when it ends; Home's front-on flat rig is kept for every other phase (7.8's Never).
