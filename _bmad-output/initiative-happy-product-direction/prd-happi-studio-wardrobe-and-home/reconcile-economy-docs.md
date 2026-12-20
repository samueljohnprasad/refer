# Reconciliation: economy / adventure / Finch docs vs the Happi Studio PRD + addendum

Date 2026-11-28. Read-only review. PRD and addendum were not edited.

**Inputs read in full**
- `docs/research/mascot-growth-and-economy.md` (GROWTH, the economy spec)
- `docs/research/adventure-design.md` (ADV)
- `docs/research/finch-onboarding-teardown.md` (TEAR)
- `.agents/prd/mascot-and-scene-system-prd.md` (BRIEF: a research brief, not a PRD; it produced SCENE)
- `docs/research/mascot-and-scene-system.md` (SCENE)

**Also checked, to verify the digest and the PRD's citations**
- `spec-hatch-onboarding.md`, `screens.md`, `plan-hatch-onboarding.md`, `.agents/onboarding-hatch.html`
- `soul/00, 02, 03, 04`, `engagement-and-logging.md` (ENG), `_work/engagement-finch.md`
- the legacy code files `src/types/rewards.ts`, `xp.ts`, `RewardsShopScreen`
- the prior digest `extract-economy-docs.md`: accurate on every line I spot-checked, with the corrections in section 8

Refs are `file:line` from the repo root. PRD lines are in `prd-happi-studio-wardrobe-and-home.md`; addendum lines are in `addendum.md`.

---

## 0. Verdict

- **Currency names, stage names and thresholds, and price bands match the spec.**
  - Bamboo and Energy are used correctly as names.
  - Stages (Cub 0, Little panda 7, Young panda 25, Grown panda 67) match GROWTH B3.
  - Wardrobe 60–300, Den 80–400, Colour 150 and sell-back 50% match GROWTH:194.
  - The no-streak, no-loss, days-logged-never-resets and no-"Happi is waiting" rules are carried (PRD §6.1, FR-27).
- **Seven problems remain:**
  1. Two hard absence rules are contradicted without a flag (FR-3, FR-11).
  2. The Energy/Bamboo phase switch is missing, and FR-24 states one amount wrongly.
  3. "Discovery" is redefined, and the Return Story diverges from ADV and from the shipped hatch prototype, with no flag.
  4. The hatch egg colour pick is not reconciled with the Colour shop.
  5. Several spec mechanics are silently dropped, or dropped with no flag.
  6. The addendum §H register has two imprecise rows and about ten missing conflicts.
  7. Home composition drops the hatch spec's energy card and Today list.
- The PRD says the spec "wins on any conflict" (line 15) but then deviates in about 14 places (section 3). Seven are fully flagged, three partly, and four not at all.

---

## 1. Factual errors and internal contradictions in the PRD / addendum

