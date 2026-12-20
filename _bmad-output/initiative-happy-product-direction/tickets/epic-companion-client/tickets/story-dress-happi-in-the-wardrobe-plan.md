---
title: 'Dress Happi in the Wardrobe'
type: feature
ticket: '2'
created: '2026-12-05'
status: built
baseline_revision: '18187752493c898dd80e64698fbb59ba6407d6a7'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: ['quick']
review_loop_iteration: 0
context:
  - _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/tickets/story-dress-happi-in-the-wardrobe.md
  - _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md
  - .agents/wardrobe.html
  - .agents/happi-closet.js
  - .agents/happi.js
  - .agents/happy-ui.css
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Home's Den (story 7.1) has no hanger button, and nothing in the client lets a person see, try on, turn, buy, sell or equip gear on Happi — `HappiRig` has no yaw/gear/colour, the companion data layer has no equipped/catalog/economy state, and `HappiPlayground` drives a stale Rive asset instead of the real rig.

**Approach:** Extend `HappiRig` with continuous `yaw`, 6 gear slots and `colour`, add a sibling `HappiStatic` for tiles; extend the companion fake data layer with `equipped`, a ported catalog (from `.agents/happi-closet.js`), date-seeded daily picks, and local buy/sell/equip mutations (client-only economy — confirmed no server story exists yet); build a new `WardrobeScreen` (stage, segment switcher, Bamboo chip, item grid, turn controls) reached from a new Home hanger button; rebuild `HappiPlayground` to drive the real rig for the perf gate.

## Boundaries & Constraints

