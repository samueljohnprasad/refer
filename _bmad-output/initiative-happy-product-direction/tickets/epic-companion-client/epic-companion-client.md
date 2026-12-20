---
tracker_id: ""
key: ""
type: epic
title: "Happi lives in the app: a Den on Home, a Wardrobe, and Adventures that return with a Find"
parent: initiative-happy-product-direction
covers: ["CAP-7"]
sources:
  - _bmad-output/initiative-happy-product-direction/prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md
companions:
  - _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md
  - _bmad-output/initiative-happy-product-direction/architecture-happi-growth-and-economy/architecture-happi-growth-and-economy.md
after: []
assignee: ""
refined: false
risk: high
estimate: ""
estimate_basis: ""
---

# Happi lives in the app: a Den on Home, a Wardrobe, and Adventures that return with a Find

## Description

The HTML mockup in `.agents/` (Home, Wardrobe, Return Story) becomes the real Expo app. Home's hero is Happi's Den; the user turns Happi a full 360°, dresses and recolours them, decorates the room, and sends them on a 30-minute Adventure that returns with a Find. The user's own practice is what pays for all of it. The PRD owns the behavior and the architecture doc owns the client design; the server owns every pay and ownership decision, so this epic builds the client against a local fake until the backend ships.

## Outcome

A person who practises sees Happi grow into someone of their own: dressed in what they chose, living in a room they arranged, back from a trip with a story. Signals are first purchase within 7 days of hatch, Items worn on day 3, and practice continuing after a Wardrobe visit, never time in the Wardrobe (PRD §10).

## Requirements

