---
title: "Product Requirements Document: Happi 360° — Wardrobe, Den & Bamboo"
status: final
created: "2026-11-28"
updated: "2026-11-28"
---

# PRD: Happi 360° — Wardrobe, Den & Bamboo
*Working title — confirm. Integrates the "Happi 360° 2.5D Studio" drop-in runtime into Happy. The HTML mockup is built; the real-app port is a follow-up.*

## 0. Document Purpose

This PRD defines what the Happi 360° runtime becomes inside Happy: a mascot engine that turns all the way round and wears Items the user buys with Bamboo, a 2.5D Den that replaces the Home scene, and an Adventure Return Story that ends in a wearable Find. It is written for the PM, the UX designer (next: `bmad-ux`), the architect (`bmad-architecture`), and whoever builds the HTML mockup in `.agents/*.html` — which now exists; §5.4 maps requirements to files.

**Stakes and layer.** Treated as a launch-grade consumer feature specified at product level; the mockup proves behavior, the port is a separate decision. Requirements that only constrain the mockup build are grouped under "Mockup build constraints" in §4.1 and are not product requirements. `[ASSUMPTION: stakes calibration — the user delegated detail to PM judgment.]`

**Precedence.** The economy spec (`docs/research/mascot-growth-and-economy.md`: Energy, Bamboo, stages, no-guilt rules) wins on any conflict, **except** the three deviations this PRD makes on purpose and flags: FR-19 (no paid refresh or rotation), FR-25 (hatchday gift), FR-26 (daily payout cap). Related: the Adventure model (`docs/research/adventure-design.md`), the hatch flow (`spec-hatch-onboarding`), the Finch teardown. Vocabulary is anchored in the Glossary (§3); FRs are numbered globally; every inferred decision carries an inline `[ASSUMPTION]` and is indexed in §12. Reference depth — runtime API digest, full catalog with prices, conflict register, idea dispositions, build notes — lives in `addendum.md`.

**Source artifact:** `happi_360_2_5d_studio_drop_in_runtime (3).html` (sha256 in addendum). It holds two different things: a **runtime** (`window.Happi`, ~99 KB, mascot only) and a **Studio demo** (rooms, parallax worlds, expeditions, time of day, petting, gaze; ~104 KB). Only the runtime is reusable as-is; the Studio demo is a behavioral reference we port.

## 1. Vision

Happi is the face of Happy, but today it is the same flat, front-facing mascot for everyone. The 360° runtime makes Happi *someone's*: it turns all the way round, wears things the user chose, lives in a room the user arranged, and walks through places when it goes on Adventures. The user's own practice — a check-in, a caught thought, a finished exercise — is what pays for all of it.

This is the Finch loop, tuned for a mental-health product: do a small, honest piece of CBT practice, fill Happi's Energy, send Happi exploring, and when it returns, practice earns Bamboo to spend on dressing Happi and furnishing the Den, with that work reflected on every screen. The loop must never become the reason to open the app. Bamboo is a thank-you for practice, not a lever on the user: no streak to lose, no mood meter that punishes absence, no scarcity timers, no randomized purchases. A person who disappears for nine days returns to a warm Den and an unchanged closet.

Why it matters: ownership and care are a proven retention mechanic in this category (see `finch-onboarding-teardown.md`), and the runtime gives us something Finch's static bird cannot — a fully rotatable, outfit-aware mascot that looks identical to our shipping art at the front view. It also turns the Home screen from a status page into a place.

## 2. Target User

### 2.1 Jobs To Be Done
- **Emotional:** "When I've done something hard, let me feel it landed somewhere warm — not just a checkmark."
- **Emotional:** "Let me care for something small that never guilt-trips me when I'm having a bad week."
- **Functional:** "Give me a reason to do one more small practice today that I choose, not one I'm pushed into."
- **Expressive:** "Let me make Happi look like mine." (Identity and ownership, not status.)
- **Contextual:** "When I open the app tired at 11 pm, let the room feel like night, not like a dashboard."

### 2.2 Non-Users (v1)
- People in acute crisis — SOS and crisis surfaces show no Happi at all (FR-3).
- Under-18s. The economy assumes an adult audience (inherited from `soul/00-status.md` and the scene-system brief).
- Collectors seeking scarcity, rarity tiers, or trading. Nothing here is rare, timed, or tradable.

### 2.3 Key User Journeys

- **UJ-1. Maya spends her hatchday gift.**
  - **Persona + context:** Maya, 26, product designer, anxious in the evenings, just finished the hatch onboarding.
  - **Entry state:** Happi hatched; Home Den visible; 100 Bamboo and a free Beanie in her closet; Stage: Cub; Energy 5 of 15 from her first check-in.
  - **Path:** Home Den → taps the hanger → Wardrobe opens with Happi large → drags to spin Happi 360° → taps *Wizard Hat* to try it on (160 Bamboo; she has 100, so Buy is disabled, nothing is lost) → taps her free *Beanie* to wear it → switches to Face, taps *Round Specs* (90) → Buy sheet → confirms → Specs appear on Happi → back to Home.
  - **Climax:** Home shows Happi wearing the Beanie and Specs in the Den, with no flash of a bare Happi. The balance chip reads 10.
  - **Resolution:** Maya learns from the ledger sheet how Bamboo works: practice fills Energy; once Happi is back from an Adventure, practice earns Bamboo.
  - **Edge case:** she taps Buy twice fast; she is charged once.

- **UJ-2. Dev's thought catch pays out.**
  - **Persona + context:** Dev, 31, skeptical backend engineer, 9 days logged, dislikes gamification that nags.
  - **Entry state:** Mid-afternoon; today's Adventure has already returned (Phase 2 of the day); Happi wears Dev's Hoodie on the exercise screens.
  - **Path:** opens Thought Catcher → logs a thought → saves → a quiet "+10 Bamboo" chip counts up → he closes the app.
  - **Climax:** the reward is small, immediate, and optional. No interstitial, no "keep going!" prompt.
  - **Resolution:** on the weekend he opens the Wardrobe on purpose and buys Overalls.
  - **Edge case:** his fourth catch of the day saves normally and shows "Logged." with no Bamboo (daily payout cap, FR-26) — no scolding copy.

