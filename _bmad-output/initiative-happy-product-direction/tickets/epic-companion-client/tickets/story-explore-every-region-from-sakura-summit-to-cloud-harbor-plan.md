---
title: 'Explore every Region, from Sakura Summit to Cloud Harbor'
type: feature
ticket: '10'
created: '2026-12-06'
status: built
baseline_revision: '71d0c4d5668fa246125bcc6d23ac5ba621a9fcda'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/tickets/story-explore-every-region-from-sakura-summit-to-cloud-harbor.md'
  - '{project-root}/.agents/happi-closet.js'
  - '{project-root}/.agents/happi-den.js'
  - '{project-root}/.agents/happi-worlds.js'
  - '{project-root}/.agents/home.html'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The app has one world, the Bamboo Trail, and one Bamboo table: `region` is `bamboo` for counts 1 to 10 and `null` after, the map, the card and the phase line hard-code "Bamboo Trail" and wandering from 10, `WorldScene` ignores its `regionId`, only 10 captions and 3 Finds exist, and the dev menu cannot reach any step past 67.

**Approach:** Region data (a 70-step chapter table with 18 Finds, 60 caption pairs and 21 Wander pairs) and three snapshot Regions feed 7.9's `TrailScene`; six prototype worlds are ported as drawing components in the prototype's own coordinates behind one shared plane-wrap kit and per-Region, per-slot palettes; the hero, story, card, Trail map and Playground all follow the Region. Sakura Summit is built end to end first, then Cliff Coast (the heaviest), then the rest.

## Boundaries & Constraints

**Always:**
- One world component and one walking Happi for the hero, the story and the Playground; the Bamboo Trail's code, numbers and four lights stay as 7.9 built them (its scenery at progress 0, 0.5 and 1 must not move).
- The screens read a Region from the snapshot, never from a count: `region` (the step just completed; null at 0 and from 71), `nextRegion` (step count + 1; null from 70) and `walkRegion` (the world the story walks: `region`, or the revisited Region from 71; null at 0). All three come from the one pure lookup in `regions.ts`; per-step tables (captions, stops, Finds) are keyed by step as 7.5 built them.
- Reduce Motion: no scroll, no motes, no walk (`Content` at 24°). Props stand still (no SMIL). No new dependency; no file over 300 lines; `HomeContainer` is not edited.
- Wander (from step 71): Away draws the Bamboo Trail's world; the story walks `walkRegion`; no Find; the Bamboo pay cycle is unchanged.

**Never:**
- Edit `HomeContainer`, `DenScene`, `useDenTouch`, Boop, Pet, gaze, the Find card's layout, the Wardrobe, tiles, or the stage thresholds and pay cycle; port ambient SMIL motion; draw richer Bamboo art; move a world to Skia without the person's say-so; write test files; touch the other epic's `TrailMap.tsx` edit (a blank line) except to carry it knowingly.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Ready at a Region edge | count 9, 10, 19, 20 ... 69, 70 | card "Today: somewhere on the" Bamboo Trail, Sakura Summit, Aurora Fjord ... Cloud Harbor; "somewhere new." at 70 | none |
| Away | count 10, 20 ... 60 | that Region's world walking, line "I’m out on the <Region>.", card "Exploring the <Region>" | none |
| Away at Wander | count 70 or more | Bamboo Trail world, "I’m out wandering somewhere new." | none |
| Return at a Find step | step 13, 16, 20, 23 ... 70 | Find card with that Item, Owned on arrival, Bamboo 20, 27 or 34; Sakura Finds Find-only, later Finds shop Items | owned Item (Beanie at 23): ownership and Bamboo unchanged, card shows |
| Return, no Find | other steps 11 to 70 | "Back home, safe and sound." and the Bamboo only | none |
| Return at Wander | step 71 to 92 | story walks `walkRegion` with the Wander pair, no Find; step 92 repeats 71 | none |
| Cold open mid-trip | cache says Away, no sync yet | the hero draws `nextRegion` from the cache read, never a wrong world first | cache from before this change: fields derived from the count |
| Reduce Motion | any Region | still world, no motes, Happi 24°, line shown | none |
| Trail map | counts 0, 10 ... 60, 70 | Region title, ten stops 11 to 20 etc., next-Region thumbnail footer; at 70 "Wander · more soon" with Cloud Harbor done | none |

</frozen-after-approval>

## Code Map

