# Adversarial review: Happi Growth, Adventures and Bamboo spine

Reviewer stance: every pair below obeys every AD (this spine and the parent) to the letter and still builds incompatibly, or the economy lets a user mint pay, lose a Find or get stuck. Nothing in the repo was edited. Severity: S1 breaks the economy or loses user data, S2 breaks a derived value or a story, S3 sharp edge.

## 0. Production facts the spine does not account for

Checked in `supabase/migrations/` and `src/domains/*`. Several holes below follow directly from these.

| # | Fact (evidence) | Why it matters here |
| --- | --- | --- |
| P1 | `practice_completions` has `insert` and `update` RLS policies for the owner. `practice/data/practiceCompletion.repo.ts` writes it with a client `upsert`, and the client supplies `completed_at` (`input.completedAt ?? new Date().toISOString()`). | The table AD-C2 pays from is a client-writable claim, not an acknowledged fact. |
| P2 | The table has no server receipt timestamp, no monotonic sequence, no day key. `id` is a random uuid. | The projector "cursor" in AD-C2 has nothing sound to cursor on. The 48 h clamp in AD-C6 has nothing to clamp against. |
| P3 | `completion_kind` is `'submitted'` for everything. The TS type is the literal `"submitted"` and `isPracticeCompletion` rejects any other value. | Rung mapping (`catch` 10 versus `practice` 20) has no discriminator. Any new kind is silently dropped by the existing reader. |
| P4 | The upsert is `onConflict (user_id, practice_session_id)` and overwrites `completed_at` on every retry. | A retry across midnight moves a completion to another day. |
| P5 | The Insights "projector" is client code (`projectCopingPathObservations`) that rereads all completions and upserts observations. | The precedent a Companion engineer will copy runs on the client. |
| P6 | `insight_time_contexts` RLS is `for all` for the owner. `getOrCreateTimeContext` repins to the device zone and bumps the epoch whenever the device zone differs from the pinned one. All observations are then rewritten with the new `local_date`, zone and epoch. | The "pinned" zone follows the device and is client-writable. This contradicts parent AD-5 ("explicit reset", "without rewriting old observations") and breaks AD-C6's premise. |

## 1. Ranked holes

### H1 (S1). The projector's input and executor are untrusted, unsequenced and unspecified

**Pairs and sequences**

- Engineer A builds the projector as a database job. Engineer B copies the Insights precedent (P5) and builds it client-side: read completions, call an `earn(rung, practice_session_id)` RPC. Both honour AD-C2 literally. B's client chooses the rung.
- Any user, via PostgREST (P1): `insert into practice_completions (..., practice_session_id := gen_random_uuid())` in a loop. Each uuid is a fresh `earn:<uuid>` key. Pay is then bounded only by the daily ceiling (184 Bamboo plus an Adventure and Find per day) with no practice at all. Catalog exhaustion drops from about 111 days to about 35.
- The cursor is `completed_at` (P2, nothing else exists). One device with a wrong clock, or one forged row at +30 days, advances the cursor past every honest completion. Those completions are never projected. An offline completion stamped T1 that syncs after the cursor passed T2 > T1 is skipped forever: lost pay, no error.
- Any completion whose kind does not map (P3), or whose insert violates a constraint, makes the projector retry forever. A single cursor stalls behind it: poison pill. AD-C2's `projection_pending` never clears.
- Whoever reads "the Companion projector" may expose it as an RPC taking `user_id`. A `SECURITY DEFINER` function in `public` is executable by `authenticated` by default, so a user mints for themselves.
- AD-C6's rule "client-supplied `completed_at` accepted only inside [now-48 h, now]" is unenforceable. Companion does not write completions, and P2 means no receipt time exists.

**Missing or loose:** AD-C2 (input trust, cursor key, executor, poison policy), AD-C6 (the 48 h clause is mislocated), AD-C3 (execute privileges).

**Tightened AD-C2 (replaces the Rule)**

