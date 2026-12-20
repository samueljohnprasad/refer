# Mascot and scene system: how a character and an evolving scene earn retention

Research date: 2026-11-25. Research and specification only; no app code is changed by this document.

**Method note (read before the rest of this document).** This pass does not use the deep-research workflow (the user asked for research, not token-heavy deep research). Instead it draws on three sources: (1) the project's own prior research — `docs/research/engagement-and-logging.md`, `journey-and-rewards.md`, `retention-strategy.md`, `reward-screens-craft.md`, `winback-copy.md`, and `docs/research/soul/01–06` — which already contain roughly 40 Mobbin-cited competitor screens and about 30 academic/industry citations; (2) a small number of targeted, standard-mode web searches (not the multi-agent deep-research workflow) for the five PRD-named apps that had zero prior coverage: Neko Atsume, Pokémon GO, Monument Valley, Alto's Odyssey, Pou; (3) one Explore pass over the above files to pull exact figures and `file:line` locations. Every fact below is either a citation to one of those files, a Mobbin screen URL already on file, or a URL from this session's web searches. Nothing is invented. Where a PRD-named app's mechanic could not be confirmed, this document says so instead of guessing — see Part 11.

**Builds on.** This document does not repeat `engagement-and-logging.md`'s treatment of the logging/CBT-entry mechanics (character-asks-one-question, recognition-before-production, effort ladder) — that ground is covered there and is cited, not redone. This document is scoped to the PRD's actual ask: the mascot and scene's travel across screens (spatial), its visible change over time (temporal), and its responsiveness (functional) — the three failures the PRD names on Home only, static, and silent.

---

# Part 1: The mechanism, briefly

Five mechanisms do the work in every app studied. Each is cited; where a citation is missing or weak, this says so rather than filling the gap with inference.

1. **Endowed progress beats a blank start.** A 10-stamp loyalty card with 2 stamps pre-filled was redeemed by 34% of customers; an 8-stamp card with none pre-filled, by 19% — same number of purchases needed (Nunes & Drèze 2006, *J. Consumer Research* 32(4), 504–512; cited at `docs/research/engagement-and-logging.md:64`). The mechanism is that progress already made feels like a debt half-paid, not a debt just opened.
2. **A locked, visible future raises completion more than a hidden one.** No single RCT in this corpus isolates "seeing a locked future step" against "not seeing it." The closest evidence is indirect: Duolingo's greyed, positioned-but-unreachable path nodes and character vignettes are a load-bearing part of its retention programme (CURR +21%, DAU 4.5× in four years — Lenny's Newsletter, cited at `docs/research/engagement-and-logging.md:120`), and Fabulous's "Not yet unlocked" roadmap labels content without padlocks (`docs/research/journey-and-rewards.md:97-98`). The classic "goal-gradient effect" (Hull 1932; Kivetz, Urminsky & Zheng 2006) that would directly support this claim was **not independently verified this pass** — it is not cited anywhere in the project's existing research and this pass's web searches did not go looking for it, since the user asked to avoid token-heavy research. Treat "locked future increases completion" as inferred from adjacent evidence (endowed progress, the fresh-start effect below), not as a directly tested claim.
3. **Temporal landmarks, not duration, pull lapsed users back.** Framing a return around a landmark ("New week," "New month") lets people "relegate past imperfections to a previous period," while naming the length of the gap invites self-blame (Dai, Milkman & Riis 2014, *Management Science* 60(10), 2563–2582 — field data from diet searches, gym visits and goal sign-ups, a flagged transfer, not a clinical sample; cited at `docs/research/soul/04-connection-systems.md:178,319`). This is why the system below never shows a day count on return.
4. **Habituation is real but its speed is not independently sourced here.** The formal citations for novelty decay (Hamari, Koivisto & Sarsa 2014; Koivisto & Hamari 2014; Farzan 2008 IBM Beehive) were **not found** in this project's existing research and were not separately searched this pass. What the corpus does have is indirect: reviewers calling Woebot "scripted" and Reflectly's prompts repetitive (`docs/research/engagement-and-logging.md:678`), and Duolingo's four nested novelty clocks — daily, weekend, friend and monthly quests, each with a different cast character (`docs/research/engagement-and-logging.md:117`). Treat the habituation-speed claim as reviewer-evidenced, not literature-verified.
5. **Caretaking crosses into guilt at a specific, documented point: when the character is felt to have its own needs.** In 582 scraped r/Replika posts, emotional dependence arose specifically "when users felt the bot had needs they had to tend" (Laestadius et al. 2022, *New Media & Society*; cited at `docs/research/engagement-and-logging.md:52,78` and `docs/research/soul/03-character.md:33,266`). The benefit side of caretaking is thin and contested: a virtual pet that could look sad doubled breakfast-eating in 39 adolescents (Byrne et al. 2012), but Fish'n'Steps (Lin et al. 2006, n=19) found the opposite and recommended against negative reinforcement; UbiFit's garden never withers by design (Consolvo et al. 2008) (`docs/research/engagement-and-logging.md:50-51`). No outcome study of Finch — the market's best-known caretaking app — exists at all (`docs/research/engagement-and-logging.md:48,244`).
6. **Mental-health limits: gamification does not move symptoms.** In 38 depression-app studies (n=8,110), gamification did not moderate symptom change (β=−0.03, P=.38) or adherence (P=.40) (Six et al. 2021, *JMIR Mental Health*; cited at `docs/research/engagement-and-logging.md:87`). Completed therapeutic content predicts outcome; opens and time-in-app do not pool cleanly (Gan et al. 2021). This is the governing constraint on everything below: a mascot or scene mechanic earns its place only if it raises completed, good-quality CBT entries, not opens.

**Reading for this document.** Mechanisms 1 and 3 are well evidenced and this document leans on them. Mechanisms 2 and 4 are plausible but not independently sourced this pass — flagged everywhere they're used. Mechanism 5 sets the hard boundary the entire design obeys: the system below gives the user something that grows, and gives Happi nothing to need.

---

# Part 2: Catalogue — how apps show the locked future

