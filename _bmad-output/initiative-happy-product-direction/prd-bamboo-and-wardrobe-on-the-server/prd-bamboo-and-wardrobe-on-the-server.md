---
title: "Product Requirements Document: Bamboo and the Wardrobe, on the backend"
status: in-progress
created: "2026-12-17"
updated: "2026-12-18"
plan: ".claude/PRPs/plans/completed/bamboo-and-wardrobe-backend.plan.md"
report: ".claude/PRPs/reports/bamboo-and-wardrobe-backend-report.md"
---

# PRD: Bamboo and the Wardrobe, on the backend

## 0. Document Purpose

Today the Wardrobe (Items, Coats, Hearts, Den, Looks), the Bamboo balance and the ledger sheet run on `localSource`, a fake that keeps state in AsyncStorage on one phone. `getSource()` returns it only in dev builds or with `EXPO_PUBLIC_COMPANION_FAKE=1`; on a production build it returns `null`, `useCompanionSnapshot().enabled` is false, and Home keeps its old hero. The Companion is dark in production. Quest Bamboo is already recorded server-side in `quest_reward`, but it reaches no balance.

This PRD defines the real version of Bamboo and the Wardrobe: a server-owned Bamboo ledger, ownership, and closet; purchases and sales priced and checked by the server; and a `RemoteSource` the app uses in place of `localSource` with no UI change. It is the Bamboo-and-Wardrobe slice of `epic-companion-backend` (its stories 2 and 4, without Energy and Adventures).

It is written for the PM, the architect (Winston), and whoever builds the plan. **Precedence:** the economy architecture (`architecture-happi-growth-and-economy.md`: AD-C1, C3, C4, C11, C12, C13, C15) wins on any conflict except where this PRD flags a deviation. The epic's decisions of 2026-12-02 apply (four daily picks at 20% off; the release story removes the coin earn calls). Inferred decisions carry `[ASSUMPTION]` and are listed in §10.

**Inputs:** the architecture above; `prd-happi-studio-wardrobe-and-home.md` (FR-15 to FR-23, FR-25, FR-27, FR-32); `epic-companion-backend` (R3, R5, R8, R9, R10, R11); the shipped client port (`src/domains/companion/data/source.ts`) and its fake (`localSource.ts`, `catalog.ts`, `coatCatalog.ts`, `denCatalog.ts`, `lookJobs.ts`); the quests migration (`20261217120000_quests_and_daily_visit.sql`, decision D1=A).

## 1. Vision

Bamboo is a number the person can trust. It lives on the server, it follows them to a new phone, and it only goes down when they spend it. Buying, selling and dressing Happi work the same on every device. The server sets every price and checks every purchase, so a stale screen, a second phone or a double tap can never charge twice, sell twice or spend Bamboo that is not there.

Nothing earned is ever taken away (AD-C12): the balance, owned Items and the closet survive absence, a catalog change and a bad day. No copy anywhere says "last chance", "only today" or "you lost".

## 2. Users and journeys

- **UJ-1, hatch and first buy.** Maya finishes hatch. Once, ever, she receives 100 Bamboo and a free Beanie. In the Wardrobe she buys the Sprout Hat (100): the balance goes to 0 and Happi wears it.
- **UJ-2, two phones.** Arun buys a Hoodie on phone A. On phone B the balance, the owned Hoodie and what Happi wears already match. He sells the Hoodie from both phones at nearly the same time: he is paid once, and the second phone says it is no longer owned.
- **UJ-3, quest Bamboo.** Maya claims a daily quest (+5). The Bamboo chip rises and the ledger sheet shows "Quest: Check in once".
- **UJ-4, a pick changed.** A daily pick ends while Buy is open. Confirming returns the new price; nothing is charged; the sheet shows the new price to confirm.
- **UJ-5, offline.** No connection: Buy, Sell and any wearing change say "Reconnect to shop" and change nothing. Happi still shows the last worn set.
- **UJ-6, reinstall.** Maya reinstalls. Balance, owned Items, Coats, Den, saved Looks and what Happi wears are all still there.

## 3. Glossary

- **Bamboo**: the only currency. Earn-only except the person's own purchase (AD-C3).
- **Ledger**: `companion_ledger`, append-only signed amounts, one idempotency key per row.
- **Balance**: `companion_balance`, a cache of the ledger sum, never negative.
- **Source** (of an owned thing): `buy`, `find`, `gift` or `starter`. Only `buy` can be sold.
- **Price paid**: what a purchase charged, stored on the ownership row. Sell-back pays half of it.
- **Daily pick**: one of four Items shown at 20% off for a person's day key.
- **Closet**: worn Items, Coat, Heart, Den layout, saved Looks. Presentation only; it never touches money.
- **Intent id**: a client-minted id, one per Buy or Sell sheet, reused on retry.
- **Snapshot**: the one object every Companion call returns (`CompanionSnapshot`); the client renders it and caches it.

