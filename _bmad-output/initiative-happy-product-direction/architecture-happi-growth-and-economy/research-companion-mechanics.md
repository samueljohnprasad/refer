# Research: companion growth, expeditions and economy in comparable products

Compiled 2026-11-28 for the Happi growth-and-economy architecture. Facts only; design implications are marked [inferred] and kept short at the end.

## Tags and confidence

- [official] vendor help centre, vendor blog, store page, vendor FAQ.
- [community] fan wiki, forum, review, third-party guide, analyst write-up.
- [inferred] my arithmetic or reading between sources.
- "via snippet" = the fact came from a search-engine summary of the page; I could not read the page itself.

Access limits hit during research (not worked around):
- finch.fandom.com and duolingo.fandom.com and nekoatsume.fandom.com returned HTTP 402 to fetch, so every Fandom fact below is "via snippet".
- blog.duolingo.com and support.duolingo.com returned 503, so Duolingo official facts are via snippet.
- Finch Notion FAQ and founder AMA (befinch.notion.site, app.notion.com) rendered empty (client-side), so via snippet.
- Several hosts reset connections (bulbapedia, game8, nintendolife, metafilter, pratt).
- Finch help centre (help.finchcare.com) fetched fine and is the backbone for Finch [official].

---

## 1. Finch (self-care pet)

### 1a. Growth stages

- Five stages: Baby, Toddler, Child, Teen, Adult. [community, via snippet] https://finch.fandom.com/wiki/Stages_of_Growth
- Thresholds are counted in ADVENTURES, not calendar days: Toddler 7, Child 22, Teen 42, Adult 67. [community, via snippet] same URL; the wiki Quests page repeats them: https://finch.fandom.com/wiki/Quests
- Developer FAQ confirms the two ends: toddler "after 7 adventure days", adult at "a total of 67 adventure days"; the app shows how long until the next stage. [official, via snippet] https://befinch.notion.site/Finch-FAQ-474652d0123d4883ac7a0cd6c8f5aa70 (Child 22 and Teen 42 not independently confirmed by an official source.)
- "Adventure day" = a day you fully energised the birb. The seasonal calendar article says days when the birb was not fully energised count as missed, and Finch's own calendar "doesn't sync automatically with real-life time". [official] https://help.finchcare.com/hc/en-us/articles/38508917050893-Understanding-the-Seasonal-Event-Calendar and https://help.finchcare.com/hc/en-us/articles/41672084300557-FAQs
- Energy needed to energise (trigger an adventure) rises with stage: Baby 15, Toddler 20, Child 25, Teen 30, Adult 35. [community, via snippet] Stages of Growth page. The wiki Energy page says "Baby to Teen ... 15, 20, 25, or 30" and that the amount can vary after a break (adult 35 appears only in the Stages page snippet). https://finch.fandom.com/wiki/Energy
- Per-stage visual unlocks (older guide): Baby all gray; Toddler gray body and beak; Child head patch and wings; Teen cheeks and feet; Adult belly patch; beak must be bought. [community, ~2023] https://pandahelp.vip/finch-self-care-pet/more-finch-app-info-and-strategies-for-users/ . That guide says "no fixed growth schedule" and gives approximate days Toddler 7, Child 22, Teen ~40, Adult ~60-70 plus finishing Finchie Forest.
- Gates: Travel Agency requires the CHILD stage; Da Finci's Color Studio features "unlock as your birb grows". [official] https://help.finchcare.com/hc/en-us/articles/37935977276813-Shops-in-Finch-Outfits-Travel-and-More (updated 2025-07-29)
- Anecdote consistent with adventure-day counting: an Android Authority hands-on says the reviewer's bird hatched three weeks earlier and was a toddler. [community] https://androidauthority.com/finch-habit-tracker-app-hands-on-3537434

### 1b. Adventures

