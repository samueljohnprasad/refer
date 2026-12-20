---
title: "Add to today: the Exercise, Lesson and Habit picker"
template: ux-epic
label: "Epic UX Design"
version: 1.0.0
category: ux-product
description: "Epic UX design: inherits system DESIGN.md; defines epic screens, flows, states, microcopy, and mockups."
not_for: "Initiative-wide design tokens and global IA (`ux-system`); public marketing site (`website-design`); a standalone small tool with no parent system (`ux-quick`); a single story fitting existing screens and tokens (`bmad-build`)."
agents: [bmad-agent-ux-designer]
companions: [EXPERIENCE.md]
facilitation_order: [context-and-inherited-system, screens-and-ia, flows-and-journeys, states-and-edge-cases, component-and-visual-deltas, microcopy-and-accessibility, mockups-and-visual-references, system-impact-and-deferred, open-questions]
guidance: /Users/samuel.prasad/.claude/skills/bmod-method/doc-templates/guidance-method.md
rubric: /Users/samuel.prasad/.claude/skills/bmod-method/doc-templates/rubric-ux.md
status: final
created: 2026-12-02
updated: 2026-12-02
view: offer
mode: freeform
sources:
  - ../epic-today-list.md
  - ../../ux-onboarding-and-day-0/DESIGN.md
  - ../../ux-onboarding-and-day-0/EXPERIENCE.md
  - ../../ux-exercise-discovery/EXPERIENCE.md
  - ../../../../.agents/home.html
  - ../../../../.agents/happy-ui.css
  - ../../../../src/data/exerciseRegistry.ts
  - ../../../../src/domains/journey/
  - ../../../../app/tabs/screens/habits-modal/
---

# Add to today: the Exercise, Lesson and Habit picker

## Table of Contents

