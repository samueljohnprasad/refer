# Adventure worlds: narrative design

Story design for the 7 worlds in the chapter table (`CHAPTERS` in `happi-closet.js`, architecture AD-C9): Bamboo Trail, Sakura Summit, Aurora Fjord, Cliff Coast, Starlight Dunes, Mushroom Glen, Cloud Harbor. 10 steps each, 70 in total, then Wander.

Method: the `game-storytelling` skill (premise and pillars, verb and reward audit, topology, state, quest spec, environmental beats). Mechanics are not touched here: they are fixed in `mascot-growth-and-economy.md` and AD-C1 to AD-C20. This doc is what each Adventure **says and shows**. It supersedes §4 of `adventure-design.md` (5 practice-picked regions); AD-C9 replaced that with the chapter table.

---

## 1. Audit: what the skill found

| # | Finding | Severity | Fix |
|---|---|---|---|
| F1 | A world has 2 captions (`REGIONS[x].quotes`) and 3 Finds. Steps 1 to 10 in a world therefore play the **same 12 s walk**; only 3 of 10 differ (the Find card). A user on step 7 has seen the story 6 times. | High | Give every step its own two captions (§5). 70 pairs, hand-written. |
| F2 | Region is no longer picked by practice (AD-C9: `send` takes no region). The one agency hook left is the story variant keyed to the latest completion kind, and no variant content exists. | Medium | Bounded variant rule (§6). Ship the base 70 pairs first. |
| F3 | Chapter finales are a **Gold Medal** (Bamboo, step 10) and a **Crown** (Sakura, step 20). They read as trophies for finishing. `adventure-design.md` cites "mental health is not a prize to be won". | Medium | Keep the items, change the fiction: Happi **finds** them, nobody awards them (beats 1.10 and 2.10). |
| F4 | Step 71 onward: `REGIONS.wander.quotes = REGIONS.bamboo.quotes`. After 70 Adventures the story is the Bamboo Trail's two lines forever. | High | Wander pool of revisits with Find callbacks (§7). |
| F5 | Voice. Captions run 12 to 14 words (Happi bubbles are capped at 12 words / 60 characters, `soul/03-character.md`). "heavy thought" and "Reframing" break the translate-literally and no-exercise-wording rules. | Low | Decide: captions are **app copy**, not Happi speech (recommended). Rewrite those two lines. |
| F6 | Mushroom Glen's last Find is **Pearls**, which belong to the coast. | Low | Diegetic fix: dew pearls strung on a web (beat 6.10). Alternative: swap with Shell. Product call. |
| F7 | Stage-ups land mid-chapter: Little at 7 (Bamboo step 7), Young at 25 (Aurora step 5), Grown at 67 (Cloud step 7). Nothing in the story marks them. | Low | Anchor each to a beat (§4). |

What is already right: no fail state, nothing lost (AD-C12), every return pays (return pay is flat), Finds are found and never sold, practice never grades the story. The skill's "reward audit" passes: the loop rewards showing up, not performance.

---

## 2. Premise, theme, pillars

**Premise.** A curious panda cub, Happi, walks a long trail through seven places, collecting small keepsakes people left behind, wanting to see what is past the next hill. Nothing is chasing it.

**Theme.** *What do you notice when you are not in a hurry?* Each world gives one answer, and each answer mirrors one CBT move without teaching it.

**Pillars** (every story must keep all five):

1. **Happi goes because it is curious.** Never because it needs the user (`adventure-design.md` principle 1; voice rules ban "missed", "waiting").
2. **The world mirrors a skill. It never teaches one.** Small image, one gentle line, no "you should", no technique names.
3. **Found, never won.** Every keepsake is something Happi comes across, including the finale ones. Nothing is awarded for finishing.
4. **Nothing is lost and nothing fails.** No dead ends, no empty returns, no countdown on a story.
5. **No hard borders.** Every world's last beat shows the first sign of the next world (a petal on the water, a green shimmer, a grain of sand). The trail reads as one place.

**Tone and POV.** Quiet, concrete, a little wry. Captions are about what Happi noticed and a plain line the user can take or leave. Happi has no feelings *about the user* and makes no demands.

