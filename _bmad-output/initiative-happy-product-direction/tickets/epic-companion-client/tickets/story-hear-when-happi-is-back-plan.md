---
title: 'Hear when Happi is back'
type: feature
ticket: '6'
created: '2026-12-05'
status: built
baseline_revision: 'f5716865'
route: oneshot
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context: ['_bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/tickets/story-hear-when-happi-is-back.md', 'src/components/lib/notification-reminders.ts']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Sending Happi on an Adventure starts a 30-minute trip with no reminder; the user has to remember to reopen the app to hear the Return Story. No code path schedules or cancels an Adventure notification today, and AD-C14 requires exactly one, through one shared place.

**Approach:** Add a new scheduler module (`src/domains/companion/data/adventureNotifications.ts`) that schedules one local `DATE`-trigger notification (fixed identifier, body "Happi is back with a story.", default `bestEffort` delivery) only when `Notifications.getPermissionsAsync()` already reports granted, and cancels it by that identifier. Call it from `useAdventureActions.ts`'s `send` (schedule), `skip` (cancel), and `arrive` (cancel) wrappers — the three places a `Result` already flows through per story 4's convention.

</frozen-after-approval>

## Implementation Notes

Oneshot: single new module plus three one-line call sites in an existing hook; no new dependency, no UI change, no `CompanionSource` contract change — the scheduler is a side effect wrapped around the existing `send`/`skip`/`arrive` actions, same layering `notificationScheduler.ts` already uses for onboarding's reminder (calls the OS API from a small dedicated module, never from the data/job layer).

- `useApplySnapshot.ts`'s shared `Apply` type returns only `Outcome`, not the `Result`'s snapshot, and it is shared with `useWardrobeActions.ts` (no reason to widen it for one caller). `useAdventureActions.ts` instead reads the snapshot `apply()` just wrote back out of the same React Query cache key (`useQueryClient().getQueryData([...SNAPSHOT_KEY, userId])`) to get `tripEndsAt` for `scheduleArrival`.
- `scheduleArrival`/`cancelArrival` use `Notifications.getPermissionsAsync()` directly, never `ensureNotificationPermissions()` — the ticket's Constraint section already named this (that helper always calls `requestPermissionsAsync()` when not granted, which would itself show a prompt).
- `scheduleArrival` cancels the fixed identifier before scheduling, so a resend never leaves two pending (belt-and-suspenders; iOS's own `add(request:)` already replaces by identifier).
- `skip`/`arrive` call `cancelArrival()` unconditionally (not only on `outcome === 'ok'`) — cancelling a non-existent identifier is a documented no-op, and this covers `not_met` the same way.

Files changed: `src/domains/companion/data/adventureNotifications.ts` (new, 18 lines), `src/domains/companion/data/useAdventureActions.ts` (+23/-4 lines).

## Plan Change Log

## Review Triage Log

Pass 1 (quick lens, 2026-12-05): 2 findings, both `medium`/`patch`.

- `useAdventureActions.ts`'s `skip`/`arrive` called `void cancelArrival()` instead of awaiting it — AC3 requires cancellation "before the call returns"; `void` let the wrapper's promise resolve before the OS cancel actually landed. Verdict: medium (directly violates a stated AC, though the real race window is small). Fixed: `await` instead of `void` in both, and in `send`'s `scheduleArrival` call for the same reason.
- Neither `scheduleArrival` nor `cancelArrival` caught a native-bridge rejection, and both were called fire-and-forget — an unhandled promise rejection on any native-call failure. Verdict: medium (low real likelihood — `cancelScheduledNotificationAsync` is documented to resolve even with nothing to cancel — but the existing `notification-reminders.ts` convention already wraps the same OS calls in `try {} catch {}`, so leaving it unwrapped was an inconsistency, not a deliberate choice). Fixed: wrapped both functions' bodies in `try {} catch {}`, matching that convention.

## Verification

**Commands:**
- `npx tsc --noEmit 2>&1 | grep -i companion` -- expected: no output
- `grep -rn "scheduleNotificationAsync\|cancelScheduledNotificationAsync" src/domains/companion` -- expected: only `adventureNotifications.ts`

**Manual checks (if no CLI):**
- Read the full diff against the ticket's 6 ACs: exact body copy, no duplicate schedule on resend, cancel on skip, cancel on arrive, no schedule/no prompt when permission isn't granted, single call site.
