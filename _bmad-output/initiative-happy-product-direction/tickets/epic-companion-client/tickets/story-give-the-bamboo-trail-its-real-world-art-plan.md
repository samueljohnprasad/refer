---
title: 'Give the Bamboo Trail its real world art'
type: feature
ticket: '11'
created: '2026-12-06'
status: in-progress
baseline_revision: '4c22e84022583077c81150a31ba0d221807407a7'
route: full
route_source: auto
risk: medium
review: ''
review_source: ''
lenses_ran: []
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/tickets/story-give-the-bamboo-trail-its-real-world-art.md'
  - '{project-root}/.agents/happi-den.js'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The Bamboo Trail's world (7.9) is a placeholder, not a port: plain rectangle stalks, a flat ground fill, dot "leaves", and a mechanically warmed/darkened day colour standing in for the other three time slots — found by the user comparing the live app to `home.html` during 7.10's device review.

**Approach:** Move the Bamboo Trail off its own bespoke, pre-kit engine onto 7.10's `worlds/kit.tsx` `ProtoWorld`, with a new `bamboo.tsx` `WorldDef` ported verbatim (coordinates and colours) from the prototype's `bambooWorld()` (`.agents/happi-den.js` :481-537) — the same treatment Sakura Summit and Cliff Coast just got, and the smaller diff: it deletes the bespoke engine instead of extending it with a second wrap mechanism.

## Boundaries & Constraints

**Always:**
- One world component and one walking Happi for the hero, the story and the Playground (epic C1) — unchanged by this story; `WorldScene`'s public shape (`regionId`, `progress`, `slot`, `reducedMotion`, `width`, `height`, `children`) does not change.
- `regionId: null` and `regionId: 'bamboo'` both draw the Bamboo Trail, exactly as today.
- Reduce Motion: no scroll, no motes (fireflies). No new dependency; no file over 300 lines.
- The stage thresholds, pay cycle, and Find steps (1, 5, 10) are untouched — this story edits only `WorldScene.tsx`, `trailLight.ts`, and `worlds/{bamboo.tsx,registry.ts,palettes.ts}`.

