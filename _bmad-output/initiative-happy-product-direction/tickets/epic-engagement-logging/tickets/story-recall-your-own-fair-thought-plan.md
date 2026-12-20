---
title: 'Recall your own fair thought'
type: 'feature'
ticket: '12'
created: '2026-12-04'
status: 'built'
baseline_revision: 'd0eae812f6a02f2086a3eb9027f5a141f0cb4c7c'
route: 'full'
route_source: 'auto'
risk: 'medium'
review: 'quick'
review_source: 'pinned'
lenses_ran: ['quick']
review_loop_iteration: 0
context: ['_bmad-output/initiative-happy-product-direction/architecture-engagement-logging/architecture-engagement-logging.md', '_bmad-output/initiative-happy-product-direction/ux-engagement-logging/mockups/key-trap-chips-and-stems.html']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** At the fair-thought step the person starts from a blank field and stems, though they have often written a fair version for the same trap before.

**Approach:** One repo read returns the newest earlier fair thought for the selected trap. The wizard shows it as a dated recall chip above the stems. The chip's link opens a why sheet with Open entry and Forget this.

## Boundaries & Constraints

**Always:** AD-20: one function in `src/domains/exercises/data` returns the newest entry with `entryRung` 3 and the same `trap`, skipping ids in the local exclusion set and skipping entries whose `selected_date` has a low or not-okay `bandForDay` (AD-18); that function owns the moods lookup for the candidates it checks. Forget adds the entry id to the exclusion set and changes nothing in Supabase. Recall never reads `coping_cards`. Recalled text is never an event property and no event is added here. The exclusion set is device-local, key `@happy/recall_exclusions_v1`, behind one adapter file in `src/domains/exercises/data` (AD-22); cleared storage means no exclusions. The chip is a full-width `sage-50` row with a 1px `sage-200` border, `rounded.lg`, no shadow: line one the person's own sentence (two lines at most), line two the date then "Why am I seeing this?" with a 44 pt hit area. Tapping the chip puts the sentence in the fair-thought field for editing. The why sheet is a bottom sheet with a title, one sentence naming the trap, the source entry quoted on a soft block with its date and trap, then two text actions in `sage-600`: Open entry and Forget this, no destructive colour. Open entry shows the source entry read-only through the existing `buildExerciseRoute('thought_catcher', { entryId, readOnly: true })`. Copy uses the existing `thoughtCatcher.recall.*` keys; the Open entry label is the one new key. The thoughtCatcher domain imports exercises, never the reverse.

**Never:** No editing of a past entry. No tone context or `_plain` variants (story 6.13). No analytics events (story 6.14). No change to step order, stems, the trap step, rung derivation, the saved card, the outbox or the draft. No new table, migration or dependency. No tests and no commit.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Earlier fair thought | Named trap, an earlier rung-3 entry with that trap on an ok day | Chip with the sentence and its date above the stems | None |
| Low-day source | The newest match was saved on a day whose latest check-in is low or not okay | Skipped; the next older eligible entry shows, else no chip | Moods read fails: no chip |
| Forget this | Person taps Forget this | Sheet closes, chip gone, entry id kept in the exclusion set, entry still in My Log | Storage write fails: chip still gone this sitting |
| Forgotten sentence | Its id is in the exclusion set | Never offered again; the next older match may show in a later sitting | None |
| No earlier fair thought | Trap has no rung-3 entry, or only rung-2 catches | No chip; stems only | None |
| Escape or no trap | Trap `not_sure`, `none` or unset | No chip and no read | None |
| This sitting's own row | The open sitting's row has the same trap | Never recalled | None |
| Offline or signed out | Read throws or no user id | No chip; the step works as today | Failure swallowed |
| Open entry | Person taps Open entry | The source entry opens read-only; going back returns to the fair step with the text kept | None |
| Field has text | Person already typed or picked a stem | Chip hidden | None |

</frozen-after-approval>

## Code Map

