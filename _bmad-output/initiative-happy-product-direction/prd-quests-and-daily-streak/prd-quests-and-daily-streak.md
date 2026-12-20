---
title: "Product Requirements Document: Quests and the Gentle Daily Streak, on the backend"
status: draft
created: "2026-12-17"
updated: "2026-12-17"
---

# PRD: Quests and the Gentle Daily Streak, on the backend

## 0. Document Purpose

Today the Quests screen (`QuestsView`) and the new Finch-style reward moments run on a fixture (`questsFixture.ts`) and an in-memory claim set that resets with the app; the daily streak lives in AsyncStorage on one device. This PRD defines the real version: quest progress computed on the server from the user's actual practice, claims that are recorded once and never lost, and a daily streak the server keeps.

It is written for the PM, the architect (Winston), and whoever builds the plan. **Precedence:** the economy architecture (`architecture-happi-growth-and-economy.md`, AD-C3, AD-C4, AD-C15, AD-C17, AD-C19) wins on any conflict except where this PRD flags a deviation. Inferred decisions carry `[ASSUMPTION]` and are listed in §10. It fills the gap left by the wardrobe PRD (§9.2 puts quests out of scope) and by `epic-companion-backend` (Quests out, decision 2026-12-02).

**Inputs:** AD-C19 (quests), AD-C17 (completion kinds), AD-C7 (day key), the shipped table `practice_completions` and its `practice_acknowledge_v1` triggers (`supabase/migrations/20261203000000_practice_completion_triggers.sql`), the Finch study on Mobbin (day streak, milestone, Three Stars Earned), and the reward moments already built (`src/domains/home/ui/moments/`).

## 1. Vision

Quests give a small, honest reason to practice today and a thank-you when you did. Every number on the Quests screen is true: it comes from check-ins, caught thoughts, exercises and journal entries the server already recorded, not from anything the phone claims. A reward is paid once, and a reward the user earned but forgot to claim is credited anyway.

The daily streak is Finch's warm "you came back" screen, not a chain to protect. It counts days in a row the app was opened, celebrates 3, 7, 14, 30, 50 and 100, and after a gap says "Good to see you. A fresh run starts today." It never says lost, broken or repair (`docs/prd-cbt-exercises-v2.md:373`).

## 2. Users and journeys

- **UJ-1, daily return.** Maya opens Happy at 8 am. The streak screen shows 4 DAY STREAK with this week's ticks; she taps Let's go. She checks in; on the Quests screen "Check in once" shows Claim. She claims: the burst plays, +5 Bamboo counts up.
- **UJ-2, the last daily.** Maya catches a thought in the evening, her third daily. Claiming it plays the burst, then "All dailies done!" with the day's total.
- **UJ-3, forgot to claim.** Arun finishes two dailies and closes the app. Next morning yesterday's met dailies are credited automatically; a toast says "+10 Bamboo from yesterday's quests".
- **UJ-4, after a gap.** Arun returns after six days. The streak screen shows 1 DAY STREAK and "Good to see you. A fresh run starts today." Nothing on any screen mentions the gap.
- **UJ-5, new phone.** Maya reinstalls. Her streak, this week's ticks and claimed quests are all still there.
- **UJ-6, offline.** No connection: the Quests screen shows the last cached state with claim buttons disabled ("Reconnect to claim"); no streak screen plays until the next online open that day.

## 3. Glossary

- **Day key**: the user's local calendar day as the server computes it (`user_day_key`, AD-C7): monotonic, pinned time zone, UTC fallback.
- **Period key**: daily, the day key; weekly, the ISO week of the day key (`2026-W51`); special, `all`.
- **Quest definition**: one seeded, versioned row describing a quest (AD-C15, AD-C19).
- **Star**: one reward step of a quest. Daily and special quests have one star; weekly milestones have three (2, 4, 6 days).
- **Claim**: the user tapping Claim on a met star.
- **Settle**: the server crediting every met, unclaimed star of a period that has closed (and every met special) without a tap.
- **Visit**: the first open of the app on a day key.

## 4. Features

### 4.1 Quest definitions

#### FR-1: Seeded definitions
Quests are rows in `quest_definition {quest_id, kind daily|weekly|special, area, predicate, args, target, stars[], reward_bamboo, starter, title, hint, symbol, tile, deep_link, catalog_version}`. Clients read them and never write them. A released row is never edited; changes ship as a new `catalog_version` (AD-C15).

