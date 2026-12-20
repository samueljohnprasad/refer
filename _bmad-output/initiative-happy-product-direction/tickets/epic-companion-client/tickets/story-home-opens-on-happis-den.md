---
tracker_id: ""
id: 1
type: story
title: "Home opens on Happi's Den"
parent: epic-companion-client
covers: ["R1", "R2", "R3", "R4"]
after: []
assignee: ""
refined: true
hitl: true
risk: high
---

# Home opens on Happi's Den

## Description

Home's hero becomes the Den with Happi live in it, lit for the time of day, reading a local fake until the backend lands. A person can Boop and Pet Happi, see their Bamboo and its ledger, and gets the hatch gift; crisis surfaces show no Happi.

This story opens the epic. The shared Happi motion moves out of onboarding first, and the source port, the fake behind a build constant and the snapshot cache land here, so stories 2 to 6 build on them. A person commits the in-flight hatch and rig edits before the move starts.

## Requirements

1. **Den is Home's hero** (R1, FR-28, FR-31)
   **Given** a development build with the fake on, no network, and a hatched user
   **When** Home opens on a 390×844 screen
   **Then** the hero shows the Den with Happi live in it, at least 420 px tall, with Happi at least 190 px tall
   **And** all five Den slots (wall, left, right, rug, lights) are fully visible with no horizontal scroll
   **And** the tab bar still has five tabs, and the mood check-in, Catch a thought, reflections and help row are still reachable by scroll
   **And** the lifetime count and weekly ring chip is not displaced.

2. **Light and pose follow the clock** (R1, FR-29)
   **Given** Home is open
   **When** the device clock reads 05:59, 06:00, 11:00, 17:00 and 21:00
   **Then** the Den shows Night, Morning, Daytime, Sunset and Night, and Happi's home pose is evening, wave, content, content and evening
   **And** with Home left open across a boundary, the time of day changes within a minute without remounting Home.

3. **Boop and Pet** (R2, FR-10)
   **Given** Home is open
   **When** the person taps Happi, then rubs across Happi's head
   **Then** the tap gives a squash of about 0.6 s and the rub gives a happy cheek and a nod
   **And** neither changes the Bamboo balance, shows a counter, or stops after repeated use
   **And** a "Boop Happi" button, reachable with VoiceOver and Switch Control, gives the same squash.

4. **Gaze** (R2, FR-11)
   **Given** Home is open with Reduce Motion off, in any pose
   **When** the person touches the screen at a point
   **Then** Happi's eyes follow that point and settle back to centre after about 2 s idle.

5. **Still under Reduce Motion** (R3, FR-4)
   **Given** iOS Reduce Motion is on
   **When** Home opens
   **Then** Happi is still and the Den's parallax, drifting motes and bulb twinkle are off
   **And** a Boop or Pet, by touch or by the "Boop Happi" button, changes Happi's expression without moving Happi
   **And** Happi's eyes stay centred when the screen is touched, and nothing on Home waits for an animation to finish.

6. **No Happi on the help sheet** (R3, FR-3)
   **Given** Home is open
   **When** the person opens the help sheet, from the toolbar's "Need to talk to someone?" button or from the help row
   **Then** no Happi is mounted while the help sheet is open
   **And** Happi is back on Home once the help sheet closes.

7. **Bamboo chip and ledger** (R4, FR-23)
   **Given** Home is open
   **When** the person taps the Bamboo chip
   **Then** a ledger sheet opens listing each event with its amount and date, newest first, and a two-line explainer of how Energy and Bamboo work
   **And** the chip reads "N Bamboo" to VoiceOver, has a 44 px target and 4.5:1 text contrast.

8. **Hatch gift, paid once** (R4, FR-25)
   **Given** a new user with the fake on
   **When** hatch finishes, and then hatch's final call repeats after a lost response or a relaunch
   **Then** the balance is 100 and the ledger shows one hatch-gift row of +100
   **And** the free Beanie is owned, and the balance is still 100 after the repeat.