> Pay input is a server-sequenced fact, never a client claim. Blocking prerequisites owned by Practice: (a) `practice_completions` gains `ack_seq bigint generated always as identity`, `acknowledged_at timestamptz not null default now()` and `effective_at = least(greatest(completed_at, now() - interval '48 hours'), now())`, all server-written; (b) `insert`/`update` for `authenticated` are revoked and the only writer is a Practice-owned `SECURITY DEFINER` acknowledge function that does insert-on-conflict-do-nothing and returns the stored row on replay (a retry never rewrites `completed_at`); (c) `completion_kind` is a closed enum `{checkin, catch, practice, calm}` set by that function from the source, and `'submitted'` is backfilled away. The Companion projector runs inside the database only (an enqueue trigger plus a drainer, plus `companion_sync()` that drains the caller's own queue), never in client code. Its cursor is `ack_seq` per user, advanced in the same transaction as the ledger rows. A completion that cannot map or fails a constraint is written to `companion_projection_log(ack_seq, outcome=skipped, reason)` and the cursor advances; no `ack_seq` is retried more than 3 times. Projector entry points live in a schema not exposed to PostgREST with `REVOKE ALL FROM public, anon, authenticated`; user-callable RPCs read `auth.uid()` and never accept `user_id`; every definer function sets `search_path`. Phase, day key and caps for a completion are evaluated at projection time under the user lock (AD-C3b). `completed_at`/`effective_at` feed display and Insights only. Delete the 48 h clause from AD-C6.

Consequence to state in the spine: a completion made offline during `away` and projected after `arrive` pays Bamboo. That equals waiting 30 minutes, so it is bounded by the caps. It is accepted on purpose, and the chip copy should say "pending", not "pays nothing", when the phase may change before projection.

### H2 (S1). `nottoday` pays with no practice behind it, and Energy has no per-rung cap (AD-C2 contradicts AD-C9)

**Sequence.** AD-C9 lists `nottoday 5/0`. AD-C2 says every rung maps to a `completion_kind` and "a rung with no canonical completion cannot pay". Engineer A (Companion) lets a "Not today" tap call `earn('nottoday')` directly. Engineer B (Practice) refuses to record a completion for "I am not doing it today". Both are AD-compliant.

If A wins, three taps give 15 Energy, which equals the goal. That fills the card, pays the 30 Bamboo, opens an Adventure, pays at least 20 at return and grants a Find, with zero practice. The mockup has the same flaw: `earn()` caps only `counts[kind]` in `returned`, never Energy. Even after H1 is fixed this is a backdoor.

If B wins and writes a `not_today` completion row, parent AD-5 and AD-8 are broken: Insights counts three "completed practice sessions" and unlocks an activity summary from taps. "Days logged" counts the day as practice (the mockup's `earn` adds the day for every kind).

**Tightened AD-C9 (add)**

> `CAP = 3` per rung per `local_day_key` applies to both currencies, counted from the ledger. `nottoday` has `CAP = 1`, pays Energy only, and is not a Practice completion: it is a Companion-owned `companion_rest` row (key `rest:<intent_id>`) written by `companion_rest(intent_id)`. It is excluded from Days logged, from every Practice and Insights count, and from the "42 days of practice" copy. The rung table declares `source: completion | rest`; AD-C2's "no canonical completion cannot pay" applies to `source: completion` only. Energy from `rest` never fills the card alone: `rest` Energy is counted toward the goal only while other-source Energy is at least `energy_goal / 3`.

(The last sentence is optional if Product accepts that check-in plus calm plus one rest tap, about two taps and one minute, may fill a 15-Energy card. Say which in the spine.)

### H3 (S1). No per-user mutual exclusion, one key per completion but several ledger rows per completion, and two creators of the Adventure row

**Pairs and sequences**

- **Cap race.** The projector (cron drainer) and `companion_sync()` run for the same user at once, or two devices sync together. Both count 2 `practice` Bamboo rows today, both insert, and the user holds 4 against `CAP = 3`. AD-C10 locks the balance row for `buy`, but no AD requires a lock on the earn path.
- **Double full-energy bonus.** Completions s1 and s2 land together at Energy 10 of 15. Both see "was < goal <= was + e", both pay the 30. AD-C3 allows it, because the keys differ (`earn:s1`, `earn:s2`).
- **Several rows, one key.** The completion that fills the card produces an Energy delta and a 30 Bamboo delta. AD-C2's key `earn:<sid>` with `unique(user_id, idempotency_key)` per row cannot hold both. A suffixes the key (`earn:<sid>:energy`), B drops the bonus, and C pays the bonus under a different key from `send:<adventure_id>`. The Conventions table has no key for the full-energy bonus, return pay (`arrive:<aid>` is named but a Find grant is not a ledger row), or the hatch gift.
- **Hatch gift (100 Bamboo plus beanie).** It sits in `economy_config` but has no RPC, no key and no owner. On two linked devices both hatch: 200 Bamboo plus two beanies. The mockup's `gifted: "auto" | true` replay logic is exactly this bug.
- **Who creates `companion_adventure`?** AD-C4 says `ready` = "open, not started", so the row exists at energy-full, and `send:<adventure_id>` needs the id before the send. AD-C8 says `send` "derives region and step from `adventures_completed + 1`", which reads like an insert at send. Engineer A has the projector insert the row at fill, Engineer B has `send` insert it. Then `unique(user_id, earned_day_key)` or the partial open-Adventure index throws. If it throws in `send`, the user sees a dead Send button. If it throws in the projector, it is a poison pill (H1).
- **Key replayed with a different payload.** "The client mints an intent id once per sheet and reuses it on retry." If one sheet shows Item A then Item B, `buy:I1` succeeds for A and the B tap returns `already`, so B looks bought and is not. `already` returns today without checking the stored payload.
- **Lost Return Story.** The network drops after `arrive` commits. The retry returns `already` with a fresh snapshot but not the pay or Find the first call returned, so the Find card is never shown.
- **Cap counting has no column.** The ledger shape is `{seq, user_id, currency, amount, reason, source_kind, source_id, idempotency_key, local_day_key, created_at}`. "Per rung" must be counted from free-text `reason`. Engineer A counts `reason='earn_practice'`, B renames reasons ("lower-snake-case verbs").
- **First write has nothing to lock.** The `companion_balance` row does not exist on the first earn or hatch, and nothing creates it.

**New AD-C3b (add)**

> Every Companion write (projector, send, skip, arrive, buy, sell, rest, init) is one transaction that first runs `SELECT ... FROM companion_balance WHERE user_id = $uid FOR UPDATE`. The row is created by an idempotent `companion_init` that also pays the hatch gift under key `gift:hatch`. Caps, Energy-today, phase and `adventures_completed` are read only after the lock. Idempotency keys are one per ledger row: `earn:<sid>:energy`, `earn:<sid>:bamboo`, `earn:<sid>:full`, `arrive:<aid>:pay`, `gift:hatch`, `buy:<intent_id>`, `sell:<intent_id>`, `rest:<intent_id>`. The ledger gains `rung text` (set on earn rows) and `config_version int`; the cap is the count of `currency='bamboo'` rows for that rung and day. Only the projector inserts `companion_adventure` rows, in the same transaction as the Energy row that fills the card, with the 30 Bamboo bonus keyed `earn:<sid>:full` and guarded by `unique(user_id, earned_day_key)`; `send` only updates `started_at`/`ends_at`. A replayed key whose stored `source_id`, amount or item differs returns `key_conflict`; `already` returns the stored outcome (pay, Find, ends_at). `bamboo_paid` and `find_item_id` on the Adventure row are written in the `arrive` transaction and are the Return Story's only source.

### H4 (S1). The day key is not a single computed fact

**Sequences**

- **Bootstrap.** AD-C6 reads the pinned zone, but the zone is pinned only by Insights' first observation (parent AD-5, P6). The hatch, the first check-in and the first earn all happen before it exists. Engineer A falls back to UTC (parent AD-5's fallback), B blocks as `projection_pending`. With A, an IST user who practices at 02:00 IST gets key D-1 (UTC), and the same IST day later gets key D after the zone is pinned. One local day becomes two keys: two Energy resets, two cap sets, two Adventures in a few hours. AD-C6 says "nothing recomputes later", so the damage is permanent.
- **Mutable zone.** P6: the device zone auto-repins and `insight_time_contexts` is client-writable. A user flips between `Pacific/Midway` and `Pacific/Kiritimati`. Keys D and D+1 are both reachable at one instant, so a day's Energy, caps and the one Adventure per key are used twice at once. Westward travel repeats a used key, which strands the user. If the engineer recomputes "arrived today" from `arrived_at` in the current zone (AD-C4 stores only `earned_day_key`, no `arrived_day_key`), the phase flips back to `charging` the same real day. The next `earn` then inserts `earned_day_key = D` again and the unique index throws. That is a poison pill and a stuck economy until the key advances.
- **Days logged forks.** AD-C6: `count(distinct local_day_key)` over "rows that have a qualifying completion". "Rows" is unnamed. A counts ledger rows, so days where every completion paid nothing (`ready`/`away`/`back`) vanish, and `rest` days appear. B counts completions. Insights computes `active_day_count` from `insight_observations.local_date`, which the client code rewrites with the current zone (P6). Home says 41, Insights says 44. This also breaks parent AD-2 (one canonical model): Companion invents a second "days of practice".
- **Adventure sent near midnight.** Send at 23:50 on N, `ends_at` 00:20, arrive 00:30 on N+1. N+1 is `returned`, so Bamboo pays and Energy cannot charge. Next Adventure is N+2: the late sender runs on a two-day cycle and nobody told them. If the Adventure sits `back` until N+1 evening, N+1's practice before the tap pays nothing.
- **Wake offset.** Changing the per-user offset (Deferred list) mid-use moves boundaries: a repeated key, or a key skipped inside a day.

**Tightened AD-C6 (replaces the Rule)**

> The day key is computed once, by `companion_day_key(user)`, under the user lock, and is monotonic: `day_key = greatest(local_date(now(), pinned_zone, offset), companion_balance.last_day_key)`; `last_day_key` is stored in the lock row and never decreases, so zone flips, westward travel, DST and a clock change can neither repeat a used key nor create an extra day. The pinned zone is written only by the TimeContext owner's `SECURITY DEFINER` function (client write RLS on `insight_time_contexts` is dropped); `companion_init(tz)` pins it if absent, so the first Companion write always has a zone. A change needs an explicit reset, allowed once per 7 days, applied from the next key; the offset constant changes the same way. `companion_adventure` stores `arrived_day_key`; `returned` = `arrived_day_key = today`; nothing recomputes a day from an instant. Days logged = `count(distinct local_date)` over `practice_completions.effective_at` through the same TimeContext function Insights uses, excluding `rest`; Insights must stop rewriting old observations (parent AD-5 already says so; P6 shows the code does not).

The monotonic key costs a permanent relocator at most about 17 hours of a stuck key; nothing is taken (AD-C11 holds).

### H5 (S1/S2). Versioned CHAPTERS and STAGES break derived progression: lost Finds, a stage that drops, a deadlocked chapter

**Sequences**

- **Lost Find.** AD-C8: "A Find is granted at its step exactly once." AD-C14: new content ships as a new `catalog_version`. Version 2 moves Young from 25 to 22 and Sakura's first chapter row to `from_step` 23. A user at 24 completed already ran steps 23 and 24 as Bamboo Trail. Sakura's Finds for 23 and 24 are never granted: nothing visits a past step again. A Find placed at an earlier step than the user's count is the same loss.
- **Stage drops.** Version 2 raises Young to 30. A user at 27 derives Little again. AD-C7 says "nothing lowers it" and AD-C11 says "a catalog update removes nothing", yet a derived stage over mutable config lowers it. Coats gated at `minStage` now read `locked`; a worn coat is a locked coat.
- **Chapter edge off-by-one.** The rule says "chapter boundaries equal Stage thresholds". Stage `at` counts completed Adventures; chapters count the step about to run. The worked example (steps 1-25 and 26-67 against `at` 25 and 67) is right, but a seeder who writes `from_step = stage.at` gives Sakura step 25. Step 25 runs at `completed = 24`, which is Little. The mockup's `minStage: 2` region gate (carried by "region unlocks" in AD-C8's Binds) then answers `locked`. The user needs 25 completions to send the 25th: unreachable chapter, stuck.
- **Stage-up, chapter-end Find and Return Story fire on the same arrival (step 25 and step 67).** The ceremony order is client-only and unspecified.

