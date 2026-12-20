---
name: Add to today — Experience Spine
description: Behavior, states, and flows for the Add-to-today sheet and its Exercise, Lesson and Habit pickers (epic-today-list R3, R4).
status: final
sources:
  - ../epic-today-list.md
  - ../../ux-onboarding-and-day-0/DESIGN.md
  - ../../ux-exercise-discovery/EXPERIENCE.md
updated: 2026-12-02
---

# Add to today — Experience Spine

`../../ux-onboarding-and-day-0/DESIGN.md` owns every token used here (color, type, the sheet, pill, tactile-button, segmented-control and text-field components). This spine owns only what this epic adds: the Add sheet's habit tile, and the three pickers behind Exercise, Lesson and Habit.

## Information Architecture

| Surface | Reached from | Purpose | Covers |
|---|---|---|---|
| Add to today sheet | Today card's **+ Add a task** / **Edit today → Add a task** | Pick a practice kind to add | R3 |
| Exercise picker | Add sheet's **Try a CBT exercise** tile | Pin "Any exercise" (default), a recent pin, a category row, or a search result | R4 |
| Lesson picker | Add sheet's **Next lesson** tile | Pin "Next lesson" (default) or one lesson from a course with a ready next lesson | R4 |
| Habit picker | Add sheet's **A habit of your own** tile | Pin an existing habit, a preset, or start "Make your own" | R4 |
| Task editor (existing `SHEETS.edit`, unchanged) | Any picker row, or a direct-to-editor tile | Confirm name/icon/repeat/times/reminder and save | R3, R5 (untouched by this epic) |

## Component Patterns

