---
title: 'Logging events from one module'
type: 'feature'
ticket: '14'
created: '2026-12-04'
status: 'built'
baseline_revision: '19da199d13462b1772df34971df7af2e1a13976c'
route: 'full'
route_source: 'auto'
risk: 'low'
review: 'quick'
review_source: 'pinned'
lenses_ran: ['quick']
review_loop_iteration: 0
context: ['_bmad-output/initiative-happy-product-direction/architecture-engagement-logging/architecture-engagement-logging.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** No call site in the ask, wizard, saved-card, recall or tone paths sends analytics today — the ask bubble, the step-up offer, a saved sitting, the recall chip and the tone card all go unmeasured, and nothing stops a future call site from calling `posthog.capture` directly with free text.

**Approach:** One module, `src/domains/exercises/data/loggingEvents.ts`, with one typed function per event; every call site in those five paths calls a function from it, never `posthog` directly. `entry_saved` fires once per sitting, guarded the same way `useHomeAsk.ts` already guards `markAskShown` — a `useRef` keyed by the id that changes across occurrences.

## Boundaries & Constraints

**Always:** AD-24: events are functions in `loggingEvents.ts`; call sites never call `posthog.capture` themselves; every property is an enum, number, boolean or id, never free text. `entry_saved` fires exactly once per sitting, when the saved card actually has something to show (`step === 'summary' && variant !== null` in `ThoughtCatcherContainer.tsx`, not merely `step === 'summary'`), carrying the entry id, final rung (2 standard/caught from `draft.checked ? 3 : 2`, matching the existing `variant` computation — no `entryRung()` round-trip), trap choice, the hard-entry flag, and sync state (`'synced' | 'queued'`); the rung-2 write inside `onTrap` emits nothing.

**Never:** No rung 4 (Thought Reframing already has its own `exercise_completed` capture in `useExerciseFlowActions.ts`, a separate screen this story does not touch). No rung-1 event (a mood-only day has no sitting, so no call site here ever reaches it). No `ask_tapped`, `rung_completed`, `rung_abandoned`, `reaction_shown`, `show_happi_toggled`, `garden_growth_seen`, or `flow_step_viewed` — the research doc names them but AD-24 and the ticket's own scope name only `entry_saved` plus one function per `ask`, `step-up`, `rung`, `recall` and `tone`; adding the rest is a later entry's call, not this one's. No `tone_changed` on "Keep it as it is" (nothing changed). No change to `resolveHomeAsk.ts`, the wizard's steps, or any existing save/mutation logic. No tests, dependency, or commit.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Stepped-up sitting | Catch, then "write", then a fair thought saved | Exactly one `entry_saved`, rung 3, no rung-2 event fired in between | None |
| Catch-only sitting | Trap answered, "that's enough for today" | Exactly one `entry_saved`, rung 2 | None |
| Re-entering summary | Person goes back from summary and returns to it in the same sitting (same `entryId`) | `entry_saved` still fires only once for that `entryId` | None |
| Ask bubble shown | `resolveHomeAsk` returns an `ask` bubble | One `ask_shown` per local day, same gate as `markAskShown` | None |
| Step-up row shown then answered | Person reaches the step-up step, then picks write or stop | One `step_up_offered`, then one `step_up_chosen` with the pick | None |
| Recall chip shown then forgotten | Chip renders on the `balanced` step, person taps Forget | One `recall_shown`, one `recall_forgotten` | None |
| Tone card shown then a tone picked | `ask.toneCard` true, person taps Gentle or Plain | One `tone_offered`, one `tone_changed` with the picked tone; tapping Keep fires neither | None |
| No event carries text | Any of the above | Every property is an enum, number, boolean or id — never the thought, the fair thought, or any typed text | None |

</frozen-after-approval>

## Code Map

- `src/domains/exercises/data/loggingEvents.ts` (new) -- `import { posthog } from '@/src/config/posthog'` (the standalone-function pattern already used by `useRetentionTracker.ts`, not the `usePostHog()` hook form, since these are plain `.ts` functions). One function per event: `askShown(window)`, `stepUpOffered()`, `stepUpChosen(choice)`, `rungStarted(rung)`, `recallShown()`, `recallForgotten()`, `toneOffered()`, `toneChanged(tone)`, `entrySaved({ entryId, rung, trap, hard, sync })`. Each calls `posthog?.capture('<event_name>', { ...typed props })`; no function takes a string the caller didn't already type as an enum.
- `src/domains/home/ui/containers/useHomeAsk.ts` -- in the existing `markedToday` effect (lines ~97-102, the same gate used for `markAskShown`), also call `askShown(ask.bubble.window)`. Add a second, identically-shaped `useRef<string | null>(null)` guard for the tone card (`ask.toneCard`, keyed by `local.today`) that calls `toneOffered()` once per day it is due.
- `src/domains/home/ui/containers/HomeContainer.tsx` -- inside the existing `onPick` callback on `<ToneCard>` (where `setTone(picked)` is called), also call `toneChanged(picked)`. `onKeep` stays untouched.
- `src/domains/thoughtCatcher/ui/containers/ThoughtCatcherContainer.tsx` -- new `useRef<string | null>(null)` guards keyed by `entryId`, one per event, mirroring `useHomeAsk.ts`'s pattern: (a) when `step === 'thought'` is first reached for this `entryId`, call `rungStarted(2)`; (b) when `step === 'stepUp'` is first reached, call `stepUpOffered()`; (c) inside `onStepUp`, call `stepUpChosen(choice)` and, when `choice === 'write'`, also `rungStarted(3)` (the `balanced` step is the rung-3 attempt); (d) the `entry_saved` guard: when `step === 'summary' && variant !== null` becomes true for this `entryId`, call `entrySaved({ entryId, rung: draft.checked ? 3 : 2, trap: draft.trap, hard, sync })`.
- `src/domains/thoughtCatcher/ui/containers/useRecallSheet.ts` -- a `useRef<string | null>(null)` guard keyed by the recalled entry's id (from `p.recall`), calling `recallShown()` the first time the chip's render condition is true; `onRecallForget` also calls `recallForgotten()` before its existing `forget()` call.
- Reuse, do not change: `resolveHomeAsk.ts`, `isHardEntry`, `entryRung`/`Rung` in `practice.ts`, `src/config/posthog.ts`, every mutation/persist path in `ThoughtCatcherContainer.tsx`.

## Tasks & Acceptance

**Execution:**
- [x] `loggingEvents.ts` -- the nine typed event functions
- [x] `useHomeAsk.ts` -- `askShown`, `toneOffered`, each with its own one-shot guard
- [x] `HomeContainer.tsx` -- `toneChanged` on an actual pick
- [x] `ThoughtCatcherContainer.tsx` -- `rungStarted`, `stepUpOffered`, `stepUpChosen`, `entrySaved`, each with its own one-shot guard keyed by `entryId`
- [x] `useRecallSheet.ts` -- `recallShown`, `recallForgotten` (fixed during review to check `fieldEmpty`, matching the chip's own render condition)

**Acceptance Criteria:**
- Given a stepped-up sitting (catch, write, save), when the saved card shows, then exactly one `entry_saved` fires with rung 3, and no event fired on the rung-2 write.
- Given any new call site this story adds, when searched, then none calls `posthog.capture` directly — every call goes through `loggingEvents.ts`.
- Given the app builds, when `npx tsc --noEmit` runs, then no new error appears in touched files.

## Implementation Notes

`useRecallSheet` gained a `fieldEmpty: boolean` parameter (the container passes `!draft.balanced.trim()`) so `recallShown()` only fires when the chip's actual render condition is met, not merely when a candidate exists — a resumed paused sitting can restore non-empty text onto the `balanced` step, which the original guard missed.

Not run on a device; not captured through a real PostHog dev console. Verified by inspection and `tsc` only.

## Plan Change Log

## Review Triage Log

Pass 1 (quick lens, 2026-12-04): 0 high, 1 medium, 0 low, 1 false. No loopback. 1 patched.

| Finding | Verdict | Route | Evidence |
|---|---|---|---|
| `useRecallSheet.ts`'s `recallShown` guard fires on `active && recall` alone, but the chip only actually renders when `ThoughtCatcherView.tsx:110` also requires `!value.trim()` (`draft.balanced` empty); resuming a paused sitting restores non-empty `balanced` text directly onto `step: 'balanced'` (`ThoughtCatcherContainer.tsx` resume branch), so `recallShown()` fires with no chip ever shown | medium | patch | Confirmed resume sets `setDraft({ ...freshDraft(), ..., balanced: paused.text })` then `setStep('balanced')` in one synchronous branch, with `paused.text` the very text the person was writing (non-empty in the normal resume case) — the guard has no visibility into that value, so it over-fires exactly where the chip is hidden. |
| `ThoughtCatcherContainer.tsx`'s `savedLogged` guard adds `sync !== 'pending'`, not present in the frozen Boundaries' literal condition (`step === 'summary' && variant !== null`) | false | — | Traced both scenarios (catch-only, stepped-up): `sync` is never `'pending'` by the time `step` reaches `'summary'` in either path, so the extra clause never changes which render fires `entrySaved`. It exists only so `EntrySaved.sync` (`'synced' \| 'queued'`) type-checks against the container's three-state `sync`; a verified no-op guard, not a defect. |

## Design Notes

- `rung` for `entry_saved` is computed the same way `variant` already is (`draft.checked ? 3 : 2`), not via `entryRung()` against the saved row — avoids a payload round-trip for a value the container already knows at the moment it fires.
- Each one-shot guard is its own small `useRef`, not one shared "already logged" set — matches `useHomeAsk.ts`'s existing `markedToday` precedent exactly rather than inventing a new bookkeeping abstraction for five events.
- `rungStarted` fires on reaching a step, not on completing one, since AD-24 already owns "completed" via `entry_saved`; a second "completed" event would duplicate it.

## Verification

**Commands:**
- `npx tsc --noEmit -p . 2>&1 | grep -E 'domains/(home|exercises|thoughtCatcher)'` -- expected: no output for touched files
- `grep -rn "posthog" src/domains/home src/domains/thoughtCatcher src/domains/exercises/data/loggingEvents.ts` -- expected: the only `posthog` references outside `loggingEvents.ts` are none; every capture lives in that one file

**Manual checks (no device available):** a captured session (dev console, since PostHog is disabled in `__DEV__`) of one stepped-up sitting shows one `entry_saved` with `rung: 3`; a catch-only sitting shows `rung: 2`; going back to summary and forward again does not re-fire `entry_saved`; the ask bubble, step-up row, recall chip and tone card each log once per occurrence with no text properties.