**Tightened AD-C14 and AD-C8 (add)**

> `STAGES.at` and each `CHAPTERS` row (`from_step`, `to_step`, `region_id`, `finds`) are immutable once released; a new version may only append rows after the last chapter and stage. Finds are granted by set union, not by exact step: `arrive` and `companion_migrate_catalog()` each grant, in the same transaction, every Find with `step <= adventures_completed` that the user does not own, so a Find never depends on arriving at its step. Region unlock is derived (`from_step <= adventures_completed + 1`); a chapter has no `minStage`, and `locked` applies to Coats and Den options only. A seed validator fails the migration unless the first chapter's `from_step = 1`, every later `from_step = previous.to_step + 1`, and a stage-gated chapter's `from_step = stage.at + 1`. Ceremony order on a stage-up arrival is Return Story, Find card, stage-up.

### H6 (S2). Sell basis, ownership shape and missing gates in buy and sell

**Sequences**

- **Catalog bump arbitrage.** `sell` pays `floor(list_price * SELL_RATIO)` of the current list price. A user bought at 100, a later version lists 300, and selling pays 150: a free +50 per item per bump, and a repeatable loop if versions alternate price. AD-C10's invariant `max_discount < 1 - SELL_RATIO` guards only the daily pick. Today's 20 percent against 50 percent holds; the rule is fragile.
- **Retired Item.** `retired_at` hides it from the shop. "In the current catalog version" is checked for `buy` only. Engineer A sells a retired Item at a `NULL` list price (error, stuck), B sells it at the price from the version it was bought in.
- **Ownership shape.** AD-C10 needs "purchased versus Find/gift/starter" and AD-C8 needs a primary key, but the ER names no columns. Engineer A omits `source`, so a Find can be sold. B stores `price_paid`.
- **Id collisions.** Den ids repeat across slots (`wall:lavender` costs 80, `rug:lavender` is a free starter) and `sakura` is both a coat and a region. With `item_id` as the primary key, the starter rug "owns" the 80-Bamboo wall. AD-C14 says only "stable slugs".
- **No stage gate in `buy`.** AD-C7 says Coats are gated by stage and the outcome list has `locked`, but AD-C10's `buy` steps never check stage. A direct RPC buys a Taro coat at Cub.
- **Buy equips?** The mockup equips on buy. In the spine `buy` writes ledger, ownership and balance only, and AD-C12 says the closet never touches the economy. If B equips inside `buy`, the economy path writes the closet row; if A does not, the UX regresses.

