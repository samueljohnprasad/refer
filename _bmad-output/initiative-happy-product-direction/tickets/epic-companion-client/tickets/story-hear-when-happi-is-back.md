---
id: 6
type: story
title: "Hear when Happi is back"
parent: epic-companion-client
covers: [R17]
after: [4]
refined: true
hitl: false
risk: medium
---

# Hear when Happi is back

## Description

Sending Happi schedules one local notification for the trip's end through a new shared Adventure-notification scheduler, built first inside this story. The scheduler is the one place that schedules or cancels this notification; it respects the device's existing notification permission, is cancelled whenever the trip ends early or is acknowledged, and never says "Happi is waiting".

## Requirements

1. Given Energy is full and notification permission is already granted, When `send()` succeeds, Then exactly one local notification is scheduled with a `DATE` trigger at the Result's `tripEndsAt`, body "Happi is back with a story." (AD-C14), and it never contains "waiting".
2. Given a notification is already pending for the in-flight Adventure, When `send()` runs again (a lost-response retry), Then there is still exactly one pending Adventure notification afterward, never two.
3. Given a notification is pending, When `skip()` is called (SOS), Then the pending Adventure notification is cancelled before the call returns.
4. Given a notification is pending (the trip ended on its own and the user has not yet opened it), When `arrive()` is called, Then the pending Adventure notification is cancelled; calling it again, or with none pending, is a no-op.
5. Given notification permission is not granted, When `send()` succeeds, Then phase still advances to Away as normal, no notification is scheduled, and no permission prompt is shown (permission is asked only through the existing onboarding step, never re-asked here).
## Constraints

- Always: schedule and cancel the Adventure notification only through one new scheduler module in `src/domains/companion/data/`; call it from `useAdventureActions.ts`'s `send`/`skip`/`arrive` wrappers (the three places a `Result` already flows through). Verify by grep: no other file calls `Notifications.scheduleNotificationAsync`/`cancelScheduledNotificationAsync` for this feature.
- Always: check permission with `Notifications.getPermissionsAsync()` directly — never `ensureNotificationPermissions()` from `src/components/lib/notification-reminders.ts`, which always calls `requestPermissionsAsync()` when not yet granted and would itself trigger the prompt AC5 forbids. No new dependency (epic C7).
- Always: default `bestEffort` delivery; never declare `USE_EXACT_ALARM` or request `SCHEDULE_EXACT_ALARM` (AD-C14).
- Never: touch the app's 3 pre-existing, already-overriding `setNotificationHandler` call sites (`app/_layout.tsx`, `src/utils/habitNotifications.ts`, `src/hooks/useStreakSaverNotification.ts`) or the separate per-habit reminder system (`(settings)/reminders.tsx`, `notification-reminders.ts`'s `RemindersConfig`) — unifying those is a separate gap the architecture doc already flags, not this story.
- Never: change `adventureJobs.ts`'s phase, pay, or day-rollover logic (stories 4/5, already shipped) — this story only adds scheduling around the existing `send`/`skip`/`arrive` actions.

## Boundaries

Not here:
- Unifying the app's 3 competing notification handlers into one.
- AD-C14's 64-pending-request cap and `notification_skipped_limit` telemetry — this feature only ever holds at most 1 pending request. The app's 3 other existing scheduling sites (per-slot daily reminders, habit, streak-saver) share the same OS-wide 64-slot pool and aren't coordinated with this one or each other, but AD-C14 already treats a missing/dropped notification as a no-op with no other effect, so a dropped Adventure notification is a quiet miss, not a correctness bug; a future app-wide shared scheduler covering every notification source would need the real count.
- Deep-link navigation when the notification is tapped — it opens the app through the existing default OS behavior only.

Must not change: `EnergyAdventureCard.tsx`'s existing Charging/Ready/Away/Back/Returned rendering and `ReturnStoryOverlay`/`TrailMap` (stories 4/5).

## References

- parent — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/epic-companion-client.md, R17
- prd — _bmad-output/initiative-happy-product-direction/prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md, §6
- architecture — _bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md (Spine impact and deferred)
- architecture — _bmad-output/initiative-happy-product-direction/architecture-happi-growth-and-economy/architecture-happi-growth-and-economy.md (AD-C14)
- src/components/lib/notification-reminders.ts
- src/domains/companion/data/useAdventureActions.ts
- src/domains/companion/data/adventureJobs.ts
- app/_layout.tsx

## Notes

- Correction: the architecture reference's path was missing its `tickets/` segment (`.../epic-companion-client/arch-epic-companion-client/...` doesn't exist); fixed to `.../tickets/epic-companion-client/arch-epic-companion-client/...`, matching stories 4 and 5's own already-correct citation.
- Decision: 2026-12-05 (user) — "reminder opt-in" means the device's existing notification permission grant (`ensureNotificationPermissions()`), checked but never re-prompted; not the auth-gated Supabase `push_enabled` toggle, which is unrelated to the local-fake build.
- Assumption: the notification's identifier is a fixed singleton (e.g. `'adventure-trip'`), not `adventure:<adventure_id>` as the architecture doc's RPC-shaped contract names it — `localSource` has no stable per-Adventure id and only ever tracks one in-flight Adventure, same kind of simplification story 5's no-arg `storySeen()` already made.
- Flag: `src/domains/companion/data/localSource.ts` is at 252 of its 300-line cap (C7) after stories 4/5's extractions; this story's own new code belongs in the new scheduler module and `useAdventureActions.ts`, not added there.