| # | Where | PRD / addendum says | Source says | Exact fix |
|---|---|---|---|---|
| E1 | FR-24, PRD:261 | "Key amounts (from the spec): check-in 5, catch a thought 10, full practice 20, **'Not today' 5**, Practice of the Day +15 …" in a Bamboo rule | GROWTH:174-183: these are **Phase 1 = Energy, Phase 2 = Bamboo**. "Not today" pays **5 Energy and 0 Bamboo**. Practice of the Day is a Phase-2 bonus. | Rewrite the sentence. Practice saves pay **Energy before the daily Adventure returns and Bamboo after it**; "Not today" = 5 Energy, 0 Bamboo. Add full-energy celebration 30, weekly milestone 50 per topic, days-logged milestones 100 each (GROWTH:184-191). Also fix addendum H#7 (see E6). |
| E2 | UJ-2, PRD:54; UJ-1 | A thought catch at mid-afternoon "+10 Bamboo" count-up, on a normal day | Same phase switch. Bamboo only flows after the Adventure returned (DayState `charging/away/returned`, GROWTH:246, 255). A mid-afternoon catch before the return pays 10 Energy. | Add a precondition to UJ-2 ("Adventure already returned today"), or write the save screen as "+10 Energy" and add a second beat showing Bamboo after the return. |
| E3 | UJ-3 resolution, PRD:65 | "Den returns to **Ready**" | ADV:89-96: Ready = energy full, Happi with pack, "Off you go". After the story the state is **Returned** (Happi relaxed, souvenir placed, phase-2 rows). One adventure per day, so Ready cannot recur the same day. | "Den returns to Returned." |
| E4 | FR-30, PRD:299 | "The Den shows the states in the spec — Charging, Ready, Away, Back" | ADV has six: Charging, Ready, Away, **Postcard arrived**, Back, **Returned** (ADV:89-96) | List all six, or say "four of six; Postcard and Returned deferred". |
| E5 | FR-24 consequence, PRD:263 | "No earn path outside `awardForSave`" | FR-25 (hatch gift 100) and FR-17 (sell-back 50%) both add Bamboo. The spec lists sell-back as a source (GROWTH:191) while also saying all writes go through `awardForSave` (GROWTH:255), so the spec itself is loose. | Scope it: "No *practice* earn path outside `awardForSave`. Gift, sell-back and milestone grants are separate ledger event types written by the closet store." |
| E6 | Addendum H#7, line 180 | "Quick check-ins earn nothing vs pay 5 → Spec (pays 5)" | Spec pays 5 Energy in Phase 1, 5 Bamboo in Phase 2. ENG:474 ("Rungs 1 and 2 … do not grow the garden") is the opposing text. | "Spec pays 5 Energy (before return) / 5 Bamboo (after); ENG:474 rejects growth for rungs 1–2; spec wins per owner rule." |
| E7 | Addendum H#9, line 182 | "Discoveries add Items once" as a resolution of GROWTH:188 "or an item" | In GROWTH and ADV a **Discovery is a like/dislike** (GROWTH:61; ADV:132, "{name} likes rain sounds"). Items from adventures are **souvenirs** (den items, ADV:132). | See C3. Rename the PRD term, or add an explicit deviation row. |
| E8 | §2.2, PRD:38 | "Under-18s. The economy assumes an adult audience (inherited from the economy spec)" | GROWTH says nothing about age. The 18+ rule is in `soul/00-status.md:15,26` ("18+ audience is an assumption for product owner") and BRIEF:92. | Cite `soul/00-status.md` Open risks and BRIEF:92. Remove "from the economy spec". |
| E9 | §9.2, PRD:433 | "Seasonal events and sets — Grown panda per spec" | GROWTH:169 maps seasonal **events** as "Same, free track only" (no stage gate). Only seasonal **sets** are at Grown panda (GROWTH:205). | "Seasonal sets — Grown panda per spec; seasonal events (free track) — not v1." |
| E10 | §2.1 JTBD, PRD:31 | "Let me **care for something small** that never guilt-trips me" | SOUL3:191 (via SPEC-H): "care flows only from the app to the user"; TEAR D1: Happi is not a dependent. The PRD's own non-goal (PRD:417) says "Happi needs nothing". | Reword: "Let me have something small that is warm toward me and never guilt-trips me." |
| E11 | Addendum B pacing, line 79 | A catch plus a full practice earns ~30 Bamboo/day, so a 90 item ≈ 3 days and a 240 Outfit ≈ 8 days | GROWTH Part C: Persona A (check-in plus one full practice daily) ≈ 500 Bamboo by D7 and ≈ 2,500 by D30, about 70–83/day. Persona B ≈ 32/day. The PRD's ~30/day matches only Persona B, and ignores full-energy +30, adventure +20–40 and quests. | Restate the check with both personas and the phase switch: A ≈ 1–2 days for a 90 item, B ≈ 3. State that the ~30/day figure is Persona B. |
| E12 | FR-7, PRD:156 | Retain "heart lavender `#D3CDEB`" | SOUL3:8 and :29 fix the lavender heart at `#C8BEE6`. The rig, `plan-hatch-onboarding.md` and the Runtime use `#D3CDEB`. | Not a PRD error. Add one line saying the soul docs' value is stale versus the shipping rig. |

---

## 2. Contradictions with hard repo rules (none flagged in the PRD)

### C1. FR-11: Happi visible and eye-tracking while the user types. HIGH
- **PRD:184:** "on Journal and Thought Catcher entry screens the eyes track the user's typing and Happi nods on save."
- **Rules broken:**
  - SPEC-H Constraints: "Happi is hidden whenever a text composer is open: opacity 0, scale .96, 200 ms."
  - SOUL3 absence zone 1, called "non-negotiable" in SCENE Part 9 rule 1: free-text with the keyboard open, "especially the thought record".
  - SCENE Part 4: Thought Catcher row = "No — Happi steps aside and unmounts".
  - The same rule is behind the research basis: disclosure rises when no evaluating face is present (Lucas et al. 2014).
