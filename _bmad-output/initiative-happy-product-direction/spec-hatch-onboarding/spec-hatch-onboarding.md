---
id: SPEC-hatch-onboarding
companions:
  - screens.md
  - ../../../docs/research/finch-onboarding-teardown.md
  - ../../../docs/research/mascot-growth-and-economy.md
  - ../../../docs/research/soul/03-character.md
sources: []
---

> **Canonical contract.** This SPEC and the files in `companions:` are the complete, preservation-validated contract for what to build, test, and validate. Source documents listed in frontmatter are for traceability — consult them only if you need narrative rationale or prose color this contract intentionally omits.

# Happi hatch onboarding prototype

## Why

**What this changes and why.** Happi is moving to Finch-style companion growth (`mascot-growth-and-economy.md`). Finch earns attachment in onboarding, and three things do it:
- the user picks an egg and watches it hatch
- the user names the companion
- the companion speaks only after it has a name

Finch also loses people in its first session:
- an early paywall
- energy that is never explained
- a home screen where the user is "clueless" what to do next

**What this spec covers.** A clickable HTML prototype of the Happi sequence in `finch-onboarding-teardown.md` §7.2. It keeps Finch's attachment beats and drops its friction, because our first action (a real check-in) costs the user more than Finch's free goal tick. The prototype lets the team judge the flow before any Expo work.

## Capabilities

Exact copy, layout and Happi behaviour for every screen are in `screens.md`.

- **CAP-12**
  - **intent:** A first-time user meets Happi with a scope line and starts without creating an account.
  - **success:** H1 shows the scope line and "Hatch your panda". There is no sign-in, email or account field anywhere in the flow. "I have a backup" is present.
- **CAP-1**
  - **intent:** The user picks Happi's fur-accent colour by choosing one of 5 eggs.
  - **success:** Tapping an egg recolours the centre egg within 150 ms. One egg is preselected, so "Hatch egg" works with zero picks.
- **CAP-2**
  - **intent:** The user watches the egg hatch into a cub that looks at them.
  - **success:** The hatch plays in about 2.4 s and auto-advances with no tap. With reduced motion on, it shows the static "Hello." frame.
- **CAP-3**
  - **intent:** The user names Happi, or keeps the default, in one tap.
  - **success:**
    - The field is prefilled with "Happi". "Next" works with no edit.
    - "Shuffle" swaps in another panda name.
    - The pronoun chips are optional and default to they/them.
    - The chosen name and pronouns appear in every later screen.
- **CAP-4**
  - **intent:** Happi thanks the user and asks their name; the user can skip.
  - **success:**
    - The bubble shows the chosen panda name.
    - "Skip" sits top right.
    - A typed name appears in H6 and H10. When skipped, those lines read naturally without a name.
- **CAP-5**
  - **intent:** The user answers one question about what's on their mind, and the answer changes what comes next. A user who is struggling can leave for support.
  - **success:**
    - Each of the 6 chips sets a different 2nd row in H10, mapped in `screens.md`.
    - "I'm having a really hard time" opens the SOS sheet and never enters the check-in.
    - The SOS entry stays reachable on every screen from H6 to H12.
- **CAP-6**
  - **intent:** The user does a first check-in: one mood word, with an optional note.
  - **success:**
    - Save is enabled after one word, without a note.
    - Happi is hidden while the note composer is open.
    - Save is the activation event, logged with its time since launch.
- **CAP-7**
  - **intent:** The user sees their check-in fill Happi's energy, with a one-sentence explanation at the moment it moves.
  - **success:** The energy card animates from 0 to 5/15. The explanation line is on that screen and nowhere earlier.
- **CAP-8**
  - **intent:** The user sees where Happi's growth goes next.
  - **success:**
    - The strip shows Cub as "you are here", then Little panda in full colour with "7 adventures".
    - Young panda and Grown are shown as silhouettes.
- **CAP-9**
  - **intent:** The user gets a short Today list built from their answer.
  - **success:**
    - Exactly 3 rows. Row 1 "Check in" is already done (+5).
    - Row 2 comes from CAP-5. The line shows the energy still needed (10).
- **CAP-10**
  - **intent:** The user is offered a reminder in Happi's voice only after value has been delivered.
  - **success:**
    - The preview notification uses the panda name.
    - The (simulated) native prompt appears only after a time chip is tapped.
    - "Not now" ends onboarding with no further ask.
- **CAP-11**
  - **intent:** The user lands on Home with Happi in its den, the energy card and the Today list.
  - **success:** Home reflects 5/15, the 3 Today rows and the chosen colour and name. Reloading with `?new` replays from H1.

## Constraints

- **Happi is never a dependent.**
  - No "baby", no "help Happi", no "Happi needs".
  - Energy copy says the user's practice fills it (`soul/03-character.md:191`).
- **Nothing extra in the first session:**
  - no paywall, trial, urgency or countdown
  - no streak commitment
  - no second notification ask
  - no trait screen
  - no loader
  - no multi-select areas or fake progress bar
- **Happi stays out of the way during self-disclosure.**
  - Happi is hidden whenever a text composer is open: opacity 0 and scale .96 over 200 ms, back on close.
  - Happi never mirrors distress: no frown or alarmed pose on any chip, including the H6 chips.
- **Copy rules** (`winback-copy.md`): no urgency, no loss framing, no clinical claims, no emoji.
- **Build rules:**
  - Reuse `.agents/happi.js` (rig and poses) and `.agents/happy-ui.css` (tokens). No new dependencies.
  - Reduced motion: every keyframe off and poses jump to their final state.
- **Time targets:**
  - Launch to H7 Save: 90 s or less at an unhurried pace.
  - Taps to activation: 7 or fewer with defaults kept.
  - Total: 12 screens.

## Non-goals

- Expo/React Native implementation, persistence or analytics backend. The prototype logs events to the console only.
- A real iOS notification alert, or a RevenueCat paywall. Neither is built.
- The adventure, bamboo economy, shop, Little Friends and day-2 return. These are only referenced by the growth strip and energy card.
- The thought-catch chat from the current `onboarding.html`.
- Account or sign-in UI.

## Success signal

- A first-time viewer opening `.agents/onboarding-hatch.html` can:
  - reach a saved check-in in 7 or fewer taps
  - name Happi
  - say what energy does and what Happi becomes next
  - arrive on Home
- Nobody meets a paywall, a sign-up, or a frowning panda along the way.
- Picking "I'm having a really hard time" reaches the SOS sheet in one tap.

## Assumptions

- Deliverable is a standalone HTML prototype at `.agents/onboarding-hatch.html`, ending on a Home view. This follows the existing `.agents/onboarding.html` / `home.html` pattern.
- H7 mood words are Calm, Okay, Tense, Low and Heavy. The teardown fixes the count at 5 but not the words.
- Replay uses a `?new` query parameter, like `home.html?new`.

## Open Questions

- The current EXPERIENCE.md onboarding (goal pick, thought-catch chat, paywall on first Home) conflicts with this flow. Does this prototype replace it, or sit alongside it for comparison?
- EXPERIENCE.md opens the RevenueCat paywall on first Home arrival; the teardown says no paywall in session 1. Which wins?
- Does the H7 check-in save to the same journal store as reflections, or to a separate check-in log?
