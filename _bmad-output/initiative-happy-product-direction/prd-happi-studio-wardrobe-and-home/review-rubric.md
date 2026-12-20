# PRD Quality Review — Happi Studio: Wardrobe, Den & Bamboo

## Overall verdict
Adequate, close to strong. The thesis is specific (a Finch-style loop with no streak, no loss and no scarcity), the guardrails are concrete, scope is unusually honest, and the addendum's conflict register is real work. Three things put it at risk before it feeds UX and architecture. FR-24 restates the economy spec incorrectly and drops its two-phase day. SM-1 and SM-2 can be met by one tap on a free gift. The flagship Return Story (FR-33/FR-34) contradicts itself on whether it needs user input. Fix those, tighten the Open Questions, and it is ready to hand off.

Checked against the repo: the 14 pages that load `happi.js`, the `calm` reference in `timeline-story.html`, the existence of the referenced files, sell-back at half price (in the economy spec), and the Little panda / Young panda thresholds all hold. The economy spec's earn table does not (see Decision-readiness).

## Decision-readiness — adequate
Decisions are stated as decisions. Examples: no Bamboo for Boop/Pet (FR-10), Shuffle across owned Items only (FR-18), no Boost buttons (FR-37), no sixth tab (FR-28). Real tensions get `[NOTE FOR PM]` callouts: whole-coat Colours vs the frozen-form soul doc (§4.4), portrait recomposition (FR-31), keepsake art (§9.2). The Conflict register in Addendum H shows which source won each conflict.

