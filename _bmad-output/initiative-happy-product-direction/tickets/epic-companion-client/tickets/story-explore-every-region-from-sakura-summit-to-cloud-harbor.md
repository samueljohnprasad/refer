---
id: 10
type: story
title: "Explore every Region, from Sakura Summit to Cloud Harbor"
parent: epic-companion-client
covers: [R14, R22]
after: [9]
refined: true
hitl: true
risk: high  # reason: six new worlds and 81 caption pairs must hold 60 fps on an iPhone 11 and change Home's hero, the Trail map and the card for every Adventure
---

# Explore every Region, from Sakura Summit to Cloud Harbor

## Description

After the Bamboo Trail, every ten Adventures take Happi to a new Region: Sakura Summit, Aurora Fjord, Cliff Coast, Starlight Dunes, Mushroom Glen and Cloud Harbor. Each has its own world in its own light, three Finds and a caption pair for every Adventure (60 pairs, and 21 more for Wander), and past 70 Happi wanders. The Away hero, the Return Story, the Trail map and the Energy and Adventure card all follow the Region. A person does five kinds of check: watching each Region's hero, story and map on a device (criteria 1, 2, 7 to 9 and 15 to 17), overlaying the app on the prototype (criteria 3 to 5), a long run for the loop's seam (criterion 6), walking the Finds and Wander through the dev menu (criteria 10 to 14 and 18), and timing every world on an iPhone 11 (criterion 19).

## Requirements

1. **The next trip's Region follows the count** (R14, R22, FR-36)
   **Given** the fake on and Happi Ready, with Adventures completed set to 0, 9, 10, 19, 20, 29, 30, 39, 40, 49, 50, 59, 60, 69 and 70
   **When** a person reads the Energy and Adventure card
   **Then** it reads "Today: somewhere on the" Bamboo Trail (0, 9), Sakura Summit (10, 19), Aurora Fjord (20, 29), Cliff Coast (30, 39), Starlight Dunes (40, 49), Mushroom Glen (50, 59) and Cloud Harbor (60, 69), and "Today: somewhere new." at 70
   **And** Sakura Summit has opened by itself at 10, with nothing bought.

2. **Away shows the Region's world and says its name** (R21, R22)
   **Given** Away on each Region's first trip (counts 0, 10, 20, 30, 40, 50, 60)
   **When** a person looks at Home
   **Then** the hero is that Region's world with Happi walking in profile as 7.9 built it, her bubble reads "I’m out on the" and the Region's name, and the card reads "Exploring the" and the Region's name
   **And** at count 70 the hero is the Bamboo Trail's world, her bubble reads "I’m out wandering somewhere new." and the card reads "Exploring somewhere new".

3. **Each world is its own place** (R22)
   **Given** each of the six new Regions in day light, shown by `HappiPlayground`'s Trail preview at hero size, and the prototype's `home.html` opened at the same count with `?adv=` and sent away, Reduce Motion on in both and equal-size boxes
   **When** a person overlays the app's hero on the prototype's
   **Then** the sky, the ground line, the path and each of the Region's signature props sit within 5% of the box's height of the prototype's
   **And** the props are Sakura Summit's Fuji with its snowcap, a lake, blossom trees and a torii gate; Aurora Fjord's aurora curtains, peaks, fjord water, snow spruces and red lodge; Cliff Coast's promontory with villas, lighthouse, sea with two sailboats, balustrade and urn trees; Starlight Dunes' mesa, two pyramids, dunes, oasis, date palms and riad pavilion; Mushroom Glen's sunbeams, giant trunks, red and lavender mushrooms, lantern and flower sprigs; Cloud Harbor's rainbow, sky-island with waterfall, cloud banks, hot-air balloon, windmill observatory and gazebo arch.

4. **Each world is lit as the prototype lights it** (R22)
   **Given** each of the six new Regions at day, sunset and night, in the Playground's Trail preview and the prototype at the same `slot`
   **When** a person reads the sky's top and bottom colours, the ground, the path and the front plane at each of the five sample points
   **Then** each is the prototype's colour for that Region and slot.