- Flow: complete goals/activities to "fully energise" -> Adventure Button appears on home -> tap -> timer starts -> on return the birb tells a short story; reply with multiple choice or a custom text; reply affects personality growth; chance the birb forms a like/dislike ("discovery"); custom replies are not saved. Rewards at the end: Energy and Rainbow Stones. [official] https://help.finchcare.com/hc/en-us/articles/37779979512845-Going-on-an-Adventure and https://help.finchcare.com/hc/en-us/articles/42149821015693-New-User-Guide
- Official pages give NO duration and NO energy amount. [official] (same URLs)
- Duration in practice: about 6 hours. [community] Android Authority (April 2025) https://androidauthority.com/finch-habit-tracker-app-hands-on-3537434 ; Deconstructor of Fun https://www.deconstructoroffun.com/blog/x0hd2ssr80y5n7gv0w967pg7hwd7tl ; older guide says "6 to 7 hours" and that completing activities while away shortens it (Panda Helper link above; YourStory 2022 says the same).
- Timer shortening rule: "each 5 energy reduces Adventure time by 10 minutes". [community, via snippet] https://finch.fandom.com/wiki/Energy
- Travel with Sass (Travel Agency, shop agent Sassafras): first flight free once unlocked; each location takes 50 adventure days to fully complete; location names and trip costs not listed. [official] shops article above.
- Destinations named by an older guide: Bali, Tokyo, Paris, Sonoran Desert, Sao Paulo, Alps, Taipei, Paro, Serengeti; Finchie Forest is the starter area available only until adulthood. [community, ~2023] Panda Helper link. That guide says the Travel Agency unlocks at adulthood (conflict, see below).
- Destination-to-destination progression: I found no source documenting a fixed chain. The Travel shop reads as a store you pick from, each location worth 50 adventure days. [inferred]
- A Help Centre bug notice titled "Wonderland: Stuck on 13/14 Adventures" implies some locations are 14 adventures long. [official, via snippet] https://help.finchcare.com/hc/en-us/articles/41672084300557-FAQs
- Seasonal "Special Edition" locations: story spans 14 days, advances with daily adventures; join any day in the month via Quests > View Event; event-exclusive story, rewards, location; micropet unhatchable after the event ends. [official] https://help.finchcare.com/hc/en-us/articles/48112738658445-Forgotten-Island-Seasonal-Event-Special-Location-FAQ and https://help.finchcare.com/hc/en-us/articles/37780438941965-Seasonal-Event-Overview . Each of the 14 days ends with a "Discovery" of story and conversation; location removed after the month. [community, via snippet] https://finch.fandom.com/wiki/Seasonal_locations
- Seasonal events unlock after three days of app use. [official] New User Guide.
- Event day number counts only days you actively participated, so "Day 17" need not be the 17th. Rewards claimable up to 14 days after event end, only for days you fully energised. [official] calendar article above and https://help.finchcare.com/hc/en-us/articles/37780490760077-Claiming-Past-Seasonal-Event-Rewards
- Home-screen widget shows adventure "In Progress" / "Completed"; pet sleeps at night; morning tasks then evening "Chat" after the adventure. [community] Deconstructor of Fun link above.

### 1c. Energy

- Earned by completing goals and self-care activities; used to energise the birb for adventures; also tracks progress through the day. No amounts, caps, or reset published in the official article. [official] https://help.finchcare.com/hc/en-us/articles/37780134479757-Energy-vs-Rainbow-Stones
- Typical goal = 5 energy. [community, via snippet] wiki Energy page. Energy resets to zero at the start of the Finch day. [community, via snippet] same.
- Mood effect: users report setting mood to "Bad" raises per-task energy from 5 to 7. [community, anecdotal review, exact review not identified] https://apps.apple.com/app/1528595748
- Day boundary: Finch's day starts and ends about two hours BEFORE your set wake-up time (7:00 wake = ~5:00 reset), not midnight. [official] https://help.finchcare.com/hc/en-us/articles/37937593248909-When-time-does-the-app-reset-Waking-Hours (the article does not say what exactly resets).
- No documented daily cap on energy found.

### 1d. Rainbow Stones