Prototype (read the ranges, port in its coordinates):
- `.agents/happi-den.js` -- viewBox/tile `:475-478`; planes, wrap, layers `:477, :638-652`; `sakuraWorld :539-588`; `World.thumb :594-598`; motes `:572`, `:94-96`; `SKY :46-51`; `warm :43`.
- `.agents/happi-worlds.js` -- `renderAuroraWorld :40-187`, `renderCoastalWorld :192-334`, `renderDesertWorld :339-468`, `renderMeadowWorld :473-588`, `renderCloudWorld :593-715`; `orbCorona :10-35`; `SKYPAL/SLOT_TOD :719-724`; SMIL `:731-741` (not ported); motes `:761-764`.
- `.agents/happi-closet.js` -- `CHAPTERS :60-153` (Finds, 70 caption pairs), `WANDER :157-179`, `chapterAt :154`, `upcoming :422`, `revisit :181`. `.agents/home.html` -- trail sheet `:574-590`, glance row `:597-599`, `lineFor :691`.

App (`src/domains/companion`, counts are current lines):
- `data/catalog.ts` (78) -- `FindRegion` stays `bamboo|sakura`; add `Region` (7 ids), `REGION_NAME` for all seven; Sakura's three Items already carry `find`.
- `data/trailJobs.ts` (60) -- `FINDS`, `findFor`, `captionsFor`, `trailStopsFor`, `STORIES`, `FALLBACK`: all single-trail today.
- `data/source.ts` (121) `:42` region; `data/localSource.ts` (238) `snapshotOf :51-64`; `data/snapshotCache.ts` (42) defaults; `data/useCompanionSnapshot.ts` (114) `KnownTrip`/`tripOf`; `data/adventureJobs.ts` (169) `arrive` is unchanged and grants by `findFor`; `data/devCount.ts` (12) and `src/screens/SettingsScreen/components/SettingsDevSection.tsx` (79).
- `domain/phaseLine.ts` (16); `ui/EnergyAdventureCard.tsx` (156) `destination :39-44`, `TrailRow :46-56`, Returned `:135`; `ui/TrailMap.tsx` (71) title `:49`, Sakura footer `:52-59`, wander note `:61-65`.
- `ui/WorldScene.tsx` (112), `ui/TrailScene.tsx` (34), `ui/trailLight.ts` (43), `ui/DenHero.tsx` (143) `AwayHero`, `ui/ReturnStoryOverlay.tsx` (141) `TrailScene` at `:84`.
- `src/components/dev/HappiPlayground.tsx` (245, 55 lines of headroom; `Chips :25-50`), `HappiPlaygroundScenes.tsx` (89), `companion/index.ts`.

## Tasks & Acceptance

**Execution:** (work in order; Tasks 1 to 6 are the first slice, see Design Notes)
- [x] `data/catalog.ts`, new `data/regions.ts`, new `data/trailStories.ts`, new `data/wanderStories.ts`, `data/trailJobs.ts` -- the `Region` type and seven names; `REGIONS` (id, first and last step, Finds by step) with `regionAt`, `walkRegionAt`, `wanderPlace`, `regionAfter`; the 70 step pairs (the 10 Bamboo pairs move over) and 21 Wander pairs ported from the prototype with "feeling well"; `findFor`, `captionsFor(step)`, `trailStopsFor(region, completed)` over them, `FALLBACK` removed -- criteria 9 to 11, 14
- [x] `data/source.ts`, `data/localSource.ts`, `data/snapshotCache.ts`, `data/useCompanionSnapshot.ts`, `domain/phaseLine.ts`, `data/devCount.ts`, `SettingsDevSection.tsx` -- `region`, `nextRegion`, `walkRegion` on the snapshot and its cache defaults (derived from the count for old caches); `KnownTrip` carries `nextRegion` in place of `completed`; the phase line names the Region; the dev menu takes any count 0 to 91 -- criteria 1, 2, 18
- [x] new `ui/worlds/kit.tsx`, `ui/WorldScene.tsx`, `ui/trailLight.ts` -- the shared plane-wrap `Plane`, two-copy tile at period 560, `Mote` (fall and float kinds on one drift clock), the `WorldDef` shape and a `ProtoWorld` that draws sky, far, mid, ground, Happi slot, motes, canopy and floor; `WorldScene` uses it for any Region but Bamboo; `lightFor(region, slot)` gives halo and the 70% header-tone fade -- criteria 5 to 8
- [x] new `ui/worlds/sakura.tsx`, new `ui/worlds/palettes.ts` (Sakura rows), new `ui/worlds/WorldThumb.tsx`, `ui/TrailScene.tsx`, `ui/DenHero.tsx`, `ui/ReturnStoryOverlay.tsx`, `ui/EnergyAdventureCard.tsx`, `ui/TrailMap.tsx` -- the tracer: Sakura Summit drawn, and the hero (`nextRegion`, Bamboo when Wander), the story (`walkRegion`), the card strings, and the map's title, glance row, stops and next-Region thumbnail footer follow the Region -- criteria 2 to 9, 13 to 17
- [x] `components/dev/HappiPlayground.tsx`, `components/dev/HappiPlaygroundScenes.tsx`, new `components/dev/Chips.tsx`, `companion/index.ts` -- Region and light choices on the Trail and Return Story previews (`Chips` moves out of the Playground first) -- criterion 19
- [x] `ui/worlds/coast.tsx`, `palettes.ts` -- Cliff Coast (heaviest), with its lighthouse beams at sunset and night -- criteria 3 to 6, 19
- [ ] `ui/worlds/aurora.tsx`, `palettes.ts` -- Aurora Fjord -- criteria 3 to 6
- [ ] `ui/worlds/desert.tsx`, `palettes.ts` -- Starlight Dunes -- criteria 3 to 6
- [ ] `ui/worlds/glen.tsx`, `palettes.ts` -- Mushroom Glen -- criteria 3 to 6
- [ ] `ui/worlds/harbor.tsx`, `palettes.ts` -- Cloud Harbor -- criteria 3 to 6

