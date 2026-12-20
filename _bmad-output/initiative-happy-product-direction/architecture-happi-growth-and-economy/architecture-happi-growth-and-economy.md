---
name: "Happi Growth, Adventures and Bamboo"
type: architecture-spine
purpose: build-substrate
altitude: feature
paradigm: "Ledger-backed state machine with derived progression"
scope: "How Happi grows, how Adventures chain, how every activity, the Today list and Quests earn Bamboo, and how Bamboo is owned and spent. Server-owned decisions, client rendering."
status: final
created: "2026-11-28"
updated: "2026-11-29"
revision: 2
binds: ["AD-1", "AD-2", "AD-3", "AD-4", "AD-5", "AD-7", "AD-8", "AD-9"]
sources:
  - "_bmad-output/initiative-happy-product-direction/architecture-happy-product-direction/architecture-happy-product-direction.md"
  - "docs/research/mascot-growth-and-economy.md"
  - "docs/research/adventure-design.md"
  - ".agents/happi-closet.js"
companions:
  - "_bmad-output/initiative-happy-product-direction/architecture-happi-growth-and-economy/architecture-happi-growth-and-economy.html"
---

# Architecture Spine: Happi Growth, Adventures and Bamboo

## Design Paradigm

A ledger-backed state machine with derived progression. Currency is an append-only log of signed deltas. Progress (balance, phase, stage, chapter, days logged, quest progress) is derived on read from facts and never stored as a second counter. Server functions are the only writers. The client renders what they return and keeps a read-only cache.

- Presentation: `src/domains/companion/ui` (Home card, Wardrobe, Return Story, Quests).
- Orchestration: `src/domains/companion/domain` (hooks, selectors, snapshot types).
- Data access: `src/domains/companion/data` (typed remote procedure calls, RPCs, through TanStack Query).
- Persistence and decisions: Supabase Postgres functions, row-level security (RLS), the Companion projector.

Terms: **Energy** fills the Adventure card and is never spent on anything else. **Bamboo** is the only currency; it buys Wardrobe Items, Coats and Den options. A **rung** is the pay row for one activity kind (AD-C17). The **day key** is the user's local date, made monotonic (AD-C7). A **Find** is an Item granted by the chapter table, never sold.

## Release Blockers

No Companion migration or code ships until all of these are done. This is the only list; other sections link here.

| # | Blocker | Owner | Rule |
| --- | --- | --- | --- |
| B1 | Completions become server-sequenced facts written only by database triggers | Practice | AD-C2 |
| B2 | Each activity table gets its acknowledge trigger (moods, journal, Thought Catcher, exercises, calm, habits, lessons) | Each activity owner | AD-C17. An activity without it shows tasks but pays nothing; release needs at least checkin and practice. |
| B3 | Zone writes move behind the time-context owner's definer function; client write access to `insight_time_contexts` dropped | Time context owner | AD-C7 |
| B4 | Preview and production Supabase projects separated | Operations | Operational Envelope |
| B5 | Service-role keys in `supabase/setup-cron-jobs.sql` and Edge Functions rotated and removed from tracked files | Operations | Operational Envelope |
| B6 | Coin wallet captured in a migration, then made read-only; minimum app version raised past every coin-earning build | Rewards owner | AD-C16 |

## Inherited Invariants

| Inherited | From parent | Binds here |
| --- | --- | --- |
| AD-1 | architecture-happy-product-direction | Identity: every Companion row keys on `auth.users.id`; the ledger follows an anonymous user through `linked`. On `recovery_required` the rows stay under the anonymous id (AD-C12). |
| AD-2 | architecture-happy-product-direction | One canonical model per domain: Companion owns Energy, Bamboo, Adventures, Quests and the Closet; Practice owns completions and the Today list; days logged is read, never re-modelled. |
| AD-3 | architecture-happy-product-direction | One write path, idempotency key, explicit saved result, `projection_pending` while the projector catches up. The completion event it needs is blocker B1. |
| AD-4 | architecture-happy-product-direction | Journey owns the shared next action; Companion never writes it. |
| AD-5 | architecture-happy-product-direction | Time: pinned IANA zone, timezone epoch, `local_date`; AD-C7 reads it through one function, stores the day key on each completion and makes it monotonic. |
| AD-7 | architecture-happy-product-direction | Telemetry carries metadata only; the crisis `quiet` signal never leaves the device (AD-C10). |
| AD-8 | architecture-happy-product-direction | Saved and unsynced stay distinct: a queued completion pays nothing until acknowledged; queued closet and Today list edits show as unsynced. |
| AD-9 | architecture-happy-product-direction | Dependency direction: UI to orchestration to data; Insights read-only; Practice does not import Companion. The legacy coin wallet is the named exception AD-C16 retires. |

Conflicts with the parent, surfaced and not overridden (the ones that block release are B1 to B6 above):