It is weaker in two places. The PRD claims authority it then overrides. §0 says "that spec wins on any conflict", yet FR-19 (daily −20% picks instead of the spec's paid refresh and rotation) and FR-26 (a daily cap the spec lacks) knowingly deviate. The Open Questions list is long but not actionable: no owner, no "blocks FR-x", and some are not questions.

### Findings
- **[high]** FR-24 and UJ-2 drop the economy spec's phase switch and mis-state one amount (FR-24, UJ-2). The spec's earn table (`mascot-growth-and-economy.md` §A2, §B2) pays Energy for practice before the Adventure and Bamboo only after it returns, via "phase 1 → energy, phase 2 → bamboo". FR-24 lists "check-in 5, catch a thought 10 … 'Not today' 5" as if universal. In the spec, "Not today" is 5 Energy and 0 Bamboo. UJ-2 puts Dev "Mid-afternoon" with an immediate "+10 Bamboo" and never says the Adventure has already returned. A builder will implement "every catch pays Bamboo". *Fix:* add a Phase 1 (Energy) / Phase 2 (Bamboo) column to FR-24 and correct "Not today" to 0 Bamboo. State in UJ-2's entry state that the Adventure has returned. Add one line to UJ-1 and UJ-5 saying first-phase practice earns Energy.
- **[medium]** "Spec wins" is contradicted by FR-19 and FR-26 (§0, FR-19, FR-26, OQ-6, OQ-9). The deviations are tagged `[ASSUMPTION]`, but §0's precedence rule says the opposite. *Fix:* rewrite §0 to "the economy spec wins except where this PRD lists a deviation: FR-19, FR-26, FR-25", and mirror that list in Addendum H.
- **[medium]** Open Questions are not decision-ready (§11). None names an owner or the FRs it blocks. OQ-1 ("Home = Den, not meadow?") underlies §4.6, §4.7 and eleven FRs, yet it is a plain question, not an `[ASSUMPTION]`, and is absent from §12. OQ-3 ("Points" naming) and OQ-6 restate positions the PRD has already taken. OQ-7, OQ-10 and OQ-12 are deferrals or actions on other documents. OQ-9 bundles two unrelated questions. *Fix:* give each OQ "Decider / Blocks / Default if unanswered". Move OQ-1 into §12 as an assumption. Split OQ-9. Move OQ-12 to a follow-up list.
- **[medium]** Today's picks reintroduces a rotation cue (FR-19). A date-seeded set of 4 Items at −20% that changes daily works as a daily sale even without countdown copy, which brushes against §6.1 "no urgency". The text "All Items remain buyable at all times at full price" also contradicts the picks being discounted. *Fix:* reword to "…at list price; Today's picks are 20% off". Add a `[NOTE FOR PM]` that a daily-changing discount is itself a scarcity signal. Offer a static alternative, such as a permanent "Starter picks" row, as the fallback.
- **[low]** The FR-26 cap's cost to distressed users is not weighed. The only rationale is fabricated entries. A user logging many genuine thoughts in a bad hour gets "Logged." and 0 Bamboo. *Fix:* add one sentence naming this trade-off and why it is accepted. Note that "default 3" implies a config that §6.4 never defines.

## Substance over theater — strong
There are four personas and each drives a decision: Maya drives the gift (FR-25) and try-before-buy, Dev drives the cap and no-nag copy, Priya drives time-of-day and decor, Sam drives no-loss and return softness. Maya appears twice, which is fine. No innovation theater. NFRs carry numbers: ≥ 50 fps, ≥ 3:1 contrast, 44 px targets, ≤ 600 ms. The Vision cannot be swapped into another PRD ("the same flat, front-facing mascot for everyone", "a warm Den and an unchanged closet").

### Findings
- **[low]** The Vision's "ownership and care are the strongest soft retention mechanics in this category (Finch)" is an unsourced superlative (§1). *Fix:* cite `finch-onboarding-teardown.md` or soften to "a proven".

## Strategic coherence — adequate
The arc holds: practice, then Bamboo, then dress Happi and furnish the Den, then see it everywhere, with Return Story Discoveries as the payoff. The MVP is an experience-kind scope, and the deferrals follow the thesis (Little Friends blocked on counters, Travel beyond the Bamboo Trail gated by Stage). Counter-metrics SM-C1 to SM-C3 each pair with a primary, which is rare and good. The weakness is in what the metrics prove and in the steady state of the Return Story.

### Findings
- **[high]** SM-1 and SM-2 are met by equipping the free gift (§10). SM-1 is "≥ 50% of hatched users buy **or equip** an Item within 48 h", and FR-25 hands every user a Beanie at hatch. SM-2 is "≥ 60% … ≥ 1 Item equipped on Day 3", which one tap on that Beanie satisfies. Neither measures whether the Wardrobe loop took hold. *Fix:* SM-1 becomes "first **purchase** (excluding the gifted Beanie) within 7 days". SM-2 becomes "≥ 1 non-gift Item equipped on Day 3".
- **[medium]** Four of the five primary and secondary metrics are unmeasurable in the stated MVP (§10, §6.2, §5.3). The MVP is a `localStorage` HTML mockup and the real-app port is out of scope. No FR defines analytics events. §6.2 only says no event may pair Item names with user identifiers. SM-3 is correlational: Wardrobe openers are likely to be more engaged anyway, and "controlling for onboarding completion" does not fix that. The counter-metrics have no tripwire values. *Fix:* label SM-1 to SM-4 and SM-C1 to SM-C3 "post-port". Add an FR or §6 line listing the events the port must emit. Add a threshold to each SM-C ("investigate if > X% or if it rises Y pts alongside SM-n").
- **[medium]** The Discovery payoff is front-loaded and then dries up (FR-33 to FR-36, §0, UJ-3). FR-34 gives each region 3 Discovery moments at 35/70/100%, each granting an Item "once, ever". Read literally, the first return hands over all three Bamboo Trail Items. UJ-3 only shows the first beat. Sakura Summit is locked until 25 Adventures, so returns 2 to 24 are a ≤ 15 s walk with no find. §0 sells the Return Story as one that "pays out in wearable Discoveries". It also hands out free Items worth several hundred Bamboo on day 3. *Fix:* state the cadence explicitly: one Discovery per return, in order. Add a `[NOTE FOR PM]` on what the walk offers on returns without a find, and what "locked preview" shows (FR-36).
- **[low]** The gap thresholds disagree across the document: 3+ days (FR-30), 7+ (SM-4), 14+ (SM-C3), and Sam's 9 days (UJ-5). SM-4's target (median ≥ 1 action) is also near-trivial. *Fix:* use one gap definition, or say why they differ.

## Done-ness clarity — adequate
About 21 of 39 FRs carry an explicit "Consequences (testable)" block, and many are good: FR-15 (charged once, atomic), FR-18 (Shuffle with only the Beanie owned), FR-29 (four named time slots, live tracking), FR-31 (390×844, ≥ 420 px). The rest are mostly self-testable statements. A few are adjectival, and one core flow contradicts itself.

### Findings
- **[high]** FR-33 and FR-34 cannot both be satisfied. FR-33's consequence is "The story completes with no user input", and it must last ≤ 15 s. FR-34's Discovery card "offers 'Wear it' and 'Keep'", and UJ-3 has Maya tap *Keep it*. Three cards that wait for taps break the first constraint (and probably the time cap), and "Skip" lands on the next card. *Fix:* choose one. Either cards auto-resolve to Keep after ~3 s and the story completes untouched, or the timer and "no input" language are scoped to the walk and exclude the cards.
- **[medium]** FR-14, FR-16, FR-20 and FR-9 overlap or leave gaps (§4.3, §4.2). FR-14 says "Tapping any Item previews it", but FR-16 says "Tapping an Owned Item toggles it in its Slot". UJ-1 treats an owned tap as equip and an unowned tap as preview. FR-20 shows undiscovered Discovery Items as a silhouette, so it is unclear whether FR-14's try-on applies to them. FR-9 auto-faces on "Equipping a Back Item", but the common case is previewing an unowned Back Item. *Fix:* in FR-14 say "any unowned buyable Item"; owned Items follow FR-16. Say Discovery-only Items are not previewable. In FR-9 say "previewing or equipping".
- **[medium]** Several FRs are untestable as written, and about 18 have no consequences block. FR-7 ("use Happy's design tokens") has no token list. FR-30 ends "never depends on absence in a way that reads as a loss". FR-35 requires "gentle CBT framing" and no "comparative language". FR-5 says "web fonts beyond the existing tokens". FR-39 has no consequences. FR-23, FR-25, FR-26 and FR-12 are testable but unlabelled. *Fix:* for FR-30 list the banned patterns (counts of missed days, "welcome back" variants, lost-item copy). For FR-35 add a word-list check. For FR-7 name the tokens or drop the FR.
- **[medium]** FR-22's predicted failure can be settled now. By Addendum C's own values, Snowpuff patch `#8FA4B8` on fur `#FFFFFF` is about 2.6:1 by my calculation, below the FR's 3:1. The "may fail; verify during build" assumption is already answered. The check also covers 8 presets against up to 12 wall palettes. *Fix:* darken the Snowpuff patch (target ≤ `#6F8499`) or cut Snowpuff, and record the computed ratios in Addendum C.
- **[low]** Fuzzy numbers and undefined states. FR-9 uses "~115°" and an unspecified "¾-front". FR-30 names the Charging, Ready and Back states without describing them. Only Away is described, and it appears in the PRD only in FR-30 and UJ-3. *Fix:* give the yaw values and one line per state.
- **[low]** FR-3 scopes "Rest Mode" as a screen (§4.1). In the spec Rest Mode is a multi-day pause, so a literal reading strips Items from Home for days, which looks like loss. *Fix:* limit FR-3 to SOS and crisis surfaces, or say Rest Mode only changes asks and reminders.

## Scope honesty — strong
Non-Goals (§8) and Out of Scope (§9.2) do real work: Boost buttons, pet-sim, real-money currency and gacha are each named. `[NOTE FOR PM]` calls sit at deferrals (keepsake art, Breathing Pacer). The Studio's 12 ideas each get a disposition in Addendum G. Open-item density is 27: 10 inline `[ASSUMPTION]`, 5 `[NOTE FOR PM]` and 12 Open Questions. That is acceptable for a mockup, but heavy if the "launch-grade consumer feature" framing in §12 is taken literally (see Shape fit).

### Findings
- **[low]** Some invented thresholds carry no assumption tag: FR-13's 45% height, FR-31's 420 px, FR-33's ≤ 15 s, and FR-34's 35/70/100% beats. Addendum B opens with "everything priced or mapped here is a PM proposal", but the PRD body does not. *Fix:* group them under one tagged "first-cut layout/timing numbers" assumption in §12.

## Downstream usability — adequate
IDs are clean and every cross-reference resolves (see Mechanical notes), and each UJ has a named protagonist. UX and architecture will trip on the Glossary gaps, on a broken Feature to Journey trace, and on one term that means two things.

### Findings
- **[medium]** The "Realizes UJ-n" links are wrong or missing in several places. §4.4 Colour says "Realizes UJ-1", but UJ-1 has no Colour step. §4.9 Little Friends says "Realizes UJ-2", which never mentions one. §4.2 Presence cites UJ-2, which has no Spin, Boop or gaze. FR-1 cites UJ-2. No journey covers sell-back (FR-17), Looks/Shuffle (FR-18), Today's picks (FR-19), Colour (FR-21/22), or Boop/Pet/Gaze (FR-10/11). *Fix:* re-point each link to a UJ that actually exercises the feature. Add a short UJ-6 ("Dev tries a Look", covering Colour, a Look and sell-back) or accept those features as journey-less and mark them so.
- **[medium]** Glossary drift and gaps break the "no synonyms" promise. The Glossary says "Used verbatim by every FR, UJ, and SM", but:
  - "Closet" is used for Owned Items and state in Vision ("unchanged closet"), UJ-1 ("in her closet"), FR-2 ("Closet state") and §5.2. It is not defined, and the Glossary says the shop is the **Wardrobe**.
  - "Shop" stands in for Wardrobe or Den in UJ-4 ("Den shop segment"), SM-C1 ("Shop-only sessions"), and OQ-6.
  - "Wardrobe" is both the screen and its Items segment, and "Den" is both the room and a segment. FR-13 and UJ-4 depend on context to tell them apart.
  - "Studio" appears about 15 times to mean the source demo page, is undefined, and collides with the working title "Happi Studio".
  - Also undefined: "Rest Mode", "Travel", "region", "Souvenir", "keepsake Item", "Today's picks", "reward".
  - "Trips" (FR-34) stands in for Adventures.
  - "Owned" is defined only for Items but used for Colour ("Classic (owned)") and Den decor (FR-32 sell-back).
  - **Bamboo** is clean: "points" appears only in the Glossary's own shorthand note and OQ-3, and "coins/gems" only as legacy code names in OQ-8 and Addendum H.
  *Fix:* add "Closet = the user's Owned Items and equipped set (storage name only)", define Studio/Region/Rest Mode/Travel/Today's picks, replace "trips" with "Adventures", and replace "shop" with "Wardrobe" or "Den segment".
- **[medium]** "Discovery" collides with the Adventure spec (Glossary, FR-34). `adventure-design.md` defines a Discovery as a like or dislike about Happi ("{name} likes rain sounds"). This PRD redefines it as a wearable Item find. The PRD also drops the spec's reply and postcard steps in the Return Story and mentions only souvenirs (OQ-10). *Fix:* rename the PRD's term (for example "Find") or add the collision to Addendum H. State explicitly that the reply and postcard steps are out of v1.

## Shape fit — adequate
A consumer product with an emotional core: UJs with named protagonists are load-bearing, and the PRD has them. Brownfield references are accurate (verified above). The weaker fit is a mix of product requirements and mockup engineering.

### Findings
- **[medium]** Stakes and layer are blurred. The header says "HTML mockup first; real-app port is a follow-up", but §12 states "Stakes treated as a launch-grade consumer feature". FR-1 (retire `happi.js`), FR-5 (Tailwind CDN), FR-7 (Studio tokens), FR-6's rAF-figure count, §5.2's `localStorage` prefix and Addendum F's file layout are mockup-build instructions, not product requirements. They will land in the architecture hand-off as if they were product constraints. *Fix:* split §4.1 into "Product requirements" and "Mockup build constraints", or move FR-1, FR-5, FR-7 and §5.2 to the addendum. State the stakes once in §0 and drop the "(Fast path)" process jargon.
- **[low]** There is no priority ordering within §9.1. All of the 39 FRs are "in scope" with no must/should/could split, though the document is meant for a mockup. *Fix:* mark which FRs form the minimum loop (FR-2, 12 to 16, 23 to 25, 28 to 29, 33) and which are polish.

## Mechanical notes
- **ID continuity:** FR-1 to FR-39 are sequential and unique. UJ-1 to UJ-5, SM-1 to SM-5 and SM-C1 to SM-C3 are contiguous.
- **Cross-references:** FR-3, FR-4, FR-5, FR-6, FR-8, FR-26 and FR-38 resolve. Every SM "Validates FR-x" resolves. SM-3 → FR-24 is a stretch, since FR-24 is the earn rule, not the Wardrobe-open behaviour.
- **Section references:** "§11 OQ-2/4/5/7/8/11" map correctly to the numbered list, but the Open Questions are numbered "1." to "12." with no "OQ-" label. Add labels or write "§11 #n".
- **Assumptions Index roundtrip:**
  - Inline `[ASSUMPTION]` tags in FR-3, 6, 19, 22, 25, 26, 30, 39, §6.3 and §10 are all indexed.
  - Index entries with no inline tag: **§0** (the "launch-grade… Fast path" line does not appear in §0 at all) and **FR-36** (the 25-Adventure threshold is in the Index, but FR-36's text has no tag).
  - The §4.4 Index entry corresponds to a `[NOTE FOR PM]`, not an `[ASSUMPTION]`.
  - OQ-1 is an assumption sitting only in §11.
- **Counts check out:** the catalog has 35 Items (8 + 6 + 6 + 6 + 6 + 3), of which 6 are Discovery-only and 29 buyable. There are 8 Colours (1 + 3 + 4) and 6 Preset Looks. The Den has 4 + 3 + 3 + 3 + 1 options with 4 free starter pieces. The 22 shipped Poses plus `walk` make 23. The 5 Little Friends match between the PRD and Addendum E.
- **Prices in the UJs match the catalog:** Round Specs 90, Wizard 160, Overalls 140, Fireplace 400, Sweater 120. UJ-1's balance math (100 − 90 = 10) holds. UJ-1 says "Wizard Hat", but the catalog name is "Wizard".
- **Pacing mismatch:** UJ-4's "420 Bamboo across a week" is double Addendum B's own ~30/day pacing (about 210 a week, plus the 100 gift).
- **Journey wording:**
  - UJ-3's climax "Happi shows up in the Den wearing nothing new yet" is a weak climax, because the Keep path never wears the find.
  - FR-11 says Happi "nods on save", but UJ-2 has the `proud` Pose.
  - UJ-4's "sunset/night palette" at 9 pm falls in FR-29's Night slot (21–06).
- **Spelling:** the Glossary term is consistently "Colour", with no "Color" anywhere. The document mixes British and American otherwise: "behaviour" (FR-11, about 3 uses) and "randomised" (§1, §6.1, ×2) against "behavior" (FR-1 ×2, §5.3) and "behavioral" (§0), "optimize" (§10 counter-metrics header), "catalog" (×3), and "Realizes" (×11), where "Realises" would be the British spelling. Pick one.
- **Case drift:** "yaw" and "Yaw", "pose" and "Pose" (UJ-2, UJ-5 use lowercase), "runtime" and "Runtime" (Vision, §0).
- **Brownfield:** no standalone account page exists under `.agents/`. §5.1 lists "Account | Modified" and FR-2 names Account, so confirm where it lives.