5. **Each Region has the prototype's lights** (R22)
   **Given** each Region shown at morning, day, sunset and night
   **When** a person compares the four
   **Then** Sakura Summit has four lights, its morning being the day art warmed as the prototype warms it
   **And** Aurora Fjord, Cliff Coast, Starlight Dunes, Mushroom Glen and Cloud Harbor draw morning exactly as day, as the prototype does.

6. **Every world loops with no seam** (R22; 7.9 criterion 3)
   **Given** each Region's Away hero left running for 3 minutes with Reduce Motion off
   **When** a person watches the scenery
   **Then** it scrolls at one steady pace with no gap, jump or pop, and no plane ever runs out of scenery across the hero's width
   **And** a plane's picture one of its own repeat lengths later (the distance after which its scenery repeats) is identical to the first, the sky does not scroll, and the nearest plane moves at about 12 px per second in the 390-unit box, within 10%
   **And** the props (sailboats, balloon, windmill, aurora) stand still while the planes scroll, and the Region's motes (petals, sparkles or glow) drift.

7. **The header stays readable on every world** (R22; 7.9 criterion 4; epic C6)
   **Given** Home Away in each Region, with the device clock at a morning, day, sunset and night time
   **When** a person looks at the toolbar buttons, the count chip and the Bamboo chip
   **Then** each is readable against the world at 4.5:1 or better, behind the fade in the header's own tone.

8. **Reduce Motion keeps every world still** (R3, R22; 7.9 criterion 13)
   **Given** Reduce Motion on and Happi Away in each Region
   **When** a person looks at Home
   **Then** the world is still (no scroll, no motes) with Happi standing in the three-quarter pose (24°), her Items on, and the Region's line shown
   **And** the Return Story lands straight on the Find card, as 7.5 built it.

9. **The Return Story walks the trip's Region** (R13, R22)
   **Given** a returned Adventure on step 10, 11, 20, 21, 30, 31, 40, 41, 50, 51, 60, 61, 70 and 71
   **When** the Return Story plays
   **Then** Happi walks that step's Region world in the current time slot's light (the revisited Region for step 71, as criterion 14 says), as 7.9 built the story
   **And** once the story is closed the card reads "Back from the" and the Region's name, and "Back from somewhere new" from step 71.

10. **Every step has its own captions, in a gentle voice** (R13, R22, FR-35)
    **Given** the Return Story for each step from 11 to 70
    **When** its two captions show, at 30% and 66% of the walk
    **Then** they are that step's own pair from the prototype, clear of Happi's face
    **And** none of the 60 pairs contains must, should, better, best, beats, more than or less than, or a reveal phrase such as "You found"
    **And** the Cliff Coast pair that reads "feeling better" says "feeling well" instead, here and in its Wander copy, with every other word unchanged.

11. **Finds land at the prototype's steps** (R22, FR-34)
    **Given** the count set one below each Find step (12, 15, 19, 22, 25, 29, 32, 35, 39, 42, 45, 49, 52, 55, 59, 62, 65 and 69), then Happi sent, the trip skipped by moving the device clock past its end, and the story heard
    **When** the Find card shows
    **Then** it shows that step's Item and the Bamboo paid, with "Wear it" and "Keep", and the Item is Owned on arrival whether the person wears it or keeps it
    **And** the Items are the prototype's, at steps 13, 16 and 20 for Sakura Summit and the 3rd, 6th and 10th stop of each later Region (the table is in Notes)
    **And** on every other step from 11 to 70 the card shows only the Bamboo and "Back home, safe and sound.", and the Bamboo paid is still 20, 27 or 34 in turn.

12. **Sakura Summit's Finds stay Find-only** (R5, R22)
    **Given** the Wardrobe before and after the Sakura Summit Finds
    **When** a person looks for the Blossom Lei, Fairy Wings and Crown
    **Then** each is a silhouette reading "Found on the Sakura Summit" until found, and is never for sale, never in the daily picks and never sellable.

