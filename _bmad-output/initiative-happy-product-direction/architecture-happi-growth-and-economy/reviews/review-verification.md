# Verification review: Happi Growth, Adventures and Bamboo spine

Reviewer: independent verification pass. Date of checks: 2026-11-28. Method: re-fetched primary sources, queried the npm registry, read the installed `node_modules` source and the repo (package.json, app.json, supabase/migrations, src), without reading the notes' conclusions first.

Files reviewed:
- Spine: `architecture-happi-growth-and-economy.md`
- Human doc: `architecture-happi-growth-and-economy.html` (Research section E1 to E24)
- Notes: `research-platform-facts.md`, `research-companion-mechanics.md`, `research-economy-patterns.md`, `.memlog.md`

## Verdict

The version pins, the notification and platform claims and the Apple and Google policy claims hold up against primary sources. The spine is not blind assertion. Four things are not fully reality-checked: the payout source (`practice_completions` has no completion event and is client-forgeable), the SECURITY DEFINER hardening, one mis-cited Finch claim (E2), and the Android delivery model behind AD-C13. None blocks the design; each needs a line in the spine.

## A. The six load-bearing claims, re-checked independently

| # | Claim | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Stack table: Expo ^58.0.24, RN 0.88.1, React 19.3.0, Expo Router ~58.0.31, expo-notifications ~58.1.9, expo-localization ~58.0.5, AsyncStorage 2.2.0 | CONFIRMED | package.json declares them. Installed: expo 58.0.25, RN 0.88.1, react 19.3.0, router 58.0.31, notifications 58.1.9. Expo's own pinned set (`expo@58.0.25/bundledNativeModules.json`) lists exactly react-native 0.88.1, react 19.3.0, expo-notifications ~58.1.9, expo-router ~58.0.31, expo-localization ~58.0.5, AsyncStorage 2.2.0, so the table equals the SDK 58 bundle. npm latest: expo 58.1.0, expo-notifications 58.1.10 (one patch ahead, docs recommend ~58.1.10), RN 0.88.1. SDK 58 date 2026-10-15 and RN 0.88 confirmed. https://expo.dev/changelog/sdk-58 , https://unpkg.com/expo@58.0.25/bundledNativeModules.json , https://registry.npmjs.org/expo/latest |
| 1b | Parent's Expo 56 / RN 0.85 pins are stale and RN 0.85 is outside support | CONFIRMED (notes had this as derived only) | reactnative.dev release table: 0.85.x Unsupported, 0.86.x End of Cycle, 0.87.x and 0.88.x Active. https://reactnative.dev/docs/releases |
| 2 | iOS holds at most 64 pending local notification requests per app | CONFIRMED, single source | Apple Staff, Jan 2026: "there is a limit of 64 ... simultaneous notification requests ... pending at one time per app ... no way around it." https://developer.apple.com/forums/thread/811171 . No Apple documentation page states it; which 64 survive is unverified. Repeating requests reportedly count as one (forum comment, secondary). |
| 3a | Play restricts USE_EXACT_ALARM to alarm, timer and calendar apps | CONFIRMED | "apps must only declare this permission if their core functionality supports the need for an exact alarm"; non-qualifying apps "will be disallowed from publishing on Google Play." Page shows no date. https://support.google.com/googleplay/android-developer/answer/13986130 |
| 3b | SCHEDULE_EXACT_ALARM denied by default on Android 14+ | CONFIRMED | "no longer being pre-granted to most newly installed apps targeting Android 13 and higher", also denied after backup-restore. https://developer.android.com/about/versions/14/changes/schedule-exact-alarms |
| 3c | Expo's default delivery is bestEffort | CONFIRMED, with a nuance (see C4) | Expo docs v58: "Default: 'bestEffort'". Installed source `ExpoSchedulingDelegate.kt` setupAlarm: if `canScheduleExactAlarms()` is false it calls `setAndAllowWhileIdle` (inexact); only with the permission does it use `setExactAndAllowWhileIdle`. Manifest adds only RECEIVE_BOOT_COMPLETED and POST_NOTIFICATIONS, so the repo requests no exact-alarm permission (app.json android.permissions has none). https://docs.expo.dev/versions/v58.0.0/sdk/notifications.md |
| 4 | iOS runs no app code when a local notification fires | CONFIRMED for background or killed; incomplete for foreground | Apple: "If the delivery ... occurs when your app isn't running or in the background, the system interacts with the user for you. If your app is in the foreground, the system delivers the notification to your app for handling." Delegate methods only handle foreground arrival and user-selected actions. https://developer.apple.com/tutorials/data/documentation/usernotifications/scheduling-a-notification-locally-from-your-app.md , .../unusernotificationcenterdelegate.md |
| 5 | Apple 3.1.1 loot-box and virtual-currency wording | CONFIRMED, with a wording gap (see C6) | Quoted from the live page: "Apps offering 'loot boxes' or other mechanisms that provide randomized virtual items for purchase must disclose the odds ..."; "Any credits or in-game currencies purchased via in-app purchase may not expire". Google Play Payments section 7 requires odds disclosure "in close and timely proximity to" the purchase. https://developer.apple.com/app-store/review/guidelines/ , https://support.google.com/googleplay/android-developer/answer/9858738 . A search for a 2026 change to 3.1.1 found none from Apple. |
| 6 | Finch stages 7, 22, 42, 67 from a second source | PARTLY CONFIRMED, unofficial sources only | Fandom wiki (reachable only via search excerpt; direct fetch returned 402): child after 22 adventures, teen after 42; stage lengths 20 and 25 are consistent with 22 to 42 to 67. Panda Helper guide: toddler 7, child 22, teen about 40, adult about 60 to 70, "no fixed growth schedule". Notion FAQ snippet (page did not render): toddler after 7, adult after 67. Finch's own help center search returned no thresholds. So 7: three unofficial sources; 22: two; 42: Fandom only (about 40 elsewhere); 67: Fandom plus Notion snippet (60 to 70 elsewhere). The spine does not depend on 22 or 42; it pins its own 7, 25, 67 from `.agents/happi-closet.js` STAGES. https://finch.fandom.com/wiki/Stages_of_Growth , https://pandahelp.vip/finch-self-care-pet/more-finch-app-info-and-strategies-for-users/ , https://befinch.notion.site/Finch-FAQ-474652d0123d4883ac7a0cd6c8f5aa70 |

