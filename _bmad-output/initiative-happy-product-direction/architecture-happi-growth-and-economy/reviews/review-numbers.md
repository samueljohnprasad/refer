# Review: numbers and mockup claims, architecture-happi-growth-and-economy.html

Audited 2026-11-28 against: `.agents/happi-closet.js` (read in full), `.agents/home.html`, `.agents/wardrobe.html`, `.agents/onboarding-hatch.html`, `.agents/happi.js` (grep), the PRD folder, `docs/research/mascot-growth-and-economy.md`, `package.json`, the repo's `src/`, `hooks/`, `supabase/`, and `sim-out.json` (recomputed with scripts in `.../scratchpad/audit/`: `recompute.js`, `partc.js`, `catalog.js`, `figs.js`). Nothing in the repo was edited.

Locations use the doc's section numbers (S1 to S15), figure numbers, AD ids and the F-table.

## Verdict by area

- **(1) F1 to F9 file:line references**: all point at the right code. Notes below on F5 wording and F1 completeness.
- **(2) Numbers**: every price, cap, rung, threshold, catalog total, 184, return pay, days-to-stage, days-to-catalog, table cell and chart point reproduces from the code or `sim-out.json`. Four numbers are right but misleading (67 a day, 24 a day, "day 111", the F7 "run high" claim).
- **(3) Mockup behaviour**: all stated behaviours are true except "patched in three places" (imprecise), "REGIONS port one for one" (false for Finds), and the S2 "greenfield" inference (false for the repo).
- **(4) Consistency**: 4 contradictions (day 111 vs 100; Fig 1 vs AD-C3; AD-C9 "Bamboo only in returned"; "headless browser" vs jsdom) plus several terms used before defined.
- **(5) Misreadings**: listed in Part C.

---

## Part A. Errors (claim, truth, where)

### A1. HIGH. "The economy is greenfield in production" (S2, first paragraph)
- **Claim**: nothing in `app/ src/ hooks/ lib/ components/ supabase/` mentions Bamboo or the closet, "so the economy is greenfield in production".
- **Truth**: the literal grep is correct (no hit for "bamboo" or "closet"), but the conclusion is wrong. Production already has a coin/gem economy that writes from the client:
  - `src/types/rewards.ts` (UserWallet `{coins, gems}`, purchasable `REWARDS`, `COIN_RATES`: journal 5, voice 7, image 6, mood log 1, habit 1, daily streak 2, achievements 10/20/35/50).
  - `hooks/data/useRewards.ts` lines 63-173 read and write `user_wallet` and `coin_transactions` from the client (insert, upsert, update of `coins`).
  - `src/context/RewardsContext.tsx`, `RewardsProvider` mounted at `src/components/layout/RootLayoutNav.tsx:140`.
  - Earn calls: `hooks/post/useSaveJournal.ts:127-135`, `src/components/EmotionLogger.tsx:141`.
  - A shop route: `app/tabs/screens/(gamification)/rewards-shop.tsx`.
  - Server side: `supabase/functions/complete-journey-node/rewards.ts`, migration `20260906000000_course_rewards_backend.sql`.
- **Why it matters**: the doc never mentions coins or this wallet. A second currency is created beside a live one, and the existing one is the exact client-write pattern AD-C3 forbids. The doc needs one paragraph: replace, coexist or migrate.
- **Fix**: S2: "No code mentions Bamboo or the closet. A separate coin wallet does exist (list). This architecture does not touch it; decision needed on whether it is retired."

