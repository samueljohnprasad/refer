---
title: 'Turn Happi a true 360° and watch her walk'
type: feature
ticket: '8'
created: '2026-12-06'
status: built
baseline_revision: 'c06c5ac859374a3484d831e9101c457dd8035ed2'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/tickets/story-turn-happi-a-true-360-and-watch-her-walk.md'
  - '{project-root}/.agents/happi.js'
  - '{project-root}/.agents/wardrobe.html'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Happi's turn is a flat `cos(yaw)` squash (`HappiRig.tsx:20-24`): at 90° she collapses to a sliver, a Back Item or her tail never reads, gear ignores her body, and she cannot walk. The prototype turns her in depth by morphing front art per frame (`happi.js` `pose()`), which Expo has none of.

**Approach:** When a rig is given `yaw`, a pure worklet module computes each frame's depth outputs from yaw, gait phase, growth and the pose channels (morphed head, torso, leg and mouth paths, projected arms, face and belly toggles, tail, gear placement, front/behind layer opacity) and binds them to the same rig through `AnimatedPath` and `AnimatedGroup`. A rig with no `yaw` draws exactly as today.

## Boundaries & Constraints

**Always:**
- One rig and one animated Happi per screen; depth mode switches on `yaw` being passed, never on a second rig (epic C1, AD-C21). At 0° depth mode draws the front art.
- No new dependency; no file over 300 lines, so `HappiRig.tsx` is split first and the port lives in new modules (epic C7).
- Reduce Motion: no walk and no idle motion; the turn itself still follows the person's hand.
- Z-order by paired nodes crossfaded by opacity (the `armL`/`armLFront` precedent), because `animatedProps` cannot reorder nodes.
- The spike gates the rest: if per-frame `d` through `animatedProps` is wrong or slow on a device, stop after Task 3 and report to the user. No silent fallback, no shipping below the bar.

**Never:**
- Change Home at 0° (no `yaw` passed), hatch, onboarding, Thought Catcher, the lessons picker, the Insights empty state, `HappiStatic` thumbnails, Boop, Pet, gaze, 7.7's stage mapping or squash, or the snapshot.
- Build the Trail's walking Happi or Region art (7.9, 7.10), the micropet, sit or lay poses.
- Write test files.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Front | `yaw` 0 | Front art, as 7.7 drew it | none |
| Profile | 90° / 270° | Head, torso, legs, mouth in profile; near eye only; near arm forward, far arm behind | none |
| Back | 180° | No eyes, nose, mouth, belly, heart; tail and Back Item show in front of the body | none |
| Unwrapped yaw | `yaw` beyond 360 or negative | Same picture as the wrapped angle (periodic sin/cos) | none |
| Six Items, spin | Hat, glasses, neck, outfit, back, shoes | Each follows its part and layers correctly through 360° | none |
| Walk | Walk at 0°, 90°, 180°, 270°, any stage | Arm-leg swing, step and lift, 2 bounces per 820 ms stride, head bob, tail and gear sway | none |
| Walk to other pose | `setPose` while walking | Settles to standing, no jump (gait eases to 0) | none |
| Reduce Motion | Walk tapped | Standing frame | none |
| Back Item tried on | Not within 30° of 115° | Turns to 115° in 600 ms | none |
| Other Item tried on | More than 90° from front | Returns to 22° in 600 ms | none |
| No `yaw` passed | Home, hatch, onboarding | Draws as before this story | none |

</frozen-after-approval>

## Code Map