- Earn [official]: certain quests, seasonal event days, milestone achievements, and completing goals after the birb returns from its daily adventure; also the Goal of the Day (extra stones, amount unstated), weekly milestone stars+stones. https://help.finchcare.com/hc/en-us/articles/37780134479757-Energy-vs-Rainbow-Stones ; https://help.finchcare.com/hc/en-us/articles/37780061122957-Goal-of-the-Day-Explained ; https://help.finchcare.com/hc/en-us/articles/37780731973133-Self-Care-Areas
- Amounts [community, via snippet] https://finch.fandom.com/wiki/Quests : Daily Quest 25 each; Weekly Milestone 20 / 50 / 100 (about 2 / 4 / 6 days of goals completed in one self-care area); Special Quest 100. Mr. Prickles gives a free 65-80 stones once a day when you open the outfit shop. https://finch.fandom.com/wiki/Mr._Prickles'_Shop . Friend invite code = 600 stones. [community, older] Panda Helper link.
- Sinks [official]: Mr. Prickles' Shop (outfits, accessories), Finkea (furniture, Robin), Da Finci's Color Studio (dyes), Travel with Sass. All shops except Travel have a daily rotation of rare items; you can pay stones to refresh. https://help.finchcare.com/hc/en-us/articles/37935977276813-Shops-in-Finch-Outfits-Travel-and-More
- Other sinks: refresh = 10 stones; gifting costs stones. [community] wiki Mr. Prickles' Shop; Reddit thread (Jan 2025) https://lr.us.psf.lt/r/finch/comments/1icg9o5/disappointed_gifting_isnt_freecheaper . Streak repair costs stones (amount unstated). [official] https://help.finchcare.com/hc/en-us/articles/37780736136205-Understanding-Streaks
- Sell-back: 50% of original cost. [official] https://help.finchcare.com/hc/en-us/articles/37945437161229-Selling-Items
- Prices seen on wiki collection pages: 300, 500, 900 for ordinary items (e.g. Gardening Sprout 300, Hippie Headband 500, Patchwork Shirt 900); plushies 15,000 (NPC) and 20,000 (Finch). [community, via snippet, wiki data ~4 months old] https://finch.fandom.com/wiki/Mr._Prickles'_Shop , https://finch.fandom.com/wiki/Legendary_Plushie_Collection
- Stones cannot be bought directly in the official store per one commenter. [community] Reddit thread above (a third-party reseller lists packs; treat as gray market, ignore).

### 1e. Missed days

- Streak counts each day you OPEN the app; checking in is enough. Skipped day: repair with stones. Free "Streak Repair Saver" every 3 adventures; hold max 2. [official] https://help.finchcare.com/hc/en-us/articles/37780736136205-Understanding-Streaks
- Pause Mode (Settings): user picks number of days; streak frozen; most features/goals hidden; First Aid Kit stays available; screen shows days left; can end early; no max length documented. [official] https://help.finchcare.com/hc/en-us/articles/37936144770701-Pause-Mode
- Growth does not regress: stages are counted in adventure days, so missed days only delay. No documented punishment on the birb. [inferred from the adventure-day wording above]
- Missed day on the Finch calendar = missed adventure; calendar does not auto-sync with real time. [official] FAQs link.

### 1f. Paywall (Finch Plus)

- Optional subscription; free users get most features; locked activities show a lock icon. [official/community] https://help.finchcare.com/hc/en-us/articles/42149821015693-New-User-Guide ; Panda Helper link.
- Seasonal events: free track plus a Plus premium reward track; event micropet at Day 20 for Plus, Day 25 for free. [official] Seasonal Event Overview link.
- Plus-only destinations (older guide): Paris, Sonoran Desert. Sparkles clothing category limited to Guardians. [community, ~2023] Panda Helper link.
- Trials: 3-day free Plus trial ends automatically; 7-day trial converts unless cancelled; no family plans; monthly Guardian raffles give free Plus. [official] FAQs link.
- Price: $69.9 or $69.99/yr, $9.99/mo (also seen $7.99/mo). Sources disagree; store prices vary by region. [community] https://recurdash.com/subscription-pricing/finch ; Panda Helper link.
- Retention estimate: D1 54% / D7 37%, about 10M MAU, founded May 2021 (vs Duolingo 51/35). [community, analyst estimate] Deconstructor of Fun link.