**Never:**
- Touch Sakura Summit's, Cliff Coast's, or any unbuilt Region's (Aurora/Dunes/Glen/Harbor, 7.10 Tasks 7-10) art, palette, or data.
- Change `CompanionSnapshot`'s shape, `adventureJobs.ts`, or any screen other than the Bamboo Trail's own rendering.
- Add a third wrap/tile mechanism: reuse `kit.tsx`'s existing two-copy `Plane`/`Mote`, as Sakura Summit and Cliff Coast already do.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Bamboo Trail drawn | `regionId: 'bamboo'` or `null`, any slot | real stalks (joints, leaf clusters), lantern, fence, stepping-stones, fireflies, frond fringe, that slot's own tuned light | none |
| Unbuilt Region falls back | `regionId: 'aurora' \| 'desert' \| 'meadow' \| 'cloud'` (7.10 Tasks 7-10 not yet built) | draws the same real Bamboo Trail world (not the old bespoke one) | none |
| Reduce Motion | any slot | world still, no scroll, no fireflies | none |
| Loop over 3 minutes | `progress` run past 1 | every plane wraps at 560 with no seam, nearest plane ~12 px/s (7.9's own rate) | none |

</frozen-after-approval>

## Code Map

- `.agents/happi-den.js` -- `bambooWorld(slot, id, tile)` :481-537 (stalks with joints/leaf clusters at `cluster()`, lantern :500-509, fence :494-495, stepping-stones :515-518, frond fringe `topTile`/`botTile` :520-521, 14 fireflies `flies` :522-525, per-slot `defs`/`sky` :526-534); `pick`/`SKY` helpers read at the top of the file (:38-51) for the four-slot semantics (`day, night, sunset, morning`, morning defaulting to `warm(day)` unless a 4th colour is given, as bamboo's own sky gradient does at :528).
- `src/domains/companion/ui/worlds/sakura.tsx`, `coast.tsx` -- the exact pattern to follow: a `WorldDef` returning `WorldArt` (`defs?`, `sky`, `far`, `mid`, `ground`, `canopy?`, `floor?`, `motes`), single-tile content (no manual tripling — `kit.tsx`'s `<Plane>` repeats it), a `MoteSpec[]` for the firefly/petal/glow kind. `coast.tsx`'s motes comment already notes its glow formula "ported from happi-worlds.js's adapter, same drift formula as the Bamboo Trail's own fireflies (happi-den.js's `flies`)" -- port that formula from `flies` itself here (`kind: 'float'`), not the Coast's adapted copy.
- `src/domains/companion/ui/worlds/kit.tsx` -- `ProtoWorld`, `Plane` (two-copy, 560 wrap), `Mote`, `WorldArt`/`WorldDef`, `WORLD_W`/`WORLD_H` (390/460, already identical to `WorldScene.tsx`'s own constants). Do not edit.
- `src/domains/companion/ui/worlds/registry.ts` -- `BUILT_WORLDS: Partial<Record<Region, WorldDef>>`, currently `{ sakura, coastal }`. Add `bamboo`.
- `src/domains/companion/ui/worlds/palettes.ts` -- `REGION_HALO`, currently `{ sakura, coastal }`, each from a `pick(warmMorning)` helper. Add `bamboo`'s halo (today's `TRAIL_LIGHT[slot].halo` is `palette.skyBottom`; read the real halo off the ported sky palette instead).
- `src/domains/companion/ui/WorldScene.tsx` -- delete `BambooWorldScene` and everything only it uses (`useDriftClock`, `Plane`, `Stalks`, `Leaf`, `Layer`, `FAR`/`MID`/`FRONT`/`LEAVES`, `GROUND_Y`, `SHIFT`, `DRIFT_MS`, `CLOCK_STEP_MS`, the `TRAIL_LIGHT` import). `WorldScene` becomes a pure dispatcher: `(regionId && BUILT_WORLDS[regionId]) ?? BUILT_WORLDS.bamboo`, always through `ProtoWorld`. Re-export `WORLD_W`/`WORLD_H` from `./worlds/kit` (verified: `trailLayout.ts:1` is the only other importer of these two names from this file, and `companion/index.ts:17` only re-exports `WorldScene`/`WorldSceneProps`, both untouched).
- `src/domains/companion/ui/trailLight.ts` -- verified by grep: `TRAIL_LIGHT` and the `TrailLight` type are read only inside this file and inside `WorldScene.tsx`'s (deleted) `BambooWorldScene`; nothing else imports them. Once bamboo has a `REGION_HALO` entry, `regionLightFor`'s `if (region === 'bamboo') return TRAIL_LIGHT[slot]` branch, and everything it alone supports (`DAY`, `SUNSET`, `NIGHT`'s `by`, `lit`, `lightFor`, `TRAIL_LIGHT`, the `Palette`/`TrailLight` types), are dead code -- delete them. Keep `NIGHT.toward` (as a plain constant) and `HEADER_FADE_ALPHA`: the general fade formula still needs them for every Region, bamboo included.
- `src/components/dev/HappiPlayground.tsx` -- not touched: its Region chips already list `bamboo` (`REGIONS.map((r) => r.id)`), so the Trail/Return Story controls can already preview it; no change needed.

## Tasks & Acceptance

**Execution:**
- [ ] new `ui/worlds/bamboo.tsx` -- port `bambooWorld()` verbatim as a `WorldDef` (stalks with joints/leaf clusters, lantern, fence, stepping-stones, frond fringe as `canopy`/`floor`, 14 fireflies as `float`-kind `MoteSpec`s, the real four-slot `defs`/`sky` gradient) -- criteria 1-5
- [ ] `ui/worlds/registry.ts`, `ui/worlds/palettes.ts` -- register `bamboo` in `BUILT_WORLDS`; add its `REGION_HALO` entry from the ported sky palette -- criteria 1, 6
- [ ] `ui/WorldScene.tsx` -- delete `BambooWorldScene` and its private helpers; dispatcher falls back to `BUILT_WORLDS.bamboo` for any unbuilt Region; re-export `WORLD_W`/`WORLD_H` from `worlds/kit` -- criteria 1, 2 (unbuilt-Region fallback), 7
- [ ] `ui/trailLight.ts` -- delete the now-dead `TRAIL_LIGHT`/`lightFor`/`lit`/`DAY`/`SUNSET`/`Palette`/`TrailLight` and `regionLightFor`'s bamboo special case; keep `NIGHT.toward` and `HEADER_FADE_ALPHA` for the general fade formula -- criterion 6

**Acceptance Criteria:**
- Given the story's 9 criteria, when each is checked as its text says, then it holds; criteria 1-6 and 9 (fps) need a device; criterion 2 (no seam) and 8 (Reduce Motion) are also checkable structurally.

## Implementation Notes

## Plan Change Log

## Review Triage Log

## Design Notes

- Why move engines instead of enriching the bespoke one in place: the prototype's own `worldMount()` already draws every Region, Bamboo included, through one shared tile/wrap/Happi-anchor system (`WV`, `TILE`, `tile3x`, `WORLD_PLANES`) -- 7.9's bespoke per-plane-period engine was itself the deviation, built before `kit.tsx` existed. Reusing `kit.tsx` nets fewer lines (one new ~150-180-line `WorldDef`, replacing a ~140-line bespoke component plus most of `trailLight.ts`) and leaves exactly one wrap mechanism in the codebase instead of two.
- Geometry is unchanged for Happi: `trailLayout.ts`'s `WORLD_W`/`WORLD_H` (390/460) and Happi's feet at (148, 410) are `kit.tsx`'s own constants already (`ProtoWorld`'s `translate(-85 120)` maps the prototype's box onto the same spot 7.9 chose) -- nothing here moves Happi or changes the hero's size.
- `bambooWorld()`'s fireflies (`flies`, :522-525) are the formula Coast's and other `float`-kind motes were adapted from (per `coast.tsx`'s own comment) -- port `flies`' own per-firefly `period`/`offset`/`dx`/`dy`/colour numbers directly, not Coast's adapted copy, since this story's point is fidelity to this specific prototype function.
- The four-slot sky gradient already gives its own morning colour (`c("#BFE3DE", "#132029", "#9E7B82", "#F3D8C2")`, bambooWorld :528) rather than `pick`'s default `warm(day)` -- port the literal 4-argument call, do not collapse it to `warm()`.

## Verification

**Commands:**
- `npx tsc --noEmit -p .` filtered to `domains/companion` -- expected: no new errors
- `npx oxlint src/domains/companion` -- expected: no errors beyond existing complexity warnings
- `grep -rn "TRAIL_LIGHT\|BambooWorldScene" src` -- expected: no matches outside this plan's own files (confirms the dead code is fully gone)
- a throwaway node script outside the repo, loading `bambooWorld()` from `.agents/happi-den.js` as 7.10's palette-check scripts did, comparing its five sample colours (sky top/bottom, stalk, path, lantern glow) per slot against `bamboo.tsx` -- expected: identical
- a contrast script per slot (as 7.10's did) over the new `REGION_HALO.bamboo` and the header fade -- expected: 4.5:1 or better

**Manual checks (if no CLI):**
- iPhone 11 in `HappiPlayground`: Bamboo Trail (already selectable) for 10 s and Return Story for 12 s, readout at least 58 fps
- Home on a device: Away hero and Return Story on the Bamboo Trail against `home.html`'s `bambooWorld()` at all four slots; Reduce Motion; the 3-minute loop