- **UJ-3. Maya's Happi comes home from the Bamboo Trail.**
  - **Persona + context:** Maya, day 2, Stage: Cub; her first Adventure has returned.
  - **Entry state:** the Den shows the Away state (Happi absent, empty seat, pinned note, door ajar); the 30-minute Adventure has finished and the card reads "Happi is back with a story."
  - **Path:** opens Home → *Hear the story* → Happi walks the Bamboo Trail in parallax with two gentle caption beats → the walk ends on a Find card: "Found a Froggy Bucket Hat!" with "+24 Bamboo for the trip" → she taps *Wear it*.
  - **Climax:** the story closes and Happi is back in the Den wearing the Froggy Bucket Hat.
  - **Resolution:** the Home card now says practice earns Bamboo; next place, Sakura Summit, is shown as coming after 10 Adventures.
  - **Edge case:** reduced motion is on — the walk is skipped and she lands directly on the Find card (FR-38).

- **UJ-4. Priya furnishes the Den after a night shift.**
  - **Persona + context:** Priya, 34, nurse, opens the app around 7 am and 9 pm; a daily user (the economy spec puts such a user near 500 Bamboo by Day 7).
  - **Entry state:** about 460 Bamboo after her first week; starter Den.
  - **Path:** Wardrobe → *Den* segment → Right → *Fireplace* (400) → sees it live in the room → Lights → tries *Fairy Lights* → buys the Fireplace.
  - **Climax:** at 9 pm the same room is lit in the Night palette; the window shows stars; Happi's home Pose is the lantern `evening` Pose.
  - **Resolution:** the Den is the first thing she wants to see on opening the app.
  - **Edge case:** she tries the Tea Desk first, changes her mind, backs out — nothing is spent or changed.

- **UJ-5. Sam comes back after nine days.**
  - **Persona + context:** Sam, 29, had a bad stretch and stopped using the app.
  - **Entry state:** last session 9 days ago; balance 240; Happi wears the Sweater.
  - **Path:** opens the app → the Den in the current time-of-day light → Happi plays the `welcome` Pose (hop, both palms) → nothing else changes.
  - **Climax:** no "you missed", no lost anything, no streak copy. The first sentence he sees is the standard "Good to see you."
  - **Resolution:** he does a one-minute check-in because nothing made him feel behind.
  - **Edge case:** he opens the Wardrobe first — balance, Items, and Looks are exactly as left.

- **UJ-6. Dev tries a Look and a Coat.**
  - **Persona + context:** Dev again, on a Saturday, no practice planned.
  - **Entry state:** Hoodie owned; 310 Bamboo; Overalls owned but unworn.
  - **Path:** Wardrobe → taps the *Astro* Look → the Hoodie goes on, unowned pieces appear on Happi marked as not bought → he buys *Star Shades* from the Look card and saves the result as a My Look → Colour segment → tries the *Matcha* Coat (150) and keeps looking → sells the unworn Overalls for half price.
  - **Climax:** he leaves with Happi in a Look he made, and a balance that went up as well as down.
  - **Resolution:** nothing he did required a practice; none of it earned anything either.
  - **Edge case:** he taps the Fairy Look; its Crown and Wings show "Found on Sakura Summit" instead of a price and cannot be tried on.

## 3. Glossary

*Used verbatim by every FR, UJ, and SM. No synonyms elsewhere. "Colour" is the product spelling; prose is American English.*