- **Completions are client-written and unsequenced** (B1), **the "pinned" zone follows the device** (B3), **preview builds point at production** (B4), **service-role keys in tracked files** (B5).
- **Parent Stack table.** Pins Expo 56.0.12, RN 0.85.3, Expo Router 56.2.11, React 19.2.3. The repo is on Expo ^58.0.24, RN 0.88.1, Expo Router ~58.0.31, React 19.3.0. This spine pins the repo's versions. Parent owner updates its table.
- **Parent AD-8 replay order.** Replays by device `created_at`, which a clock change can reorder. Suggest a local monotonic `seq`. Companion inherits whatever the parent fixes.
- **Parent operational boundary.** iOS-only; the repo also configures Android. AD-C14 covers both platforms.
- **PRD FR-17 sells at 50% of list.** AD-C11 sells at 50% of price paid, so a later price rise cannot mint Bamboo. PRD follows this spine (confirmed 2026-11-29).
- **A live coin wallet already exists.** AD-C16 retires it without conversion (decided 2026-11-29, blocker B6).
- **Streak, XP and achievement copy elsewhere.** Existing engagement docs specify streaks and push copy that conflict with AD-C12. AD-C12 binds Companion surfaces only. Product owner decides the rest.

## Invariants & Rules

### AD-C1 — One Companion domain owns Energy, Bamboo, Adventures, Quests and the Closet

- **Binds:** Home, Wardrobe, Return Story, Quests, every practice screen, Insights readers
- **Prevents:** A practice screen, Home or Wardrobe writing Bamboo, stage or ownership directly (the mockup does: screens call `Closet.earn`); an import cycle between Practice and Companion.
- **Rule:** `src/domains/companion/{domain,data,ui}` is the only writer of `companion_*` tables, and only through the RPCs named in these ADs. Its only public entry is `src/domains/companion/index.ts`, enforced by a `no-restricted-imports` lint rule. Practice imports nothing from Companion; Companion imports only `practice/contracts`. The "+N Bamboo" chip is hosted at the app shell (`RewardChipHost`, subscribed to the Companion snapshot), so practice screens never import Companion hooks. Companion never writes the Journey-owned `next_action` (parent AD-4).

### AD-C2 — Pay input is a server-sequenced fact, never a client claim

- **Binds:** every activity table, `practice_completions`, the projector
- **Prevents:** Paying on tap or on a forged kind; a completion skipped by an out-of-order sequence; a temporary error dropping pay forever; one completion counted on two days; a failed payout rolling back the user's journal save.
- **Rule:** `practice_completions` is written only by `practice_acknowledge_v1`, a Practice-owned `SECURITY DEFINER` function called by an `AFTER INSERT` trigger on each activity table (AD-C17); `insert`, `update` and `delete` are revoked from `authenticated` and the function is not exposed to PostgREST. The trigger passes `NEW.id`, `NEW.user_id` and the table name; the function derives `completion_kind` from a fixed `source_table → kind` map (never from the caller), inserts `{id, user_id, kind, source_table, source_id, completed_at, acknowledged_at = now(), local_day_key}` with `unique(source_table, source_id)` and `on conflict do nothing`, and never rewrites a stored row. `local_day_key` is computed once here through the time-context function (AD-C7) and is the day every reader uses: caps, Energy, Today list, quests, days logged. The trigger then calls the projector inside a `BEGIN … EXCEPTION` block with `lock_timeout = 2s`, so a payout error never rolls back the activity write. A `pg_cron` sweep every minute projects any completion with no `companion_projection` row. There is no cursor: `companion_projection(completion_id primary key, outcome, attempts, reason)` marks each completion done, so commit order cannot skip one. Lock timeouts, serialization failures and statement timeouts are retried without limit; only a deterministic failure (no rung for the kind, a constraint the data itself breaks) counts toward 3 attempts, after which the row is marked `skipped` and the nightly check alerts. `companion_reproject(completion_id)` replays a skipped row under its original keys once fixed. The projector runs only in the database. While `earn_enabled` is false the projector writes nothing and the completions wait; on resume they pay under their stored day keys.

### AD-C3 — The ledger is append-only with closed enums; Bamboo is earn-only

- **Binds:** Bamboo, Energy, purchases, sales, gifts, quest rewards, every currency change
- **Prevents:** Two code paths mutating a balance, a balance nobody can reconstruct (the mockup keeps a counter and a ledger cut to 200 rows), reasons two engineers spell differently, Bamboo bought with money.
- **Rule:** `companion_ledger` rows are immutable signed deltas `{seq, user_id, currency: energy|bamboo, amount, reason, rung, completion_id, source_kind, source_id, idempotency_key, request_hash, local_day_key, config_version, created_at}` with `unique(user_id, idempotency_key)`. `reason` is a closed enum: `earn` (kind in `rung`, AD-C17), `full_energy`, `adventure_return`, `gift_hatch`, `quest_reward`, `purchase`, `sale`. `companion_balance` holds a cached Bamboo balance written in the same transaction with `CHECK (bamboo >= 0)`; it always equals `SUM(amount)` over Bamboo rows. Energy is not a balance: the card value is derived (AD-C5). Bamboo is never sold for money. No row ever reduces a user's Bamboo except their own `purchase`. An over-payment from a bug is not clawed back: the fix is the kill switch plus a new config version, and the daily ceiling bounds the loss. Rows are deleted only by account-deletion cascade.

### AD-C4 — Every write is one locked transaction, with one key per ledger row