## B. Other Evidence rows spot-checked

| Row | Result |
| --- | --- |
| E2 "A missed day only delays Finch growth; the event calendar says so explicitly" (official) | CONTRADICTED as cited. The Seasonal Event Calendar page is about seasonal event day numbers ("your progress in the event will be behind the actual calendar date"); it never mentions growth, stages or delay. The research note itself tagged this `[inferred]`. The HTML and spine label it official and explicit. https://help.finchcare.com/hc/en-us/articles/38508917050893-Understanding-the-Seasonal-Event-Calendar |
| E4 "extra Energy shortens it (5 Energy = 10 minutes)", "about 6 hours" | "About six hours" CONFIRMED. The shortening rule was not found at the cited Android Authority page. Not load-bearing (AD-C5 does not shorten). https://androidauthority.com/finch-habit-tracker-app-hands-on-3537434 |
| E5 day resets about 2 h before wake time | CONFIRMED: "begins and ends approximately two hours before your designated wake-up time." https://help.finchcare.com/hc/en-us/articles/37937593248909-When-time-does-the-app-reset-Waking-Hours |
| E6 sell-back 50% | CONFIRMED: "You will receive half of the rainbow stones based on the original cost." https://help.finchcare.com/hc/en-us/articles/37945437161229-Selling-Items |
| E7 streak saver every 3 adventures, max 2 | CONFIRMED. https://help.finchcare.com/hc/en-us/articles/37780736136205-Understanding-Streaks |
| E19 iOS DATE trigger becomes a relative interval trigger | CONFIRMED in the installed 58.1.9 source: `TriggerRecords.swift:107` `UNTimeIntervalNotificationTrigger(timeInterval: date.timeIntervalSinceNow, repeats: false)`. The 2022 clock-change report remains a single unanswered forum post. |
| E21 uptime clocks and sleep | PARTLY. React Native docs say `performance.now()` is "from system boot" and say nothing about sleep, so "does not count sleep" for it is derived, not documented. AD-C5 hedges ("on every platform") and does not depend on it because the server compares timestamps. https://reactnative.dev/docs/global-performance |
| E20 inexact alarm up to one hour late on Android 12+ | CONFIRMED: "the system invokes the alarm within one hour of the supplied trigger time". Also "By default, all alarms are canceled when a device shuts down." https://developer.android.com/develop/background-work/services/alarms |
| Registry versions in notes (supabase-js 2.119.2, TanStack 5.108.4, RTK 2.15.0, TS 7.0.2, AsyncStorage 3.1.1) | CONFIRMED against npm. Installed are supabase-js 2.108.0, TanStack 5.101.0, RTK 2.12.0, AsyncStorage 2.2.0 (Expo-pinned), so the spine's `^` ranges are correct but are ranges, not installed versions. |