- `src/components/ui/happy-scene/HappiRig.tsx` -- 300 lines, one node tree, `yaw` squash at :20-24 and :105; every `Path` has a static `d`; gear (:124, :240-244) is static children in art coordinates outside root/head/body, tail has no art. Split first, then add depth bindings.
- `src/components/ui/happy-scene/happiMotionEngine.ts` -- `channelsToRig` yields the yaw-0 matrices (root, body, head, ears, arms); depth mode overrides only what yaw and gait change. `baby.ts` growth factors are yaw-0 only.
- `src/components/ui/happy-scene/happiPoses.ts` -- `NEUTRAL`/`PoseChannels`/`ActingPose` have no `gait`; add the channel and `ActingPose.Walk`. `useHappiGuideMotion.ts` (`idleClock` :91-95, `setPose` :102, `nudge` :121, reduce-motion freeze :169) owns time; `useHappiAnimatedProps.ts` is the per-slot wiring (87 lines, ~45 props).
- `src/components/ui/happy-scene/useWardrobeTurn.ts` -- `yaw` shared value, `turnTo`, `SNAP_ANGLES`, `faceForSlot` (:13-15, :79-82) differs from `wardrobe.html:230`.
- `src/components/ui/happy-scene/HappiStage.tsx`, `src/domains/companion/ui/wardrobe/WardrobeStage.tsx`, `src/components/dev/HappiPlayground.tsx` -- callers that pass `yaw`; the playground has spin and gear only: add Walk, stage control, eight angle buttons (as `WardrobeStage.tsx:65-71`), and a UI-thread frame readout (`useFrameCallback`).
- `.agents/happi.js` -- the contract: `D` 18-35, `headMorph` 37-64, `mouth3DPath` 71-86, `torsoMorph` 88-107, `legMorph` 109-122, `projectEye3D` 168-188, `projectArm` 942-973, walk and bounce 990-1066, legs 1112-1156, arms 1203-1229, tail 1189-1197, toggles and gear 1172-1566, z-order 1576-1607, `walkPhase` 1850. Prototype hard-snaps legs at `|sin| .12`, shoes at .16, ears at .42; match them.
- Reuse: `matrix()`/`Matrix` in `pose.ts`, `babyFactors`, `GEAR_ART` per slot, `armL`+`armLFront` pairing, `AnimatedGroup`. No `d` is animated anywhere in the repo yet (react-native-svg 15.16, reanimated 4.7.1): the spike proves it.

## Tasks & Acceptance

**Execution:**
- [x] `HappiRig.tsx` + new `rig/` sub-components -- split head, body, arms and gear subtrees into their own files; behaviour unchanged, yaw squash kept -- frees headroom; Home and hatch must look identical
- [x] `HappiPlayground.tsx` -- stage control, eight angle buttons, UI-thread frame readout (Walk button comes in Task 10) -- measurement must exist before the spike is judged
- [x] `depth/outlines.ts`, `depth/morph.ts`, `useDepthProps.ts`, `HappiRig` head binding -- tracer: `yaw` given turns on depth mode; head `d` morphs via `AnimatedPath`, Wardrobe and Playground at 90° show a profile head, 0° is front art. **STOP: report to the user for a device look and the fps readout before widening.**
- [x] `depth/morph.ts`, `depth/project.ts` -- torso, legs, mouth, eyes, nose, ears, belly, heart, tufts by yaw
- [x] `depth/project.ts`, `rig/` arms -- `projectArm`; far arm and far forearm as behind/front pairs
- [x] `art.ts` (tail), `rig/` -- tail art from the prototype (ball at 130,213, r 10.5), tail and back-gear behind/front pairs
- [x] `rig/` gear, `depth/` -- gear moves into its part's group and takes the prototype's per-angle offsets: hat and glasses in head, neck and outfit in body, shoes in legs, back by `-31·torsoSx·sin`, width `.44+.56|cos|`; outfit narrowed and shifted, not clipped
- [x] `depth/` + `baby.ts` consumers -- growth at every angle: Cub leg lean `2.2·a·|cos|` and the other `baby` terms; check the four stages at 0/90/180/270
- [x] `useWardrobeTurn.ts` -- both `faceFor` rules: Back Item to 115° unless within 30°; other Slot returns a back-turned Happi to 22°
- [x] `happiPoses.ts`, `happiMotionEngine.ts`, `depth/gait.ts`, `HappiPlayground.tsx` -- `gait` channel, `ActingPose.Walk` (held, in place), gait maths, tail wag, gear sway, Reduce Motion standing, smooth settle, Walk button
- [ ] Verification below