**Tightened AD-C10 (replaces the sell and ownership clauses)**

> `companion_owned(user_id, kind item|coat|den, item_id, source buy|find|gift|starter, price_paid, catalog_version, acquired_at)` with primary key `(user_id, kind, item_id)`; den ids are `slot:option`, coat and item ids are unique per kind. `buy` also checks the stage gate (`locked`) and does not write `companion_closet`; the client equips afterwards through the closet path. `sell` applies to `source = buy` rows whether or not the Item is retired or repriced, and pays `floor(price_paid * SELL_RATIO)`. With `SELL_RATIO <= 1` no discount, rounding or catalog change can make buy-then-sell positive, so the old discount invariant is replaced by the check `SELL_RATIO <= 1`. A Den option or Coat that the user wears (`companion_closet`) cannot be sold; the server drops it from `equipped` as in AD-C12.

### H7 (S2). The offline cosmetic path contradicts itself, and identity switches leak state

**Sequences**

- **AD-C12 versus Conventions versus parent AD-8.** AD-C12: wear owned Items offline from the AsyncStorage snapshot. Conventions: "The AsyncStorage snapshot is read-only and replaced on each successful fetch." So where does an offline wear live until the network returns? Nowhere is the queue: the next foreground fetch replaces the snapshot with the server row and the offline edit vanishes. The UI showed "worn" though the write was unsaved, which parent AD-8 forbids.
- **Whole-row LWW.** Device A changes colour offline, device B equips a hat offline. The row is one jsonb, so one device's change is dropped.
- **`last_stage_seen` regress.** A shows the stage-up ceremony and writes `last_stage_seen = 2`. B, stale offline, wears a hat and writes the whole row with a higher `revision` and `last_stage_seen = 1`. The ceremony replays on A. "LWW on `revision`" is also unspecified: client-incremented (ties lose silently) or server-incremented.
- **Snapshot cache is not keyed by user.** After sign-out and sign-in, or after an `IdentityLinkResultV1` of `recovery_required`, Home renders the previous user's balance, owned Items and outfit until the fetch returns, and offline indefinitely.
- **Parent AD-1 `recovery_required`.** The spine says "the ledger follows an anonymous user through sign-up with no merge step", which holds only for `linked`. When the provider already belongs to another account, the anonymous Companion state (Bamboo, Finds, Adventures) is stranded behind the existing account's state. AD-C11 ("nothing is ever taken away") is silently broken by the parent's no-merge rule, and the user will think Bamboo was taken.