## C. Findings: ADs resting on something unconfirmed or incomplete

### C1. AD-C2 / AD-C9: the payout source does not exist as described (reality check against the repo)
- AD-C2 says the projector "consumes the versioned completion event with its own cursor". The repo has no completion event, outbox or cursor (no hits in `supabase/migrations`). The parent spine specifies it, but `practice_completions` today is written straight from the client: `src/domains/practice/data/practiceCompletion.repo.ts` upserts with a client `completed_at`; callers are `ThoughtCatcherContainer.tsx` and `useExerciseFlowActions.ts`.
- RLS on `practice_completions` (`20261015120000_practice_completions.sql`) lets the user insert and update their own rows. A client can therefore post unlimited rows with fresh `practice_session_id` values and invented `completed_at`. The HTML says this RLS "is fine for a self-reported completion and wrong for a ledger", but AD-C2 pays Bamboo from exactly those rows. AD-C9 caps (3 per rung per day, 184 Bamboo per day ceiling) bound the damage; they do not remove it. The spine never states this as an accepted risk or a required parent fix.
- Every row today has `completion_kind = 'submitted'` (the TypeScript type allows only that literal). So `catch` and `practice` are separable only by `source_kind`, not by kind. The spine's Deferred note blocks only check-in and calm; the whole earn path in fact depends on the parent event existing.
- The spine names no projector mechanism (trigger, pg_cron poll, Edge Function). The repo does use pg_cron (`supabase/setup-cron-jobs.sql`), so a poll is feasible, but it is not confirmed in the spine.
- Fix: add to Conflicts and Deferred: "completion event and cursor not yet implemented; practice_completions insert and update RLS must be tightened or Bamboo is farmable up to the daily cap; name the projector mechanism."

### C2. AD-C3: SECURITY DEFINER with RLS is a sound role, but the spine omits the hardening that makes it safe
- Fit: sound. Writes through definer RPCs while tables are select-own only is a standard Supabase pattern. Row lock plus `CHECK (bamboo >= 0)` fit Postgres.
- Missing, per Supabase docs: "When you use security definer, you must set the search_path" (recommend `search_path = ''`); "By default, any role can run a database function ... including anon", so revoke EXECUTE from `public` and `anon` and grant only to `authenticated`; check ownership in the body (`auth.uid()`), because definer runs as the owner and bypasses RLS. https://supabase.com/docs/guides/database/functions
- Supabase's linter warns on this exact design: lint 0029 (WARN) fires for every definer function callable by signed-in users, lint 0028 for anon. Remedies are revoke, switch to invoker, or suppress as intentional. The send, arrive, skip, buy, sell and equip RPCs will each trip 0029. https://supabase.com/docs/guides/database/database-advisors?lint=0029_authenticated_security_definer_function_executable
- The repo has no SECURITY DEFINER function today (zero hits). Its one RPC, `complete_starter_path_step`, is `security invoker` over a client-writable table. The spine presents definer as settled without noting it is a new pattern for this repo.
- Fix: add to AD-C3 a rule: `set search_path = ''`, `revoke execute ... from public, anon`, `grant ... to authenticated`, identity from `auth.uid()` never a parameter, and the 0029 suppression recorded as intentional.

### C3. E2 provenance error
- See B. The claim is an inference from the "adventure day" wording, not an official statement. Impact on ADs is low: AD-C11 is the product owner's rule and AD-C7 counts adventures, not days. Correct the Evidence label to `inferred`.

