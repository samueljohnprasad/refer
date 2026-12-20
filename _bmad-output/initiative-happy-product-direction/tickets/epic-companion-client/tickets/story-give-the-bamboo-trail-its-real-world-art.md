---
id: 11
type: story
title: "Give the Bamboo Trail its real world art"
parent: epic-companion-client
covers: [R21]
after: [10]
refined: true
hitl: true
risk: medium  # reason: redraws already-shipped 7.9 art/light with no automated visual-regression check beyond manual device review
---

# Give the Bamboo Trail its real world art

## Description

The Bamboo Trail's world (Home's Away hero and the Return Story, built in 7.9) is a placeholder, not a port: plain rectangle stalks, a flat ground fill, generic dot "leaves", and a mechanically warmed/darkened day colour standing in for the other three time slots. It is redrawn to match the prototype's `bambooWorld()` — bamboo stalks with joints and leaf clusters, a hanging lantern, fence posts, stone stepping-stones, drifting fireflies, a top/bottom frond fringe, and each slot's own palette — found by the user comparing the live app to `home.html` during 7.10's device review. A person checks the result on a device: the Away hero and the Return Story against `home.html`, across all four time slots, under Reduce Motion, and for frame rate.

## Requirements

1. **Real bamboo, not rectangles** (R21)
   **Given** the Bamboo Trail's world, at any time slot
   **When** a person looks at a stalk
   **Then** it shows the prototype's joints (darker bands with a pale highlight line) along its height and a cluster of leaf blades at its top, not a plain tinted rectangle
   **And** the stalks' spacing and the two depth planes (far, thinner and lower-contrast; mid, nearer and brighter) match `bambooWorld()`'s far and mid tiles.

2. **The lantern and the fence** (R21)
   **Given** the Bamboo Trail's world
   **When** a person looks at the mid-ground
   **Then** a hanging lantern (post, shade, glass panel, lit at night and sunset) stands where the prototype's does, and a fence of posts and two rails runs along the ground line
   **And** neither is a gameplay control (no touch target, no accessibility role).

3. **Stepping-stones on the path** (R21)
   **Given** the Bamboo Trail's world
   **When** a person looks at the path Happi walks on
   **Then** it shows the prototype's stone stepping-stones (with their own shadow and highlight), not a flat path fill alone.

4. **Fireflies drift** (R21; 7.9 criterion 3)
   **Given** the Bamboo Trail's world, Reduce Motion off
   **When** a person watches it for a few seconds
   **Then** small glowing motes drift the way the prototype's fireflies do (each with its own period and sideways sway, fading in and out, brighter and warmer-coloured at night), at the prototype's density (14)
   **And** the loop still has no visible seam and no plane ever runs out of scenery across the hero's width, as 7.9 built it.

5. **A frond fringe top and bottom** (R21)
   **Given** the Bamboo Trail's world
   **When** a person looks at the very top and bottom edges of the hero
   **Then** hanging bamboo fronds frame the top and low fronds frame the bottom, as the prototype's top/bottom tiles draw them, not a bare edge.

6. **Each slot has its own light** (R21)
   **Given** the Bamboo Trail's world at morning, day, sunset and night
   **When** a person compares it to `home.html`'s `bambooWorld()` at the same slot
   **Then** the sky, stalk and path colours match within 5% at each slot, including morning's own warm palette (not day mechanically lightened) and night's own dark palette (not day mechanically darkened)
   **And** the header fade and the halo behind Happi still read at 4.5:1 or better against the toolbar glyphs at every slot (epic C6), recorded in the plan's Implementation Notes if any slot needed the fade raised.

7. **Still one unbroken walk** (R21; 7.9 criteria 3, 11)
   **Given** the Away hero left running for 3 minutes, and separately the Return Story's 12 s walk
   **Then** both still scroll at 7.9's own rate (about 12 px/s for the nearest plane) with no seam, and the Return Story's scenery at progress 0, 0.5 and 1 reads exactly as it did before this story, so the loop's wrap changes nothing inside one walk.

8. **Reduce Motion freezes everything** (R3, R21)
   **Given** Reduce Motion on
   **When** a person looks at the Away hero or the Return Story
   **Then** nothing scrolls or drifts — fireflies included — and Happi stands in the prototype's three-quarter pose, as 7.9 built it.

9. **60 fps on an iPhone 11** (R21; epic Done when 3)
   **Given** an iPhone 11, `HappiPlayground`'s Trail and Return Story controls
   **When** a person runs the Trail for 10 s and the Return Story's walk for its 12 s
   **Then** the on-screen frame readout, which counts UI-thread frames, averages at least 58 frames per second for each.

## Constraints

- Always: one world component and one walking Happi for the Away hero, the story and the Playground (epic C1); whichever of `WorldScene`'s two engines ends up drawing the Bamboo Trail, it is still reached the same way by every caller.
- Always: no new dependency; no file over 300 lines (epic C7).
- Never: change the stage thresholds, the pay cycle, or the Find steps (1, 5, 10).
- Never: touch Sakura Summit's, Cliff Coast's, or any other Region's art, palette, or data (7.10's territory) — this story's diff lives in the Bamboo Trail's own files.
- Never: change `CompanionSnapshot`'s shape or any other screen's behavior; this is art only.

## Boundaries

Not here:
- The six further Regions and their worlds, light, Finds, or captions: 7.10 (built, not touched again here).
- Any new gameplay mechanic, Find, or caption on the Bamboo Trail.
- The Den room's art, the Wardrobe turntable, Item tiles, or Coat tiles.

Must not change: the stage thresholds, pay cycle, and Find steps (1, 5, 10); the Return Story's scenery positions at progress 0, 0.5 and 1 (so the loop's wrap changes nothing inside one walk, as 7.9 set); any other Region's world.

## References

- parent — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/epic-companion-client.md, R21
- prd — _bmad-output/initiative-happy-product-direction/prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md, FR-30, FR-33
- architecture — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md (AD-C21; seams 1, 4)
- design — DESIGN.md
- design — .agents/happy-ui.css
- design — .agents/home.html (`trailOn`, `lineFor`, `.scene.away`)
- design — .agents/happi-den.js (`bambooWorld`, :481-537)
- code — src/domains/companion/ui/WorldScene.tsx
- code — src/domains/companion/ui/worlds/kit.tsx
- code — src/domains/companion/ui/trailLight.ts
- code — src/components/dev/HappiPlayground.tsx

## Notes

- Found during 7.10's device review (iPhone 11, HappiPlayground vs `home.html`), not a 7.10 dependency — 7.10's own rules forbid touching Bamboo art, so this is its own story.
- Whether to move the Bamboo Trail onto `worlds/kit.tsx`'s shared `ProtoWorld` engine (7.10's approach for Sakura Summit/Cliff Coast) or enrich the existing bespoke `BambooWorldScene` in place is a build-time call: take whichever is the smaller, cleaner diff and record the reason in the plan's Implementation Notes.
- Decision: 2026-12-06 (Claude, delegated by the user) — the light itself is in scope, not just the decorative props: 7.9's `TRAIL_LIGHT` approximates the other three slots by mixing the day colour mechanically (`warm`/`mix`), while the prototype's `bambooWorld()` gives each slot (including morning) its own tuned palette. Criterion 6 asks for the real one; its exact hex values are expected to change from what 7.9 shipped — that is the fix, not a regression.
- Assumption: criterion 9's 58 fps is this story's reading of the epic's/AD-C21's 60 fps gate, allowing for readout error, as in 7.8-7.10.