### A2. MEDIUM. Day the catalog is bought: 111 vs "about a hundred" vs "about day 100" (S1, S14)
- S1 stat card: "day 111 when a daily user has bought everything".
- S1 paragraph: "a daily user empties the catalog in about a hundred days".
- S14 Deferred: "about day 100 for a daily user".
- S7/S9: 111 (one sitting), 100 (two sittings).
- **Truth**: 111 and 100 both reproduce (first day balance >= 6,410: 6,427 on day 111, 6,453 on day 100). They are list-price figures and count the 100 hatchday gift. Waiting for each Item's 20%-off pick lowers the bill to 5,642 and the day to about 98 (one sitting) / 87 (two sittings). Excluding the gift: 113 / 101.
- **Fix**: use one phrase everywhere: "day 100 to 111, depending on how many logs a day, at list price; buying on pick days is about 12 days sooner."

### A3. MEDIUM. "67 for two sittings" is not the typical rate (S7, Typical earn)
- **Truth** (sim rows): two-sittings earns 81.1 a day for days 1-8, then 62.0 a day for days 9-180 (day 10 is 55). 67.3 is only the day 1-30 average; 180-day average is 62.9. One sitting is flat at 57.0 throughout.
- **Cause (not in the doc)**: the Energy goal goes 15 to 20 after 8 completed Adventures. Check-in plus catch (15) no longer fills it, so the 20-Bamboo practice is absorbed as Energy and only the 5-Bamboo calm pays after the trip. That is a 24% pay cut for this persona at Adventure 9, measured.
- **Conflict with S4**: "we stop at 20 because a rising bar punishes the users who have stayed the longest". The measured effect of the 15-to-20 step is a visible step down for exactly those users. Either say so and accept it, or flatten it.
- **Fix**: "57 a day for one sitting; 62 for two once the goal reaches 20 (81 in the first eight days)."

### A4. LOW. "about 24 for a steady user" (S7)
- **Truth**: 24.7 a day over 180 days (4,446 / 180), 24.5 over days 9-180, 24.4 theoretical (3 x 57 / 7). Round to 25.

### A5. MEDIUM. F7 "Day-30 estimates run high" is selective (S2 F7)
- 2,500 vs 1,810 (+38.1%) and 950 vs 834 (+13.9%) are arithmetically right.
- **Not mentioned**: the third Day-30 estimate runs low (light user: earlier doc 25, measured 100, because of the gift). Day 7 for the steady user is also low (est ~200, measured 271). Day-7 daily is close (~500 vs 492).
- **Not like for like**: the earlier doc's totals include faucets the mockup does not have (Practice of the Day +15, daily quests 5-15 x3, weekly milestones 50, days-logged milestones 100; `mascot-growth-and-economy.md` B2 lines 182-190). That is the likely reason, and F7 does not say so.
- **Fix**: "The spec's Day-30 estimates for daily and steady users run 38% and 14% above the mockup's measured totals. They include quests, Practice of the Day and milestones, which the mockup does not pay. The light user's estimate runs low (25 vs 100) because it omits the hatchday gift."

### A6. MEDIUM. "Phase is stored and patched in three places" (F5, AD-C4, D3)
- Line refs are right (rollDay :239, day() :246, arrive() :282; function starts).
- **Truth**: the away-to-back patch is in `rollDay` (:240) and again in `day()` (:248). The second is redundant (rollDay already ran) and only adds a `localStorage` write. `arrive()` (:283) does not patch anything to Back; it tolerates a stale Away and writes Returned (:287). Phase is also written in `earn` (:264, ready), `send` (:277, away), `rollDay` (:244, charging) and `reset` (via `freshDay`).
- **Fix**: "The elapsed-trip check (Away to Back) is written three times: `rollDay` :240, `day()` :248 (redundant) and `arrive()` :283. Phase is written by `earn`, `send` and `reset` as well."

### A7. MEDIUM. "REGIONS port one for one, numbers unchanged" (S14, "Moving the mockup to production", row 1)
- **Truth**: the mockup grants Finds by order: each Adventure to a region returns its next unfound Find, so returns 1, 2, 3 on the Bamboo Trail (confirmed in sim: finds on Adventures 1, 2, 3). The doc schedules them at steps 1, 10, 25 and 30, 48, 67 and replaces `minStage` with chapter edges. That is a design change, not a port. ITEMS, RUNG, CAP, prices and STAGES do port unchanged.
- **Fix**: split the row: "REGIONS: names, Find order and item ids port; Find timing changes to the schedule in S6."