- **Binds:** projector, sync, send, skip, arrive, buy, sell, rest, claim, init
- **Prevents:** A cap overshot by two concurrent runs, a bonus or gift paid twice, two creators of the Adventure row, an honest retry rejected because config changed.
- **Rule:** Every Companion write starts with `SELECT … FROM companion_balance WHERE user_id = auth.uid() FOR UPDATE`, then settles (AD-C5), then reads caps, the Energy card, phase and `adventures_completed`. The row is created by an idempotent `companion_init(tz)`, which pays the hatch gift under key `gift:hatch` and pins the zone if absent (AD-C7). Keys, one per ledger row: `earn:<completion_id>:energy`, `earn:<completion_id>:bamboo`, `full:<adventure_id>`, `arrive:<adventure_id>:pay`, `gift:hatch`, `buy:<intent_id>`, `sell:<intent_id>`, `rest:<intent_id>`, `quest:<quest_id>:<period_key>:<star>`. A zero-amount row is written for any effect that pays nothing, so the key is consumed. `request_hash` is the hash of what the caller sent (item id, expected price, quest id and period); an identical replay returns `already` with the stored outcome, a different request under a used key returns `key_conflict`. Amounts are never part of the comparison. User-callable RPCs read `auth.uid()` and never accept a `user_id`; every definer function sets `search_path`; `EXECUTE` is revoked from public and anon; tables follow the repo's revoke-then-grant pattern. Supabase's linter flags definer functions that signed-in users can call (rule 0029); that warning is acknowledged for the named RPCs only.

### AD-C5 — Phase is derived from timestamps; arrival is settled by the server

- **Binds:** Home, Return Story, send/skip/arrive/sync RPCs, the Energy card
- **Prevents:** Stuck or contradictory phases (the mockup stores `phase`); earning frozen because the client never called `arrive`; a lost Energy day; a region chosen twice.
- **Rule:** One `companion_adventure` row per Adventure: `{id, user_id, step, earned_day_key, region_id, story_id, started_at, ends_at, arrived_at, arrived_day_key, story_seen_at, bamboo_paid}` with `unique(user_id, step)`, `unique(user_id, earned_day_key)`, a partial unique index `(user_id) WHERE arrived_at IS NULL`, and `CHECK ((started_at IS NULL AND ends_at IS NULL) OR (ends_at >= started_at AND ends_at <= started_at + interval '30 minutes'))`. **Energy:** the card value is the sum of Energy rows written since the last Adventure was earned; it never resets on a new day. An Energy row pays `min(rung, goal - card)`; when the card reaches the goal the projector inserts the Adventure row (step only) and the 30 Bamboo `full_energy` row in the same transaction. **Send** sets `region_id`, `story_id` (AD-C9), `started_at` and `ends_at = started_at + 30 min` from the server clock; region is written nowhere else. **Settle** runs first in every write: an Adventure with `ends_at <= now()` and `arrived_at IS NULL` is arrived (`arrived_at`, `arrived_day_key`, return pay, Finds) in that transaction, so a crash or an unopened Return Story never stops earning. The Return Story shows while `arrived_at IS NOT NULL AND story_seen_at IS NULL`; `companion_story_seen_v1(adventure_id)` sets it. **Pay** is two predicates over the completion's stored day key: Energy pays when no Adventure is open and none has `earned_day_key` equal to it; practice Bamboo pays when an Adventure has `arrived_day_key` equal to it. Phase label by priority `away > back > ready > returned > charging`. With an unsent `ready` Adventure the Home card says "Send Happi on today's Adventure to start earning again"; the Energy is kept for the next card.

### AD-C6 — Completion is a timestamp comparison made by the server at call time

- **Binds:** arrive, skip, countdown UI, local notification
- **Prevents:** A timer, notification, background task or the device clock completing an Adventure; a skip after return breaking the row check.
- **Rule:** `arrive` settles (AD-C5) and returns `not_sent` when `started_at IS NULL`, `too_early(remaining_ms)` when `now() < ends_at`, `already` when arrived. The client renders `ends_at - (device_now + server_offset)`, the offset coming from `server_now` in the last RPC response. The notification and any in-app timer are display hints only. `skip` requires `started_at IS NOT NULL AND arrived_at IS NULL AND now() < ends_at` (else `not_away`) and sets `ends_at = now()`, then settles. Skip is allowed: the 30 minutes is pacing, not an anti-cheat; one Adventure a day and the caps bound earning. The 30 minutes is never measured with `performance.now()` or any device uptime clock.

### AD-C7 — One monotonic day key, from a zone only the server pins, stamped once per completion

- **Binds:** Energy, per-rung cap, daily earn cap, one Adventure per day, Today list, quests, days logged, Insights
- **Prevents:** Home, caps and Insights disagreeing about "today"; zone flips, travel or daylight saving time (DST) handing out a second day; one completion counted on two days.
- **Rule:** The time-context owner exposes `user_day_key(user, at)`, which runs under the user lock and returns `greatest(local_date(at, pinned_zone, offset), last_day_key)`, capped at the UTC date plus one; `last_day_key` never decreases. Every row that depends on a day stores the key once, at write time, and is never recomputed. A completion's key is stamped at acknowledge (AD-C2), so an offline completion from yesterday that syncs today counts today, everywhere. Westward travel can hold the key for up to one extra day; no key is ever repeated or skipped twice. The zone is written only by the time-context owner's `SECURITY DEFINER` function (B3); `companion_init(tz)` pins it when absent. A zone change is an explicit reset, allowed at most once in any 7 days, except that the first change within 7 days of the first pin is free; it applies from the next key. The day-boundary offset (0 = local midnight) changes the same way. Days logged is `count(distinct local_day_key)` over `practice_completions`: derived, never stored, never reset. `rest` is not a completion, so it is never counted.

### AD-C8 — Growth is one counter; stage derives from it and never drops