---

## 2. Other products

### 2a. Pokemon Sleep (timed passive loop tied to a real behaviour)

- What grows: Pokemon (Candy + Dream Shards raise level; evolve with Candy plus level, items, or hours of sleep) and Snorlax (fed berries and meals, raising strength and rank, which brings rarer visitors). [community] https://en.wikipedia.org/wiki/Pok%C3%A9mon_Sleep ; https://serebii.net/pokemonsleep/levelup.shtml
- Loop timing: up to two sleep sessions per day, each at least 90 minutes; Sleep Score reaches 100 at 8.5 hours; Drowsy Power = Sleep Score x Snorlax strength; higher Drowsy Power = more and rarer visitors the next morning. [community] https://www.serebii.net/pokemonsleep/sleeptracking.shtml ; Wikipedia link. Helpers' energy = sleep score as a percent; one missed session can be logged retroactively within 30 hours (Game8, secondhand). [community, via snippet] https://game8.co/games/Pokemon-Sleep/archives/417792
- Faucet: sleep research gives Candy, Dream Shards, Sleep Points; Diamonds from achievements and Snorlax rank-ups. [community] https://serebii.net/pokemonsleep/shop.shtml
- Sink: Dream Shards per Candy used climbs with level: Lv1 14, Lv10 50, Lv25 95, Lv30 122, Lv50 309; each Candy = 25 XP. [community] https://serebii.net/pokemonsleep/levelup.shtml . Evolution example: Charmander -> Charmeleon needs Lv12 + 40 Candy; Charmeleon -> Charizard Lv27 + 80 Candy. [community, via snippet] https://game8.co/games/Pokemon-Sleep/archives/418007 ; Serebii. Some baby evolutions need 50 hours of sleep with the Pokemon as helper (Serebii levelup).
- Monetisation: Premium Pass $9.99/mo or $49.99/6 mo: unlimited sleep-data history (free = 30 days), +100 Sleep Points per tracked day, monthly Good Camp Ticket + 1,000 Sleep Points. Diamond bundles 60 for $1.19 up to 7,000 for $97.99; Helper Whistle 200 Diamonds; box/pocket upgrade 120 Diamonds for +20 slots. [community] Serebii shop link.
- Missed night: no streak mechanic documented; Snorlax strength persists. [inferred]
- Scale: 28M downloads and 1B sleep sessions by July 2025. [community] Wikipedia link.
- Design lesson: the paywall gates HISTORY and speed-ups, not growth itself; the reward is a morning "report" tied to something the user already does.

### 2b. Duolingo (currency, streak buffer, hearts)

