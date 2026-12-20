---
id: 7
type: story
title: "Watch Happi grow up"
parent: epic-companion-client
covers: [R19]
after: [5]
refined: true
hitl: true
risk: medium
---

# Watch Happi grow up

## Description

Happi's body shows her stage (Cub, Little panda, Young panda, Grown panda) on Home and on the Wardrobe turntable, read from the snapshot's stage, and one short growth squash plays on Home when her stage changes. Thumbnails stay Grown, as in the prototype. It draws the stage at the standing angle only; turned angles follow in 7.8. A person does one step: comparing the four stages with `home.html` side by side (criterion 3).

## Requirements

1. Given the fake's Adventures-completed count is 0, 7, 25 or 67, When Home opens and any squash has settled, Then Happi is drawn as a Cub, Little panda, Young panda or Grown panda, each with the proportions `home.html` draws at that stage (growth 0, 0.34, 0.68, 1).
2. Given the same four counts, When the Wardrobe opens, Then the turntable Happi is drawn at that stage at its opening angle, a Look tried on shows on that Happi, and the Item tiles, Coat tiles and the Return Story's end card look as they did before.
3. Given Home at each of the four stages and `home.html?stage=cub` (then `little`, `young`, `grown`) with `?slot=` set to the app's current time slot, both with Reduce Motion on, When a person overlays equal-height screenshots at yaw 0, Then leg length, torso height, head size, face position, the cheek blush (Cub and Little panda) and the crown's second tuft match to within 3% of Happi's height.
4. Given a cached snapshot exists, When Home first paints, Then Happi is drawn at the cached stage from the first frame and does not redraw at another size when the live sync lands with the same stage, seen on a 60 fps screen recording stepped frame by frame.
5. Given a fresh install with nothing cached (count 0), When Home first opens and the first sync lands, Then Happi is a Cub throughout and no squash plays.
6. Given Home is mounted and an Adventure's return takes the count across 7, 25 or 67, When its Return Story has finished closing, Then Happi is seen at the old stage, squashes once and settles at the new stage within 1 second, with nothing else accompanying it (no overlay, copy or sound) and no frame where the cheek blush, crown tuft or paw pad changes on its own.
7. Given an Adventure returns without crossing a threshold, When its Return Story closes, Then no squash plays.
8. Given the app has just started, including a Return Story restored after a restart, When Home first paints and when the first live sync lands, Then Happi shows the stage with no squash, and a restored story's close plays none.
9. Given Home is mounted with no Return Story open, When the snapshot's stage changes after the first live sync (a dev-menu jump, or another device), Then Happi squashes once to the new stage.
10. Given Reduce Motion is on, When the stage changes, Then Happi is at the new size straight away with no squash.
11. Given a development build with the fake on, When a person picks one of seven dev-menu items that set the fake's Adventures-completed count to 0, 6, 7, 24, 25, 66 or 67 and put Happi in Ready, Then the next time Home is focused it shows that stage and the Energy card reads "Happi is ready to explore"; the items exist only in development builds, each sets only the count and the Ready phase, never a hidden flag, and "Off you go", the help sheet (to skip the 30 minutes) and "Hear the story" then play one Adventure.

## Constraints

