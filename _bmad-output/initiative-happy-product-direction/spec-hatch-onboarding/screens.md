# Screens: hatch onboarding

Exact copy and behaviour per screen. `{name}` is the panda name (default "Happi"). `{user}` is the user's name; when it was skipped, drop it along with its comma.

| # | Cap | Copy (exact) | User does | Happi |
|---|---|---|---|---|
| H1 | CAP-12 | H1 "Happi" · body "A panda to practise with." · scope "Happy helps you practise CBT skills. It isn't therapy and doesn't replace professional care." · CTA "Hatch your panda" · link "I have a backup" | Tap CTA | Panda-head logo, gentle bob |
| H2 | CAP-1 | H1 "Choose your egg" · body "Pick a colour. You can change it later." · CTA "Hatch egg" | Tap an egg (first one preselected) | Centre egg in a ring of 5 eggs, recolours live; the panda stays unseen until H3 |
| H3 | CAP-2 | No copy during the crack; then "Hello." | Watch; auto-advance about 1 s after "Hello." | Egg wobbles twice → crack → cub tumbles out, sits, turns its gaze to the user (~2.4 s total) |
| H4 | CAP-3 | H1 "What will you call your panda?" · body "You can change this later." · field prefilled "Happi" · chips "he/him", "she/her", "they/them" · buttons "Shuffle" / "Next" | Keep or type a name; pronoun chip optional | Sits, content |
| H5 | CAP-4 | Bubble "Thanks for hatching me. I'm {name}. What should I call you?" · placeholder "Your name" · "Skip" top right · "Next" disabled until typed | Type or skip | Stands, faces the user; hidden while the keyboard and field are focused |
| H6 | CAP-5 | Bubble "What's on your mind lately, {user}?" · single-choice chips: "Worry", "Feeling low", "Stress", "Being hard on myself", "Sleep", "Just curious" · separate text link "I'm having a really hard time" | One tap advances | Head tilt (curious); same pose for every chip |
| H7 | CAP-6 | Bubble "Let's start small. How's right now?" · words "Calm", "Okay", "Tense", "Low", "Heavy" · optional field "Anything about it? (optional)" · CTA "Save" | Tap a word, optionally write, Save | Hidden while the field is open; neutral, attentive otherwise |
| H8 | CAP-7 | Bubble "You checked in." · card "1st adventure · 5 / 15" · line "Your practice fills {name}'s energy. At 15, {name} goes exploring and brings something back." · CTA "Next" | Tap | Small hop; bolt flies to the bar (~600 ms), bar fills 0 → 5 |
| H9 | CAP-8 | Strip: "Cub" (you are here) → "Little panda" "7 adventures" (full colour) → silhouette → silhouette · line "{name} grows with every adventure." · CTA "Next" | Tap | Cub glances at the Little panda |
| H10 | CAP-9 | Card "{user}'s today" (no user: "Today") · rows: ✓ "Check in" +5 (done) · row 2 from the map below +10 · "One calm minute" +5 · line "10 more energy to the first adventure." · CTA "Go home" | Tap | Sits on the card edge |
| H11 | CAP-10 | H1 "Want a nudge from {name}?" · preview "From {name}: One small thought, if you'd like." · chips "Morning", "Midday", "Evening" · buttons "Turn on" (enabled after a chip) / "Not now" | Pick a time, then the simulated system prompt; or "Not now" | Waves |
| H12 | CAP-11 | Den scene · energy card "1st adventure · 5 / 15" · Today list (same 3 rows) | Free | Idle in the den |

## H6 → H10 row 2

| Chip | Row 2 |
|---|---|
| Worry | Catch a thought |
| Feeling low | One good thing |
| Stress | Catch a thought |
| Being hard on myself | Kinder voice |
| Sleep | Wind-down minute |
| Just curious | Catch a thought |

## SOS sheet

- **Opens from:**
  - The H6 link "I'm having a really hard time".
  - A corner "Need help now?" control on H7–H12.
- **Contents:** helpline row(s) plus one grounding exercise entry.
- **Closing:** returns the user to the screen they left. It never advances the flow.

## Event log (console)

Log these events, each with `ms_since_launch`:
- `onboarding_start`
- `egg_picked`
- `hatched`
- `named` (default kept: yes/no)
- `user_named` (skipped: yes/no)
- `focus_picked`
- `sos_opened`
- `checkin_saved` (the activation event)
- `reminder_choice`
- `home_reached`