- **Binds:** stage label, Wardrobe gates (Coats), stage-up ceremony
- **Prevents:** Stage stored in two places; a stage that falls when config changes; a worn Coat that becomes locked.
- **Rule:** `adventures_completed = count(companion_adventure WHERE arrived_at IS NOT NULL)`. Stage = last row of `STAGES` with `at <= adventures_completed` (Cub 0, Little panda 7, Young panda 25, Grown panda 67). Only settle can raise the count; nothing lowers it. Released `STAGES.at` values are immutable; a new version may only append stages. The stage-up ceremony fires on the client when the derived stage exceeds `companion_closet.last_stage_seen`, written with `GREATEST`. [ADOPTED]

### AD-C9 — The chapter table decides where the next Adventure goes

- **Binds:** send, Return Story, Find grants, region unlock, Wander, Trail map
- **Prevents:** The mockup's dead end (Home sends `bamboo` forever, Sakura Summit unreachable, Finds gone after three); user- or practice-picked regions forking progression; an appended chapter rewriting history; a Find lost or hidden.
- **Rule:** `send` takes no region. `CHAPTERS {chapter_id, order, region_id, from_step, to_step, stories[], finds[{step, item_id}]}`: Every chapter is one scene of exactly 10 steps: Bamboo Trail is steps 1-10 and Sakura Summit 11-20. Stages count Adventures (AD-C8) and chapters count steps, both from `adventures_completed`, so Little (7) falls inside the Bamboo Trail and Young (25) and Grown (67) fall in scenes not yet added. At `send` the server picks the first chapter by `order` with `from_step <= step` that has a story the user has not been sent, and that chapter's next unsent story; when none has one it picks the next story from the Wander pool, which pays Bamboo only (with two scenes seeded, every send from step 21 until a third is appended). The choice is stored on the row (`region_id`, `story_id`) and never re-derived, so an appended chapter changes only future sends. A chapter has no `minStage`; `locked` applies to Coats and Den options only. Finds are granted by set union: settle and `companion_migrate_catalog()` each grant, in one transaction, every Find with `step <= adventures_completed` the user does not own, as `companion_owned` rows with `source = find` and `granted_in = <adventure_id | catalog:<version>>`; the Return Story lists every Find whose `granted_in` is that Adventure. A seed validator fails the migration unless the first `from_step = 1`, every later `from_step = previous.to_step + 1`, every chapter has `to_step = from_step + 9`, and every Find `step` lies inside its chapter. The story variant comes from the kind of the latest completion at `send`; it never changes region, step, pay or Find. On a stage-up arrival the client shows the Return Story, then the Find cards, then the stage-up. The Trail map is a read-only view of the current scene's 10 stops, built from `CHAPTERS` and the user's `companion_adventure` rows: each stop is done, current or next, a done stop shows its Find, and the following scene shows as a locked preview until its `from_step`. It stores nothing. [ADOPTED; appended chapters per AD-C20]

### AD-C10 — Pay rules live in one config: flat, capped per completion, phase-gated

- **Binds:** every earn, the Energy card, chips, Today list
- **Prevents:** Effort-scaled rewards, farming, a client display that differs from what the server paid, one completion using a cap twice.
- **Rule:** One versioned `economy_config` holds: the rungs (AD-C17 is the only list); `rest 5/0` (Energy/Bamboo), cap 1; `energy_goal` 15 below 8 completed Adventures, else 20; `full_energy_bamboo` 30; hatch gift 100; `return_pay` `[20, 27, 34]`, used as `return_pay[(step - 1) mod 3]` for every step, Wander included; `daily_earn_bamboo_cap` 120; `earn_enabled`. "Energy pays" and "Bamboo pays" are the two predicates in AD-C5; a completion that matches neither still writes zero rows. Per-rung cap: at most 3 completions of a kind earn on a day key, counted per completion, so one completion that pays both Energy and Bamboo uses one slot. The daily cap is an amount: a Bamboo earn row pays `min(rung, 120 - earned_today)`, so the last row can be partial. The 120 covers practice Bamboo only; full Energy, return pay, gifts and quest rewards are outside it. Hard daily ceiling: 120 + 30 + 34 + 15 daily quests = 199 Bamboo, plus at most 90 a week from weekly stars. `rest` ("Not today") is written by `companion_rest(intent_id)`, is not a Practice completion, and is excluded from days logged and Practice and Insights counts. Each row is stamped with the `config_version` in force when projected. The client renders the amounts, phase and reason the RPC returns and never recomputes pay. **Crisis quiet:** when the Journal safety check matches on the device, the client tells `RewardChipHost` to suppress the chip and burst for that source id; nothing about it is sent or stored, and the server pays as usual (parent AD-7).

### AD-C11 — Purchases and sales are single transactions priced by the server