| Component | Use | Behavioral rules |
|---|---|---|
| Add-sheet tile grid (`.tpl`) | Add to today | Seven tiles: Check in, Journal, Catch a thought, Calm (unchanged, open the editor directly), Try a CBT exercise, Next lesson, A habit of your own (new — these three now open their picker instead of the editor). No separate flat "Habits" section or top-level "Make your own" row any more; both moved one level down, inside the Habit picker, per Sofia's sketch. |
| Exercise segmented tabs | Exercise picker | Four tabs, `segmented-control` token: Any (default-selected), Recent, Categories, Search. One selection at a time; the selected tab is announced to assistive technology, matching the existing Lessons/Practice/My Log segmented control. |
| Category list | Exercise picker → Categories | Grouped rows under a `caption`-weight category heading, sourced from `exerciseRegistry.getExercisesGrouped()` / `getActiveCategories()` — the same grouping the Exercises tab already uses. No new category taxonomy. |
| Search field + results | Exercise picker → Search | A local, in-memory filter over `exerciseRegistry.getAllExercises()` by title — no network call, no debounce needed, the catalog is bundled. Results render as `.res` rows, the same hairline list style as other search surfaces in this system. |
| Course row | Lesson picker → Choose from my courses | One row per enrolled course that has a ready next lesson (`courseEnrollmentSelectors` / `courseRecommendationSelectors`), showing the course title and that lesson's title. A finished course with no next lesson left does not appear (Lesson-list decision, 2026-12-02). |
| Habit row | Habit picker → Your habits | One row per habit already tracked in `app/tabs/screens/habits-modal`, title only (icon from that habit's own record). Selecting it copies the habit's name and icon into the new Today task as a one-time snapshot — see Assumption below; it does not create a live, two-way link to the Habits tab's own tracking. |
| Preset row | Habit picker → Presets | Reuses `HABIT_PRESET_KEYS` / `getHabitPreset` from `src/components/habits/HabitPresets` — the same catalog `habits-modal`'s own add screen already reads. The Add sheet's old hardcoded 5-item `HABITS` array is retired; one seeded catalog, not two (R9). |
| Pin-line (`pin-line`, new) | Task editor, only when a specific exercise/lesson/habit was pinned | A single row above the Name field: "Pinned to: **{name}** · Change". **Change** reopens the picker the task came from, losing nothing already typed into Name. Absent entirely for the unpinned defaults (Any exercise, Next lesson) and for check-in/journal/catch/calm — it is the only visual difference pinning makes, and it lives in the editor, never on the Today row itself (C2: the row's pay pill still comes only from the Companion snapshot). |

## State Patterns

| State | Surface | Treatment |
|---|---|---|
| Recent, nothing pinned yet | Exercise picker → Recent | "Nothing pinned recently. Try Categories or Search." The tab itself always shows; it is never hidden. |
| Categories, Search (cold load) | Exercise picker | None needed — `exerciseRegistry` is a bundled, static import; there is no network round trip to show a loading state for. |
| Search, empty query | Exercise picker → Search | "Start typing to search every exercise." (no results list rendered yet) |
| Search, no match | Exercise picker → Search | "No exercise named “{query}”. Try a different word." |
| No course has a ready next lesson (new person, or every enrolled course finished) | Lesson picker | The "Choose from my courses" section is omitted entirely; one line replaces it: "Enroll in a course to pin one of its lessons." with a **Go to Journeys** link. "Next lesson" above it still shows, with its sub-line reading "Starts you on your first lesson" when nothing is resolvable yet. |
| No habits tracked yet | Habit picker → Your habits | The section is omitted; "You don't have any habits yet — pick a preset or make your own." sits where it would have been, directly above Presets. |
| Offline | All three pickers | Exercise data is always available (bundled). Course and habit data show whatever `src/domains/journey` and `habits-modal` already have cached, exactly as those screens behave offline today — this epic adds no new offline handling beyond R6's existing task-save queue. |
| Reduce Motion | Picker and editor sheets | The sheet's slide-up/slide-down and tab-switch get no animation; selection and content changes remain visible through text and layout alone, per the system's existing Reduce Motion rule — no new exception here. |

## Interaction Primitives

- Every picker opens as a push onto the same bottom sheet the Add sheet already uses — same scrim, same corner radius, same dismiss gesture (tap the scrim, swipe down, or Escape on a keyboard) — it is one continuing sheet, not a second modal stacked on top.
- A **‹ Back** text button sits above the picker's own title whenever the sheet is not at its root (Add to today), returning to the previous picker level with whatever was already typed preserved.
- Tapping any row — Any exercise, Next lesson, a category exercise, a search result, a course's lesson, a tracked habit, a preset — opens the task editor once, pre-filled; there is no intermediate confirmation step.
- "Make your own" inside the Habit picker opens the same editor blank, exactly as the current flat list's "Make your own" already does.
- Choosing a different pin from inside the editor's **Change** link returns to that picker with Back available, never losing the Name field's current text.

## Accessibility Floor

- Every tile, tab, category row, search result, course row, habit row and preset row is a 44×44pt minimum target (the `.tpl`/`.res` row heights already clear this).
- VoiceOver reads a category or course row as "{title}, {sub-line}" — e.g. "Thought Reframing" under "Think", or "CBT Foundations, Spotting thinking traps" — never a bare title with no context, matching the existing `ExerciseRow` label pattern from `ux-exercise-discovery`.
- The segmented control's selected tab is announced on change, same as the existing Lessons/Practice/My Log control.
- The pin-line's **Change** link has its own accessible name ("Change the pinned exercise", "Change the pinned lesson", "Change the pinned habit") rather than a bare "Change" with no referent.
- Reordering, skipping, pausing and deleting a Today task (R5) are untouched by this epic and keep their existing non-drag controls.

## Key Flows

### Flow 1 — Pin a specific exercise (Priya, wants the same breathing exercise every evening)

1. Priya opens Home, taps **+ Add a task**.
2. She taps **Try a CBT exercise**; the Exercise picker opens on **Any**, already selected.
3. She taps **Categories**, finds **Calm**, and taps **Box Breathing**.
4. The task editor opens, name pre-filled "Box Breathing", with a pin-line reading "Pinned to: **Box Breathing** · Change".
5. She sets "Times a day" to 1, taps **Add to today**.
6. **Climax:** her Today row now reads "Box Breathing", not the generic "Try a CBT exercise" — tapping it always opens that one exercise, never a different one picked for her.

Failure: if she instead wants to undo the pin, **Change** from the editor returns her straight to the Exercise picker, still on Categories, nothing she typed lost.

### Flow 2 — Keep the default, unpinned lesson (Dev, happy to follow his path)

1. Dev taps **+ Add a task**, then **Next lesson**.
2. The Lesson picker opens; the top row already reads "Next lesson — CBT Foundations — Spotting thinking traps" (today's resolved next step).
3. He taps that top row without opening "Choose from my courses" at all.
4. **Climax:** his Today row stays generically "Next lesson" and always opens whatever the Journey's next action is on a given day — no course pinned, nothing to keep in sync.

### Flow 3 — Pin an existing habit vs. start a fresh preset (Mara)

1. Mara taps **+ Add a task**, then **A habit of your own**.
2. She sees **Your habits** first: "Evening walk" and "Phone-free breakfast", already tracked habits — she taps "Evening walk".
3. The editor opens pre-filled "Evening walk", pin-line showing it is pinned.
4. **Climax:** her Today row and the Habits tab now both show "Evening walk" under their own names, each ticked independently in its own place; no new habit was created.

Failure / alternate: had she instead tapped a Preset row ("Drink water"), the same editor opens pre-filled from that preset — a brand-new Today habit task, not a link to any existing tracked habit.

## Assumptions & Open Questions

- `[ASSUMPTION]` Picking an existing habit in **Your habits** copies that habit's name and icon into the Today task once, at pin time. The Today task is still ticked entirely by tapping its own row (unchanged from today's self-ticked habit behavior) — it does not read or write the Habits tab's own completion state, and editing the habit later in the Habits tab does not rename the already-pinned Today task. **Needs a decision from Sofia/Winston before `bmad-build`**: should pinning instead create a live, two-way link (one tick marks both done), which is a larger cross-domain change this epic's Boundaries section does not currently own?
- `[ASSUMPTION]` "Recently pinned to Today" (the Exercise picker's **Recent** tab) is new, epic-local state — which specific exercises this person has pinned before, most-recent-first — not a reuse of the Exercises tab's own "Practice Again" (recently *completed*) shelf. Confirmed with the user 2026-12-02; flagged here only so the backend ticket knows to add this small list rather than assuming it is free from existing completion data.
- `[OPEN QUESTION]` Should a duplicate pin be prevented — e.g. two separate Today rows both pinned to "Box Breathing"? Nothing in `R1`–`R9` forbids it, and each row still counts its own completions independently (`R2`), so this spine allows it; flag to Sofia if that reads as confusing rather than merely redundant.