- **Fix:** Limit gaze to Home and the non-composer moments. Drop "track typing" and "nod on save" for composer screens. A nod after the composer closes (the saved card) is fine under SCENE Part 4 "Completion".

### C2. FR-3: plain Happi on SOS and crisis screens. HIGH
- **PRD:133:** "Screens in SOS, crisis, and Rest Mode render Happi without equipped Items (Colour retained)."
- **Rules broken:** SOUL3 zone 2 and SCENE Part 4/9: Happi **unmounts for the rest of that session** on crisis and SOS. The hatch prototype's SOS sheet is "plain, no Happi" (`onboarding-hatch.html`).
- **Rest Mode, a separate problem:**
  - The spec says Home shows "Happi resting" and keeps Thought Catch and the crisis link (SOUL2:666; GROWTH:212).
  - Stripping Items on entering Rest Mode makes the closet vanish when the user takes a break. That reads as a loss and contradicts UJ-5 and FR-27.
- **Fix:**
  - SOS and crisis: no Happi at all.
  - Rest Mode: Happi in the Resting pose, Items and Den intact.
  - Remove "Rest Mode" from FR-3.
  - Add a row to §5.1 for the paywall, settings, error and permission screens, where Happi is also absent (SOUL3:12; ENG:541).

### C3. "Discovery" redefined, and Return Story diverges from ADV. HIGH
- **PRD:102** defines Discovery as "a moment in a Return Story that grants an Item". **PRD:335** gives Discovery Items such as "Froggy Bucket Hat!".
- **Spec and prototype:**
  - GROWTH:61 and ADV:55-60, 132, 152: a Discovery is a like or dislike, filed on a "Your panda" page.
  - The shipped hatch prototype already does this (`like:'Likes mossy stumps'`, event `discovery`).
- **ADV's return (§5):** bottom-sheet story card, postcard art, ≤60-word story, 3 reply chips (all fine), a finds row (postcard to album, Bamboo 20–40, sometimes souvenir or Discovery), CTA "Lovely".
- **PRD's return (FR-33/34):** a ≤15 s parallax walk with three wearable Discoveries, "Wear it" / "Keep".
- **PRD flags only part of this.** OQ-10 flags souvenirs versus wearables. The PRD does not flag:
  - the loss of reply chips, postcard, album and the Your-panda page
  - the Discovery term clash
  - the region change (see D4)
- **Fix:**
  - Rename the PRD's wearable moment (suggest "Find" or "Trail find") and keep "Discovery" for likes and dislikes.
  - Or add an explicit deviation row (D3 below).
  - Reconcile with `onboarding-hatch.html`, which PRD §5.1 itself says "already exists".

### C4. Egg colour pick versus Colour shop. HIGH
- **Spec:** CAP-1: "the user picks Happi's fur-accent colour by choosing one of 5 eggs", free. CAP-11: Home reflects "the chosen colour". Colours are lavender `#D3CDEB` (default), peach `#F6C9A8`, mint `#BFE3CF`, sky `#BFD9F2`, butter `#F3E3A6` (PLAN-H:132).
- **PRD:241:** the Colour segment lists 8 presets. Only Classic is owned. Every other colour costs 150. None of the five egg colours appears.
- **Result:** A user who picked a peach egg has no defined state, and Classic is lavender only.
- **Fix:**
  - Define what the egg pick becomes: the user's owned starting Colour, with the other four egg colours free or in the preset set.
  - Or state that the egg colour is a heart accent while Colour presets are whole-coat, and say how the two layers combine.
  - Also reconcile with the §4.4 whole-coat versus heart-only open question (OQ-2).

### C5. FR-28: the Home deck is "unchanged", but the hatch Home differs. MEDIUM
- **PRD:285:** the mood check-in, Catch a thought, reflections and help row stay, with the `#count` chip not displaced.
- **Hatch spec H12 and CAP-11:** Home = Den scene plus **energy card plus Today list** (3 rows).
- **SCENE:142** (the older "saved-card and weekly ring") is stale, per the digest's C14.
- **Result:** The PRD never places the **Energy card, the Today list, or the Ready / Send-off control** ("Off you go"). "Energy" appears only in the glossary (PRD:98). §5.1 mentions only an "adventure state card".
- **Fix:** Add the energy card, Today list and send-off to FR-28 and §5.1. Say whether they replace or sit beside the old deck.