#### FR-2: Predicates are facts only
Allowed predicates (AD-C19): `completions(kind)`, `distinct_days(area)`, `days_logged`, `kinds_tried`, and later `adventures_sent`, `stage_at_least`, `region_reached`, `spent_bamboo(kind)`. No predicate reads a mood value, journal content, the closet, or consecutive days. The current mock special "Own three things in the Wardrobe" reads the closet and is **removed**.

#### FR-3: Launch catalog
| Kind | Quests | Target | Reward |
|---|---|---|---|
| Daily (3 picked per day) | Check in once, Catch a thought, Write in your journal, Do one exercise, Take a calm minute | 1 completion of that kind | 5 Bamboo each |
| Weekly milestone | Practice, Journal, Calm | stars at 2, 4, 6 distinct days this week | 10 Bamboo per star |
| Special (once ever) | Show up on 7 different days (`days_logged`), Try 5 kinds of practice (`kinds_tried`) | 7, 5 | 100, 80 |

Specials that read Companion facts (Send Happi on an Adventure, Grow into a Little panda, a spend quest) ship when the Companion backend serves those facts. `[ASSUMPTION: seeded later as a new catalog version, not hidden rows now.]`

#### FR-4: Daily picks
On the first quest read of a day key the server stores 3 picks for that user and day: definitions whose kind the user completed on an earlier day key, ranked by `hash(user_id, day_key, quest_id)`, filled from `starter` definitions when fewer than 3 qualify. Picks never change during the day. New users get the starters: Check in once, Catch a thought, Take a calm minute.

### 4.2 Progress

#### FR-5: Computed on read, never stored
Progress is evaluated on every read from `practice_completions` rows with `legacy = false`, grouped by stored `day_key`. Nothing stores a running count.

#### FR-6: Every launch kind is acknowledged
Journal entries must reach `practice_completions` as `journal` (AD-C17 maps `journal_records → journal`; that trigger does not exist yet). Habit and lesson triggers are out of scope; no launch quest depends on them.

#### FR-7: Area mapping for weekly milestones
Practice = `practice` + `catch`; Journal = `journal`; Calm = `calm`. A day counts once per area however many completions it holds. `[ASSUMPTION: catch counts toward Practice, since Thought Catcher is a CBT practice.]`

### 4.3 Claim and settle

#### FR-8: Claim
`claim_quest_v1(quest_id, period_key)` re-evaluates the predicate on the server under a per-user lock and records one reward per newly met star under key `quest:<quest_id>:<period_key>:<star>` (AD-C4). Unmet returns `not_met`; a repeat returns `already`. The client never sends an amount.

#### FR-9: Settle, so nothing is lost
Every quest read and every visit call credits every met, unclaimed star of a closed period (yesterday's dailies, last week's stars) and every met special, under the same keys. There is no nightly job. A user who never returns is never credited and loses nothing they could see.

#### FR-10: Payout (see Decision D1)
Where the Bamboo goes depends on D1 (§8). In every option the reward row is written once, keyed as in FR-8, so it can be replayed into `companion_ledger` as a `quest_reward` row later without double paying.

### 4.4 Gentle daily streak

#### FR-11: Visit
`record_visit_v1()` inserts `(user_id, day_key)` once per day key and returns `{first_today, streak, week[7], today_index, restarted, milestone, first_ever}`. `streak` is the count of consecutive day keys ending today; `week` is this Sunday-first week; `restarted` is true when an earlier visit exists and yesterday's does not; `milestone` is true at 3, 7, 14, 30, 50 and 100.

#### FR-12: When the screen plays
Home calls `record_visit_v1()` on open and on return to the foreground. The streak screen plays only when `first_today` is true and `first_ever` is false (onboarding and the paywall just played), and the milestone screen follows it on milestone days.

#### FR-13: Copy never shames
Allowed: "Great job!", "Open the app and visit Happi every day to keep your self-care streak going!", "Good to see you. A fresh run starts today." Banned anywhere: lost, broken, missed, repair, don't break, save your streak. No streak freeze, repair item or purchase.

#### FR-14: The streak never feeds quests or pay
No quest predicate reads the streak (AD-C19 bans consecutive days). Milestones pay nothing at launch. `[ASSUMPTION]`