**Topology.** Linear spine, hub-and-spoke by world: 7 worlds in fixed order, 10 stops each. **No branching.** The skill's default (foldback) is for stories with choices; here the player's agency is practice, not dialogue, and Q2 in `adventure-design.md` keeps reply chips out of CBT data. Choice would add cost and no meaning.

---

## 3. The arc: seven worlds, one skill each

| # | World | Weather (the thinking trap, shown not named) | Move (the mirrored skill) | Steps | Existing anchor quotes |
|---|---|---|---|---|---|
| 1 | Bamboo Trail | Too much to carry | One small step; pack only what helps (behavioural activation) | 1 to 10 | "Small steady steps…", "You don't have to carry every heavy thought…" |
| 2 | Sakura Summit | Chasing every racing thought | Let thoughts drift; look at the harsh one twice (defusion, reframing) | 11 to 20 | "Thoughts drift past like cherry petals…", "Reframing a harsh thought…" |
| 3 | Aurora Fjord | A cold inner voice, a long dark | Speak to yourself as someone worth bundling up; wait for the lights (self-compassion) | 21 to 30 | "Warmth starts with speaking to yourself…", "Even the longest winter night…" |
| 4 | Cliff Coast | One rough wave fills the view | Step back to see the horizon; play counts (distancing, pleasant activity) | 31 to 40 | "Stepping back lets you see the whole horizon…", "Playfulness isn't a distraction…" |
| 5 | Starlight Dunes | Pushing on when empty; night worry | Pause at the oasis; look at a bigger sky (rest, perspective) | 41 to 50 | "Pausing at the oasis isn't quitting…", "Worry shrinks when you look up…" |
| 6 | Mushroom Glen | Waiting for perfect weather | Walk the muddy path anyway; unseen growth counts (acceptance, slow progress) | 51 to 60 | "A muddy path just means you're out living…", "Quiet growth beneath the surface…" |
| 7 | Cloud Harbor | Loud inner static, self-criticism | Turn the static down; get curious instead of critical | 61 to 70 | "Turning down harsh inner static…", "Curiosity lifts you higher…" |

The order is a spiral: act small, notice thoughts, warm the voice, zoom out, rest, tolerate imperfect growth, quiet the critic.

---

## 4. Stage anchors

| Stage-up | Lands on | Story anchor |
|---|---|---|
| Little panda (7) | 1.7 | Bamboo thins to a clearing; the first view of a pink hill far away. Growth feels like a wider horizon. |
| Young panda (25) | 3.5 | Happi stays up past its usual hour and watches a dark, still sky. |
| Grown panda (67) | 7.7 | Happi reaches the top rung of the harbour ladder it could not reach as a cub. |

Order on a stage-up arrival is already decided (AD-C9): Return Story, Find cards, stage-up. The anchor beat is the Return Story, so the stage-up lands as the payoff, not a surprise.

---

## 5. The 70 beats

Each Adventure is one beat. The Return Story keeps today's shape: a ~12 s walk through the world, **caption A** (what Happi noticed, at 30% progress), **caption B** (the plain mirror line, at 66%), then the Find card or "Back home, safe and sound." A beat below is the *image* for A; B is written in the copy pass under the voice rules in §8.

