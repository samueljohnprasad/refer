# Rubric review: Happi Growth, Adventures and Bamboo (architecture spine)

Reviewed: `architecture-happi-growth-and-economy.md` against parent `architecture-happy-product-direction.md`, the three `research-*.md` files, `.agents/happi-closet.js`, `supabase/migrations/`, and the live repo (`src/`, `app.json`, `eas.json`, `package.json`, `supabase/`). Nothing was edited.

Verdict: the paradigm (ledger, derived progression, server-owned transitions) is right and the AD set is the right size, but the earn path depends on parent artifacts that do not exist in production and on a completion table the client can forge, the pay/phase/key rules contradict each other at three seams, and the operational envelope is one paragraph that describes environments the repo does not have.

What holds and is not discussed: the Stack table matches `package.json` (Expo ^58.0.24, RN 0.88.1, React 19.3.0, Router ~58.0.31, expo-notifications ~58.1.9, TanStack ^5.90.4, RTK ^2.11.2, AsyncStorage 2.2.0, PostHog ^4.78.4, TypeScript ~6.0.3). `delivery: 'bestEffort'` is a real default in the installed `expo-notifications` 58.1.9 types. The parent-conflict list (stale Stack pin, AD-8 `created_at` ordering, AD-5 ownership, iOS-only boundary) is accurate.

---

## CRITICAL

### F1. AD-C2: the earn source is forgeable, cannot tell rungs apart, and the event it consumes does not exist

Evidence, all verified in the repo:

1. **Forgeable.** `supabase/migrations/20261015120000_practice_completions.sql` gives `authenticated` INSERT and UPDATE policies on `practice_completions`. `src/domains/practice/data/practiceCompletion.repo.ts` upserts straight from the client with a client-supplied `user_id`, `completed_at`, `evidence_key`. AD-C2 says pay "derives from `practice_completions` rows" but never requires the projector to verify the row against its source (`user_node_responses` / `exercise_entries`). Any user can mint rows with fresh UUIDs and be paid, capped only by CAP. An UPDATE before projection can also rewrite `completion_kind` and so the rung.
2. **Rungs are indistinguishable.** AD-C2 maps each rung to a `completion_kind`. Production has one value: the column defaults to `'submitted'`, the repo hard-codes `"submitted"`, and `isPracticeCompletion` rejects anything else. `catch` (Thought Catcher) and `practice` (exercise flow) both write `submitted` through the same function. The Deferred note only names check-in and calm minute as missing.
3. **Most completions never exist.** Both callers (`ThoughtCatcherContainer.tsx:189`, `useExerciseFlowActions.ts:112-126`) acknowledge only when `pathId && pathVersion` are present. A standalone exercise or thought catch outside a StarterPath writes no completion, so under AD-C2 it pays nothing. After the starter path the economy would silently go quiet.
4. **No event, no cursor.** No migration contains a completion event table, outbox, or cursor. The existing "projector" (`projectCopingPathObservations`, `insightObservation.repo.ts`) is a client-side upsert. AD-C2 says "the Companion projector consumes the versioned completion event with its own cursor". Neither the parent nor this spine fixes the event's columns, ordering, delivery guarantee, or what runs the projector (trigger, pg_cron poll, on-open RPC catch-up, Edge Function). The Deployment line says "Supabase hosts the ... projector" and stops. Practice and Companion units will each invent a side.

Fix (AD-C2 plus Deferred):
- Rule: the earn function must verify the completion against its canonical source row, or Practice must first revoke direct INSERT/UPDATE on `practice_completions` and route it through a SECURITY DEFINER RPC. Name which. Make `completion_kind` and `completed_at` immutable after insert.
- Rule: rung key is `(source_kind, completion_kind)` with a new Practice-owned discriminator; list `catch` and `practice` as blocked, not only check-in and calm.
- Add a consumer contract: Practice publishes `practice_completion_events(seq bigint identity, practice_session_id, completion_kind, source_kind, completed_at, schema_version)` written in the completion transaction; Companion keeps `companion_cursor(user_id, last_seq)`; the runner is a trigger-enqueued function plus an on-open catch-up RPC. Pending state for the UI is "no `earn:<sid>` ledger row yet".
- State that standalone completions (no `path_id`) are a Practice-owner blocker for the economy release.

### F2. AD-C2, AD-C3, AD-C4, AD-C9: pay timing, key scheme and the Adventure row creator contradict each other

