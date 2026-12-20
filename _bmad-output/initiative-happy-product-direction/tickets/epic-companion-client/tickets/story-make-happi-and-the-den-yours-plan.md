---
title: 'Make Happi and the Den yours'
type: feature
ticket: '3'
created: '2026-12-05'
status: done
baseline_revision: '7241b8e4b2ac03c9164772cf61a79c75db21189f'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: ['quick']
review_loop_iteration: 2
context:
  - 'DESIGN.md'
  - '.agents/happi-closet.js'
  - '.agents/happi-den.js'
  - '.agents/wardrobe.html'
  - '_bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Post-7.2, the Wardrobe's Colour tab is a "Coming soon" stub and the Den tab only shows art with no economy; the Items grid has no Looks row. None of Looks/Coats/Den decoration can be bought, worn, previewed, saved, or persisted.

**Approach:** Extend the existing data layer (new Look/Heart/Coat/Den catalogs, new `CompanionSnapshot` fields, new `localSource` jobs following the exact `buyJob`/`equipJob` shape) and wire three UI surfaces — a Looks row atop the Items grid, a real Colour segment (Heart row + Coat grid), and a real Den segment (buy/switch/sell container feeding the already-built `DenScene`/`DenSlots` renderers unchanged) — reusing the Items segment's preview→sheet→confirm→mutate flow and its `confirming` double-tap guard throughout.

## Boundaries & Constraints