- Streak Freeze: bought with gems, 200 gems on iOS/Android (10 lingots on web in older sources). [community] https://lingoly.io/duolingo-streak-freeze/ ; https://duolingo.fandom.com/wiki/Gem (via snippet). Deploys automatically on a missed day, silently. [community] https://duolingo.deconstructoroffun.com/mechanics/streaks
- Cap: 2 equipped for free users (official blog, via snippet); up to 5 via Streak Society (+3 per 100-day tier). [official via snippet] https://blog.duolingo.com/how-to-keep-your-streak-on-vacation/ ; [community] Deconstructor of Fun link above.
- Free freeze sources: lesson chests, Daily Quests, league promotions, Streak Society tiers. [community] Deconstructor of Fun link.
- Repair: "monthly streak repair" 200 gems (third-party); sources disagree on price and terms; "Earn Back" (finish a few lessons in a window) described elsewhere. [community] https://lingoly.io/duolingo-streak-freeze/ ; Deconstructor of Fun.
- Gem faucet: daily-goal chest; about 25 gems per achievement; 3 gems per perfect lesson (older); casual non-premium players report roughly 5-20 gems a day (anecdotal); referral 10 vs 50 gems depending on source. [community] https://lingoly.io/earn-gems-duolingo/
- Other prices (third-party calculator): heart refill 350 gems (450 mid-lesson), Timer Boost 450, Animated Status 500. [community] https://duolingoguides.com/?p=7381 (likely stale).
- Metrics: share of DAU with a 7+ day streak rose almost 3x to over half of DAU; CURR +21% cut best-user daily churn by over 40%; a 10-day streak "reduced substantially" drop-off, though the author warns this was partly correlation and selection bias. [community] https://www.lennysnewsletter.com/i/104096876/the-streak-vector (Jorge Mazal). Friend Streaks: users 22% more likely to complete the day (reported). [community] Deconstructor of Fun link.
- Design lesson: a forgiveness buffer is both a retention lever and a currency sink; cap it (2) so it can't be hoarded. Cautionary side: loss-aversion streaks are the opposite of "nothing punishes a missed day".

### 2c. Neko Atsume (no-stakes collection with slow currency)

- What "grows": a collection, not a creature. 86 cats (v1.15.0), 26 rare, appearing only for specific items/foods; no end game; cats keep coming while food is out. [community] https://en.wikipedia.org/wiki/Neko_Atsume
- Faucet: cats leave silver (occasionally gold) fish after playing; daily password gives about 10-20 fish; five passwords unlock a free Ritzy Bitz (3 gold) or Sashimi (50 gold). [community] Wikipedia link; https://www.techradar.com/uk/how-to/gaming/neko-atsume-tips-and-tricks-1318716
- Sink: yard expansion 180 silver; cubes 320 silver; Tiramisu 28 gold. Silver->gold: 500 silver for 10 gold (TechRadar) vs 250 silver for 10 gold (Siliconera/Twinfinite snippets) - conflict. [community]
- Developer intent: a game kids can enjoy "without much skill or time", avoiding cheats or complexity. [community] Wikipedia link.
- Scale: 4M downloads by May 2015, 10M by Dec 2015. [community] same.
- Design lesson: rare visitors are unlocked by item combinations (a collection puzzle), never by streaks or punishment.

### 2d. Brief contrasts (kept short)

- Forest: tree grows during a timer, withers if you leave the app (punitive); coins from sessions: 3 coins per 10 minutes, 500 coins to unlock a species, 2,500 coins per real tree (single review, old); Dec 2025 moved from paid to free + Forest Plus ("enhanced coin rewards"). [community] https://en.wikipedia.org/wiki/Forest_(application) ; coin numbers from a Sanitas review snippet https://www.sanitas.com/en/magazin/developments-for-the-future/app-tests/forest.html
- Habitica: missed Dailies cost HP, 0 HP = avatar "dies"; a Pause Damage setting exists. [community, via snippet] https://habitica.fandom.com/wiki/Death . The opposite of Happi's rule.
- Tamagotchi (1996): stages Egg, Baby, Child, Teen, Adult, Special/Senior; adult form depends on care mistakes, and in the original they carry over; egg hatches in minutes. Exact hour/day timings not found. [community] https://en.wikipedia.org/wiki/Tamagotchi ; https://tamagotchi.fandom.com/wiki/Care

---

## 3. Pacing numbers