### C6. FR-30: `welcome` gated on a 3+ day gap, with the Studio's pose mapping. LOW
- SOUL3:13 and SCENE Part 4: "Good to see you." and the Welcome-back pose are identical regardless of gap length.
- SCENE Part 5 does start Resting plus Welcome-back at 3–6 days.
- The PRD's 3-day gate is therefore half-supported. UJ-5's "standard Good to see you" copy should apply to any gap, with only the pose gated.
- FR-29's pose mapping (`wave` / `rest` / `content` / `evening`) differs from the Home idle (`content`, PLAN-H:141).
  - `rest` collides with the spec's Resting pose, which means absence.
  - Night 21–06 shows an awake lantern pose, while ENG:522 has Resting from 22:00.
  - Suggest: Daytime = `content`, and `rest` only for Rest Mode or absence.

---

## 3. Deviation audit: is every deviation from the repo spec flagged?

| # | Spec says | PRD says | Flagged as a deviation? |
|---|---|---|---|
| D1 | Daily random rotation, paid refresh (50), catalog (GROWTH:100-103, 166, 194) | None. All Items always buyable. "Today's picks" −20% | **Yes**: FR-19 plus OQ-6. Note: the −20% daily row is **new** (not in GROWTH). It is the Finch Plus "daily shop deals" perk (`_work/engagement-finch.md:332`). It reintroduces a daily-scarcity feel while the PRD says it drops it. |
| D2 | Day-1 economy has no gift. Bamboo only after an Adventure return | 100 Bamboo plus free Beanie on hatch | **Yes** (FR-25 `[ASSUMPTION]`). Not flagged: the hatch spec's "nothing extra / 12 screens / ≤7 taps" constraints. The PRD never says where Maya learns she has Bamboo. |
| D3 | Return = story card plus reply chips plus finds; Discovery = like | Parallax walk plus wearable "Discovery" | **Partly** (OQ-10 only). See C3. |
| D4 | Region follows the practice done (ADV:107-114: Thought Woods, Sunny Meadow, Echo Hills, Misty Lake, Bamboo Grove). Cub 2 regions, Little panda 5 | One fixed "Bamboo Trail" at launch; "Sakura Summit" locked until Young panda | **No.** Names are Studio worlds, not spec regions. The practice-to-region link (ADV principle 2) is dropped. The hatch prototype already implements the practice-to-region mapping. |
| D5 | Daily quests include "pat Happi" (GROWTH:162; Finch "pet your birb", GROWTH:85) | FR-10 and §6.1: Boop/Pet earn nothing | **No.** It is a reasoned and defensible choice (it ties no wellness act to reward), but it is a spec deviation and should be listed. |
| D6 | Quests tab, Practice of the Day (+15), weekly milestones (50/topic), 14-day challenges, chat once/day after Adventure (GROWTH:160-164) | PRD lists the amounts (FR-24) but defines no surface and says nothing about scope | **No.** Silent drop (see section 4). |
| D7 | Little Friends lab opens at Cub (GROWTH:202) | Phase 2 | **Yes** (§9.2, FR-39). Reason given is good. |
| D8 | Travel: first trip free, then 500; each place 50 adventures (GROWTH:98, 194) | "Travel shop out of v1"; Sakura Summit is a "locked preview" with 3 Discoveries at 35/70/100% of a walk | **Partly.** The 50-adventure place model and the free-first-trip are not reconciled with the 3-moment walk. |
| D9 | Yard slots at Little panda (GROWTH:204) | Five Den Slots all available at Cub; the meadow becomes "a future Yard" (OQ-1) | **Partly** (OQ-1 mentions it; the stage gate is not). |
| D10 | Seasonal **sets** at Grown panda (GROWTH:205) | Santa and Xmas Scarf buyable at Cub ("seasonal candidate"); a preset "Xmas" Look | **No.** |
| D11 | Shop is a top-level destination (Finch Shop tab; GROWTH:28) | Hanger button on Home, no tab | **Yes** (§5.1: "a sixth tab would fall into iOS More"). |
| D12 | Colour = fur-accent / heart (SPEC-H; PLAN-H:68); soul form frozen (SOUL3:8) | Whole-coat Colours | **Yes** (§4.4 note, OQ-2). |
| D13 | Days-logged milestones give 100 Bamboo plus a **keepsake item** (GROWTH:190, 211) | Bamboo only; keepsake needs new art | **Yes** (OQ-7). The PRD does not state the 100 amount. |
| D14 | No cap on Bamboo (digest §1.4; GROWTH silent) | Daily payout cap, 3 per type | **Yes** (FR-26). Missing: the cap must use the **wake-relative** Finch day (GROWTH:50, 246), and it is not stated whether Energy is capped too. |
| D15 | Time-of-day Home: undecided in ADV | FR-29 decides, matching Finch (`engagement-finch.md:288`) | Fine. Not framed as a decision. |