**Stop points:** after Task 3 (spike, user device look), after Task 9 (the turn is complete and shippable), after Task 10.

**Acceptance Criteria:** the story's twelve criteria are the contract (`story-turn-happi-a-true-360-and-watch-her-walk.md`); each task above names the criteria it serves:
- Given the Wardrobe, when dragged, stepped or snapped, then Happi turns through 360° with one animated Happi (1).
- Given 90° and 270°, then profile with one near eye and arms forward and behind (2); eight angles and four stages match `wardrobe.html` within 3% (3, 5); 180° shows tail, no face (4).
- Given six Items, then each follows and layers through 360°, Back Item in front when facing away (6); `faceFor` rules hold (7).
- Given Walk, then arms against legs, step, bounce, head bob, sway at each angle and stage (8); settles without a jump (9); Reduce Motion stands (10).
- Given an iPhone 11 with six Items, then spin and walk each average at least 58 fps on the readout (11).
- Given Home at 0°, hatch, onboarding, Thought Catcher, picker, Insights empty state, then unchanged; tiles keep their flat turn (12).

## Implementation Notes

- Tasks 1-3 are built; work stopped at the Task 3 stop point. The spike is not judged: it needs a device look and the fps readout (`HappiPlayground`, "UI-thread frames") on an iPhone 11 before Task 4.
- Depth mode replaced the flat `cos(yaw)` squash outright (no rig with a `yaw` squashes any more); between Task 3 and Task 9 the Wardrobe showed only a morphing head, which Tasks 4-9 below complete.
- `rig/` holds `BodyRig`, `ArmsRig` (`ArmsBehind`, `ArmLFront`), `HeadRig`, `GearLayer` and `shared`/`types`; `HappiRig.tsx` is 113 lines. `HappiStatic` stays in `HappiRig.tsx`.
- `depth/outlines.ts` stores each side's head outline as a front-template and side-outline path pair parsed once into a coordinate table, so a frame is one `map`/`join` and no per-frame parsing. `headPath` matches the prototype's `headMorph` to 0 over a sweep of -720..720 degrees in half-degree steps (checked against `.agents/happi.js` with a throwaway script, not committed).
- `useDepthProps` is called by every `HappiRig`; with no `yaw` it returns undefined and the derived value never re-runs, so Home, hatch and onboarding bind nothing per frame.

