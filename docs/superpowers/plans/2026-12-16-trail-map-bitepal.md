# Trail Map BitePal Restyle Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the iOS Trail map sheet in BitePal's visual language (Mobbin: Challenges, Streak, Home screens) without changing data or behaviour.

**Architecture:** One file, `src/domains/companion/ui/TrailMap.tsx`. Pure presentation: same snapshot, same `trailStopsFor`, same scroll-to-current. New look comes from existing tokens, `REGION_HALO`, `returnPay`, `BambooIcon`, and the `ReturnFindCard` Find crop.

**Tech Stack:** Expo SDK 58, RN 0.88, Uniwind, Reanimated, react-native-svg, expo-symbols.

**Spec:** In-chat design approved 2026-12-16 (defaults: per-region stage tint, Bamboo chip on done rows).

## Global Constraints

- iOS only; native sheet chrome (`app/tabs/screens/trail-map.tsx`) unchanged.
- Happy fonts only: `font-display` (Fredoka) headings/numerals, `font-nunito-*` body. No bare `Text` without family.
- Keep accessibility labels, `selected` state on current row, Reduce Motion (PulseRing), scroll-to-current.
- No tests (user rule). No commit unless asked. tsc error count must not rise above baseline 315.

## Review Focus

- Dark appearance: stage tint is light pastel; must fall back to default background so light-on-light text never happens.
- Regions without a `REGION_HALO` entry (cloud, etc.): fall back to Bamboo's day colour.
- Wander (nextRegion null): all ten done, no current row, footer copy shows.
- Long Find names: sub-line must truncate, not push the right tile off-row.
- Bamboo per stop: trip at global step `s` paid `returnPay(s - 1)` (same as `ReturnStoryOverlay`).

---

### Task 1: Restyle TrailMap

**Files:**
- Modify: `src/domains/companion/ui/TrailMap.tsx` (whole render tree)

- [ ] **Step 1:** Stage: `ScrollView` `style.backgroundColor = REGION_HALO[region]?.day ?? REGION_HALO.bamboo.day` in light scheme (`useColorScheme`), default in dark.
- [ ] **Step 2:** Hero: world art in 28 pt rounded frame; under it on the stage, region name (`font-display text-t-h`), big Fredoka done-count + "of 10", ten pill segments (done ink, current trail-now, next translucent).
- [ ] **Step 3:** Stops in one `bg-happy-surface` 28 pt card; inset hairline dividers under text column; current row gets `bg-happy-surface-2` band. Node gem badge moves to a right-side tile.
- [ ] **Step 4:** Right tile: done + Find = Happi wearing Find in a 40 pt tint circle (`GEAR_CROP`); unfound Find = gem tile; done rows add `+N` Bamboo capsule (`returnPay(step - 1)`).
- [ ] **Step 5:** `NextPlace` becomes a white 28 pt card, text left, muted art right with lock badge.
- [ ] **Step 6:** Verify: `npx tsc --noEmit | grep -c "error TS"` stays ≤ 315; grep TrailMap.tsx for errors = 0.
