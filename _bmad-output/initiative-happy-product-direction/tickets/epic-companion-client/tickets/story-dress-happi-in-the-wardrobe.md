---
id: 2
type: story
title: "Dress Happi in the Wardrobe"
parent: epic-companion-client
covers: [R4, R5, R6, R7, R15]
after: [1]
refined: true
hitl: true
risk: high
---

# Dress Happi in the Wardrobe

## Description

The Wardrobe opens from Home's hanger with Happi turning a continuous 360° by drag, buttons and an 8-angle strip, wearing six gear slots, with try-on, buy, sell, daily picks and the Bamboo chip. Worn Items show on every Happi, and Item tiles are static renders.

## Requirements

1. **Reach and leave** (R5, FR-12)
   **Given** Home's Den is open with the hanger button visible
   **When** a person taps it
   **Then** the Wardrobe opens
   **And** tapping Back returns to Home with the Den's state unchanged.

2. **Layout and the Bamboo chip** (R5, R4, FR-13)
   **Given** the Wardrobe is open on a 390×844 screen
   **When** it renders
   **Then** Happi's stage fills at least 45% of the screen height
   **And** the Bamboo balance chip and the Items | Den | Colour segment switcher are both visible without scrolling.

3. **Worn Items show everywhere, with no bare flash** (R5, FR-2)
   **Given** an Item is equipped in a Slot
   **When** Happi is shown on Home, in the Wardrobe, or anywhere else Happi renders
   **Then** that Item appears on Happi immediately on mount, never a bare body that then redraws with the Item
   **And** clearing local storage returns Happi to bare Classic with every Slot empty.

4. **Free try-on** (R5, FR-14)
   **Given** an unowned, buyable Item
   **When** a person taps its tile
   **Then** Happi wears it live on the Wardrobe stage, the tile reads "Trying on", and no Bamboo is deducted and no Slot is actually changed
   **And** leaving the Wardrobe reverts Happi to the worn set, discarding the try-on
   **And** a Find-only Item cannot be tried on; tapping it shows where it is found instead ("Found on the Bamboo Trail" / "Found on Sakura Summit").

5. **Item tiles are static, one Item each** (R5, FR-20, FR-6)
   **Given** the Wardrobe's Item grid
   **When** it renders any number of tiles
   **Then** each tile is a static render of Happi wearing only that Item, cropped to its Slot, drawn once and never mounted as an animated rig
   **And** a Find-only, not-yet-found Item's tile shows as a silhouette (not the Item's real art) with "Found on the Bamboo Trail" or "Found on Sakura Summit"
   **And** at most one animated Happi exists on the Wardrobe screen at any time (the live stage), regardless of tile count.

6. **Continuous 360° turn** (R6, FR-8)
   **Given** the Wardrobe's live Happi stage
   **When** a person drags horizontally, taps a ◀ or ▶ button, taps a dot on the 8-angle strip (0/45/90/.../315°), or presses an arrow key
   **Then** Happi turns continuously by drag with inertia after release, by exactly 45° per button tap, straight to the tapped angle on a strip dot, or by 15° per arrow-key press
   **And** dragging does not scroll the screen
   **And** every one of those four ways to turn Happi a full 360° is reachable without ever dragging.

7. **Accessible angle name** (R6, FR-8)
   **Given** Happi is turning
   **When** the turn is a discrete action (a button tap, a strip-dot tap, or a completed drag), not a mid-drag frame
   **Then** the current angle's name (one of the 8 named angles) is announced once to a screen reader
   **And** no announcement fires for intermediate frames during a drag.