- **Binds:** Wardrobe Items, Coats, Den options, daily picks, sell-back
- **Prevents:** Double-spend or double-sell across devices, stale-price purchases, buy-sell arbitrage, selling gifts or Finds, a Coat bought below its stage, a sold item still shown in a saved Look.
- **Rule:** `companion_owned(user_id, kind item|coat|den, item_id, source buy|find|gift|starter, price_paid, catalog_version, granted_in, acquired_at)` has primary key `(user_id, kind, item_id)`; Den ids are `slot:option`. `buy(item_id, expected_price, intent_id)` runs under the lock and checks, in order: the item exists in the current catalog (`unknown`), is not retired (`retired`), is buyable (Finds and gifts are not: `not_buyable`), is not owned (`owned`), is not `locked` by stage (`locked`), the price matches (`price_changed(price)`), and `balance >= price` (`poor`); then it writes ledger, ownership and balance in one transaction. `buy` does not equip. `sell(kind, item_id, intent_id)` applies only to `source = buy` Items and Den options: Coats, Finds, gifts and starters return `not_sellable`, an equipped one returns `worn`. It deletes the ownership row with `DELETE … RETURNING` (no row: `not_owned`, so a second device's sell fails), pays `floor(price_paid * SELL_RATIO)` with `SELL_RATIO < 1` enforced by a `CHECK`, and removes the id from every saved Look in `companion_closet` in the same transaction. A sold item can be bought again at the current price. Daily picks: on the first write of a day key the server stores `companion_daily_pick(user_id, day_key, item_ids[])`, three items ranked by `hash(user_id, day_key, item_id)` among items that are buyable, unretired, unlocked and unowned at that moment; picks stay fixed for the day and an owned pick shows as owned. Pick price is `list - floor(list / 5)` (20% off, rounded in the user's favour). Buy and sell need a connection: an offline tap fails at once with `offline` and the sheet says "Reconnect to shop". No randomized Item is sold. Any premium random pack needs odds disclosure first.

### AD-C12 — Nothing earned is ever taken away

- **Binds:** all Companion mutations, all Companion copy
- **Prevents:** Loss framing, clawbacks and shame mechanics in a mental-health product.
- **Rule:** No mutation reduces Energy on the card, Bamboo, Adventures, owned items or days logged, except the user's own buy or sell. Energy carries over until the card fills; a new day, absence, a missed day, SOS, a clock change, a paused or failed projector, or a catalog update removes nothing; a retired Item stays owned. A day with no practice changes no state. Copy on Companion surfaces and notifications shows cumulative counts ("42 days of practice"), never consecutive ones. When parent AD-1 reaches `recovery_required`, the anonymous user's rows stay under the anonymous id, the app shows the active identity's snapshot, and the copy is "Your Happi from this device is saved"; Companion never merges identities. The retired coin balance (AD-C16) is outside this rule by product decision; its one-time notice names what stays.

### AD-C13 — Cosmetic state is a separate, queued, per-field-merged row

- **Binds:** equipped Items, colour, Den layout, saved Looks, last stage seen, snapshot cache
- **Prevents:** Wardrobe edits entering the money path; offline wear that vanishes on the next fetch; one device overwriting another's whole closet; one user's snapshot showing for another.
- **Rule:** `companion_closet {equipped, colour, den, looks, last_stage_seen, revision}` is presentation only and never touches Bamboo or ownership; only `sell` writes it from the money path, to drop a sold id from Looks. Offline cosmetic edits are queued as `UnsyncedOperationV1{entity_type: companion_closet}` (parent AD-8) and shown as unsynced until acknowledged. The server merges per field (`equipped` and `den` per slot, `colour`, `looks` by id), increments `revision`, and drops ids the user does not own. The client caches the last server snapshot in AsyncStorage at `companion:snapshot:<user_id>`, cleared on any `identity_ready` change. The cache is read-only for money fields: `send`, `arrive`, `skip`, `buy`, `sell`, `rest` and `claim` need a connection, and offline Home shows the cached phase with "Reconnect to send Happi".

### AD-C14 — One pending notification per Adventure, never the source of truth

- **Binds:** send, arrive, skip, reminder opt-in, foreground reconcile
- **Prevents:** Completion that depends on a notification; two devices pushing twice; Play policy rejection; pushy copy; the user's own reminders pushed out.
- **Rule:** After a `send` ack the client schedules one local notification with a `DATE` trigger at `ends_at`, identifier `adventure:<adventure_id>`. It cancels it on `arrive`/`skip` and on any foreground snapshot whose `arrived_at` is set. Opening from it only navigates to Home. Scheduling goes through the app's one shared notification handler, which counts pending requests: iOS keeps at most 64, so at 60 or more the Adventure notification is not scheduled and `notification_skipped_limit` is logged; the user's reminders always win. Permission is asked only through the existing reminder opt-in; a denied, late or missing notification changes nothing else. Default `bestEffort` delivery; `USE_EXACT_ALARM` is never declared and `SCHEDULE_EXACT_ALARM` is not requested. Copy: "Happi is back with a story.", never "Happi is waiting".

### AD-C15 — Catalog, chapters, quests and constants are versioned data, append-only once released

- **Binds:** Items, Coats, Den options, Chapters, Stages, Quests, task templates, economy config
- **Prevents:** Prices, Finds or quest rewards in UI code; a release needed for new content; owned items vanishing; colliding ids; a kind with no pay rule.
- **Rule:** Items, Coats, Den options, Chapters, Stages, quest definitions, task templates and economy constants live in seeded tables stamped with `catalog_version`; clients read them and never write them. New content ships as a new version through a migration; a released row is never edited or deleted. Ids are stable slugs, unique per kind, never reused; Den ids are `slot:option`. `retired_at` hides an Item from the shop without removing it from owners. A seed validator fails the migration on duplicate ids, an edit to a released row, the chapter rules in AD-C9, a `completion_kind` with no rung (AD-C17), fewer than 3 starter daily quests, or a spend quest that breaks AD-C19's reward bound.

### AD-C16 — Bamboo is the only soft currency; coins retire without conversion