**Acceptance Criteria:**
- Given the story's 19 criteria, when each is checked as its text says, then it holds; criteria 3 to 7 (overlay, light, loop, header) and 19 (fps) need a device, and 10 to 14 and 18 need the dev menu.

## Implementation Notes

- Tasks 1 to 6 built per the Design Notes' work order and stopped there, as directed, for the device read of Sakura Summit and Cliff Coast before Tasks 7 to 10 resume.
- Header fade (criterion 7): computed contrast (WCAG formula, node script) of Sakura Summit's and Cliff Coast's sky-top colour under the header's 70%-strength own-tone fade, against the toolbar glyph (`#44633f` day, white night), for every slot. All 8 combinations (2 Regions x 4 slots) clear 4.5:1 at the default 70% (lowest: Cliff Coast sunset, 4.85:1); none needed the fade raised. Aurora Fjord, Starlight Dunes, Mushroom Glen and Cloud Harbor (Tasks 7-10) need the same check once built.
- `ui/worlds/kit.tsx`'s `Mote` draws every mote as one ellipse (fall) or circle-like ellipse (float), not the prototype's per-kind shape (petal/star/sparkle); flagged in the file as a `ponytail:` simplification, upgrade path noted there.
- `ui/worlds/WorldThumb.tsx`'s "palette greyed by luminance" is a flat grey scrim over the art, not a true luminance matrix (react-native has no SVG greyscale filter); flagged in the file.
- Criteria 3 to 7, 9 and 19 (overlay-against-prototype, four-light comparison, the 3-minute loop, header contrast on a real screen, Return Story walk, and the iPhone 11 frame rate) are unverified by this build: they need a device or simulator, which this sandboxed session does not have. Criteria 10, 11, 14 and 18 (caption word-list, Find steps, Wander cycle, dev menu range) were checked with throwaway node scripts against the story's own tables and pass; criteria 1, 2, 15 to 17 (count-driven Region/nextRegion/wandering text) were checked the same way against the Region/step tables. `npx tsc --noEmit -p .` and `npx oxlint src/domains/companion src/components/dev` show no errors in any touched file (only the codebase's pre-existing `complexity` warnings, already present before this story, e.g. `WardrobeScreen.tsx`'s complexity 38).
- `TrailMap.tsx` is rewritten end to end (Region-aware title, stops and next-place footer in place of the old hard-coded Sakura preview), so the other person's uncommitted blank-line edit is carried in, not left out, per the plan's flag.

## Plan Change Log

## Review Triage Log