Beats are environmental: aftermath and objects, not narration (the skill's "show, don't tell"). Where a beat uses an existing quote, it is marked `Q`.

### 1. Bamboo Trail (cosy home world, steps 1 to 10)

| Step | Beat | Notes |
|---|---|---|
| 1 | A trailhead sign half buried in leaves, a froggy hat hanging on its post. | **Find: Froggy Bucket Hat.** First Adventure always pays a keepsake. |
| 2 | The stalks close in until the path vanishes; one worn groove in the moss shows where to step. | Q1 |
| 3 | Fallen stalks lie in neat bundles beside the path, tied by someone who stopped carrying them. | |
| 4 | Fog thins to show only the next three steps. That is all the path asks. | |
| 5 | A pile of too-big baggage, and on top of it a small pack, the right size. | **Find: Explorer Backpack.** Q2 (reword "heavy", F5) |
| 6 | A stream crossing: stone, stone, stone. Each stone glows once stepped on. | |
| 7 | The bamboo thins to a clearing. Far off, a pink hill. | **Little panda.** |
| 8 | Rain on broad leaves. A flat log and a flask left for travellers: resting is part of the path. | |
| 9 | Dusk. A line of fireflies marks the ground already covered, shorter than it felt. | |
| 10 | The stream carries up a dull old medal from some race long ago. Happi finds it on the bank. A single pink petal floats past. | **Find: Gold Medal**, found not won (F3). Bridge to Sakura. |

### 2. Sakura Summit (steps 11 to 20)

| Step | Beat | Notes |
|---|---|---|
| 1 (11) | Petals cross the stone stairs. Happi stands still and the wind carries them past. | Q1 |
| 2 (12) | A paper windmill spins. The petals spin with it and none stay. | |
| 3 (13) | A shrine peg holds a lei of blossoms, strung in the order they fell. | **Find: Blossom Lei.** |
| 4 (14) | A stone lantern: petals pile on it and slide off. It never reaches for them. | |
| 5 (15) | One dark petal among the pink. Happi turns it over; the underside is pale. | Q2 (reword "Reframing", F5) |
| 6 (16) | After a festival: costumes dry on a rope; one pair of wings has no tag. | **Find: Fairy Wings.** |
| 7 (17) | The wind picks up. A petal leaves and Happi does not follow it. | |
| 8 (18) | A tea stall with two cups out, one for whoever walks by. | |
| 9 (19) | Evening: the lanterns light one at a time, not all at once. | |
| 10 (20) | At the top, a small crown on a cairn, left by nobody. Happi finds it. Cold air; a green shimmer on the horizon. | **Find: Crown**, found not won (F3). Bridge to Aurora. |

### 3. Aurora Fjord (steps 21 to 30)

| Step | Beat | Notes |
|---|---|---|
| 1 (21) | Snow. A closed lodge, but the stove glow shows in one window. The latch is open. | |
| 2 (22) | Footprints loop in the snow, then go inside. | |
| 3 (23) | A wool beanie warming on the stove rack. | **Find: Cosy Beanie.** Q1 |
| 4 (24) | Happi's breath fogs one circle in the frosted window. It is enough to see out. | |
| 5 (25) | Happi stays up past its usual hour. The sky is dark and still. Nothing happens, and that is allowed. | **Young panda.** |
| 6 (26) | A knitted scarf on the bench, its pattern repeating like a lullaby. | **Find: Nordic Scarf.** |
| 7 (27) | A thin green line over the fjord. It fades. Nothing is wrong. | Q2 |
| 8 (28) | A shared pot of tea. The lodge book holds one-line entries: "Cold today. Warm tea." | |
| 9 (29) | The lights swell; the still fjord doubles them. | |
| 10 (30) | A sweater folded on the bed, its tag blank. Salt smell on the air, a gull's cry. | **Find: Cosy Sweater.** Bridge to Coast. |

### 4. Cliff Coast (steps 31 to 40)

| Step | Beat | Notes |
|---|---|---|
| 1 (31) | Surf crashes. Happi watches from too close and is soaked in spray. | |
| 2 (32) | A path of switchbacks. Each turn shows more sea. | |
| 3 (33) | Star-shaped sunglasses perched on a beach rock. | **Find: Star Shades.** |
| 4 (34) | From the cliff top the big wave is one small line in a wide blue. | Q1 |
| 5 (35) | Tide pools are crowded little worlds. Happi looks close, then walks back to look wide. | |
| 6 (36) | A driftwood ukulele against a lifeguard hut. | **Find: Ukulele.** Q2 |
| 7 (37) | A kite tied to a fence. Happi flies it for a minute, for no reason. | |
| 8 (38) | Gulls squabble over one chip. The horizon does not care. | |
| 9 (39) | A lighthouse comes on at dusk, one sweep at a time. | |
| 10 (40) | A spiral shell. Held to the ear, it is the whole sea, quiet. Warm wind; grains of sand in the air. | **Find: Shell.** Bridge to Dunes. |

### 5. Starlight Dunes (steps 41 to 50)

| Step | Beat | Notes |
|---|---|---|
| 1 (41) | Heat haze. Footprints circle a mirage: a traveller who never stopped. | |
| 2 (42) | A shade tent with a canteen set out, like a table laid for rest. | |
| 3 (43) | A bandana tied to a post marks the oasis. | **Find: Bandana.** |
| 4 (44) | Every crest shows a farther crest. Happi sits instead of climbing. | |
| 5 (45) | The oasis pool is still enough to hold the whole sky; ripples settle. | Q1 |
| 6 (46) | A pointed night-watcher's hat hangs on a brass telescope. | **Find: Wizard Hat.** |
| 7 (47) | Tally marks in the sand, each a worry. The wind wipes them out. | |
| 8 (48) | The stars come out in order. Happi lies back. | Q2 |
| 9 (49) | A slow caravan passes. Rest stops are marked on its map. | |
| 10 (50) | A dark cape stitched with constellations, folded on a cairn. A green shoot through the sand; damp on the air. | **Find: Star Cape.** Bridge to Glen. |

### 6. Mushroom Glen (steps 51 to 60)

| Step | Beat | Notes |
|---|---|---|
| 1 (51) | Rain. Happi hesitates under a cap; one bootprint in the mud already heads out. | Q1 |
| 2 (52) | Puddles everywhere. A line of mushroom stepping stones crosses them. | |
| 3 (53) | Rainboots by the door of a mushroom house, mud on the soles. | **Find: Rainboots.** |
| 4 (54) | A sprout pushes through a stone. Above ground, nothing; below, the roots hold. | |
| 5 (55) | A seed has been planted. The tiny sign reads "Not yet." | |
| 6 (56) | A hat with a living sprout on a stump nursery. | **Find: Sprout Hat.** |
| 7 (57) | Spore lights drift up. The mud-flecked travellers do not mind. | |
| 8 (58) | Through a glass-bottomed puddle, the roots map out underneath. | Q2 |
| 9 (59) | The first bloom opens. No one is watching and that is fine. | |
| 10 (60) | Dew pearls strung on a spider's web, found at dawn. Mist lifts into a bank of cloud. | **Find: Pearls** (F6). Bridge to Harbor. |

### 7. Cloud Harbor (steps 61 to 70)

| Step | Beat | Notes |
|---|---|---|
| 1 (61) | The harbour is loud: bells, gulls, crates, all at once. | |
| 2 (62) | A dockhand lowers the signal horn's volume with a lever. The harbour gets quieter. | Q1 |
| 3 (63) | A pair of headphones on the harbourmaster's desk. | **Find: Cozy Headphones.** |
| 4 (64) | A weather vane that pointed everywhere settles as the noise drops. | |
| 5 (65) | A moored cloud-ship's crew ask what is up there, not what is wrong with the day. | |
| 6 (66) | A jetpack parked on the pier with a sign: "For the curious." | **Find: Jetpack.** |
| 7 (67) | Happi climbs to the top rung of the tower ladder, a rung it could not reach as a cub. | **Grown panda.** Q2 |
| 8 (68) | Cloud islands drift by. Happi asks the cloud birds questions. | |
| 9 (69) | Dusk lanterns. The static is low; one clear bell rings. | |
| 10 (70) | Rose-tinted shades on the highest lamp. The harbour opens onto an open sea with dotted routes back to every world. | **Find: Heart Shades.** Bridge to Wander. |

---

## 6. State and variants

No new story state is needed. Everything the story reads is already stored.

| Read | Source | Used for |
|---|---|---|
| `step` | `adventures_completed + 1` at send | Picks the beat: `story_id = chapter + step`. Fixed at send (AD-C5). |
| `chapter` | `CHAPTERS` | World art and anchor quotes. |
| `owned Finds` | `companion_owned` | Wander callbacks (§7). |
| `lastKind` | latest completion at send (AD-C9) | Caption B variant only. |

**Variant rule (recommended).** `lastKind` never changes region, step, pay or Find (AD-C9). Group it:

- **Mind**: `catch`, `journal`, `practice`, `lesson`
- **Body**: `calm`, `habit`
- **Presence**: `checkin`, `nottoday`

Ship v1 with **one** caption B per beat (70 lines). In v2 add the three group variants to the **21 Find steps only** (63 lines), not all 70 (210). This keeps the agency hook where the story peaks and bounds the writing cost. If the answer is "no variants", AD-C9's variant clause can be dropped with no loss to progression.

---

## 7. Wander (step 71 onward)

After the 70th Adventure `send` picks from the Wander pool and pays Bamboo only (AD-C9). Today that pool is the Bamboo Trail's two quotes. Replace it with **revisits**:

- Each Wander story is a world Happi has already walked, at today's light (the art already renders day, sunset and night).
- One **callback** reads what Happi owns and puts it in the scene: the froggy hat hangs on the Bamboo sign again, the Star Cape is folded on the cairn. Reading an owned Find is the story's one meaningful read-back, with no new state.
- Pick: the world least recently visited, never the same one twice in a row, no repeated beat within 60 days (`adventure-design.md` §7).
- Content: 7 worlds × 3 callbacks = 21 short beats, plus the existing mirror lines reused as caption B.

Wander pays no Find. The floor still holds: it returns a story and Bamboo.

---

## 8. Quest spec: the chapter

Each Adventure already follows AD-C5 (`charging → ready → away → back → returned`). The chapter adds only a read-only wrapper.

| Field | Value |
|---|---|
| Trigger | Previous chapter's step 10 arrives (`from_step = previous.to_step + 1`). |
| States | `locked preview → current → complete`. **No `failed` state.** |
| Objective | None to meet: Adventures are reached by practice-filled Energy, which is already tracked. |
| Tracking | Trail map: 10 stops, done stops show their Find. Next chapter shows as a locked preview until its `from_step` (AD-C9). |
| Rewards | Flat return pay `[20, 27, 34][(step − 1) mod 3]`, plus the Find on its fixed steps. |
| Fail behavior | None. No missed step, no soft lock; absence removes nothing (AD-C12). |

### Content schema

Fits `CHAPTERS.stories[]` in AD-C9. No Ink, no Yarn: there is no dialogue to branch.

```yaml
- id: bamboo-05
  chapter: bamboo
  step: 5
  a: "…"            # what Happi noticed, from the beat above
  b: "…"            # one mirror line; later b_by_kind: {mind, body, presence}
  find: backpack    # null when the step has no Find
  stage: null       # little | young | grown on the three anchor steps
  bridge: false     # true on step 10 of each world
```

### Voice rules applied to the captions (`soul/03-character.md`)

- Second person or neutral about what Happi noticed; never "I need", "I missed you", "you should", "!!".
- One sentence per caption, grade 6 or lower, no emoji.
- No idioms that fail word-for-word translation into the 8 repo locales ("heavy", "hang in there"). Rewrite Bamboo Q2 and Sakura Q2.
- No technique or exercise names ("Reframing", "distortion").
- Decide (F5): captions are **app copy**, not Happi's speech, so the ≤12 word bubble cap does not apply. If captions count as bubbles, they have to be cut to 12 words and 60 characters.

---

## 9. Content volume

| Item | Count | Note |
|---|---|---|
| Beats (caption A seeds) | 70 | Done above, ready for the copy pass. |
| Caption A | 70 | Write by hand. |
| Caption B | 70 | 14 are the existing quotes (2 per world), reworded where flagged. |
| Wander callbacks | 21 | v1.1. |
| B variants by kind group | 63 | v2, Find steps only. |

Scene art is unchanged. The only art ask is the callback props in Wander (§7), which can be a worn-item overlay on existing scenes.

---

## 10. Open decisions

1. **Captions vs Happi's voice (F5).** App copy (recommended) or Happi bubbles with the ≤12 word cap.
2. **Variants (F2).** v1 with one caption B only (recommended), or build the three kind groups now.
3. **Pearls (F6).** Keep with the dew-pearl fiction, or swap with Shell so Pearls belong to the coast.
4. **Finale items (F3).** Keep Gold Medal and Crown with the found-not-won fiction, or rename them ("Old Medal", "Cairn Crown") so the fiction matches the name.
5. **Who writes the 140 captions.** Hand-written, or AI-drafted and human-edited. The voice rules above have to hold either way.