13. **The later Finds stay shop Items** (R5, R22, C4)
    **Given** the Wardrobe before and after each of the fourteen later Finds (the Beanie, a hatch gift, is the fifteenth)
    **When** a person looks for the Item
    **Then** it is a priced shop Item both before and after it is found, and a Find of an Item already owned (the Beanie at step 23, which everyone has from hatch) leaves what is owned unchanged, adds no Bamboo beyond the trip's pay, and still shows its card.

14. **Past 70 Happi wanders** (R22, FR-36)
    **Given** Happi sent and the story heard for trips 71 to 92 (counts 70 to 91), each trip skipped by moving the device clock past its end
    **When** each Return Story plays
    **Then** each trip pays the Bamboo cycle (20, 27, 34) and grants no Find, and the card shows only the Bamboo and "Back home, safe and sound."
    **And** the story walks the prototype's revisited Region (the seven Regions in turn from the Bamboo Trail, each three times, one Find place at a time) with that place's Wander pair, and trip 92 repeats trip 71's
    **And** the Wander captions pass the same word-list check as criterion 10.

15. **The Trail map names the Region and its stops** (R14, R22, FR-42)
    **Given** the Trail map open at counts 0, 10, 20, 30, 40, 50 and 60
    **When** a person reads its title, its glance row on Home and its list
    **Then** the title and the glance row name the Region ("Sakura Summit · 1 of 10" at 10) and the list shows its ten stops as "Adventure" and the step number (11 to 20 for Sakura Summit), each done, current or next
    **And** the stops read as 7.5 built them: a done stop with a Find names the Item, a done stop without one reads "Home safe", the current stop reads the phase, and a future Find stop reads "A Find waits here".

16. **The Trail map previews the next Region** (R14, R22, FR-36)
    **Given** the Trail map open at counts 0, 10, 20, 30, 40, 50 and 60
    **When** a person reads its footer
    **Then** it shows a greyscale thumbnail of the next Region's world and reads "Next place:" and its name, then "Comes after" the current Region's last step and "Adventures." (for example "Next place: Aurora Fjord. Comes after 20 Adventures."), with no padlock and nothing to buy
    **And** at count 60 the next Region is Cloud Harbor, and at Cloud Harbor's own map the footer reads "More places soon. Until then Happi wanders somewhere new and brings back Bamboo."

17. **The Trail map after the last Region** (R22)
    **Given** the Trail map open at count 70 or more
    **When** a person reads it
    **Then** the glance row reads "Wander · more soon" and the sheet shows Cloud Harbor with all ten stops done and none current.

18. **The dev menu reaches every step** (R22)
    **Given** a development build
    **When** a tester opens "Happi: Adventures completed"
    **Then** they can set the count to any whole number from 0 to 91
    **And** the setting changes nothing owned and no Bamboo, as it does today.

19. **60 fps on an iPhone 11 on every world** (R22; epic Done when 3)
    **Given** an iPhone 11 with six Items worn at the Grown stage, and `HappiPlayground`, whose Trail and Return Story controls gain a Region choice (the seven) and a light choice (morning, day, sunset, night)
    **When** a person runs each Region's Trail for 10 seconds and its Return Story walk for 12 seconds
    **Then** the on-screen frame readout, which counts UI-thread frames, averages at least 58 frames per second for each of the 14 runs
    **And** a person watching the real Return Story on Home (Hear the story) sees no stutter in Cliff Coast.

## Constraints

- Always: the hero, the story and the Playground draw one world component and one walking Happi (epic C1); the Region worlds extend 7.9's `TrailScene`, `WorldScene` and `trailLight`.
- Always: the screens read the Region, the Find and the stage from the snapshot, never from a count they work out (epic C2: the app reads only through `CompanionSource`); the fake derives them from the count, as it does `stage`. The card, the Away hero, the phase line and the map's current scene read the Region of the next trip (step count + 1); the Returned card and the Return Story read the Region of the step just completed.
- Always: no new dependency and no file over 300 lines; `HomeContainer` is not edited; Reduce Motion plays no scroll, no walk and no motes. Skia is already installed and AD-C21 allows it for a world only if an SVG world misses the budget.
- Never: a guilt or urgency line (epic C5), or a caption outside the word list (FR-35).

## Boundaries