- `src/domains/exercises/data/prefs.ts` (new) -- `readRecallExclusions(): Promise<string[]>`, `forgetRecall(id)`; pattern of `gardenSeen.ts` (try/catch, `@happy/..._v1`). Story 6.13 adds tone here.
- `src/domains/exercises/data/moodBand.repo.ts` -- extract the `moods` select into exported `readMoodRows(userId, from: Date, to: Date): Promise<MoodRow[]>`; `queryBand` calls it. Behaviour unchanged.
- `src/domains/exercises/data/recall.repo.ts` (new) -- `readRecall(userId, trap, excluded: ReadonlySet<string>): Promise<RecallCandidate | null>`; `exercise_entries` select `id,selected_date,response` filtered `exercise_type=thought_catcher`, `status=completed`, `response->>trap`, order `selected_date` desc then `created_at` desc, limit 20; then `entryRung(...) === 3`, not excluded; one `readMoodRows` over the candidates' days; first candidate whose `bandForDay(rows, selected_date)` is not low or notOkay. Reuses `entryRung`, `localDay` (practice.ts), `bandForDay` (mood.ts).
- `src/domains/exercises/ui/containers/useRecall.ts` (new) -- `useRecall(trap, active, sittingId)` returns `{ recall, forget }`; `useQuery` key `['recall', userId, trap]`, enabled for the ten named traps only; reads exclusions plus `sittingId` then `readRecall`; `forget` writes the adapter and `setQueryData(key, null)`; builds the date label. Pattern of `useTrapPicks.ts`.
- `src/domains/thoughtCatcher/ui/presentation/components/RecallChip.tsx`, `RecallWhySheet.tsx` (new) -- JSX only; the sheet is a `Modal` like `CrisisSheet.tsx`.
- `ThoughtCatcherContainer.tsx:43-71,98-125,286-287` -- call `useRecall(draft.trap, step === 'balanced', entryId)`; sheet-open state; handlers: tap fills via the existing `onWrite('balanced', text)`, Open entry routes read-only, Forget calls `forget` and closes.
- `ThoughtCatcherView.tsx:82-100` -- in `writing('balanced')`, render the chip above the stems when `p.recall` is set and the field is empty; render the sheet.
- `src/locales/en/exercises.json:707-715` -- add `thoughtCatcher.recall.open`. Existing: `why`, `a11y`, `sheetTitle`, `sheetBody`, `sheetCaption`, `forget`.
- Do not change: `QuickReplies.tsx`, `rotation.ts`, `outbox.ts`, `pausedEntry.ts`, `SavedEntryCard.tsx`, the generic exercise flow, `useTrapPicks.ts`.

## Tasks & Acceptance

**Execution:**
- [x] `src/domains/exercises/data/prefs.ts` -- recall exclusion adapter
- [x] `src/domains/exercises/data/moodBand.repo.ts` -- extract `readMoodRows`, no behaviour change
- [x] `src/domains/exercises/data/recall.repo.ts` -- the one recall read with the trap, exclusion and Low-day rules
- [x] `src/domains/exercises/ui/containers/useRecall.ts` -- query and forget
- [x] `RecallChip.tsx`, `RecallWhySheet.tsx` -- chip and why sheet
- [x] `ThoughtCatcherContainer.tsx`, `ThoughtCatcherView.tsx`, `src/locales/en/exercises.json` -- wire chip, sheet, Open entry and the new key

**Acceptance Criteria:**
- Given an earlier fair thought for the selected trap on an ok day, when the fair-thought step opens with an empty field, then the chip shows that sentence with its date above the stems, and tapping it fills the field.
- Given the newest match was saved on a Low or Not-okay day, when the step opens, then that sentence is never shown.
- Given the why sheet is open, when Open entry is tapped, then the source entry opens read-only; when Forget this is tapped, then the chip is gone, the id is in `@happy/recall_exclusions_v1` and the entry is still in My Log.
- Given the person picked Not sure or None of these, when the wizard runs, then no recall read happens.
- Given the app builds, when `npx tsc --noEmit` runs, then no new error appears in touched files.
- Given the new code, when searched, then no event call, `posthog` or `coping_cards` reference appears in it.