| Product | Number | Tag |
|---|---|---|
| Finch | First evolution (Toddler) at 7 adventure days; Child 22; Teen 42; Adult 67 | community + official (ends only) |
| Finch | Adult needs 67 energised days = about 2.2 months at one adventure a day, longer with missed days | inferred |
| Finch | Energy to energise 15 -> 35 across stages = 3 -> 7 goals at 5 energy each | community / inferred |
| Finch | Daily free gift 65-80 stones; Daily Quest 25; weekly 20/50/100 | community |
| Finch | Ordinary cosmetics 300 / 500 / 900; refresh 10; sell-back 50% | community / official |
| Finch | Gift alone = 455-560 stones a week: about 1 item at 300-500 a week, 900 items every 2 weeks | inferred |
| Finch | 15,000-20,000 stone plushies = 190-290 days of gift alone (a long-tail sink) | inferred |
| Finch | 1 free streak saver per 3 adventures, hold max 2 | official |
| Finch | Seasonal story = 14 adventure days; 14-day claim window; micropet day 25 free / day 20 Plus | official |
| Finch | Travel locations = 50 adventure days each | official |
| Pokemon Sleep | First evolution Lv12 + 40 Candy; second Lv27 + 80 Candy (Charmander line) | community |
| Pokemon Sleep | Free sleep history 30 days | community |
| Duolingo | Freeze 200 gems vs casual income 5-20 gems/day = about 10-40 days per freeze | inferred |
| Forest | 500-coin species at 3 coins per 10 min = about 28 hours of focus; real tree 2,500 coins = about 139 hours | inferred (single old review) |
| Neko Atsume | Yard expansion 180 silver; daily password 10-20 fish | community |

Not found anywhere: official Finch per-task energy values, official outfit price tables, official adventure duration, official daily stone totals. Treat all Finch numeric economy data as community-sourced and possibly stale (wiki figures ~4 months old per the search tool, guide figures ~3 years old).

---

## 4. Conflicts between sources

1. Travel Agency unlock: official help centre (updated 2025-07-29) says CHILD stage; Panda Helper (~2023) says adulthood. Prefer official.
2. Adventure duration: official gives none; Android Authority/Deconstructor of Fun say about 6h; Panda Helper says 6-7h; wiki snippet says energy shortens by 10 min per 5 energy; YourStory 2022 says completing activities while away shortens it. The current app may start adventures by a button after full energy (official wording) rather than auto-departure; unresolved.
3. Teen/Adult thresholds: wiki 42 / 67 adventure days vs Panda Helper "~40" and "~60-70 plus Finchie Forest". Wiki and official FAQ (67) agree.
4. Adult energy requirement: Stages page 35 vs Energy page "15, 20, 25, or 30" for Baby to Teen. Not contradictory but adult 35 is single-sourced.
5. Finch Plus price: $9.99/mo vs $7.99/mo; $69.9 vs $69.99/yr; regional variance.
6. Duolingo freeze cap: 2 free (blog) vs 5 for Streak Society/100-day holders; Duolingo repair price and terms differ by guide.
7. Neko Atsume silver->gold: 500:10 vs 250:10.
8. Duolingo referral reward: 10 vs 50 gems; heart refill 350 vs 450 mid-lesson (context-dependent).
9. Duolingo "21%" stat: Lenny's attributes +21% CURR; a portfolio page attributes a 21% churn reduction to freezes with no primary source. Do not cite the second.

---

## 5. Implications for Happi [inferred]