- **Binds:** the coin wallet (`user_wallet`, `coin_transactions`, `user_rewards`), `RewardsProvider`, the Rewards Shop, the journal and emotion-logger earn calls
- **Prevents:** Two soft currencies, two ledgers and two shops side by side; a client read-modify-write wallet beside a server ledger; old clients still minting coins; a forged coin balance turning into Bamboo.
- **Rule:** Today a client-side wallet (`hooks/data/useRewards.ts`, `RewardsProvider`) adds to `user_wallet`, writes `coin_transactions` and sells themes, avatars, prompt packs and animations; its tables have no migration in `supabase/migrations`. Companion never reads or writes it. At release (blocker B6): a migration first captures the wallet tables as they are, then revokes `insert`, `update` and `delete` on them from `authenticated`, so no client can write coins; the coin earn calls and the Rewards Shop screen are removed; the minimum supported app version is raised past every build that earns coins. Coins are not converted: every user starts Bamboo from the hatch gift (100) and earns from there. Coin purchases already made stay unlocked where they live, read from `user_rewards`. Users who had coins see one notice: "Coins are retired. Everything you unlocked stays yours. Happi gave you 100 Bamboo to start." Any future theme is a Bamboo catalog kind sold through AD-C11. XP, insight points and streak tables are not soft currencies and stay out of scope. [ADOPTED 2026-11-29]

### AD-C17 — Every activity pays through one kind list, one trigger and one daily cap

- **Binds:** moods, journal, Thought Catcher, CBT exercises, calm, habits, course lessons, the projector, `economy_config`
- **Prevents:** Each activity writing Bamboo its own way; a kind with no pay rule; a new activity raising the daily ceiling; self-made habits filling the Adventure card; journal text or mood values reaching the money path.
- **Rule:** This is the only kind list. `completion_kind` is the closed enum `{checkin, journal, catch, practice, calm, habit, lesson}`, mapped from source tables: `moods → checkin`, `journal_records → journal`, Thought Catcher records `→ catch`, exercise completions `→ practice`, calm sessions `→ calm`, `habit_completions → habit`, `user_node_completions → lesson`. Rungs (Energy/Bamboo): checkin 5/5, journal 10/10, catch 10/10, practice 20/20, calm 5/5, habit 0/5, lesson 15/15. Habits pay Bamboo only: a habit is self-defined and self-reported, so it never fills the Adventure card. Each activity owner adds an `AFTER INSERT` trigger that calls `practice_acknowledge_v1` (AD-C2); no activity reads or writes `companion_*` and none calls an RPC for pay. Caps per AD-C10. A new activity is a new enum value, a source mapping and a rung in a new config version, never a new ledger reason. Only ids, kinds and counts cross the boundary, never content.

### AD-C18 — The Today list is a user-edited plan; doneness and pay derive from completions

- **Binds:** Home Today list, add and edit sheets, task templates, habits, reminders
- **Prevents:** A tick that pays without an acknowledged completion; one completion ticking several duplicate tasks; editing or deleting tasks changing earnings.
- **Rule:** Practice owns `today_task {id, user_id, title, emoji, area, link_kind, link_ref, repeat, times_per_day, remind_at, sort_order, paused_at, archived_at, deleted_at, revision}`; Companion never reads it for pay. `link_kind` is a `completion_kind`; `link_ref` optionally pins one exercise, course or habit. A custom task creates a habit and links to it. Doneness is computed on read: the day's completions (by stored day key) are assigned to matching tasks in `sort_order`, each completion to at most one task, and a task is done when its assigned count `>= times_per_day`. `repeat` is once, daily, weekdays or weekly days, with an optional end day key. Skip writes `today_task_skip(task_id, day_key)` and pays nothing. Delete sets `deleted_at` and removes nothing earned. Offline edits queue as `UnsyncedOperationV1{entity_type: today_task}` and merge per field. Templates are a versioned catalog. Hatch seeds four tasks the user can change.

### AD-C19 — Quests are versioned definitions over derived facts; settle and claim are the only writers

- **Binds:** Quests surface, Daily Quests, Weekly Milestones, Special Quests
- **Prevents:** Stored progress drifting from facts; a reward paid twice or a star never paid; a reward lost to a missed claim; picks reshuffling mid-day; buy-claim-sell farming; quests that shame, use streaks, read feelings or read the closet.
- **Rule:** `quest_definition {quest_id, kind daily|weekly|special, area, predicate, target, stars[], reward_bamboo, starter, hint_key, deep_link, catalog_version}` is seeded data (AD-C15). Predicates are a closed set over facts only: `completions(kind, ref)`, `distinct_days(area)`, `tasks_done` (Today tasks done under AD-C18, habit-linked tasks excluded), `adventures_sent`, `stage_at_least`, `region_reached`, `spent_bamboo(kind)` (sum of `purchase` rows), `days_logged`, `kinds_tried`. No predicate reads `companion_closet`, a mood value, content or consecutive days. Progress is evaluated on read over the period's day keys and never stored. Period keys: daily = day key, weekly = ISO week of the day key, special = `all`. **Daily picks:** on the first write of a day key the server stores 3 picks by `hash(user_id, day_key)` from daily definitions whose kind the user completed on an earlier day key, filled from `starter` definitions when fewer qualify; picks stay fixed for the day. **Rewards:** daily 5 each (3 a day); weekly milestones in three areas (practice, journal, calm) pay 10 per star at 2, 4 and 6 days; specials pay 50 to 150 once each, 1,000 in total at launch. All are outside the daily earn cap. **Spend bound:** a `spent_bamboo` quest's reward must be below `target * (1 - SELL_RATIO)`, so buying and selling to meet it always costs more than it pays; the seed validator enforces it. **Writes:** `companion_claim_quest_v1(quest_id, period_key)` re-evaluates under the lock and writes one `quest_reward` row per newly met star under key `quest:<quest_id>:<period_key>:<star>` (daily and special have star 1); unmet returns `not_met`. Settle (AD-C5), which runs in every write including `companion_sync_v1` on app open, credits every met, unclaimed star of a period that has closed by the user's day key, and every met special, under the same keys. So a reward is never lost; a user who never returns is never credited, and loses nothing they could see. There is no nightly quest job.