1. **Phase is read at an undefined instant.** AD-C9 pays by phase (`charging` Energy, `returned` Bamboo, otherwise nothing). The rule does not say whether phase is evaluated at `completed_at` or at projection time. With `projection_pending` and offline replay (parent AD-8, `completed_at` allowed up to 48 h back) the same completion pays differently depending on projector latency.
2. **A zero-pay evaluation may not consume the key.** "Pays at most once, ever" holds only if a zero-amount outcome writes a row. If it writes none, a projector replay or backfill after the user reaches `returned` pays old completions. Nothing says which.
3. **`unique(user_id, idempotency_key)` per ledger row breaks the mockup flow.** In `happi-closet.js` one `earn` in `charging` writes Energy and, when it fills the bar, also `add(FULL_ENERGY_BAMBOO)`: two ledger rows from one completion, one key `earn:<sid>`. The second insert violates the unique constraint. `energy_full`, hatch gift and return pay have no key in the Conventions table either (return pay presumably reuses `arrive:`).
4. **AD-C9 contradicts itself.** "Bamboo pays only in `returned`" and `full_energy_bamboo 30`, which the mockup pays at the `charging`-to-`ready` transition. Either the bonus is deferred to return or the sentence is wrong.
5. **Nobody creates the open Adventure row.** AD-C4's `ready` phase is "open, not started", so a row exists before `send`. AD-C8 says `send` derives region and step. Which function inserts the row at energy-full, and does `step` get fixed then or at send?

Fix: AD-C9 Rule: evaluate phase as of the clamped `completed_at` from adventure timestamps; every projected completion writes one ledger row per currency effect, including a zero-amount row with reason `not_payable_<phase>`. Keys are per row: `earn:<sid>:energy`, `earn:<sid>:bamboo`, `energy_full:<local_day_key>`, `hatch:<user_id>`, `arrive:<adventure_id>`. State that the earn projector, in the same transaction that fills Energy, inserts the open Adventure row with `step = adventures_completed + 1`, and that `send` only stamps `started_at` and `ends_at`. Amend the "only in `returned`" sentence to name the full-energy bonus.

---

## HIGH

### F3. AD-C6: "one day key" does not prevent the disagreement it claims to prevent

- The pinned zone it relies on is user-writable: `insight_time_contexts` has a `for all` policy for the owner and `getOrCreateTimeContext` upserts a client-chosen timezone and increments the epoch. A user hopping zones gets two or three distinct `local_day_key`s in 24 hours, so extra per-kind caps, extra Energy resets and extra Adventures. The "Prevents: travel and DST granting extra caps" line has no mechanism.
- Companion's key comes from a clamped instant (client `completed_at` only inside 48 h, else `now()`); Insights' `local_date` uses raw `completed_at` in client code. They disagree at the clamp.
- A configurable day-boundary offset (AD-C6, Deferred) breaks equality with Insights' `local_date` the moment it is non-zero.
- No zone exists until the first structured observation (parent AD-5), but a check-in can earn first. Behaviour is unspecified.
- "Days logged = `count(distinct local_day_key)` over rows that have a qualifying completion": in `ready`, `away` and `back` nothing pays, so no ledger row exists and the practised day is not counted, while `practice_completions` has no `local_day_key`. "42 days of practice" would undercount.

Fix: key is `greatest(day(clamped completed_at, zone), last_stored_key)` (monotonic, never repeats backwards); zone changes limited to one per 24 h server-side; no zone yet means UTC, as the parent already defines; offset fixed at 0 until Insights adopts the same constant; days logged derives from a Companion row written per acknowledged completion (even zero pay) carrying `local_day_key`.

### F4. Operational envelope: described environments and controls do not exist in the repo

- "Environments are local, preview and production as in the parent." `src/network/auth/supabase.ts` falls back to the production URL and anon key when `EXPO_PUBLIC_SUPABASE_*` is unset. `eas.json` `preview` and `development` profiles set no Supabase env; only `production` does. There is one hosted project (`xaqeueshxpehijtxwklo`). Preview and dev builds write ledger rows into production, and "migrations ship first" has no staging project to rehearse the seeded catalog or the CHECK constraints on.
- "Behind a feature flag": the repo has no flag mechanism (no flag hook; PostHog is analytics only). A client flag also cannot stop server-side payout once the projector runs. No kill switch is decided.
- No pipeline applies migrations: `.github/workflows` contains only `native-sim.yml`. "Migrations ship first" is a manual `supabase db push`, owner unnamed.
- Nightly invariants: no runner, owner, alert or destination. `supabase/setup-cron-jobs.sql` shows pg_cron and pg_net are available; nothing says to use them.
- No operational metric for projector lag (age of oldest pending completion), RPC error rate, or invariant failures. Parent Observability covers only Edge Function failures.
- The OTA path (`expo-updates` ~58.0.22, `runtimeVersion` policy `appVersion`, channel `production`) means JS at N-1 talks to RPCs at N on the same runtime; "tolerant of the previous client" needs a named version convention and an overlap window. `expo-updates` is missing from the Stack table.
- Secrets: "No new secrets" is true, but the tracked `supabase/setup-cron-jobs.sql` embeds a production `service_role` JWT (decoded role `service_role`, exp 2068). That key bypasses every AD-C3 control and can mint Bamboo. Parent gates this for CAP-3, CAP-4, CAP-6 only; Companion's release is not in that list.
- Rollback of a bad payout is undefined and collides with AD-C11 (see F9).

