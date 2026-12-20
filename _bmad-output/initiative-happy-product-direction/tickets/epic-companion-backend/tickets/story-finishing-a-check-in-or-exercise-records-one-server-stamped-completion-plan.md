---
title: 'Finishing a check-in or exercise records one server-stamped completion'
type: feature
ticket: '1'
created: '2026-12-03'
status: in-review
baseline_revision: '6b21ee31dd2a53ab39bcd4b4a4e08967c728f362'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: ['quick']
review_loop_iteration: 1
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The app itself writes `practice_completions` (Thought Catcher, exercise flow) and the pinned Insights timezone (`insight_time_contexts`), so either is a value a client can forge. No completion carries a day key yet, so nothing can safely pay or show "n of m today" later.

**Approach:** Move both writes behind the database. One `AFTER INSERT OR UPDATE` trigger per activity table (`moods`, `exercise_entries`) calls a `SECURITY DEFINER` acknowledge function that derives `completion_kind` from a fixed map, stamps a monotonic day key via a new time-context function, and inserts idempotently. A new `SECURITY DEFINER` zone-set function replaces the app's direct upsert of `insight_time_contexts`, enforcing the 7-day cooldown. Direct client insert/update/delete on both tables is revoked. Existing `practice_completions` rows are backfilled with a kind, a day key and a `legacy` mark. Nothing pays yet (story 2).

## Boundaries & Constraints

**Always:** Additive migration only — no column dropped or renamed, no row rewritten. `completion_kind`/`source_table`/`source_id` never taken from the caller, only from the fixed map and `TG_TABLE_NAME`/`NEW.id`. `getLatestPracticeCompletion` and the Insights readers keep returning what they do today. Thought Catcher's, the exercise flow's and the mood check-in's own save calls are untouched — only the now-redundant acknowledge/zone-write call sites are removed or swapped.

