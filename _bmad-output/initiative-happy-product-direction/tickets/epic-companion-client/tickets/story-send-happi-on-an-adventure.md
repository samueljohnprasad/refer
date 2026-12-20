---
id: 4
type: story
title: "Send Happi on an Adventure"
parent: epic-companion-client
covers: [R11, R12, R16, R18]
after: [3]
refined: true
hitl: false
risk: medium
---

# Send Happi on an Adventure

## Description

The Den gets a real Energy and Adventure card driving five states (Charging, Ready, Away, Back, Returned), Home gets its first real Today list (Check in, Catch a thought, One calm minute) with a pay pill that follows that phase, and completing an Adventure advances Happi's growth stage for real — unlocking the Little-panda Coats story 7.3 already built the gate for. All of it is wired against the `localSource` fake (AD-C22); the backend still owns the real pay/ownership rules.

## Requirements

1. **Energy fills while Charging** (R11, FR-24, FR-40)
   **Given** the Den is in Charging (phase `charging`)
   **When** a Today-list or practice save fires
   **Then** Energy rises by that action's flat amount (Check-in 5, Catch a thought 10, One calm minute 5 — the RUNG table, ported from `.agents/happi-closet.js`), capped at the goal (15 for Adventures 1–8, 20 from the 9th, per FR-24)
   **And** reaching the goal pays +30 Bamboo once and flips the phase to Ready.

2. **Ready starts a 30-minute Adventure** (R11, FR-40)
   **Given** the phase is Ready
   **When** the person taps "Off you go"
   **Then** the phase becomes Away, the trip's end time is set 30 minutes out, and the Den shows the Bamboo Trail with Happi walking it and a clock counting down from that end time (computed from the snapshot's `serverNow`, not a client-only timer)
   **And** nothing else shortens the trip.

3. **SOS brings Happi home early** (R11, FR-40)
   **Given** the phase is Away
   **When** the person opens SOS
   **Then** the trip's end time is forced to now and the phase becomes Back immediately
   **And** this is the only thing that shortens the trip (no urgency or guilt copy anywhere in the card).

4. **Hearing the story completes the Adventure** (R11)
   **Given** the phase is Back
   **When** the person taps "Hear the story"
   **Then** the phase becomes Returned, Adventures-completed increases by 1, and Bamboo is paid per the fixed 3-step cycle (20, 27, 34 Bamboo — AD-C10's adopted `return_pay`, matching `.agents/happi-closet.js`'s `20 + (adv*7) % 21` exactly; not a continuous 20–40 range)
   **And** the actual Return Story / Find-reveal screen is not built here (story 7.5 owns it) — this AC covers the state transition and payout only, not its narrative presentation.

5. **A gap of 3+ days gets a quiet welcome** (FR-30, R16)
   **Given** the app reopens after 3 or more days away
   **When** the Den next renders
   **Then** Happi plays the `welcome` pose and the bubble reads "Good to see you."
   **And** a metadata-only `companion_return_after_gap` event fires (no free text, no `quiet` signal).

6. **The daily Bamboo cap logs without paying** (R16, FR-26)
   **Given** Returned and a given earn kind has already paid Bamboo 3 times today (or the day's total Bamboo has hit its cap)
   **When** another save of that kind fires
   **Then** it still saves normally and shows "Logged." with 0 Bamboo, no scolding copy
   **And** a metadata-only `companion_cap_hit` event fires.

7. **The phase is exposed for the Today list's pay pill, not built into new rows here** (R12, FR-41, AD-C24)
   **Given** `HomeContainer`'s composition point
   **When** this story lands
   **Then** a phase value (`useCompanionPhase` or equivalent, per AD-C24) is readable by whatever renders the Today list, mapping Charging → Energy amount (bolt), Returned → Bamboo amount, Ready/Away/Back → no pill
   **And** this story does not build the Today list's three rows itself — that is epic-today-list's story 9.1, which this epic's own Boundaries already assign it; R12's pay-pill behavior is only fully, visibly verifiable once those rows exist, same as epic-companion-client.md's existing Notes already state.

8. **Check-in, Catch a thought and One calm minute earn through the new phase-aware rule wherever they already save today** (R12, R11, FR-24)
   **Given** one of those three practice actions is saved (through whatever screen/flow already triggers it today, independent of the Today list UI)
   **When** the save fires
   **Then** it pays Energy while Charging or Bamboo while Returned, per AC1/AC6, and shows no pill/chip while Ready, Away or Back (FR-41's Consequences) — the reward-call wiring itself does not wait on epic-today-list's rows, only the Today list's own on-screen pill does.

9. **A save after a crisis phrase earns silently** (R12, FR-24)
   **Given** a screen has already matched a crisis phrase (the existing `matchesCrisis` detector) before a save
   **When** that save fires
   **Then** the Companion earn call carries the same `quiet` signal seam 5's `emitRewardHint` already supports, so Energy/Bamboo (or the cap/"Logged." rule) still applies but no chip or announcement appears
   **And** nothing crisis-related leaves the device (no event, no free text — AD-C10/AD-7 unchanged).

10. **Completing an Adventure advances Happi's growth stage** (R18 — new, added to the epic during this refinement at the user's direction; ports the already-adopted backend rule into the client fake so story 7.3's Coat gates have a real lever)
    **Given** the fake's Adventures-completed counter
    **When** AC4's arrival increments it
    **Then** `CompanionSnapshot.stage` is derived from it using AD-C8's thresholds (Cub 0, Little panda 7, Young panda 25, Grown panda 67, from `architecture-happi-growth-and-economy.md`) — the same field story 7.3's Coat `minStage` gate already reads
    **And** no stage-up ceremony or visual growth on Happi's rig is built here — only the counter and the derived label advance (ceremony is explicitly out of this epic's Boundaries; visual growth is deferred in the growth-and-economy architecture doc).

## Constraints

- Builds only against `localSource` (AD-C22); no `rpcSource`/backend change.
- New `localSource` jobs (`sendJob`, `arriveJob`, `skipJob`, an `earnJob` extension) follow the existing `load → validate → mutate → save → answer` shape (e.g. `buyJob`).
- Flat Energy/Bamboo amounts, the two-tier Energy goal, the 30-minute trip length, the daily-cap numbers, and the arrival Bamboo range are ported verbatim from `.agents/happi-closet.js`'s `RUNG`/`CAP`/`DAY_CAP`/`FULL_ENERGY_BAMBOO`/`TRIP_MS` constants (PRD FR-26 leaves the exact cap as "one constant in the store" without naming it — the prototype is the cited decision).
- No new Today-list rows are built here; only the phase-derivation the pay pill needs (epic-today-list's story 9.1 owns the rows — epic-companion-client.md's Boundaries already assign that touch point).
- Telemetry events follow the existing `src/domains/exercises/data/loggingEvents.ts` convention (one module, metadata only, no free text).

## Boundaries

- Not here: the stage-up ceremony and any visual growth/size change on Happi's rig (both explicitly deferred — epic Boundaries and `architecture-happi-growth-and-economy.md`'s own Deferred section); the Return Story/Find-card narrative content (story 7.5); the notification scheduler (story 7.6); the Today list's three rows and any add/pin/reorder/skip/delete behavior on them (epic-today-list's story 9.1 and later stories — this epic only draws the pay pill into them, per epic-companion-client.md's existing Boundaries); any real backend RPC.
- Must not change: story 7.3's Wardrobe Coat-gating logic — it only gains a real lever to read, not new rules; `DenScene`/`DenSlots`/`denLayout.ts` rendering; hatch's own `EnergyCard.tsx`/`TodayCard.tsx` (left as onboarding-only, untouched).