Not here:
- The server's seeding of Regions 21 to 70 and any real source: this ships behind the fake only (epic C2, AD-C22).
- Richer Bamboo Trail art (the prototype's pagoda, fence and lanterns); the Bamboo Trail stays as 7.9 built it.
- The prototype's ambient motion (aurora sway, sailboats, balloon, windmill): react-native-svg has no SMIL, so those props stand still.
- Souvenirs, Little Friends, the Travel shop, a per-Region walking pace, new Item art (the Items exist) and the stage-up ceremony.

Must not change: the Bamboo Trail's scenery at progress 0, 0.5 and 1 in its four lights; the Return pay cycle (20, 27, 34); the stage thresholds; Boop, Pet and gaze, which stay off while she is away and on at Back; opening SOS bringing her home; the Den returning at Back with "I have a story for you."; Home's first paint, the trip's-end read and the growth squash as 7.9 and 7.7 built them; the Wardrobe's controls, tiles and turntable; the Find card's layout and its "Wear it" and "Keep"; the Home deck and its place.

## References

- parent — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/epic-companion-client.md, R14 and R22 (and R13, R21)
- prd — _bmad-output/initiative-happy-product-direction/prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md, FR-34, FR-35, FR-36, FR-38, FR-42, §9
- architecture — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md (AD-C21, AD-C25; seams 1, 4)
- architecture — _bmad-output/initiative-happy-product-direction/architecture-happi-growth-and-economy/architecture-happi-growth-and-economy.md (AD-C9)
- design — DESIGN.md
- design — .agents/happy-ui.css
- design — .agents/home.html (`SHEETS.trail`, `scene`, `tmap`, `lineFor`, the Return Story)
- design — .agents/happi-worlds.js (the five art worlds, `SKYPAL`, `SLOT_TOD`)
- design — .agents/happi-den.js (`bambooWorld`, `sakuraWorld`, `World.mount`, `World.thumb`)
- design — .agents/happi-closet.js (`REGIONS`, `CHAPTERS`, `WANDER`, `chapterAt`, `upcoming`, `revisit`, `arrive`)
- src/domains/companion/ui/WorldScene.tsx
- src/domains/companion/ui/TrailScene.tsx
- src/domains/companion/ui/trailLight.ts
- src/domains/companion/ui/TrailMap.tsx
- src/domains/companion/ui/EnergyAdventureCard.tsx
- src/domains/companion/domain/phaseLine.ts
- src/domains/companion/data/trailJobs.ts
- src/domains/companion/data/catalog.ts
- src/domains/companion/data/adventureJobs.ts
- src/domains/companion/data/devCount.ts
- src/components/dev/HappiPlayground.tsx

## Notes

- Decision: 2026-12-06 (Claude, delegated by the user) — the Finds follow the prototype's split: Bamboo and Sakura Finds are Find-only and the fourteen later Finds stay priced shop Items (the Beanie also stays the hatch gift), because the prototype is the epic's behaviour contract and moving fourteen Items out of the shop would change the economy. A Find of an Item already owned changes no ownership and no Bamboo, and its card still shows, as the prototype does. This settles the entry's `unknown`.
- Open question: in the prototype, and so in the fake, a Find-granted shop Item can be sold at half its list price although nothing was paid for it (`sellPrice` reads the list price). PRD R7 says half "the price paid". The server owns sell rules (epic C4), so this goes to epic-companion-backend and the economy owner. It does not block this build.
- Decision: 2026-12-06 (Claude, delegated by the user) — who seeds Regions 21 to 70 on the server is deferred: this story builds against the fake only, the release stays gated on B1 to B6 (epic C2), and the epic's Notes carry the gap for epic-companion-backend. A release user the server has not seeded past step 10 gets Wander, as PRD FR-36 says.
- Decision: 2026-12-06 (Claude, delegated by the user) — kept as one story: its slices are the plan's tasks. The first slice is a tracer bullet, Sakura Summit end to end (count, line, world, light, captions, Finds, map, Playground), then the data for the other five, then one world per slice. The earlier idea of splitting the ticket is dropped.
- Decision: 2026-12-06 (Claude, delegated by the user) — the Region of the next trip is the one that holds step count + 1, as the prototype's `upcoming()` has it, so the card and the Trail map switch Region when the tenth Adventure returns (not when the eleventh is sent). PRD FR-36's "opens when the 11th is sent" and 7.5's "locked until ten are done" are both read as this.
- Decision: 2026-12-06 (Claude, delegated by the user) — the wandering line, the map's footer and the Wander story start after step 70, not 10: 7.9's Decision said 7.10 would replace its wandering line with each Region's name from step 11, and 7.5's footer for a count of 10 moves to Cloud Harbor's map. A Wander's Away hero shows the Bamboo Trail's world (the prototype falls back to it), and its story shows the revisited Region, as the prototype does. This replaces 7.5's hard-coded "Bamboo Trail" title and glance label, its Sakura card and its criterion 10.
- Decision: 2026-12-06 (Claude, delegated by the user) — the five new worlds draw morning as day, as the prototype does; only the Bamboo Trail and Sakura Summit warm it.
- Decision: 2026-12-06 (Claude, delegated by the user) — the prototype's ambient motion is not ported (no SMIL in react-native-svg); props stand still and each world keeps one drift clock for its motes. Reduce Motion draws no motes, as the Bamboo Trail's leaves do under 7.9.
- Decision: 2026-12-06 (Claude, delegated by the user) — captions are held to FR-35's seven words and to no reveal phrase; a caption may still name a thing in its scene that is also the Find's name, as the prototype's own do (10 of the 60 step pairs and 9 Wander pairs do, for example the Crown, the Shell and the Pearls). 7.5's stricter "never the Item's catalog name" is relaxed here, since rewriting those pairs would leave the prototype's. The one Cliff Coast caption that fails FR-35 ("Play is part of feeling better, not a break from it.", step 36 and its Wander copy) becomes "feeling well".
- Decision: 2026-12-06 (Claude, delegated by the user) — Skia is allowed for a world that misses the budget, as AD-C21 and epic C1 say: `@shopify/react-native-skia` is already installed, so it is not a new dependency. The SVG path comes first.
- Decision: 2026-12-06 (user, approving the refine) — "within 5% of the box's height" is this story's bar for criterion 3, as 7.7 and 7.8 used 3% of Happi's height; it has no stated source. Criterion 19's 58 fps is this story's reading of the epic's 60 fps, as in 7.8 and 7.9.
- Decision: 2026-12-06 (user, approving the refine) — `HappiPlayground` has no Region or light choice today; criteria 3, 4, 5 and 19 need both, so this story adds them. The dev menu's count list (0, 6, 7, 24, 25, 66, 67) cannot reach the Regions, so criterion 18 widens it to 0 to 91.
- Check beyond the criteria (high risk): measure Sakura Summit on an iPhone 11 in `HappiPlayground` as soon as it is drawn, and Cliff Coast (the prototype's heaviest world: 87 shapes in its far, mid and ground planes per tile, against 44 to 72 for the others) before the others are built. A miss goes to the user before any world moves to Skia.
- Note: the Find table (prototype `CHAPTERS`, item id at step): Bamboo Trail frogHat 1, backpack 5, medal 10; Sakura Summit lei 13, wings 16, crown 20; Aurora Fjord beanie 23, xmasScarf 26, sweater 30; Cliff Coast starShades 33, guitar 36, shell 40; Starlight Dunes bandana 43, witch 46, cape 50; Mushroom Glen rainboots 53, sproutHat 56, pearls 60; Cloud Harbor headphones 63, jetpack 66, heartShades 70.
- Note: the prototype's 60 caption pairs are keyed by step (11 to 70) and its 21 Wander pairs by Find place; the Wander story cycles the seven Regions, then each Region's three Finds, from step 71. The plan proves, with a script outside the repo, that no plane wraps inside the story's 0 to 1 walk.
- Flag: `TrailMap.tsx` carries another person's uncommitted blank-line edit; the build leaves it out of this story's commit or includes it knowingly.
- Flag: `ReturnStoryOverlay` still leaves the Den's Happi animating under the story (deferred from 7.9, `deferred-work.md`); criterion 19's last line is where it would show first.
