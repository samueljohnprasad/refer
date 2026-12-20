# Research: economy patterns for Happy (Energy -> Adventure -> Bamboo + Find -> Wardrobe)

Researched 2026-11-28. Web content treated as data. Quotes are verbatim and short; everything else is paraphrase.

Tags: **[official]** vendor/platform/standards docs, primary source code. **[community]** practitioner blogs, vendor marketing guides, fan wikis, press. **[inferred]** my reasoning from the facts above it, not stated by any source.

Read-coverage caveats:
- Could not open from this sandbox (connection reset): inkandswitch.com essay, automerge.org docs, android-developers.googleblog.com, gamedeveloper.com, yukaichou.com, nookipedia. Facts cited from those came from search-result excerpts or a secondary summary and are marked "snippet".
- blog.duolingo.com and sqlite.org returned HTTP 503. The EU DFA proposal PDF could not be text-extracted.
- Duolingo gem pricing logic, Finch caps, Clash of Clans server-time design: no primary statement found. Said so below instead of guessing.

---

## 0. What to act on

1. Append-only signed-delta ledger; balance = fold of entries; cached balance row updated in the same DB transaction. [official+inferred] (Sec 2)
2. One UNIQUE idempotency key per economic event, minted before the side effect, stored in the same transaction as the entry. Natural keys (`adv-pay:{id}`) beat random UUIDs. [official+inferred] (Sec 2)
3. Merge across devices = set-union of immutable entries by key, never "overwrite balance". LWW on a balance field drops concurrent writes. [official] (Sec 2)
4. Two offline devices can both overspend; a PN-counter has no floor. Cheapest answer for an earn-only, no-cash currency: allow it, post a compensating adjustment entry, never revoke an owned item. [inferred, grounded in Balegas] (Sec 2)
5. Earn-only + finite catalog = hoarding, not price inflation. Watch days-of-currency-on-hand and saver share. Add sinks by shipping catalog, never by decaying balances. [community+inferred] (Sec 1)
6. Price ladder = typical daily Bamboo x {1,3,7,14,30} days. Cap Adventures/day through the Energy faucet so `daily_max` is a known constant. [community+inferred] (Sec 1)
7. Time the 30-minute Adventure with a monotonic clock plus a boot marker; wall clock is only a fallback. Android `elapsedRealtime` counts sleep; iOS `ProcessInfo.systemUptime` does not. [official] (Sec 3)
8. Do not punish clock jumps. Backward: freeze, never rewind. Forward: complete. Key daily caps by civil-date bucket so time travel burns only the cheater's own future days. [inferred] (Sec 3)
9. Taper, not a wall: Habitica code uses a per-day drop cap plus `diminishingReturns(chance, 0.75)` and a notification at the cap. Copy the shape, soften the copy. [official source code] (Sec 4)
10. Apple 3.1.1 and Google Play Payments only bite when currency is purchased or a random item comes from a purchase. "Bamboo is never sold" is the load-bearing legal fact. Publish Find odds anyway. [official] (Sec 5)
11. Streak research: intact streaks raise engagement, self-blame amplifies, repair weakens. Happi has no streak, so show cumulative counts, never consecutive. [official abstract + inferred] (Sec 5)
12. Finch is the closest living analogue (Energy fills a meter, Adventure button, pays Energy + Rainbow Stones, retroactive goal marking, repair savers). Reviewers complain it never explains Energy vs Stones. [official help + community] (Sec 4)

---

## 1. Virtual-economy design

### 1.1 Definitions and the inflation mechanism

- Unity guide: faucets = how players earn and pace progression; sinks remove currency. Inflation rate = growth of total currency (faucets minus sinks). Sink-to-faucet ratio = currency removed / currency introduced per period or tier. Health metrics: days-of-currency-on-hand (average unspent balance in days of typical earning), currency velocity. **No numeric targets given**: set per tier, validate with playtesters. [community: vendor guide]
  https://unity.com/resources/game-economy-design-guide
- Unity sink list: purchases, removing ads, cosmetics, entry fees. "Thin sinks lead to hoarding" (their finding, paraphrased); add rotating/limited-time sinks, not only permanent ones. Save generous rewards for milestones, not every action. Keep cosmetics cosmetic. [community]
- Machinations on causes: player-controlled taps with no limiter, farming efficiency growing with game age, surplus taps beyond what sinks absorb. Fix: sinks that scale with taps. Controlled inflation only if the game has a natural endpoint. [community: vendor]
  https://machinations.io/articles/what-is-game-economy-inflation-how-to-foresee-it-and-how-to-overcome-it-in-your-game-design
