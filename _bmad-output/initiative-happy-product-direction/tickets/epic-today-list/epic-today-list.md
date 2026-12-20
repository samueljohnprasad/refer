---
tracker_id: ""
key: ""
type: epic
title: "Home's Today list is the person's own plan: add, pin, edit and keep it"
parent: initiative-happy-product-direction
covers: ["CAP-2"]
sources:
  - _bmad-output/initiative-happy-product-direction/architecture-happi-growth-and-economy/architecture-happi-growth-and-economy.md
  - .agents/home.html
companions:
  - _bmad-output/initiative-happy-product-direction/prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md
after: []
assignee: ""
refined: true
risk: medium
estimate: ""
estimate_basis: ""
---

# Home's Today list is the person's own plan: add, pin, edit and keep it

## Description

The Today list under Home's Energy card becomes a plan the person edits. They add a check-in, an exercise, a lesson or a habit, pin one specific exercise, course lesson or habit when they want to, and skip, pause, reorder or delete a task. A task is done when the day's completions say so. Nothing else in the app owns this today: the mockup edits a list kept in the browser, the PRD shows three fixed rows, and the spine defines the table (AD-C18) with no epic to build it.

## Outcome

A person opens Home and sees only what they chose for today. They add a specific exercise, lesson or habit in two or three taps, and the row ticks when they do it. Changing the plan never takes back anything earned.

## Requirements

- R1 (AD-C18, FR-41, hatch H10): Home shows the person's tasks in their order, each with icon, title, done state and "n of m today"; hatch seeds three rows (Check in, a second row from the hatch answer, One calm minute); an empty list reads "Nothing planned for today. Add something small." with an add button.
- R2 (AD-C18): A task is done when the day's completions, assigned in order to matching tasks and each to at most one, reach its times a day; a pinned task matches only its exercise, lesson or habit and an unpinned one any of its kind; tapping a row opens its target; ticking never pays by itself.
- R3 (AD-C18, mockup): The add sheet offers practice kinds (check in, journal, catch a thought, calm, exercise, lesson), habit presets and "Make your own"; one tap adds the task with defaults and opens its editor.
- R4 (AD-C18 `link_ref`, Sofia's gap): Exercise, Lesson and Habit lead to a picker. Exercise offers "Any exercise" (default), recent, categories and search. Lesson offers "Next lesson" (follows the person's path, default) or a choice from their courses. Habit offers their own habits, presets or "Make your own". Choosing one pins it.
- R5 (AD-C18, mockup): A task's name, icon, kind, repeat (once, daily, weekdays, chosen weekdays, with an optional end day), times a day (1 to 5) and reminder can change; a row's menu offers skip today, pause and delete; tasks reorder by buttons; none of it changes what was earned and no missed, warning or streak state ever shows.
- R6 (AD-C18): Tasks live on the server and survive a restart and a second device; offline edits queue as unsynced operations, show as unsynced and merge per field.
- R7 (AD-C18, AD-C14): A task's reminder fires at its time as a local notification through the shared scheduler, respects the reminder opt-in, and is cancelled when the task is paused or deleted.
- R8 (PRD §6.3): Rows and sheets meet WCAG 2.2 AA: 44 px targets, VoiceOver names done, skipped and progress, reordering works without dragging, Reduce Motion respected.
- R9 (AD-C18, AD-C15): The task templates (practice kinds and habit presets) are a versioned seeded catalog the client reads and never writes.

## Constraints

- C1: Practice owns `today_task`; Companion never reads it for pay, and the Today list never imports Companion (AD-C1, AD-C18).
- C2: The client never recomputes pay; a row's pay pill comes from the Companion snapshot, drawn by epic-companion-client (AD-C10).
- C3: Skipping, pausing and deleting pay nothing and take nothing away; no streak, loss, urgency or guilt copy (AD-C12, PRD §6.1).
- C4: Additive migrations, applied only to the preview project until the backend epic's blockers B1 to B6 are done.
- C5: iOS 26+ only, no new dependency, 300-line file cap, `DESIGN.md` and `.agents/happy-ui.css`.

## Done when