### AD-C20 — Adventures and the Wardrobe grow by appended versions

- **Binds:** Chapters, Wander, Items, Coats, Den options, seasons, task templates, quests
- **Prevents:** A new chapter renumbering steps users already walked; seasonal items vanishing from owners; drops sized by guesswork.
- **Rule:** A new chapter is appended with `from_step = previous.to_step + 1` and is one scene of 10 steps. Two scenes are designed (steps 1-20). A scene exists once seeded and must be seeded before the first user can reach its `from_step` (day 11 for Sakura Summit, day 21 for a third; one Adventure a day), or those users get Wander, which pays Bamboo only, until it is. A user already past it keeps their history (each row stores its region and story, AD-C9), gets its Finds up to their step by set union on the next settle, and is sent through its stories from the next Adventure on. Wardrobe content ships as catalog versions with optional `available_from` and `available_to`; out of window an Item leaves the shop and stays owned. New item kinds extend the closed `kind` enum by migration. Drop size is steered by one metric, median days of Bamboo on hand, kept under 30: a daily user earns about 108 Bamboo a day and can buy the launch catalog (6,410) by about day 58, so the first drop ships by day 45 and each later drop is priced at no less than 30 days of median earning.

```mermaid
flowchart TD
  Act[Activity tables] -->|AFTER INSERT trigger| Ack[practice_acknowledge_v1]
  Ack --> PC[practice_completions with day key]
  PC --> Proj[Companion projector, in DB]
  Sweep[pg_cron sweep, 1 min] --> Proj
  UI[Home, Wardrobe, Return Story, Quests] --> Hooks[Companion hooks and selectors]
  Hooks --> Data[Typed RPC calls]
  Data --> RPC[companion RPCs: settle first]
  Proj --> DB[(Companion tables and config)]
  RPC --> DB
  Time[user_day_key] --> Ack
  Time --> RPC
  DB --> Hooks
```

## Consistency Conventions

| Concern | Convention |
| --- | --- |
| Idempotency keys | One per ledger row (AD-C4). The client mints an intent id once per sheet and reuses it on retry. Keys are permanent. A zero-amount row consumes the key when an effect pays nothing. Replays compare `request_hash`, never amounts. |
| Names | Tables and RPCs use `companion_`; RPCs end in a version (`_v1`). Ledger reasons are the closed enum in AD-C3; kinds are the closed enum in AD-C17. Item ids are stable slugs, unique per kind, never reused; Den ids are `slot:option`. |
| Time | Instants are UTC ISO 8601. Day-dependent rows store `local_day_key`, stamped once at write. The client reads `server_now` from each response for countdowns. |
| Results | Every RPC returns the new snapshot plus one typed outcome: `ok`, `already`, `key_conflict`, `paused`, `offline` (client-side), `too_early`, `not_sent`, `not_away`, `price_changed`, `poor`, `owned`, `not_owned`, `unknown`, `retired`, `not_buyable`, `not_sellable`, `worn`, `locked`, `not_met`, `capped`. |
| Kill switch | `earn_enabled = false`: the projector pauses and completions wait; buy, sell, send, arrive, skip, rest and claim return `paused`; reads still work. |
| Client state | TanStack Query for reads and mutations; money mutations use `networkMode: 'always'` so an offline tap fails at once. Redux holds no money state. The AsyncStorage snapshot is keyed by user id. |
| RPC hardening | Read `auth.uid()`; never accept a `user_id`; set `search_path`; revoke execute from public and anon; revoke-then-grant tables. The projector and acknowledge function live in a schema PostgREST does not expose. |
| Telemetry | Metadata only: rung, phase, outcome, amounts, counts. Never free text, never the crisis signal. |

## Stack

| Name | Version |
| --- | --- |
| Expo | ^58.0.24 |
| React Native | 0.88.1 |
| React | 19.3.0 |
| Expo Router | ~58.0.31 |
| expo-notifications | ~58.1.9 |
| expo-localization | ~58.0.5 |
| Supabase JS | ^2.75.0 |
| TanStack Query | ^5.90.4 |
| Redux Toolkit | ^2.11.2 |
| AsyncStorage | 2.2.0 |
| PostHog React Native | ^4.78.4 |
| TypeScript | ~6.0.3 |
| pg_cron (Supabase) | enabled extension |

## Structural Seed

```text
src/domains/companion/
  domain/   # snapshot types, selectors, copy keys
  data/     # typed RPC calls, snapshot cache
  ui/       # Home Energy card, Wardrobe, Return Story, Quests
supabase/
  migrations/  # companion_* tables, RLS, RPCs, triggers, seeded config and catalog
```