- Spike approved by the coordinator (the user's device look is relayed, not seen by me); Tasks 4-9 built in order, stopped at the Task 9 stop point. Task 10 (gait, Walk) is not started.
- Depth mode is one `depthFrame(yaw, drive, grow, gear)` worklet (`depth/frame.ts`) returning a prop bag per slot (`DEPTH_SLOTS`, 49 of them); `useDepthProps` makes one `useAnimatedProps` handle per slot. `channelsToRig` now also returns `drive`, the live channels the frame reads (arm angles, lean, head tilt, gaze, mouth, tail wag...), so no pose maths is duplicated.
- A rig bound to depth swaps its slots node by node (`depth ? depth.x : p.x`), so a rig with no `yaw` renders the same tree as before: 72 renders (6 poses x 4 stages x 3 gear sets) of the old monolithic `HappiRig` and the new one were compared as JSON in a throwaway jest run and are identical.
- Layer pairs (behind/front by opacity, same matrix): back Item, tail, upper arms (behind the body / over it), forearms (behind the body / low / over the head), ears (behind the head / over it). Legs keep one order: left and right legs and shoes coincide at profile and are the same colour, so the prototype's per-frame leg swap would show nothing.
- Clips: `HEAD_CLIP` and `TORSO_CLIP` hold an `AnimatedPath` bound to the same handles as the head and torso, so the face stays inside the live head, the belly inside the live torso, and the near arm's outline (`halo`, the stage colour, default #F7F7F7) is clipped to the torso. Shoes use `HALF_CLIP` (art split at x 131) so each half rides its own leg; glasses use `LENS_CLIP` (see the review amendment below).
- Approximations, all in `depth/gear.ts` and `depth/glasses.ts`: the outfit is not clipped, so its width follows the torso's narrowing and its shift is 3 x sin (the prototype's 12/24 x sin only works under its clip); headphones have no orbiting cups (the art is a front-on band and two cups); outfit sleeves sit under the arms; the far arm, forearm and held props use the front-on pad and prop counter-rotation; idle skirt and wing sways are not ported; at profile glasses draw the near lens only (the prototype adds a temple line).
- Review amendment (see the Plan Change Log): the neck Item is its own layer after the back Item (happi.js z .48 over .32) and under the head, with the prototype's `neckGearDy`, `neckAgeSy` and `collarW` and its idle sway (`neckSway`); `NECK_PARTS` splits each neck art into collar and front (the combined `NECK` still draws thumbnails) and the front is hidden from cos <= -.18. Forearms have three layers (behind the body, low under the back Item and head, lifted over the head while cos > -.35); the pom-pom tail now draws under a lifted forearm like the prototype (.62 under .64). Glasses are cut at the lens edges into left, centre and right pieces: each lens rides its own eye at the width the prototype's `rx` has (eyeS included), the centre piece is stretched between the lens edges, the monocle moves to the visible eye (mirrored on the left), and the sleep mask's strap (`MASK_STRAP`) always draws. The Wardrobe passes `--color-happy-surface-2` as the halo colour.
- `depthFrame` is a thin caller of per-part functions (`trunk`, `tailAndBack`, `arms`, `ears`, `eyeSlots`, `glasses`, `face`, `gearParts`) over one `Turn` (`depth/turn.ts`, `depth/types.ts`); the compare run proves the split changed no number.
- Re-verified against the prototype's real `pose()`: 791,660 comparisons (5 poses x 4 stages x 6 gear sets x 73 angles, now with neck matrices, lens widths, monocle target, bridge continuity, forearm layers and a pairwise draw-order check against the prototype's z sort), Reduce Motion and idle: 0 mismatches.
- Verified against the prototype's real `pose()` (a recording fake DOM, throwaway script): 73,260 comparisons over -90..450 degrees in 7.5 degree steps, grow 0 / .34 / .68 / 1, six gear sets, Reduce Motion and idle: 0 mismatches at 1e-6 (translate strings: the prototype rounds to 2 decimals).