Fix: add an Operational Envelope section: required `EXPO_PUBLIC_SUPABASE_*` per EAS profile with the code fallback removed (or a dev-only project), a server kill switch `economy_config.earn_enabled` checked inside the projector and `send`/`buy`, named runner and owner for invariants (pg_cron + alert to the on-call channel), a projector-lag metric, the RPC version convention (`companion_send_v1`) with a two-release overlap, and Companion release blocked on parent's service-role rotation gate.

### F5. AD-C3 and AD-C10: SECURITY DEFINER RPCs have no enforceable safety rule, and earn does not take the buy lock

The Rule says every write goes through a `SECURITY DEFINER` RPC and RLS gives select-own. It does not say:
- the RPC takes no `user_id` parameter and reads `auth.uid()` (the precedent `complete_starter_path_step` is `security invoker`, so this is a new risk class here);
- `set search_path = ''` and `REVOKE EXECUTE ... FROM PUBLIC, anon` (Postgres and Supabase grant EXECUTE to PUBLIC and API roles by default);
- tables follow the repo precedent of `revoke all ... from public, anon, authenticated` then `grant select` (`20261006173000_harden_public_table_rls.sql`);
- the earn path takes the same `companion_balance` row lock as `buy`, otherwise CAP counting from the ledger races under two projector runs.

Fix: add all four to AD-C3's Rule so a reviewer can check each migration against it.

### F6. Missing invariant: Bamboo is earn-only (research flagged it as architectural)

`research-economy-patterns.md` §5.3 says to record "Bamboo is earn-only" as an architectural invariant "and enforce it in the ledger (`kind` has no `purchase`)". The spine downgrades it to a Deferred bullet. AD-C3 leaves `reason` as an open set of "lower-snake-case verbs", so a later unit can add `iap_bamboo` with no AD blocking it. Apple 3.1.1 exposure and the "Bamboo never sold" legal fact rest on this.

Fix: AD-C3 Rule: `reason` is a closed enum (CHECK or FK to a reasons table); no reason can be funded by money; adding a reason is a migration reviewed against this invariant. Promote the premium-cosmetics line from Deferred to this rule.

### F7. AD-C12 versus parent AD-8, and the economy/closet boundary

- Offline wearing is allowed, but where an offline edit is stored is not decided. Parent AD-8 says the auth boundary owns replay of `UnsyncedOperationV1`; AD-C12 introduces an AsyncStorage snapshot "replaced on each successful fetch", which would overwrite an unsynced equip before it replays. No entity type is named.
- "Last-writer-wins on `revision`" is ambiguous. If the client sends `revision`, ties between two offline devices are undefined; if the server increments, it is not LWW. The repo precedent (`complete_starter_path_step`) is compare-and-swap.
- The mockup `buy`, `buyCoat` and `buyDen` auto-equip, and `hatchGift` also sets the heart colour. AD-C10 lists ledger, ownership and balance only; AD-C12 forbids closet edits entering the economy path. Two builders will choose differently.
- Offline `send`, `arrive`, `skip`: only `buy` is declared connection-required. Unspecified for the core loop.

Fix: queue closet writes as `UnsyncedOperationV1` with `entity_type = companion_closet` and no `depends_on`; server assigns `revision = revision + 1`, last arrival wins, client never sends `revision`; buy never writes the closet and the client sends a closet upsert after the buy ack (note the mockup behaviour change); hatch gift and colour are two writes; declare `send`, `arrive`, `skip` connection-required with a retry state, as buy is.

### F8. AD-C10 and AD-C14: id namespace and rule gaps against the mockup