### 4.5 Quests screen and moments

#### FR-15: Screen
Same Finch layout as today (meadow, status card, Daily rail, Weekly carousel, Special list), fed by the server: today's 3 daily picks, 3 weekly areas, the launch specials. Each row shows the reward and hint from its definition.

#### FR-16: Moments use server results
The claim burst shows the amount the server recorded, not the fixture's. "All dailies done!" plays when the server says all 3 of today's picks are claimed, with their total. Settled rewards show as one toast on Home ("+10 Bamboo from yesterday's quests"), never a full-screen moment.

#### FR-17: Home flag dot
The Quests button's red dot shows when any star is met and unclaimed, from the same cached server read.

#### FR-18: Offline and errors
Reads use the last cached result (react-query). Claim needs a connection: offline shows "Reconnect to claim" and changes nothing. A failed claim plays no burst.

### 4.6 Non-functional

- **Security:** RPCs read `auth.uid()`, never accept a `user_id`, set `search_path`, revoke `EXECUTE` from public and anon (AD-C4). Tables: RLS select own rows; no client insert, update or delete.
- **Privacy:** only ids, kinds, counts and day keys cross the boundary; no content, no mood values.
- **Guests:** anonymous users are real `auth.users` rows and get the full feature; their rows follow them on link (AD-1).
- **Performance:** one quest read under 300 ms p95 for a user with a year of completions (index on `practice_completions(user_id, day_key)`).
- **Crisis and motion:** quests and the streak never read crisis state; the moments respect Reduce Motion.

## 5. Success metrics

- Share of weekly active users who claim at least one daily quest: target 40%.
- D7 retention of users who saw a streak screen vs. the cohort before launch: +3 points.
- Zero double-paid quest keys and zero met stars left uncredited after their period closes (nightly invariant query).

## 6. Out of scope

`companion_ledger`, `companion_balance` and settle for Energy and Adventures (epic-companion-backend); habit and lesson triggers; Companion-fact specials; streak repair or freezes; push reminders for quests; sharing or saving a milestone card.

## 7. Rollout

1. Migration: journal acknowledge trigger; `quest_definition` seed v1; `quest_daily_pick`; `quest_reward`; `user_visit`; RPCs `quests_v1()`, `claim_quest_v1()`, `record_visit_v1()`.
2. Client: `useQuests` reads `quests_v1()` through react-query; `claim` calls the RPC; `dailyVisit.ts` calls `record_visit_v1()`; `questsFixture.ts` progress data is deleted.
3. A person applies the migration to staging, then production (`supabase db push`); the build that reads it ships after.

## 8. Decisions needed

| # | Decision | Options | Recommendation |
|---|---|---|---|
| D1 | Where quest Bamboo goes before the Companion ledger exists | **A.** Record in `quest_reward` now; it becomes `companion_ledger` `quest_reward` rows when the ledger ships, under the same keys. Dev builds also credit the local fake balance. **B.** Build `companion_ledger` + `companion_balance` now, scoped to `quest_reward` only; the backend epic extends it. **C.** Hold Quests until the backend epic ships. | **A.** Real, server-checked and idempotent today; no second ledger; the later move is one insert-select. Cost: in production the Bamboo balance shows no quest Bamboo until the ledger lands. |
| D2 | The wardrobe PRD's vision says "no streak to lose" | Keep the gentle streak, or drop it. | Keep it as a visit count with no loss state and no pay (FR-13, FR-14); the architect records it as a deliberate deviation. |
| D3 | The journal daily needs FR-6's trigger | Add the trigger in this migration, or drop the journal daily until its owner adds it. | Add it here; AD-C17 already defines the mapping. |

## 9. Open questions

| # | Question | Decider | Default if unanswered |
|---|---|---|---|
| Q1 | Should the streak screen play for signed-out users (no `auth.users` row)? | PM | No; it needs a server visit. |
| Q2 | Does catch count toward the Practice weekly area? | PM | Yes (FR-7). |
| Q3 | Reward sizes: AD-C19's 5 per daily vs. the mock's 10. | PM | AD-C19 (5). |

## 10. Assumptions index

- FR-3: Companion-fact specials ship later as a new catalog version.
- FR-7: catch counts toward Practice.
- FR-14: streak milestones pay nothing at launch.