- Task 10 (user approved, no fps number given): `gait` is a keyed pose channel (`NEUTRAL.gait` 0) and `ActingPose.Walk` is happi.js's `walk` row (arms 14/18, gait 1, hold 380), held and in place. `channelsToRig` hands depth mode `drive.gait` (the channel times `on`, so Reduce Motion is a standing frame) and `drive.clock` (`idleClock`); one stride is `2*pi*clock/820`, so Walk never has a phase of its own and `setPose` to anything else eases the channel to 0.
- `depth/gait.ts` holds the stride (`gaitOf`) and three term groups: `walkRoot` (lift `g(2.8+3 bounce)`, squash, lean into her heading, waddle), `walkLegs` (stride, lift, pitch, squash) and `walkArm` (swing against the legs, depth swing and forearm bend into `projectArm`). The rest are inline in the part that owns them: head bob (`Turn.headTilt`), ear swing, belly and tail sway and the tail wag, hat tilt, scarf sway, and the back Item's bob, tilt, billow or cape drift. A new `shadow` slot makes the shadow follow the lift, squash and waddle. Every term is scaled by `g`.
- Walk button in `HappiPlayground`: toggles `ActingPose.Walk` and `ActingPose.Content`, resets the frame readout on start, shows "Walking" in the status row.
- Not ported, by design: dust puffs and sole ellipses (no feet art for them), the jetpack flames (the jetpack art has no separate flame node), the prop bob (held props keep their front-on placement), and the flat rig (no `yaw`) ignores `gait`: walking needs depth mode.
- Verified against the prototype's real `pose()` with the walk on: see the Task 10 review amendment below for the final run.
- Settle: switching from a steady walk to another pose changes every frame slot by exactly 0 at the switch; switching inside the walk's own 380 ms ease-in shows the engine's existing 90 ms forearm follow-through (about 1.07 on `foreR`, the same 1.06 with gait forced to 0), which every pose change has. After the new pose's hold, `gait` is 0.
- Walk at 90 degrees is how 7.9 calls it: `setPose(ActingPose.Walk)` with her turned to 90 or 270.
- Task 10 review amendment (see the Plan Change Log): the legs are two nodes drawn lower-first by happi.js's own z (`zL`, `zR` in `walkLegs`): each node takes whichever leg is lower or upper this frame, carries both shoes of the art and shows the one that belongs to its leg, and the back Item has a third layer between the legs for the frames where a stepping leg is lifted past it (z -.48), so no draw-order difference is left. The hat tip (`hat.tsx` `HAT_PARTS`), the dress and raincoat skirt (`outfit.tsx` `OUTFIT_PARTS`) and the wings (`back.tsx` `WINGS`) are split out of their art like `neck.tsx` was (the combined `HAT`, `OUTFIT` and `BACK` still draw thumbnails, checked identical to the committed art) and move with the prototype's formulas: tip wobble and lift about its own pivot, skirt swish and narrowing about (130, 204), wing flap about each wing's root (idle plus walk). The prototype's `torsoOutfit` has no gait term; the skirt is the part of an outfit that sways. The jetpack flame is not separate in the art, so it stays out.
- Playground: Walk stops a running spin and a spin stops Walk, so each readout measures one thing and the status row names what runs; Walk, Full spin and Reset are 44 pt tall like the chips.
- Final prototype compare, walk (clock 0..3333 ms, t 76/190/100000, yaw -90..450 step 7.5, four stages, six gear sets now with beanie, sproutHat, dress, raincoat, wings): 3,012,912 comparisons, 0 mismatches, including the exact leg draw order and the three back-Item layers; the other poses give 1,004,304 each, 0 mismatches. Forcing the old fixed leg order gives 15,960 mismatches.

## Plan Change Log

- 2026-12-06, review findings 1-4: Tasks 6-7 put the neck Item in the body group and split glasses at x 131, which broke prototype z-order (neck above arms, forearms under the back Item and head) and left front-hanging neck parts and glasses seams at turned angles. Amended: neck Item is its own layer between the arms and the head with the prototype's neck matrix; forearms get a low layer under the back Item and head, a lifted forearm goes over the head only while cos > -.35; neck art splits into collar and front, front hidden at cos <= -.18; glasses keep centre pieces continuous and the monocle on the visible eye. Known-bad state avoided: scarf under shoulders at 0 deg, pack under forearms at 180 deg. KEEP: the frame maths verified against happi.js (73,260 comparisons, 0 mismatches), the rig split, the layer-pair mechanism, `depth/` module layout, no-`yaw` rigs unchanged. Code was patched in place, not reverted: the verified maths is uncommitted and a revert would lose it for no gain.

- 2026-12-06, Task 10 review findings 1-2: the plan kept one leg order ("legs coincide at profile") and left gear sway to what the art already split. Walking separates the legs by the stride, so the prototype's per-yaw leg order matters, and criterion 8 names the Items' sway. Amended: legs get per-yaw layer pairs (L over R for sin > 0, R over L for sin < 0, and over the back Item where the prototype lets a stepping leg pass it, if the same mechanism covers it); the wing flap, dress skirt swish and hat-tip wobble are ported by splitting those art nodes, as `neck.tsx` was split; the jetpack flame only if its node is already separate. Known-bad state avoided: the far leg painting over the near leg at 90 degrees, a flat cape and dress while walking. KEEP: the gait maths verified against happi.js (2,881,512 walk comparisons, 0 mismatches), `depth/gait.ts`, Reduce Motion giving a standing frame.