- Item ids are "stable slugs, never reused", but the mockup's Den ids collide across slots (`lavender` is both a wall and a rug option; `sakura` is a coat and a region; `lavender` also an accent). A `companion_owned` key of `(user_id, item_id)` would merge them.
- `sell` scope: the mockup sells Items and Den options, never Coats. The spine says "purchased, not-worn items" and binds Coats without saying.
- The buy checklist omits the stage gate (`locked` is in the outcome union, but only AD-C7 mentions coat gates).
- The outcome union has no member for retired item, not buyable, worn on sell, or a reused `intent_id` with different params (AWS and Stripe guidance in the research: that is a validation error, not a replay).
- `max_discount < 1 - SELL_RATIO` is stated as an invariant with no enforcement. A catalog version that raises a price after purchase also breaks it, because sell pays on current list price.

Fix: kind-prefixed ids (`item:`, `coat:`, `den:<slot>:`) with a `kind` column; decide Coat sale; add the stage gate and the missing outcomes; CHECK on `economy_config` rows; sell on `min(paid_price, list_price)` stored on `companion_owned`.

---

## MEDIUM

### F9. AD-C11 contradicts itself and the existing code

- AD-C3 says "a correction is a new entry"; AD-C11 says nothing reduces earned Bamboo. A negative correction is a clawback. Pick: corrections are positive only, or name the exception.
- AD-C11 "binds all copy" and requires cumulative counts, but production has a live consecutive-day streak (`StreakBanner`, `StreakMilestoneModal`, `useStreakSaverNotification` with "Your N-day streak ends at midnight!") and server push templates through `notification-dispatcher`. AD-C13's copy rule covers only the local notification. Scope AD-C11/C13 or record the disposition of streak and push.
- Live XP and Level system (`XPContext`, `LevelContext`, `levels.ts`), Achievements and Challenges coexist with AD-C7's "growth is one counter". The memlog's "economy is greenfield" is true for Bamboo only. Declare Stage supersedes, coexists, or is deferred with an owner. "Client state" also omits Jotai and React context (`XPContext`) from the "no economy state" rule.

### F10. AD-C5 and AD-C9: `skip` and the crisis flag

- `skip` sets `ends_at = now()` with no gate, so any caller bypasses the 30 minutes. That makes the "prevents clock-change cheats" claim cosmetic; the real limiter is one Adventure per day. Either say the timer is pacing only, or restrict `skip`.
- "A crisis-flagged completion pays the same, silently": the flag is not in `PracticeCompletionV1`, has no source, owner, or storage, and the client "never recomputes" so silencing needs a field in the RPC result. A crisis boolean in the ledger or telemetry is health-adjacent (parent AD-7). Define source and keep it out of ledger and telemetry, or defer with an owner.

### F11. AD-C7, AD-C8, AD-C14: thresholds and assumptions

- STAGES and CHAPTERS are versioned data. A version that raises a threshold lowers a derived stage, violating AD-C11 and invalidating coat gates. Require thresholds non-increasing across versions.
- "Chapter boundaries equal Stage thresholds" holds for 25 and 67 only; Little panda at 7 is not a chapter boundary, and `energy_goal` switches at 8, not 7.
- The memlog's open question (4 stages and 25, or add Teen at 22/42) was dropped from the spine. The memlog also tags D1 (server-authoritative) and D2 (server-derived chain) as `[ASSUMPTION: confirm in review]`; the spine states them as settled.
- The Return Story variant has no persisted column, so two devices can show different stories for one Adventure. Add `story_id` assigned at `send`.
- The hatch trigger, owner and key are undefined; the Deferred list never mentions hatch. The `recovery_required` path (parent AD-1) leaves an anonymous ledger orphaned; say so in Deferred.

### F12. AD-C1 is not mechanically enforceable

`.oxlintrc.json` has only a `complexity` rule. "Other domains never import `companion/data`" needs a restricted-import rule and a named public barrel (`src/domains/companion/index.ts`). Parent AD-4 is not in `binds`: the Home Today list must read `next_action` from Journey's single projection, not compute its own.

### F13. Convention gaps

RPC names, argument lists and the version suffix are not tabled; the ER diagram uses `CHAPTER` and `CATALOG_ITEM`, contradicting the `companion_` naming convention. AD-C6 reads `insight_time_contexts` (a reverse dependency on an Insights table); the spine surfaces it in Conflicts but the diagram and AD-C6 treat it as settled instead of an open parent question.

---

## Deferred check

Items that can make two units diverge and need an owner, a blocker marker, or an AD: standalone-completion source (F1), the completion event contract (F1), hatch (F11), anonymous recovery economy (F11), Bamboo earn-only (F6). "Ledger export and deletion on account removal" is partly decided by AD-C3's cascade; say so, and check that every `companion_*` FK uses `on delete cascade` since `delete-user-auth` relies on it.