- **Happi** — the panda mascot; the *app* is "Happy". One Happi per user. Rendered by the **Happi Runtime**.
- **Happi Runtime** — the single mascot engine (`window.Happi`) that draws Happi at any Yaw, Pose, Item set, and Colour.
- **Studio demo** — the demo page inside the supplied source file (rooms, parallax, expeditions). A behavioral reference, never shipped as is.
- **Yaw** — Happi's horizontal rotation, 0–360°; 0 = front, 90 = profile right, 180 = back (tail), 270 = profile left.
- **Spin** — the user rotating Happi (drag, buttons, snaps, keys).
- **Pose** — a named Happi stance/animation (e.g. `wave`, `catch`, `evening`). 23 in the Runtime: the 22 shipped plus `walk`. `rest` is reserved for Rest Mode and absence.
- **Den** — Happi's room; the Home hero. Five **Den Slots**: Wall, Left, Right, Rug, Lights.
- **Item** — a wearable. Six **Slots**: Hat, Face, Neck, Outfit, Back, Shoes. One Item per Slot. (Runtime slot `glasses` = Face.)
- **Owned** — bought, found, or gifted. Applies to Items, Coats, and Den pieces; only Owned things can be worn or placed.
- **Closet** — the user's Owned Items and what is currently worn. Used for the storage name and the persistent set only; the shop is the Wardrobe.
- **Look** — a named set of Items across Slots. **Preset Looks** ship with the app (6); **My Looks** are saved by the user (up to 3). Browsing a Look only previews it on Happi; **Wear this Look** then replaces the worn set with the Look's Owned pieces.
- **Colour** — what recolours Happi: a free **Heart** (chest color; five choices, the first picked by the hatch egg) or a bought **Coat** (a whole-coat preset: patch, fur, and heart together; 7 beyond free Classic). Items never recolour.
- **Bamboo** — the spendable currency earned from practice. *(User shorthand: "points".)*
- **Energy** — the non-spendable fuel that starts an Adventure. Defined in the economy spec; not changed here.
- **Phase 1 / Phase 2** — the two halves of a practice day in the spec: before an Adventure returns, practice pays Energy; after, it pays Bamboo.
- **Wardrobe** — the shop screen, reached from Home, with three segments: **Items**, **Den**, **Colour**. *(The Travel shop is out of v1.)*
- **Today's picks** — a row of four Items at 20% off, seeded by the date.
- **Adventure** — Happi's timed trip, defined in the Adventure spec (30 minutes). The Runtime's "expedition" is retired as a term.
- **Region** — a place Happi explores, one scene of 10 Adventures: **Bamboo Trail** (Adventures 1-10, free, first) and **Sakura Summit** (11-20, opens by itself after 10 Adventures once seeded). More scenes are added over time.
- **Travel** — the spec's shop for unlocking Regions; out of v1 beyond the Bamboo Trail.
- **Return Story** — the short skippable walk through a Region, played when an Adventure comes back.
- **Find** — the Item Happi brings home from a Return Story. *(The spec's separate "Discovery" — a like or dislike about Happi — is not built here.)*
- **Den states** — **Charging** (Energy filling), **Ready** (Energy full), **Away** (on an Adventure), **Back** (returned, story waiting), **Returned** (story done, Phase 2).
- **Little Friend** — a small companion that follows Happi (Runtime "micropet"). 5 exist; phase 2.
- **Stage** — Happi's growth step: **Cub** (0 Adventures), **Little panda** (7), **Young panda** (25), **Grown panda** (67). Inherited.
- **Boop** — tap on Happi. **Pet** — rubbing a finger across Happi's head.
- **Days logged** — count of days with practice; never resets; never called a "streak".
- **Rest Mode** — the spec's multi-day pause: asks and reminders stop, Happi rests, Items and Den stay as they are, SOS stays available.

## 4. Features

### 4.1 One Happi, Everywhere
**Description:** The Happi Runtime replaces the legacy `happi.js` rig on every mockup page. The Runtime is a superset (same `window.Happi` contract; its front view is a verbatim copy of our shipping art), so pages that already say `<div class="happi" data-pose="wave">` keep working while gaining Yaw, Items, and Colour. Whatever the user has equipped appears on every Happi they see, because the mascot is theirs, not the screen's. Realizes UJ-1, UJ-2.

**Product requirements:**

#### FR-2: Closet state is global and persists
Worn Items, the active Colour, and the active Little Friend are stored once and applied to every Happi on mount. Realizes UJ-1, UJ-2.

**Consequences (testable):**
- Equipping an Item in the Wardrobe and navigating to Home, Exercises, Journal, Timeline, or the Account sheet shows it with no flash of a bare Happi.
- With storage cleared, Happi renders as bare Classic.
- A held-prop Pose (`catch`, `reframe`, `abc`, `act`, `ladder`, `evening`) shows the prop and a Hat, Outfit, or Back Item together with no visible overlap defect (checked on all 6 Poses × all 6 Slots).

#### FR-3: Happi's absence zones
SOS and crisis surfaces show no Happi (it unmounts for the rest of that session). Rest Mode shows Happi in the `rest` Pose with Items and Den intact. `[ASSUMPTION: a Wizard Hat on a crisis screen is wrong; confirm with clinical/content lead.]` Realizes UJ-5.

**Consequences (testable):**
- No `.happi` exists in the DOM on SOS or crisis screens.
- Entering Rest Mode changes no Owned Item, worn Item, or Den piece.

#### FR-4: Reduced motion
When the OS requests reduced motion, Happi renders still, Spin works through buttons, snaps, and keys only, and nothing waits on an animation callback. Realizes UJ-3.

**Consequences (testable):**
- The Runtime's `walkTo`/`onArrive` never completes under reduced motion; no flow in this PRD depends on it.
- The Return Story skips to the Find card (FR-38).
- Den parallax, drifting motes, and bulb twinkle are off.

**Feature-specific NFRs:**
- `look()` is ignored during a Pose's hold window on 13 of the 23 Poses; the integration drives gaze with `Happi.nudge(el, 'gx'|'gy', …)` instead (FR-11).

**Mockup build constraints (not product requirements):**

#### FR-1: Single mascot engine
All mockup pages that render Happi use the Happi Runtime; the legacy `happi.js` rig implementation is retired and no mockup page runs it. Realizes UJ-2.

**Consequences (testable):**
- No mockup page loads two Happi engines.
- Every existing `.happi[data-pose]` element auto-mounts and plays the same Pose as before; the 22 shipped Poses at yaw 0 match the old output on `Happi.at()` reference frames within visual tolerance.
- The methods `set, replay, mount, at, weather, look, nudge, nod, stretch` keep their current behavior.
- Pose `calm`, referenced by `timeline-story.html` but never defined, is replaced during the swap (done: `content`).

#### FR-5: Offline, dependency-free pages
Mockup pages load with no network beyond the fonts already linked by the existing pages: no Tailwind CDN, no new web fonts.

**Consequences (testable):**
- Pages open from `file://` with the network disabled and render fully, falling back to system fonts.

#### FR-6: Performance budget
At most one animated Happi per screen; lists show static renders.

**Consequences (testable):**
- The Wardrobe screen with 35+ Item thumbnails runs exactly one requestAnimationFrame-driven figure (thumbnails are drawn once with `Happi.at()` and never mounted).
- Spin on a mid-tier phone browser shows no sustained frame drops (≥ 50 fps median over a 3 s drag). `[ASSUMPTION: threshold; the Runtime rebuilds Face and headphone markup every frame and has not been profiled on mobile.]`

#### FR-7: Happy tokens, not Studio tokens
Scenes and screens use Happy's design tokens (`--bg`, `--surface`, `--label*`, `--accent`, `--ink`, `--sep`, `--tint`, Nunito). The Studio page's cream `#F4F7F1`, Inter and JetBrains Mono are not adopted; the rig's ink `#252525` and heart lavender `#D3CDEB` are retained.

### 4.2 360° Presence
**Description:** What the runtime adds that Finch's static bird cannot. The user can turn Happi all the way round to see each Item from every side, and Happi reacts to touch on Home. Presence interactions are warm but never mechanical: nothing here earns Bamboo, counts, or caps. Realizes UJ-1, UJ-6.

**Functional Requirements:**

#### FR-8: Spin
In the Wardrobe the user can rotate Happi 360° by horizontal drag (with inertia), by ◀ ▶ buttons (45° steps), by an 8-angle snap strip (0/45/…/315), and by arrow keys (±15°).

**Consequences (testable):**
- Drag on Happi does not scroll the page (`touch-action: pan-y`).
- Every Spin action is reachable without dragging (buttons, snaps, keys).
- The angle name ("Front", "¾ Back right", "Profile left", …) is exposed as accessible text, announced politely on discrete moves only (not during a drag).

#### FR-9: Auto-face a Back Item
Trying on or equipping a Back Item turns Happi to 115° so the Item is visible, unless Happi is already side-on (|sin(yaw)| ≥ 0.25); other Slots leave the view unchanged.

**Consequences (testable):**
- The turn completes in ≤ 600 ms (520 ms built) and is instant under reduced motion.

#### FR-10: Boop and Pet
On Home, a Boop gives a squash (~0.6 s); a Pet — rubbing across the head — gives a happy cheek and a nod. Neither earns Bamboo, increments a visible counter, or has a daily limit. A focusable "Boop Happi" button gives keyboards and switches the same action. Realizes UJ-5.

#### FR-11: Gaze
On Home only, Happi's eyes follow the last touch or pointer position and settle back after ~2 s. Where a text composer is open (Thought Catcher, Journal entry) Happi steps aside as the soul docs require; gaze there is out of scope.

**Consequences (testable):**
- Eyes recenter on idle.
- Gaze works in every Pose (via `nudge`, because `look()` is blocked during Pose holds).

### 4.3 Wardrobe (Items)
**Description:** The Wardrobe is a full screen reached from Home. Happi stands large at the top; below are three segments (Items, Den, Colour). In Items there are Looks, a *Today's picks* row, Slot tabs (Hat, Face, Neck, Outfit, Back, Shoes), and an Item grid. Tapping an Item you do not own tries it on Happi before purchase — try-before-buy is the core of the loop. Realizes UJ-1, UJ-2, UJ-6.

**Functional Requirements:**

#### FR-12: Reach and leave
The Wardrobe opens from a hanger button on the Home Den; Back returns to Home with the Den state unchanged. Realizes UJ-1.

#### FR-13: Layout
The Happi stage occupies about half the screen height (≥ 45% of the viewport for the figure at 390×844); the Bamboo balance chip is always visible; the segment switcher (Items | Den | Colour) sits above the content.

#### FR-14: Try on
Tapping an unowned, buyable Item tries it on live Happi, marked "Trying on". Owned Items follow FR-16. Find-only Items cannot be tried on. Leaving the screen reverts Happi to the worn set.

**Consequences (testable):**
- Trying on never deducts Bamboo or changes the worn set or storage.

#### FR-15: Buy
Buy opens a sheet with the Item name, price, and balance after; confirming deducts Bamboo, marks the Item Owned, and equips it. Realizes UJ-1.

**Consequences (testable):**
- Insufficient Bamboo disables Buy and shows neutral text ("160 · you have 100") — no "not enough!" or confetti-shaming.
- Rapid double-tap charges once; purchases are atomic (balance and ownership change together or not at all).

#### FR-16: Equip and unequip
Tapping an Owned Item toggles it in its Slot; one Item per Slot; Slots are independent. Realizes UJ-1.

#### FR-17: Sell back
The user can sell a purchased Item for 50% of the price they paid, rounded down, after confirming (architecture AD-C11). Finds and gifts cannot be sold. A worn Item must be taken off first. Realizes UJ-6.

#### FR-18: Looks, Shuffle, Clear
The user can browse 6 Preset Looks as a preview on Happi (nothing is worn or saved by browsing; unowned buyable pieces are shown, not bought, with their prices on the Look card) and tap **Wear this Look** (the worn set becomes the Look's Owned pieces), save up to 3 My Looks, **Shuffle** (random pick across *Owned* Items only), and **Clear** all Slots. Realizes UJ-6.

**Consequences (testable):**
- Browsing a Look and backing out leaves the worn set unchanged.
- Shuffle never selects an unowned Item.
- With only the Beanie owned, Shuffle yields Beanie or empty.
- Find-only pieces of a Look show "Found on …" instead of a price and are not shown on Happi until found.

#### FR-19: Today's picks
A featured row of 4 buyable Items at 20% off, seeded by date. All other Items stay at list price and buyable at all times; no countdown, "last chance", or "only today" copy. `[ASSUMPTION: deviates from the economy spec's paid shop refresh (50 Bamboo) and scarcity rotation, which conflict with the repo's no-urgency rule; 35 Items is too few for rotation.]` `[NOTE FOR PM: a discount that changes daily is itself a mild scarcity signal. Fallback if user testing says so: a permanent "Starter picks" row.]`

#### FR-20: Item thumbnails and Find-only Items
Each Item tile shows a static Happi render (3/4 view, cropped to the Slot) wearing only that Item. Find-only Items show a silhouette and "Found on the Bamboo Trail" / "Found on Sakura Summit" until found.

**Notes:** Full catalog, Slot assignment, and prices are in the addendum (35 Items; 6 Find-only; prices 60–300 Bamboo to match the spec's range).

### 4.4 Colour
**Description:** The third Wardrobe segment recolours Happi. The Runtime's dye system is three CSS variables (patch, fur, heart), so this costs no extra art. Two layers: a free **Heart** row (five colors; the hatch egg's pick is the first choice, so a peach egg means a peach heart) and **Coats**, whole-coat presets sold for Bamboo. A Coat sets all three variables, including its own heart; picking a Heart returns Happi to the Classic coat with that heart. We sell presets only. Realizes UJ-6.

**Functional Requirements:**

#### FR-21: Heart and Coats
The Heart row offers 5 free colors (Lavender, Peach, Mint, Sky, Butter). The Coat grid offers Classic (owned) plus 7 Coats — Matcha, Cocoa, Sakura at Cub; Taro, Sunbear, Snowpuff, Red Panda at Little panda — at 150 Bamboo each (spec). Try-before-buy applies to Coats.

**Consequences (testable):**
- No custom color pickers are offered in v1.
- Coats not yet available show a silhouette and "At Little panda" — no padlock, no "unlock" wording, no countdown.

#### FR-22: Colour contrast
Every shipped Coat keeps Happi legible: patch against fur ≥ 3:1 (measured minimum 3.2:1, Snowpuff), and Happi's silhouette against the Den wall carried in every time slot by either the 3 px ink outline (Morning, Daytime, Sunset: ≥ 9:1) or the fur (Night: ≥ 9:1). A Coat that fails is cut. Patch against wall is *not* required: by day it measures 2.0–9.8:1, and at night about 1.0–3.2:1 for every Coat including Classic (dark patches on a dark wall), inherited from the Studio art. Ratios are in the addendum §C (Snowpuff's patch was darkened from `#8FA4B8`, 2.6:1, to `#7B93AB`, 3.2:1). `[NOTE FOR PM: dark ears and limbs on the Night wall are the weakest legibility spot and have not been looked at in a browser; OQ-9.]`

**Notes:** `[NOTE FOR PM: soul docs freeze Happi's form ("no costume variants, ≤ 4 fills") and the repo calls the accent the chest-heart. Whole-coat recolors (Red Panda, Sunbear) are a bigger identity change than a heart accent, and 35 Items break the ≤ 4-fills rule. This PRD treats both as an explicit owner-rule override of soul 03, gated by a 32×32 silhouette test. Fallback if refused: heart-only presets, no Coats (OQ-2).]`

### 4.5 Bamboo Economy
**Description:** Energy and Bamboo are earned by practice and spent in the Wardrobe. This feature adds *surfaces* for the economy that the spec already defines; it does not change earn rules except FR-25 and FR-26. Realizes UJ-1, UJ-2.

**Functional Requirements:**

#### FR-23: Balance and ledger
The Bamboo balance is visible on Home (chip) and in the Wardrobe. Tapping it opens a ledger sheet (event, amount, date) that also explains in two lines how Energy and Bamboo work. The ledger is stored locally and append-only (last 200 events). Realizes UJ-1.

#### FR-24: Earn rule
All earning goes through one rule, `awardForSave(rung, dayState)`: **Phase 1** (Energy still charging) practice pays Energy; **Phase 2** (the Adventure has returned) it pays Bamboo. Amounts are flat per action, never scaled by effort. A save shows a quiet count-up chip. Realizes UJ-1, UJ-2.

| Action | Phase 1: Energy | Phase 2: Bamboo |
|---|---|---|
| Check-in | 5 | 5 |
| Catch a thought | 10 | 10 |
| Full practice (reframe, exercise) | 20 | 20 |
| Calm minute | 5 | 5 |
| "Not today" | 5 | 0 |

Other Bamboo: Energy full +30; Adventure return 20, 27 or 34 (cycles by step); quest rewards (architecture AD-C19). Energy goal 15 for Adventures 1–8, 20 from the 9th.

**Consequences (testable):**
- No earn path outside `awardForSave`, the Adventure return, quest rewards, the hatchday gift, and selling.
- While Away or Ready, a practice pays nothing and says why in one line ("Logged. Happi is still exploring.", "Logged. Bamboo starts after Happi’s trip."). Once the trip time is up the server settles the return itself, so an unheard story never blocks pay. No scolding copy. Nothing shortens the trip.
- A save after a crisis phrase earns silently: no chip, no announcement.
- The first check-in of a day pays once; changing the answer does not pay again.
- Out of scope here (§9.2): daily quests, Practice of the Day (+15), weekly milestones, days-logged milestone payouts.

#### FR-25: Hatchday gift
On hatch the user receives 100 Bamboo and a free Beanie. `[ASSUMPTION: amounts; ensures the first Wardrobe visit can complete a purchase.]` Realizes UJ-1.

#### FR-26: Daily payout cap
In Phase 2 each earn type pays Bamboo up to 3 times per day (one constant in the store); beyond it the entry saves normally and shows "Logged." with 0 Bamboo. `[ASSUMPTION: the spec has no cap; without one, fabricated entries become profitable. Trade-off accepted: a user who logs many genuine thoughts in one bad hour stops earning after 3. Confirm numbers.]` Realizes UJ-2.

#### FR-27: No loss
The Bamboo balance never decreases except through the user's own purchase. No decay, no expiry, no effect from absence.

**Consequences (testable):**
- A balance recorded, then not opened for 30 days, is identical on return.

### 4.6 Home Den
**Description:** The Home hero scene becomes the Den: a lit 2.5D room with five Den Slots, an arched window that shows the real time of day, and Happi live in it. Beneath it float the Energy and Adventure card, then the Today list (check-in, "Catch a thought", one calm minute), then reflections. The camera sways subtly with the pointer, but the user never navigates the room. Realizes UJ-3, UJ-4, UJ-5.

**Functional Requirements:**

#### FR-28: Den hero
Home's hero is the Den with Happi live in it; the tab bar stays at five tabs (no sixth tab). The Wardrobe is reached by a hanger button in the scene header; the Bamboo balance chip sits beside it.

**Consequences (testable):**
- Existing Home deck content (mood check-in, Catch a thought, reflections, help row) is unchanged and still reachable by scroll.
- The `#count` chip (lifetime count + weekly ring) is not displaced.

#### FR-29: Time of day
The Den's light and sky follow the device clock in four slots — Morning 06–11, Daytime 11–17, Sunset 17–21, Night 21–06 — and Happi's home Pose follows: `wave`, `content`, `content`, `evening`. It does *not* auto-change Items. `rest` is not used.

**Consequences (testable):**
- The slot is evaluated on every open and re-checked every minute while open (the Studio's "Real Clock" only reads once).
- Items equipped stay equipped across slot changes.

#### FR-30: Den states
The Den shows the five Den states. **Charging:** Happi at home; Energy bar below. **Ready:** the card says Happi is ready; "Off you go". **Away:** the room gives way to the Bamboo Trail (the same World as the Return Story) with Happi walking it in profile, turning at each end of the path; the card shows the 30-minute clock and a track. Under reduced motion the trail is still, Happi standing. The bubble says "I’m out on the Bamboo Trail." even when the app is opened mid-trip. **Back:** Happi at home; "Hear the story". **Returned:** the card shows Adventures and Stage and that practice earns Bamboo. After a gap of 3+ days Happi plays `welcome` and says "Good to see you." `[ASSUMPTION: 3-day threshold.]`

**Consequences (testable):**
- No Den state or line of copy counts missed days, says "welcome back" beyond "Good to see you.", says "you missed", or refers to anything lost.
- The Away countdown is information about the trip, never a deadline for the user.
- Opening the app mid-trip shows the trail and the Away line from the first paint.
- The Check in and calm saves after a crisis match in onboarding pay quietly (no chip, no burst).

#### FR-31: Fit and composition
All five Den Slots and Happi are visible at 390 px width without horizontal scroll.

**Consequences (testable):**
- At 390×844 the hero is ≥ 420 px tall.
- Left and Right Slot furniture are both fully visible, and Happi is ≥ 190 px tall.
- `[NOTE FOR PM: the Studio art is 560×340 landscape; the build recomposes it into a 390×460 portrait box with per-slot rescaling (addendum §J). The geometry is verified by arithmetic only — it has not been looked at in a browser. Visual QA is open (OQ-9).]`

#### FR-40: Energy and Adventure card
Home shows a card above the deck for the Den state. Charging shows "1st adventure · n / goal" (the Adventure's ordinal) with a striped bar, copied from the hatch prototype; the card floats over the Den's lower edge. The away card shows a dotted track with Happi's face walking toward a "?". At full Energy the user is paid +30 Bamboo once and the card offers "Off you go"; Happi waves and leaves; a 30-minute Adventure starts. Opening SOS brings Happi home at once (spec B6); nothing else shortens the trip. A prototype-only "Skip ahead" control ends the trip immediately. On return the card offers "Hear the story". Realizes UJ-3.

**Consequences (testable):**
- Energy never decreases and is never tied to Happi's mood.
- The card has no timer pressure copy ("hurry", "ends in") for the user's own actions.

#### FR-41: Today list
Below the Energy card Home shows "<name>'s today" ("Today" when no name was given) with three rows copied from the hatch prototype: **Check in** (+5), **Catch a thought** (+10), **One calm minute** (+5). Each row carries a pay pill that matches what the save pays: Energy (bolt) while charging, Bamboo after the Adventure has returned, no pill while Ready, Away or Back (nothing pays then). A row ticks once its kind has counted today. **Check in** opens a sheet with the five faces and Happi answers; **Catch a thought** opens the exercise; **One calm minute** opens a sheet with a quiet 60-second bar and an "I'm done" button. Realizes UJ-1, UJ-2.

**Consequences (testable):**
- A row that is not done shows no warning, count, or missed state.
- Done rows stay tappable; practice still pays up to the daily cap (FR-26).
- Closing a sheet returns keyboard focus to its row, which is redrawn when the save lands.
- `[ASSUMPTION: "I'm done" pays without requiring the full minute; the cap of 3 a day bounds it. Confirm with the content lead whether the minute should be required.]`

### 4.7 Den Decor
**Description:** The Wardrobe's Den segment sells decor for the five Den Slots. Starter pieces are free so the Den is never empty. Realizes UJ-4.

**Functional Requirements:**

#### FR-32: Decorate
Each Den Slot lists options: Wall (Sage, Cream, Lavender, Peach), Left (Monstera, Floor Lamp, Cat Bamboo), Right (Armchair, Tea Desk, Fireplace), Rug (Lavender, Sage Oval, Tatami), Lights (None, Fairy Lights). Tapping a piece shows it in the live Den; Buy, Use, or Sell is the next tap; one option per Slot; changes persist.

**Consequences (testable):**
- Starter set (free): Sage wall, Monstera, Armchair, Lavender rug, no lights.
- Prices 80–400 Bamboo (spec range); see addendum.
- Selling back returns 50%; starter pieces cannot be sold; a piece in use cannot be sold.

### 4.8 Return Story and Finds
**Description:** When an Adventure comes back, Happi walks through the Region's parallax world and returns with a Find. This replaces the Studio's manual 100 m treadmill and its "Boost" buttons, which tie wellness acts to progress with no real action behind them. Realizes UJ-3.

**Functional Requirements:**

#### FR-33: Return Story
When an Adventure returns, a Return Story plays in the Region's 2.5D world (Bamboo Trail at launch), is a scripted walk of 12 s, and is skippable from the first frame; skip lands on the Find card. The walk completes with no user input; the Find card waits for a tap with no timeout. The ≤ 15 s cap covers the walk, not the card. The Adventure pays and the Find is granted exactly once, when the story ends or is skipped; leaving mid-story pays nothing and the story replays next time. Realizes UJ-3.

**Consequences (testable):**
- Skip is available from frame 0.
- The Find card offers "Wear it" and "Keep"; either closes the story with Happi back in the Den.

#### FR-34: Finds
Each Return Story ends in one Find: the Region's next unfound Item, in order. Bamboo Trail: Froggy Bucket Hat, then Explorer Backpack, then Gold Medal. Sakura Summit (Adventures 11-20): Blossom Lei, Fairy Wings, Crown. The Find card also shows the Bamboo paid (20–40). Returns after all Finds are found pay Bamboo only and show "Back home, safe and sound." Realizes UJ-3.

**Consequences (testable):**
- A Find is granted once ever; it is Owned on arrival whether the user taps "Wear it" or "Keep".
- Two gentle caption beats play during the walk (at 30% and 66%); they carry no Item.
- `[NOTE FOR PM: the Studio's three-moments-per-walk mapping (35/70/100%) is replaced by one Find per return — the economy spec says "bamboo or an item", and three free Items on the first return would be worth several hundred Bamboo. Returns 4+ on the Bamboo Trail have nothing to find; seasonal or new Finds are the fill (OQ-10).]`

#### FR-35: Tone of quotes
Caption quotes keep gentle CBT framing: "Small steady steps carry you through the thickest bamboo grove." and "You don't have to carry every heavy thought. Pack only what helps today." They never use "you must/should" or comparative language ("better", "more than", "beats").

**Consequences (testable):**
- A word-list check on all Return Story strings finds none of: must, should, better, best, beats, more than, less than.

#### FR-36: Region gating
The Bamboo Trail is the first free Region and lasts 10 Adventures. Sakura Summit appears as a locked preview (grayscale thumbnail, "Comes after 10 Adventures") and opens by itself when the user sends their 11th Adventure; nothing is bought. Until a Region's world and stories are seeded, sends after step 10 are Wander and pay Bamboo only (architecture AD-C9, AD-C20). `[ASSUMPTION: 10 Adventures per scene is the product owner's decision, 2026-11-29.]`

#### FR-42: Trail map
Home has a Trail map: the current scene's 10 stops, each done, current or next. A done stop shows its Find; the following scene is a locked preview until its first step. It is read-only (architecture AD-C9).

#### FR-37: No pseudo-actions
The Studio's Sip / Breath / Reframe "Boost +20 m" buttons are not shipped. No wellness act is wired to reward progress in this PRD: practice never shortens the Adventure. The one thing that ends it early is opening SOS, so Happi is home when the user needs them.

#### FR-38: Reduced motion in the story
Under reduced motion the walk is skipped and the user lands on the Find card.

### 4.9 Little Friends *(phase 2)*
**Description:** Five Runtime companions — Nimbus Cloud, Honeybee, Moss Sprout, Lumi Star, Spotted Shroom — follow Happi in the Den and on Home. Per the spec a Little Friend hatches after 7 completions of a practice.

**Functional Requirements:**

#### FR-39: Friends
The user can pick one active Little Friend from the Wardrobe; it follows Happi with a spring delay and respects reduced motion. Unlock mapping (practice → friend) is in the addendum. `[ASSUMPTION: mapping; depends on per-practice completion counters not yet available.]`

**Consequences (testable):**
- Only one Little Friend is active; none is shown before it has hatched.
- Friend motion is static under reduced motion.

## 5. Information Architecture & Integration

### 5.1 Screens

| Screen | Status | Notes |
|---|---|---|
| Home (`home.html`) | Modified | Hero → Den; hanger + Bamboo chip in the header; Energy and Adventure card above the deck; Return Story overlay |
| Wardrobe (`wardrobe.html`) | New | Segments Items \| Den \| Colour; Buy and Sell sheets; ledger sheet |
| Return Story / Find | New (in Home) | Region world renders with the Runtime; Find card |
| Trail map | New (in Home) | Current scene's 10 stops; locked preview of the next scene |
| Account | Modified | The signed-in Account view inside `home.html`; its avatar shows the worn Items |
| Exercises, Journal, Timeline, Journeys, Thought Catcher… | Modified | Happi renders worn Items; save points earn via `awardForSave` |
| Hatch onboarding | Modified | Grants the hatchday gift and the starting Heart |

Navigation: Home → hanger → Wardrobe. No new tab; a sixth tab would fall into iOS "More".

### 5.2 How pages consume the Runtime
Capability-level contract (file layout is in the addendum):
- **One** Runtime script drives all Happi on all pages; pages only declare `.happi` markup with a Pose.
- **One** closet-and-economy store owns Owned Items, worn set, Colour, My Looks, Little Friend, Bamboo balance, ledger, and the Energy day; it dresses every `.happi` before the Runtime draws it.
- **One** Den renderer and **one** world renderer (parallax) are ported from the Studio demo and reused by Home, the Wardrobe Den segment, and the Return Story.
- Mockup state lives in `localStorage` under the existing `happy.*` prefix.

### 5.3 Real-app path
Out of scope for this PRD. Constraints found: the real app (Expo/RN) has no WebView and no `"use dom"`; Happi there is a react-native-svg port, PNG sprites, or Rive (`happi/scene.rml` has Front/Side/Back and turn/spin triggers). A port is a separate architecture decision (OQ-5). The mockup defines the behavior contract.

### 5.4 Mockup build map
`.agents/happi.js` (the Runtime, replaced in place), `.agents/happi-closet.js`, `.agents/happi-den.js`, `.agents/wardrobe.html`, and edits to `home.html`, `onboarding-hatch.html`, the five exercise pages, and the closet script tag on every page that renders Happi. Details, preview flags, and what could not be verified are in addendum §J.

## 6. Constraints and Guardrails

### 6.1 Emotional safety (inherited from the economy spec, restated because it binds every FR)
- No streak, no loss framing, no urgency or countdowns aimed at the user, no leaderboards, no "Happi is waiting".
- Happi never conveys disappointment, never implies debt, and withdraws when the user struggles (absence zones: composers, SOS, crisis).
- Happi's mood is never tied to Energy, Bamboo, or absence.
- No randomized purchases or paid-for-chance mechanics. Shuffle only reorders what the user already owns.
- No Bamboo for Boop/Pet or any non-practice behavior.

### 6.2 Privacy
- Closet state, ledger, and balance are local in the mockup. No analytics event contains Item names with user identifiers.

### 6.3 Accessibility (WCAG 2.2 AA)
- The Runtime's SVG is `aria-hidden`; every Wardrobe state has a text equivalent: "Happi is wearing Beanie, Round Specs. Colour: Classic, Lavender heart." announced politely on user-driven changes.
- Drag, Boop and Pet are pointer gestures in the Runtime; every action has a non-gesture equivalent (FR-8 buttons, the Boop button on Home). `[ASSUMPTION: Pet may remain pointer-only, since it is decoration with no content effect; confirm.]`
- Price chips, "Trying on" labels, and locked-Item text meet 4.5:1; touch targets ≥ 44 px.
- Reduced motion per FR-4.

### 6.4 Cross-cutting NFRs
- **Integrity:** purchases and earns are atomic; corrupt or unknown storage falls back to a bare Classic Happi with a valid zero balance rather than crashing.
- **Performance:** FR-6.
- **Offline:** FR-5.

## 7. Monetization
- v1: **no real-money purchase of anything**. Bamboo cannot be bought. No paywall in the first session.
- Premium boundaries (which Items/Dens are premium, if any) are undecided in the repo and remain open (OQ-4). `[NOTE FOR PM: premium cosmetic packs are the obvious future lever; keep any such Item distinguishable in the catalog schema now so adding it later is not a migration.]`

## 8. Non-Goals (Explicit)
- Not a 3D engine and not a 3D model. The Runtime is a 2D SVG with per-frame projection; we do not chase glTF/Three.
- No free-placement furniture, no room roaming, no multi-room houses.
- No custom color pickers; no user-authored art.
- No real-money currency, no gacha/loot boxes, no scarcity timers, no trading or gifting.
- No Boost / Sip / Breath / Reframe reward buttons; no wellness act wired to reward.
- Not becoming a pet-care sim: Happi needs nothing.
- Studio demo features not built in v1 (dispositions in addendum): Polaroid Postcard exporter, Pomodoro Study Desk, Toybox props, Two-Panda Playdates, Seasonal Stamp Passport, WebAudio foley. (The Breathing Pacer is deferred, §9.2.)

## 9. MVP Scope

### 9.1 In Scope
The **core loop** (must work end to end): FR-2, FR-12 to FR-16, FR-23 to FR-25, FR-28, FR-29, FR-33, FR-40, FR-41. Everything else below is polish on that loop.
- Runtime replaces `happi.js` on all mockup pages (4.1).
- Spin, auto-face, Boop/Pet, Home gaze (4.2).
- Wardrobe with Items, Looks, Shuffle, Clear, sell-back, Today's picks (4.3).
- Colour: Heart and Coats (4.4).
- Bamboo balance, ledger, two-phase earn surfaces, hatchday gift, daily cap, no-loss (4.5).
- Home Den hero with time-of-day, states, and the Energy and Adventure card (4.6); Den decor (4.7).
- Return Story and Finds for the Bamboo Trail; Sakura Summit as a locked preview; Trail map (4.8).

### 9.2 Out of Scope for MVP
- **Little Friends** (4.9) — blocked on per-practice completion counters. Phase 2.
- **Travel shop, and Regions beyond the Bamboo Trail** — Sakura Summit opens after 10 Adventures once its world and 10 stories are seeded (until then Wander); Travel shop later.
- **Days-logged keepsake Items** — need new art. `[NOTE FOR PM: emotionally load-bearing; the 7/15/30/50/100-day moments pay only Bamboo, and that payout is itself not built here.]`
- **Spec economy surfaces not built here:** daily quests, Practice of the Day, weekly milestones, 14-day challenges, Happi's once-a-day chat, Yard slots, the stage-up ceremony, the spec's Discovery (like/dislike), story replies and postcard album, the 3/7/14/30-day return notification ladder. They stay in the spec; none conflicts with this PRD.
- **Seasonal events and sets** — Grown panda per spec.
- **Real-app port** — separate architecture decision.
- **Breathing Pacer** — high-value CBT feature from the Studio ideas tab, but a Calm exercise, not wardrobe. `[NOTE FOR PM: worth its own PRD.]`

## 10. Success Metrics

*Targets are first-cut guesses (`[ASSUMPTION: calibrate after mockup testing and the first cohort]`). SM-1 to SM-4 and SM-C1 to SM-C3 are post-port: the mockup has no analytics, so the port must emit events for first purchase, Wardrobe opens, Wardrobe-only sessions, cap hits, and returns after a gap. The mockup itself is validated qualitatively (SM-5).*

**Primary**
- **SM-1: First purchase.** ≥ 50% of hatched users make a first purchase (excluding the gifted Beanie) within 7 days of hatch. Validates FR-15, FR-25.
- **SM-2: Items visible.** ≥ 60% of users have ≥ 1 non-gift Item worn on Day 3. Validates FR-2, FR-16.
- **SM-3: Practice continuation.** Day-7 practice-session rate is higher for users who opened the Wardrobe in week 1 than for those who did not. Correlational only — Wardrobe openers are likely more engaged anyway — so it informs, not proves. Validates FR-24.

**Secondary**
- **SM-4: Return softness.** Median practice actions in the first session after a 7+ day gap is ≥ 1. (FR-30's `welcome` Pose uses 3 days; SM-4 measures the harder returns.) Validates FR-27, FR-30.
- **SM-5: Mockup comprehension.** In unmoderated mockup testing 5/5 testers find the Wardrobe from Home unaided and 5/5 can explain how Bamboo is earned. Validates FR-12, FR-23.

**Counter-metrics (do not optimize)**
- **SM-C1: Wardrobe-only sessions.** Share of sessions with Wardrobe use and zero practice. Investigate if it passes 25% or rises > 10 points while SM-1 rises: the Wardrobe is hijacking the product. Counterbalances SM-1.
- **SM-C2: Grind logging.** Share of users hitting the FR-26 cap daily with near-duplicate thoughts. Investigate above 5% of Phase 2 users. Counterbalances SM-3.
- **SM-C3: Post-gap churn.** Uninstalls within 24 h of a 14+ day return. Investigate if it exceeds the baseline for 14+ day returns without the Den: the Den is making return feel worse. Counterbalances SM-4.

## 11. Open Questions

| # | Question | Decider | Blocks | Default if unanswered |
|---|---|---|---|---|
| OQ-2 | Whole-coat Coats vs heart-only: do Red Panda and Sunbear ship, and do 35 Items override the soul docs' frozen form? | Design / brand lead | FR-21, FR-22 | Ship as built; 32×32 silhouette test as the gate |
| OQ-4 | Premium boundaries and paywall copy — undecided across three documents | Product owner | §7 | No paid Items in v1 |
| OQ-5 | Real-app port path: react-native-svg + Skia, Rive layers, or a WebView dependency? | Architect | §5.3 | Rive layers (`happi/scene.rml` exists) |
| OQ-7 | Days-logged keepsake art (five new Items) | Design | §9.2 | Bamboo payout only, when that is built |
| OQ-8 | Legacy coins/gems/XP code in the real app (`src/types/rewards.ts`, `RewardsShopScreen`): migrate, hide, or retire when Bamboo ships? | Engineering lead | port | Resolved 2026-11-29: retire with no conversion; coin purchases stay unlocked; wallet write-revoked; minimum app version raised (architecture AD-C16) |
| OQ-9 | Visual QA of the Den recomposition, Item crops, and Pose × Item overlap in a real browser | PM / UX | FR-2, FR-31 | Treat the mockup's visuals as unreviewed |
| OQ-10 | Returns 4+ on the Bamboo Trail have no Find; and the spec's Souvenirs (3 per Region, land in the Den) are not built | Product owner | FR-34 | Bamboo only; seasonal Finds as the fill |
| OQ-11 | Quick check-in payout: the engagement doc says it earns nothing; the economy spec pays 5 | Product owner | FR-24 | Spec (pays 5) |

**Follow-ups, not questions:** (1) fix the paywall-timing research's "Happi is waiting" notification copy at source — it is banned by §6.1; (2) design what the Den shows during Rest Mode and the 3/7/14/30-day return ladder; (3) a one-line "Your panda" page showing the Stage, the next stage as a silhouette, and Adventure count.

## 12. Assumptions Index
- §0 — Stakes treated as a launch-grade consumer feature specified at product level; the user delegated detail to PM judgment.
- Home is the Den and the meadow is retired (a future Yard) — the repo has both; underlies §4.6, §4.7, FR-28 to FR-32, FR-40.
- FR-3 — A Wizard Hat on a crisis screen is wrong; SOS and crisis show no Happi.
- FR-6 — ≥ 50 fps median on Spin; the Runtime is unprofiled on mobile.
- FR-19 — No paid refresh or scarcity; Today's picks = 4 Items at 20% off.
- FR-25 — Hatchday gift of 100 Bamboo + Beanie.
- FR-26 — Daily payout cap of 3 per earn type.
- FR-30 — `welcome` Pose after a 3+ day gap.
- FR-36 — 10 Adventures per scene; Sakura Summit's world and stories must be seeded by the first user's 11th send (day 11 at the earliest).
- FR-39 — Little Friend practice mapping.
- §6.3 — Pet may stay pointer-only.
- §10 — All metric targets and tripwires are first-cut guesses.
- First-cut layout and timing numbers: ≥ 45% figure height (FR-13), ≥ 420 px hero (FR-31), 12 s walk and ≤ 15 s cap (FR-33), caption beats at 30% and 66% (FR-34), 30-minute Adventure (spec).
- §4.4 — Coats and 35 Items override soul 03's frozen form (see the FR-22 note and OQ-2).