- R1 (FR-28, FR-29, FR-31): Home's hero is the Den with Happi in it; light and Happi's home pose follow the clock in four slots; at 390×844 the hero is ≥ 420 px, Happi ≥ 190 px, all five Den slots visible; the existing Home deck stays reachable.
- R2 (FR-10, FR-11): On Home, Boop and Pet react warmly and gaze follows the last touch; none earns Bamboo or counts; a non-gesture Boop button exists (except while Happi is Away, R21).
- R3 (FR-3, FR-4): SOS and crisis surfaces show no Happi; Rest Mode shows the rest pose with Items and Den intact; under reduced motion Happi is still and nothing waits on an animation.
- R4 (FR-23, FR-25, FR-27): The Bamboo balance shows on Home and in the Wardrobe; tapping it opens a ledger sheet with a two-line Energy and Bamboo explainer; hatch gives 100 Bamboo and a free Beanie; the balance never drops except by the user's own purchase.
- R5 (FR-2, FR-12, FR-13, FR-14, FR-20): Worn Items show on every Happi with no bare flash; the Wardrobe opens from the Home hanger and Back leaves the Den unchanged; Happi fills ≥ 45% height with the Bamboo chip and segment switcher visible; tapping an unowned Item tries it on at no cost; Item tiles are static renders and Find-only Items show a silhouette.
- R6 (FR-6, FR-8, FR-9): Happi turns a full 360° by drag, buttons and an 8-angle snap strip with an accessible angle name; a Back Item auto-faces in ≤ 600 ms; one animated Happi per screen; 60 fps on iPhone 11 during a full spin with 6 gear worn.
- R7 (FR-15, FR-16, FR-17, FR-19): The user can buy an Item through a neutral sheet (price, balance after), equip and unequip one per Slot, sell a purchased Item back at 50% of the price paid after confirming, and see 4 daily picks at 20% off; double-tap buys once; insufficient Bamboo shows neutral text.
- R8 (FR-18): The user can preview 6 Looks, wear one, save up to 3 My Looks, Shuffle across owned Items only, and Clear all Slots; browsing changes nothing worn.
- R9 (FR-21, FR-22): The user can pick a free Heart colour (5) and try and buy whole-coat Coats (7 at 150 Bamboo); unavailable Coats show a silhouette and "At Little panda" with no padlock; every shipped Coat passes the PRD contrast ratios.
- R10 (FR-32): The user can decorate the five Den Slots from the listed options; starter pieces are free and unsellable; a piece in use cannot be sold; changes persist.
- R11 (FR-30, FR-37, FR-40): The Den shows Charging, Ready, Away, Back and Returned with the Energy and Adventure card; full Energy offers "Off you go" and starts a 30-minute Adventure; Away shows the trail and clock; opening SOS brings Happi home; nothing else shortens the trip; no urgency or guilt copy.
- R12 (FR-24, FR-26, FR-41): The Today list shows Check in, Catch a thought and One calm minute with a pay pill that matches the phase (Energy while charging, Bamboo after return, none while Ready, Away or Back); saves show a quiet count-up chip; at the daily cap an entry shows "Logged." with 0 Bamboo; a save after a crisis phrase earns silently.
- R13 (FR-33, FR-34, FR-35, FR-38): When an Adventure returns, a skippable 12 s Return Story plays in the Region world and ends on a Find card showing the Item and Bamboo paid with "Wear it" and "Keep"; reduced motion lands on the Find card; captions pass the word-list check.
- R14 (FR-36, FR-42): The Bamboo Trail is the free first Region of 10 Adventures; Sakura Summit shows as a locked preview and opens by itself after 10; the Trail map on Home shows the current scene's 10 stops as done, current or next, with Finds on done stops.
- R15 (instrumentation, PRD §10 SM-1, SM-C1): The app emits metadata-only events for first purchase, Wardrobe open and Wardrobe-only session.
- R16 (instrumentation, PRD §10 SM-4, SM-C2): The app emits metadata-only events for daily-cap hits and for a return after a gap.
- R17 (architecture AD-C14): When Happi is sent, one local notification fires when the trip ends, never says "Happi is waiting", is cancelled on arrival, respects the existing reminder opt-in, and is scheduled through one shared scheduler.
- R18 (architecture AD-C8): Completing an Adventure advances the Adventures-completed counter the client fake tracks; `stage` is derived from it using AD-C8's thresholds (Cub 0, Little panda 7, Young panda 25, Grown panda 67) and exposed on the snapshot for story 3's Coat gates to read; only the stage-up ceremony stays out of this epic, visual growth is R19.
- R19 (user 2026-12-05; `.agents/happi.js` STAGES and grow, `.agents/happi-closet.js` stage): Happi's body shows her stage (Cub, Little panda, Young panda, Grown panda) on Home and in the Wardrobe turntable, read from the snapshot's stage, while thumbnails (Item and Coat tiles, the Find card) stay Grown as in the prototype; crossing a stage threshold plays one short growth squash instead of a hard swap; under Reduce Motion the new size appears with no squash; the squash is body animation only, with no overlay, copy or sound.
- R20 (user 2026-12-05; `.agents/happi.js` pose): Happi turns a true 360° in depth, not a flat squash: arms, legs and head swing, a side-on angle shows a visible profile, and Back Items face away; the rig also plays a bipedal walk (arms swing, body bounces, head bobs) at any angle; growth proportions stay correct at every angle; a full spin and a walk each hold 60 fps on iPhone 11 with 6 gear worn. R6's turn was built as a squash that collapses at 90°; R20 replaces it.
- R21 (user 2026-12-05; `.agents/home.html` trailOn, refresh, lineFor): While Happi is Away, Home's hero is the current Region's trail (the Bamboo Trail until R22 ships) with Happi walking forward in profile and the scenery looping without end, a fade keeping the header readable and Boop off; her bubble reads "I'm out on the Bamboo Trail." (the Region's name; "I'm out wandering somewhere new." on a Wander), and "I have a story for you." when she is Back; the Return Story shows the same walking Happi; under Reduce Motion the trail is still with Happi standing; opening SOS still brings her home (R11).
- R22 (user 2026-12-05; `.agents/happi-closet.js` CHAPTERS, `.agents/happi-worlds.js`, `.agents/happi-den.js` World): Adventures after the Bamboo Trail visit the prototype's Regions in order (Sakura Summit 11-20, Aurora Fjord 21-30, Cliff Coast 31-40, Starlight Dunes 41-50, Mushroom Glen 51-60, Cloud Harbor 61-70), each with its own world in day, sunset and night light, three Finds at the prototype's steps and a caption pair per step; the Trail map shows the current Region's 10 stops and a greyed preview of the next Region; past 70 Happi wanders for Bamboo only, with no Find; every caption passes the FR-35 word-list check. This delivers R14's "Sakura Summit opens by itself after 10", which is Wander until then.

## Constraints

- C1: One react-native-svg + Reanimated rig with continuous yaw; one animated rig per screen; Skia only for the world if the budget is missed (AD-C21).
- C2: The app reads and writes only through `CompanionSource`; the fake is chosen by a build constant set in development and preview only; release Home stays unchanged until backend blockers B1–B6 land (AD-C22).
- C3: Shared Happi motion lives outside onboarding; Home composes Companion and Practice and neither imports the other (AD-C23, AD-C24).
- C4: The server pays and grants at settle; the client renders Finds and never claims; PRD FR-33's pay-at-story-end is overridden (AD-C25).
- C5: PRD §6.1 binds every screen: no streak, loss, urgency aimed at the user, leaderboards or "Happi is waiting"; no Bamboo for non-practice behaviour; Shuffle only reorders owned Items.
- C6: PRD §6.3 WCAG 2.2 AA: text equivalent for the worn set, non-gesture equivalents, 4.5:1 chips, 44 px targets.
- C7: The client never recomputes pay and never stores phase (parent AD-C5, AD-C10); the crisis quiet signal stays on device; telemetry is metadata only; iOS 26+ only; no new dependency; 300-line file cap.

## Done when

1. On a development or preview build with the fake on, with no network, a person sends Happi on an Adventure, sees Away then Back, plays the Return Story, wears the Find, buys an Item in the Wardrobe, and sees it on Home.
2. A production build's Home is unchanged and its bundle contains no `localSource`.
3. On iPhone 11, a full spin and a walk with 6 gear worn, Home in the Away state, each Region world, and the 12 s Return Story each hold 60 fps in `HappiPlayground`.
4. No file under `src/domains/companion` imports `src/domains/onboarding`, and nothing outside imports Companion except through `src/domains/companion/index.ts`.
5. The PRD §10 events (R15, R16) arrive in PostHog with metadata only.
6. Every Companion string passes the FR-35 word-list check and contains no guilt or urgency copy.
7. On a development build with the fake on, Happi shows her stage on Home and in the Wardrobe, turns a true 360° with 6 gear worn, walks the Bamboo Trail while Away, and 70 Adventures later has visited all seven Regions in order.

## Boundaries

Out of this epic: Little Friends (FR-39), the Travel shop, days-logged keepsake Items, daily and weekly quests, the stage-up ceremony, the 3/7/14/30-day return ladder, and any real-money purchase.

Out of this epic: the backend (companion tables, RPCs, completion triggers, release blockers B1–B6, coin retirement), owned by epic-companion-backend. The client ships only behind the fake until it lands.

- Touch point: the Today list, its tasks and editor — owner: epic-today-list; this epic draws the pay pill on each row
- Touch point: practice completions — owner: epic-guided-practice-loop
- Touch point: hatch's final step calls `init` to pay the hatchday gift — story 1 adds the call; the hatch screens stay with spec-hatch-onboarding
- Touch point: Home deck (mood check-in, reflections, help row, count chip) — owner: epic-engagement-logging
- Must not change: Home deck content and the `#count` chip stay reachable and undisplaced (FR-28)
- Must not change: the legacy coin wallet and Rewards Shop; B6 retires them

## References

- parent — _bmad-output/initiative-happy-product-direction/initiative-happy-product-direction.md, Requirements (CAP-7)
- prd — _bmad-output/initiative-happy-product-direction/prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md, §4 Features, §6 Constraints, §9 MVP Scope, §10 Success Metrics
- architecture — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md, AD-C21 to AD-C25, seams 1–6
- architecture — _bmad-output/initiative-happy-product-direction/architecture-happi-growth-and-economy/architecture-happi-growth-and-economy.md, AD-C1 to AD-C20, release blockers B1–B6
- design — .agents/home.html, .agents/happi.js, .agents/happi-den.js, .agents/happi-closet.js, .agents/happi-worlds.js (the behavior contract; no `ux-epic` run exists)

## Notes

- Assumption: PRD §11 defaults apply: Coats ship as built behind the 32×32 silhouette test (OQ-2); no paid Items in v1 (OQ-4); Den visuals are unreviewed (OQ-9); quick check-in pays 5 (OQ-11). OQ-10's "returns 4+ pay Bamboo only" is superseded for this epic — see the 2026-12-05 Decision below.
- Assumption: The trail's Happi walks in place at a fixed yaw while the world scrolls past, as in `home.html` trailOn; a walkTo across a stage is not needed (R21).
- Assumption: The prototype is the behavior contract for Regions 21-70 (R22): the PRD names only the Bamboo Trail and Sakura Summit and says more scenes come over time, and this epic's References already name `happi-worlds.js` and `happi-closet.js` as the contract.
- Open question: Who seeds Regions 21-70 (chapters, 60 stories, 15 Finds) on the server? AD-C9 says scenes are server-seeded before a user reaches them, and `epic-companion-backend` names no Region beyond AD-C9's two, so a release user past step 10 would get Wander while the fake shows Aurora Fjord. Add a backend touch point or record a deferral. Deferred for story 7.10's build by the 2026-12-06 Decision below; still gates its release.
- Open question: In the prototype and so in the fake, a Find-granted shop Item can be sold at half its list price although nothing was paid (PRD R7 says half "the price paid"); the server owns sell rules (C4). For epic-companion-backend and the economy owner; does not block 7.10's build.
- Source conflict: R22 (Regions 21-70) vs PRD §9 (line "Regions beyond the Bamboo Trail" is out of the MVP; Sakura Summit only once its world and 10 stories are seeded), the PRD's Region term (two scenes) and AD-C9 ("two scenes designed"). Settled for this epic by the 2026-12-05 user Decision below; the PRD and AD-C9 are not edited here.
- Open question: No `ux-epic` exists for this epic; Sally has been offered in a fresh chat and has not been taken up. The PRD flows and the `.agents/` mockup stand in meanwhile.
- Parked: R3's Rest Mode clause (FR-3) — the app has no Rest Mode and the PRD says the Den in Rest Mode is not designed; parked until Rest Mode exists, decided 2026-12-02. Story 1 covers the rest of R3.
- Decision: 2026-12-02 — Under Reduce Motion, Boop and Pet change Happi's expression without moving it and gaze stays off; the mockup makes Boop do nothing and PRD FR-4 is silent.
- Decision: 2026-12-02 — Story 1 wires hatch's final step to `init`; the hatch spec is not amended.
- Decision: 2026-12-02 — CAP-7 was added to the initiative for the companion; this epic and epic-companion-backend cover it.
- Decision: 2026-12-02 — The backend is a separate epic, epic-companion-backend. This epic's release stays gated on B1–B6 through AD-C22, not through an epic-level `after`.
- Decision: 2026-12-02 — Build the client now against a local fake behind a build constant; continuous 360° turn; perf gate 60 fps on iPhone 11, replacing PRD FR-6's 50 fps. Source: the architecture doc, approved 2026-12-02.
- Decision: 2026-12-02 — Build order is Home Den, then Wardrobe, then Adventures (Return Story, Find card, Trail map).
- Decision: 2026-12-03 — Confirmed during epic-today-list's replan: this epic does not own or replace the Today list (R12); epic-today-list builds those rows and leaves the pay-pill slot, and story 4 only draws into it. Story 4 needs epic-today-list's rows built first (note added to its entry).
- Decision: 2026-12-05 (user) — Added R18: story 4 also advances Happi's growth stage from Adventures-completed (porting AD-C8's already-adopted formula into the client fake), since story 3 seeded `stage` at Cub with no lever to raise it and story 4 is the first story to call `arrive()`. The stage-up ceremony and visual growth stay out of this epic, unchanged from the existing Boundaries.
- Source conflict: R14/FR-36/OQ-10 (PRD) vs `.agents/happi-closet.js`'s `CHAPTERS` table — the PRD reads as Finds landing on the first three returns, then "4+" Bamboo-only; the prototype instead places the Bamboo Trail's three Finds at specific Adventure counts 1, 5, and 10 (frogHat@1, backpack@5, medal@10), with every other return Bamboo-only. Flagged during story 5's refinement.
- Decision: 2026-12-05 (user) — Story 5 follows the prototype's step 1/5/10 Find placement, superseding OQ-10's "4+" framing for this epic.
- Decision: 2026-12-05 (user) — Mascot parity with the `.agents/` mockup joins this epic as four stories, 7.7 to 7.10, in this order: growth stages on the rig (R19), true 360° and walk gait (R20), the walking Happi on the Away hero and Return Story (R21), then the six further Region worlds (R22). Reason for the order: growth needs no engine change (`baby.ts` already has the proportions at yaw 0), the walk needs the yaw rig, and the Regions are art and data that come last.
- Decision: 2026-12-05 (user) — The growth squash (R19) plays on Home as the Return Story closes, not behind it, and only for a stage change seen while Home is mounted, never on first paint after a restart; under Reduce Motion the new size appears with no squash.
- Decision: 2026-12-05 (user) — The Find card stays Grown, as the prototype's Item thumbnails do (`happi-closet.js` `paintThumb`), so R19 and Done when 7 name Home and the Wardrobe only; the Return Story's end card is unchanged, including the no-Find card the app draws with a whole Happi.
- Decision: 2026-12-05 (user) — "Regions beyond the Bamboo Trail" leaves the Boundaries and R18's "visual growth stays out" is dropped (R19 owns it); PRD §9 already allowed Sakura Summit once its world and 10 stories are seeded, and Aurora Fjord to Cloud Harbor come only from the prototype. Daily and weekly quests, the stage-up ceremony, Little Friends, the Travel shop and keepsake Items stay out. Built stories 7.4 (R18) and 7.5 (R14, the Sakura preview) are unchanged; 7.7 and 7.10 deliver the change.
- Decision: 2026-12-06 (Claude, delegated by the user) — Story 7.9: Happi walks the trail forward only, with no turn at the path's ends (PRD FR-30 says she turns at each end; `home.html` `trailOn` and this epic's Assumption have the path run without end), and the wandering line starts at 10 Adventures completed, not above 10. Both bind 7.10, which replaces the Bamboo Trail line with each Region's name from step 11.
- Decision: 2026-12-06 (Claude, delegated by the user) — Story 7.10 settles the Finds' open question by following the prototype: Bamboo and Sakura Finds are Find-only, the fifteen later Finds stay priced shop Items, and a Find of an owned Item changes no ownership and no Bamboo while its card still shows. Who seeds Regions 21-70 on the server is deferred: 7.10 ships behind the fake and its release stays gated on B1-B6; epic-companion-backend should add Region seeding (chapters, 60 stories, 15 Finds) as a touch point.
- Decision: 2026-12-06 (Claude, delegated by the user) — Story 7.10 moves the wandering line, the Trail map's "More places soon" footer and the Wander story to after step 70 (Cloud Harbor's last); the next trip's Region is the one holding step count + 1, so the card and the map switch Region when the tenth Adventure returns. 7.9's Decision and 7.5's footer rule bound it.