- [Context and inherited system](#context-and-inherited-system) — scope, inherited `DESIGN.md`, decisions made with the user
- [Screens and IA](#screens-and-ia) — the Add sheet's new habit tile, three new pickers
- [Flows and journeys](#flows-and-journeys) — pin an exercise, keep the default lesson, pin vs. preset a habit
- [States and edge cases](#states-and-edge-cases) — empty Recent, no ready course, no habits yet, offline, Reduce Motion
- [Component and visual deltas](#component-and-visual-deltas) — reused tokens, the new pin-line, retired `HABITS` array
- [Microcopy and accessibility](#microcopy-and-accessibility)
- [Mockups and visual references](#mockups-and-visual-references) — the clickable picker mockup
- [System impact and deferred](#system-impact-and-deferred)
- [Open questions](#open-questions) — the habit-pin snapshot-vs-live-link call for Sofia/Winston

## Context and inherited system

Scope: only R3 (the Add sheet) and R4 (the gap Sofia flagged — Exercise, Lesson and Habit leading to a picker before the editor) from [epic-today-list.md](../epic-today-list.md). R5–R9 (editor fields, sync, reminders, accessibility floor, the seeded catalog itself) are inherited unchanged from that ticket and are not redesigned here.

No `{run}/DESIGN.md` — this epic purely inherits [../../ux-onboarding-and-day-0/DESIGN.md](../../ux-onboarding-and-day-0/DESIGN.md), the spine `.agents/happy-ui.css` already implements (sage/white, Fredoka+Nunito, tactile pill buttons, the existing bottom-sheet pattern). No net-new token is introduced; see System impact and deferred.

Prior art read before designing: the live sheet machinery and `KIND`/`HABITS` data in [.agents/home.html](../../../../.agents/home.html) (the add sheet, task editor, and their click handlers), and the sibling [../../ux-exercise-discovery/EXPERIENCE.md](../../ux-exercise-discovery/EXPERIENCE.md) for the existing `ExerciseRow`/category-grouping pattern the Exercise picker's Categories tab reuses rather than reinventing.

Decided with the user (2026-12-02): design straight to styled interactive screens (no separate lo-fi pass — the sheet pattern and tokens already exist); the Lesson picker's "choose from my courses" lists only courses with a ready next lesson; the Exercise picker's "Recent" tab is new epic-local state (what this person has pinned before), not a reuse of the Exercises tab's completion history.

## Screens and IA

See [EXPERIENCE.md#information-architecture](EXPERIENCE.md#information-architecture) for the full surface table. In short: the existing Add-to-today sheet gains a seventh tile ("A habit of your own") and loses its flat Habits-preset section and top-level "Make your own" row — both move one level down. Exercise, Lesson and Habit tiles now open a picker; Check in, Journal, Catch a thought and Calm still open the task editor directly, unchanged.

## Flows and journeys

Three flows in [EXPERIENCE.md#key-flows](EXPERIENCE.md#key-flows): pinning a specific exercise (Flow 1), keeping the unpinned default lesson (Flow 2), and pinning an existing tracked habit versus starting fresh from a preset (Flow 3) — each with its climax and its one recovery branch (Flow 1's undo-the-pin path via the editor's **Change** link).

## States and edge cases

Full matrix in [EXPERIENCE.md#state-patterns](EXPERIENCE.md#state-patterns): empty Recent, empty query vs. no-match Search, no course with a ready next lesson, no habits tracked yet, offline (unchanged from how Journey/Habits already behave offline), and Reduce Motion. No cold-load state for Exercise data — the catalog is a bundled, static import, not a network fetch.

## Component and visual deltas

No new tokens. Reused as-is: `.sheet`/scrim, `.tpl`/`.res` row lists, the `segmented-control` token (for the Exercise picker's four tabs), the existing `text-field` pill (Search). One new small pattern, the editor's **pin-line** ("Pinned to: **{name}** · Change"), detailed in [EXPERIENCE.md#component-patterns](EXPERIENCE.md#component-patterns) — it is the only visual trace that a task is pinned; the Today row itself still shows nothing but its (now possibly more specific) title, per C2.

Data-source deltas worth flagging to whoever builds this: Categories reuses `exerciseRegistry.getExercisesGrouped()`; Presets reuses `HABIT_PRESET_KEYS`/`getHabitPreset` from `src/components/habits/HabitPresets` — **retiring** the Add sheet's old hardcoded 5-item `HABITS` array so there is one seeded catalog, not two (R9).

## Microcopy and accessibility

Every string (tab labels, empty-state copy, the pin-line, VoiceOver row labels) is written in [EXPERIENCE.md#state-patterns](EXPERIENCE.md#state-patterns) and [EXPERIENCE.md#accessibility-floor](EXPERIENCE.md#accessibility-floor). None of it names a streak, a loss, or urgency (C3); none of it shows or implies a pay amount (C2).

## Mockups and visual references

[mockups/add-to-today-picker.html](mockups/add-to-today-picker.html) — a clickable mockup built on the real `happy-ui.css` tokens and the same sheet-stack pattern `.agents/home.html` already uses: open **+ Add a task**, walk into any of the three new pickers, and land in the editor with its pin-line. Exercise/lesson/habit names inside are representative sample data, marked as such in the file, standing in for `exerciseRegistry`, enrolled courses and tracked habits.

## System impact and deferred

"None" for `ux-onboarding-and-day-0`'s tokens — nothing here needed a new color, type level, or shape. One pattern worth folding upstream if another picker-style flow shows up later: the segmented-tabs-plus-pane-list shape used for the Exercise picker. Deferred, not blocking: whether a duplicate pin should be prevented (see Open questions).

## Open questions

- Pinning an existing tracked habit — does it stay a one-time name/icon snapshot (this spine's assumption), or should it become a live, two-way link to that habit's own completion state? **Needs Sofia/Winston before `bmad-build`** — a live link is a larger cross-domain change this epic's Boundaries section does not currently own. See [EXPERIENCE.md#assumptions--open-questions](EXPERIENCE.md#assumptions--open-questions).
- Should the same exercise/lesson/habit be pinnable twice as two separate Today rows? Nothing in R1–R9 forbids it; flagged to Sofia only in case it reads as confusing rather than merely redundant.