**Never:** No ledger, pay, cap, kill switch, `companion_init` or snapshot (story 2). No Adventures/Wardrobe/catalog (3, 4). No journal/habit/lesson triggers (their own owners). No coin-earning removal (story 5). No production migration (B4 stays the human's own step).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Check-in save | insert into `moods` with `user_id` set | exactly one `practice_completions` row, kind `checkin`, source `moods`/row id, day key stamped | mood row with null `user_id`: trigger no-ops, no completion |
| Exercise finish | `exercise_entries.completed_at` goes from null to set (insert or update) | one completion, kind from `exercise_type` via the catch/calm/practice map | `completed_at` still null (in-progress steps): no completion |
| Re-save same source row | second update to an already-acknowledged `moods`/`exercise_entries` row | row count for that source stays 1, stored row untouched | `on conflict (source_table, source_id) do nothing` |
| Direct client write | authenticated user inserts/updates/deletes `practice_completions` via their own token | refused (permission denied) | revoked grant; function remains callable only by the trigger |
| Zone backdate | pinned zone moves west so local date reads D-1, then a completion acknowledges | day key stays D (never decreases), capped at UTC date + 1 | `user_day_key` takes `greatest(local_date, last_day_key)` |
| Zone change cooldown | user changes timezone twice within 7 days | second change is a no-op; first change within 7 days of first pin applies from the next key | zone-set function checks `now() - last_changed_at < interval '7 days'` |
| No pinned zone | user has no `insight_time_contexts` row yet | day key falls back to the UTC date | `user_day_key` treats a missing row as "no pin" |
| Legacy backfill | migration runs over existing `practice_completions` rows | each gets a kind (from its stored `source_kind`/`practice_ref`), a day key (from `completed_at` at UTC), `legacy = true` | never touches `path_id`/`path_version`/`practice_session_id`/`practice_ref` |

</frozen-after-approval>

## Code Map

- `supabase/migrations/20261015120000_practice_completions.sql` -- current schema: `unique(user_id, practice_session_id)`, no `source_table`/`day_key`/`acknowledged_at`/`legacy` columns, RLS allows the user's own insert/update. New migration adds columns, backfills, then revokes insert/update/delete and drops those two policies; keep the select policy.
- `supabase/migrations/20261015200000_insight_observations.sql` -- `insight_time_contexts(user_id pk, timezone, timezone_epoch, updated_at)`, no cooldown column. New migration adds `last_changed_at timestamptz`, revokes insert/update from `authenticated`.
- `database.types.ts` -- `exercise_entries` row has `completed_at` (nullable), `exercise_type`, `selected_date`, `status`; `moods` row has `user_id` (nullable), `selected_date` (nullable), `id` (bigint). Confirms trigger input shape; do not edit (generated).
- `src/data/exerciseCategoryMap.ts` -- 15 exercise ids across `cbt_core` (incl. `thought_catcher`), `mindfulness` (5), `anxiety` (3), `overthinking` (2). New `completion_kind` map per story Notes: `thought_catcher` -> `catch`, the 5 `mindfulness` ids -> `calm`, the other 9 -> `practice`. Mirror this exact id list inside the new SQL function (fixed map, not read from this TS file).
- `src/domains/practice/data/practiceCompletion.repo.ts` -- `acknowledgePracticeCompletion` (lines 55-81, direct upsert) is removed entirely; `getLatestPracticeCompletion` (26-40) stays, unchanged.
- `src/domains/thoughtCatcher/ui/containers/ThoughtCatcherContainer.tsx` -- `onTrap` (181-197) calls `acknowledgePracticeCompletion(...)`; remove that call and the now-unused import/ref guard.
- `src/screens/ExerciseFlowScreen/useExerciseFlowActions.ts` -- `handleSave` (108-156) calls `acknowledgePracticeCompletion` at 120-127; remove it. `handleNavigateDeeper` (177-216) never called it (pre-existing gap) -- the new trigger covers this path for free since it fires on the column, not the call site; note this in the PR, do not add a new call.
- `src/domains/insights/data/insightObservation.repo.ts` -- `getOrCreateTimeContext` (42-68) currently computes the epoch bump and upserts directly; replace its body with a `supabase.rpc('companion_set_time_context_zone', { p_timezone: timezone })` call, then `select` the row for the return shape. `projectCopingPathObservations` (70-117) is unchanged otherwise.
- `src/hooks/insights/useDeterministicInsight.ts` -- unchanged; confirms `timezone` is the device's `Intl` zone, passed on every call (so the new function must be idempotent/cheap to call often).
- `supabase/migrations/20261012120000_starter_path_progress.sql` -- house style reference for a hardened function (`security invoker`, `set search_path = public`, `p_`-prefixed args, explicit `grant execute`). The architecture spine requires `SECURITY DEFINER` for the acknowledge path specifically (AD-C2) -- follow the spine over this local precedent for the two new functions in this story, but keep the hardening idioms (`search_path`, explicit grants, `p_` args).

## Tasks & Acceptance

**Execution:**
- [ ] `supabase/migrations/20261203000000_practice_completion_triggers.sql` -- new additive migration: add columns (`source_table text`, `day_key date`, `acknowledged_at timestamptz`, `legacy boolean not null default true`) to `practice_completions`; backfill existing rows (`legacy = true`, `day_key` from `completed_at` at UTC, `source_table = null` since the pre-story rows have no activity-table origin); add partial unique index `(source_table, source_id) where source_table is not null`; revoke insert/update/delete from `authenticated`, drop the two write policies; add `last_changed_at timestamptz` to `insight_time_contexts`, revoke insert/update from `authenticated`; create `public.user_day_key(p_user_id uuid, p_at timestamptz)` (AD-C7 formula: `greatest(local_date(p_at, pinned_zone), last stored day_key)`, capped at UTC date + 1, UTC fallback when unpinned); create `public.companion_set_time_context_zone(p_timezone text)` `security definer`, `set search_path = public`, 7-day cooldown per the matrix, `grant execute to authenticated`; create `public.practice_acknowledge_v1(p_source_table text, p_source_id text, p_user_id uuid, p_completed_at timestamptz, p_exercise_type text default null)` `security definer`, fixed kind map (`moods` -> `checkin`; `exercise_entries` by `p_exercise_type` -> `catch`/`calm`/`practice`), inserts with `on conflict (source_table, source_id) do nothing`, not granted to `authenticated`/`anon`; create the two trigger functions + `after insert or update` triggers on `moods` and `exercise_entries` (guard: only fire when `user_id`/`completed_at` is non-null and, on update, changed).
- [ ] `src/domains/practice/data/practiceCompletion.repo.ts` -- remove `acknowledgePracticeCompletion` and its input type -- app no longer writes completions.
- [ ] `src/domains/thoughtCatcher/ui/containers/ThoughtCatcherContainer.tsx` -- remove the `acknowledgePracticeCompletion` call, its guard ref and now-unused imports/params.
- [ ] `src/screens/ExerciseFlowScreen/useExerciseFlowActions.ts` -- remove the `acknowledgePracticeCompletion` call in `handleSave` and now-unused imports/params.
- [ ] `src/domains/insights/data/insightObservation.repo.ts` -- replace `getOrCreateTimeContext`'s direct upsert with the `companion_set_time_context_zone` RPC call, keeping its return shape.

**Acceptance Criteria:** the 10 Given/When/Then criteria in the story file, verbatim -- each is covered by a task above or the I/O matrix.

## Implementation Notes

- Subagent implemented the migration, all 5 app-file edits, and verified `npx tsc --noEmit` / `npx oxlint` clean (no new errors/warnings; counts match pre-existing baseline). `supabase start && supabase db reset` could not run in this sandbox: the CLI fails before reaching Docker (`EPERM` on `~/.supabase`), and a standalone local Postgres also fails to boot (`shmget: Operation not permitted`, SysV shared memory blocked). Also noted: `moods`/`exercise_entries` predate this repo's tracked migrations (base schema lives in the linked Supabase project, not in `supabase/migrations/`).
- Diff-reviewed by hand against the I/O matrix (step-03's Matrix Test Audit) and found two real gaps, both fixed directly in `supabase/migrations/20261203000000_practice_completion_triggers.sql`:
  1. `companion_set_time_context_zone` set `last_changed_at = now()` at the *pin* (insert), so the cooldown check then blocked the very first zone change if it fell within 7 days of pinning — exactly backwards from criterion 8 ("the first change within 7 days of the first pin applies"). Fixed: `last_changed_at` stays `null` at pin; the cooldown check only applies once a real change has happened.
  2. The backfill left legacy rows' `completion_kind` at the old `'submitted'` value, not a member of the new `{checkin, journal, catch, practice, calm, habit, lesson}` enum, though criterion 9 says each legacy row "is given a kind". Fixed: legacy rows get `completion_kind = 'practice'` (a cosmetic bucket — `legacy=true` already excludes them from pay, so no payment-correctness impact; per-row exercise type isn't reliably recoverable from stored data for a more precise backfill).
- Round 2 (2026-12-04): closed findings 2 and 3 as in the Plan Change Log. Also fixed two defects found re-reading the SQL: the exercise update trigger fired on every re-save of a completed entry (the client resets `completed_at` each time) and re-ran `user_day_key`'s write -- now `OLD.completed_at is null and NEW.completed_at is not null`; and the day key and stored `completed_at` came from the client-set `completed_at` -- now `user_day_key(now())` and `least(completed_at, now())`. The insert uses bare `on conflict do nothing` so a duplicate `(user_id, practice_session_id)` can never roll back a person's save. `tsc` shows 0 errors in touched files (315 baseline); `oxlint` only the existing complexity warnings. Path labels are client-claimed and feed Insights and the starter path only, never kind, day key or pay. Round 2 has not had a second review lens.
- Remaining risk: the migration's SQL has been hand-verified against the schema in `database.types.ts` and the existing migrations, but has not been executed against a live Postgres. Applying it to the preview project and running the plan's three manual checks is the one verification step still outside this session.

## Plan Change Log

2026-12-04 -- Review findings 2 and 3 (bad_plan) closed without touching the frozen block: the path-context gap is already decided in the story (Decision 2026-12-02, criterion 10), so the Code Map and Tasks catch up to it rather than renegotiate intent. Added: nullable `practice_session_id`, `path_id`, `path_version`, `practice_source`, `practice_id` on `exercise_entries` (migration); `practice_acknowledge_v1` takes them and copies them to the completion (`practice_ref` falls back to `{exercise_entries, exercise_type}` when absent); app carries them as `ExerciseSavePayload.practice` (`src/domains/practice/model/practiceContext.ts` builds it from the launch params; `useExerciseFlow`, `ExerciseFlowRunner`, `ThoughtCatcherContainer`, `useExerciseMutation` thread it). `getLatestPracticeCompletion` now reads only rows with a `path_id` (the population the app wrote before) and returns `practice_ref.id` as `source_id`, so Jump Back In and `projectCopingPathObservations` see what they saw before.

## Review Triage Log

Quick lens (agent `ae23b605a1df92ec5`), 6 findings, all verified by hand against the current diff:

| # | Finding | Verdict | Route | Disposition |
|---|---------|---------|-------|-------------|
| 1 | `isPracticeCompletion` gates on `completion_kind === "submitted"`, a value the trigger never writes -- every new row fails the guard and `getLatestPracticeCompletion` returns `null` forever | high | patch | Fixed: `practiceCompletion.repo.ts` now checks membership in the real 7-value kind set instead of the old literal. |
| 2 | Story's own 2026-12-02 decision requires `path_id`/`path_version`/`practice_session_id`/`practice_ref` to ride on nullable path columns of `exercise_entries`, set by the app and copied by the trigger (criterion 10) -- plan's Code Map/Tasks never added those columns or that copy | high | bad_plan | Not patched. Frozen Boundaries/Matrix never captured this; fixing it means new `exercise_entries` columns and a trigger change, which is a frozen-section change only a human can approve. Raised to the user below instead of looped silently. Closed 2026-12-04: story Decision 2026-12-02 already approves it -- see Plan Change Log; implemented. |
| 3 | `ExercisesScreen.tsx`'s Jump Back In matches `completion?.source_id` against `exercise.type` -- `source_id` is now the `exercise_entries` row's own UUID, never a catalog type string, so the match can never resolve; also `getLatestPracticeCompletion` can now return a `moods` (`checkin`) row ahead of the last exercise, which has no exercise identity at all | high | bad_plan | Same root cause as #2 (no exercise-type/session data survives into the row consumers can read); real fix depends on #2's resolution, not a standalone patch. Closed 2026-12-04: fixed with #2 (repo reads `path_id` rows and returns `practice_ref.id`). |
| 4 | `insight_time_contexts` migration revoked `insert, update` from `authenticated` but not `delete`; original policy was `FOR ALL`, so a signed-in user could still delete their own row directly -- criterion 8 says the write is refused with no delete carve-out | medium | patch | Fixed: migration now revokes `insert, update, delete`. |
| 5 | `getOrCreateTimeContext` discarded the row `companion_set_time_context_zone` already returned, then re-queried the same row | low | patch | Fixed: uses the RPC's own return value, one round trip. Dropped the now-unused `userId` param. |
| 6 | All 5 new functions are `SECURITY DEFINER`, not only the 2 the Code Map scoped it to | low | false | Not a defect: the 2 trigger wrapper functions must be definer to insert into `practice_completions` now that `authenticated` has no grant on it, and `user_day_key` being definer vs. invoker is immaterial here since it's only ever reached from inside another definer function's context. No change made. |

## Design Notes

`source_table`/`day_key`/`acknowledged_at`/`legacy` are new, nullable-or-defaulted columns, not a rename of `source_kind`/`source_id` (those stay as `practice_ref`'s own source, untouched, since existing rows and `getLatestPracticeCompletion` read them as-is). The new partial unique index is scoped to `source_table is not null` so it never collides with legacy rows (`source_table` null) or with itself before backfill.

`user_day_key` needs its own small persistence: store `last_day_key date` per user (on `insight_time_contexts`, since that is already the one-row-per-user zone table) so "never goes backward" holds across calls with no other story's table to lean on yet; this is the smallest additive piece that satisfies criteria 6/7 without inventing a second table story 2 would have to merge.

Two SQL trigger wrapper functions (one per activity table) exist only to read each table's own columns (`exercise_entries.exercise_type` has no equivalent on `moods`) before calling the one shared `practice_acknowledge_v1`; this keeps the kind-derivation map in exactly one place per AD-C17.

## Verification

**Commands:**
- `npx tsc --noEmit` -- expected: no new type errors from the repo/container/hook edits.
- `npx oxlint src/domains/practice src/domains/thoughtCatcher src/screens/ExerciseFlowScreen src/domains/insights` -- expected: clean.
- `supabase start && supabase db reset` -- expected: all migrations apply cleanly on the local stack, including the new one, seed data included.

**Manual checks (if no CLI):**
- Against the local stack: insert a `moods` row for a test user, confirm one `practice_completions` row appears with `completion_kind = 'checkin'`, `source_table = 'moods'`, a `day_key`, and `acknowledged_at` set; re-run the same insert's update and confirm the count stays 1.
- Attempt an insert into `practice_completions` using the anon/authenticated role directly (not through the trigger) and confirm it is refused.
- Call `companion_set_time_context_zone` twice within 7 days with different zones and confirm the second is a no-op (row unchanged).
