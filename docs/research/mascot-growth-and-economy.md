# Happi growth and economy: Finch's system, mapped to Happi

Status: **specification, not implemented.** Supersedes the garden spine in `mascot-and-scene-system.md` Part 8. Product-owner rule (2026-11-25): **if Finch does it, we do it**, with one change: the **streak counts total days logged and is never lost**. Overrides earlier rejections in `engagement-and-logging.md` Part 5 rows 12, 14, 17, 19, 20, 22 and §6.4–6.6.

Happi is the **panda** (`soul/03-character.md`), per product owner.

## Sources and evidence level

| Tag | Meaning |
|---|---|
| **[HC]** | Finch help center, read in full 2026-11-25 (24 articles, links inline) |
| **[MB]** | Our Mobbin teardown of ~150 Finch screens, `engagement-and-logging.md` Part 3 |
| **[UV]** | Single unverified source |
| **[OURS]** | Our choice where Finch publishes nothing |

The help center describes every system but **publishes no numbers** (no energy amounts, stone amounts, stage thresholds, timer length, prices). All numbers below come from Mobbin screens or are ours.

---

# Part A: How Finch is built

## A1. Six tabs, one system each

| Tab | Holds | Source |
|---|---|---|
| **Home** | Birb, birdhouse, today's goals, energy bar, Adventure button, chat (once/day after adventure), pet the birb to see mood | [HC Home Page](https://help.finchcare.com/hc/en-us/articles/37780000231309-Exploring-the-Finch-Home-Page) |
| **Quests** | Daily quests, special quests, seasonal event, Self-Care Area weekly milestones (claim here) | [HC Quests](https://help.finchcare.com/hc/en-us/articles/37943131828749-Daily-and-Special-Quests) |
| **Shop** | Outfits, Color, Furniture, Travel; buy with Rainbow Stones | [HC Shops](https://help.finchcare.com/hc/en-us/articles/37935977276813-Shops-in-Finch-Outfits-Travel-and-More) |
| **Friends** | Friend list, invites (invite rewards), gifting | [HC New User Guide](https://help.finchcare.com/hc/en-us/articles/42149821015693-New-User-Guide) |
| **Bag** | Mail, purchases (inventory), Micropet Lab | [HC Micropet Lab](https://help.finchcare.com/hc/en-us/articles/37780505907469-Using-the-Micropet-Lab) |
| **Your Birb** | Hatchday, age, friend code, streak, discoveries, locations visited | [HC Home Page](https://help.finchcare.com/hc/en-us/articles/37780000231309-Exploring-the-Finch-Home-Page) |

## A2. Two currencies, with a phase switch

This is the core of Finch's architecture.

| | Energy | Rainbow Stones |
|---|---|---|
| What | Daily progress toward the adventure | Spendable currency |
| Earned | Completing goals and self-care activities **before** the adventure | Completing goals **after the birb returns** from the daily adventure; quests; Goal of the Day bonus; weekly milestones; seasonal days; adventure rewards; selling items (half price) |
| Spent | Nothing; full bar unlocks the Adventure button | Shops, refreshes, streak repair, gifts |
| Source | [HC Energy vs Stones](https://help.finchcare.com/hc/en-us/articles/37780134479757-Energy-vs-Rainbow-Stones); [HC Goals](https://help.finchcare.com/hc/en-us/articles/37779940291213-Creating-and-Completing-Goals) | same + [HC Selling](https://help.finchcare.com/hc/en-us/articles/37945437161229-Selling-Items) |

So the same goal check-off pays **energy in phase 1, stones in phase 2**. Early goals grow the bird; later goals fill the wallet. There is **no XP or level** anywhere in Finch [HC]. Growth is driven by adventures.

Numbers [MB]: goal = 5 energy, short exercise 5–10, reflection 2–4, deep dive 30. First adventure needs 15 energy, rising to 20 by the 9th. Full-energy screen showed "+139 Rainbow Stones". Clothing 300–900 stones.

## A3. The Finch day

- Day resets **~2 hours before the user's wake-up time**, not midnight (7:00 wake = 5:00 reset). Sleep time only controls when the birb "starts winding down" [HC [Waking Hours](https://help.finchcare.com/hc/en-us/articles/37937593248909-When-time-does-the-app-reset-Waking-Hours)].
- One adventure per day [MB, HC "daily adventure"].
- Chat with birb: once per day, after the adventure [HC].

## A4. Adventure

[HC [Going on an Adventure](https://help.finchcare.com/hc/en-us/articles/37779979512845-Going-on-an-Adventure); [Discoveries](https://help.finchcare.com/hc/en-us/articles/37944252634125-Discoveries)]
1. Fully energize → Adventure button appears on Home.
2. Tap → adventure timer starts (length not published).
3. Birb returns with a short story.
4. User picks a multiple-choice reply or writes a custom one. Custom replies are not saved anywhere.
5. Personality grows from the answer. Some adventures produce a **Discovery**: a like or dislike, filed in Your Birb → Discovery by category.
6. Rewards: energy and Rainbow Stones.
7. Phase 2 begins: goals now pay stones.

## A5. Growth

- "Your birb will grow with you as you take care of yourself" [HC [Creating Your Birb](https://help.finchcare.com/hc/en-us/articles/37779580853005-Creating-Your-Birb)].
- Only named stage in the help center: **child** — required for the Travel Agency [HC].
- Toddler at 7 adventures [MB]; adult at 67 [UV].
- Colour options and some shops "unlock as your birb grows" [HC].
- Settings toggle keeps micropets from growing up ([TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/VideoGame/Finch)) [UV].

## A6. Onboarding

[HC Creating Your Birb] "Hatch a New Pet" → choose colour → pronouns and name → **main trait** (birb starts with a boost in it) → user's name → birb asks one short question → walkthrough → start. Starter goals are pre-filled [HC New User Guide].

## A7. Goal systems feeding the economy

| System | Rule | Source |
|---|---|---|
| Goals | Created with title, Self-Care Area, frequency, time of day, reminders; can be completed for a past day from history | [HC Goals](https://help.finchcare.com/hc/en-us/articles/37779940291213-Creating-and-Completing-Goals) |
| **Goal of the Day** | One starred goal per day; extra stones; resets with the Finch day | [HC](https://help.finchcare.com/hc/en-us/articles/37780061122957-Goal-of-the-Day-Explained) |
| **Self-Care Areas** | Goals grouped by area; progress earns Stars + stones | [HC](https://help.finchcare.com/hc/en-us/articles/37780731973133-Self-Care-Areas) |
| **Weekly Milestones** | Per-area progress; claimed manually in Quests tab | [HC](https://help.finchcare.com/hc/en-us/articles/37945230049677-Claiming-Weekly-Milestones-for-Self-Care-Areas) |
| **Daily Quests** | New set each day, short; often pay stones; includes "pet your birb" (hearts on first swipe of the day) | [HC](https://help.finchcare.com/hc/en-us/articles/37943131828749-Daily-and-Special-Quests) |
| **Goal Challenges** | Opt-in 14-day themed challenge within a month; finishing gives a profile achievement; trial feature | [HC](https://help.finchcare.com/hc/en-us/articles/43790983772941-Goal-Challenges) |
| Skip | "What made you skip?" for 2+ energy | [MB] |

## A8. Shops

[HC Shops; [Catalog](https://help.finchcare.com/hc/en-us/articles/39758203537677-Shop-Catalog-Explained); [Selling](https://help.finchcare.com/hc/en-us/articles/37945437161229-Selling-Items); [Birdhouse door](https://help.finchcare.com/hc/en-us/articles/37942847416973-Placing-Items-Besides-Birdhouse-Door)]

| Shop | Sells | Unlock |
|---|---|---|
| Mr. Prickles' (Outfits) | Clothes | Start |
| Finkea Furnishings (Robin) | Furniture, birdhouse decor; two door-side slots (left: plant icon, right: skateboard icon), each item once | Start |
| Da Finci's Color Studio | Birb colour dyes | Some colours as birb grows |
| Travel with Sass | Travel tickets to locations; first flight free; each location takes **50 adventure days** to complete | Birb reaches **child** stage |

- Each shop (except Travel) has a **daily random rotation of rare items** plus an **everyday section**.
- Paid **refresh** with stones for a new assortment.
- **Catalog**: preview-only wishlist of what can rotate in.
- **Sell** unwanted items for half their original cost.

## A9. Streak

[HC [Understanding Streaks](https://help.finchcare.com/hc/en-us/articles/37780736136205-Understanding-Streaks); [Pause Mode](https://help.finchcare.com/hc/en-us/articles/37936144770701-Pause-Mode)]
- Counts each day the app is **opened** ("just checking in is enough").
- Missed days repaired with stones (2,000 seen [MB]); free **Streak Repair Saver every 3 adventures**, max 2 held.
- **Pause Mode**: pick N days; streak frozen; goals hidden; First Aid Kit still available; can end early.

## A10. Side systems

| System | Rule | Source |
|---|---|---|
| **Micropets** | Attach a goal to an egg in the Lab; **7 completions hatch** a random micropet; duplicates possible; rare ones from past events | [HC](https://help.finchcare.com/hc/en-us/articles/37780505907469-Using-the-Micropet-Lab) |
| **Seasonal events** | Open after 3 days of use; energize daily to progress; daily rewards (furniture, clothes, event micropet); free track + Plus premium track; micropet Day 20 (Plus) / Day 25 (free); manual claim with grace period; can be disabled | [HC](https://help.finchcare.com/hc/en-us/articles/37780438941965-Seasonal-Event-Overview) |
| **Friends** | Friend codes, invite rewards, gifts (~200 stones reported) | [HC New User Guide]; [r/finch](https://lr.us.psf.lt/r/finch/comments/1icg9o5/disappointed_gifting_isnt_freecheaper) [UV] |
| **Finch Plus** | $9.99/mo or $69.99/yr; premium event track, bonus items, mostly customization | [HC Seasonal]; [Bustle](https://www.bustle.com/wellness/finch-app-review-features-price) |
| **Activities** | Breathing, reflections, focus timer from the menu | [HC New User Guide] |

## A11. Finch daily flow

```mermaid
flowchart TD
  R[Finch day resets<br/>2h before wake time] --> O[Open app<br/>streak +1]
  O --> P1[Phase 1: goals pay ENERGY]
  P1 --> F{Energy full?<br/>15, later 20}
  F -->|no| P1
  F -->|yes| W[Full-energy celebration]
  W --> AB[Adventure button]
  AB --> T[Adventure timer]
  T --> S[Story + reply]
  S --> D{Discovery?}
  D -->|sometimes| L[Like / dislike saved]
  S --> RW[Reward: energy + stones]
  RW --> P2[Phase 2: goals pay STONES<br/>chat with birb once]
  P2 --> SH[Shop / quests / milestones]
  RW --> AG[Adventure count +1<br/>birb ages, child unlocks Travel]
  RW --> SV{Every 3 adventures}
  SV --> SS[Free streak saver, max 2]
```

---

# Part B: Happi, built the same way

## B1. Mapping

| Finch | Happi | Change |
|---|---|---|
| Birb, birdhouse | Happi (panda), den | — |
| Goals | Practice rungs: check-in, catch a thought, reframe/exercise | CBT practices instead of custom goals |
| Energy | **Energy** | Same |
| Rainbow Stones | **Bamboo** | Same |
| Phase switch: energy then stones | Same | — |
| No XP; growth by adventures | Same | Users see "adventures" as Happi's growth |
| Adventure + story + reply + Discovery | Same | Stories about Happi's world only; Happi returns instantly if the user opens a practice or SOS |
| Chat once/day after adventure | Happi chat once/day after adventure | Uses existing voice rules |
| Goal of the Day | **Practice of the Day** (starred) | — |
| Self-Care Areas + weekly milestones | **CBT topics** (Thinking, Mood, Action, Calm) + weekly milestones in Quests | Reuses existing topic plots |
| Daily quests incl. "pet your birb" | Daily quests incl. "pat Happi" | — |
| Goal Challenges (14 days) | 14-day themed practice challenges | — |
| Skip for energy | "Not today" chips for energy | Saved as a barrier log |
| Shops: Outfits, Furniture, Color, Travel | Wardrobe, Den, Colour, Travel | Travel opens at Young panda |
| Daily rotation, everyday section, refresh, catalog, sell half | Same | — |
| Streak = days opened, repair, savers, pause | **Days logged total, never lost** | No repair, no savers needed; Rest Mode kept |
| Micropets (7 completions) | **Little friends** (bamboo critters) hatch after 7 completions of a chosen practice | — |
| Seasonal events | Same, free track only | — |
| Friends + gifting | Phase 2 build | — |
| Finch Plus | Not decided | Open question |
| Waking-hours day reset | Same: day resets 2h before wake time | — |

## B2. Numbers

| Earn | Phase 1 (before adventure) | Phase 2 (after adventure) |
|---|---|---|
| Check-in | 5 energy | 5 bamboo |
| Catch a thought | 10 energy | 10 bamboo |
| Reframe / exercise / full practice | 20 energy | 20 bamboo |
| "Not today" log | 5 energy | 0 |
| Practice of the Day bonus | — | +15 bamboo |

| Other source | Bamboo |
|---|---|
| Full-energy celebration | 30 |
| Adventure return | 20–40 (or an item) |
| Daily quests (3/day) | 5–15 each |
| Weekly milestone per topic | 50 |
| Total-days-logged milestones (7, 15, 30, 50, 100) | 100 each |
| Sell item | half price |

Energy to adventure: **15 for adventures 1–8, 20 from the 9th** [MB].
Prices: Wardrobe 60–300, Den 80–400, Colour 150, Travel first free then 500, refresh 50 **[OURS, scaled from MB 300–900 stones vs +139/day]**.

## B3. Growth stages

| Stage | Adventures | Unlocks |
|---|---|---|
| Egg | onboarding | Hatch after first check-in |
| Cub | 0 | Wardrobe, Den, Colour (3 colours), Little Friends lab |
| Little panda (Finch toddler) | 7 [MB] | More colours, Yard slots in Den shop |
| Young panda (Finch child) | 25 [OURS] | **Travel**; each place takes 50 adventures to complete [HC] |
| Grown panda (Finch adult) | 67 [UV] | Seasonal sets; body stops changing |

## B4. Streak: total days logged

- **Counts every day with at least one saved practice or check-in.** Opening alone doesn't count (stronger than Finch: rewards doing, not opening).
- **Never resets.** Missing days changes nothing. No repair, no savers, no "streak lost" screen.
- Copy: *"42 days of practice"*, never "42-day streak", never consecutive language. Shown on Happi's profile and on milestone screens.
- Milestones at 7, 15, 30, 50, 100 days logged → bamboo + a keepsake item.
- **Rest Mode** (Finch Pause Mode): pick days; asks and reminders stop; SOS stays available.

## B5. Onboarding

> **Superseded (2026-11-26):** see `finch-onboarding-teardown.md` §7.2 (trait cut from onboarding, pronouns merged into name screen, egg hatches before the first check-in). Kept for history.

Hatch a panda egg → pick fur-accent colour → name (default "Happi") and pronouns → pick main trait (*Curious / Calm / Playful*) → user's name → Happi asks one question (*"What brings you here?"*, chips) → first check-in → egg hatches → energy 5/15 shown → short walkthrough.

## B6. Our daily flow

```mermaid
flowchart TD
  R[Day resets 2h before wake time] --> O[Open Happi]
  O --> P1[Phase 1: practices fill ENERGY]
  NT[Not today chips] --> P1
  P1 --> F{Energy 15 / 20?}
  F -->|no| H[Happi relaxes at home<br/>no sad state]
  F -->|yes| W[Full energy +30 bamboo]
  W --> AB[Send Happi exploring]
  AB --> T[Timer 30 min<br/>ends early if user opens a practice or SOS]
  T --> S[Story + choice]
  S --> D[Discovery: like/dislike]
  S --> RW[Find: bamboo or item]
  RW --> P2[Phase 2: practices pay BAMBOO<br/>chat with Happi once]
  RW --> AG[Adventures +1 -> stage check]
  P2 --> Q[Quests, milestones, shop]
  O --> DL[First save of the day -> days logged +1]
```

## B7. Data model

| Entity | Fields |
|---|---|
| Happi | name, pronouns, trait, stage, adventureCount, colour, equippedItems, likes[], dislikes[], hatchday |
| DayState | date (wake-relative), energy, phase (`charging` / `away` / `returned`), adventureStartedAt, chatUsed, practiceOfDayId |
| Wallet | bamboo |
| Inventory | itemId, placedSlot, equipped |
| ShopRotation | shopId, date, itemIds[], refreshesUsed |
| Progress | daysLoggedTotal, lastLoggedDate, topicWeeklyCounts |
| Quest | id, type (daily/weekly/challenge/seasonal), progress, claimed |
| LittleFriendEgg | practiceType, completions (of 7), hatchedFriendId |
| AdventureLog | storyId, choice, discovery, reward |

All economy writes go through one `awardForSave(rung, dayState)` rule: phase 1 → energy, phase 2 → bamboo. Every other screen reads, never writes.

---

# Part C: Day 0 → Day 30

**A** = daily check-in + one full practice. **B** = 3 full practices + 2 check-ins a week. **C** = one check-in a week.

| | A | B | C |
|---|---|---|---|
| Day 7 adventures | 7 → **Little panda** | 3 | 0 |
| Day 7 days logged | 7 | 5 | 1 |
| Day 7 bamboo | ~500 | ~200 | 5 |
| Day 30 adventures | ~29 → **Young panda**, Travel open | ~13 → Little panda | 0 → Cub |
| Day 30 days logged | 30 | ~21 | ~5 |
| Day 30 bamboo | ~2,500 | ~950 | 25 |
| Day 30 scene | Outfit set, full den, first Little Friend, first trip | Half den, a couple of outfits | Starter colour |

C at Day 30: cub at home, content; "5 days of practice"; nothing lost.

---

# Part D: What still differs from Finch, and why

| Finch | Happi | Why |
|---|---|---|
| Streak counts opens, can break | Counts days logged, never breaks | Product-owner rule |
| Streak repair, savers | None | Nothing to repair |
| Effort-scaled energy (more for longer writing) | Flat per rung | Writing for points undermines reflection (Deci 1999) |
| Birb mood visible on tap | Happi's mood never tied to energy or absence | Guilt over a pet's state (BitePal reviews, Laestadius 2022) |
| Paid Plus track | Open question | Paywall beside attachment |

# Part E: Gaps

1. Help center gives **no numbers**. Energy 5/15/20 and clothing 300–900 come from our Mobbin screens; "+139 stones" was one screen. Phase-2 stone rate per goal is unknown, so ours is a guess.
2. Stage names beyond "child" and thresholds beyond toddler-at-7 are unconfirmed. Adult-at-67 is one snippet.
3. Adventure timer length not published. 30 min is ours.
4. Not read: "Benefits of Finch Plus", Seasonal Event Calendar, Accountability Buddies. Next step if Plus or social is in scope.