### A8. MEDIUM. Fig 1 vs AD-C3 and D4: is the balance stored?
- Fig 1 right column "Derived on read, never stored" lists "Balance (sum of ledger)", and the caption says everything there is computed on read.
- AD-C3 and D4 store `companion_balance`, a cache row with `CHECK (bamboo >= 0)`, written in the same transaction.
- **Fix**: Fig 1 label "Balance (cached sum of ledger)" moved out of the "never stored" box, or caption "derived, with a cached copy for the balance". Also AD-C3 "always equals SUM(amount)" needs "per currency" because the ledger holds Energy and Bamboo rows.

### A9. MEDIUM. AD-C9 "Bamboo pays only in `returned`" (S11) and Fig 3
- **Truth**: Full Energy +30 is paid when Charging becomes Ready, and return pay is paid by `arrive` (Back to Returned). Only practice pays Bamboo in Returned only.
- **Fig 3**: the Ready box says "pays nothing" with "Energy full: +30 Bamboo" directly beneath it, which reads as Ready paying 30.
- **Fix**: AD-C9 "Practice pays Bamboo only in `returned`; the 30 and the return pay are paid by the transitions." Fig 3: move "+30 Bamboo" onto the Charging-to-Ready arrow.

### A10. LOW-MEDIUM. "headless browser" (S1 last paragraph, S9 intro) vs jsdom (footer)
- `sim.js` is jsdom with `runScripts: "dangerously"`, `pretendToBeVisual`, a patched `Date` and a stub `matchMedia`. No layout or browser engine. Footer says jsdom. Use "jsdom" in all three places.

### A11. LOW. Prose vs arithmetic
- S8 bullet "Sell-back is 50%": "a discount of 50% or more lets someone buy and sell in a loop and mint Bamboo". At exactly 50% a loop breaks even (all list prices are multiples of 10: buy `round(0.5 x list)`, sell `floor(0.5 x list)`). Minting needs more than 50%. AD-C10's strict `max_discount < 1 - SELL_RATIO` is the safe bound. Say "more than 50%" or "at 50% there is no margin".
- S7 heading "Sizing, measured": 184 and "5.3 days" are computed, not measured. The sim never reaches a cap (no persona logs a kind more than once after the return). Say "Sizing, measured and computed".