1. On a preview build a hatched person sees the seeded rows on Home, adds a pinned exercise, does that exercise, and only that row ticks.
2. The same person adds a habit and a lesson, skips one task, pauses one, deletes one and reorders the rest, and the Bamboo balance and ledger are unchanged by every edit.
3. An edit on one device shows on another, and an edit made offline shows as unsynced and then merges.
4. A task with a reminder notifies at its time and stops when paused or deleted.
5. No file in the Today list imports the Companion domain.

## Boundaries

Out of this epic: Quests (AD-C19), the pay pill and the Energy card (epic-companion-client), the completions and their day key (epic-companion-backend, epic-guided-practice-loop), suggestions or recommendations of what to add, and sharing a plan.

- Touch point: the pay pill on each row — owner: epic-companion-client, story 4; this epic leaves the slot
- Touch point: completions and their server day key, which doneness reads — owner: epic-companion-backend, story 1
- Touch point: the shared notification scheduler, which reminders use — owner: epic-companion-client, story 6
- Touch point: the Exercises library, the course list and the habits screens, reused in pick mode — owner: the existing screens
- Touch point: the hatch seed of the first rows — owner: spec-hatch-onboarding; this epic provides the call

## References

- parent — _bmad-output/initiative-happy-product-direction/initiative-happy-product-direction.md, Requirements (CAP-2)
- architecture — _bmad-output/initiative-happy-product-direction/architecture-happi-growth-and-economy/architecture-happi-growth-and-economy.md, AD-C18, AD-C12, AD-C14, AD-C15
- prd — _bmad-output/initiative-happy-product-direction/prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md, FR-41
- design — .agents/home.html (Today list editing: the add, edit and row sheets)
- hatch — _bmad-output/initiative-happy-product-direction/spec-hatch-onboarding/screens.md, H10
- code — src/data/exerciseRegistry.ts, src/domains/journey, app/tabs/screens/habits-modal

## Notes

- Decision: 2026-12-02 — Pinning one specific exercise, lesson or habit is in v1; "Any exercise" stays the default and pay stays flat per kind, so pinning never changes money.
- Decision: 2026-12-02 — This is a new epic covering CAP-2, because the picker is about choosing a practice. Nothing existing owned the Today list.
- Decision: 2026-12-02 — Sally designs the add-and-pick flow first, in a fresh chat; this epic's client stories wait on that `ux-epic`.
- Decision: 2026-12-03 — Sally's `ux-epic` for the Add-to-today picker (R3, R4) is done: `ux-epic-add-to-today-picker/`. This epic's client stories no longer wait.
- Decision: 2026-12-03 — Seed count stays three, matching the hatch spec (H10) and PRD FR-41; R1 already builds to three. AD-C18's "four" is the stale figure — flagged to Winston to amend separately; not blocking this epic.
- Decision: 2026-12-03 — Repeat builds to AD-C18 (once, daily, weekdays, chosen weekdays, with an optional end day; R5 already reflects this). The mockup's daily/weekdays/weekends was the rough sketch, not the contract.
- Decision: 2026-12-03 — Checked against epic-companion-client.md directly: its own Boundaries say the Today list is owned by this epic ("this epic draws the pay pill on each row"), matching this epic's own Boundaries line ("this epic leaves the slot"). So this epic's Today list builds first and is not replaced; epic-companion-client story 4 (now titled "Send Happi on an Adventure", R12) draws its pay pill into these same rows once it lands. This epic's client stories do not wait on story 4 — the earlier open question had the direction backwards.
- Decision: 2026-12-03 — Epic marked `refined: true`: both source conflicts and the companion-client ordering are settled above, and the UX now exists. Story 1 ("Home shows my plan for today") still needs its own `refine` pass to settle whether it can build against a stub for completions or waits on epic-companion-backend story 1 (ref 8.1) — that story is `ready_to_start` right now with no blockers, so building it first is the clean path.
- Assumption: Today list client code lives in the Practice domain, because Practice owns `today_task` and imports nothing from Companion; Home composes both.
- Assumption: "Next lesson" is the Journey's next action, which Journey owns (parent AD-4); a pinned lesson is one course node.
- Picker sketch before UX, Sofia's: Add to today → Check in, Journal, Catch a thought, Calm; Exercise › (Any, Recent, by category, search); Lesson › (Next lesson, or choose from my courses); Habit › (my habits, presets, Make your own).