- Machinations sink taxonomy: incremental upgrade costs; PvP staking; seasonal/hard resets; premium currency bought with soft currency; content rotation; very high-end items; small transaction taxes. [community]
- Machinations F2P guide: time is the preferred **anchor value** ("easy to track and understand"); short surpluses motivate, short deficits push toward purchases or efficiency; both must be tightly bounded; valuable items need grinding but not be mechanically impossible. [community]
  https://machinations.io/articles/game-economy-design-free-to-play-games
- Machinations manifesto: the problem is currencies failing to stay within bounds of value; inflation defined narrowly as lost purchasing power. [community, snippet]
  https://machinations.io/articles/the-machinations-manifesto-for-building-sustainable-game-economies
- Google Play Games Services shipped a "Sources and Sinks" report to measure the balance. [official, snippet]
  https://android-developers.googleblog.com/2015/10/virtual-currency-sources-and-sinks.html
- GDC 2014 F2P Summit, Vili Lehdonvirta (Oxford): "Economic Balancing and Improved Monetization Through Clever Sink Design". Abstract: six currency sinks and eleven item sinks; each analysed with "elementary behavioral economics" for why players accept some sinks more readily; "A simple spreadsheet-based approach to simulating sink impact is also introduced". Slides reportedly cover soft obsolescence and currency demurrage (snippet). [official: GDC Vault abstract]
  https://gdcvault.com/play/1020524/Economic-Balancing-and-Improved-Monetization
- Deconstructor of Fun: no economy-pricing article found. Only a Duolingo growth teardown (daily-habit focus) and a King talk summary that economy should support fun. [community, thin]
  https://www.deconstructoroffun.com/blog/2025/4/14/duolingo-how-the-15b-app-uses-gaming-principles-to-supercharge-dau-growth

### 1.2 Why an earn-only soft currency inflates, and what it means for Bamboo [inferred]

- Mechanism from the sources: faucets are uncapped by design, sinks are optional, so balance accumulates.
- No trading, no market prices: "price inflation" never appears. The failure is **hoarding/satiation**: balance outruns the catalog and Bamboo stops mattering.
- Earn-only removes the premium-currency drain, PvP and tax sinks. What remains: cosmetics (finite catalog = terminal sink), time-gates, consumables.
- So the economy has a natural endpoint (catalog complete). Machinations says controlled inflation is only safe with an endpoint. Happi qualifies **if** new catalog ships on a cadence.
- Reject demurrage and soft obsolescence (GDC list): they violate "nothing punishes a missed day".
- Compatible sinks: rotating Wardrobe slots, seasonal cosmetics, tiered cosmetics (colorways, dyes), one-off consumable "moments" (scene or sticker), rarity-gated Finds. All additive.
- Never claw back balances. If earn is too high, add sinks or lower **future** payouts. Store the payout amount on the ledger entry; do not recompute from a current table.

### 1.3 Sizing prices from daily earn

Sourced numbers (all [community]):
- "a cosmetic costing 3,000 soft currency within seven days of regular play"; median player goal "one progression upgrade per day and one vanity item per week"; velocity = total spend / average balance per day, healthy near 0.7-1.3; hoarding flag = share of players "saving beyond three days of income"; progression pricing roughly 40-60% of average daily income; price index on a fixed basket with alert at plus/minus 10% over two weeks; max 10% price move per patch for staples, 15% for luxury cosmetics; cap stochastic rewards with "pity timers or weekly ceilings".
  https://pulsegeek.com/articles/design-a-soft-currency-economy-step-by-step/
- Unity: model exchange in **player time**; about one meaningful reward per day for engaged players, every 2-3 days for casual; S-curve (fast early gains, steady rhythm). [community]
  https://unity.com/resources/game-economy-design-guide

Derived method [inferred]:
```
E         = Bamboo per Adventure (stored on each payout entry)
A_max     = Adventures per day allowed by the Energy faucet (design constant)
daily_max = E * A_max
typical   = daily_max * 0.5     (placeholder for median engagement; replace with data)
price_k   = round(typical * d_k), d = {1, 3, 7, 14, 30} days  -> trinket, hat, outfit, rare, grail
catalog_days = sum(all buyable prices) / typical             (hoarding runway)
```
- Keep `daily_max` knowable: the 30-minute time-gate plus full-Energy requirement makes `A_max` an engineering constant.
- First cosmetic affordable on day 1-2; top tiers 14-30 days.
- Put `typical`, tier multipliers and price bands in config. Alerts: median days-of-currency-on-hand > 7 means add sinks; < 1 means prices too high.
- Compute these from the ledger on-device or at sync; no live-ops needed for v1.

---

## 2. Ledger architecture

### 2.1 Append-only vs mutable balance