## 4. Features

### 4.1 Catalog and config

#### FR-1: Seeded catalog
Catalog rows are seeded data stamped with `catalog_version`: Items (`item_id`, `slot`, `price`, how it is obtained: buyable, gift or Find, `retired_at`), Coats (`price`, `min_stage`), Den options (id `slot:option`, `price`, starter flag). Names and art stay in the client. Launch version 1 equals the shipped client data: 35 Items (28 buyable, 6 Find-only, the Beanie as the gift), 8 Coats (Classic plus 7 at 150), 15 Den options across 5 slots, and 5 free Hearts. Clients read the catalog and never write it; a released row is never edited (AD-C15).

#### FR-2: One catalog, no drift
The migration seed is generated from the client catalog files by a one-off script, and the migration fails if an id or price in the client files has no matching server row. The server price is the authority: a client whose bundled price is stale gets `price_changed` with the true price.

#### FR-3: One versioned config
One `economy_config` row holds `sell_ratio` 0.5 (a `CHECK` keeps it below 1), `daily_pick_count` 4, `daily_pick_discount_pct` 20, `hatch_gift_bamboo` 100, and `earn_enabled`. Ledger rows record the `config_version` in force.

### 4.2 Ledger and balance

#### FR-4: Append-only ledger
`companion_ledger {seq, user_id, amount, reason, ref, idempotency_key, request_hash, local_day_key, config_version, created_at}` with `unique(user_id, idempotency_key)`. `reason` is the spine's closed enum (`earn`, `full_energy`, `adventure_return`, `gift_hatch`, `quest_reward`, `purchase`, `sale`); this slice writes `gift_hatch`, `quest_reward`, `purchase` and `sale`. Rows cannot be updated or deleted by anyone except the account-deletion cascade.

#### FR-5: Cached balance
`companion_balance {user_id, bamboo, revision}` is written in the same transaction as every ledger row, with `CHECK (bamboo >= 0)`. It always equals the sum of the user's ledger rows. No code path reduces it except a `purchase` row for that user.

#### FR-6: Init
`companion_init_v1(tz)` is idempotent. The first call creates the balance and closet rows (starter Den, Classic coat, first Heart), pins the time zone through the existing `companion_set_time_context_zone`, writes the `gift:hatch` row (100 Bamboo) and grants the Beanie as `source = gift`. Later calls return `already`. Hatch's last step calls it, and the existing pending-marker retry (`initCompanion`) stays.

#### FR-7: Quest rewards reach the ledger
`quest_credit` writes the `quest_reward` ledger row, under the same key `quest:<quest_id>:<period_key>:<star>`, in the same transaction as the `quest_reward` row it already writes. A migration backfills a ledger row for every existing `quest_reward` row, creating the balance row where missing. Init and quest credit may run in either order: each creates the balance row if absent, and the gift key keeps init once-only. The dev bridge (`CompanionSource.questReward`, `useQuestRewardCredit`) is deleted; the Companion reads the balance from the server.

#### FR-8: Ledger read
`companion_ledger_v1(cursor)` returns rows newest first, 50 per page: `{key, reason, ref, amount, at}`. The client writes the sentence ("Bought Beanie", "Quest: Check in once", "Hatchday gift") from the reason and the ref. This replaces the local 200-row cap.

### 4.3 Buy and sell

