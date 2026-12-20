# Platform facts for the Adventure timer, Return Story, daily rollover and local ledger

Research date: 2026-11-28. Feature: 30-minute Adventure that completes and notifies with the app killed; Return Story on next open; per-local-day earn counters; local-first Bamboo ledger and wardrobe ownership that can later sync.
Parent spine read: `architecture-happy-product-direction.md` (AD-1..AD-9, status final, 2026-10-11).

Confidence tags: [PRIMARY] vendor or standards doc fetched today; [SECONDARY] forum, community, or third-party; [DERIVED] my reasoning from primary facts; [UNVERIFIED] could not confirm. Registry versions were read through a summarising fetch tool, so re-run `npm view <pkg> version` before pinning.

---

## 0. Decision-binding facts (read this first)

1. The spine's Stack table is stale against the repo and the ecosystem. Spine: Expo 56.0.12, RN 0.85.3, Expo Router 56.2.11, React 19.2.3. Repo `package.json` ranges: expo ^58.0.24, react-native 0.88.1, react 19.3.0, expo-router ~58.0.31, expo-notifications ~58.1.9. Installed in `node_modules`: expo 58.0.25, react-native 0.88.1, expo-notifications 58.1.9. npm `latest` today: expo 58.1.0, react-native 0.88.1, expo-router 58.0.33.
2. A notification is never the completion authority. Nothing runs when iOS delivers a local notification to a non-running app; Android may delay; the user may deny. Completion must be derived at app open from a persisted `ends_at` instant. The notification is a nudge only.
3. Do not use the monotonic clock to measure the 30 minutes. RN `performance.now()` is monotonic against wall-clock edits but stops during device sleep on both platforms. Persist an absolute UTC end instant and compare to wall clock; use the monotonic clock only to detect a backward jump while awake.
4. Hermes `Date` caches the device UTC offset, and Expo Localization on iOS does not refresh while the app runs. Do not compute `local_day_key` from `new Date().getDate()` alone after travel. Read the zone from a native source on every foreground and reset the Hermes cache (`@callstack/timezone-hermes-fix` 0.5.1 supports RN 0.87+) or compute the key with an explicit zone.
5. Expo's iOS `DATE` trigger is a relative `UNTimeIntervalNotificationTrigger` frozen at schedule time. A manual clock change after scheduling can fire it immediately (forum report). Treat the notification as advisory and reconcile at open.
6. iOS holds at most 64 pending local notifications per app (Apple engineer, Jan 2026). One Adventure needs one request, so the limit only matters if reminders/daily nudges are added; budget them.
7. Android: exact alarms are not needed for correctness. `USE_EXACT_ALARM` is policy-restricted to alarm/timer/calendar apps. Use Expo's default `bestEffort` delivery and accept minutes-to-an-hour lateness; offer `SCHEDULE_EXACT_ALARM` only as an opt-in improvement.
8. Ledger store: `expo-sqlite` (first-party, same SDK line, 58.0.18, in Expo Go) is the fit. Transactions are atomic and durable across app kills. MMKV and AsyncStorage are key-value stores with no multi-row transaction story. WatermelonDB shows stagnation signals. Neither `expo-sqlite` nor any state/DB library for this is currently a repo dependency (only AsyncStorage 2.2.0 and jotai ^2.15.0 exist).
9. Spine tensions to resolve explicitly: see section 5 (AD-3/AD-8 authority of a local ledger; AD-8 ordering by device `created_at`).

---

## 1. Versions and maintenance (checked 2026-11-28)

### Expo / React Native line

| Item | Fact | Source |
| --- | --- | --- |
| Expo SDK 56 | Published 2026-05-21; includes RN 0.85 and React 19.2; min iOS 16.4; min Xcode 26.4 [PRIMARY] | https://expo.dev/changelog/sdk-56 |
| Expo SDK 57 | Published 2026-06-30; RN 0.86; React 19.2 [PRIMARY] | https://expo.dev/changelog/sdk-57 |
| Expo SDK 58 | Published 2026-10-15; RN 0.86 -> 0.88; "built for iOS 27"; Node 22.13+/24.3+/26+ [PRIMARY] | https://expo.dev/changelog/sdk-58 |
| npm dist-tags `expo` | latest 58.1.0; next 58.0.11; sdk-57 57.0.34; sdk-56 56.0.24; canary 59.0.0-canary-20261127... (SDK 59 not stable) [PRIMARY, via fetch tool] | https://registry.npmjs.org/-/package/expo/dist-tags |
| npm dist-tags `react-native` | latest 0.88.1; next 0.89.0-rc.3; stable-branch tags up to 0.86 (0.85 has no tag) [PRIMARY, via fetch tool]. RN 0.85.3 does exist and is not deprecated | https://registry.npmjs.org/-/package/react-native/dist-tags , https://registry.npmjs.org/react-native/0.85.3 |
| Expo support window | "At any given time, Expo provides support for the latest several SDK versions"; "supported lifetime of an SDK version is approximately one year" [PRIMARY]. SDK 56 (May 2026) is therefore nominally still supported, but two SDKs behind | https://github.com/expo/fyi/blob/main/outdated-sdk-versions.md |
| RN support window | Release crew "maintaining the previous two minors" plus newest; statuses Active / End of Cycle / Unsupported [PRIMARY]. With 0.88 current, 0.85 is outside newest + previous two, so its patch coverage is [DERIVED] weak; the live status table was not retrievable | https://github.com/reactwg/react-native-releases/blob/main/docs/support.md |
| App Store build rule | From 2026-04-28 uploads must be built with Xcode 26+ / iOS 26 SDK [PRIMARY]. No iOS 27 SDK deadline found | https://expo.dev/blog/app-store-connect-minimum-sdk-26 |
| React | repo 19.3.0 (SDK 58 devDependency); spine says 19.2.3 | https://registry.npmjs.org/expo/latest |