**Scattered and unconsolidated.** §0 says "that spec wins on any conflict" and the deviations are spread across FR text, assumptions and open questions. Add a short §H-style "Deviations from GROWTH / ADV" table, as above, and soften §0 to "wins except the deviations listed in §X".

---

## 4. Silent drops (things the spec / Finch / soul docs decided that the PRD never mentions)

### 4.1 Economy mechanics
- **Energy has no surface.**
  - The Energy card (x/15, then 20 from the 9th adventure), the Ready state and send-off, the 30-minute trip, and "opening a practice or SOS brings Happi home at once" (ADV:98-101) are all absent.
  - The PRD is about the Return Story but never defines how a trip starts.
  - The hatch prototype has the energy card, send-off, away and back states (`onboarding-hatch.html:582, 731-750`).
- **Phase switch.** Not explained anywhere (see E1, E2). Practice saves pay Energy first and Bamboo later in the same day.
- **Full-energy celebration (+30), weekly topic milestones (50), Practice of the Day (+15), 3 daily quests, 14-day challenges.** Amounts partly quoted, no scope statement. Say "not in this PRD; spec phase X".
- **Catalog (preview-only wishlist) and the "everyday section".** Not mentioned. "Everything always buyable" subsumes both, so say so in one line.
- **Ceiling problem.**
  - Catalog total is about 3,840 (Items) + 1,520 (Den) + 1,050 (Colour) ≈ 6,400 Bamboo.
  - Persona A (≈ 2,500 by D30) exhausts it around D75, and Travel, Little Friends and seasonal sets are out of v1.
  - GROWTH Part C does not address month three either.
  - Add a note: what sustains the economy after the catalog empties.
- **Ledger and sell-back vs identity.** ENG:494 and ENG row 20 record "users mourn a changed companion" and identity-loss grief (De Freitas 2024). FR-17 lets the user sell items they bought. Add a guard (confirmation exists; consider an undo window), and say Classic is always re-selectable at no cost.

### 4.2 Finch behaviours and moments
- **"You've got a special gift!" rotating Home bubble** (`engagement-finch.md:254`). This is the Finch pattern behind a gift moment. The hatch gift (FR-25) has no delivery moment defined. Suggest: Home bubble on first Home arrival, one line, no urgency.
- **First purchase moment.** The PRD has try-before-buy, a Buy sheet and a confirm. It has no "first item bought" moment. Finch's first-completion toast exists ("First time completion!", TEAR F17). A one-line Happi reaction after the first purchase (≤12 words, no "!", SOUL3 caps) would be in keeping.
- **Chat with Happi once per day after the Adventure** (GROWTH:159, 246 `chatUsed`). Silent.
- **Home thought-bubble showing the find** (ADV §1b: the find is shown 3 times, so it sticks). Silent.
- **Identity items always in the catalogue** (pride flags, mobility canes, glasses, hearing devices; `engagement-finch.md:246`). The 35 runtime Items have none. Decide: out of v1, or add a small identity set.
- **Wardrobe slots + saved outfits** are covered (6 Slots, My Looks).
- **Named shopkeepers** (Mr. Prickles etc.): not adopted, fine, not mentioned.