- `ui/worlds/palettes.ts:19` — `low` — verified: `REGION_HALO` is typed `Partial<Record<string, ...>>`, `Region` not imported, so a typo'd key here would not be caught at compile time (no runtime bug today — both keys are object-shorthand from already-correct `sakura`/`coastal` consts). Route: patch.
- `ui/worlds/WorldThumb.tsx` — `low` — verified: the thumb draws only `sky`/`far`/`mid`/`ground`, omitting `art.canopy`/`art.floor`; the Design Notes name only "no motes and no Happi" as exclusions, so the signature foliage (Sakura's blossoms, Coast's bougainvillea) is missing from the footer thumbnail without the plan saying to leave it out. Fix is trivial (render `art.canopy`/`art.floor` inside the same `<G transform="translate(-85 120)">`, no extra offset needed since the thumb's own viewBox already starts at the visible top). Route: patch.

## Design Notes

- Work order: build Tasks 1 to 6 first (through Cliff Coast) and report. The person then reads Sakura Summit and Cliff Coast on an iPhone 11 in `HappiPlayground` (the story's check beyond its criteria) before Tasks 7 to 10 are drawn; those resume from this plan. A miss goes to the person before any world moves to Skia.
- Until a Region's task lands, the world registry gives that Region the Bamboo Trail's world, so no Region ever draws nothing between slices.
- Geometry: each world is drawn in the prototype's own coordinates inside `translate(-85 120)`, which maps both viewBoxes' bottom-centre onto each other and lands Happi's feet at (148, 410) on the path band (prototype y 262-308, app 382-428). The art's ground is therefore at app y 366, not Bamboo's 336; do not squeeze it. The canopy (`top`) hangs from the visible top: its y offset is `WORLD_H - height / s`, `s = max(width/390, height/460)`, from the box `TrailScene` already has; the floor (`bot`) takes `translate(-85 120)`.
- Tile and rate: the tile is 560 wide, drawn twice (at 0 and 560), every plane wraps at 560 as `-((progress * SHIFT * depth) % 560)`, with the prototype's depths far 0.34, mid 0.65, ground 1.0, front 1.28 and `SHIFT = 143 / 1.28` per progress, so the nearest plane moves 143 px per 12 s (about 12 px/s) like Bamboo. The sky is static. Layers: back is sky, far, mid, ground; Happi sits between; front is motes, canopy, floor.
- Light: palettes are tables per Region and slot read from the prototype (ground is one flat fill; the path is a vertical gradient; the sky has three stops; sunset equals day for ground, path and front unless the prototype differs; the five worlds draw morning as day; Sakura's morning sky stops are #F2D2CF, #FADFD0, #FFF1DE and everything else is `warm(day)`). Gradient ids carry Region and slot.
- Header: `fade` is the header's tone at 70% (white by day, `#161B33` at night). Where a world's front or mid colour under the toolbar band would fall below 4.5:1 against the toolbar glyph (`#44633f` by day, white at night), the build raises that Region and slot's fade strength and records it in Implementation Notes.
- Motes: 14 per world, in prototype coordinates with the same offset; fall kind (Sakura petals, Dunes and Cloud stars) and float kind (Aurora, Coast and Glen glow), each mote with its own period on the one drift clock, as the prototype's CSS has them; none under Reduce Motion.
- Thumb: `WorldThumb` draws one un-shifted tile, no motes and no Happi, in viewBox `-15 120 453 340` with `xMidYMax slice`, at 45% opacity with the palette greyed by luminance.
- Snapshot: `region` for the Returned card, `nextRegion` for the Ready and Away card, the hero, the phase line and the map's scene (`nextRegion ?? 'cloud'` at Wander), `walkRegion` for the story. Absent fields in an old cache are filled from the count in `snapshotCache`.
- Data files copy `catalog.ts`'s pattern (a short row helper, dense rows, no React Native imports); captions stay one pair per line.
- Dev menu: `setAdventuresCompleted` clamps 0 to 91; the sheet of fixed counts becomes `Alert.prompt` (iOS only, as the screen already is).
- `TrailMap.tsx` carries another person's blank-line edit: keep it out of the commit or carry it knowingly.

## Verification

**Commands:**
- `npx tsc --noEmit -p .` filtered to `domains/companion`, `components/dev`, `SettingsScreen` -- expected: no new errors
- `npx oxlint src/domains/companion src/components/dev` -- expected: no errors beyond the existing complexity warnings
- a throwaway node script outside the repo, loading the prototype's world functions as the shape-count run did, comparing each Region's five sample colours (sky top and bottom, ground, path, front) per slot against `palettes.ts` -- expected: identical
- a throwaway script outside the repo over the caption files for FR-35's seven words and reveal phrases, and over `regions.ts` for steps 0 to 92 (Region, `nextRegion`, `walkRegion`, Find step, Wander cycle) -- expected: matches the story's tables
- the 7.9 wrap script adapted to the new worlds (every plane's picture repeats at 560, nearest plane about 12 px/s) and a contrast script per Region and slot -- expected: all at 4.5:1 or better

**Manual checks (if no CLI):**
- iPhone 11 in `HappiPlayground`: each Region's Trail 10 s and Return Story 12 s, six Items, Grown, readout at least 58 fps; Sakura Summit and Cliff Coast first
- Home on a device through the dev menu: counts 9 to 20, a Find step, 70 to 92, the map and the card; the overlay against `home.html?adv=<count>&slot=<slot>`; Reduce Motion; the 3-minute loop