9. **A balance only moves by the person's own purchase** (R4, FR-27)
   **Given** a balance of 100 and the device date set 30 days ahead
   **When** Home opens
   **Then** the balance is still 100 and the ledger has no new row.

10. **Offline and failed first call** (R4, FR-25, FR-23)
    **Given** Home had loaded once, and a development-only switch makes the fake answer offline
    **When** the person relaunches and opens Home
    **Then** the Den and the balance show from the last snapshot
    **And** if hatch's first call had failed that way, it runs again on the next Home open until it returns ok or already, and the gift is still paid once.

11. **Production Home is unchanged** (R1, epic Done when 2)
    **Given** a production-profile build
    **When** Home opens
    **Then** it shows today's hero and none of the Den, chip or ledger
    **And** the built bundle contains no text of the fake, `localSource`.

12. **Shared motion moved, nothing changed for users** (R1, epic Done when 4)
    **Given** the shared Happi motion has moved out of onboarding
    **When** a person opens onboarding, hatch, Thought Catcher, an Exercise, the Lessons picker and Home
    **Then** Happi looks and moves on each as on the commit that holds the in-flight hatch and rig edits, including stepping aside after a crisis phrase in Thought Catcher, ABC and Behavioral Activation
    **And** no file under the Companion domain and no shared Happi file imports from the onboarding domain
    **And** nothing outside the Companion domain imports it except through its one public entry.

## Constraints

- Starts only after the in-flight hatch and rig edits are committed, because the move rewrites those files.
- Companion code never imports another domain; Home composes it (epic C3).

## Boundaries

- Not here: the Wardrobe and its hanger button, Items shown on Happi, the Energy and Adventure card, Today list pay pills, the Return Story. The Beanie is granted here and first visible in story 2, which also owns the Wardrobe's Bamboo chip and the purchase half of R4.
- Must not change: the legacy coin wallet and Rewards Shop.
- Adds one call at hatch's final step to the source's first-time call; the hatch screens stay as spec-hatch-onboarding left them.

## References

- parent — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/epic-companion-client.md, Requirements R1 to R4, Constraints C1 to C7
- prd — _bmad-output/initiative-happy-product-direction/prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md, FR-3, FR-4, FR-10, FR-11, FR-23, FR-25, FR-27, FR-28, FR-29, FR-31
- architecture — _bmad-output/initiative-happy-product-direction/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md (AD-C22, AD-C23, AD-C24; seams 1, 3, 4)
- design — DESIGN.md, Components
- design — .agents/happy-ui.css
- design — .agents/home.html
- design — .agents/happi.js (boop, nudge)
- design — .agents/happi-den.js
- design — .agents/happi-closet.js (Beanie, starter Den pieces)

## Notes

- Decision: 2026-12-02 — FR-3's "unmounts for the rest of that session" means while the help sheet is open; Happi returns on Home once it closes.
- Decision: 2026-12-02 — A first call that failed offline at hatch is retried on the next Home open (criterion 10); the PRD and architecture do not say.
- Parked: R3's Rest Mode clause (FR-3) — the app has no Rest Mode and the PRD says the Den in Rest Mode is not designed; parked until Rest Mode exists, decided 2026-12-02. Criteria 5 and 6 cover the rest of R3.
- Decision: 2026-12-02 — The ledger sheet lists events newest first (criterion 7); no source says so.
- Decision: 2026-12-02 — Under Reduce Motion, Boop and Pet change Happi's expression without moving it, and gaze stays off; the mockup makes Boop do nothing and the PRD is silent (criteria 4 and 5).
- Decision: 2026-12-02 — This story wires hatch's final step to the source's first-time call; the hatch spec is not amended (criterion 8).
- Beyond the criteria: before merging, a person opens every screen that shows Happi today (onboarding, hatch, Thought Catcher, ABC, Behavioral Activation, Lessons picker, Account, Insights empty state, mood check-in) and confirms it looks and moves as before; the move touches more than 20 importers.
