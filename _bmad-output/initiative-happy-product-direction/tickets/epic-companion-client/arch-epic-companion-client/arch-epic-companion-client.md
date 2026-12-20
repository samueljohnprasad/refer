---
title: "Companion Client: Happi Den, Wardrobe and Adventures in the App"
template: arch-epic
status: final
created: "2026-12-02"
updated: "2026-12-02"
binds: ["AD-C1", "AD-C4", "AD-C5", "AD-C6", "AD-C9", "AD-C10", "AD-C11", "AD-C12", "AD-C13", "AD-C14", "AD-C15", "AD-C16"]
sources:
  - "_bmad-output/initiative-happy-product-direction/prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md"
  - "_bmad-output/initiative-happy-product-direction/architecture-happi-growth-and-economy/architecture-happi-growth-and-economy.md"
  - ".agents/home.html"
  - ".agents/happi.js"
  - ".agents/happi-den.js"
  - ".agents/happi-closet.js"
  - ".agents/happi-worlds.js"
  - "src/components/ui/happy-scene/HappiRig.tsx"
  - "src/domains/home/ui/containers/HomeContainer.tsx"
  - "src/domains/onboarding/ui/containers/useHappiGuideMotion.ts"
---

# Companion Client: Happi Den, Wardrobe and Adventures in the App

## Table of Contents

