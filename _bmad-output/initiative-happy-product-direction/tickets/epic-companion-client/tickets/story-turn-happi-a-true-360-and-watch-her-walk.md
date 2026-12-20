---
id: 8
type: story
title: "Turn Happi a true 360° and watch her walk"
parent: epic-companion-client
covers: [R6, R20]
after: [7]
refined: true
hitl: true
risk: high
---

# Turn Happi a true 360° and watch her walk

## Description

On the Wardrobe turntable Happi turns a real 360° in depth instead of squashing flat: her head, torso, arms, legs and tail swing as the prototype's do, a side-on angle shows a profile with one eye, and a Back Item shows when she faces away. The rig also plays a bipedal walk (arms swing, legs step, body bounces, head bobs) at any angle, with the growth proportions from 7.7 correct at every angle, seen in `HappiPlayground`. Thumbnails keep their flat turn. A person does three kinds of check: overlaying Happi on `wardrobe.html` at the eight angles and four stages (criteria 3 and 5), watching her walk in `HappiPlayground` (criterion 8), and timing a spin and a walk on an iPhone 11 (criterion 11).

## Requirements

1. Given the Wardrobe turntable, When a person drags, taps the ±45° buttons or taps one of the eight angle buttons, Then Happi turns continuously through 360° with no jump, and the drag, buttons, angle names and accessibility steps behave as 7.2 built them; the Wardrobe draws one animated Happi, and its tiles are static.
2. Given Happi at Profile right (90°) and Profile left (270°), When she is shown, Then her head, torso, legs and mouth are in profile with only the near eye visible, the near arm swings forward of the body and the far arm behind it, and she is not a narrowed front view.
3. Given each of the eight named angles with no Items worn, `wardrobe.html` set to the same angle with its angle buttons, and Reduce Motion on in both, When a person overlays equal-height screenshots, Then head, ears, nose, mouth, torso, arms, legs and tail match to within 3% of Happi's height.
4. Given Happi at Back (180°), When she is shown, Then no eyes, nose, mouth, belly or chest heart show and her tail does.
5. Given the Wardrobe turntable at each of the four stages (7.7's dev counts 0, 7, 25 and 67) at 0°, 90°, 180° and 270°, and `wardrobe.html?stage=cub` (then `little`, `young`, `grown`) at the same angle, both with Reduce Motion on, When a person compares them, Then the proportions match to within 3% of Happi's height, including the Cub's inward leg lean fading as she turns.
6. Given all six Slots worn (hat, glasses, neck, outfit, back, shoes), When Happi turns through 360°, Then every Item stays attached to its part and is layered in front of or behind her body as in the prototype, and a Back Item is in front of the body when she faces away and narrows when she is side-on.
7. Given a Back Item is tried on, When Happi is not already within 30° of 115°, Then she turns to 115° to show it within 600 ms; given she is turned more than 90° from front and an Item of another Slot is tried on, Then she turns back to her 22° opening angle within 600 ms. Both rules are the prototype's `faceFor` and replace 7.2's side-on test.
8. Given `HappiPlayground`, which gains a Walk control, a stage control, eight angle buttons and a frame readout, When a person taps Walk at 0°, 90°, 180° and 270° and at each of the four stages, Then her arms swing against her legs, her legs step and lift, her body bounces twice per stride and her head bobs, one stride taking about 820 ms, her tail sways, and worn hat, neck, back and outfit Items sway with the gait as the prototype's do.
9. Given Happi is walking, When another pose is set, Then she settles to standing with no jump.
10. Given Reduce Motion is on, When Walk is tapped, Then Happi stays in her standing frame.
11. Given an iPhone 11 with six Items worn at the Grown stage, When a person runs a full spin on repeat and then Walk at 90° in `HappiPlayground` for 10 seconds each, Then the on-screen frame readout, which counts UI-thread frames, averages at least 58 frames per second for each.
12. Given Home at 0°, hatch, onboarding, Thought Catcher, the lessons picker and the Insights empty state, When they open, Then Happi looks and moves as before this story; Item tiles and Coat tiles keep their flat turn at the Grown stage, and the Return Story end card always does (below Grown, the Wardrobe's tiles show her at the turntable's stage; see Notes).

## Constraints

- Always: one react-native-svg and Reanimated rig with continuous yaw, one animated Happi per screen, no Skia for Happi (epic C1, AD-C21).
- Always: no new dependency, and no file over 300 lines (epic C7): `HappiRig.tsx` is at 300, so the port goes in new modules.
- Always: Reduce Motion plays no walk and no idle motion.
- Never: change how Happi looks or moves in hatch, onboarding, Thought Catcher, the lessons picker or the Insights empty state, or Home's front-on look; a caller's own static `grow` must keep working.
- Never: change 7.7's stage mapping or its squash, or the snapshot.

## Boundaries

Not here:
- The Away hero's walking Happi, the scrolling Trail and the Return Story's walking Happi: 7.9. Walk is `ActingPose.Walk`, set with `setPose` and held until another pose, walking in place; 7.9 sets it with her turned to 90° or 270°.
- The prototype's sit and lay poses.
- Region worlds: 7.10.
- A flat-turned thumbnail turned into a depth turn: `HappiStatic` keeps its flat turn.
- The micropet and the stage-up ceremony.

Must not change: the Wardrobe's controls and copy, the Item and Coat tiles, Boop, Pet and gaze, and the reaction poses.

## References

- parent — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/epic-companion-client.md, R6 and R20
- prd — _bmad-output/initiative-happy-product-direction/prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md, FR-6, FR-8, FR-9
- architecture — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md (AD-C21; seams 1, 2, 6)
- design — DESIGN.md
- design — .agents/happy-ui.css
- design — .agents/home.html
- design — .agents/wardrobe.html
- design — .agents/happi.js
- src/components/ui/happy-scene/happiMotionEngine.ts
- src/components/ui/happy-scene/HappiRig.tsx
- src/components/ui/happy-scene/happiPoses.ts
- src/components/ui/happy-scene/baby.ts
- src/components/ui/happy-scene/art.ts
- src/components/ui/happy-scene/useHappiAnimatedProps.ts
- src/components/ui/happy-scene/useHappiGuideMotion.ts
- src/components/ui/happy-scene/useWardrobeTurn.ts
- src/domains/companion/ui/WardrobeScreen.tsx
- src/domains/companion/ui/wardrobe/WardrobeStage.tsx
- src/components/dev/HappiPlayground.tsx

## Notes

- Decision: 2026-12-06 (Claude, delegated by the user) — thumbnails (`HappiStatic`: Item tiles, Coat tiles, the Return Story end card) keep their flat turn this story; a depth turn for them is a follow-up if wanted.
- Decision: 2026-12-06 (user, from device screenshots) — the Wardrobe's Item and Coat tiles show Happi at the turntable's stage when it is below Grown, so a Cub's tiles are Cubs. This overturns the 7.7 decision that thumbnails stay Grown for the Wardrobe; the Return Story's Find card stays Grown. A tile is one frozen frame of the turntable's own rig (`HappiStill`), so an Item sits on a tile as it sits on the turntable; a Grown tile keeps the flat art.
- Decision: 2026-12-06 (Claude, delegated by the user) — the Walk is seen in `HappiPlayground` only; the Trail's walk is 7.9. The micropet is out.
- Decision: 2026-12-06 (Claude, delegated by the user) — both of the prototype's `faceFor` rules are in (a Back Item turns to 115° unless within 30° of it; any other Item brings a back-turned Happi to 22°), because the prototype is the behaviour contract (criterion 7). They replace PRD FR-9's side-on test (`|sin(yaw)| ≥ 0.25`) and "other Slots leave the view unchanged", which 7.2 built. Overturn this if the PRD wording should stand.
- Assumption: "within 3% of Happi's height" is this story's bar for the overlay checks, as in 7.7; it has no stated source. The epic and AD-C21 say 60 fps; criterion 11's "an average of 58 frames per second over 10 seconds" is this story's reading of that, allowing for readout error.
- Assumption: `HappiPlayground` (a dev screen) has no Walk control, stage control, angle buttons or frame readout today (`turn.turnTo` and `grow` exist); criteria 8 and 11 need them, so this story adds them. The readout counts UI-thread frames (`useFrameCallback`, as `useHappiGuideMotion.ts` uses), since a JS timer would miss worklet drops.
- Flag: the prototype's profile is front art transformed, not separate profile art: head, torso and legs morph between front and side outlines by the sine of the angle, ears, eyes, nose, mouth, tufts, belly and tail are offset or hidden by angle, and layers are re-ordered every frame (`happi.js` `pose()` about lines 982-1610; `headMorph`, `torsoMorph`, `legMorph`, `projectArm`, `syncOrder`). The Expo rig has one front art set, no tail and no profile outlines.
- Flag: `NEUTRAL` in `happiPoses.ts` has no `yaw`, `gait`, `grow`, `sit` or `lay` channel; yaw is a single `cos` squash on an outer group and `baby.ts` is yaw-0 only.
- Flag: Expo gear is static nodes bound to no animated slot, and five of six Slots are drawn after the root group, so they ignore lean, head tilt and growth; they must follow the body for criterion 6.
- Flag: per-frame path morphs, gear that must re-layer, and z-order changes do not map directly onto `animatedProps` (which cannot re-order nodes); the plan decides between duplicate layers with opacity, React state flips, or another approach. Risk is high because of criterion 11.
- Flag: `useWardrobeTurn.ts` `faceForSlot` turns to 115° in 600 ms for a Back Item unless `|sin| ≥ 0.25` and does nothing for other Slots; the prototype uses 115° over 520 ms within 30°.