**Tightened AD-C12 (replaces the Rule)**

> Offline cosmetic edits are queued as `UnsyncedOperationV1{entity_type:'companion_closet'}` (parent AD-8) and shown as unsynced until acknowledged. The read-only rule applies to economy fields only. The snapshot is stored at `companion:snapshot:<user_id>` and cleared on any `identity_ready` change. The closet merges per field (`equipped` and `den` per slot, `colour`, `looks` by id) with a server-incremented `revision`; `last_stage_seen` is its own column written with `GREATEST`. Companion never merges across identities and never deletes: on `recovery_required` the anonymous user's rows stay in place under the anonymous id, the app shows the active identity's snapshot, and the Companion copy for that state is "Your Happi from this device is saved", with the choice owned by the parent recovery flow.

### H8 (S2/S3). The phase table is not a total function, `skip` is ill-defined, and an unsent Adventure blocks pay

**Sequences**

- Columns `started_at` and `ends_at` are both nullable and independent. `skip` "sets `ends_at = now()`". On a `ready` Adventure that yields `started_at IS NULL AND ends_at IS NOT NULL`: `ready` ("open, not started") and `back` ("now >= ends_at, not arrived") are both true. `arrive` then succeeds on an Adventure that never left.
- SOS calls `skip`, and `skip` is user-callable with no condition. `send`, `skip`, `arrive` in one second turns the 30 minutes into decoration. That may be intended (SOS), but then the economy must not depend on the timer, and the spine should say so.
- Yesterday's unsent `ready` Adventure stays open (the partial unique index). Today's phase is `ready`, which pays nothing. A user who skips sending for three days practices for three days and earns nothing, with no "why" beyond a chip. AD-C9 says the response gives the reason, but the Home card needs the same copy.
- `charging` requires "none arrived today" while `returned` requires "arrived today", so a late send (H4) forfeits next day's charge.