| App | Mechanic | When shown | How much is revealed | Specific or vague | Paywall feel? | Source |
|---|---|---|---|---|---|---|
| **Duolingo** | Greyed path nodes ahead on the same path; greyed character vignette per unit, colours in once reached | Visible from the first open of a section | Position and shape of every node in the section; icon type (star/dumbbell/book/mic) but not content | Position specific, content vague | No — it's free content, not a purchase gate | Mobbin, `journey-and-rewards.md:29-38` |
| **Pokémon GO** | Pokédex entries show a grey silhouette (exact body shape, not identity) for any Pokémon seen but not caught; a separate Shiny Pokédex silhouette for caught-but-not-shiny | On first sighting/encounter | Exact silhouette shape and dex number; species name and stats stay hidden until caught | Shape specific, identity vague | No | Niantic's own help page: ["Viewing the Pokédex"](https://niantic.helpshift.com/hc/en/6-pokemon-go/faq/124-viewing-the-pokedex) |
| **Fabulous** | "Journey Roadmap" screen lists future habits with a "Not yet unlocked" label, no padlock icon | Visible from onboarding | Habit name and sequence position; the habit's actual routine content stays hidden | Specific (name, position), vague (content) | No | Mobbin, `journey-and-rewards.md:97-98` |
| **Finch** | Egg with a striped progress bar, "4 goal completions until hatch!"; map "3% complete" | After the 3rd goal of a day | An exact countdown number to the next reveal; the map percentage implies a much longer arc with no end shown | Specific near-term number, vague long-term shape | No | Mobbin, `docs/research/engagement-and-logging.md:188,214` |
| **Alto's Odyssey** | Total goal count shown from the start ("X of 180 Goals"); six named characters (Felipe, Izel, Maya, Paz, Tupa, Sumara) unlock via chained-combo goal milestones | Visible in the goals menu from first launch | The *total scope* (180) and the *fact* that more characters exist; which specific goal unlocks which named character is not surfaced in any source found | Specific (total count), vague (which goal unlocks what) | No — single purchase, no further monetisation found | [Alto's Odyssey — Remastered, App Store](https://apps.apple.com/app/id1538650027); [The Alto Collection achievements, Epic Games Store](https://store.epicgames.com/achievements/the-alto-collection) |
| **BitePal** | Macro breakdown (protein/carbs/fat detail) is visibly present on the log screen but requires BitePal Plus to open | From the first log | Full visual presence of the locked content, with a paywall directly behind it | Specific and fully visible — this is the point | **Yes — textbook paywall-behind-a-tease** | Mobbin, `docs/research/engagement-and-logging.md:277-286` (table row "Editing behind a paywall") |
| **Neko Atsume** | *Not a locked-future app.* The Catbook documents cats that have visited; a cat's profile shows "no photo" until the player takes one. The yard itself starts at 5 of 10 possible spots, the rest opening via an expansion. There are 84 cats total (50 regular, 34 rare) and rarer cats need costlier food/toys to attract | Present from first play; yard expansion and cat count are both visible totals | The *existence* of more cats and more yard space is implied by the expansion prompt and the Catbook's running tally, not by silhouettes | Vague shape, no content at all until the cat actually visits | No | [Neko Atsume Wiki — Cats](https://nekoatsume.fandom.com/wiki/Cats); [Neko Atsume Wiki — Game Menu](https://nekoatsume.fandom.com/wiki/Game_Menu); [Pocket Tactics cats guide](https://www.pockettactics.com/neko-atsume/cats) |
| **Monument Valley** | *No future-reveal mechanic found.* A linear, paid, 10-level puzzle game (14 in Monument Valley 2); chapters unlock sequentially as each is finished, with further content behind a one-time purchase (Forgotten Shores DLC, Monument Valley 3's full-game unlock) | N/A | N/A | N/A | Sequential-chapter-behind-purchase, not a tease | [TechCrunch, Forgotten Shores review](https://techcrunch.com/2014/11/13/monument-valley-forgotten-shores-review/amp/); [Monument Valley 3, App Store](https://apps.apple.com/app/id6443563379); independent blog calling the pricing-to-length ratio into question: ["Is Monument Valley overpriced? Yes."](https://shkspr.mobi/blog/2014/11/is-monument-valley-overpriced-yes/) |
| **Habitica** | Task list framed as an RPG; eggs/pets and gear are named as existing before owned | Ongoing | Named items exist in a shop; specific unlock thresholds not independently confirmed this pass | Vague | Partial (gold/gems economy) | `docs/research/engagement-and-logging.md:166` (rules "unverified") |
| **Plant Nanny** | Plant wilts without water-logging | Ongoing | Not independently confirmed this pass | Unverified | Unverified | `docs/research/engagement-and-logging.md:165` (rules "unverified") |

**Verdict.** The two clean, non-paywalled "visible future" patterns are Duolingo's positioned-but-colourless path and Pokémon GO's silhouette: both show an exact shape or position and withhold only the content/identity. Fabulous's labelled-not-padlocked roadmap is the gentlest variant, and it is the one closest to this app's existing voice rule against the word "unlock" for the user's own data (`docs/research/soul/04-connection-systems.md:33`). BitePal is the example of doing this wrong — the same tease, placed behind a subscription. Monument Valley simply doesn't have this mechanic and is not force-fit into the comparison; it is a linear paid puzzle game, not a retention loop.

---

# Part 3: Catalogue — what accumulates and what triggers it

**The decisive question for this whole document.** Every app below ties its visible change to one of two triggers: *effort* (count of things the user actually did) or *time* (calendar days since install, logins, or streak continuity regardless of what was done). This project's own prior research has already made this exact choice once, for the garden: **"Growth is lifetime and count-based. It never decays and is not affected by gaps"** (`docs/research/engagement-and-logging.md:473`). The table below is the evidence for why that was the right call, and the counter-examples for why time-based competitors teach the wrong lesson.

| App | Spine | Trigger model | First visible change + real number | Cadence at session 3 / D7 / D14 / D30 / D90 | Two users, different effort, same day — do scenes differ? | Reveal mechanics | Decay on absence | Ceiling at month 3 |
|---|---|---|---|---|---|---|---|---|
| **Duolingo** | XP, streak, league | **Time-dominant.** Streak = consecutive days *opened*, not skill gained; a lesson completed any day keeps it alive regardless of difficulty | Streak number appears Day 1 | By D7, streak alone differentiates nothing about skill; leagues (weekly resets) and 4 nested novelty clocks are the main D14–D90 differentiators | **No** — two users who both open daily but one does 1 lesson/day and one does 5 show the *same* streak number | Full-screen celebration stack, up to 7 screens after one lesson (`docs/research/journey-and-rewards.md:174`) | Freeze (paid) protects the number but downgrades the month from PERFECT to GOOD (`docs/research/engagement-and-logging.md:114`) | Streak Society badge at 7+; 588-day streak hub seen in Mobbin screens — pure number escalation, no new visual form | `journey-and-rewards.md:63` |
| **Finch** | Energy → adventure → map % | **Hybrid, capped at 1/day.** Growth counts "adventure days" (max one per day) not calendar days — absence pauses, never reverses, but a single big-effort day gets no more growth than a tiny one | Egg hatches at a counted threshold ("4 goal completions until hatch!"); adult stage reported at 67 adventure-days (unverified, a search snippet) vs toddler at 7 | D3: goals are the frame; D7: first hatch likely for an active user; D30: map % still single digits for most | **Partially** — a 7-adventure user is several map-% further than a 1-adventure user, but the daily cap means within-day effort (3 goals vs 7) is invisible | Discovery + personality-stat reveal on return (`docs/research/engagement-and-logging.md:188`) | None found; absence simply pauses | Map % keeps climbing slowly; no stated ceiling, but 67-day adult threshold is itself a long flat stretch | `docs/research/engagement-and-logging.md:181-214` |
| **BitePal** | Streak (days logged) + hearts (days with any log) | **Time/attendance**, not nutrition quality — "the pet's mood tracks whether the user logged, never what they logged" (`docs/research/engagement-and-logging.md:266`) | Streak Day 1 | 5-of-7 weekly challenge is the main differentiator by D7 | **No** — a 396-kcal-over day and a perfect day get the identical smiling raccoon | Rest state during fasting (sleeping raccoon) instead of a depleting meter in that state | Hearts drop from 4 on a skip; zero-state behaviour unverified | None described | `docs/research/engagement-and-logging.md:265-271` |
| **Headspace** | "Minutes Meditated" cumulative counter | **Pure effort, explicitly time-agnostic.** Users can *manually add a session completed outside the app*, so practice counts wherever it happened | "Minutes Meditated 13" shown after session 1 | Counter simply grows; no visible gating by day at all | **Yes** — minutes meditated is a direct, cumulative readout of actual practice | A warm paged number with a quote; no confetti, no character acting | None — it's a running total | None stated; keeps counting indefinitely | `docs/research/journey-and-rewards.md:83-87` |
| **Calm** | Streak-as-history (calendar days joined) | **Pure effort**, same pattern as Headspace — "add a session done outside the app," so practice, not opens, is what's recorded | Calendar history visible from Day 1 | History band grows; Total Sessions / Mindful Minutes / Longest Streak shown on the share card | **Yes** — session count and minutes directly reflect effort | Line-art rosette share card, no mascot | None — history, not a chain that can break | None stated | `docs/research/journey-and-rewards.md:89-93` |
| **Alto's Odyssey** | 180 numbered goals; 6 named characters | **Pure effort** — goals are combo-chain skill achievements, not calendar-gated | Total scope (180) visible from first launch; individual goal completion is the only trigger | No day-based cadence at all; purely skill/session-count driven | **Yes**, in principle — goal count is a direct tally of what was done, though exact per-goal thresholds were not sourced this pass | Character unlock (no reveal sequence details found) | None found (no streak or meter) | Not sourced | [Epic Games achievements](https://store.epicgames.com/achievements/the-alto-collection) |
| **Neko Atsume** | Catbook (cats documented, photos, visit counts) | **Pure effort**, but the "effort" is patience/attention, not a task — placing better food/toys raises rare-cat odds, and photographing a cat fills in its profile | A cat's Catbook entry exists (undocumented, "no photo") from its first visit; a photographed profile is the first fully "grown" entry | No day-based gating; purely a function of what food/toys were placed and how often the player checked in and photographed | **Yes** — a player who checks in often and photographs cats has a visibly fuller, more complete Catbook than one who doesn't | Photo added to profile; yard expansion from 5→10 spots | None — a cat that stops visiting simply stops appearing; nothing the player has already filled in is lost | 84-cat cap (50 regular + 34 rare) is a hard, known ceiling | [Neko Atsume Wiki — Cats](https://nekoatsume.fandom.com/wiki/Cats) |
| **Pou** | Levels, unlocked wallpapers/outfits | **Time-and-effort hybrid**, closer to pure attendance — the app's own store description says "feed it, clean it, play with it and watch it grow up while leveling up," and a near-identical competitor's listing explicitly frames the tradeoff as "level up fast while abusing your Pou, or level up slow and care for them as if they're your real pet" | Not sourced to an exact number this pass | Not sourced | Likely not — cosmetic unlocks (wallpapers/outfits) are a currency-gated reward, already the kind of mechanic this app's prior research rejects (`docs/research/engagement-and-logging.md:313-314`, Verdict 19, 20) | Unverified | Pet can get visibly dirty/need bathing "quickly," per App Store reviews — a neglect-style mechanic, specifics unverified | Not sourced | [Pou, App Store](https://itunes.apple.com/app/pou/id575154654?mt=8); [PlayPC Pou leveling guide](https://playpc.io/guides/pou-how-to-level-guide) |
| **Our garden (existing decision)** | Topic plots, leaves, pots | **Pure effort, no decay, no gap penalty** (`docs/research/engagement-and-logging.md:473`) | First plant-stage growth at the **4th rung-3+ practice on a topic**; a leaf appears on any rung-3+ save from the first one (`docs/research/engagement-and-logging.md:466`) | See Part 8's worked example | **Yes, by design** — this is the explicit point of the spine | Scale-in staggered 160 ms then a slow sway, once per visit (`docs/research/engagement-and-logging.md:475`) | None, explicitly (`docs/research/engagement-and-logging.md:473`) | Open problem this document addresses in Part 8 | `docs/research/engagement-and-logging.md:459-480` |

**The critical finding.** Every time-dominant spine in this table (Duolingo's streak, BitePal's streak/hearts) fails the PRD's Outcome B test directly: two users with wildly different effort look identical if they both merely open the app. Every pure-effort spine (Headspace, Calm, Alto's Odyssey goal count, Neko Atsume's Catbook, and this project's own garden) passes it by construction. This is not a close call, and it is why Part 8 below builds on the garden rather than inventing a parallel streak.

---

# Part 4: Catalogue — presence across the app

**Where Happi currently lives:** Home only, per the PRD's own framing of the spatial failure. The table below is both the catalogue (other apps' presence rules) and the proposal (where Happi should and should not be), because this project's prior research has already built most of the rule set — it has simply not been applied past Home.

| Screen | Does a mascot appear elsewhere (competitor evidence) | Should Happi appear here | Why / rule |
|---|---|---|---|
| Home | Yes, everywhere (universal) | **Yes** — Neutral idle; bubble only on return | Current state, unchanged |
| Check-in / feeling-word grid | Wysa's penguin as a small tag beside the field (Mobbin, `docs/research/soul/03-character.md:92-95`) | **Yes** — Listening pose above the grid; bubble only on a low label ("That sounds hard.") | Already specified, `docs/research/soul/03-character.md:116,130` |
| Thought Catcher / journal free-text (keyboard open) | Tolan's character fills the top half *above* the field while typing — flagged as the wrong model | **No** — Happi steps aside (200 ms) and unmounts while the keyboard is open | Disclosure rises when no evaluating face is present (Lucas et al. 2014); absence zone 1 (`docs/research/soul/03-character.md:59,136`) |
| CBT instruction steps (distortion names, worked examples) | Wysa keeps its penguin as a small tag beside app-length instructional text, never delivering the instruction itself | **No art change needed beyond what's specified** — Happi is absent from instruction steps (zone 3); the existing "Happi asks, one bubble per step" ruling in `engagement-and-logging.md:26` governs the *ask*, not the instructional body text | Clinician-weighting risk when a face delivers CBT content (`docs/research/soul/03-character.md:38-41`) |
| Reframe (fair-thought step) | Finch's bird comments on *its own* day during reflection, not the user's words | **Yes, but gaze only** — Happi's gaze glides to the app-copy quote card; Happi's own bubble never quotes the user's free text | `docs/research/soul/03-character.md:46-47,192` |
| Completion / saved card | Finch confirms "Your emotion has been saved in your history"; Life Reset echoes the user's text under the line | **Yes** — Quiet pride pose; bubble = one do-line or the weekly outward line, ≤1 per screen | `docs/research/soul/03-character.md:118`, `docs/research/soul/04-connection-systems.md:85` |
| Practice tab / garden | N/A (this is this app's own system) | **Yes** — garden growth reveal plays here, once per visit, never mid-flow | `docs/research/engagement-and-logging.md:480` |
| Journey / node map | Duolingo's Duo stands beside the path, greyed in unreached units; Ahead's ghost mascot has a dismissible bubble on the map | **Implied yes, not yet specified** — Happi's presence on the journey map itself is a genuine gap this document flags for a build-phase decision; existing docs specify the *node* behaviour (sage on completion) but not whether Happi stands beside it | New gap — see Part 11 |
| Empty states | Apple Journal, Insight Timer, Liven: one line, one action, no character required to carry the state | **Yes, no bubble** — Neutral idle only; the copy stands alone without Happi (`docs/research/soul/04-connection-systems.md:167`) | Already specified |
| Error / offline | CHOPT's frowning tomato, Fanatics's joke — both rejected | **No** — no character on error screens, ever | `docs/research/soul/04-connection-systems.md:172-174` |
| Crisis / SOS / hotline | Wysa's SOS screen: "Wysa is not enough," no penguin; Alan, How We Feel, Bloom all carry zero character | **No, absolutely** — Happi unmounts for the rest of that session, not just that screen | `docs/research/soul/03-character.md:85-89`, absence zone 2 |
| Return screen (any gap) | Lovi/Mimo: "You've been missed!" (rejected pattern); Wysa: "Glad you're back, JS!" (closer) | **Yes** — Welcome back pose, "Good to see you.", identical regardless of gap length | `docs/research/soul/03-character.md:67-72` |
| Paywall / subscription / cancellation | None of the mental-health apps studied keep a mascot on a paywall | **No** | Absence zone 5 |
| Push / widget / lock screen | Duolingo's Duo appears distressed in widgets ("1 week abandoned") — explicit anti-pattern | **No, never** — no character art or voice on any system surface | Absence zone 7 |
| Settings / data export / memory recall | N/A | **No** | Absence zone 8 |

**The spatial failure, named exactly.** Of the 14 rows above, the existing research (soul/03, soul/04) had already specified 10 of them in full detail before this document — the "Happi only lives on Home" problem is **not** a research gap, it is an **implementation gap**: the rules already exist for Check-in, Thought Catcher, Reframe, Completion, Empty, Error, Crisis and Return. The only genuinely new decision this document makes is the Journey map row, flagged above and carried into Part 11's build plan.

---

# Part 5: Catalogue — responsiveness

The full expression set, trigger table, and Reduce Motion fallback already exist at `docs/research/soul/03-character.md:113-124` (9 rows: Neutral idle, Listening, Gentle concern, Quiet pride, Resting/asleep, Welcome back, Celebrating (low), Thinking, Stepping aside). Rather than reproduce that table verbatim, here is the behaviour on the specific days the PRD asks about, with the exact copy already decided:

| Day type | Happi's behaviour | Exact copy | Source |
|---|---|---|---|
| **Good day** (routine completion) | Quiet pride: cheek 0→0.6 over 300 ms, settles to 0.3 by 1500 ms; one-shot ≤600 ms | "You finished this one." / "You named the thought." | `docs/research/soul/03-character.md:118,160-161` |
| **Bad day** (low feeling word chosen) | Gentle concern: tilt +6°, lean +3°, no tears, no frown, held ≤1000 ms | "That sounds hard." (app copy below, not Happi: "Want to try one small step, or just save this?") | `docs/research/soul/03-character.md:117,158`, `docs/research/soul/04-connection-systems.md:181` |
| **Skipped day** (1 day) | No change; absence is never named at 1 day | Nothing — the daily reminder simply doesn't fire if the user already practised that day (N3 "Skip" rule) | `docs/research/retention-strategy.md:679` |
| **3–6 days absent** | Happi Resting, first frame of Welcome back on next open | "Good to see you." + one recalled item (opt-in) or "Last time you practised: Box breathing." | `docs/research/soul/04-connection-systems.md:179,182`, `docs/research/winback-copy.md:16-22` |
| **7–13 days absent** | Pushes auto-pause after 3 ignored reminders (N4); in-app only after that | "We'll pause reminders for now..." then, on open, "Good to see you." / "Easy does it." / "Glad you're here." | `docs/research/retention-strategy.md:680`, `docs/research/winback-copy.md:13-22` |
| **14–29 days absent** | One push only (N5), next Monday 12:30, never again this lapse | "New week. Happi's here whenever you are." (2 rotating variants) | `docs/research/retention-strategy.md:681`, `docs/research/winback-copy.md:24-31` |
| **30+ days absent** | One push only (N6), 1st of month, then silence forever | "New month. One small thought, whenever you're ready." + two equal buttons, "Pick up where you left off" / "Start with a short check-in" | `docs/research/retention-strategy.md:682`, `docs/research/winback-copy.md:34-42` |
| **Distress / crisis** | Happi unrendered for the rest of the session; 0 ms motion on the crisis sheet itself | "Help is one tap away." + locale hotlines + "Happy isn't an emergency service. If you might act on these thoughts, call now." | `docs/research/soul/03-character.md:85-89,184`, `docs/research/soul/04-connection-systems.md:185` |

This table is complete and already decided in prior research; the PRD's "functional failure" (Happi doesn't react) is, like the spatial failure, mostly a matter of wiring these existing rules into the Exercise/Reframe/Thought Catcher screens where they are not yet implemented, not a matter of designing new behaviour.

---

# Part 6: Transfer judgment — the mechanic table

This project's prior research already built a 32-row mechanic-transfer table for the **logging/CBT-entry** mechanics (`docs/research/engagement-and-logging.md:293-327`) — it is not reproduced here. The table below is scoped to what that one does not cover: the **scene, mascot-travel, and future-visibility** mechanics this PRD is actually about. Per the PRD's own rule, most rows below are **Reject**.

| # | Mechanic | Apps | Behaviour driven | Evidence | Effort | MH risk | Verdict |
|---|---|---|---|---|---|---|---|
| 1 | Greyed, positioned-but-unreached path nodes | Duolingo | Visible scope of what's ahead without revealing content | Retention programme figures (CURR +21%, DAU 4.5×) — correlational, not isolated to this mechanic | None (passive view) | Low — no content is hidden *behind payment* | **Adopt**: the journey/node path already does this |
| 2 | Silhouette reveal (shape known, identity hidden) | Pokémon GO | Curiosity about *which* comes next, without a locked-content feel | Niantic's own documentation; reviewer sentiment is mixed-to-positive, no harm literature found | None | None found | **Adapt**: a garden "pot" before its first growth is already a soft silhouette (an empty vessel, not a padlock); extend the idea rather than invent new art |
| 3 | Labelled, not padlocked, future content ("Not yet unlocked") | Fabulous | Awareness of scope without a gating feel | Inference; no padlock icon is itself the evidence | None | Low | **Adopt**, with this app's own banned-word rule applied: never say "unlock" about the user's own data (`docs/research/soul/04-connection-systems.md:33`) — say "grows" |
| 4 | Paywalled content visibly present on the log screen | BitePal | Upsell pressure at the point of use | App Store complaints about billing surprises | None | Surveillance/pressure read | **Reject** |
| 5 | Indicator travels on a shared path (ring moves, dot slides, colour advances) | Duolingo, Headspace, Elevate, Ahead | Payoff is legible from the path itself, no separate screen | Cross-app pattern, cheapest and most legible payoff observed (`docs/research/journey-and-rewards.md:205`) | None | None | **Adopt**: this is exactly what the garden's leaf-per-topic-plot already does |
| 6 | Pure cumulative counter, add-session-manually | Headspace, Calm | Counter only grows, user can even backfill outside-app effort | Direct product feature, both apps | None | None | **Adopt**: matches "days practised this month" / total entry days already decided (`docs/research/engagement-and-logging.md:105`) |
| 7 | Daily streak (attendance, not skill) | Duolingo, BitePal | Daily opens | Silverman & Barasch 2023: broken streak lowers later engagement | Daily | Loss aversion, self-blame when broken | **Reject** (already standing rule, `engagement-and-logging.md:308`) |
| 8 | Distressed mascot in absence states (widget crying, wilted) | Duolingo | Guilt-driven return | Mobbin screens (`journey-and-rewards.md:61`); explicit anti-pattern in this project's own table | Daily | Guilt, confirmshaming | **Reject** |
| 9 | Growth-stage escalation tied to a counted threshold | Finch (hatch at a goal count), this app's garden (growth at 4th practice) | A visible qualitative jump, not just a bigger number | Finch screens; our own existing rule | Effort-gated | Low, if the threshold is honest about "early," not "behind" | **Adopt**: this is Part 8's spine |
| 10 | Multi-plot / multi-topic breadth as a novelty source | Duolingo's 4 nested clocks (adapted down), Finch's map % | Keeps month 2–3 from feeling identical to week 1 | Cross-app pattern (`journey-and-rewards.md:208`, row 29 in the existing mechanic table) | None, it's a side-effect of practising different topics | Feature sprawl if overdone | **Adapt**: a second topic plot, not a fourth clock — see Part 8 |
| 11 | Radial halo / soft rays behind a reward, no full-screen burst | Finch (star rays), Sweatcoin (concentric rings) | Centres attention calmly | Mobbin screens, `reward-screens-craft.md:66` | None | None | **Adopt** for the garden's stage-transition reveal |
| 12 | Collection that fills in through attention/photography, not a task | Neko Atsume | Returning to check and document | Fandom wiki, Catbook mechanic | Low (checking in, not a task) | Low; no neglect state documented | **Reject for the core loop** (this app already has a practice-based spine; a second, parallel "collection" system would split attention) but **worth citing** as evidence that effort-as-attention, not effort-as-task, is a viable trigger model |
| 13 | Goal-count visible from first launch, specific total known | Alto's Odyssey (180), this app's own garden (lifetime total) | Sets honest scope expectation | App Store listing, Epic achievements | None | None | **Adopt**: Insights already shows total entry days; extend to a stated garden scope if useful |
| 14 | Sequential-chapter-behind-a-second-purchase | Monument Valley | Revenue from additional content | App Store, reviews | N/A | N/A (not a retention mechanic at all) | **N/A / Reject**: this app does not monetise through paid chapters, and the mechanic has no retention function to transfer |
| 15 | Time-and-care hybrid with an explicit "abuse it fast or care for it slow" tension named by users | Pou | Users choose between gaming the system and genuine care | PlayPC guide's own framing | Daily | The tension itself is a documented risk: a system that can be "abused" to the same visible outcome as genuine care teaches that the visible outcome, not the behaviour, is what matters | **Reject**: this is exactly the "check-mark-over-activity" risk this project's own research already flags for the 1-tap rung (`engagement-and-logging.md:310,474`) |

---

# Part 7: Our system — the visible future

**Outcome A requirement:** on Day 1, the user must *see*, not be told, that something will grow and that their use will be tracked.

**Exact screen.** The Practice tab's existing baseline state: "three pots" (`docs/research/engagement-and-logging.md:461`). This state already exists in the implementation spec; this document's contribution is specifying *what it communicates* and *why that satisfies the PRD*, not inventing new art.

**How much of the arc is revealed.** Following the Pokémon-GO-silhouette and Fabulous-labelled-not-padlocked pattern from Parts 2 and 6: the three pots are shown as empty vessels — a shape, not a padlock, not a greyed-out plant. No count-up, no "0 of 6" counter (that would be the ProgressPair component's job elsewhere, and a bare zero is explicitly against the existing rule to "never show a zero," `docs/research/retention-strategy.md:629`). The pots communicate *that something goes here*, the way an empty Pokédex silhouette communicates *there is a Pokémon here* without naming it.

**Where it lives.** Practice tab, reached from Home via the existing "ProgressPair" component tap-through, per `docs/research/engagement-and-logging.md:467`. It is not on Home itself — Home's job (per Part 4) is the saved-card and the weekly ring, not the garden.

**Exact copy.** The existing voice rules already specify what this screen must *not* say ("unlock" banned for the user's own data, no exclamation marks outside the Day 7/15 milestone, grade ≤6). A compliant first-visit line, consistent with the existing phrase bank's register:

> "This grows with your practice."

Twelve words or fewer, no "!", no "unlock," no count, no deadline. It names the mechanism (practice → growth) without promising a specific reward or imposing a schedule.

**Staying visible without becoming a to-do list.** At Day 7 and Day 30, the risk the PRD names is that a visible-future mechanic degrades into a checklist of debt. Three existing rules already prevent this, and this document's job is to confirm they compose correctly: (1) nothing ever shows a red/urgent state — there is no "overdue" pot; (2) the ring caps at "3 of 3 this week" and asks for no fourth (`docs/research/engagement-and-logging.md:656`); (3) low-practice weeks read as *early*, never *behind*, because the pots' baseline state (unplanted) and seedling state (1–3 practices) are both non-alarming, intentionally similar-looking states — see Part 8's honesty rule. The garden is always a record of what happened, never a demand for what hasn't.

---

# Part 8: Our system — effort-driven progression

> **Superseded (2026-11-25):** the garden spine below is replaced by Finch-style panda growth + bamboo shop in `docs/research/mascot-growth-and-economy.md`. Kept for the reveal beat sheet and history.

**The spine, chosen once.** Per Part 3's finding, this document builds on the existing garden system (`docs/research/engagement-and-logging.md:459-480`), not a parallel time-based system. The garden is lifetime-count-based and never decays. This section's job is to specify the trigger table and worked examples the PRD requires, which the prior research names but does not fully table out.

### Trigger table

| User action | What changes | Exact threshold | Where it shows | Reason |
|---|---|---|---|---|
| Rung 1 or 2 (quick log) | A leaf marks today in the week strip | Any rung 1–2 save, 1st of the day | Week presence strip (existing component) | Shows up counts, even a 1-tap day (`docs/research/engagement-and-logging.md:465,474`) |
| Rung 3, 4 or 5 saved (any topic) | Weekly ring advances | 1st, 2nd, 3rd rung-3+ save that week; caps at 3, no 4th asked | Home, existing `ProgressPair` | `docs/research/engagement-and-logging.md:656` |
| Rung 3, 4 or 5 saved, 1st–3rd time on a specific topic | Topic plot shows **Stage 1 — Seedling** (a small sprout; baseline state already exists per `engagement-and-logging.md:461`) | 1st rung-3+ save on that topic | Practice tab, that topic's plot | New: names the existing "baseline pots" state precisely |
| Rung 3, 4 or 5 saved, **4th time on that topic** | Topic plot advances to **Stage 2 — Sprout**: first visible plant-stage growth | Exactly the 4th rung-3+ save on that topic (the threshold this project's prior research already set, `engagement-and-logging.md:466`) | Practice tab, animates once on next visit | This is the existing rule, now dated precisely |
| Rung 3, 4 or 5 saved, 5th–7th time on that topic | Leaves accumulate on the Stage-2 plot, up to 6 shown | 5th–7th save on that topic | Practice tab | Existing rule: "one leaf on that topic's plot, up to 6 shown" (`engagement-and-logging.md:466`) |
| Rung 3, 4 or 5 saved, **8th time on that topic** | Topic plot advances to **Stage 3 — Bloom**: richer, flowering form | 8th rung-3+ save on that topic | Practice tab | *Original proposal* (flagged below) — extends the existing single-threshold rule to a second, later threshold so months 1–2 aren't a flat plateau after the first growth |
| Any rung on a 2nd distinct topic | A second plot appears beside the first | 1st rung-3+ save on a new topic | Practice tab | Mirrors cross-app novelty-without-sprawl pattern (Part 6, row 10) |
| Lesson completed (journey path, separate system) | Node turns sage | Per existing journey/node spec | Journey map | `docs/research/engagement-and-logging.md:469` — unchanged, kept separate from the garden by design |
| Entry paused ("Take a break," 1–14 days) | A faded leaf on that plot, not a lost one | On entering break mode | Practice tab | `docs/research/engagement-and-logging.md:468` |

**First visible change, with the real number.** The *first* visible change on the whole garden happens at the **4th rung-3+ practice on any one topic** — not the 1st, because 1–3 are the Seedling baseline, and not a bigger number, because the existing research already fixed this threshold. This is a genuinely small number: a user who completes a 3-step-or-deeper CBT exercise four times on the same topic (plausible inside a single week of daily use) sees their first stage change before Day 7 in most real usage patterns.

### Worked example: three users at Day 7

Assume each user does all their rung-3+ practices on the same single topic (the cleanest case to show differentiation; mixed-topic use spreads practices across plots and is covered by the "second plot" row above).

| | User A — 7 practices | User B — 3 practices | User C — 1 practice |
|---|---|---|---|
| Topic plot stage | **Stage 2 — Sprout**, with 3 leaves (5th, 6th, 7th practices add leaves after the 4th-practice growth) | **Stage 1 — Seedling** (3 of 4 needed for growth; closest to growing but not yet) | **Stage 1 — Seedling**, 1 leaf-equivalent presence |
| Weekly ring (Home) | "3 of 3 this week" | "3 of 3 this week" | "1 of 3 this week" |
| Week strip | 7 leaves (one per practice day, if spread across the week) | 3 leaves | 1 leaf |
| Insights / total count | "7 total practices" | "3 total practices" | "1 total practice" |
| Reading | Visibly fuller plant, more leaves, more total | Still a seedling, visibly less developed, but clearly *present and growing* | A single seedling — the smallest possible state, but never an empty, alarming, or "behind" state |

**The honest finding this worked example surfaces.** The weekly ring caps at "3 of 3" by existing design (no pressure past three), so User A and User B look *identical on the ring* despite more than double the effort. The ring was never meant to differentiate — effort differentiation is the garden's and the Insights total's job, not the ring's. This is worth stating plainly because it's the kind of detail a shallower pass would miss: **the differentiation the PRD asks for lives in the garden and the lifetime count, not in every single progress indicator on Home.**

### Day 30, same three users (same per-week rate continued)

| | User A (~30 practices) | User B (~13 practices) | User C (~4 practices) |
|---|---|---|---|
| Topic plot stage | **Stage 3 — Bloom** on the first topic, likely a second plot started | **Stage 2 — Sprout**, several leaves | **Stage 2 — Sprout**, just reached (their 4th practice landed sometime in the month) |
| Reading | Visibly the richest garden; multiple plots | A real garden, clearly less developed than A's but unmistakably growing | Has crossed their *own* first threshold — the system rewards showing up at all, on their own timeline |

**Honesty rule.** User C's low practice count reads as *early*, never *failed*, because: (1) the Stage-1 Seedling state is not visually alarming — it looks like "just planted," not "dying"; (2) there is no comparison to other users, no percentile, no league; (3) the copy never says "behind schedule" or references a target; (4) nothing about the garden decays, so a slow start is never erased or punished later. This is a direct, deliberate application of the `docs/research/engagement-and-logging.md` ruling against reparability-dependent shame (Leach & Cidam 2015, cited at `engagement-and-logging.md:71`): a Seedling is always reparable by the next practice, never a broken thing.

### Decay policy: none, argued

This is not re-litigated here — it is the existing decision (`docs/research/engagement-and-logging.md:473`) — but the argument is worth restating because the PRD asks for it explicitly: UbiFit's garden never withers by design and the two negative-reinforcement studies in this corpus directly conflict (Byrne 2012 found a sad-pet state doubled a target behaviour in 39 adolescents; Fish'n'Steps, n=19, found the opposite and recommended against it). Given a genuine conflict in a small, underpowered literature, and given that the harm side of caretaking guilt is much better evidenced than the benefit side (Laestadius 2022, 582 posts), the existing no-decay rule is the correct call and this document does not propose changing it.

### Reveal beat sheet (ms / easing / stagger / haptics / Reduce Motion)

Built from the existing motion tokens (`docs/research/soul/03-character.md`'s Choreo tracks, the haptic map at `docs/research/soul/04-connection-systems.md:117-128`, and the reward-screen beat structure at `docs/research/reward-screens-craft.md:87-96`), scaled to a **stage-transition** moment — bigger than a routine save, smaller than the Day 7/15 milestone (which alone reserves `notificationAsync(Success)`):

1. **0 ms** — user arrives at the Practice tab (per the existing rule, this reveal only plays on the *next visit*, never mid-flow, `engagement-and-logging.md:475,480`). Plant renders at its prior settled frame.
2. **0–160 ms** — plant scale-in begins: `sy` 0.95 → 1.0, ease-out cubic (matching the Quiet-pride accent curve already specified, `soul/03-character.md:118`).
3. **~150 ms** — one `impactAsync(Soft)` haptic (not Success — this is routine progress, matching the existing rule that Success is reserved for Day 7/15 only, `docs/research/soul/04-connection-systems.md:221`).
4. **160–400 ms** — new leaves fade in, staggered 60 ms apart (matching the reward-screen stagger convention, `reward-screens-craft.md:92`), up to the 6-leaf cap.
5. **300–600 ms** — a soft radial glow behind the plot, matching the "radial halo, one-shot" principle already adopted from Finch/Sweatcoin in Part 6, row 11 — not a full confetti burst.
6. **~600 ms** — slow idle sway begins (the existing "scale-in staggered 160 ms then a slow sway," `engagement-and-logging.md:475`).
7. **Total ≤900 ms**, matching the existing Celebrating-(low) ceiling for anything below the Day 7/15 tier (`docs/research/soul/03-character.md:82-83`).
8. **Reduce Motion:** shows the settled final frame directly, no scale-in, no glow animation, matching the project-wide rule (`docs/research/soul/04-connection-systems.md:140`).

### Month-3-plus sustainment and asset cost

The visual leaf cap (6 per plot) is a deliberate ceiling, not an oversight — it prevents a single plot from growing indefinitely and losing legibility. What keeps counting past the cap is already specified elsewhere and does not need a new mechanic: the **lifetime total** ("X total practices," "days practised this month," `engagement-and-logging.md:105`) and the **monthly recap card** (`docs/research/engagement-and-logging.md:507`, `docs/research/soul/04-connection-systems.md:158`) both keep incrementing with no ceiling. The genuinely new proposal in this document — flagged as original — is the **second-plot breadth** mechanic: once a topic plot reaches Stage 3 (Bloom), a user who starts practising a *different* topic sees a new plot begin at Stage 1, giving month-2–3 users a fresh, legible "something new is happening" signal without escalating a single plant past a readable size. This adapts the cross-app "novelty through breadth, not through an ever-taller single meter" pattern (Duolingo's 4 nested clocks, scaled down to just one new axis — topic count — rather than four).

**Asset cost.** This proposal needs, per CBT topic (the existing journey/node spec lists roughly 5–6: Check-in, Thought Catch/Reframe, Behavioral Activation, ABC Analysis, Fear Ladder — `docs/research/retention-strategy.md:630-637`): the existing baseline pot state (already built), plus 2 new static illustrated states (Sprout, Bloom) per topic, roughly **10–12 new illustrated states total**, not a new Rive rig and not per-user-generated art. This is modest relative to the existing 41-asset Happi raster catalog already referenced in `docs/research/soul/03-character.md:74`.

---

# Part 9: Our system — presence and responsiveness

This section compiles Parts 4 and 5 into the PRD's requested format: a single presence matrix, the silence rules as hard constraints, and the state set connected to the garden.

**Full presence matrix:** see Part 4's table in full; it is not duplicated here.

**Silence rules as hard constraints (not suggestions).** These are existing rules, restated as constraints this document does not weaken:

1. Happi never appears on a free-text field with the keyboard open — **especially the thought record**, which is the single highest-stakes free-text surface in the app. This is absence zone 1, and it is non-negotiable per `docs/research/soul/03-character.md:59,136`: disclosure rises when no evaluating face is present, and a thought record is exactly the kind of effortful, self-critical writing where that matters most.
2. Happi never appears on crisis, SOS, safety-plan or hotline screens, and stays absent for the *entire remaining session* once a crisis path opens — not just that screen (zone 2).
3. Happi never delivers CBT instruction content — the app's own copy does (zone 3).
4. Caps are hard: ≤12 words, ≤60 characters, ≤1 bubble per screen, ≤3 bubbles per session, ≤36 Happi words per session (`docs/research/soul/03-character.md:146-149`).

**Scene treatment per screen.** Per Part 4: Happi mounted with full presence on Home, Check-in, Completion, Return, and the Practice-tab garden reveal; gaze-only (no bubble) on Reframe; absent on Thought Catcher's free-text, CBT instruction steps, Empty (art only, no bubble), Error, Crisis, Paywall, push/widget/lock screen, and Settings/data screens.

**State set, event + copy, by case:**

| Case | Event | Copy | Source |
|---|---|---|---|
| First entry on a topic | 1st rung-3+ save | "You named the thought." | `docs/research/soul/03-character.md:160` |
| Routine entry | Any rung-3+ save thereafter | "You finished this one." | `docs/research/soul/03-character.md:162` |
| Hard entry (low feeling word) | Low chip chosen | "That sounds hard." (validation first; app copy, not Happi, offers the two equal next steps) | `docs/research/soul/04-connection-systems.md:181` |
| Skipped day | N3 "Skip" — no reminder fires | (silence) | `docs/research/retention-strategy.md:679` |
| 3–7 day return | Next open | "Good to see you." + optional recall or "Last time you practised: [exercise]." | `docs/research/soul/04-connection-systems.md:179` |
| 14-day return | N5 push, next Monday 12:30 | "New week. Happi's here whenever you are." | `docs/research/winback-copy.md:28` |
| 30-day return | N6 push, 1st of month | "New month. One small thought, whenever you're ready." | `docs/research/winback-copy.md:38` |
| Low mood (standalone) | Gentle concern triggered | "That sounds hard." | `docs/research/soul/03-character.md:117` |
| Distress / crisis | Crisis path opened | Happi unmounted; "Help is one tap away." + hotlines + scope line | `docs/research/soul/03-character.md:184` |

**Rule, restated as a constraint on the whole document:** Happi never appears disappointed, never implies debt, and withdraws (unmounts) rather than reacts negatively when the user is struggling — this is the single rule every row above obeys, and it is the direct, specific answer to the caretaking-to-guilt threshold named in Part 1, mechanism 5.

**Connection to the journey/node system.** The garden (this document's spine) and the journey/node path are **deliberately separate counters**, per the existing rule: "The node path tracks lessons; the garden tracks practice. They do not share a counter." (`docs/research/engagement-and-logging.md:478`). This document does not merge them — a user can complete the node path's structured curriculum at one pace and grow their garden at another, and both are honest readouts of different things the user actually did.

---

# Part 10: Diagrams

### Trigger model: effort vs. time

```mermaid
flowchart LR
  subgraph Time-dominant [Time-dominant triggers — REJECTED]
    D1[Duolingo streak] --> T1[Same number regardless of effort]
    B1[BitePal hearts/streak] --> T1
  end
  subgraph Effort-dominant [Effort-dominant triggers — ADOPTED]
    H1[Headspace cumulative minutes] --> E1[Direct readout of practice]
    C1[Calm session history] --> E1
    G1[Our garden: rung 3-5 count per topic] --> E1
  end
  E1 --> V1["Two users, different effort,<br/>visibly different scene"]
  T1 --> V2["Two users, different effort,<br/>identical number"]
```

### Day 0 → Day 30+ state machine (garden)

```mermaid
stateDiagram-v2
  [*] --> Unplanted: First Practice-tab visit
  Unplanted --> Seedling: 1st rung-3+ save on a topic
  Seedling --> Seedling: 2nd, 3rd save (same topic)
  Seedling --> Sprout: 4th save on that topic (first visible growth)
  Sprout --> Sprout: 5th, 6th, 7th save (leaves accumulate, cap 6)
  Sprout --> Bloom: 8th save on that topic
  Bloom --> Bloom: further saves (lifetime total keeps counting;<br/>leaf display stays capped)
  Unplanted --> SecondPlot: 1st save on a 2nd distinct topic
  SecondPlot --> Seedling: (same rules apply per-plot)
  note right of Bloom
    No decay state exists.
    A gap in use leaves every
    stage exactly as it was.
  end note
```

### Presence map (screen × Happi state)

```mermaid
flowchart TD
  Home["Home<br/>(Neutral idle, bubble on return only)"]
  Checkin["Check-in<br/>(Listening, bubble on low label)"]
  Thought["Thought Catcher free-text<br/>ABSENT (zone 1)"]
  CBT["CBT instruction steps<br/>ABSENT (zone 3)"]
  Reframe["Reframe<br/>(gaze only, no bubble)"]
  Completion["Completion<br/>(Quiet pride, 1 do-line)"]
  Practice["Practice tab / garden<br/>(reveal plays here only)"]
  Empty["Empty states<br/>(art only, no bubble)"]
  Error["Error / offline<br/>ABSENT"]
  Crisis["Crisis / SOS<br/>ABSENT, rest of session"]
  Return["Return screen<br/>(Welcome back, 'Good to see you.')"]
  Paywall["Paywall<br/>ABSENT"]
  System["Push / widget / lock screen<br/>ABSENT, always"]

  Home --> Checkin
  Checkin -->|low label| Reframe
  Checkin --> Thought
  Thought --> CBT
  CBT --> Reframe
  Reframe --> Completion
  Completion --> Practice
  Home --> Empty
  Home --> Error
  Thought --> Crisis
  Home --> Return
  Home --> Paywall
  Home --> System
```

### Responsiveness state machine

```mermaid
stateDiagram-v2
  [*] --> NeutralIdle
  NeutralIdle --> Listening: user opens check-in grid
  Listening --> GentleConcern: low feeling word chosen
  Listening --> QuietPride: routine entry saved
  GentleConcern --> SteppingAside: free-text keyboard opens
  QuietPride --> NeutralIdle: screen exits
  NeutralIdle --> Resting: Take-a-break entered, or 24h+ absence
  Resting --> WelcomeBack: next open
  WelcomeBack --> NeutralIdle
  NeutralIdle --> SteppingAside: crisis path opened
  SteppingAside --> Unmounted: crisis confirmed
  Unmounted --> NeutralIdle: next session only
  NeutralIdle --> CelebratingLow: 7th or 15th total entry day (max 1 per 7 days)
  CelebratingLow --> NeutralIdle
```

### Day-1 reveal flow

```mermaid
flowchart LR
  A[Onboarding complete] --> B[First Home visit:<br/>Happi, saved-card slot, ProgressPair at 0/3]
  B --> C[First Practice-tab visit]
  C --> D["Three empty pots shown<br/>+ 'This grows with your practice.'"]
  D --> E{First rung-3+ save?}
  E -->|yes| F[Pot becomes Seedling<br/>on next Practice visit]
  E -->|not yet| D
  F --> G[User sees: a shape now exists<br/>where there was only an empty vessel]
```

---

# Part 11: Anti-patterns and build plan

### Anti-patterns, grounded in real reviews

This project's prior research already has a 13-row anti-pattern table for the logging/CBT loop (`docs/research/engagement-and-logging.md:665-683`) and a separate 7-row table for reward ceremonies (`docs/research/journey-and-rewards.md:226-240`). The scene/mascot-specific anti-patterns this document adds:

| # | Anti-pattern | Evidence | Our rule |
|---|---|---|---|
| 1 | Locked content visibly present, paywalled | BitePal's macro breakdown behind BitePal Plus (Mobbin, `engagement-and-logging.md:277-286`) | No garden element is ever monetised or paywalled |
| 2 | Distressed mascot in absence (crying/wilted widget) | Duolingo "1 week abandoned," wilted-rose widget (Mobbin, `journey-and-rewards.md:61`) | Absence renders only as Happi Resting, never thin/greyed/sick/alone |
| 3 | A padlock icon on the user's own future data | Standard pattern across gamified apps; explicitly rejected by this project's own voice rule (banned word "unlock" for the user's own data, `soul/04-connection-systems.md:33`) | Garden pots are empty vessels, never padlocked lists |
| 4 | A system that can be visibly "abused" to the same outcome as genuine effort | Pou's own fan guidance distinguishing "level up fast while abusing your Pou" from "care for them as if they're your real pet" | The garden has no shortcut path — only rung-3+ saves (actual completed CBT entries) grow it, never taps, logins, or streaks |
| 5 | Sequential-purchase-gated content with no retention function | Monument Valley's paid-chapter model | Confirms this app should not look to Monument Valley for any transferable mechanic — it was included per the PRD's app list and found to have none |
| 6 | A single escalating meter that eventually loses legibility | Duolingo's 588-day streak number; a hypothetical unlimited-height single plant | Leaf cap at 6 per plot; growth beyond Bloom routes to a second plot, not a taller one |

### Honest gaps (what this pass could not verify)

- **Pokémon GO, Neko Atsume, Monument Valley, Alto's Odyssey and Pou** are sourced from official help pages, App Store listings, fandom wikis and a handful of reviews and forum guides found via standard web search this session — not from hands-on Mobbin teardown the way Finch, Duolingo, BitePal, Fabulous, Forest and Ahead are elsewhere in this project's research. Treat the rows built on these five as the weakest evidence tier in this document, on par with the existing "unverified" tags already applied to Habitica and Plant Nanny in `docs/research/engagement-and-logging.md:17,165-166`.
- **Pou's exact stage thresholds, neglect mechanics and growth timing** could not be sourced from any wiki, developer page or forum this pass; this document only cites the app's own store description and one third-party leveling guide, and does not claim any specific number for Pou.
- **Monument Valley has no retention mechanic to transfer.** It is included in this catalogue (per the PRD's app list) and found, honestly, to have none — it is a linear paid puzzle game with sequential-chapter gating, not a companion or scene-growth app. Its only use in this document is as a clean negative example in Part 2 and Part 11.

### Build plan

**Minimum viable loop (the spatial and functional fixes — mostly wiring, not design):**
1. Mount Happi per the Part 4 presence matrix on Check-in, Completion and Return (rules already exist in `soul/03-character.md`; the gap is implementation, not specification).
2. Unmount Happi correctly on Thought Catcher free-text and crisis paths (absence zones 1 and 2 — the single highest-stakes correctness requirement in this whole document).
3. Wire the N0–N6 notification/return ladder exactly as specified in `docs/research/retention-strategy.md` §5.13 and `winback-copy.md`.
4. Build the three-pot baseline Practice-tab state with the Day-1 copy from Part 7.

**Deepening (the temporal fix — the genuinely new design in this document):**
5. Implement the Seedling → Sprout → Bloom trigger table from Part 8, including the 4th- and 8th-practice thresholds.
6. Implement the reveal beat sheet (Part 8), gated to play only on the next Practice-tab visit, never mid-flow.
7. Implement the second-plot-per-topic breadth mechanic for month 2–3 sustainment.
8. Add the Journey-map Happi-presence decision flagged as a gap in Part 4.

**Asset count and technical approach, by phase:**
- Minimum viable loop: **zero new art** — every asset needed already exists in the current Happi raster catalog and the existing Practice-tab baseline state; this phase is behavioural wiring only.
- Deepening: **~10–12 new illustrated states** (2 per CBT topic — Sprout, Bloom — across ~5–6 topics), reusing the existing pot/plot silhouette as the Seedling/baseline state. No new Rive rig work is implied; this is additive static illustration within the existing art direction, per `reward-screens-craft.md`'s own craft principles (ground plane, soft shadow, radial halo, staggered reveal).

---

# Self-critique: the three weakest sections, for a second pass

1. **Motion and timing in Part 8's reveal beat sheet.** Every duration, easing curve and stagger value is assembled from this project's own existing motion tokens (rossark-derived) and the Duolingo/reward-screen beat structure, not measured from a device recording or tested with a prototype. This exact caveat already stands against the prior `engagement-and-logging.md` document (its own self-critique, line 772) and is inherited here rather than resolved.
2. **The five web-sourced apps (Pokémon GO, Neko Atsume, Monument Valley, Alto's Odyssey, Pou).** These rest on official help pages, App Store listings, fandom wikis and a scattering of reviews/forum guides from this session's standard-mode web searches — a materially thinner evidence base than the Mobbin-verified apps elsewhere in this project's research. Pou in particular contributes almost nothing concrete (no stage names, no thresholds, no confirmed neglect mechanic); it is carried in this document mainly as a named example of the "abuse vs. care" tension that supports an existing anti-pattern rule, not as a source of new, specific mechanics. A second pass should either accept hands-on Mobbin screens for these five (if available) or drop the weakest (Pou) from future app-specific claims entirely.
3. **The Seedling/Sprout/Bloom staging and the second-plot breadth mechanic in Part 8.** These are original proposals, flagged as such throughout, anchored to the single existing "growth at the 4th practice" rule from `engagement-and-logging.md:466`. The 8th-practice Bloom threshold and the second-plot breadth idea are new inventions, not drawn from any shipped app's exact numbers, and have not been prototyped or tested with a real user. Before building, this needs a quick internal review against the existing art direction (does a 3-stage plant actually read clearly at the sizes this app uses?) and, ideally, a small usability check with 3–5 users across a real week of use.