8. **A Back Item auto-faces** (R6, FR-9)
   **Given** Happi is not already side-on (the turn's sine is under 0.25)
   **When** a Back-Slot Item is tried on or equipped
   **Then** Happi turns to the angle that shows the Back Slot within 600 ms (instant under reduced motion)
   **And** no other Slot's try-on or equip changes the current angle.

9. **Buy** (R7, FR-15)
   **Given** an unowned, buyable Item is being tried on
   **When** a person taps Buy
   **Then** a sheet shows the Item's name, its price, and the Bamboo balance after the purchase, phrased plainly (never "not enough!" or shaming copy)
   **And** confirming deducts the price from Bamboo, marks the Item Owned, and equips it in its Slot
   **And** insufficient Bamboo disables the confirm action and shows the shortfall as plain text (price and current balance, no warning tone)
   **And** tapping Buy twice in quick succession charges exactly once.

10. **Equip and unequip** (R7, FR-16)
    **Given** an Item already Owned
    **When** a person taps its tile
    **Then** it toggles between worn and not worn in its own Slot
    **And** each of the six Slots (Hat, Face, Neck, Outfit, Back, Shoes) holds at most one Item independently of the others.

11. **Sell back** (R7, FR-17)
    **Given** a purchased, non-gift, non-Find Item that is not currently worn
    **When** a person chooses to sell it and confirms
    **Then** it is removed from Owned and the person's Bamboo balance rises by half the price they paid, rounded down
    **And** a gifted Item or a Find Item cannot be sold
    **And** a worn Item shows "Take it off to sell back" in place of a Sell action until it is unequipped.

12. **Today's picks** (R7, FR-19)
    **Given** the Wardrobe is open on a given calendar day
    **When** the featured row renders
    **Then** it shows exactly 4 buyable Items at 20% off their list price, rounded to the nearest whole Bamboo, chosen by that date (the same 4 all day, every user)
    **And** every other Item stays buyable at full list price all day, with no countdown or "last chance" copy anywhere in the Wardrobe.

13. **The perf-gate harness drives the real rig** (R6, AD-C21)
    **Given** `HappiPlayground.tsx` currently drives a Rive asset with only a 3-angle (Front/Side/Back) picker, not `HappiRig`
    **When** this story ships
    **Then** `HappiPlayground` is rebuilt to drive the real SVG `HappiRig` (continuous yaw, 6 gear slots) and is where the 60 fps, 6-gear, full-spin check on iPhone 11 is actually measured, per AD-C21's "Measured in `HappiPlayground`".

14. **Metadata-only telemetry** (R15)
    **Given** the Wardrobe is used
    **When** a person makes their first purchase ever, opens the Wardrobe, or leaves a session that touched the Wardrobe and no practice
    **Then** one event fires for each (first purchase, Wardrobe open, Wardrobe-only session) carrying metadata only — no free text, no item-level content beyond what the epic's telemetry seam already allows.

## Constraints

- Starts only after story 1 (Home opens on Happi's Den), already built, since it extends the same `CompanionSource`/`CompanionSnapshot`/fake and the same `HappiRig`.
- Companion code never imports another domain; Home composes the Wardrobe's entry point (epic C3).

## Boundaries

- Not here: Little Friends, Regions beyond the Bamboo Trail, the Travel shop, days-logged keepsake Items, daily and weekly quests, the stage-up ceremony, the 3/7/14/30-day return ladder, and any real-money purchase (all out of the epic).
- Must not change: the Home deck's content or count chip, the legacy coin wallet, the Rewards Shop.

## References

- parent — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/epic-companion-client.md, Requirements R4 to R7, R15
- prd — _bmad-output/initiative-happy-product-direction/prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md, FR-2, FR-6, FR-8, FR-9, FR-12 to FR-17, FR-19, FR-20, §10 (SM-1, SM-2, SM-C1)
- architecture — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md (AD-C21; seams 1, 2, 6)
- design — DESIGN.md
- design — .agents/happy-ui.css
- design — .agents/wardrobe.html
- design — .agents/home.html (the hanger entry point)
- design — .agents/happi.js
- design — .agents/happi-closet.js
- src/components/ui/happy-scene/HappiRig.tsx
- src/components/dev/HappiPlayground.tsx
- src/domains/companion/data/source.ts, localSource.ts, snapshotCache.ts, index.ts

## Notes

- Risk: high — this wires real Bamboo spend, sell-back and equip state that is hard to unwind once a person has used it, and the pattern every later Item/economy story builds on.
- High-risk check beyond criteria: confirm buying an Item then selling it back, then buying it again at any applicable daily-pick discount, never nets the person more Bamboo than they started with.
- hitl: a person runs the iPhone 11 60 fps spin check and a full manual pass (drag, buttons, strip, buy, sell, daily picks) on a device or simulator, since this environment has none.
- Decision: 2026-12-04 (user) — rebuilding `HappiPlayground.tsx` to drive the real `HappiRig` (dropping the stale Rive harness) is in scope for this story, not a separate prerequisite, so the perf gate is measurable when this story ships.