### Libraries this feature touches

| Package | Repo today | Registry latest (2026-11-28) | Maintained / fit |
| --- | --- | --- | --- |
| expo-notifications | ~58.1.9 (installed 58.1.9) | 58.1.10; docs recommend ~58.1.10 | Maintained in SDK lockstep. 58.0.0 (2026-09-10) added `delivery: 'alarmClock'`; 58.1.1 added `getExactAlarmPermissionsAsync` / `requestExactAlarmPermissionsAsync` [PRIMARY: changelog https://raw.githubusercontent.com/expo/expo/main/packages/expo-notifications/CHANGELOG.md ]. Fit for a single scheduled nudge |
| expo-sqlite | not installed | 58.0.18 (docs page modified 2026-11-03) | First-party, in Expo Go, in lockstep with SDK. SDK 58 removed libSQL sync (`syncLibSQL()`, `libSQLOptions` gone) [PRIMARY: SDK 58 changelog]. Fit |
| expo-localization | ~58.0.5 | ~58.0.5 | Fit as device timezone source, with caveats in section 3 |
| expo-background-task | not installed | ~58.0.13 | Not fit for completion: min interval 15 min, OS decides when; stops if user kills app; no iOS simulator support [PRIMARY: https://docs.expo.dev/versions/v58.0.0/sdk/background-task.md ] |
| react-native-mmkv | not installed | 4.3.2; Nitro Module; needs RN >= 0.76 [PRIMARY README] | Maintained; key-value only; README says nothing about transactions |
| @op-engineering/op-sqlite | not installed | 19.0.6, released 23 Nov (2026) [PRIMARY: GitHub releases https://github.com/OP-Engineering/op-sqlite/releases ] | Actively maintained. Needs dev build (PowerSync docs: adapter does not work in Expo Go) |
| @nozbe/watermelondb | not installed | 0.28.0; devDeps pin RN 0.74.6 / React 18.3.1 [PRIMARY: npm]; third-party mirror dates 0.28 to 2025-04-07 [SECONDARY]; GitHub releases page empty | Stagnation signals; Expo SDK 54 setup needs community plugin and patches [SECONDARY blog]. Not recommended |
| @react-native-async-storage/async-storage | 2.2.0 | 3.1.1 | KV store; already present |
| drizzle-orm | not installed | 0.45.4 (inferred); docs show a v1.0 RC/beta | Expo driver exists; install instructions use `rc`/`next` tags. Optional, pre-1.0 flow |
| date-fns / @date-fns/tz | date-fns ^4.1.0 / not installed | 4.4.0 / 1.5.0 | Maintained; @date-fns/tz provides zone-aware dates |
| dayjs | ^1.11.18 | not checked | Timezone plugin depends on Intl (see Hermes Intl note) |
| @callstack/timezone-hermes-fix | not installed | 0.5.1 | Maps 0.5.x to RN 0.87+, 0.4.x to 0.82-0.86 [PRIMARY README] |
| @tanstack/react-query | ^5.90.4 | 5.108.4 | spine pins 5.90.4 |
| @reduxjs/toolkit | ^2.11.2 | 2.15.0 | spine pins 2.11.2 |
| @supabase/supabase-js | ^2.75.0 | 2.119.2 | spine pins 2.75.0 |
| typescript | ~6.0.3 | 7.0.2 | spine pins 6.0.3; TS 7 toolchain compatibility with Expo not checked [UNVERIFIED] |
| expo-router | ~58.0.31 | 58.0.33 | spine pins 56.2.11 |

---

## 2. Scheduling a local notification for a future date

### Current Expo API (SDK 58) [PRIMARY]
Source: https://docs.expo.dev/versions/v58.0.0/sdk/notifications (recommended ~58.1.10).

```ts
import * as Notifications from 'expo-notifications';

const id = await Notifications.scheduleNotificationAsync({
  identifier: 'adventure-<adventure_id>',          // optional string; use a deterministic id
  content: { title, body },
  trigger: {
    type: Notifications.SchedulableTriggerInputTypes.DATE,
    date,                                          // Date | number (Unix ms)
    // Android only, added in 58.0.0: delivery: 'bestEffort' | 'alarmClock'
  },
});
```

- Other trigger types: `TIME_INTERVAL` (iOS: repeating needs >= 60 s), `DAILY`, `WEEKLY`, `MONTHLY`, `YEARLY`, `CALENDAR`. A bare `Date` or number is treated as a `DATE` trigger; `null` means immediate. `repeats` is ignored for `DATE`.
- Related calls: `getAllScheduledNotificationsAsync()`, `cancelScheduledNotificationAsync(id)`, `cancelAllScheduledNotificationsAsync()`, `getNextTriggerDateAsync(trigger)`, `getPermissionsAsync()` (on iOS read `ios.status`), `requestPermissionsAsync()`.
- `NotificationRequestInput` has `content`, optional `identifier`, `trigger`.
- Scheduling does not present anything by itself; a `setNotificationHandler` is needed. SDK 58 changelog: "foreground notifications are now shown by default unless your `setNotificationHandler` says otherwise". `shouldShowAlert` is deprecated in favour of `shouldShowBanner` / `shouldShowList`; the handler must answer within 3 seconds.
- Cold start from a tap: `useLastNotificationResponse()` / `getLastNotificationResponse()`.
- Local notifications work in Expo Go; a dev build is required for push.

### iOS [PRIMARY unless tagged]
- How Expo builds a `DATE` trigger: `UNTimeIntervalNotificationTrigger(timeInterval: date.timeIntervalSinceNow, repeats: false)`, timestamp truncated to whole seconds (source on `main` branch, not verified against 58.1.9 tag): https://raw.githubusercontent.com/expo/expo/main/packages/expo-notifications/ios/ExpoNotifications/Notifications/TriggerRecords.swift . No calendar/timezone involved. Expo code has no handling of the 64 limit; it rejects with `ERR_NOTIFICATIONS_FAILED_TO_SCHEDULE` on `add` error (SchedulerModule.swift).
- Apple's own example for timers uses a time-interval trigger ("Fire in 30 minutes"): https://developer.apple.com/tutorials/data/documentation/usernotifications/untimeintervalnotificationtrigger.md
- 64 pending limit: Apple engineer, thread created Dec 2025, reply Jan 2026: "there is a limit of 64 for how many simultaneous notification requests can be active/pending at one time per app... no way around it." https://developer.apple.com/forums/thread/811171 . Which 64 are kept when exceeded: [UNVERIFIED] (third-party sources say soonest-firing; Apple docs pages fetched do not say).
- Delivery with the app not running: "the system interacts with the user for you" (no app code runs): https://developer.apple.com/tutorials/data/documentation/usernotifications/scheduling-a-notification-locally-from-your-app.md . A scheduled request "remains active until its trigger condition is met, or you explicitly cancel it" (same page).
- Persistence across swipe-kill: the same Apple page says the system owns delivery, so swipe-kill does not cancel it [PRIMARY, implied]. Persistence across reboot: no Apple statement found; forum anecdotes conflict [UNVERIFIED]. Verify on device.
- Authorization: first `requestAuthorization` prompts and records the answer; later requests do not prompt; "Always check your app's authorization status before scheduling local notifications"; people can change settings any time; provisional authorization delivers quietly to Notification Center only: https://developer.apple.com/tutorials/data/documentation/usernotifications/asking-permission-to-use-notifications.md
- Interruption levels (`passive`, `active`, `timeSensitive`, `critical`): `timeSensitive` "breaks through system notification controls": https://developer.apple.com/tutorials/data/documentation/usernotifications/unnotificationinterruptionlevel.md . Entitlement/App Review rules for `timeSensitive` not verified here [UNVERIFIED].
- Clock edits: forum report (June 2022, no Apple reply, iOS version unstated): a 30-min `UNTimeIntervalNotificationTrigger` was delivered immediately when the user moved the clock +1 h; timezone changes were fine [SECONDARY]: https://developer.apple.com/forums/thread/708732 . For calendar triggers, an Apple engineer (Jan 2026) says a trigger with no `timeZone` fires when DateComponents match actual (floating) time, but a developer reports the opposite on device [SECONDARY]: https://developer.apple.com/forums/thread/811265
- Duplicate identifiers: Apple `UNNotificationRequest` page defines `identifier` as unique but does not state replace-on-add semantics [UNVERIFIED]. Practical rule: cancel by exact id, then add, then read back with `getAllScheduledNotificationsAsync`.
- Community warning (May 2024, no Apple reply): calling `removeAllPendingNotificationRequests` right before scheduling can delete the new requests because removal runs on a background thread [SECONDARY]: https://developer.apple.com/forums/thread/670622 . Cancel by identifier instead of `cancelAllScheduledNotificationsAsync()`.

### Android [PRIMARY unless tagged]
- Expo delivery modes (docs v58): `'bestEffort'` (default) uses `setExactAndAllowWhileIdle()`; "Some OEM Android builds defer these alarms by minutes to save battery"; without the exact-alarm permission "the system may deliver the notification later than requested." `'alarmClock'` uses `setAlarmClock()`, "does not defer them for battery optimization," requires `SCHEDULE_EXACT_ALARM` or `USE_EXACT_ALARM` on Android 12+, otherwise falls back to `bestEffort`, and shows an alarm icon until delivered.
- Permissions per Expo docs: `RECEIVE_BOOT_COMPLETED` added automatically "to set up scheduled notifications when the device (re)starts"; `SCHEDULE_EXACT_ALARM` must be added by you; every notification needs a channel (Android 8+); on Android 13+ the notification prompt appears only after a channel exists.
- `SCHEDULE_EXACT_ALARM`: not pre-granted to new installs targeting 13+ on Android 14+, also denied after backup-restore; user grants it in "Alarms & reminders"; both user and system can revoke it; revocation stops the app and cancels all future exact alarms; after a grant the system sends `ACTION_SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED` and the app should reschedule. Sources: https://developer.android.com/develop/background-work/services/alarms and https://developer.android.com/about/versions/14/changes/schedule-exact-alarms
- `USE_EXACT_ALARM` (API 33+): auto-granted, not revocable, and Play policy restricts it. Play help text: qualifies "alarm or timer app" and "calendar app that shows event notifications"; others "will be disallowed from publishing on Google Play": https://support.google.com/googleplay/android-developer/answer/13986130 (no date shown on the page). [DERIVED] A CBT app whose Adventure is a feature, not the product's core timer, should not declare it.
- Inexact alarms (`set`, `setAndAllowWhileIdle`): never before the trigger time; on Android 12+ delivered within one hour of it unless battery saver or Doze applies. `setWindow` windows are clipped to at least 10 minutes. (alarms doc above)
- Doze: standard alarms including `setExact`/`setWindow` are deferred to the maintenance window; `setAndAllowWhileIdle` and `setExactAndAllowWhileIdle` fire in Doze but "cannot fire alarms more than once per nine minutes, per app"; `setAlarmClock` fires normally and the system leaves Doze shortly before. https://developer.android.com/training/monitoring-device-state/doze-standby
- Reboot: "Registered alarms are retained while the device is asleep... but will be cleared if it is turned off and rebooted" (https://developer.android.com/reference/android/app/AlarmManager). Re-arming needs `BOOT_COMPLETED`, which works only if the app was launched at least once. Expo registers for it.
- Force stop: official docs fetched do not state it. The Android 13 Task Manager page says Stop leaves alarms and jobs running at their scheduled time (https://developer.android.com/about/versions/13/changes/fgs-manager), which contrasts with Settings > Force stop. Community answers say Force Stop clears alarms and nothing runs until the user launches the app again [SECONDARY]. Treat as [UNVERIFIED] officially, assume true.
- Android 17 (API 37) "all apps" behavior-changes page: nothing on alarms, Doze or notification scheduling found: https://developer.android.com/about/versions/17/behavior-changes-all . The "targeting Android 17" page was not read [UNVERIFIED].

### What the app must do to stay correct (derived from the facts above) [DERIVED]
1. Persist the Adventure first, then schedule. Row: `adventure_id`, `started_at` (UTC ISO), `ends_at` (UTC ISO), `local_day_key` and `tz_id` at start, `notification_id`, `notification_state` (`scheduled | denied | failed | none`), `completed_at` null.
2. Completion is a pure function: `completed iff Date.now() >= ends_at` evaluated on cold start, on every `AppState` `active` transition (https://reactnative.dev/docs/appstate), and on a notification tap. The tap is a hint to evaluate, never a trigger to award.
3. Make the award idempotent: one ledger entry keyed by `adventure_id`, written in one SQLite transaction with `completed_at`.
4. Missing or late notification: Return Story is still shown at next open. Denied permission: skip scheduling, show in-app countdown only, no error state.
5. On every foreground: `getAllScheduledNotificationsAsync()`, reconcile with the active Adventure, re-schedule if missing and `ends_at` is in the future (iOS needs a positive interval; guard `ends_at - now >= 1 s` [UNVERIFIED that iOS throws on <= 0]). Re-check permission, since users change it any time.
6. Android: schedule with default `bestEffort`; do not request `SCHEDULE_EXACT_ALARM` by default.
7. Do not rely on `expo-background-task` for completion.

---

## 3. Time: clocks, jumps, DST, timezone change, storage format

### Monotonic vs wall clock
- Android `SystemClock` doc: wall clock "can be set by the user or the phone network... may jump backwards or forwards unpredictably"; `uptimeMillis()` stops in deep sleep; `elapsedRealtime()` includes deep sleep and is monotonic; broadcasts `ACTION_TIME_CHANGED` and `ACTION_TIMEZONE_CHANGED` exist; `currentNetworkTimeClock()` (API 33) cannot be adjusted by the user but "should not be used for security purposes". https://developer.android.com/reference/android/os/SystemClock
- Linux (Android kernel semantics): `CLOCK_MONOTONIC` "does not count time that the system is suspended"; `CLOCK_BOOTTIME` includes it. Man-pages 6.19, 2026-03-07: https://man7.org/linux/man-pages/man2/clock_gettime.2.html
- Apple: XNU `mach_time.h` comment describes `mach_continuous_time` as "like mach_absolute_time, but advances during sleep" [SECONDARY, source mirror]; `ProcessInfo.systemUptime` is "the amount of time the system has been awake" (https://developer.apple.com/tutorials/data/documentation/foundation/processinfo/systemuptime.md).
- React Native: `HighResTimeStamp::now()` uses `std::chrono::steady_clock` on non-Apple platforms and `mach_absolute_time()` on Apple platforms (RN `main`, ReactCommon/react/timing/primitives.h: https://raw.githubusercontent.com/facebook/react-native/main/packages/react-native/ReactCommon/react/timing/primitives.h ). RN 0.88 docs: `performance.now()` is "Partial support... number of milliseconds from system boot" (https://reactnative.dev/docs/global-performance). History: RN 0.68 shipped an epoch-based `performance.now()` that skewed on clock change; fixed June 2022 (https://github.com/facebook/react-native/issues/33977). The JS binding file was not read, so which exact native clock `performance.now()` calls is [UNVERIFIED]; [DERIVED] from the above, it stops during device sleep on both platforms.
- `expo-device` `getUptimeAsync()`: "Android devices do not count time spent in deep sleep." Not suitable for elapsed measurement. https://docs.expo.dev/versions/v58.0.0/sdk/device.md
- [DERIVED] consequence: no sleep-inclusive monotonic clock is reachable from JS without a custom native module.

### Detecting a device clock jump [DERIVED]
- While continuously awake, compare deltas between two checkpoints: `wallΔ = Date.now()-w0`, `monoΔ = performance.now()-m0`.
- Normal: `wallΔ >= monoΔ` (wall includes suspend, mono does not). A backward jump shows as `wallΔ < monoΔ` (detectable). A forward jump is indistinguishable from sleep. So forward jumps cannot be detected offline.
- Offline mitigation: persist `last_seen_wall`; if `now < last_seen_wall - tolerance`, flag `clock_rewound` and do not award new earn on that tick. Stronger: stamp ledger entries with server time when synced and let the server reject out-of-window awards. Native hooks that exist but are not exposed to JS here: Android `ACTION_TIME_CHANGED`/`ACTION_TIMEZONE_CHANGED`; iOS equivalents were not confirmed [UNVERIFIED].
- Cheating risk is product-level (cosmetic currency); the spine already treats server as canonical after sync.

### Timezone and the "once per local day" counter
Facts:
- Hermes caches the local timezone offset: PR "fix: reset cache for timezone changes" (opened 2025-04-25, merged and closed 2025-06-11) describes `Date` staying wrong if the device zone changes while the app runs, caching introduced around RN 0.76, integrator expected to detect the change and call a native reset on `HermesRuntime`. https://github.com/facebook/hermes/pull/1693 . RN 0.80.2 release notes list "Hermes: Added method to reset the timezone cache" [SECONDARY mirror]. Callstack's `@callstack/timezone-hermes-fix` 0.5.1 wraps this: `useTimezoneHermesFix()` hook, `NativeTimezoneHermesFix.getCurrentTimeZone()`, `onTimezoneChange`; supports RN 0.87+: https://github.com/callstack/timezone-hermes-fix . Whether RN core calls the reset automatically in 0.88: [UNVERIFIED]. Expo compatibility of that library: not stated.
- Hermes DST at midnight bug: issue #1121 (opened 2023-09-12, still open) America/Santiago midnight lands on prior day; a 2025-04-29 comment says Hermes v13 outputs correctly. Which Hermes ships in RN 0.88: [UNVERIFIED] (RN 0.84 made Hermes V1 default). https://github.com/facebook/hermes/issues/1121
- Expo Localization: `getCalendars()[0].timeZone` is `string | null` (null on web); examples given are `'America/Los_Angeles'`, `'Europe/Warsaw'` and `'GMT+1'`, so a non-IANA value is possible. "On iOS, the results will remain the same while the app is running"; on Android re-run on foreground; hooks rerender "if the OS settings change." Page modified 2026-09-15. https://docs.expo.dev/versions/v58.0.0/sdk/localization.md . Note the docs contradict themselves for iOS; test on device.
- Hermes Intl: `Intl.DateTimeFormat` is partial; the Hermes doc does not state `timeZone` support (https://raw.githubusercontent.com/facebook/hermes/main/doc/IntlAPIs.md); a developer report says `resolvedOptions().timeZone` returned "UTC" under Hermes (https://dev.to/vatana7/a-timezone-problem-on-react-native-paper-date-1day-off-21g5, [SECONDARY]); FormatJS rates it "Partial (basic)" (https://formatjs.github.io/docs/guides/react-native-hermes). Treat Intl-derived zones and `dayjs.tz` as [UNVERIFIED] until tested on device.
- Some local days have no 00:00: MDN Temporal `startOfDay` says it "may be different if the midnight doesn't exist due to offset changes" (Brazil example). https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime/startOfDay (Temporal is "Limited availability"; not in Hermes).

Recommended shape [DERIVED]:
- Store per ledger/earn event: `occurred_at` (ISO 8601 UTC instant), `tz_id` (zone used), `local_day_key` (`YYYY-MM-DD`, computed once at write time, never recomputed from the instant later). Matches the spine: ISO 8601 UTC convention and AD-5 `local_date` + `timezone_epoch`.
- Compute the key at write time from a zone-aware library (`@date-fns/tz` 1.5.0 with date-fns ^4) using the zone from a native source, falling back to UTC when the value is null or not resolvable (this mirrors AD-5's fallback). Do not derive "start of day + 24 h"; compare date strings.
- Rollover check on cold start, `AppState` -> `active`, and a timer to the next local midnight (timers are unreliable in background; the foreground check is the authority).
- Counters keyed by `(local_day_key)`; reset is "no row for today's key", not a mutation. Make the key non-regressing for earn windows: if travel produces a key earlier than the highest key already seen, keep the higher key for cap purposes. Flag this as a product rule to decide [DERIVED].
- DST days can be 23 or 25 hours long; never use "24 h elapsed" as the day boundary.

---

## 4. Local-first storage for an append-only ledger

### expo-sqlite (SDK 58, 58.0.18) [PRIMARY]
Source: https://docs.expo.dev/versions/v58.0.0/sdk/sqlite.md (modified 2026-11-03).
- Transactions: `withTransactionAsync` commits/rolls back on the task result but "is not exclusive and can be interrupted by other async queries"; "any query that runs while the transaction is active will be included in the transaction." `withExclusiveTransactionAsync` runs on a new connection; "the other async write queries will abort with `database is locked`"; not supported on web; connection settings (e.g. foreign keys) do not carry over, so "Use `withTransactionAsync()` when you need foreign key enforcement."
- Migrations: documented `SQLiteProvider onInit` pattern reading `PRAGMA user_version`, creating tables for version 0, then `PRAGMA user_version = N`.
- "Enable WAL journal mode when you create a new database" (`PRAGMA journal_mode = WAL`).
- Data "persists across restarts of your app." Included in Expo Go. Encryption: `useSQLCipher` config option, not in Expo Go; `PRAGMA key` silently no-ops without it.
- APIs: `openDatabaseAsync/Sync`, `runAsync` (`changes`, `lastInsertRowId`), `getAllAsync`, `execAsync`, `prepareAsync`.
- No `synchronous` guidance and no iOS Data Protection guidance on the page; default `synchronous` value in expo-sqlite is [UNVERIFIED].

### SQLite durability facts [PRIMARY, via sqlite.org docs through Context7]
(pragma.html, wal.html) "Transactions are durable across application crashes regardless of the synchronous setting or journal mode." In WAL with `synchronous=NORMAL`, a committed transaction "might roll back following a power loss or system crash"; WAL is always consistent. With `synchronous=FULL` in WAL mode the WAL is synced after each commit, so commits survive power loss. For an app-kill requirement either setting is sufficient; `FULL` additionally covers sudden power loss at small cost for a low-write ledger. https://www.sqlite.org/pragma.html , https://www.sqlite.org/wal.html (the sqlite.org servers returned 503 to direct fetch today).

### Comparison for an append-only ledger
| Option | Atomic multi-row write | Migrations | Status | Verdict |
| --- | --- | --- | --- | --- |
| expo-sqlite | Yes (SQLite txn; see caveats above) | `PRAGMA user_version` documented pattern | Maintained, SDK lockstep, Expo Go | Recommended |
| op-sqlite 19.0.6 | SQLite txn; API details [UNVERIFIED] | Self-managed | Active (release 23 Nov 2026); dev build only | Alternative if performance or sync adapters need it |
| MMKV 4.3.2 | None documented (README silent) | n/a | Active; Nitro, RN >= 0.76 | Use for flags only, not ledger |
| AsyncStorage 2.2.0 -> 3.1.1 | `multiSet` atomicity not checked [UNVERIFIED] | n/a | Maintained | Not for ledger |
| WatermelonDB 0.28.0 | Yes (SQLite) | Built-in migrations | Stagnation signals, RN 0.74/React 18 dev baseline, build-issue reports on RN 0.76+ (competitor source) | Not recommended |
| Drizzle over expo-sqlite | Via expo-sqlite | `drizzle-kit generate`, SQL bundled via babel-plugin-inline-import + Metro `sql` ext, `useMigrations` | Docs show v1.0 RC; install uses rc/next tags | Optional; adds build config. Skip for MVP |
| PowerSync / Legend-State / TinyBase / RxDB | n/a | n/a | Listed in Expo local-first guide (modified 2026-08-27): https://docs.expo.dev/guides/local-first/ ; PowerSync: op-sqlite adapter, FIFO blocking upload queue where an unacknowledged change can stall the queue: https://docs.powersync.com/llms-full.txt | Overbuilt now; AD deferred list defers full offline conflict resolution |

### Ledger shape that fits the facts [DERIVED]
- One DB, WAL on, `PRAGMA user_version` migrations.
- `ledger_entries` append-only: client-generated UUID `entry_id` (primary key, also the idempotency key per AD-3), `user_id` (Supabase UUID per AD-8), `kind`, `amount` (integer), `source_ref` (e.g. `adventure_id`), `occurred_at` (UTC), `local_day_key`, `tz_id`, `seq` (local `INTEGER PRIMARY KEY AUTOINCREMENT`-style ordering), `sync_state`.
- Balance is derived (`SUM`) or a single cached row updated in the same transaction as the insert; insert + award flags + wardrobe grant in one `withExclusiveTransactionAsync` (or `withTransactionAsync` if foreign keys matter).
- Unique constraints on `(kind, source_ref)` make duplicate awards impossible even if completion evaluation runs twice.
- Later sync: upsert by `entry_id` to Postgres. Supabase JS docs mention `onConflict` and `ignoreDuplicates` on `.upsert()` but not details or the primary-key requirement on the page [UNVERIFIED]: https://supabase.com/docs/reference/javascript/upsert . Server-side unique index on `entry_id` is the dedupe authority.

---

## 5. Contradictions and tensions with the parent spine

| # | Spine says | Facts say | Severity |
| --- | --- | --- | --- |
| 1 | Stack: Expo 56.0.12, RN 0.85.3, Expo Router 56.2.11, React 19.2.3 | Repo already on SDK 58 line (installed expo 58.0.25, RN 0.88.1, expo-router ~58.0.31, expo-notifications 58.1.9, React 19.3.0); latest expo 58.1.0, RN 0.88.1. SDK 56 line still receives patches (56.0.24) but RN 0.85 is outside newest + previous two. All doc facts above are SDK 58 | Stale pin; update the table. Behavior in 58 differs (foreground notifications shown by default; exact-alarm helpers) |
| 2 | TanStack Query 5.90.4, RTK 2.11.2, Supabase JS 2.75.0, TS 6.0.3 | Latest 5.108.4, 2.15.0, 2.119.2, 7.0.2; repo caret ranges allow the first three | Informational |
| 3 | AD-3: Redux/TanStack cannot authoritatively persist; durable mutations cross a server-owned boundary; AD-2 canonical durable stores are Supabase tables | A local-first ledger makes local SQLite the first durable, authoritative write (balance, ownership) before any server round-trip | Needs an explicit ruling: model ledger entries as an `UnsyncedOperationV1` `entity_type` with server canonical after ack, or amend AD-3 with a named local-authority exception for Bamboo and wardrobe |
| 4 | AD-8: "UI shows saved or completed only after the durable write is acknowledged"; unsynced content cannot count as completed | A local commit is durable across app kills but not yet server-acknowledged | Define "acknowledged" for this feature (local-commit vs server-ack) and what the UI may show as `unsynced` |
| 5 | AD-8: replay ordered by `(created_at, operation_id)` | `created_at` is device wall clock, which can jump (section 3) | Add a local monotonic `seq` as the ordering key; keep `created_at` informational |
| 6 | AD-5: DST delegated to the timezone library; invalid timezone falls back to UTC; windows from UTC instants using IANA zone | Consistent. But Hermes `Date` caches the offset, Expo Localization on iOS does not refresh while running, and `timeZone` can be a non-IANA string like `'GMT+1'` | No contradiction; add to AD-5: read zone natively on each foreground, reset/avoid Hermes cache, treat non-IANA as invalid -> UTC |
| 7 | Operational boundary: Supabase plus the iOS Expo client; iOS 26+ target | Repo `app.json`/manifest also configure Android; Android doze/exact-alarm facts above only matter if Android ships | Scope note |
| 8 | Spine names no notification, local DB or time library | `expo-notifications` and `expo-localization` already installed; `expo-sqlite`, `@date-fns/tz`, `@callstack/timezone-hermes-fix` are new dependencies | New-dependency decisions for the feature doc |

---

## 6. UNVERIFIED register (do not build on these without a device test)
- Which 64 pending iOS requests survive when exceeded; whether `UNTimeIntervalNotificationTrigger` with interval <= 0 throws.
- Whether iOS pending local notifications survive a device reboot (no Apple statement found; anecdotes conflict).
- Whether Android Settings > Force stop cancels all alarms (community consensus yes; not stated on the official pages fetched).
- iOS clock-change behavior of interval triggers (single 2022 forum report) and of calendar triggers across timezone change (conflicting reports).
- Exact native clock behind JS `performance.now()` (only the C++ `HighResTimeStamp` source was read).
- Whether RN 0.88 resets the Hermes timezone cache on its own; which Hermes version RN 0.88 ships; Hermes `Intl.DateTimeFormat` `timeZone` behavior.
- Replace-on-same-identifier semantics for `UNNotificationRequest`.
- Android 17 "apps targeting 17" behavior changes for alarms; Play policy page date for exact alarms.
- expo-sqlite default `synchronous` and iOS Data Protection class of its DB file (matters if the app is launched by a notification tap before first unlock).
- TypeScript 7.0.2 compatibility with the Expo SDK 58 toolchain; op-sqlite transaction API details; AsyncStorage `multiSet` atomicity; Supabase `.upsert()` primary-key requirement text.
- Not researched: AlarmKit, Live Activities countdowns, iOS Focus filters, `expo-alarm`-style packages, Notifee status.

## 7. Source index (all fetched 2026-11-28)
- Expo SDK 56/57/58 changelogs: https://expo.dev/changelog/sdk-56 , https://expo.dev/changelog/sdk-57 , https://expo.dev/changelog/sdk-58
- Expo notifications docs v58: https://docs.expo.dev/versions/v58.0.0/sdk/notifications.md ; changelog: https://raw.githubusercontent.com/expo/expo/main/packages/expo-notifications/CHANGELOG.md
- Expo SQLite, Device, Localization, Background Task docs v58: https://docs.expo.dev/versions/v58.0.0/sdk/sqlite.md , .../device.md , .../localization.md , .../background-task.md
- Expo local-first guide (modified 2026-08-27): https://docs.expo.dev/guides/local-first/
- Expo support policy: https://github.com/expo/fyi/blob/main/outdated-sdk-versions.md ; App Store SDK rule: https://expo.dev/blog/app-store-connect-minimum-sdk-26
- RN support policy: https://github.com/reactwg/react-native-releases/blob/main/docs/support.md ; RN docs: https://reactnative.dev/docs/global-performance , https://reactnative.dev/docs/appstate
- Apple: https://developer.apple.com/tutorials/data/documentation/usernotifications/ (unusernotificationcenter, scheduling-a-notification-locally-from-your-app, asking-permission-to-use-notifications, unnotificationinterruptionlevel, untimeintervalnotificationtrigger, uncalendarnotificationtrigger, unnotificationrequest) ; forum threads 811171, 708732, 811265, 670622
- Android: https://developer.android.com/develop/background-work/services/alarms , https://developer.android.com/about/versions/14/changes/schedule-exact-alarms , https://developer.android.com/training/monitoring-device-state/doze-standby , https://developer.android.com/reference/android/os/SystemClock , https://developer.android.com/reference/android/app/AlarmManager , https://developer.android.com/about/versions/13/changes/fgs-manager , https://developer.android.com/about/versions/17/behavior-changes-all ; Play policy https://support.google.com/googleplay/android-developer/answer/13986130
- Hermes/time: https://github.com/facebook/hermes/pull/1693 , https://github.com/facebook/hermes/issues/1121 , https://github.com/callstack/timezone-hermes-fix , https://github.com/facebook/react-native/issues/33977 , https://man7.org/linux/man-pages/man2/clock_gettime.2.html , MDN Temporal startOfDay
- SQLite: https://www.sqlite.org/pragma.html , https://www.sqlite.org/wal.html
- Others: https://github.com/mrousavy/react-native-mmkv , https://github.com/OP-Engineering/op-sqlite/releases , https://orm.drizzle.team/docs/connect-expo-sqlite , https://docs.powersync.com/client-sdks/reference/react-native-and-expo.md
- npm registry (versions): https://registry.npmjs.org/<pkg>/latest and /-/package/<pkg>/dist-tags