1. Count growth in "adventure days" (days Happi actually went out), not calendar days. Missed days only delay; nothing regresses. Matches Finch's model and your "no punishment" rule.
2. Finch's stage ladder shape (7 / 22 / 42 / 67) is a proven target: first win inside about a week, then 15-25 day gaps. Copying the first threshold at 7 is low risk.
3. Finch raises energy cost per stage (15 -> 35). Your fixed 30-minute Adventure is simpler; if you scale, scale the number of small practices needed, not the timer.
4. Forgiveness buffers (streak savers) work as both currency sink and retention lever: Finch gives 1 per 3 adventures capped at 2; Duolingo caps at 2. If you want any streak at all, copy the cap and the free earn rate.
5. A small unconditional daily faucet (Finch's 65-80 stone gift) separate from task income keeps cosmetic purchases possible for light users; ordinary items at about 4-12 days of that gift is the observed range.
6. Keep a very expensive tail (15-20k plushies) as the long-term sink; sell-back at 50% is the standard anti-regret valve.
7. Story-with-choice on return (Finch) is what ties the expedition to personality; the Return Story is the retention hook, the item is secondary.
8. Day boundary: Finch resets about 2 hours before wake time; consider a user-set wake time instead of midnight.
9. Time-boxed seasonal story (14 adventure days, 14-day claim window, free vs premium track) is the monetisation pattern Finch uses; free users still get the whole story, premium gets earlier/extra rewards.

---

## Source list (URLs used)

Finch official: https://help.finchcare.com/hc/en-us/categories/37934152903309-Finch-Features ; /articles/42149821015693-New-User-Guide ; /articles/37779979512845-Going-on-an-Adventure ; /articles/37780134479757-Energy-vs-Rainbow-Stones ; /articles/37935977276813-Shops-in-Finch-Outfits-Travel-and-More ; /articles/37780736136205-Understanding-Streaks ; /articles/37936144770701-Pause-Mode ; /articles/37937593248909-When-time-does-the-app-reset-Waking-Hours ; /articles/37943131828749-Daily-Quests ; /articles/37780061122957-Goal-of-the-Day-Explained ; /articles/37780731973133-Self-Care-Areas ; /articles/37945437161229-Selling-Items ; /articles/41672084300557-FAQs ; /articles/37780438941965-Seasonal-Event-Overview ; /articles/38508917050893-Understanding-the-Seasonal-Event-Calendar ; /articles/37780490760077-Claiming-Past-Seasonal-Event-Rewards ; /articles/48112738658445-Forgotten-Island-Seasonal-Event-Special-Location-FAQ (all under https://help.finchcare.com/hc/en-us). Developer FAQ (snippet only): https://befinch.notion.site/Finch-FAQ-474652d0123d4883ac7a0cd6c8f5aa70

Finch community: https://finch.fandom.com/wiki/Stages_of_Growth ; /wiki/Energy ; /wiki/Quests ; /wiki/Mr._Prickles'_Shop ; /wiki/Seasonal_locations ; /wiki/Legendary_Plushie_Collection (all snippet only; fetch 402). https://pandahelp.vip/finch-self-care-pet/more-finch-app-info-and-strategies-for-users/ ; https://androidauthority.com/finch-habit-tracker-app-hands-on-3537434 ; https://www.deconstructoroffun.com/blog/x0hd2ssr80y5n7gv0w967pg7hwd7tl ; https://recurdash.com/subscription-pricing/finch ; https://lr.us.psf.lt/r/finch/comments/1icg9o5/disappointed_gifting_isnt_freecheaper

Pokemon Sleep: https://serebii.net/pokemonsleep/shop.shtml ; https://serebii.net/pokemonsleep/levelup.shtml ; https://www.serebii.net/pokemonsleep/sleeptracking.shtml ; https://en.wikipedia.org/wiki/Pok%C3%A9mon_Sleep ; https://game8.co/games/Pokemon-Sleep/archives/417792 ; https://game8.co/games/Pokemon-Sleep/archives/418007

Duolingo: https://blog.duolingo.com/how-to-keep-your-streak-on-vacation/ ; https://blog.duolingo.com/protecting-streaks-from-site-issues/ (snippets) ; https://lingoly.io/duolingo-streak-freeze/ ; https://lingoly.io/earn-gems-duolingo/ ; https://duolingo.deconstructoroffun.com/mechanics/streaks ; https://www.lennysnewsletter.com/i/104096876/the-streak-vector ; https://duolingoguides.com/?p=7381

Neko Atsume: https://en.wikipedia.org/wiki/Neko_Atsume ; https://www.techradar.com/uk/how-to/gaming/neko-atsume-tips-and-tricks-1318716 ; https://twinfinite.net/guides/neko-atsume-how-silver-gold-fish/ (snippet)

Others: https://en.wikipedia.org/wiki/Forest_(application) ; https://www.sanitas.com/en/magazin/developments-for-the-future/app-tests/forest.html ; https://habitica.fandom.com/wiki/Death ; https://en.wikipedia.org/wiki/Tamagotchi ; https://tamagotchi.fandom.com/wiki/Care