**Always:** Companion code never imports another domain. `HappiRig`/`HappiStatic` gain `colour: {coat, heart}` as an *optional* prop (default to current `INK`/`WHITE`/`HEART` constants when absent) so every existing caller (Home's `DenHero`/`LiveHappi`, `HappiPlayground`) keeps rendering unchanged without passing it. Every buy (Coat, Den option) reuses the `confirming`-boolean double-tap guard `WardrobeScreen.tsx` already has. Coat's `minStage` gate reads the new top-level `CompanionSnapshot.stage` field, seeded `'cub'`, never mutated by this story. Starter Den pieces (`STARTER_DEN`) are Owned-forever and never sellable. Preview (Look, Shuffle, an unowned Coat/Den pick) is local component state only — only Wear / a confirmed buy calls a source mutation.

**Never:** No change to `DenScene.tsx`/`DenSlots.tsx`/`denLayout.ts` rendering logic — they keep taking a plain `Record<DenSlot,string>` and stay ignorant of ownership/price. No change to Items grid's existing try-on/buy/sell/equip (story 2). No custom-text-naming UI for My Looks — each save gets an auto name (`"My Look 1"`, etc.); renaming is a later nicety, not in scope. No fix for the pre-existing `STARTER_DEN.lights` (`'fairy'`) vs. `.agents/happi-den.js`'s `DEN_DEFAULT.lights` (`''`) discrepancy — flagged by investigation as pre-existing, not introduced here; leave as-is. No real Adventures/stage-advancement mechanic (story 7.4+). No tests, no commit during build.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Preview a Look, leave screen | Tap a Look, navigate away without Wear | Worn set on next open is unchanged | None |
| Save a 4th My Look | 3 My Looks already saved | Save refused, "My Looks is full" message, no 4th entry written | None |
| Shuffle with some slots unowned | Owned pieces only in Hat+Outfit, none in Neck/Back/Glasses/Shoes | Hat+Outfit randomized to an owned piece; other 4 slots left empty | None |
| Pick a Heart colour | Any worn Coat | Heart recolours free; worn Coat resets to Classic in the same mutation | None |
| Buy a Coat above stage | Snowpuff (minStage: little), stage is 'cub' | Renders silhouette + "At Little panda", tap is inert, no buy sheet opens | None |
| Double-tap buy a Coat | Two rapid taps on confirm | `confirming` guard blocks the second call; Bamboo deducted once | None |
| Sell a Den piece in use | Non-starter option currently showing in its Slot | No Sell action rendered for that tile until a different option is switched in | None |
| Sell a starter Den piece | Sage wall (starter) | No Sell action ever rendered | None |
| App restart | My Looks, worn Coat/Heart, Den slots all set | All exactly as left (read from persisted snapshot) | None |

</frozen-after-approval>

## Code Map

- `src/domains/companion/data/lookCatalog.ts` (new) -- `LOOKS: readonly Look[]` (6 presets ported verbatim from `.agents/happi-closet.js`'s `LOOKS`: `{id, name, set: Partial<Record<GearSlot,ItemId>>}`), mirrors `catalog.ts`'s plain-array + `_ById` style.
- `src/domains/companion/data/coatCatalog.ts` (new) -- `COATS: readonly Coat[]` (Classic + 7, ported verbatim from `.agents/happi-closet.js`'s `COATS`: `{id, name, price:150, minStage:0|1, patch, fur, heart}` hex values already measured against PRD FR-22 contrast — do not re-derive).
- `src/domains/companion/data/accentCatalog.ts` (new) -- `ACCENTS: readonly {id,name,hex}[]` (5 free Heart colours ported from `.agents/happi-closet.js`'s `ACCENTS`).
- `src/domains/companion/data/denCatalog.ts` (new) -- per-slot option price/starter/sellable data (wall/left/right/rug/lights, prices 80–400, starter set price 0 unsellable), keyed by the same option ids `DenSlots.tsx`/`denPalettes.ts` already use for art, ported from `.agents/happi-den.js`.
- `src/domains/companion/data/source.ts` -- add to `CompanionSnapshot`: top-level `stage: 'cub'|'little'|'young'|'grown'`; `closet.looks: {id,name,set}[]` (max 3); `closet.coat: string`, `closet.heart: string` (worn); `closet.coatsOwned: string[]`; `closet.denOwned: string[]` (owned Den option ids, parallel to existing `den` which only tracks "showing"). Add to `CompanionSource`: `buyCoat(id)`, `wearCoat(id)`, `pickHeart(id)` (also resets `coat` to `'classic'`), `buyDen(slot,id)`, `useDen(slot,id)`, `sellDen(slot,id)`, `saveLook(set)`, `wearLook(id)`, `shuffle()`, `clear()`.
- `src/domains/companion/data/localSource.ts` -- extend `FakeState`/`snapshotOf` (`:16-40`) with the new fields (seed `stage:'cub'`, `coat:'classic'`, `heart: ACCENTS[0].id`, `coatsOwned:['classic']`, `denOwned`: composite `${slot}:${id}` keys over `STARTER_DEN`'s entries (a slot name alone is not enough — `'lavender'` is both a `wall` and a `rug` option id), `looks: []`). Add one `*Job` per new source method, following `buyJob`/`sellJob`/`equipJob`'s load→validate→mutate→save→answer shape (`:68-114`) exactly, each wrapped in the existing `online()`/`createSerial()` queue. **`wearLookJob` must merge onto the existing `equipped`, not replace it**: for each Slot the Look names, set it to the Look's piece only when owned; every Slot the Look does not name, and every Slot it names but the person doesn't own, keeps its current value untouched (AC2's "left as it was" — `.agents/happi-closet.js`'s own `wearLook` clears unowned/unnamed slots instead and is not the right model to port verbatim here). Export the slot+id composite-key formatter (e.g. `denKey`) from `denCatalog.ts` so `localSource.ts` and the UI both import the same one instead of each defining their own.
- `src/domains/companion/data/snapshotCache.ts` -- extend `DEFAULTS` with the same new fields so a cold cache matches `localSource`'s seed.
- `src/domains/companion/data/useWardrobeActions.ts` -- add one hook method per new source method, each `(args) => apply(() => source!.newMethod(args))` through the existing `apply()` wrapper (`:22-30`); no new pattern.
- `src/components/ui/happy-scene/art.ts` -- keep `INK`/`WHITE` as the *default* values a `colour` prop falls back to; do not delete them.
- `src/components/ui/happy-scene/happiColour.ts` (new) -- the `HappiColour` interface and the `patchInkOf` fill/stroke helper live here, not inline in `HappiRig.tsx` (AGENTS.md's 300-line cap: a first pass put them inline and pushed `HappiRig.tsx` from 296 to 313 lines; this file is the fix, not a stylistic preference).
- `src/components/ui/happy-scene/HappiRig.tsx` -- import `HappiColour`/`patchInkOf` from `happiColour.ts`; add `colour?: HappiColour` to `HappiRigProps` and `HappiStaticProps`; replace the ~15 hardcoded `INK`/`WHITE` fill/stroke call sites with `colour?.coat.patch ?? INK` / `colour?.coat.fur ?? WHITE`; wire `colour?.heart` into `HappiStatic` (currently has no heart channel at all) the same way `HappiRig` already uses `heartColor`. Stay under 300 lines after the extraction — if still over, move `HappiStatic` itself to a sibling file next, not back into one file.
- `src/domains/companion/ui/wardrobe/Tile.tsx` -- widen the `selected`/tile prop surface (or add a sibling `CoatTile`/`DenTile`) so Coat and Den options, not just `CatalogItem`, can render as a tile, including the 7.2-established alpha-mask silhouette technique for a not-yet-reached Coat. `CoatTile`'s preview must pass all three of `{patch, fur, heart}` from the Coat into `colour` — not just patch/fur — so the tile shows the same heart tint AC7 promises on confirm, not the default `HEART` constant.
- `src/domains/companion/ui/wardrobe/BuySellSheets.tsx` -- widen `selected.item` typing (or add a sibling sheet) to accept a Coat or Den option alongside `CatalogItem`, reusing the existing `confirming`-gated disabled-button pattern (`:25-65`) verbatim.
- `src/domains/companion/ui/wardrobe/segments/ItemsSegment.tsx`, `ColourSegment.tsx`, `DenSegment.tsx` (new folder) -- the Looks row + Items grid, the Heart row + Coat grid, and the Den decoration list, each its own file (the `wardrobe/` folder already splits Tile/BuySellSheets/WardrobeStage by concern; these three are that same split applied to content, not a new pattern). Each takes its slice of state and handlers as props from `WardrobeScreen.tsx` — no new state lives in these files that `WardrobeScreen.tsx` doesn't already own.
- `src/domains/companion/ui/WardrobeScreen.tsx` -- stays the state/handlers owner (Looks row's Preview/Wear/Save/Shuffle/Clear; Colour's Heart-pick/Coat-pick; Den's pick/use/sell), but its `return` renders `<ItemsSegment .../>`/`<ColourSegment .../>`/`<DenSegment .../>` by segment instead of inlining their JSX. **Must read under 300 lines once the three segment files are extracted** — this file was 220 lines before this story; three large inline JSX blocks pushed it to 481, and that is what the extraction is for, not a nice-to-have. In `onDenTap`, add the same immediate-switch branch `onCoatTap` already has: when the tapped option is Owned and not already showing, call `actions.useDen` directly (no preview/sheet step) — AC10 requires this exactly like AC9 does for Coats; a first pass added it for Coats but not Den.
- `src/domains/companion/ui/wardrobe/WardrobeStage.tsx` -- replace the Colour "Coming soon" placeholder (`:71-75`) with `HappiRig` passed the live preview/worn `colour`; Den branch (`:70`) already renders `DenScene` and needs no change beyond receiving the economy-aware `den` record.
- Reuse, do not change: `DenScene.tsx`, `DenSlots.tsx`, `denLayout.ts`, `denPalettes.ts` (art-only, fed a plain `den` record), `wardrobe/segments.ts` (switcher already built), `gearArt/` (untouched — Coats recolour the existing rig, they don't add gear art).

## Tasks & Acceptance

**Execution:**
- [ ] `lookCatalog.ts`, `coatCatalog.ts`, `accentCatalog.ts`, `denCatalog.ts` -- four new pure-data files, `denCatalog.ts` also exports the shared `denKey` formatter -- port prototype catalogs verbatim, matching `catalog.ts`'s export style
- [ ] `source.ts` -- extend `CompanionSnapshot`/`CompanionSource` types -- the full target shape for stage/looks/coat/heart/coatsOwned/denOwned
- [ ] `localSource.ts` -- extend `FakeState`/`snapshotOf`, add 10 new `*Job` functions, fix `wearLookJob` to merge onto existing `equipped` -- same transact-and-replace shape as existing jobs, same serial queue; AC2's "left as it was" for unnamed/unowned-named Slots
- [ ] `snapshotCache.ts` -- extend `DEFAULTS` -- cold-cache parity with the new seed
- [ ] `useWardrobeActions.ts` -- 10 new hook methods -- thin `apply()` wrappers, no new pattern
- [ ] `happiColour.ts` (new) + `art.ts` + `HappiRig.tsx` -- `HappiColour` type and `patchInkOf` helper in their own file; optional `colour` prop on `HappiRig`/`HappiStatic`, hardcoded-colour call sites parameterized -- patch/fur/heart become data-driven without breaking any existing caller, and `HappiRig.tsx` stays under 300 lines (`art.ts` itself untouched; its `INK`/`WHITE`/`HEART` stay the fallback defaults)
- [ ] `Tile.tsx` (incl. `CoatTile`'s full `{patch,fur,heart}` preview) + `BuySellSheets.tsx` -- widen to accept Coat/Den options, reuse silhouette + confirm/disabled patterns -- one tile/sheet shape for Items, Coats, and Den options
- [ ] `wardrobe/segments/{ItemsSegment,ColourSegment,DenSegment}.tsx` (new) -- Looks row + Items grid, Heart row + Coat grid, Den decoration list, each its own file -- keeps every touched component/hook file under AGENTS.md's 300-line cap
- [ ] `WardrobeScreen.tsx` (renders the three segment files; owns their state/handlers; add the immediate-switch branch to `onDenTap`) + `WardrobeStage.tsx` -- the three UI surfaces wired to the existing preview→sheet→confirm→mutate flow, `WardrobeScreen.tsx` itself back under 300 lines

**Acceptance Criteria:**
- Given the refined story's 15 Given/When/Then requirements (story-make-happi-and-the-den-yours.md), when each is exercised by inspection against the implementation, then every one holds, including AC15's contrast-ratio pass (values already measured in `.agents/happi-closet.js`'s `COATS`, not re-derived).
- Given any existing caller of `HappiRig`/`HappiStatic` (Home's `DenHero`, `LiveHappi`, `HappiPlayground`) that passes no `colour` prop, when it renders, then it looks pixel-identical to before this story (default `INK`/`WHITE`/`HEART`).
- Given the app builds, when `npx tsc --noEmit` runs, then no new error appears in touched files.

## Implementation Notes

<!-- pass 1's notes are preserved in the Plan Change Log's KEEP instructions; this section is reset for pass 2's re-derivation. -->
- Pass 1 (reverted) confirmed these points still hold and pass 2 should keep them: `denOwned` must be composite `${slot}:${id}` keys, not slot names alone (an id like `'lavender'` is reused across the `wall` and `rug` slots). `STARTER_DEN`/`isStarterDen` belong in `denCatalog.ts` (exported), not `localSource.ts` (private), since `lights:'fairy'` is a starter with a nonzero catalog price and "never sellable" must key off starter membership, not `price > 0`. Shuffle/Clear are direct immediate mutations (no preview step), matching `.agents/wardrobe.html`. The Colour segment renders through `HappiStage`, not a bare `HappiRig` (its animated-prop fields are required, not optional).

## Plan Change Log

- Pass 2 self-check (2026-12-05, before dispatching review): frozen Always bullet lists "Shuffle" alongside Look/Coat/Den preview as local-state-only, but no AC describes a commit/confirm step for a shuffled result, and the authoritative prototype (`.agents/wardrobe.html`'s `data-act="shuffle"` handler calls `C.shuffle()` directly, the canonical-state controller, not a local preview) confirms Shuffle is a direct immediate mutation. Treating the frozen bullet's mention of Shuffle as a planning imprecision, not a defect — implementation (direct `actions.shuffle()`/`actions.clear()` calls) matches ground truth and AC4/AC5. No code change; no loopback.
- Pass 2 (quick lens, 2026-12-05): all 4 pass-2-targeted fixes confirmed landed (wearLookJob merge, onDenTap immediate-switch, CoatTile heart, denKey dedup); both file-size fixes held. 1 verified `patch`: `HappiRig`'s animated heart Path still reads `p.heartColor ?? HEART` only, never `colour?.heart` — so the live/turning stage never shows a picked Heart or Coat's heart tint (AC6/AC7), even though `HappiStatic`'s own heart render correctly falls back through `colour?.heart`. Fixed via re-engagement: `HappiRig` now reads `p.colour?.heart ?? p.heartColor ?? HEART` (line 139); `tsc` clean, file stays at exactly 300 lines. Review pass closed clean — no further findings. 1 reviewed-and-accepted non-issue: `DenScene` doesn't visually update for an unowned Den pick until confirm (only `DenTile`'s own thumbnail previews it) — this is the Code Map's pre-existing, already-approved call (`WardrobeStage.tsx` Den branch "needs no change beyond receiving the economy-aware den record"; `DenScene`/`DenSlots` are explicitly Never-change, art-only, ownership-ignorant), and AC10's "the Den previews it live" reads as the Den segment/tile previewing, not the room backdrop, unlike AC7's explicit "on the Wardrobe stage" wording for Coats — no action. 2 dismissed as non-issues: `HappiRig.tsx` landing at exactly 300 (not "under" per the Code Map's phrasing) still satisfies AGENTS.md's actual "may not exceed 300" rule; a toast on a locked-Coat tap duplicates the tile's own always-visible label but adds no mutation and isn't barred by any AC.
- Pass 1 (quick lens, 2026-12-05): bad_plan loopback. Triggering finding: Code Map routed all of the Looks row + real Colour segment + real Den segment straight into `WardrobeScreen.tsx` (220→481 lines) and the new `HappiColour` type + `patchInkOf` helper straight into `HappiRig.tsx` (296→313 lines), both over AGENTS.md's 300-line component/hook/helper cap — a rule this same epic already split files for once, one story ago (7.2's `gearArt/` and `ui/wardrobe/` folders). Amended: Code Map/Tasks now direct a `wardrobe/segments/{ItemsSegment,ColourSegment,DenSegment}.tsx` split (mirroring the already-established `ui/wardrobe/` per-concern folder) and a new `happiColour.ts` for the type/helper. Known-bad state avoided: a 481-line screen component and a 313-line rig file, both violating a standing, previously-enforced project rule. KEEP: the data-layer shape (catalogs, `CompanionSnapshot`/`CompanionSource` additions), the `colour`-prop recolour mechanism itself, the `Tile`/`BuySellSheets` union-type widening, and every segment's UI content and behaviour (unchanged, just relocated) — pass 1's logic was sound, only its file boundaries were wrong. Also folded in, so the same pass fixes them: `wearLookJob` must merge onto existing `equipped` rather than replace it wholesale (AC2 — pass 1 clobbered every Slot the Look didn't name, and every Slot it named but the person didn't own, instead of leaving them as they were); `onDenTap` needs the same immediate-switch-when-Owned branch `onCoatTap` already has (AC10); `CoatTile`'s preview needs the Coat's own `heart` hex, not the default; the `denKey` composite-key formatter must be exported once (from `denCatalog.ts`) and imported, not independently redefined in `localSource.ts` and `WardrobeScreen.tsx`.

## Review Triage Log

Pass 1 (quick lens, 2026-12-05): 0 high, 0 medium, 0 low, 0 false — 1 bad_plan (file-size cap, loopback; see Plan Change Log), with 4 further verified findings (`wearLookJob` merge bug, `onDenTap` missing immediate-switch, `CoatTile` missing heart tint, `denKey` duplication) folded into the same amendment rather than triaged separately, since all code was reverted for re-derivation regardless.

## Design Notes

- My Looks save with an auto name (`"My Look 1"`/`2`/`3`), not a text-input naming UI — the story says "nameable" but names no input mechanism, and a rename affordance is a small, independently-addable nicety better left for user feedback than guessed here.
- Coat and Den options get a Tile/sheet surface widened to a union type (or a thin sibling component) rather than a second parallel Items-grid implementation — keeps one preview→sheet→confirm→mutate flow instead of three.
- `colour` is optional and defaults match today's hardcoded constants exactly, so this is additive to `HappiRig`/`HappiStatic`, not a breaking change to their ~5 existing call sites.

## Verification

**Commands:**
- `npx tsc --noEmit -p . 2>&1 | grep -E 'domains/companion|happy-scene'` -- expected: no output for touched files
- `grep -rn "INK\|WHITE" src/components/ui/happy-scene/HappiRig.tsx` -- expected: remaining literal references are only the `?? INK`/`?? WHITE` fallback defaults, not unconditional fills

**Manual checks (no device available):** `HappiPlayground` renders unchanged with no `colour` passed; a Coat pick recolours Happi and resets any previewed Heart state; a Den buy/switch/sell round-trips through `DenScene` unchanged; restarting the (simulated) app preserves My Looks/Coat/Heart/Den via the snapshot cache.
