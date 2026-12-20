# Finch onboarding teardown, and the Happi onboarding derived from it

Status: research and spec only. Date 2026-11-26.
Builds on: `_work/engagement-finch.md` §7, §10, §11 · `mascot-growth-and-economy.md` A6, B5 (this doc **replaces B5**) · `soul/03-character.md` (care flows from the app to the user, Happi never needs anything) · `soul/_work/onboarding-soul-audit.md` (our current onboarding prototype).

## Evidence tags

| Tag | Meaning |
|---|---|
| **[M:id]** | Mobbin screen, seen this run. Link: `https://mobbin.com/screens/<id>`. iOS capture, 2025 build, test bird "Lee", user "Sam Lee". |
| **[MF]** | Mobbin flow "Onboarding", 21 screens: [80ef83ef](https://mobbin.com/flows/80ef83ef-f872-4825-b18d-6b193d60a9aa). Known positions: 1 `caf35bc6`, 2 `d57f16e6`, 3–4 `db6655c3`/`9a45c4b2`, 6 `35490f66`, 7 `c23448ad`, 12 `cff8f15a`, 21 `69d2434c`. The rest of the 21 ids could not be matched to images, because search returned them sorted by id. |
| **[SD]** | ScreensDesign recorded video of the onboarding: egg at 00:07, hatch at 00:48, paywall at 02:23 "immediately following the personalized plan generation", "40 onboarding steps" ([showcase](https://screensdesign.com/showcase/finch-self-care-pet), [article](https://screensdesign.com/articles/finch-app-onboarding-design/)) |
| **[HC]** | Finch help center, already cited in `mascot-growth-and-economy.md` A6 |
| **[DB]** | Disha Bhatia, first-person account about 25 days in, older build ([Substack](https://dishabhatia.substack.com/p/the-self-care-bird-app-finch)) |
| **[INF]** | Inference: not observed, reasoned from the sources above |

Mobbin gives stills only, and no video teardown was found. **Every motion duration below is [INF]**: an estimate from frame states and typical iOS timing. `rossark-motion-skill` is not installed in this environment, so motion was read off the stills.

---

# Part 1: Finch's flow, screen by screen

## 1.1 Ordered list

| # | Screen | Role |
|---|---|---|
| F1 | Splash | Brand, with the bird face as the logo |
| F2 | Welcome | One promise ("best friend") and one verb ("Hatch") |
| F3 | Choose your egg | Colour pick, disguised as choosing who you'll meet |
| F4 | Hatching | Ceremony beat |
| F5 | You hatched a birb! | Birth moment |
| F6 | Pronouns | First act of care: deciding who the bird is |
| F7 | Name the birb | Highest-leverage investment |
| F8 | Main trait | Gives the bird a personality, with a stat boost |
| F9 | Bird asks your name | The relationship flips: the bird speaks and asks for you |
| F10 | "Let's learn a bit about you!" | Interstitial, framed as the bird's curiosity |
| F11 | Support areas | The only goal question |
| F12 | Plan generation (loading) | Labour illusion, plus social proof |
| F13 | Starter plan | First value: a plan with the user's name on it |
| F14 | Trial paywall | Monetisation, before any goal is done |
| F15 | "Get reminders from Lee" | Notification pre-permission, voiced by the bird |
| F16 | DAY 1 card | Sets the day's job: fill the energy |
| F17 | Home, "1st Adventure 0/15" | The first goal tick is the activation moment |
| R1 | Next open: streak, DAY 2 card, Plus preview, micropet egg | First return |

Order sources:
- F1–F7, F9, F13, F16 come from [MF] positions and the [M] screens.
- F8 and F12 come from [SD] and [HC]. They are not in the Mobbin capture.
- F14 is placed by [SD]'s "immediately following plan generation".
- F15 is [M]. Its position after the plan is [INF].

## 1.2 Detail

**F1 Splash** [M:caf35bc6]
- Grey round bird head with orange cheeks, and the "Finch" wordmark, on an off-white background. No copy and no input.
- Motion: holds about 1 s, then crossfades to F2 [INF].

**F2 Welcome** [M:d57f16e6]
- Shows the same head at roughly 90 pt.
- Heading: "Finch". Body: "Your new self-care best friend."
- Buttons:
  - Primary, green: "Hatch a new pet"
  - Secondary, grey: "Have an invite?"
  - Text link: "Load Backup"
- Legal line: "By continuing, you agree to our Terms of Service and Privacy Policy".
- **No account and no sign-in.** "Load Backup" is the only recovery path. Email is optional and set later: Settings shows "Email Notifications — Not Set" [M:fe843928].
- Nothing to skip; there is only one forward choice.

**F3 Choose your egg** [M:db6655c3, M:9a45c4b2]
- Heading: "Choose your Finch Egg!"
- Body: "Finches are lively, social, and inquisitive. They symbolize energy and brighter days ahead."
- Six speckled eggs (grey, blue, orange, pink, green, purple) sit in a ring around a full-body bird preview at roughly 70 pt. Tapping an egg recolours the bird live and puts a grey highlight tile behind that egg.
- CTA "Hatch egg". There is no skip, but a default is preselected.
- This is the colour pick. [DB]'s older build asked for colour directly, with no egg; the current build wraps that choice in an egg.
- Motion: recolour is instant or a crossfade of about 150 ms [INF].

**F4 Hatching** [MF pos 5, not visible; SD hatch at 00:48, 41 s after egg select]
- The egg cracks and opens [INF].
- The 41 s in [SD] also covers the recorder's own pauses. The animation itself is probably 2–4 s [INF].

**F5 "You hatched a birb!"** [M:35490f66]
- Faint cream radial sunburst. The bird is mid-waddle at centre, eyes open, about 60 pt.
- Heading: "You hatched a birb!". No button; it auto-advances [INF].
- First time the bird is shown alive and moving.

**F6 Pronouns** [M:ee7c33e0, M:7fb4128d]
- The bird now sits with eyes closed and a content face.
- Heading: "You hatched a birb!". Sub-heading: "Your birb's pronouns".
- Three heart rows: "he/him", "she/her", "they/them". The chosen heart fills with colour: pink for she/her, blue for he/him.
- Button: "Next". No skip; a choice is required.

**F7 Name the birb** [M:0b3973cb, M:597d5b39]
- Heading: "What do you want to name your baby birb?"
- Body: "You can change this later."
- Field is prefilled with a random name ("Lee", "Tiger") and has a clear (×) control.
- Buttons: "Shuffle" (grey) and "Next" (green), side by side.
- Detail in Part 2.

**F8 Main trait** [SD "personality trait screen for a pet named Piper"; HC "main trait, birb starts with a boost in it"; DB "trait … personality map"]
- Exact copy not captured; this is a gap.
- Choosing a trait gives the bird a head start in that trait on its personality map.

**F9 Bird asks your name** [M:c23448ad empty, M:fe8eae1b filled]
- Speech bubble, top left: "Cheep cheep, thanks for hatching me. If my name is Lee, what's your name?"
- The bird is standing now, eyes open, facing the user, about 55 pt.
- Field placeholder: "Name for Lee's human..."
- "Next" stays disabled until the user types. "Skip" sits top right.
- **The first optional screen in the flow, and the only one with a visible skip.**

**F10 Interstitial** [M:fe8eae1b-adjacent; seen in search results]
- Heading: "Let's learn a bit about you!"
- Body: "Lee is curious about how she can grow with you."
- Bird sits at centre, eyes closed and smiling. Button: "Next".
- The questions are framed as the bird's curiosity, not as an app intake.

**F11 Support areas** [M:ebe5353b empty, selected state seen in search]
- A green progress bar appears for the first time, already at about 80% (back arrow top left).
- Heading: "What areas would you like support with?"
- Five multi-select rows, each with an emoji and a "+" that turns into a green ✓:
  - "Strengthen social skills and connections"
  - "Manage stress and anxiety"
  - "Appreciate the good things"
  - "Stay fresh and clean"
  - "Build and keep a routine"
- "Next" is disabled until at least one row is picked.
- Bird reaction:
  - Empty: head tilted, eyes squinted, a "?" above.
  - After a pick: hand on chin with a lightbulb.
- Motion: pose swap on the first selection, about 200 ms [INF].

**F12 Plan generation** [SD loading screen: "Bubbles the bird generating self-care goals above a social proof carousel of user reviews" (search snippet, not opened)]
- Loader plus a review carousel. Copy not captured; this is a gap.
- Likely 2–4 s [INF].

**F13 Starter plan** [M:cff8f15a]
- Bubble: "You got this, cheep!"
- Card styled as a cream ring-bound notepad. Title: "Sam Lee's starter plan". Sub: "Try these easy goals with Lee!"
- Seven rows:
  - 🌻 Get out of bed
  - 🪥 Brush teeth
  - 🧼 Wash my face
  - 🥛 Drink water
  - 🦒 Take a stretch break
  - 😊 Do one thing that makes me happy
  - 🍃 Take 3 deep breaths
- CTA: "Let's do it!"
- This capture picked social, stress and gratitude, yet "Brush teeth" and "Wash my face" (the unpicked "Stay fresh and clean" area) still appear. The plan is mostly a fixed baseline [INF from M:cff8f15a against the F11 selection].

**F14 Trial paywall** [M:f58ab869; placement SD]
- Top: "✓ One-time offer applied". Heading: "Start your 7-day FREE trial".
- Vertical timeline:
  - "Today": "Get instant access and see how it changes your life."
  - "Day 5": "We'll remind you with a notification that your trial is ending."
  - "Day 7": "You will be charged on Aug 30, cancel anytime before."
  - "Full Refund Anytime!": "Changed your mind? Just let us know — no questions asked."
- Price line: "Unlimited free access for 7 days, then ~~$99.98~~ S$ 59.98 per year (save 40%)".
- Buttons: "Start my free trial now" and "Skip this one-time offer".
- Orange footer: "Offer expires when you exit this screen!"
- **Skippable, but with the most pressure of any screen in the flow.**
- After purchase: "Your 7-day trial has started!" then "Welcome to Finch Plus" with thanks from "Nino & Steph" and Discord/Facebook links [M seen in search].

**F15 Notification pre-permission** [MF preview frame]
- Heading: "Get reminders from Lee"
- Mock iOS notification: avatar, "From Lee", "now", "Remember to drink water!". Below it, the bird waves.
- Buttons: "Turn on notifications" (green) and "Maybe later" (grey).
- The system prompt follows only on accept [INF, standard practice].
- **The permission is asked as the bird, with a preview of the real message.**

**F16 DAY 1 card** [M:69d2434c]
- Full-bleed periwinkle background, "DAY 1" eyebrow, bird sitting with eyes closed.
- Heading: "Happy Satur-Yay!" (the weekday pun changes daily).
- Body: "Baby Lee has butterflies seeing you."
- Then a large ⚡ and: "Help Baby Lee gain full energy today so she can go out to explore and grow!"
- Button: "Start today".
- The first time the energy mechanic is named.

**F17 Home** [MF preview frame]
- Teal room: round window, dresser, hanging lamp, orange door. The bird sits in a straw nest, upper left, about 90 pt.
- Card: "1st Adventure", bar "0 / 15", "Gain ⚡ energy so Lee can go discover new things today!"
- List header: "7 goals left for today!" Each row shows 5⚡ and a ✓ button.
- Bottom tabs: Home, Quests, Shop, Friends, Bag, Lee. Friends carries a red badge.
- First tick: the row checks, the bar goes to 5/15, and a dark toast with the bird avatar says "You're amazing! First time completion!" [M:a36bbc85 via `_work/engagement-finch.md` §10].

**R1 First return** [M seen this run]
- Streak takeover: blue sunburst, "2 DAY STREAK", a S–F week row with two ticks.
  - "Open the app and visit Lee every day to maintain your self-care streak!" Button: "Let's go!".
- DAY 2 card: "It's Sunday", "Baby Lee wants to make plans for the upcoming week."
- Micropet egg from "Professor Oat" in "Professor's Lab", with a **second** notification ask:
  - "Get self-care reminders", "Lee will remind you when it's time to complete your goal!"
  - Buttons: "Turn on notifications" / "Not now".
- Plus preview: "Nice work. You've earned a 3 day free preview of Finch Plus!" / "This preview is on us! You won't be charged." Button: "Get started".
  - Later: "Your free Finch Plus preview is live!", then "…ended! Subscribe now to keep enjoying Plus." with "End Finch Plus access".
- Not placed: a streak-commitment screen [M seen].
  - Heading: "How many days in a row will you take care of Lee?"
  - Options: "2 days · Baby steps", "5 days · Strong start", "7 days · Clearly committed", "14 days · Unstoppable streak".
  - Bubble: "Wooohooo! Each step counts, cheep!". Button: "Commit to this goal!".
  - Its position, onboarding or first return, is unknown.

### Permissions and account, summarised

- Notifications are asked twice: as the bird after the plan (F15) and again on the return in the micropet lab (R1).
- No other permissions observed.
- No account at any point; an invite or backup is the only alternative entry.
- [SD] mentions an "email sign-up screen", which is unplaced and not in Mobbin. It does not block progress [INF].

---

# Part 2: The attachment moments

**Order:** egg/colour (F3) → hatch (F4–F5) → pronouns (F6) → name (F7) → trait (F8) → the bird speaks and asks for you (F9) → the bird's curiosity frames the questions (F10) → the plan carries both names (F13).

## 2.1 Naming (F7): the exact reconstruction

- **When:** the second decision after birth (after pronouns), so about 60–70 s in. The user has seen the bird alive for about 10 s.
- **Framing:** "baby birb". The word "baby" sets the role as a dependent. "You can change this later." lowers the stakes.
- **Prefill:** a random human-ish name ("Lee", "Tiger") is already in the field, so "Next" works with zero typing. "Shuffle" rerolls it.
  - This makes naming a one-tap moment that still feels like *choosing*.
  - About 96 of 400 sampled positive reviews name their bird ([Appbot](https://appbot.co/blog/finch-app-reviews-emotional-attachment-user-retention-product-loyalty/)), so the investment sticks.
- **Layout:** white screen; bird sitting, eyes closed, at about 60 pt, top third. Heading and body centred. Field with clear (×). Shuffle and Next as equal-width buttons directly under the field, not pinned to the bottom like the other Nexts.
  - [INF]: both are reachable without moving the thumb away from the keyboard.
- **Payoff:** the name is used immediately and everywhere:
  - F9: "If my name is Lee"
  - F10: "Lee is curious"
  - F13: "with Lee!"
  - F15: "From Lee"
  - F16: "Baby Lee"
  - Tab bar: "Lee"

## 2.2 Hatching (F3 → F5)

- Choice first (the egg), then a single CTA "Hatch egg".
- Then the crack (F4), then a burst screen with a sunburst and a waddle (F5).
- The bird's first state is **moving and looking at you**. In the very next screens it sits with eyes closed and content (F6, F7, F10). [INF]: the effect is a newborn settling.

## 2.3 First words (F9)

> "Cheep cheep, thanks for hatching me. If my name is Lee, what's your name?"

- It thanks first ("thanks for hatching me"), then asks for exactly one thing, the user's name. That one thing is skippable.
- The species sound "cheep" marks it as an animal, not a chatbot.
- Signature tic: "cheep" recurs at the end of lines ("You got this, cheep!", "Each step counts, cheep!").

## 2.4 Reciprocity: what the bird gives before asking

1. Gratitude: "thanks for hatching me" (F9).
2. Curiosity about the user: "curious about how she can grow with you" (F10).
3. A plan made for the user, with their name on it, plus encouragement: "Sam Lee's starter plan", "You got this, cheep!" (F13).
4. A warm Day-1 line: "has butterflies seeing you" (F16).

The asks (support areas, a trial, notifications) each come **after** one of these gifts. The trial is the exception: it lands right after the plan gift, before the user has done anything.

## 2.5 Customisation

- Before first value: colour (as the egg), pronouns, name, trait.
- Nothing else is customisable in onboarding. Clothes and furniture come later via the Shop and quests ("Collect 5 pieces of clothing") [`_work/engagement-finch.md` §7].
- Physical features are locked behind growth: "Lee needs to grow bigger to unlock more physical features! Complete daily adventures to help her grow!" shows over silhouettes in Appearance [M seen].

## 2.6 Why this order works [INF, grounded in the evidence above]

- **Choose → birth → define → name** front-loads the IKEA-effect investment (four decisions about the bird) before any question about the user. By F11 the user is answering *for Lee's sake* ("Lee is curious").
- **The bird speaks only after it has a name** (F9). Naming turns it from "a birb" into someone who can talk.
- **The user's name is asked by the bird, not the app**, which makes the first self-disclosure social and tiny.
- **Value (the plan) arrives before effort (goals).** The paywall sits between them, which spends goodwill.

---

# Part 3: Time, effort and first value

| Measure | Finch | Source |
|---|---|---|
| Screens, launch → home | 17 distinct (F1–F17); Mobbin's flow has 21 frames; [SD] counts "40 onboarding steps" (counting rule unknown) | [MF], [SD] |
| Time to paywall | 2 min 23 s (recorder pace) | [SD] |
| Time to first goal tick | ~3–3.5 min [INF: 2:23 + paywall skip ~10 s + notification ~10 s + Day 1 ~5 s + tick] | [SD] + [INF] |
| Taps before value (the plan) | ~11 with defaults kept (Hatch new pet, Hatch egg, pronoun, Next, Next, name, Next, trait, Next, area, Next) | [INF] |
| Typing required | Only the user's name, and that is skippable | F9 |

**Activation moment:** the **first goal ✓ on Home** ("Get out of bed", already true for anyone holding the phone). It costs one tap and zero effort. Its feedback:
- the energy bar fills 0 → 5/15
- the toast "You're amazing! First time completion!"

[INF]: the cheapest possible first action, chosen so everyone succeeds.

**Questions, by type**

| # | Question | Type | Used later? |
|---|---|---|---|
| 1 | Egg colour | Preference | Yes: bird colour everywhere |
| 2 | Pronouns | Preference | Yes: all copy ("she", "her") |
| 3 | Bird name | Preference | Yes: everywhere |
| 4 | Main trait | Preference | Yes: personality map head start [HC] |
| 5 | User's name | Identity | Yes: plan title, "Lee's human" |
| 6 | Support areas (multi) | Goal | **Partly.** The starter plan includes unselected areas (F13), so areas mostly seed Self-Care Areas later [INF] |

No mood, symptom or demographic questions are asked. **Six questions, five about the bird.**

**Deliberate friction and what it buys**
- No-skip choices on egg, pronouns and name. Buys investment.
- The 80%-full progress bar at F11 (endowed progress). Buys completion of the only goal question.
- The loader at F12. Buys perceived personalisation [INF].
- The paywall's "expires when you exit". Buys conversion and costs trust (see Part 6).

---

# Part 4: Expectation setting

| Question | Finch's answer | Evidence |
|---|---|---|
| Is growth shown, told, or neither? | **Told, not shown.** "explore and grow" (F16), "Baby Lee", "1st Adventure". No growth preview, no stage strip, no picture of an adult bird. | F16, F17 |
| Are future states visible? | **Hidden.** The Appearance tab shows silhouettes with a grow-to-unlock line. The Shop's Travel tab shows "?". A toddler stage is revealed only when reached ("Lee is now a Toddler!", "Choose thoughtfully for this rare event."). | [M:0f7c2c9b], [M seen] |
| What does the user understand by the end? | That a baby bird needs today's energy to go adventuring, and that "1st" implies more. Nothing about how many adventures, how long the arc is, what stones are, or what growth unlocks. | F16, F17 |
| Did users find that enough? | No. [DB]: "clueless about what needed to be done now"; energy, adventure and stones are unexplained (also [YourStory](https://yourstory.com/2022/06/app-review-self-care-pet-finch-gamifies-mental-wellbeing/amp)). The [Contra redesign](https://contra.com/p/qAmWN3ol-why-i-redesigned-finch-care-httpswwwlinkedincomcompan) calls the energy metaphor an "Initiation Block" (opinion, no data). | [DB], secondary sources |

**Takeaway for our day-1 visible-future problem:**
- Finch runs mystery-by-default and relies on the bird's cuteness to carry day 2. It does not solve the visible future; it gets away without one.
- We should not copy the gap. See D7 in Part 7.

---

# Part 5: Tone and craft

**Voice**
- Short lines: 6–14 words, exclamation-heavy.
- Puns: "Satur-Yay", "cheepity".
- The bird speaks in the first person only in bubbles; the app speaks in headings.
- Mental-health framing is always "self-care", "support", "stress". Never a diagnosis.
- The one clinical-adjacent phrase is the option "Manage stress and anxiety" (F11).

**Gentle vs direct**
- Gentle: everything about the bird ("butterflies seeing you").
- Direct: everything about money ("Offer expires when you exit this screen!") and streaks ("visit Lee every day to maintain your self-care streak!").

**A struggling user**
- No onboarding question invites the user to say they're struggling: there is no mood or symptom question.
- So there is no branch. The crisis surface ("First Aid Kit" with a "Helpline" pill) lives in-app, not in onboarding (`_work/retention/E-mobbin-screens.md:87`).
- [INF]: Finch avoids the problem by never asking.

**Visual craft**
- White background for the bird-defining screens (F3–F13). Full-bleed colour for "moments": periwinkle Day 1, blue streak, blue Plus, purple social.
- Rounded bold sans headings around 20 pt, grey 15 pt body.
- One green primary CTA pinned at the bottom. Choice rows are large pill cards with icons.
- The bird is the only illustration on the defining screens. Scale steps up: 55–70 pt in onboarding, about 90 pt in its home nest.

**Paywall**
- Hard trial offer at about 2:23, before any goal is done.
- Skippable, but with urgency copy.
- A softer second offer on the first return: a free 3-day preview that makes no charge.
- Effect on the first session, inferred from reviews (Part 6): it is the screen people remember negatively.

---

# Part 6: What reviewers say about the first session

**Hooked by the bird**
- 88 of 400 sampled positive reviews mention the bird as cute, named or emotionally significant. Typical title: "I love my lil bird" ([Appbot](https://appbot.co/blog/finch-app-reviews-emotional-attachment-user-retention-product-loyalty/)).

**Felt long and unclear afterwards**
- "I very patiently completed every step. But I still feel that the journey can be simplified. A simple progress bar... would be helpful." [DB]
- After onboarding she was "clueless about what needed to be done now." [DB]
- Her suggestion: "An onboarding video on the app home screen." [DB]

**The paywall on first open**
- "on downloading the app, you are offered a 'free trial' OR discounted subscription for Finch Plus, without explanation of what Finch Plus is" ([Trustpilot](https://www.trustpilot.com/review/finchcare.com), search-snippet paraphrase).
- "instantly charged 79,99€ for a 12-months subscription."
- "somehow was upgraded to Plus." ([Trustpilot AU](https://au.trustpilot.com/review/finchcare.com); a small sample of 14 reviews)
- About 6.7% of the negative sample mention a trial auto-charge surprise ([Appbot]).

**Feature volume**
- "the sheer volume of features, menus, and currencies... could become overwhelming for a new user" ([SD], author opinion).

**Retention numbers**
- No company-reported figures were found.
- A third-party estimate of D1 54% / D7 37% and about 60% D1 appears in search snippets only (not opened, unverified). Do not plan against them.

**Drop-off points**
- No published funnel exists.
- [INF] from the complaints: the paywall (F14) and the moment after home loads (F17, "what now").

---

# Part 7: Transfer to Happi

## 7.1 Transfer table

| # | Finch mechanic | What it accomplishes | Verdict | Reason |
|---|---|---|---|---|
| T1 | No account, "Load Backup" only | Zero blocking friction | **Adopt as-is** | Already our rule ("Two minutes. No sign-up.", audit K8) |
| T2 | Egg colour pick around a live preview | First investment, disguised as meeting | **Adopt as-is** | Fur-accent colour, 5 eggs, live recolour |
| T3 | Hatch ceremony (crack → burst → waddle) | Birth moment, sense of beginning | **Adopt as-is** | Matches B3's Egg → Cub; calm-dose motion |
| T4 | Separate pronouns screen | Defines identity | **Adapt** | Merge into the name screen as 3 chips. Saves one screen for our harder first action |
| T5 | Name with a prefilled random name and Shuffle | One-tap investment that still feels chosen | **Adopt, change the default** | Prefill "Happi", Shuffle gives other panda names, "You can change this later." |
| T6 | Main trait screen | Personality, stat boost | **Reject from onboarding** | Costs a screen before value. Trait becomes a Discovery found on adventures |
| T7 | Bird thanks you, then asks your name, skippable | Reciprocity, plus a tiny social self-disclosure | **Adopt as-is** | Strongest single line in the flow |
| T8 | "X is curious about you" interstitial | Reframes intake as the companion's interest | **Reject** | Merge the curiosity into the one question's bubble. One less tap |
| T9 | Multi-select support areas, 80% progress bar | Goal signal; endowed progress | **Adapt** | One single-choice question whose answer **does** pick the first practice and starter list. Finch collects areas and barely uses them (F13). No fake progress bar |
| T10 | Loader with review carousel | Labour illusion, social proof | **Reject** | Social proof on a mental-health intake reads as sales; the plan needs no loader |
| T11 | Starter plan with the user's name | Value before effort | **Adapt** | 3 items, not 7: "Today with Happi", and the first is already queued |
| T12 | Trial paywall before the first action, "expires on exit" | Revenue | **Reject** | Top complaint source; conflicts with our no-urgency copy rules (`winback-copy.md`). Paid tier is undecided anyway |
| T13 | Notification ask voiced by the companion, with a preview | Higher opt-in, real expectation | **Adopt, move it** | Ask after the first save, tied to a time chip (audit K8) |
| T14 | Second notification ask on return | Recovers declines | **Reject** | One ask; re-offer only from Settings or Rest Mode exit |
| T15 | DAY 1 card ("help Baby Lee gain energy") | Names the daily job | **Adapt** | Keep the card. Copy says the user's practice fills energy; Happi never *needs* it (`soul/03-character.md:191`) |
| T16 | First action = a trivially easy goal tick | Guaranteed early success | **Adapt** | Our first action is a 30-second check-in: the cheapest real CBT step, not a fake one |
| T17 | "First time completion!" toast + energy bar move | Immediate feedback | **Adapt** | Energy moves 0 → 5/15; Happi says one line naming what was done (no "You're amazing!") |
| T18 | Growth told, not shown | Mystery | **Reject** | Show the next stage. See D7 |
| T19 | Streak takeover on day 2, "maintain your streak" | Return habit | **Adapt** | Show "2 days of practice"; never "maintain", never a week row of misses (B4) |
| T20 | 3-day free Plus preview on return | Soft monetisation | **Defer** | Only if a paid tier is approved; earliest day 3; never urgency copy |
| T21 | "How many days in a row will you take care of Lee?" commitment | Pre-commitment | **Reject** | Days-in-a-row framing conflicts with our never-lost, cumulative streak |
| T22 | Micropet egg from a side character on day 1–2 | Second near-term goal | **Defer to day 3+** | Little Friends egg arrives with the first adventure return, not before |

## 7.2 Our sequence, screen by screen

Target: **launch to first saved check-in ≤ 90 s; whole first session ≤ 3 min.**

| # | Screen | Copy (exact) | User does | Happi | Derived from |
|---|---|---|---|---|---|
| H1 | Welcome | H1 "Happi" · body "A panda to practise with." · scope line "Happy helps you practise CBT skills. It isn't therapy and doesn't replace professional care." · CTA "Hatch your panda" · link "I have a backup" | Tap | Panda-head logo, gentle bob | F2, T1, audit S0-1 |
| H2 | Choose egg | H1 "Choose your egg" · body "Pick a colour. You can change it later." · CTA "Hatch egg" | Tap an egg (preselected default) | Centre egg recolours live; no panda until H3 | F3, T2 |
| H3 | Hatch | none during the crack · then "Hello." | Watch (~2.4 s), auto-advances | Egg wobbles twice → crack → cub tumbles out, sits, looks at the user | F4–F5, T3 |
| H4 | Name | H1 "What will you call your panda?" · body "You can change this later." · field prefilled "Happi" · chips "he/him · she/her · they/them" · buttons "Shuffle" / "Next" | Keep or type a name; pronoun chip optional (default they/them) | Sits, content | F6–F7, T4, T5 |
| H5 | Happi asks your name | Bubble "Thanks for hatching me. I'm {name}. What should I call you?" · placeholder "Your name" · "Skip" top right | Type or skip | Stands, faces the user | F9, T7 |
| H6 | One question | Bubble "What's on your mind lately, {user}?" · single-choice chips: "Worry", "Feeling low", "Stress", "Being hard on myself", "Sleep", "Just curious" · plus a separate link "I'm having a really hard time" | One tap | Head tilt (curious), never mirrors distress | F10–F11, T8, T9 |
| H7 | First check-in | Bubble "Let's start small. How's right now?" · 5 mood words · optional one-line note "Anything about it? (optional)" · CTA "Save" | Tap a word, optionally write, Save | Steps aside while the composer is open (audit K1) | F17 first tick, T16 |
| H8 | First save + energy | Bubble "You checked in." · energy card "1st adventure · 5 / 15" · line "Your practice fills Happi's energy. At 15, Happi goes exploring and brings something back." | Tap "Next" | Small hop, energy bolt flies to the bar (~600 ms) | F16–F17, T15, T17 |
| H9 | What's ahead | Growth strip: Cub (you are here) → Little panda (7 adventures, shown in full colour) → Young panda (silhouette) → Grown (silhouette) · line "Happi grows with every adventure." · CTA "Next" | Tap | Cub glances at the Little panda image | D7, T18 |
| H10 | Today with Happi | Card "{user}'s today" with 3 rows: ✓ "Check in" (done, +5) · "Catch a thought" (+10) · "One calm minute" (+5) · line "10 more energy to the first adventure." · CTA "Go home" | Tap | Sits on the card edge | F13, T11 |
| H11 | Reminder | H1 "Want a nudge from {name}?" · preview notification "From {name}: One small thought, if you'd like." · time chips "Morning · Midday · Evening" · buttons "Turn on" / "Not now" | Pick a time, then the system prompt; or "Not now" | Waves | F15, T13 |
| H12 | Home | Den scene · energy card · "Today" list | Free | In its den, idle | F17 |

Rules for the flow:
- **Crisis link.** "I'm having a really hard time" in H6 opens the SOS sheet (helplines plus a grounding exercise). It never routes into the check-in. It stays available from H7 onwards in the corner (audit S-critical crisis path).
- **The H6 answer sets two things:**
  - The 2nd row in H10: Worry or Stress → "Catch a thought"; Feeling low → "One good thing"; Being hard on myself → "Kinder voice"; Sleep → "Wind-down minute"; Just curious → "Catch a thought".
  - The Practice of the Day for days 1–3.
  - No answer is collected and ignored.
- **First return (day 2):** a "Good to see you." bubble and "2 days of practice". Then, if energy reached 15 yesterday, the adventure story. No paywall and no second notification ask.

## 7.3 Where we deliberately diverge, and why

| # | Divergence | Why |
|---|---|---|
| D1 | **Happi is not a dependent.** No "baby", no "help Happi", no "butterflies seeing you" | `soul/03-character.md:191,197`: care flows app → user. A dependent turns cuteness into obligation; the Finch streak-loss grief reviews show the cost |
| D2 | **First action is a real check-in, not a free tick** | CBT value starts at self-observation. A fake tick teaches nothing and inflates the energy economy. The check-in is the cheapest *real* step: one tap, with writing optional |
| D3 | **One question, used immediately** | Our first action is more exposing than "Get out of bed", so every question before it is a cost. Finch asks 6 (5 about the bird) and partly ignores the one about the user |
| D4 | **A crisis path in onboarding** | Finch never asks about state, so it needs none. We ask what's on the user's mind, so we must offer a way out at that same moment |
| D5 | **Happi steps aside during self-disclosure** | Finch's bird sits above every input. For a thought or feeling, the character watching raises evaluation pressure (audit K1, P3-F7) |
| D6 | **No paywall, no urgency, no streak commitment** | Our copy rules ban urgency and loss framing. The paywall is Finch's most-complained first-session screen |
| D7 | **The next stage is shown, the rest are silhouettes** | Finch's told-not-shown leaves users "clueless" [DB]. One concrete next state (Little panda at 7 adventures) plus a visible-but-hidden arc gives a near goal without spoiling the long arc |
| D8 | **Energy explained at the moment it first moves (H8)** | Finch's unexplained energy and stones is a top teardown complaint. We explain once, when the number changes, in one sentence |
| D9 | **Trait cut from onboarding** | It becomes the first Discovery on an adventure, so the feature is kept and moved after value |

## 7.4 Activation and time to value

- **Activation moment:** the **first saved check-in** (H7 Save). That means a mood word chosen and stored, with the note optional.
  - It replaces Finch's first goal tick as "I've used this app."
  - Secondary signal: the H10 second row started within 24 h.
- **Target time-to-value:** ≤ 90 s from launch to H7 Save, ≤ 3 min to H12 Home.
  - Finch reaches its tick at about 3–3.5 min with a free action. We must be faster because our action costs more.
- **Screen count:** 12, against Finch's 17. Taps to activation: about 7 with all defaults kept (Hatch, Hatch egg, Next, Skip, chip, mood word, Save).

## 7.5 What we cut from Finch's flow, because our first action costs more

1. Trait screen (moved to the first Discovery).
2. Separate pronouns screen (merged into the name screen).
3. The "Let's learn a bit about you!" interstitial.
4. The multi-select support areas and the fake 80% progress bar.
5. The loader and review carousel.
6. The trial paywall, and the day-2 Plus preview (unless a paid tier is approved, and then not before day 3).
7. The 7-goal starter plan (cut to 3).
8. The second notification ask.
9. The streak-commitment screen.
10. The "Baby"/dependency copy on the Day 1 card.

## 7.6 Open gaps

- F8 (trait) and F12 (loader) exact copy: not captured on Mobbin. Opening the ScreensDesign video would fill this.
- The positions of F14/F15 relative to each other, and the account/email screen [SD], are unconfirmed.
- All motion durations are [INF]. Verify against a screen recording before building motion specs.
- No published Finch activation or retention numbers.
