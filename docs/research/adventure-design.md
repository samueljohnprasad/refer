# Happi adventures: UX, UI and retention design

Research and proposal for the adventure Happi goes on when its energy is full. The mechanics (15 energy, one adventure a day, story plus reply plus Discovery, bamboo reward, Travel at Young panda) are already decided in `mascot-growth-and-economy.md` §A4 and §B. This doc covers what the adventure **feels like**, and how it brings users back without guilt.

Source tags: [F] Finch reviews, [T] Tabikaeru, [N] Neko Atsume / idle-game research, [E] mental-health gamification ethics, [OURS] our proposal.

---

## 1. What the references teach

| Product | Pattern | Lesson for Happi |
|---|---|---|
| **Finch** | Full energy unlocks the Adventure button. The bird leaves, comes back with a short story, the user picks a reply, and some trips produce a Discovery (a like or dislike) [F] | Reviewers like the bird "learning about themselves"; the complaints are about **unexplained mechanics** ([YourStory](https://yourstory.com/2022/06/app-review-self-care-pet-finch-gamifies-mental-wellbeing/amp), [Bustle](https://www.bustle.com/wellness/finch-app-review-features-price)). Explain the loop at the moment it happens (already done in H8). |
| **Tabikaeru (Travel Frog)** | The user packs the bag; **what is packed changes where the frog goes and what it brings back**. Postcards arrive while it is away, are not guaranteed, and go into an album; souvenirs fill the home ([Gamezebo](https://www.gamezebo.com/walkthroughs/how-to-play-tabikaeru-travel-frog-from-the-creators-of-neko-atsume/), [Wikipedia](https://wikipedia.com/wiki/Travel_Frog)) | The user's input shapes the trip (agency), a postcard mid-trip (anticipation) and an album (collection). This is the strongest model for us. |
| **Neko Atsume** | Progress happens while you are away; "nothing happens when you're paying attention to it" ([Ludus Novus](https://ludusnovus.net/2015/07/30/the-feline-grace-of-neko-atsume)). Research frames engagement as a habit built around **short sessions and waiting** ([White Rose](https://eprints.whiterose.ac.uk/id/document/1238777)) | The away time itself is the hook. A short check-in session is the right length; do not add things to do while Happi is away. |
| **Pokémon Sleep** | The quality of a real-life input (sleep) decides what you collect ([Fortune](https://fortune.com/2023/08/25/pokemon-sleep)) | The practice the user did can decide the destination, never the quality or the size of the reward. |
| **Idle games** | Idle players are stickier than other casual players: 18% vs 10.5% ([GameAnalytics](https://www.gameanalytics.com/blog/how-to-keep-players-engaged-and-coming-back-to-your-idle-game)) | Away-and-return loops retain well on their own; no streak pressure is needed. |

**Ethics** [E]:
- Variable rewards and loss framing can exploit cognitive biases. Points and comparison may be inappropriate for users in distress ([PMC systematic review](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6617915/), [Cambridge](https://cambridge.org/core/services/aop-cambridge-core/content/view/S2732527X21004260)).
- "Mental health is not a prize to be won" ([Reay et al.](https://eprints.soton.ac.uk/496242/1/Reay_Treating_Symptoms_or_Treating_Causes.pdf)).
- **Rule [OURS]:** randomness is allowed in *what* Happi finds, never in *whether* the user is rewarded. Every adventure returns something.

---

## 1b. Finch adventure, screen by screen (Mobbin)

Flows: [Home](https://mobbin.com/flows/3d7419f7-170f-4d1a-ba39-4c921ea3a019), [Starting an adventure](https://mobbin.com/flows/0ca9e935-350c-418e-87ed-a2f4a4ec65c6), [Chatting with Birb](https://mobbin.com/flows/6af44145-2846-4ab8-857a-3225dc3f8760), [Quests](https://mobbin.com/flows/4978c413-9c53-4ea9-83de-4b6f921add1c).

| # | Moment | What the screen shows | Copy |
|---|---|---|---|
| 1 | Energy full | Full-screen outdoor night forest, confetti, a MAX bar with a glowing bolt, stones flying to the counter | "Woohoo! Lee drank Water and energized for Day 1" · "+139 Rainbow Stones" · Continue |
| 2 | Ready | Home den; the energy card is replaced by one big white pill button | "Start Adventure!" |
| 3 | Send-off | Bird turns and walks into the forest wearing a **red backpack**. Sheet or full screen with a track: ⚡ → bird head → dotted path → "?" ([screen](https://mobbin.com/screens/32d7a2f7-952b-4836-aa11-1714c50b2170)) | "New adventure started!" · "Lee will have something to share with you after she completes today's adventure in **7:59:56**." · Got it! |
| 4 | Away (Home) | **Home background swaps from the den to the place being explored** (forest, sky follows the time of day). Bird walks in place with its pack. Card: "Adventuring · back in 7:59:48" with the head moving along the track | "Come back later, or gain more ⚡ energy so Lee can come back sooner!" |
| 5 | Practice while away | Goal tick gives a sheet; practice shortens the trip | "Hooray! Lee found 5 Rainbow Stones and will be back 20 minutes sooner!" |
| 6 | Mid-trip event | A second bird appears next to Lee on the Home scene; the head has moved halfway along the track ([screen](https://mobbin.com/screens/e1187036-b087-4637-8600-cb6a44469fc1)) | "Lee found a friend!" |
| 7 | Story | Full-screen place scene. Speech bubble, the bird with the find and a "?". Two coloured reply cards + text link | "Cheep cheep, look what I found! There was a tree with a bunch of these tree marbles dropping." · "You found a cherry! Eat it and see if you like it." / "…Make sure not to eat too many off the tree." · "Write your own response" |
| 8 | Discovery reveal | Sunburst rays, the find floats above the bird | "Lee discovered **Cherries!**" |
| 9 | Outcome | Bubble, two result cards, confetti | "You just opened my eyes to a whole new world, cheep!" · "New Discovery · Loves Cherries" · "Lee gained +5.5 Compassion" · "Reflect on story" · Done |
| 10 | Place progress | Path of nodes: flag → cherry (found) → "?" | "Day 2 of exploring Finchie Forest · 3% complete" |
| 11 | Home after | Den returns; a thought bubble with cherries over the bird; the energy card becomes a summary | "1st Adventure completed! Lee discovered Cherries today" |
| 12 | Profile | Discoveries grid with "???" tiles; **Locations** album with a photo tile ("Finchie Forest 1%") and locked tiles, "1 / 24" ([screen](https://mobbin.com/screens/e7f40efd-01a8-4f03-828e-31db0c35dbc2)) | — |
| 13 | Quests | Special quests tie adventures to goals | "Evolve Lee to a Toddler · Go on 7 adventures 3/7" · "Visit 2 locations 1/2" |
| 14 | Growth | Full-screen purple stage-up, pick a new colour | "Woohoo! Lee is now a Toddler!" |
| 15 | Travel | Bird in a small plane over clouds (Activities header); Travel opens at child stage | — |

**What Finch gets right:**
- The away state **changes the whole Home scene**, so the trip is visible without opening anything.
- The track with the moving head is a progress meter that reads as a journey.
- **Practice while away makes Happi come back sooner** (helpful, not punishing).
- The find is shown 3 times (story, reveal, Home thought bubble), so it sticks.
- Each place is a long-term collection (% complete, 24 places).

**What we change:**
- **Timer.** Finch's is **8 h**. We use a shorter trip, or "back next time you open after X"; see the open questions.
- **Stat gains.** "+5.5 Compassion" reads as a score of the user's kindness. Drop the numbers and keep the like/dislike Discovery.
- **The "?" endpoint** stays, but our Ready card names the region.
- **Free-text "Write your own response"** is kept but not stored (as Finch does), which matches our privacy rules.
- **Confetti on every return** is heavy for us. Save the burst for the Discovery and milestones.

---

## 2. Design principles [OURS]

1. **Happi has a life; the user is not its keeper.** Happi goes because it is curious, not because it needs the user. No "Happi is waiting", no "Happi missed you".
2. **The practice shapes the trip.** What the user practised picks the region, as packing does in Tabikaeru. The practice gets a visible consequence without grading it.
3. **Always a floor, sometimes a sparkle.** Every return brings a story, a postcard and bamboo. Only the *kind* of find varies (a rare postcard, a souvenir, a Discovery).
4. **The story mirrors the skill, never teaches it.** Small, warm metaphors for CBT moves (looking twice, one small step, breathing out), with no lessons and no "you should".
5. **Absence costs nothing.** No energy means no adventure that day, and Happi rests in the den looking content. Nothing decays or is lost.
6. **One short ritual a day.** Send-off plus return is 60 s or less in total. Users can tap through everything.

---

## 3. The loop

```mermaid
flowchart LR
  C[Charging<br/>practices fill energy] --> R[Ready<br/>Happi packs, button glows]
  R --> S[Send-off<br/>user taps 'Off you go']
  S --> A[Away 30 min<br/>den empty + note]
  A --> P[Postcard mid-trip<br/>optional, ~50%]
  A --> B[Back<br/>next open after 30 min]
  B --> ST[Story card + reply]
  ST --> F[Finds: postcard, bamboo,<br/>sometimes souvenir / Discovery]
  F --> H[Home: phase 2<br/>practices pay bamboo, chat once]
```

| State | Den scene | Primary control | Copy example |
|---|---|---|---|
| Charging | Happi idle, energy card shows x/15 | Today rows | "10 more energy to today's adventure." |
| Ready | Happi with a little pack, looking at the door | **"Off you go"** (chunky green) | "{name} is ready to explore." |
| Away | Empty cushion, a note pinned on the wall, the door ajar | Note opens a sheet: "Gone to the Thought Woods. Back soon." | — |
| Postcard arrived | A postcard pinned to the note | Tap to flip it | "From the Misty Lake: the water was very still." |
| Back | Happi at the door, pack on the floor, a sparkle | **"Hear the story"** | "{name} is back." |
| Returned | Happi relaxed, the new souvenir placed | Phase-2 rows (bamboo) | — |

**Timing:**
- 30 min away (ours; Finch does not publish its timer).
- The return shows on the first open after the timer ends. The user never has to watch the timer.
- Opening SOS or a practice brings Happi home at once (already decided).

---

## 4. Where Happi goes: practice picks the region

| Practice done most today | Region | Story flavour (mirrors the skill) |
|---|---|---|
| Catch a thought | **Thought Woods** | A shadow looked like a bear; Happi looked again, and it was a stump. |
| One good thing | **Sunny Meadow** | Happi found one wild strawberry and saved the moment. |
| Kinder voice | **Echo Hills** | Happi practised saying nice things to its echo. |
| Wind-down / calm minute | **Misty Lake** | Happi watched the ripples until they went flat. |
| Check-in only | **Bamboo Grove** (home region) | Small cosy finds near home. |
| Mixed / tie | Random among today's practices | — |

- **Before the send-off**, the Ready card shows the region as a silhouette with "Today: somewhere in the woods". This gives curiosity without a spoiler.
- **Regions unlock with stages:**
  - Cub: 2 regions.
  - Little panda: all 5 home regions.
  - Young panda: Travel to far places (Finch child stage; each takes 50 adventures, already decided).

---

## 5. The return: story card

Layout (bottom sheet, Happy design system):
1. **Postcard art** of the region, a square illustration (the hero).
2. **Story**, 3 beats and 60 words or fewer: where Happi went, one small moment, how Happi felt. First person, in Happi's voice rules (`soul/03-character.md`).
3. **Reply chips** (3): the user picks how Happi should feel about it, or replies to Happi.
   - The chips are framed as warm reactions, never "correct" answers. All three are fine.
   - Some double as gentle skill practice. Example (Thought Woods): "Glad you looked twice" / "Stumps are sneaky" / "Brave of you".
4. **Finds row:** postcard → album, bamboo +20–40, and sometimes a souvenir (a den item) or a **Discovery** ("{name} likes rain sounds").
5. One CTA: **"Lovely"**, which closes the card. The souvenir flies to the den.

**Motion** (reuse the onboarding kit):
- The card rises with the `linear()` spring.
- The postcard flips over.
- Each find pops in turn on a stagger.
- The souvenir flies along an arc into the den.
- The Discovery lands with a small heart burst.

---

## 6. Retention levers, honestly scored

| Lever | Mechanism | Happi version | Guardrail |
|---|---|---|---|
| **Anticipation** | Away timer, mid-trip postcard [T][N] | 30 min away; ~50% chance of a postcard | The postcard is a bonus only; never "check now or lose it" |
| **Curiosity** | Unknown outcome | Region silhouette before the trip; story revealed on return | — |
| **Agency** | Input shapes output [T] | Practice picks the region; the reply shapes Discoveries | Never ranks or grades the practice |
| **Collection** | Album, souvenirs [T] | Postcard album per region with "12 / 30 found"; souvenirs placed in the den | No timed or limited postcards in the core album (seasonal ones live in events) |
| **Identity** | Pet personality grows [F] | Discoveries build a likes/dislikes profile ("Your panda" page) | — |
| **Growth** | Stage milestones | Adventure count → Little panda at 7 | Count only goes up |
| **Return ritual** | Daily habit [N] | Send-off + return ≤ 60 s | No streak counter on the adventure |
| **Social** (later) | Share | Export a postcard as an image | Opt-in; no names on the image |

**Not used:**
- loss framing ("Happi will be sad")
- countdowns to lose items
- leaderboards
- paid speed-ups of the timer
- duds or empty returns

---

## 7. Content volume (the real risk)

- One adventure a day is 365 stories a year. Finch reviewers do not complain about repetition, but our audience reads closely and a repeated story breaks the illusion.
- **Plan:** each story is built from handwritten parts:
  - region intro (6 per region)
  - moment (12 per region, tagged by skill)
  - feeling line (8)
  - 5 regions × 12 moments gives 60 core moments.
- Write moments by hand; template only the intro and the feeling line.
- **No repeat of a moment within 60 days.** Rare hand-written "special" stories land on milestones (1st, 7th and 25th adventure, and the hatchday).
- Postcard art: 1 per moment (60), plus 5 rare ones. Souvenirs: 3 per region at launch.

---

## 8. Notifications

- **No new permission ask.** Reuse the H11 reminder, only if the user turned it on.
- At most one adventure ping a day: "{name} is back with a story." (Happi's voice, no urgency).
- No ping when the adventure was never sent. Never "your panda is waiting".

---

## 9. UI pieces to build (prototype order)

1. **Home den states** (Charging / Ready / Away / Back) in `onboarding-hatch.html` H12 or `home.html`.
2. **Send-off moment:**
   - Happi waves, walks out the door, the door swings shut.
   - The note appears.
   - A light haptic buzz.
3. **Story card sheet** with postcard flip, reply chips and the finds row.
4. **Postcard album:** a grid by region, with silhouettes for unfound postcards.
5. **"Your panda" page:** Discoveries, adventure count, stage strip (reuse H9).
6. **Region map:** later, with Travel.

---

## 10. Metrics

| Metric | Target signal | Guardrail |
|---|---|---|
| Send-off rate (energy-full days that become sends) | > 80% | — |
| Return-open rate (returns seen within 24 h) | > 70% | — |
| D7 / D30 retention: adventure users vs non-users | Uplift | — |
| Reply chip use | > 60% | — |
| Album opens per week | ≥ 1 | — |
| Notification opt-out after adventure pings | No rise | Rise = pings feel pushy |
| Sessions opened only to see the return, with no practice | Watch | High = loop detached from practice |

---

## 11. Open questions

1. Trip length. Finch uses **8 h**, and practising while away shortens it by 20 min per goal. Ours could be 30 min, Finch-style 8 h with practice shortening it, or overnight (Tabikaeru-like). A long trip makes the away scene the Home state for most of the day.
2. Should the reply chips feed CBT practice data (for example, counted as a micro-reframe), or stay purely playful? Counting them risks gamifying therapy.
3. Who writes the 60 moments: content team, or AI-drafted and human-edited? Voice rules must hold.
4. Postcard sharing: in v1 or later?
5. Users who are struggling (low check-ins): do they get a softer region bias (Misty Lake, Bamboo Grove)? This must not feel like being watched.