### A12. LOW-MEDIUM. Evidence tags
- S7: "Finch ... one 300 to 900 Item is 2 to 6 days of its income [community]". It traces to one Mobbin screen ("+139 stones", the earlier doc's B2/E1 calls it one screen and "[OURS, scaled]") and 300/139 = 2.2, 900/139 = 6.5. The research note's own estimate from the free daily gift alone (65-80 a day) is 4 to 14 days. Tag it observed/inferred, not community, and give the range as 2 to 14.
- S4: "Finch's rises to 35 by Adult [community]". The doc's own "Where sources disagree" says it is a single source, which the legend defines as `secondary`.
- S7 / E14: "Habitica caps its drops the same way": the cap is a per-day drop count scaled by stats (`dropMultiplier * (5 + floor(per/25) + contributorLevel)`), not a flat 3. `diminishingReturns` shapes the chance and is a separate mechanism. Say "also caps drops per day".

### A13. LOW. F8 / S4 note / S14 "Visual growth" omit that the mockup already promises growth
- `onboarding-hatch.html:613-620` (H9 growth strip): Cub 56px, Little panda 74px, Young panda and Grown silhouettes at 78px and 90px, line "${name} grows with every adventure."
- The runtime has no growth parameter (F8 is right: `happi.js:669` `<g data-stage>`, :910 `translate(0 stage)` is the ground plane). But the product already shows users that Happi grows. The doc frames it as an optional later art decision.
- **Fix**: add the reference to the S4 gap card and S14 row.

### A14. LOW. Finds F1 completeness
- F1 is correct (`home.html:577`). The hard-coding is wider: `home.html:487` (`const trail = C.REGIONS.bamboo.name`), `:590` and `:594` (Return Story and world are `bamboo`; `res.region` is ignored). Add these so a fix does not stop at `send`.

---

## Part B. Verified (no action)

| Check | Result |
|---|---|
| F1 `home.html:577` `C.send('bamboo')` | correct |
| F2 `happi-closet.js:33-40` REGIONS, three Finds each; `nextFind` :280 | correct |
| F3 `nextFind` :280, `closet.found` order | correct |
| F4 `add()` :125, `Math.min(ledger.length, 200)` | correct; `unshift` means the oldest rows are cut |
| F6 :284 `20 + (closet.adv * 7) % 21` | gives 20, 27, 34 only (adv 0,1,2,3,...: 20,27,34,20,...). Ceiling 34. The same line's comment says "20-40", so the code comment is wrong too; PRD :298/:397 and economy doc B2 also say 20-40 |
| F9 :87 (`counts: {}`), :267 (counter) | correct |
| Items | 35 in file; 28 buyable (6 Finds, 1 gift); total 3,840; 60 to 300 |
| Coats | 7 buyable x 150 = 1,050; stage split 3 + 4 matches S4 table |
| Den | 10 priced options, 80 to 400, total 1,520 |
| Catalog total | 6,410 |
| Rungs / cap / goal / gift / sell / picks | 5/5, 10/10, 20/20, 5/5, 5/0; CAP 3; goal 15 then 20 (`adv < 8`); full energy 30; gift 100; sell 0.5; 4 picks at 20%; trip 30 min |
| Ceiling 184 | 30 + 34 + 3 x (5 + 10 + 20 + 5) = 184 |
| Stage thresholds 0 / 7 / 25 / 67 | match `STAGES` |
| 5.3 days | 300 / 57 = 5.26 |
| 14-30 day tier | 14 x 57 = 798; 30 x 57 = 1,710 |
| Days to stage, daily | 7, 25, 67 |
| Days to stage, steady | 15, 57, 155 |
| Table S9 (all cells) | adventures 30/180, 30/180, 13/78, 0/0; Bamboo 492/1810/5230/10360, 667/2120/5840/11420, 271/834/2323/4546, 100 x4; catalog 111, 100, none, none |
| Fig 7 and Fig 8 polylines | every plotted point within 2 Bamboo (rounding of 0.1px) and 0.03 Adventures of the sim rows; catalog line, stage lines and axes correct |
| Fig 4 geometry | all bands, ticks, diamonds and Finch ticks at 60 + n x 11.467; Find names match the mockup items |
| Carry-over | `rollDay`: new day clears `counts` and `done`; resets energy only when phase is Charging or Returned; Ready, Away, Back carry |
| 23:50 to 08:00 example | holds |
| Days logged on Ready/Away/Back | `closet.days` is written before the phase branch: counts, pays nothing |
| Copy strings | Ready "Logged. Bamboo starts after Happi’s trip." / Away "Logged. Happi is still exploring." / Back "Logged. Happi’s story comes first." / default "Logged." Identical wording to the doc; the code uses a typographic apostrophe, the doc a straight one |
| Return pay on story end or skip | `home.html:596-598` finish pays once; leaving mid-story pays nothing |
| SOS / help | `Closet.skip()` on help sheet and in crisis flows |
| "At Little panda" | `wardrobe.html:297` |
| Stack table | all versions match `package.json` |
| PRD agreement | OQ-10, FR-24, FR-25, FR-26, FR-19 (35 Items) consistent with the doc |
| Section numbers, figure numbers, F/AD cross-references, TOC ids | all consistent (S1 to S15; Fig 1 to 8; AD-C1 to C14; D1 to D6) |

---

## Part C. Weak, vague or misleading passages (with rewrites)

1. **S1 "Three findings drive the rest"** clashes with F1 to F9. Rename: "Three problems drive the rest."
2. **S1 card "Full Energy sends Happi on a 30-minute Adventure"**: the user taps "Off you go" (`home.html` `data-go`). Rewrite: "Full Energy unlocks a 30-minute Adventure that the user sends."
3. **S5 "forfeits the next hours of Bamboo"** understates it. Ready carries across midnight, so practice pays nothing until the user sends and the trip returns, which can be days. Rewrite: "pays no Bamboo until they send and Happi returns, which can be days."
4. **S5 Fig 3 and bullet "Ready and Back carry over"** omits Away, which also carries and turns into Back when the timer passes. Rewrite: "Ready, Away and Back carry over."
5. **S3 Vocabulary "Energy ... Resets each local day"** is true only when the phase is Charging or Returned. When Ready carries over, Energy stays full. It also reads against AD-C11 "no mutation reduces earned Energy". Rewrite: "Energy is counted per local day, so each day starts at zero (unless a Ready or Away trip carries over)."
6. **"Sitting" (S7, S9 table) is undefined and misleading.** Persona 1 does check-in and practice before the trip (25 Energy for a goal of 15, 10 lost to overflow). Persona 2 logs four times, two before and (until Adventure 8) two after the trip; later only calm is after. Name personas by what they log: "2 logs a day" and "4 logs a day", and add that order matters: the same 20-point practice earns Energy before the trip and 20 Bamboo after.
7. **"Practice" is two things** (any logged action in S1, S5; the 20-rung in the S7 table and "3 practices and 2 check-ins"). The word "rung" (S5 table onward) is never defined. Add both to the Vocabulary.
8. **Terms used before the Vocabulary (S3)**: Region, Chapter, Find, Return Story, Coat, Den, Item (S1, S2); "step" (S1 decision 2) is only defined implicitly in S6 ("adventures completed + 1"); "Wander" (S4 table) is defined in S6; "SOS" and "RPC" never. Move Vocabulary to just after S1, add Region, Step, Rung, Coat, Den option.
9. **"28 Items" (S1 card, Fig 5)** vs the PRD's "35 Items": write "28 buyable Items (35 in the file: 6 Finds, 1 gift)".
10. **S8 "Coats and Den follow the same path" and Fig 5 "bought Items only"**: the mockup sells Den options back at 50% (`sellDen`) but has no sell for Coats, and picks only discount Items. Say which.
11. **S9 last bullet** "Daily use outruns the content ... a loyal user meets 'nothing left' first" is vague ("first" before what?). Rewrite: "A daily user finishes the stages on day 67 and the catalog on day 100 to 111. After that nothing new unlocks except Wander stories."
12. **Fig 8 caption** "A day without Energy simply does not add a step" is ambiguous. Rewrite: "A day on which Energy does not fill adds no Adventure. The two daily personas share one line (identical Adventure counts)."
13. **S5 table, Returned row** lists four rungs and omits "Not today" (pays 0 Bamboo and shows "Logged."). The Charging row's "the amount, once" hides that the filling log shows both: "+N Energy, +30 Bamboo".
14. **S5 "the point"** ("A user whose clock is simply wrong is treated the same as a user who is cheating, which is the point") is vague; say what the point is (no per-user exceptions to server time).
15. **S13 "above 5% of Returned users is the grind signal"** has no source. Mark it as a placeholder to calibrate.
16. **F4 text `Math.min(length, 200)`** is shorthand; the code is `bamboo.ledger.length = Math.min(bamboo.ledger.length, 200)`. Use the literal line.

## Suggested priority

1. A1 (greenfield claim; changes scope).
2. A3 plus its S4 conflict, A2, A5 (numbers readers will quote).
3. A7, A8, A9, A6 (internal contradictions and imprecise mockup claims).
4. A10 to A14 and Part C.