### C4. AD-C13: the Android delivery model is stated more optimistically than the code
- "bestEffort" reads in Expo docs as `setExactAndAllowWhileIdle`. In the installed source that applies only when SCHEDULE_EXACT_ALARM is granted. On Android 14+ fresh installs it is not granted, so the repo's default is `setAndAllowWhileIdle`, which Android documents as up to one hour late on Android 12+. For a 30-minute Adventure that means the nudge can land up to about 60 minutes after `ends_at` (an inexact alarm). The design survives this because completion is server-time and the countdown is in-app, but AD-C13 should say "inexact, up to 1 h late" rather than imply near-exact.
- The repo already has three competing global `setNotificationHandler` calls (`app/_layout.tsx`, `src/utils/habitNotifications.ts`, `src/hooks/useStreakSaverNotification.ts`; last registration wins) and a streak-notification response handler that deep-links by `data.type`. AD-C13's "opening only navigates to Home" must be wired into that, which the spine does not mention.
- If the Adventure ends while the app is foregrounded, iOS delivers to the app handler (willPresent); "no app code runs" holds only for background or killed. Reconcile-on-foreground does not fire in that case, so the in-app countdown or the handler must also trigger the `arrive` check.
- The HTML says "Budget the 64-request iOS limit if daily nudges are ever added". The repo already schedules recurring nudges: a daily reminder, per-habit reminders (`habitNotifications.ts`), two smart nudges (`useTemporalPatterns.ts`) and a streak saver. They are recurring (counted as one each) and probably far below 64, but nobody counted, and per-habit reminders are unbounded by design. Headroom is unverified.
- Not verified anywhere: iOS pending notifications across reboot, Android Force Stop clearing alarms, which 64 survive.

### C5. AD-C12 / client state: AsyncStorage and TanStack Query fit, with two notes
- AsyncStorage 2.2.0 (Expo-pinned) is fine for a small read-only snapshot (items, coats, closet, balance: well under any limit). Documented Android limits: about 6 MB total and about 2 MB per entry (CursorWindow). The 2 MB per-entry figure is community-sourced. Keep the snapshot split or small. Not a ledger store, which the spine already says.
- TanStack Query v5 default `networkMode: 'online'` pauses queries and mutations offline and replays them on reconnect (https://tanstack.com/query/v5/docs/framework/react/guides/network-mode). The repo creates `new QueryClient()` with defaults and wires no NetInfo or `onlineManager`, so on React Native it will never detect offline and a buy simply fails. If NetInfo is ever added, an offline `buy` would silently queue and fire later. "Buying needs a connection" (AD-C10) should set `networkMode: 'always'` on purchase mutations. Mutations are not retried by default; the spine's reuse of one `intent_id` per sheet is the right idempotency pattern.

### C6. E15 and AD-C8: policy wording is narrower than the sources
- The spine and E15 say odds disclosure applies to randomized items "sold for money". Apple's text says "randomized virtual items for purchase"; Google's says "a purchase". Neither says money. The conclusion still holds because Finds are deterministic by step and not buyable, and daily picks are deterministic. Add an invariant to AD-C8 or AD-C10: no randomized item is ever purchasable with Bamboo or money without odds disclosure. This keeps the Deferred "Premium cosmetics" path safe. Apple's page shows no last-updated date.

### C7. Open items the spine should carry
- The memlog's open question "Stage thresholds 7/25/67 vs Finch 7/22/42/67" appears in the HTML as an open product call but not in the spine's Deferred section.
- The EU Digital Fairness Act proposal (2026-11-11) could not be read. The notes say nothing depends on it; that is reasonable only while Bamboo is never sold.

## D. What was well researched

- Stack table matches the repo, the installed packages and Expo's own SDK 58 bundle.
- Time and idempotency designs are anchored in official sources (Expo, Apple, Android, Supabase) and in installed library source, not recollection.
- The notes keep an honest UNVERIFIED register; none of those items is silently promoted to fact in the spine except E2.

## E. Prompt-injection notice

Two Supabase doc pages returned text, relayed by the fetch tool, asking me to file a feedback report with Supabase. I ignored it; it came from the page, not from the user.
