---
title: 'The daily ask bubble'
type: 'feature'
ticket: '11'
created: '2026-12-04'
status: 'built'
baseline_revision: 'd21b29742eb9b5086307075de0b3f1bdcb6dcf58'
route: 'oneshot'
route_source: 'auto'
risk: 'medium'
review: 'quick'
review_source: 'pinned'
lenses_ran: ['quick']
review_loop_iteration: 0
context: ['_bmad-output/initiative-happy-product-direction/architecture-engagement-logging/architecture-engagement-logging.md', '_bmad-output/initiative-happy-product-direction/ux-engagement-logging/EXPERIENCE.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** `resolveHomeAsk`'s M6 branch already returns `{ kind: 'ask', window }` under the right conditions, but `useHomeAsk` hardcodes `askShownDate: null` and nothing picks a line or marks it shown, so the ask bubble can never appear and would never close for the day if it did.

**Approach:** Add `pickAskLine(installDay)` (AD-21: fixed line for days 1–5, no-repeat rotation over the 4-line pool from day 6), read the real `askShownDate` from `homePrefs`, write it back once the bubble is actually due, and render the picked `home:ask.<window>.<n>` string through Home's existing optional `say` prop (added in story 6.17) — no new bubble UI.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Day 2, morning, not yet shown today | `installDay` 2, window `morning`, `askShownDate` not today | `say` = `ask.morning.1` (fixed line); `askShownDate` becomes today | None |
| Day 2, opened again same day | Same day, `askShownDate` already today | Resolver's M6 check (`askShownDate !== today`) already makes `bubble` null; no `say` | None |
| Day 6–9, four opens on different days | `installDay` 6,7,8,9 | `pickAskLine` returns 1,2,3,4 in turn — three consecutive days always differ | None |
| Thought saved today, or paused draft, or night, or Bad/Terrible chip | M3/M2/M1/M4 wins in `resolveHomeAsk` | `bubble` is `null`; no ask line is picked or marked shown | None |
| `homePrefs` read fails | `readHomePrefs()` throws | Caught by its own try/catch (returns defaults); `askShownDate` reads as `null`, so the gate still works, never crashes | Swallowed in `homePrefs.ts` already |

</frozen-after-approval>

## Implementation Notes

Oneshot: three files, well under 100 lines, mechanical wiring of an already-built resolver branch onto an already-built optional bubble prop — no new UI, no new domain concept beyond one small arithmetic function matching the existing `pickStems`/`pickExample` style.

The review patch (below) replaced a `setLocal` write-back with a `useRef` guard: `local.askShownDate` stays the value read from storage for the whole session, so it keeps feeding `resolveHomeAsk` the pre-write state and the bubble stays up once shown; `markAskShown` still persists to storage for the next focus.

Not run on a device. Not checked: the four-line rotation across real days 6-9, the fixed line on day 2, and silence at night, with a paused draft, after a thought saved today, or after a Bad/Terrible chip — all by inspection of `resolveHomeAsk`'s existing precedence, unchanged by this story.

## Plan Change Log

## Review Triage Log

Pass 1 (quick lens, 2026-12-04): 0 high, 1 medium, 0 low. No loopback. 1 patched.

| Finding | Verdict | Route | Evidence |
|---|---|---|---|
| The mark-shown effect fed its own write-back into `local`, which feeds `ask` via `useMemo`, so the bubble nulled itself out the same render it appeared | medium | patch | `useHomeAsk.ts` (pre-patch) called `setLocal` with `askShownDate: local.today`; `resolveHomeAsk`'s M6 gate (`askShownDate !== today`) then read that new value next render and returned `bubble: null`, so `say` flipped back to `undefined` before the person could read it. Replaced with a `useRef` guard that persists to storage via `markAskShown` without touching `local`, so the bubble stays up for the rest of this session and the storage write still silences it on the next focus. |

## Verification

**Commands:**
- `npx tsc --noEmit -p . 2>&1 | grep -E 'domains/home'` -- expected: no output for touched files

**Manual checks (no device available):** Home on day 2 of a fresh install shows the fixed morning line once, not again later that day; days 6–9 show four different lines; no line appears at night, with a paused draft, after a thought saved today, or after a Bad/Terrible chip.