**Tightened AD-C4 and AD-C5 (add)**

> `CHECK ((started_at IS NULL AND ends_at IS NULL) OR (started_at IS NOT NULL AND ends_at <= started_at + interval '30 minutes'))`; `skip` requires `started_at IS NOT NULL AND arrived_at IS NULL` (else outcome `not_away`) and sets `ends_at = now()` only. Pay is two predicates, not one enum: Energy pays when no Adventure is open and none has `earned_day_key = today`; Bamboo pays when an Adventure has `arrived_day_key = today`. Both may be true the morning after a late send; the phase enum is a display label chosen by priority `away > back > ready > returned > charging`. With an open `ready` Adventure the Home card states "Send Happi on today's Adventure to start earning again" (no pay is lost, nothing is taken).

If Product prefers one phase at a time, replace the predicate rule with the explicit rule "a send in the last 30 minutes of the local day defers the next charge to the day after" and put it in the send confirmation copy.

## 2. Secondary holes

| ID | Hole | Pair or sequence | Fix |
| --- | --- | --- | --- |
| S1 | Crisis flag provenance (parent AD-7) | AD-C9 "a crisis-flagged completion pays the same, silently". The completion contract has no such field. A reads the Journal risk classification (Companion now reads sensitive reflection data, outside AD-7's one approved boundary). B writes `reason='earn_quiet'` on the ledger (a persisted, telemetry-adjacent health inference per user). | The Journal/Safety owner emits `quiet boolean` on the completion event, no category. It is applied only to the transient response, never stored in the ledger or telemetry, and Companion never reads reflection text. |
| S2 | Return pay off-by-one | The mockup pays `20 + (adv * 7) % 21` with `adv` read before the increment, so step 1 pays 20. AD-C9 says "a function of step". A uses `step`, so step 1 pays 27; B follows the mockup. | Store `return_pay_table` as data and state step 1 to 6 as 20, 27, 34, 20, 27, 34. |
| S3 | `bamboo_paid` is a second counter | AD-C3 forbids duplicate counters; the Adventure row keeps one. If written outside the ledger transaction they drift. | Covered by H3's last sentence: written in the `arrive` transaction, never summed. |
| S4 | Story variant is unstored | AD-C8 lets "the practice a user did" choose the story. If derived at read time from the latest completion, the Return Story differs across devices and refetches. | Choose the variant at `send` from the `completion_kind` of the latest acknowledged completion; store `story_variant` on the Adventure row. |
| S5 | Dependency cycle with parent AD-9 | Practice screens must show the "+N Bamboo" chip, so they import Companion hooks (AD-C1 permits it). Companion imports the Practice completion type. | The chip is hosted at the shell: a `RewardChipHost` subscribes to the Companion snapshot; Practice imports nothing from Companion, and Companion imports only `practice/contracts`. |
| S6 | `config_version` on retries | A projection retried after an `economy_config` change pays under the new constants while earlier rows used the old. Caps counted against a lowered `CAP` mid-day. | Stamp `config_version` on every ledger row (H3) and evaluate a completion under the version in force at projection. |
| S7 | Two devices, two notifications | Both devices schedule a `DATE` notification at `ends_at`. The user gets two pushes, and a notification after `arrive` on the other device opens an empty Home. | Notification identifier is `adventure:<adventure_id>`. On a snapshot with `arrived_at` set, cancel that identifier on foreground. |
| S8 | Nightly invariants too thin | Only balance, non-negative, one open, one per day. None would have caught H1, H3, H5. | Add: cap per rung per day, `ack_seq` cursor never behind an unskipped row, `last_day_key` non-decreasing, every Find with `step <= completed` is owned, `companion_owned.source` consistent with catalog. |

## 3. Parent ADs this spine breaks or leaves hollow

| Parent AD | Break | Where |
| --- | --- | --- |
| AD-1 | "No merge step" is true only for `linked`; the `recovery_required` branch strands Companion data. | H7 |
| AD-2 | Companion's "days logged" is a second model of practice days next to Insights' `local_date`; `nottoday` as a completion pollutes Practice's canonical model. | H2, H4 |
| AD-3 | Parent says the owner transaction commits the projection and a versioned completion event together. No event or sequence exists in production (P2); the spine does not require one. The projector may run on the client (P5). | H1 |
| AD-5 | The pinned zone is client-writable and follows the device (P6); the spine assumes it is pinned and explicit. | H4 |
| AD-7 | Crisis flag provenance. | S1 |
| AD-8 | Offline cosmetic wear shown as saved while unqueued; projected-late pay without a "pending" copy contract. | H7, H1 |
| AD-9 | Practice screens depend on Companion hooks while Companion depends on Practice contracts. | S5 |

## 4. Inconsistencies between this spine's own ADs

1. AD-C2 ("no canonical completion cannot pay") versus AD-C9 (`nottoday 5/0`): H2.
2. AD-C4 (row has `earned_day_key` only, `returned` = "arrived today") versus AD-C6 ("stored on the row, nothing recomputes"): `arrived_day_key` missing, H4.
3. AD-C7 ("nothing lowers it") and AD-C11 ("a catalog update removes nothing") versus AD-C14 (versioned `STAGES`): H5.
4. AD-C8 ("`send` derives the step") versus AD-C4 (row exists at `ready`, `send:<adventure_id>`): H3.
5. AD-C12 ("wear offline") versus Conventions ("snapshot read-only, replaced on fetch"): H7.
6. AD-C7 (coat gates by stage) and the typed outcome `locked` versus AD-C10's `buy` steps (no stage check): H6.
7. AD-C3 ("balance always equals SUM") versus AD-C9 caps "counted from the ledger" with no `rung` column and no lock: H3.

## 5. Attacks that failed (confirmed sound)

- Double tap and two-device `send` and `arrive` replay return `already`; the key set is sufficient once H3's payload check is added.
- `buy` double-spend across devices: the balance lock plus `CHECK (bamboo >= 0)` holds.
- Selling a worn Item raced by a stale offline closet: AD-C12's server-side drop of unowned ids holds.
- Today's discount versus sell-back: 20 percent against 50 percent has no loop. H6 only makes it robust.
- A timer, notification or device clock completing an Adventure: AD-C5 holds (`now() >= ends_at` on the server).
- DST 23-hour and 25-hour days: delegated to the timezone library, no double day.
- Stage threshold equal to a chapter edge: consistent for the worked example (steps 1-25 and 26-67 against `at` 25 and 67). The failure is only a seeder error (H5).
- `unique(user_id, earned_day_key)` plus the partial open index do cap Adventures at one per key; the exploit is the key itself (H4), not the index.

## 6. Order of work

1. H1 and H2: no Companion code ships before the completion table is server-written and sequenced (Practice owner, blocking).
2. H3 and H4: lock, keys, monotonic day key, zone ownership (one migration).
3. H5, H6: seed validators and the `companion_owned` shape before any catalog data is seeded.
4. H7, H8, then S1 to S8.