#### FR-9: Buy
`companion_buy_v1(kind item|coat|den, item_id, expected_price, intent_id)` runs under the user lock and checks, in this order: `unknown`, `retired`, `not_buyable` (Finds and gifts), `owned`, `locked` (a Coat above Happi's stage), `price_changed(price)`, `poor`. It then writes the ledger row (key `buy:<intent_id>`), the ownership row with `price_paid`, and the balance in one transaction. Buy does not equip (see FR-16).

#### FR-10: Sell
`companion_sell_v1(kind, item_id, intent_id)` applies only to `source = buy` Items and Den options. Coats, Finds, gifts and starters return `not_sellable`; a worn Item or in-use Den option returns `worn`. It deletes the ownership row with `DELETE … RETURNING` (no row: `not_owned`, so a second device cannot sell it again), pays `floor(price_paid × sell_ratio)` under key `sell:<intent_id>`, and removes the id from every saved Look in the same transaction. A sold Item can be bought again at the current price.

#### FR-11: Daily picks
On the first server call of a person's day key (`user_day_key`, AD-C7), including `sync`, the server stores four picks, ranked by `hash(user_id, day_key, item_id)` among Items that are buyable, unretired and unowned at that moment. Picks stay fixed for the day. A pick costs `list − floor(list / 5)`. An owned pick shows as owned. The snapshot returns the pick ids; the price is computed by the same rule in the client and checked by the server on Buy.

#### FR-12: Replays and conflicts
An identical replay of an intent id returns `already` with the stored outcome and changes nothing. The same intent id with a different request (item id or expected price) returns `key_conflict`. Amounts are never part of the comparison.

#### FR-13: Kill switch
With `earn_enabled = false`, buy, sell and quest claim return `paused`, quest settle writes nothing and waits, and reads still work. `claim_quest_v1` gains the outcome `paused`; the Quests screen shows a neutral toast. Closet edits are not paused.

### 4.4 Closet

#### FR-14: Closet row
`companion_closet {user_id, equipped, coat, heart, den, looks, last_stage_seen, revision}` is created at init with the starter Den, the Classic coat and the first Heart. It is presentation only and never changes Bamboo or ownership; the only money-path write to it is `sell` dropping a sold id from saved Looks.

#### FR-15: Per-field save
`companion_closet_save_v1(patch)` merges per field: `equipped` and `den` per slot, `coat`, `heart`, `looks` by id. It increments `revision`, validates slots and Heart ids, and drops any Item, Coat or Den id the person does not own. Saving a fourth Look returns `capped`. Two devices saving different slots keep both.

#### FR-16: The client composes the actions
Wear, unwear, Wear Look, Shuffle, Clear, Use Den, Wear Coat, Pick Heart (which resets the Coat to Classic) and Save Look are each one closet patch. Preset Looks stay client constants; Wear Look sends the resulting worn map, and Shuffle picks at random on the phone from owned Items. Buy, Buy Coat and Buy Den are a purchase followed by a patch that wears or shows the new piece. If the patch fails after a successful purchase, the purchase stands, the thing is owned, and a tap wears it.

### 4.5 Snapshot and client

#### FR-17: Snapshot
`companion_sync_v1()` returns the snapshot and may write (it creates the day's picks). The snapshot keeps today's shape and adds one field, `sellsFor`, mapping each sellable owned id to what it sells for, computed by the server so the Sell sheet shows the true number. In this slice the Adventure fields are inert: `phase: 'charging'`, `energy` 0, `energyGoal` 15, `adventuresCompleted` 0, `stage: 'cub'`. Every other RPC returns the new snapshot and one outcome from the closed set in the architecture. The schema is published beside the migration.

#### FR-18: RemoteSource
`RemoteSource` implements the existing `CompanionSource` port against these RPCs; `useWardrobeActions`, the Wardrobe UI and the Bamboo chip change only where this PRD says so. The port's Adventure methods return `paused` with the current snapshot until the Adventures PRD ships. The source is chosen by `EXPO_PUBLIC_COMPANION_SOURCE` (`local` or `remote`) in non-production builds. **Production stays on no source until the release gate in §7 is met.**

#### FR-19: Offline
Every money call and every closet save uses `networkMode: 'always'`, so an offline tap fails at once with `offline`. Buy and Sell sheets say "Reconnect to shop". Closet edits also need a connection in this version (D5). Happi renders from the cached snapshot (`companion:snapshot:<user_id>`), cleared on any user change.

#### FR-20: No loss, no urgency
No call lowers Bamboo, owned things or the closet except the person's own buy or sell. Copy shows cumulative facts, never streaks, countdowns or "last chance".

### 4.6 Non-functional

- **Security:** RPCs read `auth.uid()`, never accept a `user_id`, set `search_path`, and revoke `EXECUTE` from public and anon. Tables have RLS select-own and no client insert, update or delete. A trigger rejects any update or delete on `companion_ledger`.
- **Privacy:** only ids, amounts and counts cross the boundary.
- **Guests:** anonymous users are real `auth.users` rows and get the full feature; rows follow them on link (AD-1).
- **Concurrency:** every write takes the user's lock (`companion_balance … FOR UPDATE`). Where a quest call holds its advisory lock too, the advisory lock is taken first.
- **Performance:** `sync` and `buy` each under 300 ms p95.
- **Invariants (checked by a query, not a test):** the cached balance equals the ledger sum; no balance below zero; every `source = buy` ownership row has one `purchase` row; no sale pays more than half of what was paid; no key appears twice.

## 5. Success metrics

- Zero ledger-sum mismatches and zero double-charged or double-paid keys on the invariant query.
- At least 50% of hatched users buy something within 7 days.
- `price_changed` under 2% of buys; `offline` outcomes tracked, not targeted.

## 6. Out of scope

Energy, Adventures, Finds, the Return Story, the Trail map and stage-ups (the next PRD); Bamboo from practice, full Energy and Adventure return (they depend on Adventures, AD-C5); the pg_cron sweep and the nightly invariant job; retiring the coin wallet and removing the Rewards Shop (the epic's release story); an offline edit queue; friends and gifting; premium or paid cosmetics; names and art on the server.

## 7. Rollout

1. **Migration (additive):** reason enum, `economy_config`, catalog tables seeded from the client files, `companion_balance`, `companion_ledger`, `companion_owned`, `companion_closet`, `companion_daily_pick`; RPCs `companion_init_v1`, `companion_sync_v1`, `companion_buy_v1`, `companion_sell_v1`, `companion_closet_save_v1`, `companion_ledger_v1`; `quest_credit` and `claim_quest_v1` updated; quest backfill.
2. **Client:** `RemoteSource`; the env switch in `getSource`; `useWardrobeActions` composes buy-then-patch; the Sell sheet reads `sellsFor`; the ledger sheet builds its lines from reasons; `questReward` and `useQuestRewardCredit` are removed; the `claim` toast handles `paused`.
3. **Environments:** a person applies the migration to staging and checks it with a build set to `remote`. Production keeps no source (Companion dark), so applying the migration there is safe.
4. **Release gate:** production turns the Companion on only when the Adventures PRD has shipped and the epic's blockers B4 to B6 are done (preview and production separated, service-role keys rotated, coin wallet retired). Until then the wardrobe is tested on staging and in dev.

## 8. Decisions needed

| # | Decision | Options | Recommendation |
|---|---|---|---|
| D1 | Slice: what ships with the Wardrobe | **A.** This slice: ledger, ownership, closet, picks, quest replay; Adventures and practice Bamboo in the next PRD; production dark until both ship. **B.** The whole Companion at once (epic stories 2, 3, 4). **C.** Wardrobe only, with practice Bamboo paid without an Adventure. | **A.** The money path (ledger, buy, sell) is the riskiest part and gets built and checked early, on staging. **C** breaks AD-C5, which pays practice Bamboo only after an Adventure arrives. **B** is one very large release. Cost of A: the Wardrobe cannot be used in production until the next PRD ships. |
| D2 | Sell-back basis | Half of the price **paid** (spine AD-C11, wardrobe PRD FR-17), or half of the **list** price (what `localSource` does). | Price paid. A purchase at a pick price sells for less than list, and a later price rise cannot mint Bamboo. The server returns the number (`sellsFor`), so the sheet is right. |
| D3 | Does Buy equip | Server `buy` also wears the Item, or the client buys then patches the closet. | The client composes (FR-16). It keeps the closet out of the money path (AD-C13). Cost: if the second call fails the Item is owned but not yet worn. |
| D4 | Where the catalog lives | The client files stay the display source and the server seed is generated from them, or the server serves the catalog to the client. | Generate the seed (FR-2). It gives "no UI change" and no new read; the server stays the price authority. A catalog endpoint can come with the first drop. |
| D5 | Offline closet edits | Queue them (AD-C13, parent AD-8), or require a connection in v1. | Require a connection. The queue (`UnsyncedOperationV1`) does not exist in the repo yet. Recorded as a deviation from AD-C13. |

## 9. Open questions

| # | Question | Decider | Default if unanswered |
|---|---|---|---|
| Q1 | Does a person with no `auth.users` row (signed out) get the Companion? | PM | No: `enabled` is false until there is a user id; the local fake's `guest` id goes away. |
| Q2 | Starter Den lights: the client ships `fairy` as an unsellable starter; the wardrobe PRD (FR-32) says no lights. | PM | Keep the client's `fairy` so there is no UI change; flagged in `denCatalog.ts`. |
| Q3 | Can Coats be sold back? | PM | No (AD-C11), and the client has no sell-Coat today. |

## 10. Assumptions index

- FR-7: quest credit may run before init; either creates the balance row.
- FR-13: the kill switch also pauses quest claim and settle.
- FR-16: the client picks Shuffle results and sends the worn map; the server never randomises.
- FR-17: Adventure fields are inert in this slice, and the stage is Cub for everyone, so the Little panda Coats stay shown as "At Little panda".
- D5: closet edits need a connection in v1.