- Fowler, Event Sourcing: "Capture all changes to an application state as a sequence of events." Account example: record "add $10 to Martin's account", not "set Martin's account to $110"; deltas are reversible, absolutes lose the prior balance. Gives temporal queries, replay after fixing a bug, audit trail for support. Costs: hard to retrofit; external side effects need a gateway so replay does not re-fire them; snapshots for speed. [official]
  https://martinfowler.com/eaaDev/EventSourcing.html
- Fowler, Patterns for Accounting: an account is a pot of money; balance is the sum of entries. Three correction styles: **replacement** (loses history), **reversal** (keep wrong, post opposite, post right), **difference** (post only the delta). [official]
  https://martinfowler.com/eaaDev/AccountingNarrative.html
- Modern Treasury, Accounting for Developers I: a ledger is "a timestamped log of events that have a monetary impact"; "more accurate to store immutable transactions"; "Mutating balances directly creates a system that is prone to errors"; every transaction has at least two entries; check is debits equal credits. [community: fintech vendor]
  https://www.moderntreasury.com/journal/accounting-for-developers-part-i
  Scale write-up says balances are cached for O(1) reads (snippet): https://moderntreasury.com/journal/behind-the-scenes-how-we-built-ledgers-for-high-throughput
- Stripe Ledger: "an immutable log of events"; published transactions cannot be deleted or modified; errors fixed by reverting and reprocessing; clearing accounts must be empty at steady state, and "find clearing accounts with nonzero balance" is the anomaly query. [official]
  https://stripe.dev/blog/ledger-stripe-system-for-tracking-and-validating-money-movement

### 2.2 Double-entry for an in-app currency [inferred]

- Double-entry buys one global invariant: all legs sum to zero. Accounts like `faucet:practice`, `faucet:adventure`, `user:bamboo`, `sink:wardrobe`, `escrow:adventure`.
- Stripe-style clearing account fits: Energy debited into `escrow:adventure` at Adventure start, released when payout posts. Non-empty escrow with no live Adventure row = bug detector.
- Ponytail call: v1 = **single-entry signed deltas** plus recompute-vs-cache check. Move to two legs only if a server dashboard needs the invariant. Retrofit is cheap because entries are immutable and typed.
- Minimal schema:
  ```
  ledger(
    id INTEGER PK AUTOINCREMENT,
    device_id TEXT, device_seq INTEGER,      -- global tie-break, no wall clock
    idem_key TEXT UNIQUE NOT NULL,
    currency TEXT,                           -- 'energy' | 'bamboo'
    delta INTEGER NOT NULL,
    kind TEXT,                               -- earn | spend | reversal | adjustment
    ref TEXT,                                -- practice / adventure / item id
    config_ver INTEGER,                      -- payout table version used
    wall_ms INTEGER, mono_ms INTEGER, boot_id TEXT   -- evidence, not authority
  )
  balance(currency PK, value)                -- cache, same txn; verify with SUM(delta)
  ```

### 2.3 Idempotency keys for earn and spend

- Stripe API docs (v1): client-generated key; "we suggest using V4 UUIDs"; up to 255 characters; saves status code and body of the first request after execution begins; retries return the saved response "including 500 errors"; keys may be removed after 24 hours; params compared to the original and mismatches error; validation failures and concurrent-conflict responses are **not** saved so those can be retried. v2: retries do not repeat successful operations; failed work is driven to completion. [official]
  https://docs.stripe.com/api/idempotent_requests
- Stripe blog: key identifies "just that operation"; clients retry until success with exponential backoff (about 2^n) plus jitter. [official]
  https://stripe.com/blog/idempotency
- AWS Builders' Library: caller-supplied token (EC2 `ClientToken`); token record and mutation commit together ("all or nothing"); a retry returns a **semantically equivalent** response, not `ResourceAlreadyExists`; reused token with different params = validation error, not a retry; tokens expire after a retention window. [official]
  https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/
- Fowler, Idempotent Receiver: unique client ID; server tracks request numbers; on duplicate "returns the same response to the client, without processing the request again". No expiry discussion. [official]
  https://martinfowler.com/articles/patterns-of-distributed-systems/idempotent-receiver.html
- Brandur (Stripe engineer) reference implementation: unique index on `(user_id, idempotency_key)`; stored `request_params` compared on retry (409 on mismatch); `recovery_point` per committed atomic phase; `locked_at` with timeout; response stored when `finished`; reaper deletes keys after about 24-72 h. [community: personal blog]
  https://brandur.org/idempotency-keys

Applied to Happi [inferred]. Key minted and persisted **before** the side effect, reused on every retry path (double tap, relaunch, resync):