## References

- parent — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/epic-companion-client.md, Requirements R11, R12, R16
- prd — _bmad-output/initiative-happy-product-direction/prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md, FR-24, FR-26, FR-30, FR-37, FR-40, FR-41, §10
- architecture — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md (AD-C22, AD-C24; seams 1, 5, 6)
- architecture — _bmad-output/initiative-happy-product-direction/architecture-happi-growth-and-economy/architecture-happi-growth-and-economy.md (AD-C8)
- design — DESIGN.md
- design — .agents/happy-ui.css
- design — .agents/home.html (Energy/Adventure card markup, phase copy, "Off you go"/SOS handlers)
- design — .agents/happi-closet.js (RUNG, CAP, DAY_CAP, FULL_ENERGY_BAMBOO, TRIP_MS, STAGES, `earn`/`send`/`skip`/`arrive`/`stage`)
- design — .agents/happi.js (STAGES/`resolveStage`, growth squash-stretch tween)
- src/domains/onboarding/domain/crisis.ts
- src/domains/home/ui/containers/HomeContainer.tsx
- src/domains/companion/data/{source,localSource}.ts
- src/domains/exercises/data/loggingEvents.ts (telemetry module convention)

## Notes

- Needs epic-today-list's Today list rows to exist first for R12's pay pill to be visibly verifiable end to end (epic-today-list owns the list; this story only draws the pay pill into it) — matches epic-companion-client.md's own existing Notes (2026-12-03) and epic-today-list.md's own Decision (2026-12-03: "this epic's Today list builds first and is not replaced... the earlier open question had the direction backwards"). This story still builds and can verify the phase-derivation and reward wiring (AC7, AC8) against whatever today already triggers those three actions.
- Correction during this refinement: an earlier draft of this story read epic-today-list's story 9.1 `unknown` field at face value ("the fixed rows from epic-companion-client story 4 come first") and concluded this story should build the rows. That field is stale — epic-today-list.md's own 2026-12-03 Decision already resolved the direction the other way and said so explicitly. Reverted to match both epic files, which already agree with each other.
- Flag, not fixed here (belongs to epic-today-list, not this ticket): epic-today-list's own `tickets.toml` entry for story 9.1 still carries the stale, backwards `unknown` field quoted above — its own epic file already settled this, the entry just wasn't updated to match.
- Decision: 2026-12-05 (user) — wire Happi's growth stage to real Adventures-completed counts in this story (AC10/R18), porting AD-C8's already-adopted formula into the client fake; the stage-up ceremony and any visual growth stay out, per the epic's own Boundaries and the growth-and-economy architecture's Deferred section.
- Assumption: SOS fast-forwards the trip to its end (`skip()` just sets the end time to now, same as the prototype) rather than cancelling it silently — the person still gets the normal Back → "Hear the story" → Returned flow right after. Once confirmed, treat as settled; flag if this reads wrong once built.
- Assumption: the crisis → `quiet` wiring is new plumbing (nothing today threads a save's crisis-match state to the Companion earn call) — built by passing `quiet: matchesCrisis(...)` from whichever screen already detects it into the existing `emitRewardHint`/earn call path, reusing seam 5 as already specified rather than inventing a new signal.