- [Context and inherited spine](#context-and-inherited-spine) — PRD, backend spine, blockers, bounds, decisions made
- [Codebase grounding](#codebase-grounding) — Home, rig, mockup runtime, data layer, notifications
- [Story seam contracts](#story-seam-contracts) — source port, rig, scene, public entry, chip bus, telemetry
- [Component and state flows](#component-and-state-flows) — phases, outcome rules, SOS, countdown
- [Invariants and decisions](#invariants-and-decisions) — AD-C21 to AD-C25
- [Spine impact and deferred](#spine-impact-and-deferred)

## Context and inherited spine

- **Requirements:** [PRD: Happi 360° — Wardrobe, Den & Bamboo](../../prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md). No epic ticket exists yet; the PRD's FR list is the requirement set. MVP core: FR-2, FR-12–16, FR-23–25, FR-28, FR-29, FR-33, FR-40, FR-41. PRD §5.3 leaves the app port to this document; the `.agents/` mockup is the behavior contract.
- **Parent spine:** [Happi Growth, Adventures and Bamboo](../../architecture-happi-growth-and-economy/architecture-happi-growth-and-economy.md) (final, revision 2). Server owns every decision; the client renders the snapshot RPCs return.
- **Binding parent decisions:** single public entry (AD-C1); one key per ledger row, one intent id per sheet (AD-C4); phase derived from timestamps, server settles arrival (AD-C5); countdown from `server_now` (AD-C6); chapter table picks the region (AD-C9); client never recomputes pay, crisis `quiet` stays on device (AD-C10); buy/sell priced by server (AD-C11); no loss, cumulative copy (AD-C12); closet queued per field, snapshot cached at `companion:snapshot:<user_id>` (AD-C13); one notification per Adventure (AD-C14); catalog and chapters are versioned data the client reads (AD-C15); coins retire (AD-C16).
- **Numeric bounds designed to** (PRD has no `OKR-N`/`INV-N` ids; these are its figures): ≥ 50 fps median and **one animated Happi per screen, lists static** (FR-6); turn ≤ 600 ms (FR-9); figure ≥ 45% of hero height, hero ≥ 420 px, Happi ≥ 190 px (FR-13, FR-31); Return Story walk 12 s, cap ≤ 15 s (FR-33).
- **Release blockers B1–B6** (parent): no Companion code *ships* until they land. This epic builds the client now against a local fake behind a build constant (AD-C22).
- **Decided 2026-12-02:** OQ-5 settled as svg + Reanimated (AD-C21); client built against the fake now; continuous 360° turn as in the mockup; perf gate 60 fps on iPhone 11 (oldest iOS 26 device). Platform is iOS only (repo `AGENTS.md`), so the parent's Android note does not apply.
- **Grounding basis:** the working tree on 2026-12-02. `src/domains/onboarding/hatch/` is untracked and the rig and motion files carry uncommitted edits; AD-C23 sequences around that.

## Codebase grounding

| Area | Live code | What this epic does with it |
|---|---|---|
| Home route | `app/tabs/(tabs)/home/index.tsx` → `HomeContainer` | Den replaces the hero inside `HomeContainer`; route unchanged |
| Home hero | `HomeSceneHeader.tsx:68` renders `HappiStage` over `SceneArtSvg` (:40); `useHomeScene` computes `night = hr >= 19 \|\| hr < 6` once per mount | Replaced by `DenScene` + Happi; day-slot logic is new (`timeSlot`, AD-C24) |
| Happi rig | `src/components/ui/happy-scene/HappiRig.tsx`: ~30 animated-prop slots, `grow`, `heartColor`, held props (`HappiProps.tsx`). No yaw, no back view, no gear, no colour prop | Extended per AD-C21 |
| Rig motion | `useHappiGuideMotion.ts`, `happiMotionEngine.ts`, `happiPoses.ts` (imports onboarding `GoalId`, :4), `useHappiAnimatedProps.ts` (imports onboarding `ThoughtCloud`), `HappiStage.tsx` — 20+ importers | Moved per AD-C23 |
| Mockup runtime | `.agents/happi.js` (2,035 lines): `headMorph`, `torsoMorph`, `legMorph`, `mouth3DPath`, `projectEye3D`; `GEAR_SLOTS` hat, glasses, neck, outfit, back, shoes | Ported as worklets (AD-C21) |
| Mockup catalog | `.agents/happi-closet.js`: 35 Items (6 Find-only), Den slots wall, left, right, rug, lights (:214) | Seed for `localSource` catalog |
| Mockup Den + worlds | `.agents/happi-den.js` (666 lines), `.agents/happi-worlds.js` (782 lines): room, window, parallax regions | Ported as `DenScene`/`WorldScene` (seam 4) |
| Data layer | Supabase client `src/network/auth/supabase.ts:26`; four-file repo pattern `src/domains/timeline/data/timeline.{repo,keys,queries,mutations}.ts`; TanStack Query ^5.90.4 | Companion data layer copies it |
| Local cache | `src/domains/home/data/homePrefs.ts` (versioned key, defaults merge, serialized writes) | Snapshot cache copies it |
| Notifications | Four scheduling sites (`notification-reminders.ts`, `habitNotifications.ts`, `useStreakSaverNotification.ts`, `useTemporalPatterns.ts`) and three `setNotificationHandler` calls (`app/_layout.tsx:68`, `habitNotifications.ts:6`, `useStreakSaverNotification.ts:113`) that override each other. No shared scheduler counts pending requests | See Spine impact |
| Legacy coins | `useRewards.ts`, `RewardsProvider` at `RootLayoutNav.tsx:140` | Untouched; retired by B6 |
| Hatch economy UI | `src/domains/onboarding/hatch/…` `EnergyCard.tsx`, `GrowStrip.tsx` | Energy card visual reused for FR-40 |
| Dev harness | `src/components/dev/HappiPlayground.tsx` | Perf gate measured here |
| Skia | Installed 2.14; Happi is svg | Fallback only (AD-C21) |
| Build profiles | `eas.json` `preview` is internal distribution with `__DEV__` false | Why AD-C22 uses a build constant |

## Story seam contracts

**1. Source port** — `src/domains/companion/data/source.ts`. Every story reads and writes through it. Outcome set is the parent's closed list. `[ASSUMPTION: argument and field names mirror the parent RPCs; final names come from the parent's migration.]`

```ts
type GearSlot = 'hat' | 'glasses' | 'neck' | 'outfit' | 'back' | 'shoes';
type DenSlot = 'wall' | 'left' | 'right' | 'rug' | 'lights';
type ItemKind = GearSlot | `den:${DenSlot}` | 'coat';
type ItemId = string & { readonly __item: unique symbol };   // stable slug, unique per kind
type Phase = 'charging' | 'ready' | 'away' | 'back' | 'returned'; // derived: away > back > ready > returned > charging
type Outcome =
  | 'ok' | 'already' | 'key_conflict' | 'paused' | 'offline' | 'too_early' | 'not_sent' | 'not_away'
  | 'price_changed' | 'poor' | 'owned' | 'not_owned' | 'unknown' | 'retired' | 'not_buyable'
  | 'not_sellable' | 'worn' | 'locked' | 'not_met' | 'capped';

type CompanionSnapshot = {
  serverNow: string;
  phase: Phase;
  energy: { value: number; goal: number; ordinal: number };
  adventure: { id: string; endsAt: string | null; regionId: string; storyId: string; storySeen: boolean } | null;
  returnPay: { adventureId: string; bamboo: number; finds: ItemId[] } | null; // Find card + Bamboo paid (FR-34)
  bamboo: number;
  stage: 'cub' | 'little' | 'young' | 'grown';
  adventuresCompleted: number;
  owned: ItemId[];
  dailyPicks: ItemId[];
  closet: {
    equipped: Partial<Record<GearSlot, ItemId>>;
    den: Partial<Record<DenSlot, string>>;
    colour: { coat: string; heart: string };
    looks: { id: string; equipped: Partial<Record<GearSlot, ItemId>> }[];
    lastStageSeen: CompanionSnapshot['stage'];
    revision: number;
  };
};
type Result = { snapshot: CompanionSnapshot; outcome: Outcome; remainingMs?: number }; // remainingMs on too_early
type ClosetPatch = Partial<Pick<CompanionSnapshot['closet'], 'equipped' | 'den' | 'colour' | 'looks' | 'lastStageSeen'>>;

interface CompanionSource {
  init(tz: string): Promise<Result>;                                   // pays hatch gift, pins zone; caller: hatch finish (FR-25)
  sync(): Promise<Result>;                                             // settles first; app open, foreground, countdown zero
  send(intentId: string): Promise<Result>;
  arrive(): Promise<Result>;                                           // too_early | not_sent | already
  skip(): Promise<Result>;                                             // not_away | ok
  storySeen(adventureId: string): Promise<Result>;
  rest(intentId: string): Promise<Result>;                             // "Not today" (FR-24)
  buy(kind: ItemKind, itemId: ItemId, intentId: string, expectedPrice: number): Promise<Result>;
  sell(kind: ItemKind, itemId: ItemId, intentId: string): Promise<Result>;
  saveCloset(patch: ClosetPatch): Promise<Result>;                     // queued offline (AD-C13)
  catalog(): Promise<{ version: number; items: CatalogItem[]; den: DenOption[]; chapters: Chapter[] }>; // prices, locked, Find-only, regions
  ledger(cursor?: string): Promise<{ rows: LedgerRow[]; next?: string }>; // FR-23 sheet
}
```
Two adapters: `rpcSource` (Supabase `companion_*_v1`; the only place RPC shapes are mapped) and `localSource` (AD-C22).

**2. Rig contract** — `HappiRig` gains `yaw: SharedValue<number>` (degrees, continuous), `gear: Partial<Record<GearSlot, ItemId>>` and `colour: { coat: string; heart: string }`. A sibling `HappiStatic` takes numeric `yaw` and no shared values, for Wardrobe thumbnails and Find cards. Gear art is a static map `ItemId → slot renderer(yaw)` ported from `happi.js`.

**3. Public entry** — `src/domains/companion/index.ts` exports `DenHero`, `EnergyAdventureCard`, `WardrobeScreen`, `ReturnStoryOverlay`, `TrailMap`, `useCompanionSnapshot`, `RewardChipHost`, `useCompanionPhase`. Nothing else is importable (AD-C1 lint rule).

**4. Scene contract** — one renderer pair, shared by Home, Wardrobe Den segment and Return Story: `DenScene({ den, timeSlot, yaw?, reducedMotion })` and `WorldScene({ regionId, progress, reducedMotion })`; `progress` is a shared value 0–1 along the path. `timeSlot` is the pure `timeSlot(now): 'morning' | 'day' | 'evening' | 'night'` in `companion/domain`, boundaries 06/11/17/21, re-checked every minute (FR-29).

**5. Reward chip bus** — Practice screens must not import Companion (AD-C1). They call a neutral `emitRewardHint({ sourceId, quiet })` from `lib/rewardChipBus.ts`; `RewardChipHost` (mounted in the app shell) subscribes and shows "+N Bamboo" from the next snapshot. `quiet: true` (journal safety check, SOS) suppresses it and never leaves the device (AD-C10). `[ASSUMPTION: path `lib/rewardChipBus.ts`.]`

**6. Telemetry** — client emits metadata-only PostHog events the PRD §10 metrics need: first purchase, Wardrobe open, Wardrobe-only session, cap hit (`capped`), return after a gap. No free text, no `quiet` signal (parent AD-7). `[ASSUMPTION: event names `companion_first_buy`, `companion_wardrobe_open`, `companion_cap_hit`, `companion_return_after_gap`.]`

## Component and state flows

```mermaid
stateDiagram-v2
  [*] --> charging
  charging --> ready: Energy reaches goal (server, +30 Bamboo)
  ready --> away: send ack, endsAt = server +30m
  away --> back: sync/arrive settles (endsAt <= serverNow), or skip
  back --> returned: story seen
```
Phase is a label derived from timestamps and never stored client-side (AD-C5); `returned → charging` happens when the day key changes, not as a client event.

**Countdown and arrival.** Countdown = `endsAt − (deviceNow + serverOffset)` (AD-C6). At zero the client calls `arrive()`. `too_early` → wait `remainingMs`, retry once, then fall back to `sync()`. `not_sent`/`already` → `sync()`. Notification is a display hint only.

**SOS.** Opening SOS while `away` calls `skip()` so Happi is home (PRD FR-40). Owner: the Home composition (AD-C24), not Practice or Companion UI. `not_away` is ignored.

**Outcome → UI rule** (every mutation; the snapshot in the `Result` always replaces the cache):

| Outcome | Rule |
|---|---|
| `ok` | Apply snapshot; run the story's success UI |
| `already` | Treat as `ok`; refetch (lost-response retry reuses the same intent id) |
| `key_conflict` | Mint a new intent id, refetch, let the user re-tap |
| `paused` | Calm paused copy; no error styling (kill switch) |
| `offline` | Cached phase; "Reconnect to send Happi" / "Reconnect to shop"; money mutations use `networkMode: 'always'` so an offline tap fails at once; `saveCloset` queues as unsynced |
| `too_early` | See countdown rule |
| `price_changed` | Re-show the sheet with the new price; no auto-retry |
| `poor` | Sheet shows the Bamboo shortfall, no guilt copy (AD-C12) |
| `owned`/`not_owned`/`not_sellable`/`worn`/`locked`/`not_buyable`/`retired`/`unknown` | Refetch catalog and snapshot; close the sheet |
| `capped` | Chip shows nothing; Energy/Bamboo unchanged; metadata event only |

**Buy sheet.** One intent id is minted when the sheet opens and reused on every retry; double-tap Buy is therefore one purchase (UJ-1).

**Find card.** Finds are granted by the server at settle (AD-C5, AD-C9). The Return Story and Find card render `returnPay`; "Wear it" is a `saveCloset` equip, "Keep" closes. There is no claim RPC.

## Invariants and decisions

### AD-C21 — Happi, the Den and the worlds render as svg layers driven by Reanimated
- **Binds:** Den hero, Wardrobe try-on, Return Story walker and world, every screen that shows Happi
- **Prevents:** A second mascot implementation (Skia or Rive) drifting from the shipped svg art; a WebView runtime; many animated rigs on one screen.
- **Rule:** Extend `HappiRig` with continuous `yaw` (0–360°, Hermite spin as in the mockup), 6 gear slots and `colour`; port the `happi.js` morphs as worklets producing `d` strings via `useAnimatedProps`. At rest each morph returns its static front path, so per-frame string building runs only while turning or walking. **One animated rig per screen**; lists and thumbnails use `HappiStatic`. `DenScene` and `WorldScene` are svg layers with Reanimated parallax (seam 4). Skia is allowed only for `WorldScene` and only if the svg path misses the budget. Rive waits until `happi/scene.rml` compiles.
- **Perf gate:** on iPhone 11, 60 fps during (a) a full spin with 6 gear worn, (b) Home in the Away state with the world scrolling, (c) the 12 s Return Story. Measured in `HappiPlayground`. Miss order: cut morph point counts, then Skia for `WorldScene`.
- **Why:** Rig ships in the working tree; art and motion engine exist; Rive asset is uncompiled. Continuous 360° and 60 fps on iPhone 11 chosen by product owner (2026-12-02).

### AD-C22 — The client talks only to `CompanionSource`; the fake is dead code in production
- **Binds:** every Companion story
- **Prevents:** UI coupled to RPC shapes; the client deciding pay (parent AD-C2); a fake economy shipping; a fake that teaches stories behavior the server forbids.
- **Rule:** Select the source with a build-time constant: `__DEV__ || process.env.EXPO_PUBLIC_COMPANION_FAKE === '1'`, set only in the `development` and `preview` EAS profiles and never in `production`, so Metro strips `localSource`. Until B1–B6 land, Companion UI mounts only when that constant is true; release Home keeps today's hero. `localSource` is AsyncStorage-backed, seeded from `happi-closet.js`, **derives phase from `endsAt` and settles on `sync()`** (it never stores `phase`), and returns the same `Outcome` set (`not_away`, `too_early`, `already`). Its prototype "Skip ahead" is the real `skip()`.
- **Exit:** the epic owner flips the constant to `rpcSource` and deletes `localSource` when B1–B6 are done.
- **Why:** Product owner chose to build now against the fake (2026-12-02).

### AD-C23 — Shared Happi motion lives outside onboarding; the move is the first story
- **Binds:** Home, Companion, Onboarding
- **Prevents:** Companion importing `src/domains/onboarding` internals; a half-moved module that still imports onboarding.
- **Rule:** Move `useHappiGuideMotion`, `happiMotionEngine`, `happiPoses`, `useHappiAnimatedProps`, `HappiStage` **and `ThoughtCloud`** to `src/components/ui/happy-scene/`, and extract `GoalId` (used by `happiPoses`) to a shared enum so no shared file imports onboarding. Onboarding, Home, ThoughtCatcher, Exercises and hatch re-import from the new path (20+ importers). Sequenced after the in-flight rig and hatch edits are committed.
- **Why:** AD-C21 extends these files; moving after extension multiplies the diff.

### AD-C24 — Home composes; domains do not import each other
- **Binds:** `HomeContainer`, Companion, Practice
- **Prevents:** Companion importing Practice (or the reverse); two builders wiring the Today list to the Energy card differently.
- **Rule:** `HomeContainer` composes `DenHero` and `EnergyAdventureCard` (Companion) with the Today list (Practice, parent AD-C18) and passes `phase` (from `useCompanionPhase`) down to the Today pay pills (Energy bolt while charging, Bamboo after return, none while ready/away/back, FR-41). It also owns the SOS handler that calls `skip()`. Day-slot logic is the pure `timeSlot` (seam 4), not the old `night` boolean.

### AD-C25 — Finds are rendered, never claimed; the client follows AD-C5 over PRD FR-33
- **Binds:** Return Story, Find card, Trail map
- **Prevents:** An invented claim RPC; paying or granting on the client when the story ends.
- **Rule:** The server pays and grants at settle (AD-C5, AD-C9). The Return Story is presentation of an already-settled Adventure; skipping or leaving it changes nothing except `storySeen`, set by `storySeen(adventureId)` when the story ends or is skipped. PRD FR-33's "leaving mid-story pays nothing and the story replays" is overridden: the story replays until `storySeen`, the pay is already in.

## Spine impact and deferred

- **Parent has no Contract index.** The `CompanionSnapshot`/`Outcome` shapes above become the de facto RPC contract. Ask the parent owner to publish the snapshot and outcome schema (or add a Contract index row) before `rpcSource` is built. Until then `rpcSource` is the anti-corruption layer and field names are `[ASSUMPTION]`s.
- **Parent AD-C14** says "the app's one shared notification handler", but the repo has three `setNotificationHandler` calls that override each other and no scheduler that counts pending requests. The Adventure notification is a story in this epic, gated on a shared scheduler story; amend AD-C14's wording to name that gap.
- **PRD FR-33** is overridden by AD-C25 (client follows parent AD-C5); update the PRD's FR-33 text.
- **Deferred to `bmad-build`:** per-story file lists, gear art port order, Den option art, exact copy keys.
- **Deferred with trigger:** deleting `localSource` (AD-C22, when B1–B6 are done); shared notification scheduler story (before the Adventure notification ships).