```mermaid
erDiagram
  AUTH_USER ||--o{ COMPANION_LEDGER : has
  AUTH_USER ||--o{ COMPANION_ADVENTURE : has
  AUTH_USER ||--o{ COMPANION_OWNED : owns
  AUTH_USER ||--|| COMPANION_CLOSET : wears
  AUTH_USER ||--|| COMPANION_BALANCE : caches
  AUTH_USER ||--o{ COMPANION_DAILY_PICK : "picks per day"
  PRACTICE_COMPLETIONS ||--o| COMPANION_PROJECTION : "projected once"
  PRACTICE_COMPLETIONS ||--o{ COMPANION_LEDGER : "pays"
  COMPANION_ADVENTURE }o--|| CHAPTER : "story in"
  COMPANION_ADVENTURE ||--o{ COMPANION_OWNED : "grants Finds"
  COMPANION_OWNED }o--|| CATALOG_ITEM : "refers to"
  QUEST_DEFINITION ||--o{ COMPANION_LEDGER : "rewards"
```

## Operational Envelope

- **Environments:** local Supabase with synthetic data, a separate preview project, and production (B4).
- **Promotion:** additive migrations first, then versioned RPCs that tolerate the previous client (over-the-air JavaScript can lag the database), then the app with the raised minimum version (B6). Catalog versions are seeded by the migration.
- **Kill switch:** `economy_config.earn_enabled`, semantics in Consistency Conventions.
- **Secrets:** none added. Service-role keys rotated before release (B5).
- **Jobs:** `pg_cron` runs the projector sweep every minute and the invariant check nightly. No other scheduled job.
- **Invariants, nightly:** writes `companion_invariant_log` and alerts the on-call owner. Cached balance equals the Bamboo ledger sum; no balance below zero; at most one open Adventure; at most one Adventure per earned day; no kind above 3 earning completions per day key; no day above 120 earn Bamboo; no completion older than 10 minutes without a projection row; no `skipped` projection unreviewed; the last day key never decreasing; every Find at or below Adventures completed is owned; no Adventure with `ends_at` older than 24 hours left unarrived.
- **Observability:** metadata only. Earn by rung and outcome; `capped`, `too_early`, `price_changed`, `key_conflict` and `paused` rates; projector lag; send rate on Ready days; Return Story seen within 24 hours; quest credits by claim versus settle; median days of Bamboo on hand.
- **Rollback:** applied migrations are not undone; use additive changes and the kill switch. A bad constant ships as a new `economy_config` version. An over-payment is not reversed (AD-C3).
- **Retention and deletion:** the ledger deletes with the account (cascade); export and retention wait on the parent's privacy work.

Deployment: Supabase hosts the tables, functions, triggers, projector and jobs; the app is the only client.

## Capability → Architecture Map

| Capability / Area | Lives in | Governed by |
| --- | --- | --- |
| Pay input | activity triggers, `practice_acknowledge_v1`, projector | AD-C2, AD-C17 |
| Write discipline: lock, keys, hardening | every Companion RPC | AD-C3, AD-C4 |
| Energy and the daily Adventure | `companion_adventure`, send/arrive/skip, settle | AD-C5, AD-C6 |
| Day key | `user_day_key`, time-context owner | AD-C7 |
| Growth: stage and chapter | derived from `adventures_completed` | AD-C8, AD-C9 |
| Trail map | derived view of `CHAPTERS` and `companion_adventure` | AD-C9 |
| Pay amounts and caps | `economy_config` | AD-C10, AD-C17 |
| Bamboo ledger | `companion_ledger`, `companion_balance` | AD-C3 |
| Buying, selling, daily picks | buy and sell RPCs, `companion_owned`, `companion_daily_pick` | AD-C11 |
| Wearing and Den layout | `companion_closet`, snapshot cache | AD-C13 |
| Adventure-end notification | client scheduler | AD-C14 |
| Catalog, chapters, quests, constants | seeded versioned tables | AD-C15 |
| No loss, cumulative copy | all Companion mutations and copy | AD-C12 |
| Retiring coins | wallet migration, app minimum version | AD-C16 |
| Today list | `today_task`, Practice | AD-C18 |
| Quests | `quest_definition`, claim, settle | AD-C19 |
| New chapters and drops | appended catalog versions | AD-C20 |
| Import boundary | `src/domains/companion/index.ts` | AD-C1 |

## Deferred

- Size and cadence of drops after the first. Content lead. AD-C20 fixes the signal and the floor.
- Visual growth: Happi changes size or proportions by stage. Runtime and art. Today a stage is a label and a set of gates.
- Story content: 20 step stories for the two designed scenes (10 each), 10 more per added scene, a Wander pool, and a postcard or souvenir for returns with no Find. Content lead. A dependency of AD-C9, not a decision of it.
- Travel (user-picked destinations), Little Friends, goal buddies, Discovery, postcard album, a paid seasonal track. Reopen per feature. Each must pay through AD-C10's config and AD-C3's ledger.
- Premium cosmetics. Product owner. If sold for money they are bought directly with in-app purchase and never convert to Bamboo.
- Cross-device live sync. Version 1 refetches on foreground. Reopen if two-device users report stale state.
- Wake-relative day reset (Finch resets 2 hours before wake). One constant in AD-C7, changed only through the reset path.
- Friends and gifting. Needs its own ledger reasons and abuse review.
- Ledger export. Privacy owner, with the parent retention work.
