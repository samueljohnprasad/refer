---
tracker_id: ""
id: 1
type: story
title: "Finishing a check-in or exercise records one server-stamped completion"
parent: epic-companion-backend
covers: ["R1", "R2"]
after: []
assignee: ""
refined: true
hitl: true
risk: high
---

# Finishing a check-in or exercise records one server-stamped completion

## Description

Saving a mood check-in or finishing an exercise on a preview Supabase project writes exactly one completion. The database sets its kind, its source and its day key, and the day key comes from a zone only the database pins. Nothing pays yet; story 2 reads these completions.

Today the app writes completions itself (`practice_completions`, from Thought Catcher and the exercise flow) and can write the zone itself (`insight_time_contexts`, from Insights). Both writes stop here, because a completion the app can write is a completion the app can forge.

## Requirements

1. **Preview is separate from production** (B4)
   **Given** a person has created the preview Supabase project and pointed the `preview` build profile at it
   **When** this story's migrations are applied and a preview build saves a check-in
   **Then** the row appears in the preview project and production is unchanged
   **And** no migration from this story has been applied to production.

2. **A check-in writes one completion** (R1, AD-C2, AD-C17)
   **Given** a signed-in user on the preview project
   **When** the user saves a mood check-in
   **Then** `practice_completions` has one new row with kind `checkin`, source table `moods`, the mood's id as source id, and `acknowledged_at` and a day key set by the database
   **And** a mood row with no user writes no completion
   **And** the row holds no mood value, no text and no content, only ids, kind and times.

3. **A finished exercise writes one completion, an unfinished one writes none** (R1, AD-C2, AD-C17)
   **Given** a user starts an exercise, so an `exercise_entries` row exists with `completed_at` empty
   **When** the user steps through it without finishing, then finishes it (`completed_at` becomes set)
   **Then** no completion exists until the finish, and exactly one exists after it
   **And** its kind is `catch` for `thought_catcher`, `calm` for the five mindfulness exercises, and `practice` for the other nine, from a fixed map the caller cannot change.

4. **A repeat writes nothing more** (R1, AD-C2)
   **Given** a check-in or an exercise that already has its completion
   **When** the same source row is updated again or saved again
   **Then** the completion count for that source stays at one and the stored row is not rewritten.

5. **Only the database writes completions** (R1, B1)
   **Given** a signed-in user's own token
   **When** it inserts, updates or deletes a `practice_completions` row, or calls the acknowledge function
   **Then** each is refused, and the function is not exposed to the API
   **And** the user can still read their own completions and nobody else's.

6. **The day key is stamped once, at acknowledge** (R2, AD-C7)
   **Given** the pinned zone is Asia/Kolkata
   **When** completions are acknowledged at 23:50 and at 00:10 local time, and a check-in saved with a `selected_date` of last week is acknowledged today
   **Then** the first two carry consecutive day keys and the backdated check-in carries today's key
   **And** changing the pinned zone afterwards leaves every stored key as it was.

7. **The day key never goes backward** (R2, AD-C7)
   **Given** the last day key is D and the pinned zone then moves west so the local date reads D minus 1
   **When** a completion is acknowledged
   **Then** its key is D, not D minus 1, and it is never later than the UTC date plus one day
   **And** a user with no pinned zone yet gets the UTC date until one is pinned.

8. **The zone changes only through the database** (R2, B3)
   **Given** a signed-in user's own token
   **When** it writes `insight_time_contexts` directly
   **Then** the write is refused
   **And** the app's Insights code now sets the zone through the time-context owner's database function and the zone still pins as before
   **And** a second zone change within 7 days of the last changes nothing, and the first change within 7 days of the first pin applies from the next day key.

9. **Existing completions are kept and never pay later** (R1, constraint C5)
   **Given** a user with completions the app wrote before this story
   **When** the migrations apply
   **Then** every existing row is kept with its path, version, session and practice reference
   **And** each is given a kind, a day key and a legacy mark, so story 2 pays nothing for it.

10. **The app stops writing completions** (R1, B1)
    **Given** a build with this story
    **When** a person finishes Thought Catcher or any exercise
    **Then** the app inserts nothing into `practice_completions`
    **And** the starter path still reads one completion for the exercise just finished, with its session, path and version, so lesson-to-practice and the reflection hand-off work as before.

## Constraints

- Additive migrations only; nothing is dropped or rewritten (epic C5).
- The kind, source and day key are never taken from the caller (epic C1, C4).
- Applied only to the preview project; no production migration until B1 to B6 are done (epic C5).
- App edits are limited to removing the two completion writers and swapping the zone write for the database function.

## Boundaries

- Not here: the ledger, pay, caps, the kill switch, `companion_init` and the snapshot (story 2); Adventures, the Wardrobe and the catalog (stories 3 and 4); the journal, habit and lesson triggers (their owners); removing coin earning (story 5).
- Must not change: what `getLatestPracticeCompletion` and the Insights readers return today.
- Must not change: Thought Catcher's, the exercise flow's and the mood check-in's own save behaviour.

## References

- parent — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-backend/epic-companion-backend.md, Requirements R1, R2, Constraints C1, C4, C5
- architecture — _bmad-output/initiative-happy-product-direction/architecture-happi-growth-and-economy/architecture-happi-growth-and-economy.md (AD-C2, AD-C7, AD-C17; B1 to B4)
- code — supabase/migrations/20261015120000_practice_completions.sql, supabase/migrations/20261015200000_insight_observations.sql
- code — src/domains/practice/data/practiceCompletion.repo.ts, src/domains/insights/data/insightObservation.repo.ts, src/data/exerciseCategoryMap.ts

## Notes

- Decision: 2026-12-02 — Thought Catcher and every exercise share one table, `exercise_entries`, so its one trigger covers `catch`, `calm` and `practice`, and the epic's "check-in and practice only" widens to those four kinds. `thought_catcher` pays as `catch`, the five mindfulness exercises as `calm` (5), the nine others as `practice` (20) (criterion 3).
- Decision: 2026-12-02 — The trigger fires when `completed_at` first becomes set, on insert or on update, because an exercise entry is a draft row; AD-C2 says "after insert", which would pay at the start of an exercise. Winston amends the spine (criterion 3).
- Decision: 2026-12-02 — A user with no pinned zone gets UTC until one is pinned (criterion 7).
- Decision: 2026-12-02 — Existing completions are marked legacy and pay nothing later, so nobody is paid retroactively for past practice (criterion 9).
- Decision: 2026-12-02 — The starter path's context (`practice_session_id`, `path_id`, `path_version`, `practice_ref`) rides on nullable path columns of `exercise_entries`, set by the app when the exercise starts and copied by the trigger (criterion 10).
- Decision: 2026-12-02 — AD-C2 says completions are written only by the trigger and the live app upserts them from `ThoughtCatcherContainer` and `useExerciseFlowActions`; this story follows the spine, removes the app's writes, and takes the app edits (criterion 10).