| Event | Key | Note |
|---|---|---|
| Practice completion -> Energy | `practice:{practiceInstanceId}` | id minted when the user opens the practice, not at tap |
| Adventure start (Energy debit) | `adv-start:{adventureId}` | adventureId minted in the same txn that debits Energy |
| Adventure payout (Bamboo + Find) | `adv-pay:{adventureId}` | one payout per adventure by construction |
| Wardrobe buy | `buy:{itemId}` | ownership is a set; second buy is a no-op |
| Daily-cap top-up | `cap:{civilDate}:{n}` | n-th reward of that day |

- Same key + different amount = bug, not a retry (AWS, Stripe): assert, log, keep first.
- Do not persist failed-validation results as the idempotent result (Stripe).
- Ledger keys are **permanent** (no 24 h reaper): entries are the record and a second device may sync months later. Expiry applies to server request logs only.
- SQLite: `INSERT ... ON CONFLICT DO NOTHING` on `idem_key`, the balance-cache update and any state flip (Adventure -> `paid`) in ONE transaction, so an app kill is all-or-nothing. (sqlite.org returned 503; read https://www.sqlite.org/transactional.html before choosing `synchronous` settings.) [inferred]

### 2.4 Reconciling device ledger with server; two devices

- Ink & Switch, Local-first software (Kleppmann, Wiggins, van Hardenberg, McGranaghan): seven ideals = fast, multi-device, offline, collaboration, longevity, privacy, ownership; CRDTs a promising foundation; conflicts "not as significant a problem as we feared"; caveat: CRDTs keep full history (storage/performance cost). [official essay; read through Adrian Colyer's summary]
  https://www.inkandswitch.com/essay/local-first/ , summary https://blog.acolyer.org/2019/11/20/local-first-software/
- Automerge docs (snippet): plain integers break under concurrent edits (their example: +2 and +3 gives 5 vs 6 instead of 8); Counter sums concurrent increments. Same-key concurrent writes: one deterministic winner, losers kept (`getConflicts`); "last writer wins" is based on internal operation ID (counter + actorId), not wall clock. [official, snippet]
  https://automerge.org/docs/reference/documents/counters/ , https://automerge.org/docs/reference/documents/conflicts/
- DynamoDB global tables: concurrent edits resolved per item by "the modification with the latest internal timestamp", a "last writer wins" method; transactions atomic only within the invoking Region. [official] => a balance as one mutable field loses a concurrent increment.
  https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/V2globaltables_HowItWorks.html
- Balegas et al., Bounded Counter (SRDS 2015): numeric invariants like "value >= K" cannot be enforced by plain eventual consistency; the bounded counter splits spending "rights" among replicas (escrow) so each replica decrements locally up to its share; reported much lower latency than strong consistency. A plain PN-counter has no floor. [official: peer-reviewed]
  https://arxiv.org/abs/1503.09052

Design for Happi [inferred]:
- Merge rule: ledger = **grow-only set of immutable entries keyed by `idem_key`**. Merge = union; balance = fold; no per-field conflict resolution. Order by `(device_id, device_seq)` or server sequence, never wall time.
- Wardrobe ownership and Find collection = add-only sets keyed by `itemId`.
- Two-device overspend: A and B each hold 100, each spend 80 offline, merge = -60. Options: (a) per-device escrow rights (Balegas), heavy; (b) single active-device lease, bad offline; (c) **accept and heal**: allow negative, post an `adjustment` (Fowler difference adjustment) or let later earns absorb the debt. Never revoke an owned item. Pick (c): Bamboo has no cash value.
- Duplicate buy of one item on two devices: both entries exist, `buy:{itemId}` collides; keep lowest `(device_seq, device_id)`, post `reversal` for the other.
- Energy is a device-local meter derived from ledger entries. Adventure state (`idle -> running -> ready -> paid`) is per `adventureId`; a single "current adventure" pointer row is the one place LWW is acceptable (pointer, not a sum).
- Server as another replica: dedups by key, assigns canonical sequence, may recompute payout from `config_ver` to flag anomalies, never to claw back.
- Replay safety (Fowler gateway): notifications, haptics, animations fire on "entry applied first time", not on replay.

---

## 3. Timers and clock tampering

### 3.1 Platform facts

- Android SystemClock: `currentTimeMillis()` "can be set by the user or the phone network ... so the time may jump backwards or forwards unpredictably"; `elapsedRealtime()` is "guaranteed to be monotonic", ticks in deep sleep, "recommend basis for general purpose interval timing"; `uptimeMillis()` stops in deep sleep; listen to `ACTION_TIME_CHANGED`. `currentNetworkTimeClock()` (API 33) cannot be adjusted by the user but "should not be used for security purposes". [official]
  https://developer.android.com/reference/android/os/SystemClock
- Android TrustedTime (snippet): periodic sync with time servers, derives time from the device clock between syncs; needs internet once after boot; provides error estimate; "does not guarantee complete safety"; Play services only. [official, snippet]
  https://android-developers.googleblog.com/2025/02/trustedtime-api-introducing-reliable-approach-to-time-keeping-for-apps.html
- Apple `ProcessInfo.systemUptime`: "The amount of time the system has been awake since the last time it was restarted" (sleep excluded). Also flagged as fingerprinting-sensitive: declare reason in `PrivacyInfo.xcprivacy`. [official]
  https://developer.apple.com/documentation/foundation/processinfo/systemuptime.md
- Apple `clock_gettime(3)`: `CLOCK_MONOTONIC` "will continue to increment while the system is asleep"; `CLOCK_UPTIME_RAW` "does not increment while the system is asleep"; `CLOCK_MONOTONIC_RAW` "unaffected by frequency or time adjustments" (sleep not stated). [official: man page mirror]
  https://keith.github.io/xcode-man-pages/clock_gettime.3.html
- `NSSystemClockDidChangeNotification` exists but Apple DTS reports spurious posts (App Nap resume); hint only. [official+community, snippet]
  https://developer.apple.com/forums/thread/719533
- Monotonic counters restart at boot, so a stored monotonic value is meaningless after reboot. [inferred from "since boot" wording]

### 3.2 What shipped games do

- Unity Cloud Code docs: device-time timers let players "cheat in the game by changing the clock on their device"; fix = server time as source of truth (`expiresAt` from server `Date.now()`); stated limit: cannot stop a modified client. Wrong clocks also spoil honest UX. [official]
  https://docs.unity.com/en-us/cloud-code/scripts/use-cases/server-time-anti-cheat
- Animal Crossing: New Horizons reads the Switch system clock; time travel by turning off "Synchronize Clock via Internet"; no in-game option; Nintendo's producer said they wanted to avoid time manipulation (Nintendo Life); events need an internet-synced clock; refuses to boot outside 2000-2060 (Destructoid). Backward-travel effects are mild; sources **disagree** on whether held turnips rot. Net: tolerated. [community]
  https://www.nookipedia.com/wiki/Time_travel , https://www.nintendolife.com/guides/animal-crossing-new-horizons-how-to-time-travel-what-happens-when-you-time-travel
- Clash of Clans: no official statement found. Community Q&A says clock changes do not work. Treat as [inferred]: server-authoritative because multiplayer and monetised; not a model for offline-first single-player.
- Airport City (Game Insight), the punish path: time-setting changes trigger a block (no visiting friends, gifts, or ratings), escalating on repeat; users told to enable automatic time; time-zone travel is not the trigger but is a false-positive risk; appeal via Support with a screenshot. [official: help center]
  https://gameinsight.helpshift.com/hc/en/16-airport-city/faq/3166-my-game-is-blocked-for-time-traveling-what-should-i-do-1582039662
- Finch FAQ: days follow your **waking hours**, starting two hours before set wake-up; time-zone/DST changes can make goals or history "disappear temporarily", usually fixed in 1-2 days; "All Finch data is local unless you have a Finch Account". [official]
  https://help.finchcare.com/hc/en-us/articles/41672084300557-FAQs

### 3.3 Cheapest honest approach for Happi [inferred]

Threat model: only the cheater is harmed (Bamboo has no cash value, never sold, no leaderboards). Correctness under honest clock chaos beats cheat resistance. Never lose progress, never double-pay, never shame.

Adventure record at start:
```
adventure { id, durationMs=1_800_000, startWall, startMono, bootId, lastSeenWall, elapsedBankedMs }
```
On each foreground/read:
1. Same `bootId` and `monoNow >= startMono`: `elapsed = monoNow - startMono`. Ignore wall clock. (Android `elapsedRealtime`; iOS `CLOCK_MONOTONIC` or `mach_continuous_time`, NOT `systemUptime`.)
2. Boot changed: use wall delta `d = wallNow - lastSeenWall`.
   - `d >= 0`: `elapsedBankedMs += min(d, remaining)`.
   - `d < 0`: add 0. Freeze, do not rewind, do not cancel.
   - Huge `d`: just complete the Adventure; no flag.
3. Persist `lastSeenWall` and `elapsedBankedMs` before showing UI.
- Use `ACTION_TIME_CHANGED` / `NSSystemClockDidChangeNotification` only to refresh UI.
- Optional, never blocking: when online, read server time once per session (HTTP `Date` or own endpoint), store `serverSkewMs`, tag entries `suspect` for analytics only. Android TrustedTime can feed the same field; Google says it is not a security boundary.
- Daily caps matter more than timers: a forward jump that resets a cap is the real exploit. Key caps by **civil-date bucket** (`cap:{date}:{n}`): going back lands in an already-full bucket; going forward opens future buckets that are spent when the real day arrives (cheater burns own future days). Bounded by unused dates.
- Day boundary: user-set "day starts at" hour (default 04:00), Finch-style. Store the IANA zone per entry. On zone change, do not recompute history; only future buckets change.
- No root/jailbreak detection, attestation, or bans. Airport City shows the cost: false positives, support load, shame.

---

## 4. Rewards for unverifiable, self-reported actions

### 4.1 Habitica (primary source code)

- `randomDrop.js`: daily cap enforced when last drop was today and `lastDrop.count >= maxDropCount`; `maxDropCount = dropMultiplier * (5 + floor(per/25) + contributorLevel)`; subscribers `dropMultiplier = 2`; chance `min(|task.value - 21.27|, 37.5)/150 + 0.02` times several factors, then `chance = diminishingReturns(chance, 0.75)`; item mix 40% food, 30% eggs, 30% hatching potions. [official: source]
  https://raw.githubusercontent.com/HabitRPG/habitica/develop/website/common/script/fns/randomDrop.js
- `scoreTask.js`: reward delta decays as `0.9747 ** currVal`, so repeated easy tasks pay less. In the fetched version I saw no completed-check before scoring (guard may live in the API layer); do not copy it as an idempotency example. [official: source; fetch summary, not line-verified]
  https://raw.githubusercontent.com/HabitRPG/habitica/develop/website/common/script/ops/scoreTask.js
- UI: release v4.166.1 added a notification and modal at the daily item-drop limit. [official]
  https://newreleases.io/project/github/HabitRPG/habitica/release/v4.166.1
- Contrast: Habitica **punishes** missed Dailies (HP loss, death penalty) with opt-outs (Pause Damage, Inn). Happi does not. [community, snippet]
  https://habitica.fandom.com/wiki/Death

### 4.2 Duolingo

- Streak Freeze: hold up to two; 400-gem refill (blog snippet). Energy replaced hearts; refill via gems or rewarded ad. Gem wager Streak Challenge for 7/14/30 days. [official blog, snippet; direct fetch 503]
  https://blog.duolingo.com/how-duolingo-streak-builds-habit/ , https://blog.duolingo.com/duolingo-energy/
- Lenny's Newsletter (ex-CPO Jorge Mazal): "streak saver" notification was the "first big win"; changes to freezes, calendars, rewards followed; a 10-day streak "reduced substantially" the chance of dropping off but the author calls it "simply correlation and selection bias"; share of DAU with 7+ day streaks tripled. Loss aversion not named. [community]
  https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth
- No primary source on gem pricing or sink design.

### 4.3 Finch (closest analogue)

- Energy fills the adventure meter; at full "the Adventure Button will appear on the home screen"; timer runs; rewards "Energy and Rainbow Stones". No duration, limits, items or offline behavior stated. [official help]
  https://help.finchcare.com/hc/en-us/articles/37779979512845-Going-on-an-Adventure
- Goal completion earns "Energy or Rainbow Stones" (no amounts published); "You can mark a goal for a previous day"; no cap or diminishing returns published. [official help]
  https://help.finchcare.com/hc/en-us/articles/37779940291213-Creating-and-Completing-Goals
- Goal of the Day: one per day, extra stones, resets when the "Finch Day" ends. [official help]
  https://help.finchcare.com/hc/en-us/articles/37780061122957-Goal-of-the-Day-Explained
- Streaks: "just checking in is enough!"; skipped day: "don't worry", repair with Rainbow Stones; free Streak Repair Saver every 3 adventures, hold max 2; Pause Mode freezes the streak. [official help]
  https://help.finchcare.com/hc/en-us/articles/37780736136205-Understanding-Streaks
- Reviewer: app "doesn't explain how the energy points work, what the 'adventure' tangent means, what 'rainbow stones' are". Lesson: teach Energy -> Adventure -> Bamboo/Find in one first-run beat. [community]
  https://yourstory.com/2022/06/app-review-self-care-pet-finch-gamifies-mental-wellbeing

### 4.4 Non-punitive cap patterns for Happi [inferred]

- Cap the **faucet**, not the **practice**. Practice is always allowed and logged; only Energy yield tapers. Habitica shape: full rate for the first N, then multiplicative decay (for example x0.5 per extra completion, floor 25%), never zero.
- Adventure rate is capped by the 30-minute time-gate plus full-Energy requirement; define `A_max` in config so Sec 1.3 holds.
- Stochastic Finds: weekly ceiling or pity timer (pulsegeek) so bad luck is not punishment.
- Copy: show progress toward full Energy rather than a limit message. Happi voice: "that was plenty for today, rest well".
- Retroactive logging (Finch allows): claimed civil date goes into the cap bucket key, so backfilling cannot exceed that day's cap.
- Self-report cannot be verified; do not try. Cap, taper, move on.

---

## 5. Policy and ethics

### 5.1 Apple App Store Review Guidelines (page read 2026-11-28; shows no last-updated date)

https://developer.apple.com/app-store/review/guidelines/

- **3.1.1** "If you want to unlock features or functionality within your app, (by way of example: subscriptions, in-game currencies, game levels, access to premium content, or unlocking a full version), you must use in-app purchase."
- **3.1.1** "Any credits or in-game currencies purchased via in-app purchase may not expire, and you should make sure you have a restore mechanism for any restorable in-app purchases."
- **3.1.1** "Apps offering 'loot boxes' or other mechanisms that provide randomized virtual items for purchase must disclose the odds of receiving each type of item to customers prior to purchase."
- **3.1.1(a)** "Link to Other Purchase Methods" (US storefront apps need no entitlement for external links).
- **5.3.3** "Apps may not use in-app purchase to purchase credit or currency for use in conjunction with real money gaming of any kind."
- **4.5.4** "Push Notifications must not be required for the app to function ... should not be used for promotions or direct marketing purposes unless customers have explicitly opted in ..."
- **1.3** Kids Category apps "must not include links out of the app, purchasing opportunities, or other distractions to kids unless reserved for a designated area behind a parental gate."
- **1.4.1** "Medical apps that could provide inaccurate data or information, or that could be used for diagnosing or treating patients may be reviewed with greater scrutiny." (CBT claims: do not claim to diagnose or treat.)
- No Apple guideline in the text I read mentions streaks, addictive design, or gamification wellbeing. I could not read the last ~14k characters except 5.3.
- Reading for Happi [inferred]: the currency clauses apply to **purchased** currency. Bamboo is earned only, so "may not expire" and IAP-required are not triggered until someone adds "buy Bamboo". The loot-box clause is scoped to randomized items "for purchase"; an Apple Developer Forums thread asks whether boxes bought with in-game currency are covered and I found no settled answer. Cheap insurance: publish a Find rarity/odds table in-app now.

### 5.2 Google Play Payments policy

https://support.google.com/googleplay/android-developer/answer/9858738

- Section 5: "In-app virtual currencies must only be used within the app or game title for which they were purchased."
- Section 7: "Apps and games offering mechanisms to receive randomized virtual items from a purchase including, but not limited to, 'loot boxes' must clearly disclose the odds of receiving those items in advance of, and in close and timely proximity to, that purchase."
- Section 2: apps accepting payment for in-app features (virtual currencies and extra lives are given as examples) must use Play Billing unless Section 3, 8 or 9 applies.
- "close and timely proximity" is newer than the 2019 wording ("must clearly disclose the odds ... in advance of purchase", per press reports).
- The policy does not address currency or items earned without purchase.

### 5.3 Loot-box regulation snapshot (all about **paid** randomness) [community unless noted]

- Belgium banned loot boxes in 2018; Brazil law bars loot-box sales to under-18s, effective March 2026; PEGI gives loot-box games 16+ for new submissions from June 2026; UK ASA enforcement notice on loot-box disclosure dated 26 Feb 2026; NY AG suit filed Feb 2026 (secondary press; verify before citing).
  https://www.osborneclarke.com/insights/games-loot-boxes-get-16-plus-age-rating-europe-under-pegi-overhaul , https://www.asa.org.uk/resource/enforcement-notice-disclosure-of-loot-boxes-in-app-stores.html , https://programminginsider.com/loot-boxes-regulation-and-where-the-line-sits-in-2026/
- EU: Commission Digital Fairness Act proposal COM(2026) 1100 final, dated 11.11.2026 (document found, text not extractable). Reported content: general B2C dark-pattern prohibition, probability transparency for virtual offers with uncertainty-based rewards, opt-out for all users, minors protections. A **proposal**, not law. EPRS pre-proposal briefing: concerns include rewards for continued use, in-app currencies and "paid uncertainty-based rewards"; streaks not mentioned; unclear whether loot boxes land in the kids act or the DFA. [official doc found, content unverified]
  https://commission.europa.eu/document/download/0575d59f-554f-4a9e-b54b-e6b717175809_en?filename=Proposal+for+a+Digital+Fairness+Act.pdf , https://research.europarl.europa.eu/contents/publications/EPRS/2026/10/EPRS_BRI(2026)791529.html
- Exposure for Happi [inferred]: low. Finds are free, Bamboo is never sold. If monetisation ever adds paid Bamboo or paid random items, Apple/Google odds rules, EU DFA, Belgium, Brazil and PEGI 16+ engage at once. Record "Bamboo is earn-only" as an architectural invariant and enforce it in the ledger (`kind` has no `purchase`).

### 5.4 Mental-health guidance on gamification

- Silverman & Barasch, "On or Off Track: How (Broken) Streaks Affect Consumer Decisions", Journal of Consumer Research 2023, seven studies: intact logged streaks raise later engagement; people treat maintaining a logged streak as "a meaningful goal in and of itself"; effect larger when people blame **themselves**; reduced when the streak can be repaired. [official: abstract]
  https://udspace.udel.edu/items/42ce576b-8e1f-429a-8541-e29e48dbcfbb
  Secondary: about 66% kept exercising after an intact streak vs 58% after a broken one; people watch ads or pay to repair (Psychology Today). [community] https://www.psychologytoday.com/us/blog/ulterior-motives/202306/how-broken-streaks-sap-motivation
- Six et al. 2021 (JMIR Mental Health), meta-analysis of depression apps: gamification was not a significant moderator of symptom reduction and did not affect adherence. [official: peer-reviewed, snippet]
  https://mental.jmir.org/2021/11/e32199
- Cheng et al. 2019 (JMIR Mental Health), systematic review: inconsistent terminology; applications do not align with the positive-reinforcement trend; calls for explicit description of gamification mechanics. [official, snippet]
  https://mental.jmir.org/2019/6/e13717
- Yu-kai Chou (practitioner blog): streak anxiety from loss avoidance; abandonment risk peaks at long streaks; recommends earned recovery; anecdotal "anxiety, shame" reports with no method or sample. [community]
  https://yukaichou.com/gamification-analysis/streak-design-gamification-motivation-burnout/
- Evidence is thin: no controlled study quantifying streak-induced harm in CBT or mental-health apps found. Do not cite "streaks cause anxiety" as established; cite Silverman & Barasch for mechanism and say harm outcomes are unmeasured.

Design rules for Happi [inferred]:
- No consecutive-day counter. Show cumulative totals ("47 practices with Happi"); cumulative counts cannot break.
- Rewards additive only; no loss states (no decay, no "Happi is sad you left", no expiring Energy). Overflow Energy banks one extra charge rather than vanishing.
- No countdown pressure beyond the 30-minute wait; payout waits indefinitely for collection.
- Push: opt-in, neutral copy (Apple 4.5.4). Never reference what was "lost".
- Finch's check-in streak + earned repair + Pause Mode is a tolerable fallback but still sells the pain of a break; Happi can have nothing to break.

---

## 6. Conflicts and tensions between sources

1. **Inflation definition.** Unity: total currency growth. Machinations: lost purchasing power, and controlled inflation can be good. For an earn-only no-market economy use days-of-currency-on-hand and saver share; ignore price indices.
2. **Gamification efficacy.** Silverman & Barasch: streaks raise engagement. Six et al.: gamification did not change adherence or outcomes in depression apps. Different populations and outcomes; neither measures harm. Duolingo's own streak-retention claim is flagged by its author as correlation/selection bias.
3. **Idempotent retry semantics.** Stripe v1 replays saved response including 500s; v2 re-drives failed work; AWS says return a semantically equivalent success, never `AlreadyExists`. Choose: store the result of the first completed operation, never store validation failures.
4. **Mutable vs derived balance.** Modern Treasury says never mutate balances yet caches balances for O(1) reads. Reconcile: cache is derived and verifiable; ledger is truth.
5. **Platform clocks differ.** Android `elapsedRealtime` includes sleep; Apple `systemUptime` excludes it; Apple `CLOCK_MONOTONIC` includes it. Wrap per platform as "monotonic ms including sleep".
6. **Trusted time.** Android `currentNetworkTimeClock()` cannot be adjusted by the user yet "should not be used for security purposes". Use as a hint, not a gate.
7. **Animal Crossing backward-travel effects.** Sources disagree on turnip spoilage; none are Nintendo.
8. **Apple loot-box scope.** Guideline text says items "for purchase"; a developer thread debates currency-bought boxes. Unresolved.
9. **EU DFA status.** Parliament Legislative Train page (cached) says "Announced ... mid-November"; Commission document carries 11.11.2026 and COM(2026) 1100. Page is stale; treat as tabled proposal, text unread.
10. **Duolingo gem rules.** Fan wiki vs official blog; only official blog figures used, flagged as snippet.

---

## 7. Open items I could not close

- Finch: exact Energy per goal, any daily cap, adventure length, "Energy vs Rainbow Stones" article (not found).
- Duolingo: gem pricing methodology (no primary source).
- Clash of Clans: official statement on server-authoritative timers (none found).
- DFA proposal text on streaks, loot boxes, virtual currency (PDF not extractable).
- SQLite durability quote (503).
- Automerge / Ink & Switch primary pages unreachable from this sandbox; re-read before quoting verbatim.