### 4.3 Tone, voice and emotional safety
- **No voice rules carried.**
  - Caps: ≤12 words per bubble, ≤1 bubble per screen, ≤3 per session, ≤36 Happi words per session (SOUL3, as cited at SCENE Part 9 rule 4).
  - Banned words: amazing, superstar, legend, yay, awesome, should, must, unlock (for the user's own data), "baby", "help Happi", "needs" (SOUL4:33; PLAN-H:44).
  - No exclamation marks outside the Day 7/15 milestone.
  - No emoji.
  - Copy examples in the PRD that brush these rules: "Found Froggy Bucket Hat!" (UJ-3), "Unlocking at Little panda" (FR-21; "unlock" is banned for the user's own data, though this is a shop item). The hatch prototype itself already uses "found …!", so precedent exists; flag it rather than silently continue.
- **Happi's role on shop, Den and Return Story screens is undecided.** The presence matrix has no row for them (digest §2.5). State: stands beside, no bubble, no pressure, or speaks one line.
- **Happi never conveys disappointment, never implies debt, withdraws when the user struggles** (SCENE Part 9). §6.1 covers "mood never tied to Energy / Bamboo / absence" but not this positive rule.
- **Celebration cap.** Celebrating (low) ≤1 per 7 days, 12-unit lift (SOUL3:14). The PRD's `proud` pose after every catch (UJ-2) is Quiet pride, so it is probably fine, but the reward screens (Discovery card, milestone) need the cap.
- **Frozen form and gear.** SOUL3:8, :29: ≤4 fills, identifiable at 32×32, no costume variants. 35 Items with their own hex fills break the ≤4-fill rule. The PRD flags only Colour (§4.4 note). State that Items are an explicit owner-rule override of SOUL3, with the 32×32 silhouette test as a gate.
- **Explain currencies once, at the moment each first moves** (TEAR D8; PRD never explains Bamboo, and it shows a Bamboo chip beside an Energy card). Finch's top complaint is unexplained energy and stones (TEAR Part 4/6, DB). SM-5 tests "explain how Bamboo is earned", but no design moment teaches it.

### 4.4 Absence and return
- **The 3 / 7 / 14 / 30-day ladder** (SCENE Part 5; `winback-copy.md`): Happi resting, "Good to see you." plus optional recall ("Last time you practised: …"), pushes auto-pause, one push at day 14 ("New week. Happi's here whenever you are."), one at day 30. PRD §11 OQ-12 mentions only notification copy.
- **Rest Mode** (pick days, asks and reminders stop, SOS stays): see C2 for the Items problem. Add what the Den shows during Rest Mode.
- **Absence renders only as Resting, never thin, greyed, alone** (SCENE Part 11 anti-pattern 2). UJ-5 has Happi hop with both palms on return. Soften to the Resting pose, then Welcome.
- **No count of missed days; "N days of practice", never "streak", never consecutive language** (GROWTH:208-209). The PRD defines Days logged but gives no user-facing string.
- **Days-logged milestone surfaces** (7/15/30/50/100): the celebration, the Happi pose and the modal rule (SOUL4:11, only 7 and 15) are not designed. Only the Bamboo payment is stated.

### 4.5 Stages and growth visibility
- **Stage-up ceremony** (Finch "Woohoo! Lee is now a Toddler!" with a colour pick, ADV:45; reveal beat sheet ≤900 ms, Soft haptic, Reduce Motion = settled frame, SCENE Part 8). PRD FR-21 says only "announced once, without a countdown".
- **Next stage shown, later stages as silhouettes** (TEAR D7, hatch H9). PRD has no stage strip or "Your panda" page in Wardrobe or Home. The four Little-panda Colours should show how they appear while locked (silhouette, no padlock, no "unlock").
- **Adventure count** is "growth" in the user's eyes (GROWTH:157) but no surface shows it after onboarding.

---

## 5. Addendum §H register: accuracy against the sources

| # | Row | Accurate? | Notes |
|---|---|---|---|
| 1 | Legacy coins/gems/XP/streak vs Bamboo; master PRD "Gem Cosmetics" | **Yes** | Verified: `src/types/rewards.ts`, `xp.ts`, `src/screens/RewardsShopScreen/` exist. MASTER names "Gem". |
| 2 | soul/02–04 reject coins/XP/shop; soul 03 freezes form; "owner rule overrides" | **Overstated** | GROWTH:3 explicitly overrides only ENG rows 12, 14, 17, 19, 20, 22 and §6.4–6.6. The soul docs were never updated (SOUL2:666, 785; SOUL4:11, 105, 231; SOUL3:8, 200). Reword to "owner rule is read here as covering soul/*; soul docs need an update". |
| 3 | Cloud vs panda | Yes | ENG:25 ruling 1. |
| 4 | Paywall in onboarding (3 docs) vs none in session 1 | Yes | |
| 5 | "Streak"/"LOCK IN" vs days logged | Yes, incomplete | Add SOUL4:11 (modal only at 7 and 15) vs GROWTH milestones 7/15/30/50/100. |
| 6 | "No energy meter" vs Energy | Yes, incomplete | ENG rule 1 (ENG:449). The repo's resolution is **copy-level** ("Your practice fills Happi's energy"; never "Happi needs", "help Happi"; TEAR T15, SPEC-H). Add the copy rule to the PRD. |
| 7 | Quick check-ins | **Imprecise** | See E6. |
| 8 | Hatch timing | Yes | GROWTH B3 Egg row and B5 are stale (GROWTH:199, 216). |
| 9 | Adventure return "bamboo or an item" | Yes, position wrong | See E7. The ADV floor ("bamboo plus postcard every return") is also missing from the PRD, which pays only Bamboo. |
| 10 | "Happi is waiting" | Yes | |

**Conflicts missing from the register (each exists in the sources and touches this PRD)**
1. Discovery term collision (C3).
2. Presence and absence zones vs FR-3 and FR-11 (C1, C2).
3. Home composition: Den + energy card + Today list vs FR-28 (C5).
4. Egg accent colour vs Colour presets (C4).
5. Frozen palette and ≤4 fills vs 35 Items (section 4.3).
6. Region names and practice-to-region mapping (D4).
7. Quest vs "pat Happi" (D5).
8. Seasonal sets at Grown panda vs Santa / Xmas sold at Cub (D10).
9. Trip length: ADV:218 still lists it as open, while GROWTH and the prototype use 30 minutes.
10. Hatch spec constraint "reuse `.agents/happi.js`" vs FR-1 retiring it (mild; the file is replaced in place, so the path survives).
11. Little Friends lab opens at Cub per GROWTH:202 vs phase 2.

---

## 6. Recommended edits to the PRD, in order

1. **FR-3 and FR-11 (C1, C2).** Safety. Reverse them to match SOUL3 absence zones.
2. **FR-24, UJ-2, addendum B pacing (E1, E2, E11).** Add the Energy/Bamboo phase switch and fix "Not today".
3. **Glossary + FR-33/34 + addendum H#9 (C3, E7).** Rename the wearable moment, or add a deviation row. Keep "Discovery" = like/dislike.
4. **Colour segment (C4).** Define the egg-colour-to-Colour mapping.
5. **FR-28 / §5.1 (C5).** Add energy card, Today list and send-off to Home.
6. **New "Deviations from GROWTH / ADV" table** (section 3 above), and soften line 15.
7. **Small fixes:** E3, E4, E5, E8, E9, E10, E12.
8. **Add voice and presence rules** (section 4.3): bubble caps, banned words, Happi's role on Wardrobe, Den and Return Story.
9. **Add missing register rows** (section 5).
10. **Decide:** Rest Mode display, the 3/7/14/30 return ladder, the stage-up ceremony, the identity-item set, the economy ceiling.

---

## 7. What the PRD gets right (do not change)

- Bamboo vs "points" naming resolved to Bamboo, with the user's word noted (OQ-3).
- Flat amounts per action, no effort scaling (Deci 1999).
- No loss, no decay, no streak, "Happi's mood never tied to Energy, Bamboo or absence", "Happi needs nothing" as a non-goal.
- Hatch-first (not hatch after first check-in).
- No paywall in session 1; premium undecided (OQ-4).
- No shop refresh or scarcity timers (D1), with the caveat on the −20% row.
- No Boost / Sip / Breath / Reframe reward buttons: this matches the "no wellness act wired to reward" intent (ADV:16).
- Try-before-buy, atomic purchases, neutral insufficient-funds copy, Shuffle limited to Owned items.
- The stage table and price bands.

---

## 8. Corrections to the prior digest (`extract-economy-docs.md`)

- Digest cited SCREENS:18 for "Happi idle in `content`". `screens.md` H12 says only "Idle in the den". The `content` pose is in `plan-hatch-onboarding.md` Design Notes (Home den). The conclusion is unchanged.
- Digest C8 and the PRD both describe ENG:474 correctly.
- Everything else I spot-checked (SOUL3:8/13/29/191/200, SOUL4:11/33/231, ENG:25/449/474/522/541, SOUL2:666/785, GROWTH line refs, legacy file existence) was accurate.
- New fact the digest did not record: `onboarding-hatch.html` already implements the ADV return (practice-to-region, reply chips, find, "Likes …" Discovery, "Postcard … 1 of 12 in the album"), so the PRD's Return Story diverges from a shipped mock, not just from a research doc.