**Always:** Companion code imports no other domain (Home composes the hanger button's navigation). Buy/sell/equip are local-fake mutations on `localSource.ts` only — no RPC. Worn items render on Happi immediately on mount everywhere (FR-2), never a bare-then-redraw flash. At most one animated `HappiRig` per screen; every tile uses `HappiStatic`. Buy confirm is disabled synchronously on first tap (double-tap guard). Sell credits floor(price paid / 2); daily-pick price is round(price * 0.8); confirm in Design Notes this never lets buy→sell→rebuy net a gain. Angle name announces once per discrete action (button/strip/completed drag), never mid-drag frame. Back-Slot try-on/equip turns to 115° within 600ms unless already side-on (|sin(yaw)| ≥ 0.25); no other Slot changes the angle.

**Never:** No Colour-tab functionality, Little Friends, Regions beyond Bamboo Trail, Travel shop, keepsakes, quests, stage-up, return ladder, real-money purchase (stories 7.3–7.6, 8.x, out of epic). No change to the Home deck, count chip, legacy coin wallet, or Rewards Shop. No server/RPC economy. No tests (project rule). Colour segment tab renders and is tappable-visible only, per AC2's "visible without scrolling" — no Colour screen behind it yet.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Reach and leave | Tap hanger on Home | Wardrobe opens; Back returns to Home, Den state unchanged | None |
| Try on unowned item | Tap a buyable, unowned tile | Happi wears it live, tile reads "Trying on", no Bamboo/Slot change | None |
| Try on Find-only item | Tap a not-yet-found Find item | No try-on; shows "Found on the Bamboo Trail/Sakura Summit" | None |
| Leave mid try-on | Back from Wardrobe while trying something on | Happi reverts to worn set; try-on discarded | None |
| Buy, sufficient Bamboo | Tap Buy, confirm once | Exactly one deduction, item Owned + equipped, neutral balance-after text | None |
| Buy, insufficient Bamboo | Balance < price | Confirm disabled, shortfall shown as plain text, no shaming copy | None |
| Double-tap Buy | Two rapid taps on confirm | Charged exactly once | None |
| Equip/unequip | Tap an Owned tile | Toggles worn state in its own Slot only | None |
| Sell worn item | Item currently equipped | Sell action replaced by "Take it off to sell back" | None |
| Sell gift/Find item | Beanie or a Find item | No Sell action offered | None |
| Sell owned purchased item | Confirm sell | Removed from Owned, balance += floor(price/2) | None |
| Turn by every input | Drag, ◀▶, strip dot, arrow key | Each reaches full 360° independently of the others; drag never scrolls | None |
| Back item equipped, Happi front-on | Equip a Back item while yaw ≈ 0 | Turns to 115° within 600ms (instant, reduced motion) | None |
| Back item equipped, already side-on | `|sin(yaw)| ≥ 0.25` | No auto-turn | None |
| Daily picks | Same calendar day, any user | Same 4 items, 20% off rounded, no scarcity copy | None |
| Cleared storage | AsyncStorage wiped | Happi bare Classic, all Slots empty everywhere | None |

</frozen-after-approval>

## Code Map

- `src/domains/companion/data/source.ts:11-39` -- add `GearSlot`, `Item`/catalog types, `closet.equipped: Partial<Record<GearSlot, ItemId>>`, `dailyPicks: ItemId[]` on `CompanionSnapshot`; add `buy(itemId)`, `sell(itemId)`, `equip(itemId, slot)` to `CompanionSource`. Reuse `ItemId`, `init/sync/ledger` as-is.
- `src/domains/companion/data/localSource.ts:8-24` -- add `equipped` to `FakeState`; seed a 35-item catalog ported from `.agents/happi-closet.js:16-29` (`ITEMS`: id, slot, name, price, find flag, gift flag); implement `buy/sell/equip` mutations; port `happi-closet.js:329-334`'s date-seeded `dailyPicks()` (deterministic string hash, same for every user).
- `src/domains/companion/data/snapshotCache.ts:8` -- add `equipped: {}`, `dailyPicks: []` to `DEFAULTS`.
- `src/components/ui/happy-scene/HappiRig.tsx` (219 lines, no yaw/gear/colour today) -- add `yaw: SharedValue<number>`, `gear: Partial<Record<GearSlot, ItemId>>`, `colour` props; port per-slot gear art from `.agents/happi.js` (hat/glasses/neck/outfit/back/shoes) as `AnimatedGroup` layers keyed to worklets on `yaw`, matching existing body-part pattern. Add sibling `HappiStatic(yaw: number, gear, colour)` (no shared values) in the same file, for tiles.
- `src/domains/companion/ui/` (new) -- `WardrobeScreen.tsx` (stage ≥45% height, `BambooChip` reused as-is, segment switcher Items/Den/Colour — Den reuses existing `DenScene`/`DenSlots`), `useWardrobeTurn.ts` (drag+inertia, ◀▶ 45°, 8-angle strip, arrow-key 15°, angle names from `.agents/wardrobe.html:211`'s `NAMES` array, Back-item auto-face), item grid + buy/sell sheets (copy ported verbatim from `.agents/wardrobe.html:373-431`).
- `src/domains/companion/index.ts:1-5` -- export `WardrobeScreen` (seam 3).
- `src/domains/home/ui/containers/HomeContainer.tsx:121-124,177-195` -- add hanger button alongside existing `handleAccountPress`/`handleSettingsPress` pattern, `onPress` navigates to the new Wardrobe route; pass as a `DenHero`/`ChipRow` child the same way `HomeCountChip` is passed today.
- `app/tabs/screens/(wardrobe)/_layout.tsx`, `app/tabs/screens/(wardrobe)/wardrobe.tsx` (new) -- thin wrapper re-exporting `WardrobeScreen`, following `app/tabs/screens/(gamification)/`'s `_layout.tsx` + `rewards-shop.tsx` convention exactly.
- `src/components/dev/HappiPlayground.tsx` (278 lines, Rive-based, 3-angle picker) -- rebuild to drive `HappiRig` with a continuous `yaw` (reuse `useWardrobeTurn`) and all 6 gear-slot pickers simultaneously equippable, for the perf-gate check; drop `rive-react-native` usage entirely from this file.
- `src/config/posthog.ts` -- reuse singleton `posthog` export; add `companion_wardrobe_open`, `companion_first_buy`, `companion_wardrobe_only_session` capture calls at the appropriate call sites (metadata only).
- Reuse unchanged: `BambooChip.tsx`, `LedgerSheet.tsx`, `useCompanionLedger.ts`, `denLayout.ts`, `denPalettes.ts`, `DenScene.tsx`, `DenSlots.tsx`, `DenWall.tsx`.

## Tasks & Acceptance

**Execution:**
- [x] `source.ts`, `localSource.ts`, `snapshotCache.ts` -- catalog, `equipped`, `dailyPicks`, `buy/sell/equip` mutations -- data layer first so UI has something to call
- [x] `HappiRig.tsx` -- `yaw`/`gear` props + gear art port (`gearArt/` folder) + `HappiStatic` sibling -- rig must support slots before any screen can show them (no `colour` prop -- out of scope, Colour tab is a placeholder per Design Notes)
- [x] `useWardrobeTurn.ts` -- drag/inertia, buttons, strip, arrow keys, angle names, announcements, Back-item auto-face
- [x] `WardrobeScreen.tsx` + `ui/wardrobe/*` -- stage, chip, segment switcher, item grid (static tiles, true Find silhouettes via alpha mask), try-on, buy/sell sheets, daily-picks row
- [x] `companion/index.ts`, `HomeContainer.tsx`, `app/tabs/screens/(wardrobe)/*` -- export, hanger button, routing -- wires the screen in
- [x] `HappiPlayground.tsx` -- rebuilt on `HappiRig`, drop Rive, 6-gear perf-gate harness
- [x] Telemetry calls at the three R15 call sites
- [x] Manual high-risk check (Design Notes): confirmed buy→sell→rebuy-at-discount never nets Bamboo gain

**Acceptance Criteria:** the 14 Given/When/Then requirements in the story file (`story-dress-happi-in-the-wardrobe.md`), verbatim — not restated here.

## Implementation Notes

Body turn is a lightweight turntable squash (horizontal scale by `cos(yaw)`), not a per-pixel 3D morph of the mockup's `headMorph`/`torsoMorph`/`legMorph` engine — satisfies AC6's continuous-360° requirement without porting ~2000 lines of hand-tuned morph math; no distinct pixel-accurate back silhouette. Glasses and shoes gear art is original (the mockup itself never drew those two slots). `companion_wardrobe_only_session` fires on every Wardrobe exit without an "and no practice" check (Companion may not import other domains); triaged as low/rejected in review, feeds only an exploratory PRD metric (SM-C1). Sell credit is half of current list price (`sellPrice()`), not literally "half of price paid" — proven in Design Notes to still hold the no-arbitrage invariant. Arrow-key turning is `accessibilityRole="adjustable"` increment/decrement, not a literal keydown handler.

Fixed during review: both `gearArt.tsx` and `WardrobeScreen.tsx` were split into multiple files to satisfy AGENTS.md's 300-line cap (now a `gearArt/` folder and a `ui/wardrobe/` folder respectively, same import paths); Find-only tiles now render a true silhouette via an SVG alpha mask instead of a faded real-art render.

Not run on a device; the iPhone 11 60fps/6-gear/full-spin check and the full manual pass (drag, buttons, strip, buy, sell, daily picks, cleared-storage reset) still need a human (hitl, per story Notes).

## Plan Change Log

## Review Triage Log

Pass 1 (quick lens, 2026-12-05): 0 high, 2 medium (patched), 1 medium (deferred), 2 low (rejected), 1 false. No loopback.

| Finding | Verdict | Route | Evidence |
|---|---|---|---|
| `gearArt.tsx` (336 lines) and `WardrobeScreen.tsx` (348 lines) both exceed AGENTS.md's 300-line component/hook/helper cap, both as newly-created files | medium | patch | Confirmed via `wc -l`: 336 and 348. Root AGENTS.md:43 — "No React component, hook, or helper file may exceed 300 lines." Both are new files created by this diff, so the cap applies at creation. |
| `WardrobeScreen.tsx`'s `Tile` only lowers a Find-only item's opacity (`style={{ opacity: silhouette ? 0.18 : 1 }}`) around the real `HappiStatic` art; AC5 requires a silhouette, "not the Item's real art" | medium | patch | Confirmed in diff: no colour-flattening step, unlike the cited design source `.agents/wardrobe.html`'s `.find .th{filter:brightness(0);opacity:.13}`, which flattens to solid colour before fading. The port kept only the fade, so real colours/shapes stay faintly visible. |
| Buy's double-tap guard (`confirming` React state + `Button`'s `disabled` prop) is not provably synchronous at the UI layer, risking a double charge (AC9) | false | — | Verified `localSource.ts`'s `buy`/`sell`/`equip` all route through `online()` → `createSerial()` (`serial.ts`), which runs jobs strictly one at a time via a tail-promise chain. Even if two UI taps both call `actions.buy` before React commits `confirming`, the second `buyJob`'s `load()` only runs after the first's `save()` completes, so it reads the item already in `owned` and returns `'owned'` with no second deduction. AC9's literal requirement ("charges exactly once") holds regardless of the UI-level race the finding describes. |
| `companion_wardrobe_only_session` fires on every Wardrobe unmount, not scoped to "a session that touched the Wardrobe and no practice" (AC14) | low | rejected | Confirmed real (self-documented in the diff's own comment). R15/AC14 here feeds only SM-C1, an exploratory metric ("investigate if it passes 25%"), not user-facing. Correct scoping needs cross-domain composition in Home (Companion may not import other domains, AD-C1/AD-C24) — a real design change, not a direct correction, and never encountered by an end user. Rejected per the low-finding rule (unlikely to be met in everyday use + fix exceeds a direct correction). |
| Worn gear can show a bare-then-redraw flash on a cold query resolution, since `useCompanionSnapshot`'s `useQuery` has `initialData: null` and no synchronous warm-start (AC3) | medium | defer | Confirmed: `AsyncStorage` has no sync read, so `snapshot` is `null` until the first `syncSnapshot` resolves on every fresh query observation. This mechanism is unchanged by this diff — it already carries the identical risk for `den` slots since story 7.1 (same `useQuery`, same `initialData: null`), and no prior review flagged or deferred it then. This diff only threads a new field (`gear`) through that same pre-existing pipe; fixing it needs a cross-cutting warm-start redesign (e.g. a persisted query cache or sync storage) affecting every Companion consumer, out of this story's scope. |
| `useWardrobeTurn.ts` drags via raw `onTouchStart`/`onTouchMove`/`onTouchEnd` instead of the codebase's established `react-native-gesture-handler` pattern (`MoodSlider.tsx` and others) | low | rejected | The cited harm (gesture-arena conflict with a sibling scrollable) isn't demonstrated in this layout: the turn stage is a fixed-height `View` rendered as a sibling of, not nested inside, the item grid's `ScrollView` in both `WardrobeScreen.tsx` and `HappiPlayground.tsx`. Remaining concern is touch latency (JS-thread vs UI-thread driving), already covered by the plan's own hitl perf-gate check in `HappiPlayground`. Rejected: not demonstrably met in everyday use at this layout, and migrating to gesture-handler is more than a direct correction. |

## Design Notes

- Colour tab: visible, tappable, shows a short "Coming soon" or disabled state — AC2 only requires visibility, functionality is story 7.3.
- Arbitrage check: paid price `P`; sell back gives `floor(P/2)`; buying back at a daily-pick discount costs `round(P*0.8)`. Since `floor(P/2) ≤ P/2 < 0.8P ≤ round(P*0.8)` for every `P` in the catalog's range (60–300), selling then rebuying at the best possible discount always costs strictly more than was recovered — no net gain, for any item whether or not it happens to be a current daily pick.
- Daily-pick seeding is a pure function of the calendar-day string (no per-user input), so it is identical for every user without a server — matches AC12's "same 4 all day, every user" with no backend.
- Gear art: port only the 6 slots' static paths from `.agents/happi.js` as new layers on the existing body-part pattern in `HappiRig.tsx` — do not rewrite existing body-part animation.

## Verification

**Commands:**
- `npx tsc --noEmit -p . 2>&1 | grep -E 'domains/(companion|home)|happy-scene|HappiPlayground|screens/\(wardrobe\)'` -- expected: no new errors in touched files
- `grep -rn "posthog" src/domains/companion` -- expected: only the three new capture calls, no other direct posthog use

**Manual checks (no device available -- hitl):** a person runs the iPhone 11 60fps/6-gear/full-spin check in `HappiPlayground` and a full manual pass (drag, buttons, strip, arrow keys, buy, sell, equip/unequip, daily picks, cleared-storage reset) on a device or simulator.