- 2026-12-06, device look (the user's screenshots of the Wardrobe at Cub/Little): the Flare Dress bodice stuck out past the torso and the Cozy Headphones showed as two purple dots. Cause: Task 6 left the outfit body unclipped and narrowed by a torso-matched guess instead of the prototype's torso clip, and the headphones art was a placeholder where the prototype redraws cups and band per yaw (`happi.js` pose() 5B A). Amended: `BodyRig` clips belly, outfit body and arm halo with one torso clip, `outfitMatrix` is the prototype's (shift 12/24 x sin, width 1.05 or the overalls narrowing), new `depth/headphones.ts` and `HeadphonesRig` draw the band and cups per frame, and the static headphones art is the prototype's front frame (thumbnails too). Checked against the prototype's real `pose()`: 1.47 million comparisons at rest and 4.4 million walking, 0 mismatches, outfit now compared in full.

- 2026-12-06, device look, second pass: below Grown the tiles drew a Grown Happi beside a Cub turntable, and an outfit looked different on the tile. Amended (the user's call, overturning 7.7's Grown tiles for the Wardrobe): `HappiStill` draws one frozen frame of the same rig parts (`HappiFigure`, inside a `StillFrame` context where each animated slot is plain props and a hidden layer is dropped), `stillCrop` carries each tile's crop with her shrink and sink, and `Tile`/`CoatTile` take a `grow` from `WardrobeScreen` through `ItemsSegment` and `ColourSegment`. A Grown tile keeps the flat art. Checked: the flat (no yaw) rigs still draw identical trees (72 combinations against the pre-split original); the tile frame is built from the same `depthFrame` the prototype comparison covers.

## Review Triage Log

Quick lens over Tasks 1-9 (Task 10 not built; status stays in-progress). 12 findings: 0 high, 6 medium, 3 low rejected, 1 false, 1 maybe-false deferred, 1 low patched.

| # | Finding | Verdict | Route | Evidence |
|---|---------|---------|-------|----------|
| 1 | Neck Item inside body group: shoulders paint over it, Cub height 0.72 not 0.86 | medium | patch (plan amended) | `HappiRig.tsx` draws `BodyRig` before `ArmsBehind`; happi.js:1603 gives neck z .48 above arms |
| 2 | Forearms always over back Item and head | medium | patch (plan amended) | happi.js:1585-1597: unlifted forearm z .22 under back (.32 facing away) and head (.5); `ArmsFront` is after both |
| 3 | Neck front piece stays at 180 deg | medium | patch (plan amended) | `gearArt/neck.tsx` collar+front in one node; happi.js:1452 hides front at cos <= -.18 |
| 4 | Glasses: monocle lost at profile, bridge gap at 3/4, strap, lens width | medium | patch (plan amended) | halves split at x 131 each ride one eye; monocle art is x 146-188 only |
| 5 | Shoes not directional | low | rejected | cosmetic; fix adds branches and per-shoe art; recorded as a known approximation |
| 6 | Hooks called inside `.map` | low | rejected | `DEPTH_SLOTS` is a module constant so order is stable; oxlint reports nothing for the file |
| 7 | `depthFrame` 115 lines, many branches | medium | patch | developer-only: Task 10 adds gait to this one function; split guarded by the prototype-compare harness |
| 8 | Halo colour is a light-theme literal, Wardrobe never passes it | medium | patch | `WardrobeStage.tsx` passes no `halo`; dark stage token differs from `#F7F7F7` |
| 9 | Per-frame cost and clip redraw unproven, no fps reading | maybe-false | defer | needs the device look and readout (criterion 11); deferred-work entry added |
| 10 | Blank line in `TrailMap.tsx` | false | rejected | predates this story, not in this change's files, never staged |
| 11 | Static inline style `paddingBottom: 40` | low | patch | line predates the story (baseline :94) but the file is touched; AGENTS.md rule; direct fix |
| 12 | Fourth `clamp01` copy | low | rejected | duplication predates the story (three copies); sharing means editing other modules |

### Task 10 pass (Walk)

Quick lens over the Task 10 diff. 9 findings: 3 medium patched, 3 low patched, 2 low rejected, 1 maybe-false carried.

| # | Finding | Verdict | Route | Evidence |
|---|---------|---------|-------|----------|
| 1 | Wrong leg on top while walking at profile | medium | patch (plan amended) | happi.js:1577-1578: `zLegL = .18 sin - .70`, `zLegR = -.18 sin - .70`; `LegsRig` always draws L then R, and stride now separates the legs |
| 2 | Gear sway partly ported (wing flap, skirt swish, hat-tip wobble, flame) against criterion 8 | medium | patch (plan amended) | criterion 8 says worn hat, neck, back and outfit sway as the prototype's do; the carve-out was in the Implementation Notes only |
| 3 | No fps reading for Walk at 90 deg | maybe-false | carried | same open device check as Tasks 1-9, covered by the existing deferred-work entry |
| 4 | Walk and spin can run together, muddying the readout | medium | patch | `faceAngle` clears `spinning` but `toggleWalk` does not; criterion 11 asks for separate readings |
| 5 | Reduce Motion Walk lands on the Walk row's rest frame, not Content's | low | rejected | matches the prototype's reduced-motion `draw()`; "her standing frame" read as the Walk row's rest frame (arms 14/18), a standing frame |
| 6 | Stale headers in `depth/trunk.ts` and `depth/frame.ts` | low | patch | both still say "no gait yet" |
| 7 | JSDoc moved onto `type Swing` in `depth/arms.ts` | low | patch | `armOf` lost its doc |
| 8 | Walk tilt applied to headphones | low | rejected | about 2 deg of rotation; fix adds a per-item branch |
| 9 | Walk button tap target about 28 pt | low | patch | AGENTS.md keeps tap targets large; `Chips` use `min-h-[44px]` |

## Design Notes

- Depth mode: `HappiRig` binds an optional `depth` bundle (a derived value of yaw, `idleClock`, `grow`, pose channels). With no `yaw` the bundle is unbound and the existing slots draw as before, the way `UNBOUND` already works for the cub slots.
- Morphs lerp one command list, so head, torso and leg outline tables keep the prototype's structure; the arc-based ears and arms use transforms, not `d` lerps. Ellipse and circle parts move by `cx`/`rx` or matrices.
- Gait: `θ = 2π·clock/820`; `bounce = sin(2θ − π/4)`; lift `g(2.8 + 3·bounce)`; every gait term scales by `g` so `g → 0` settles cleanly. `g` is a keyed channel, `clock` is `idleClock`, which Reduce Motion freezes.
- Layer pairs: behind node and front node, one opacity 1 and the other 0 by the prototype's thresholds (back gear and tail at `cos < -.15`, far arm at `|sin| > .25`).
- Task 3 is the whole risk in miniature: if `d` updates stay smooth on the iPhone 11 with one morph, the rest is more of the same; if not, nothing else is worth building on it.

## Verification

**Commands:**
- `npx tsc --noEmit -p .` -- expected: no new errors in the touched files
- `npx oxlint src/components/ui/happy-scene src/components/dev src/domains/companion` -- expected: no new warnings
- `wc -l` on every touched or new file -- expected: none above 300

**Manual checks (no CLI covers them; the story is `hitl`):**
- Wardrobe and `HappiPlayground`: drag and spin through 360° bare, then with six Items; overlay the eight angles and four stages on `wardrobe.html` with Reduce Motion on in both.
- `HappiPlayground`: Walk at 0°, 90°, 180°, 270° at each stage; then another pose; then with Reduce Motion.
- iPhone 11, six Items at Grown: Full spin, then Walk at 90°, 10 s each, readout at least 58 fps.
- Home, hatch, onboarding, Thought Catcher, lessons picker, Insights empty state, Item tiles, Coat tiles: unchanged.