## Implementation Notes

- Added beyond the Code Map: `src/domains/thoughtCatcher/ui/containers/useRecallSheet.ts` (recall state and handlers, moved out of the container to keep it under the 300-line cap) and the `thoughtCatcher.recall.close` key (labelled close on the why sheet).
- `useRecall` uses `staleTime: Infinity`, `gcTime: 0`, `retry: false`: one read per sitting, a Forget stays forgotten for it, a failed read shows no chip.
- Not checked on a device: Open entry closes the sheet and pushes the read-only route in one handler; iOS may drop a push issued while the Modal is dismissing. If it does, push from the Modal's `onDismiss`. The `.neq` on a JSON path was not run against the hosted project.
- The date label is day and month only, no year. `recall.*` keys exist in `en` only.

## Plan Change Log

## Review Triage Log

Pass 1 (quick lens, 2026-12-04): 0 high, 6 medium, 1 low. No loopback. 6 patched, 1 rejected.

| Finding | Verdict | Route | Evidence |
|---|---|---|---|
| `ThoughtCatcherContainer.tsx` is 303 lines, over the 300-line cap | medium | patch | `AGENTS.md:43` caps files at 300; the file was 290 and the recall wiring added 13. Recall state, handlers and the `useRecall` call move into a thoughtCatcher container hook. |
| Chip radius renders 12px, design says 18px | medium | patch | `DESIGN.md` `rounded.lg` is 18px and the mockup `.recall` is 18px; `global.css:112` makes Tailwind `rounded-lg` 12px. Chip uses `rounded-[18px]`. |
| Chip's tap target is the bare sentence, about 24pt | medium | patch | `RecallChip.tsx:218` `Pressable` has no min height; the Accessibility Floor needs 44pt. Gets `min-h-11 justify-center`. |
| Why sheet has no labelled way to close | medium | patch | Scrim is `accessible={false}`; the only labelled actions are Open entry (navigates) and Forget this (hides for good). `CrisisSheet` has a labelled X. Add one with a `thoughtCatcher.recall.close` key. |
| Date line does not wrap at large text sizes | medium | patch | `RecallChip.tsx:221` row is a non-wrapping `flex-row`; the Accessibility Floor says text wraps. Add `flex-wrap`. |
| 20-row limit applied before the rung-3 filter | medium | patch | Rung-2 catches carry `trap` too (the trap step writes the row), so 20 newer catches hide an older fair thought. Filter `response->>balancedThought` non-empty in the query. |
| Mood read can hit the 1000-row default on a very long window | low | rejected | The window spans only the days of at most 20 candidates, so it needs a year-wide spread with over 1000 check-ins; a real fix needs paging or a second query. |

## Design Notes

- Defaults chosen where the spines are silent, all reversible: recall is offered only for the ten named traps (a "Not sure" match would be an unrelated sentence); "newest" is by `selected_date` then `created_at`; the chip hides once the field has text, as examples do; after Forget the chip is gone for the sitting and the next older match may appear in a later one.
- The mockup labels the sheet action "Edit"; the epic's 2026-11-15 decision (open read-only, no past-entry editing) governs, so the action is Open entry.
- Candidate limit 20 is a ceiling: if every one is excluded or from a low day, no chip shows. Raise only if that bites.

```ts
export interface RecallCandidate { id: string; text: string; trap: TrapChoice; day: string } // day = selected_date
```

## Verification

**Commands:**
- `npx tsc --noEmit -p . 2>&1 | grep -E 'domains/(exercises|thoughtCatcher)'` -- expected: no output for touched files
- `grep -rn "posthog\|coping_cards" src/domains/exercises/data/recall.repo.ts src/domains/exercises/data/prefs.ts src/domains/exercises/ui/containers/useRecall.ts` -- expected: no output

**Manual checks (no device available):** the chip, Forget and Open entry flows on a thread with two earlier fair thoughts for one trap, one of them from a Low-day check-in.
