---
id: 3
type: story
title: "Make Happi and the Den yours"
parent: epic-companion-client
covers: [R8, R9, R10]
after: [2]
refined: true
hitl: false
risk: medium
---

# Make Happi and the Den yours

## Description

The Wardrobe's Items grid gains 6 preset Looks with My Looks and Shuffle; its Colour segment gains a free 5-colour Heart row and 7 buyable whole-coat Coats; its Den segment gains real decoration — buying, switching and selling options across the five Den Slots.

## Requirements

1. **Preview a Look without changing what's worn** (R8, FR-18)
   **Given** the Items grid's Looks row
   **When** a person taps a Look
   **Then** Happi previews it live on the Wardrobe stage
   **And** the worn set is unchanged until they tap Wear, and leaving the screen without tapping Wear discards the preview.

2. **Wear a Look** (R8, FR-18)
   **Given** a previewed Look
   **When** a person taps Wear this Look
   **Then** every Slot the Look names becomes the Look's Owned pieces
   **And** a Slot the Look names that is not Owned is left as it was (never auto-bought), matching how Shuffle and Clear already treat unowned pieces.

3. **Save up to 3 My Looks** (R8, FR-18)
   **Given** the current worn set
   **When** a person saves it as a My Look
   **Then** it is added to My Looks, nameable and re-wearable like a preset Look
   **And** a 4th save is refused with a plain "My Looks is full" message, never silently replacing one.

4. **Shuffle, owned Items only** (R8, FR-18)
   **Given** the Items grid
   **When** a person taps Shuffle
   **Then** each Slot is independently set to a random Owned Item in that Slot, or left empty, never to an unowned or Find-only Item
   **And** the result previews live without being saved as a Look.

5. **Clear all Slots** (R8, FR-18)
   **Given** any worn set
   **When** a person taps Clear
   **Then** every Slot becomes empty on Happi
   **And** owned Items are unaffected (Clear unequips, it does not sell or discard).

6. **Pick a free Heart colour** (R9, FR-21)
   **Given** the Colour segment's Heart row (Lavender, Peach, Mint, Sky, Butter)
   **When** a person taps one
   **Then** Happi's heart recolours to it immediately at no Bamboo cost
   **And** the worn Coat resets to Classic (picking a Heart always returns Happi to the Classic coat with that heart, per FR-21).