- Always: take the stage from the snapshot and map it to the four growth values; the client never recomputes the stage (AD-C8, seam 1).
- Always: keep one animated Happi per screen and the Wardrobe turn as built (epic C1); this story changes size and proportions only.
- Never: add a stage-up ceremony, overlay, copy or sound, or read or write `last_stage_seen` (AD-C8's ceremony field); the squash is body animation only.
- Never: change how any Happi outside Companion looks today: hatch (a Cub by default, and its growth strip passes its own growth values), onboarding, Thought Catcher, the lessons picker, the Insights empty state and Home's non-Companion fallback; a caller's own static `grow` must keep working.
- Never: change the stage thresholds, the count, or pay in `adventureJobs.ts` (stories 4 and 5, shipped).
- Always: read the cached snapshot before Happi's first draw on Home, so the first frame already shows the cached stage (criteria 4 and 8).
- Always: new code in new modules where a file is near the 300-line cap (epic C7): `HappiRig.tsx` is at 300, `HomeContainer.tsx` at 295, `WardrobeScreen.tsx` at 288.
- Always: the dev count setter lives in its own module, reached only under `__DEV__` from `SettingsDevSection.tsx`, so no production or preview bundle holds it (epic C2, Done when 2).

## Boundaries

Not here:
- Growth at turned angles, such as leg lean at a side-on angle: 7.8.
- A walking Happi: 7.8 and 7.9.
- The stage-up ceremony, and the stage-based Coat gates (shipped in 7.3).
- Growth on any thumbnail: the Item and Coat tiles and the Return Story's end card, with or without a Find, stay Grown.

Must not change: the Energy card's "Back from …" summary and its stage names, the Item tiles' crops, `HappiStatic`, the size of Happi's box on Home, and Boop, Pet and gaze on Home.

## References

- parent — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/epic-companion-client.md, R19 (and R18, shipped in 7.4)
- prd — _bmad-output/initiative-happy-product-direction/prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md, Stage term, §6
- architecture — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md (AD-C21; seams 1, 2)
- architecture — _bmad-output/initiative-happy-product-direction/architecture-happi-growth-and-economy/architecture-happi-growth-and-economy.md (AD-C8)
- design — DESIGN.md
- design — .agents/happy-ui.css
- design — .agents/home.html
- design — .agents/happi.js
- design — .agents/happi-closet.js
- src/components/ui/happy-scene/baby.ts
- src/components/ui/happy-scene/HappiRig.tsx
- src/components/ui/happy-scene/HappiStage.tsx
- src/components/ui/happy-scene/useHappiGuideMotion.ts
- src/domains/companion/ui/DenHero.tsx
- src/domains/companion/ui/LiveHappi.tsx
- src/domains/companion/ui/EnergyAdventureCard.tsx
- src/domains/companion/ui/ReturnStoryOverlay.tsx
- src/domains/companion/ui/WardrobeScreen.tsx
- src/domains/companion/ui/wardrobe/WardrobeStage.tsx
- src/domains/companion/ui/wardrobe/Tile.tsx
- src/domains/companion/data/useCompanionSnapshot.ts
- src/domains/companion/data/snapshotCache.ts
- src/domains/companion/data/adventureJobs.ts
- src/domains/companion/data/localSource.ts
- src/domains/home/ui/containers/HomeContainer.tsx
- src/screens/SettingsScreen/components/SettingsDevSection.tsx

## Notes

- Decision: 2026-12-05 (user) — the squash plays on Home as the Return Story closes, never behind it; only for a stage change seen while Home is mounted, never on first paint; Reduce Motion shows the new size with no squash.
- Decision: 2026-12-05 (user) — the Find card stays Grown, as the prototype's Item thumbnails do (`happi-closet.js` `paintThumb`); R19 and the epic's Done when 7 name Home and the Wardrobe only. The prototype's no-Find end card shows no Happi at all; the app's draws a whole Grown Happi, and it stays as it is.
- Decision: 2026-12-05 (Claude, delegated by the user) — Happi's drawn stage follows the snapshot and, new here, holds the old stage while a Return Story is open; with Home mounted and no story open, any stage change after the first live sync plays one squash (criteria 6 and 9).
- Decision: 2026-12-05 (Claude, delegated by the user) — the first live sync after the app starts sets Happi's stage with no squash and is the baseline; a stale cache therefore pops at most once, only when the cached stage differs from the live one (criterion 8).
- Decision: 2026-12-05 (Claude, delegated by the user) — this story owns reading the cached snapshot before Happi's first draw: Home's first frame has no snapshot (`initialData: null` in `useCompanionSnapshot.ts`; the cache is read only after a failed sync), so without it a cached Young account would paint a Cub and then jump. The build plan decides whether the read seeds the query or Happi's first draw waits for it.
- Decision: 2026-12-05 (Claude, delegated by the user) — PRD FR-31's "Happi is at least 190 px" binds Happi's box on Home, which growth does not change, not the drawn figure; a Cub is drawn smaller inside it, as the prototype does (`baby.ts` `rootS` 0.78). Overturn this if the PRD means the figure.
- Decision: 2026-12-05 (Claude, delegated by the user) — each dev item sets the count and puts Happi in Ready, because the fake allows one Adventure per local day (`rollAdventure` returns to Charging only on a day change) and the crossing in criterion 6 needs several in one session. The items may lower the count and so leave a worn Coat above the stage; that is accepted for a development-only tool.
- Assumption: before any snapshot exists Happi is drawn as a Cub, the stage every new account starts at, so a first sync that confirms Cub never redraws (criterion 5).
- Assumption: Item tiles and Coat tiles stay as they were, since they show the Item or Coat, not Happi's build. A Look tried on shows on the turntable Happi, which is at the stage (criterion 2).
- Assumption: verification needs a dev-only way to set the fake's Adventures-completed count, because none exists and reaching 67 by play is not practical (criterion 11); the prototype has `?adv=` and `?stage=` for the same reason. The 6, 24 and 66 items are one Adventure short of each threshold. Energy is filled by the item, so no practice is needed.
- Assumption: "within 1 second" (counted from the story finishing its close; the prototype's tween is 900 ms, `happi-closet.js:461`) and "within 3% of Happi's height" are this story's own bars; the prototype states no tolerance.
- Flag: `useHappiGuideMotion`'s `grow` is documented as static for a guide's life. Home's Happi (`LiveHappi.tsx`) calls the hook with no `grow`, the turntable's hook is created in `WardrobeScreen.tsx`, and `HappiStage.tsx` only forwards `motion.grow`; so `grow` must follow a stage change in both places. `HappiStatic` needs no change. The build plan decides how.
- Flag: the cheek blush, the second crown tuft and the paw pad are computed at render from `grow`, and a Grown rig leaves the cub-only slots unbound. The prototype passes a 900 ms tween (`happi-closet.js:461`) and squashes only when the tween is non-zero and growth changes by more than 0.05 (`happi.js:2016-2028`); the build plan decides whether growth animates or the squash covers a one-step re-render.
- Flag: the stage changes at the moment the Adventure returns (`arrive()`), before the Return Story closes, so the squash must wait for the close.
- Flag: Home is a tab that stays mounted, so a dev jump from Settings lands while Home is mounted and squashes (criterion 9); criterion 1 is read after that squash settles. The fake's sync never fails, so "nothing cached" (criterion 5) needs a fresh install.