7. **Buy an unlocked Coat** (R9, FR-21)
   **Given** a Coat at or below Happi's current stage (Cub: Matcha, Cocoa, Sakura)
   **When** a person picks it
   **Then** Happi previews it live on the Wardrobe stage and a buy confirm for 150 Bamboo appears (one combined tap-to-preview-and-confirm step, same as story 2's buy flow)
   **And** confirming recolours Happi's patch, fur and heart to that Coat's set, marks it Owned, and deducts Bamboo once, with the same double-tap-charges-once guard story 2 already uses.

8. **A not-yet-reached Coat shows no padlock** (R9, FR-21)
   **Given** a Coat above Happi's current stage (Little panda: Taro, Sunbear, Snowpuff, Red Panda)
   **When** the Coat grid renders it
   **Then** it shows as a silhouette with "At Little panda" beneath it, never a padlock, "unlock", or countdown wording
   **And** tapping it does nothing buyable; it is not reachable in this story (see Notes: stage is seeded at Cub with no lever to advance yet).

9. **Switch between Owned Coats** (R9, FR-21)
   **Given** more than one Owned Coat (Classic included)
   **When** a person taps an Owned one
   **Then** Happi wears it immediately, no Bamboo charged.

10. **Decorate a Den Slot** (R10, FR-32)
    **Given** the Den segment's five Slots (Wall, Left, Right, Rug, Lights)
    **When** a person picks an unowned option
    **Then** the Den previews it live and a buy confirm for its price appears (one combined tap-to-preview-and-confirm step)
    **And** confirming deducts Bamboo once and marks the option Owned for that Slot; picking an already-Owned option switches to it immediately at no cost, no confirm needed.

11. **Starter Den pieces are free and unsellable** (R10, FR-32)
    **Given** the starter set (Sage wall, Monstera, Armchair, Lavender rug, no lights)
    **When** the Den decoration list renders
    **Then** every starter piece shows Owned with no Sell action, ever.

12. **A Den piece in use can't be sold** (R10, FR-32)
    **Given** a non-starter, Owned Den option currently showing in its Slot
    **When** its own tile renders
    **Then** no Sell action is offered until a different option is switched in first.

13. **Sell a Den piece** (R10, FR-32)
    **Given** a non-starter, Owned, not-in-use Den option
    **When** a person sells it and confirms
    **Then** it is removed from Owned and Bamboo rises by half its price, rounded down.

14. **Looks, Colour and Den decoration persist** (R8, R9, R10)
    **Given** My Looks, the worn Coat and Heart, and every Den Slot's chosen option
    **When** the app restarts
    **Then** all of it is exactly as it was left.

15. **Shipped Coats pass the PRD's contrast ratios** (R9, FR-22)
    **Given** the 7 Coats' patch/fur/heart hex values already ported in the Wardrobe catalog
    **When** each is measured
    **Then** every Coat's patch reaches at least 3:1 against its own fur, and Happi's silhouette reaches at least 9:1 against the Den wall in every time slot (by the ink outline in Morning/Daytime/Sunset, by the fur at Night)
    **And** a Coat failing either is not shipped (none currently do; see Notes for the measured values).

## Constraints

- Starts only after story 2 (Dress Happi in the Wardrobe), already built — reuses its Items grid, buy/sell/equip pattern, `localSource.ts` economy, and `HappiRig`'s `yaw`/`gear`.
- Companion code never imports another domain.
- `HappiRig` and `HappiStatic` gain a `colour: { coat, heart }` prop (AD-C21); `heartColor` already covers the heart half, patch and fur need new prop-driven wiring (currently hardcoded `INK`/`WHITE`).

## Boundaries

- Not here: Little Friends, Regions beyond the Bamboo Trail, the Travel shop, keepsakes, quests, the stage-up ceremony, the real Adventures-completed/stage mechanic (stories 7.4+), any real-money purchase.
- Must not change: story 2's Items grid try-on/buy/sell/equip behavior, Home's deck, the legacy coin wallet, the Rewards Shop.
- A Coat's `minStage` gate reads the top-level `CompanionSnapshot.stage` field (`'cub' | 'little' | 'young' | 'grown'`, per AD-C21 seam 1) seeded at `'cub'` with no mutation that advances it in this story — every Little-panda Coat stays locked for the lifetime of this story's build, by design, until a later story wires it to real Adventures completions.

## References

- parent — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/epic-companion-client.md, Requirements R8, R9, R10
- prd — _bmad-output/initiative-happy-product-direction/prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md, FR-18, FR-21, FR-22, FR-32, §6
- architecture — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md (AD-C21; seams 1, 2, 4)
- design — DESIGN.md
- design — .agents/happy-ui.css
- design — .agents/happi-closet.js (LOOKS, ACCENTS, COATS, DEN catalogs and their prices)
- design — .agents/happi-den.js (Den slot art/options)
- src/components/ui/happy-scene/HappiRig.tsx
- src/domains/companion/data/{source,localSource,catalog,snapshotCache}.ts
- src/domains/companion/ui/{WardrobeScreen,wardrobe/*,DenScene,DenSlots,denPalettes}.tsx

## Notes

- Decision: 2026-12-05 (user) — Coat stage-gating is built for real (a `stage` field, `minStage` per Coat, silhouette + "At Little panda" copy) but seeded at Cub with no lever to advance it yet, since Adventures (which would normally raise it) hasn't shipped. The 4 Little-panda Coats stay locked for this story's entire build; a later story wires `stage` to real Adventures-completed tracking.
- Contrast values already measured in the ported mockup catalog (not reproduced here per "no source-code snippets unless the snippet is the decision"; see `.agents/happi-closet.js`'s `COATS` array and PRD §4.4 for the exact hex and ratios) — AC15 is a verification pass over values already shipped, not new design work.
- Risk: medium — reuses story 2's already-reviewed buy/sell/equip pattern for two more catalogs (Coats, Den options); no new economy primitive, no real-money surface.
