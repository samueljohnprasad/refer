# Adventure worlds: caption copy

Copy pass for the beats in `adventure-worlds-narrative.md` §5. One world per section; append the next world below.

Every line is written to the **strict** cap (12 words, 60 characters, one sentence, grade 6 or lower, no emoji, no "!!", no "you should"), so open decision 1 (app copy vs Happi bubbles) does not block it. Spelling follows the existing quotes (British: "travellers", "cosy").

**A** = what Happi noticed, shown at 30% of the walk. **B** = the plain mirror line, shown at 66%.

---

## 1. Bamboo Trail (steps 1 to 10)

Move: act small; pack only what helps (behavioural activation). Thread across the chapter: 1 start, 2 small steps, 3 and 5 lighten the load, 4 and 6 one step at a time, 7 the view widens, 8 rest, 9 look back, 10 found, not won.

| Step | Caption A | Caption B | Find / stage |
|---|---|---|---|
| 1 | A froggy hat hangs on an old trail sign. | The path begins right where you stand. | Froggy Bucket Hat |
| 2 | A worn track in the moss shows where to step. | Small steady steps carry you through thick bamboo. | existing Q1, trimmed |
| 3 | Tied bundles of bamboo sit where someone set them down. | A lighter load makes the next step easier. | |
| 4 | Fog hides everything except the next three steps. | You only need to see the next few steps. | |
| 5 | A small pack sits on top of the big bags. | Pack only what helps today and leave the rest. | Explorer Backpack, existing Q2 reworded |
| 6 | Each stone in the stream glows once Happi steps on it. | You can cross a stream one stone at a time. | |
| 7 | Bamboo thins to a clearing, with a pink hill far off. | Small steps brought you to this view. | **Little panda** |
| 8 | A log and a flask wait for travellers in the rain. | A rest is part of the path too. | |
| 9 | Fireflies mark every step of the path behind. | Looking back shows what you already did. | |
| 10 | A pink petal floats past a dull old medal on the bank. | This medal was never won, only found along the way. | Gold Medal, bridge to Sakura |

### Changes to the existing quotes and beats

- **Q1** ("Small steady steps carry you through the thickest bamboo grove.", 63 characters) became "Small steady steps carry you through thick bamboo." (50) to fit the cap. Meaning kept.
- **Q2** ("You don't have to carry every heavy thought. Pack only what helps today.") dropped "heavy thought" (F5: does not survive literal translation, and "carry every thought" would clash with Sakura's let-thoughts-drift move). The image is now the pack, so B5 packs *things*, not thoughts.
- **Beat 9**: the beat says the ground behind is "shorter than it felt". A shows the lit path behind; B reads it as progress ("what you already did"). Say if you want the shorter-than-it-felt reading instead.
- **Beat 10**: the petal (bridge to Sakura, pillar 5) is in A, so it is seen even if B is skipped. B states "found, never won" (pillar 3, F3) in one plain sentence. "Dull old" in A keeps the medal from reading as a trophy.

### Content schema (`CHAPTERS.stories[]`)

```yaml
- {id: bamboo-01, chapter: bamboo, step: 1,  a: "A froggy hat hangs on an old trail sign.", b: "The path begins right where you stand.", find: frogHat, stage: null, bridge: false}
- {id: bamboo-02, chapter: bamboo, step: 2,  a: "A worn track in the moss shows where to step.", b: "Small steady steps carry you through thick bamboo.", find: null, stage: null, bridge: false}
- {id: bamboo-03, chapter: bamboo, step: 3,  a: "Tied bundles of bamboo sit where someone set them down.", b: "A lighter load makes the next step easier.", find: null, stage: null, bridge: false}
- {id: bamboo-04, chapter: bamboo, step: 4,  a: "Fog hides everything except the next three steps.", b: "You only need to see the next few steps.", find: null, stage: null, bridge: false}
- {id: bamboo-05, chapter: bamboo, step: 5,  a: "A small pack sits on top of the big bags.", b: "Pack only what helps today and leave the rest.", find: backpack, stage: null, bridge: false}
- {id: bamboo-06, chapter: bamboo, step: 6,  a: "Each stone in the stream glows once Happi steps on it.", b: "You can cross a stream one stone at a time.", find: null, stage: null, bridge: false}
- {id: bamboo-07, chapter: bamboo, step: 7,  a: "Bamboo thins to a clearing, with a pink hill far off.", b: "Small steps brought you to this view.", find: null, stage: little, bridge: false}
- {id: bamboo-08, chapter: bamboo, step: 8,  a: "A log and a flask wait for travellers in the rain.", b: "A rest is part of the path too.", find: null, stage: null, bridge: false}
- {id: bamboo-09, chapter: bamboo, step: 9,  a: "Fireflies mark every step of the path behind.", b: "Looking back shows what you already did.", find: null, stage: null, bridge: false}
- {id: bamboo-10, chapter: bamboo, step: 10, a: "A pink petal floats past a dull old medal on the bank.", b: "This medal was never won, only found along the way.", find: medal, stage: null, bridge: true}
```

All 20 lines: 7 to 12 words, 31 to 55 characters.

### Two things the copy runs into in the current Return Story (`home.html` `story()`)

1. **Each caption shows for 2.4 s** (`p<at+.2` of a 12 s walk). That reads about 7 words comfortably; these lines run 7 to 12. Widening the window to `at+.3` (3.6 s) fits all 20 and still ends B before the Find card. One-token change, not made here.
2. **Reduced motion skips the whole walk** (`if(RM())return finish()`), so those users never see a caption. The story is the app's main narrative surface; it may need a static, tap-through version of A and B.

---

## 2. Sakura Summit (steps 11 to 20)

Move: let thoughts drift; look at the harsh one twice (defusion, reframing). Thread across the chapter, one new angle per beat: 11 don't chase, 12 they slow down alone, 13 look without following, 14 a thought is not a command, 15 look from the other side, 16 a thought is not who you are, 17 watch it go, 18 let it sit like a guest, 19 one at a time, 20 found, not crowned. Step 11 picks up the petal that ended Bamboo.

| Step | Caption A | Caption B | Find / stage |
|---|---|---|---|
| 11 | Happi stands still on the stairs as petals blow past. | Thoughts drift past like petals, and none need chasing. | existing Q1, trimmed |
| 12 | Petals spin round a paper windmill, and none stay. | A fast thought still slows down on its own. | |
| 13 | Blossoms strung in the order they fell hang on a peg. | You can look at a thought without following it. | Blossom Lei |
| 14 | Petals land on a stone lantern and slide right off. | A thought landing on you is not a command. | |
| 15 | Happi turns a dark petal over and finds a pale side. | A harsh thought can look softer from another side. | existing Q2 reworded |
| 16 | One pair of wings on the costume rope has no tag. | A thought is a costume, not who you are. | Fairy Wings |
| 17 | A petal leaves in the wind, and Happi does not follow. | You can watch something go and stay where you are. | |
| 18 | A tea stall sets out two cups, one for whoever passes. | A thought can sit beside you like a guest, then leave. | |
| 19 | Evening lanterns light up one at a time. | One thought at a time is enough. | |
| 20 | A small crown sits on a cairn, and the horizon glows green. | Nobody was crowned, and the crown was simply found. | Crown, bridge to Aurora |

### Changes to the existing quotes and beats

- **Q1** ("Thoughts drift past like cherry petals. You don't have to chase every one.", 74 characters, two sentences) became one sentence of 55. Meaning kept.
- **Q2** ("Reframing a harsh thought gives your mood room to breathe.") dropped the exercise name "Reframing" and the idiom "room to breathe". The image carries the move now: a dark petal, a pale underside.
- **Beat 18**: the tea stall's second cup is the "guest" image for a hard thought, kept as a simile ("like a guest") so it translates.
- **Beat 20**: the green shimmer (bridge to Aurora, pillar 5) is in A. B says the crown was found, not awarded (pillar 3, F3). It echoes Bamboo 10 on purpose: both chapter finales state the same rule in the same register.
- **Not a caption, a code string:** `REGIONS.sakura.foundLine.lei` was "Wove a Blossom Lei!". Beat 13 has Happi find the lei on a peg, so "Wove" claimed Happi made it. Changed to "Found a Blossom Lei!".

### Content schema (`CHAPTERS.stories[]`)

```yaml
- {id: sakura-11, chapter: sakura, step: 11, a: "Happi stands still on the stairs as petals blow past.", b: "Thoughts drift past like petals, and none need chasing.", find: null, stage: null, bridge: false}
- {id: sakura-12, chapter: sakura, step: 12, a: "Petals spin round a paper windmill, and none stay.", b: "A fast thought still slows down on its own.", find: null, stage: null, bridge: false}
- {id: sakura-13, chapter: sakura, step: 13, a: "Blossoms strung in the order they fell hang on a peg.", b: "You can look at a thought without following it.", find: lei, stage: null, bridge: false}
- {id: sakura-14, chapter: sakura, step: 14, a: "Petals land on a stone lantern and slide right off.", b: "A thought landing on you is not a command.", find: null, stage: null, bridge: false}
- {id: sakura-15, chapter: sakura, step: 15, a: "Happi turns a dark petal over and finds a pale side.", b: "A harsh thought can look softer from another side.", find: null, stage: null, bridge: false}
- {id: sakura-16, chapter: sakura, step: 16, a: "One pair of wings on the costume rope has no tag.", b: "A thought is a costume, not who you are.", find: wings, stage: null, bridge: false}
- {id: sakura-17, chapter: sakura, step: 17, a: "A petal leaves in the wind, and Happi does not follow.", b: "You can watch something go and stay where you are.", find: null, stage: null, bridge: false}
- {id: sakura-18, chapter: sakura, step: 18, a: "A tea stall sets out two cups, one for whoever passes.", b: "A thought can sit beside you like a guest, then leave.", find: null, stage: null, bridge: false}
- {id: sakura-19, chapter: sakura, step: 19, a: "Evening lanterns light up one at a time.", b: "One thought at a time is enough.", find: null, stage: null, bridge: false}
- {id: sakura-20, chapter: sakura, step: 20, a: "A small crown sits on a cairn, and the horizon glows green.", b: "Nobody was crowned, and the crown was simply found.", find: crown, stage: null, bridge: true}
```

All 20 lines: 7 to 12 words, 32 to 59 characters.

---

## 3. Aurora Fjord (steps 21 to 30)

Move: speak to yourself as someone worth keeping warm; wait for the lights (self-compassion). Thread across the chapter, one new angle per beat: 21 you may come in, 22 circling first is fine, 23 talk to yourself like a friend in the cold, 24 your own warmth clears a view, 25 waiting is allowed, 26 gentle repetition soothes, 27 a dark night can hold light, 28 everyone has cold days, 29 stillness shows what is already there, 30 warmth is not earned. Step 21 picks up the green shimmer that ended Sakura.

| Step | Caption A | Caption B | Find / stage |
|---|---|---|---|
| 21 | A snowy lodge has one glowing window and an open latch. | You are allowed to come in and be warm. | |
| 22 | Footprints loop around in the snow, then go inside. | It is okay to circle a while before going in. | |
| 23 | A wool beanie warms on the rack above the stove. | Speak to yourself as you would to a friend in the cold. | Cosy Beanie, existing Q1 reworded |
| 24 | Happi breathes on the frosted window and one circle clears. | Your own warmth is enough to clear a small view. | |
| 25 | Happi stays up late, and the sky stays dark and still. | It is allowed to wait while nothing happens. | **Young panda** |
| 26 | A knitted scarf on the bench repeats one soft pattern. | Gentle things done again and again can soothe you. | Nordic Scarf |
| 27 | A thin green line crosses the fjord, then fades away. | Even a long dark night can hold a little light. | existing Q2 reworded |
| 28 | Someone wrote in the lodge book: cold today, warm tea. | Cold days happen to everyone, and warm tea helps. | |
| 29 | The green lights swell, and the still water doubles them. | When you are still, you notice what is already there. | |
| 30 | A tagless sweater waits, and the air smells of salt. | You do not have to earn warmth, only accept it. | Cosy Sweater, bridge to Coast |

### Changes to the existing quotes and beats

- **Q1** ("Warmth starts with speaking to yourself like someone worth bundling up.", 71 characters) became "Speak to yourself as you would to a friend in the cold." (55). It was over the cap, and "bundling up" will not survive literal translation. The friend image keeps the kind-inner-voice move. "A friend in the cold" and not "a cold friend", which can read as aloof.
- **Q2** ("Even the longest winter night still makes room for northern lights.", 67 characters) became "Even a long dark night can hold a little light." (47). Dropped the idiom "makes room for". The lights themselves are in A, so the image is not lost.
- **Beat 25** is the Young panda step. The beat says nothing happens and that is allowed, so both captions stay on waiting and do not mention growing. Stage-ups stay unmarked in the story (F7).
- **Beat 28**: the lodge-book line "Cold today. Warm tea." is two sentences, so A carries it as one clause after a colon. B reads it as everyone's cold days, not only Happi's.
- **Beat 30**: the salt smell (bridge to Coast, pillar 5) is in A. The gull's cry is dropped to stay inside the cap. B states the chapter's version of the rule that Bamboo 10 and Sakura 20 also state: the item is found, not won. Here it is warmth that is not earned, to match the world's move. The blank tag is not shown; "tagless" carries it.

### Content schema (`CHAPTERS` entry, `stories[step] = [a, b]`)

```js
stories: {
  21: ["A snowy lodge has one glowing window and an open latch.", "You are allowed to come in and be warm."],
  22: ["Footprints loop around in the snow, then go inside.", "It is okay to circle a while before going in."],
  23: ["A wool beanie warms on the rack above the stove.", "Speak to yourself as you would to a friend in the cold."],
  24: ["Happi breathes on the frosted window and one circle clears.", "Your own warmth is enough to clear a small view."],
  25: ["Happi stays up late, and the sky stays dark and still.", "It is allowed to wait while nothing happens."],
  26: ["A knitted scarf on the bench repeats one soft pattern.", "Gentle things done again and again can soothe you."],
  27: ["A thin green line crosses the fjord, then fades away.", "Even a long dark night can hold a little light."],
  28: ["Someone wrote in the lodge book: cold today, warm tea.", "Cold days happen to everyone, and warm tea helps."],
  29: ["The green lights swell, and the still water doubles them.", "When you are still, you notice what is already there."],
  30: ["A tagless sweater waits, and the air smells of salt.", "You do not have to earn warmth, only accept it."],
}
```

All 20 lines: 8 to 12 words, 39 to 59 characters.

---

## 4. Cliff Coast (steps 31 to 40)

Move: step back to see the horizon; play counts (distancing, pleasant activity). Thread across the chapter, one new angle per beat: 31 a wave looks huge up close, 32 step back a little at a time, 33 a small silly thing brightens the walk, 34 stepping back shows the whole sea, 35 look close, then look wide, 36 play is part of feeling better, 37 one light minute is worth having, 38 a loud thing can be a small thing, 39 watch the waves without riding each one, 40 something as big as the sea can be gentle. Step 31 picks up the salt smell that ended Aurora.

| Step | Caption A | Caption B | Find / stage |
|---|---|---|---|
| 31 | Happi watches the surf from too close and gets soaked. | A wave looks huge when you stand right next to it. | |
| 32 | The path zigzags up the cliff, and each turn shows more sea. | You can step back a little at a time. | |
| 33 | Star-shaped sunglasses sit on a rock on the beach. | A small, silly thing can brighten the walk. | Star Shades |
| 34 | From the cliff top, the big wave is one small line. | Stepping back shows the whole sea, not one wave. | existing Q1 reworded |
| 35 | Happi studies a tide pool, then walks back to look wide. | Look close when you need to, then look wide again. | |
| 36 | A driftwood ukulele leans against the lifeguard hut. | Play is part of feeling better, not a break from it. | Ukulele, existing Q2 reworded |
| 37 | Happi flies a kite tied to a fence, for no reason. | One light minute is still worth having. | |
| 38 | Gulls squabble over one chip while the horizon stays wide. | A loud thing can still be a small thing. | |
| 39 | At dusk the lighthouse lights up, one sweep at a time. | You can watch the waves without riding each one. | |
| 40 | A spiral shell hums like the sea, and warm wind blows sand. | Even something as big as the sea can be gentle. | Shell, bridge to Dunes |

### Changes to the existing quotes and beats

- **Q1** ("Stepping back lets you see the whole horizon instead of one rough wave.", 71 characters) became "Stepping back shows the whole sea, not one wave." (48). Over the cap before; "horizon" stays in the world, in beat 38.
- **Q2** ("Playfulness isn't a distraction from healing. It's part of the rhythm.", two sentences, 70 characters) became one sentence of 51: "Play is part of feeling better, not a break from it." "Healing" read clinical, and "the rhythm" does not translate literally.
- **Beat 31**: Happi is soaked, which is a small joke, not a failure (pillar 4). B sets the chapter's problem: a wave looks huge from right beside it.
- **Beat 33**: the shades open the play thread early, so beat 36 is not the first time play appears. B stays on the walk, not on the exercise.
- **Beat 37**: "for no reason" stays in A, since Happi goes out of curiosity (pillar 1). B says a light minute is worth having and does not claim it fixes anything.
- **Beat 39**: B is the observer move in plain words, "watch the waves without riding each one". It echoes Sakura 17 on purpose: both say you can watch something and stay put.
- **Beat 40**: the warm wind and sand (bridge to Dunes, pillar 5) are in A. The finale does not repeat the found-not-won line of Bamboo 10, Sakura 20 and Aurora 30; the shell is the quiet sea, and B closes the chapter on that. If you want the rule to land at every chapter end, swap B for "Nobody won the shell. It was simply here to find." (two sentences, so it needs trimming first).
- **Distancing share**: beats 31, 32, 34, 35, 38 and 39 all mirror distance; 33, 36 and 37 mirror play; 40 closes both. The chapter has two moves, so the split is deliberate.

### Content schema (`CHAPTERS` entry, `stories[step] = [a, b]`)

```js
stories: {
  31: ["Happi watches the surf from too close and gets soaked.", "A wave looks huge when you stand right next to it."],
  32: ["The path zigzags up the cliff, and each turn shows more sea.", "You can step back a little at a time."],
  33: ["Star-shaped sunglasses sit on a rock on the beach.", "A small, silly thing can brighten the walk."],
  34: ["From the cliff top, the big wave is one small line.", "Stepping back shows the whole sea, not one wave."],
  35: ["Happi studies a tide pool, then walks back to look wide.", "Look close when you need to, then look wide again."],
  36: ["A driftwood ukulele leans against the lifeguard hut.", "Play is part of feeling better, not a break from it."],
  37: ["Happi flies a kite tied to a fence, for no reason.", "One light minute is still worth having."],
  38: ["Gulls squabble over one chip while the horizon stays wide.", "A loud thing can still be a small thing."],
  39: ["At dusk the lighthouse lights up, one sweep at a time.", "You can watch the waves without riding each one."],
  40: ["A spiral shell hums like the sea, and warm wind blows sand.", "Even something as big as the sea can be gentle."],
}
```

All 20 lines: 7 to 12 words, 37 to 60 characters.

---

## 5. Starlight Dunes (steps 41 to 50)

Move: pause at the oasis; look at a bigger sky (rest, perspective). Thread across the chapter, one new angle per beat: 41 going on without rest leads in circles, 42 rest before you are worn out, 43 small signs point to somewhere kind, 44 you do not have to cross it all today, 45 pausing is not quitting, 46 at night, looking up is enough, 47 not every worry needs keeping, 48 a big sky makes worries small, 49 a long journey has rest built in, 50 nothing raced for, only found. Step 41 picks up the warm wind and sand that ended Cliff Coast.

| Step | Caption A | Caption B | Find / stage |
|---|---|---|---|
| 41 | Footprints circle a mirage, and the walker never stopped. | Going on without rest can lead you in circles. | |
| 42 | A shade tent sets out a canteen, ready for anyone. | You can rest before you are worn out. | |
| 43 | A bandana tied to a post marks where the oasis is. | Small signs can point you to somewhere kind. | Bandana |
| 44 | Every crest shows a farther crest, and Happi sits instead. | You do not have to cross the whole desert today. | |
| 45 | The ripples settle, and the oasis pool holds the whole sky. | Pausing is not quitting but part of crossing the dunes. | existing Q1 reworded |
| 46 | A pointed hat hangs on a brass telescope. | At night, looking up is enough to do. | Wizard Hat |
| 47 | Tally marks in the sand are wiped away by the wind. | Not every worry needs to be kept and counted. | |
| 48 | The stars come out in order, and Happi lies back. | A sky this big makes today's worries look small. | existing Q2 reworded |
| 49 | A slow caravan passes with its rest stops marked on a map. | A long journey has rest built into it. | |
| 50 | A star cape rests on a cairn, with a green shoot nearby. | Nothing was raced for here, and the cape was simply found. | Star Cape, bridge to Glen |

### Changes to the existing quotes and beats

- **Q1** ("Pausing at the oasis isn't quitting. It's how travellers cross the dunes.", two sentences, 73 characters) became one sentence of 55: "Pausing is not quitting but part of crossing the dunes." A on the same beat shows the ripples settling, so the pause and the still pool read together.
- **Q2** ("Worry shrinks when you look up at a sky bigger than today's to-do list.", 71 characters) became "A sky this big makes today's worries look small." (48). "To-do list" is an everyday idiom that may not translate well, and "shrinks" reads like a promise.
- **Beat 41**: the mirage and the walker who never stopped carry the chapter's weather, pushing on when empty. B states the cost in plain words and does not scold.
- **Beat 44**: B is the opposite of the endless crest in A, with no mention of effort or failure.
- **Beat 47**: the tally marks are the worry image (pillar 2). B says not every worry has to be kept. It does not repeat Sakura's "thoughts drift past": there the thought leaves by itself, here you stop keeping count.
- **Beat 50**: the green shoot (bridge to Glen, pillar 5) is in A. The damp air is dropped to stay inside the cap. B states the found-not-won rule of Bamboo 10, Sakura 20 and Aurora 30, in this chapter's words: nothing here was raced for.
- **Rest share**: beats 42, 45 and 49 carry rest and 41 carries its cost; they are spread across the chapter, with 43 on signs, 44 on not finishing, 46 to 48 on the night sky and 47 on worry.

### Content schema (`CHAPTERS` entry, `stories[step] = [a, b]`)

```js
stories: {
  41: ["Footprints circle a mirage, and the walker never stopped.", "Going on without rest can lead you in circles."],
  42: ["A shade tent sets out a canteen, ready for anyone.", "You can rest before you are worn out."],
  43: ["A bandana tied to a post marks where the oasis is.", "Small signs can point you to somewhere kind."],
  44: ["Every crest shows a farther crest, and Happi sits instead.", "You do not have to cross the whole desert today."],
  45: ["The ripples settle, and the oasis pool holds the whole sky.", "Pausing is not quitting but part of crossing the dunes."],
  46: ["A pointed hat hangs on a brass telescope.", "At night, looking up is enough to do."],
  47: ["Tally marks in the sand are wiped away by the wind.", "Not every worry needs to be kept and counted."],
  48: ["The stars come out in order, and Happi lies back.", "A sky this big makes today's worries look small."],
  49: ["A slow caravan passes with its rest stops marked on a map.", "A long journey has rest built into it."],
  50: ["A star cape rests on a cairn, with a green shoot nearby.", "Nothing was raced for here, and the cape was simply found."],
}
```

All 20 lines: 8 to 12 words, 37 to 59 characters.

---

## 6. Mushroom Glen (steps 51 to 60)

Move: walk the muddy path anyway; unseen growth counts (acceptance, slow progress). Thread across the chapter, one new angle per beat: 51 do not wait for perfect weather, 52 a little mud is part of getting there, 53 muddy boots mean someone went out and came back, 54 small pushes get through hard things, 55 not yet is not never, 56 a small thing can grow while you carry it, 57 a good moment does not need you tidy, 58 growth you cannot see still counts, 59 something good can start with no one around, 60 formed quietly, not won. Step 51 picks up the green shoot and damp air that ended Starlight Dunes.

| Step | Caption A | Caption B | Find / stage |
|---|---|---|---|
| 51 | Happi waits under a cap as a bootprint heads into the rain. | You do not have to wait for perfect weather to go out. | existing Q1 reworded |
| 52 | A line of mushroom stepping stones crosses the puddles. | A little mud is part of getting there. | |
| 53 | Rainboots wait by a mushroom door, with mud on the soles. | Muddy boots mean someone went out and came back. | Rainboots |
| 54 | A sprout pushes up through a crack in the stone. | Small pushes can get through hard things. | |
| 55 | A tiny sign beside a planted seed reads “Not yet.” | Not yet is not the same as never. | |
| 56 | A hat with a living sprout sits on an old stump. | A small thing can grow while you carry it. | Sprout Hat |
| 57 | Glowing spores drift up past travellers covered in mud. | A good moment does not need you to be tidy. | |
| 58 | Through a clear puddle, Happi sees roots spread below. | Growth you cannot see still counts. | existing Q2 reworded |
| 59 | The first bloom opens while no one is watching. | Something good can start with no one around. | |
| 60 | Dew pearls hang on a spider web as mist lifts into cloud. | The pearls formed quietly, and no one had to win them. | Pearls, bridge to Harbor |

### Changes to the existing quotes and beats

- **Q1** ("A muddy path just means you're out living instead of waiting for perfect weather.", 81 characters) became "You do not have to wait for perfect weather to go out." (53). The rain and the bootprint in A already show the muddy path, so B keeps only the move.
- **Q2** ("Quiet growth beneath the surface still counts long before anyone sees blooms.", 77 characters) became "Growth you cannot see still counts." (35). The roots in A carry "beneath the surface"; B keeps "still counts", the part that matters.
- **Beat 55**: the sign's "Not yet." is kept as a curly-quoted line inside A, since it is the beat. B reads it plainly: not yet is not the same as never.
- **Beat 57**: the beat says the travellers "do not mind" the mud. A shows them glowing and muddy; B says a good moment does not need you to be tidy.
- **Beat 59**: "no one is watching and that is fine" is split. A shows the bloom opening unwatched; B says something good can start with no one around.
- **Beat 60**: the dew pearls on a web (bridge to Harbor, pillar 5) are in A, with the mist lifting into cloud. B states the found-not-won rule of Bamboo 10, Sakura 20, Aurora 30 and Dunes 50 in this chapter's words: the pearls formed quietly. A uses the dew-pearl fiction (F6, open decision 3), so the Find belongs to the Glen as written. If decision 3 swaps Pearls with Shell, beat 60 A and B need rewriting.

### Content schema (`CHAPTERS` entry, `stories[step] = [a, b]`)

```js
stories: {
  51: ["Happi waits under a cap as a bootprint heads into the rain.", "You do not have to wait for perfect weather to go out."],
  52: ["A line of mushroom stepping stones crosses the puddles.", "A little mud is part of getting there."],
  53: ["Rainboots wait by a mushroom door, with mud on the soles.", "Muddy boots mean someone went out and came back."],
  54: ["A sprout pushes up through a crack in the stone.", "Small pushes can get through hard things."],
  55: ["A tiny sign beside a planted seed reads “Not yet.”", "Not yet is not the same as never."],
  56: ["A hat with a living sprout sits on an old stump.", "A small thing can grow while you carry it."],
  57: ["Glowing spores drift up past travellers covered in mud.", "A good moment does not need you to be tidy."],
  58: ["Through a clear puddle, Happi sees roots spread below.", "Growth you cannot see still counts."],
  59: ["The first bloom opens while no one is watching.", "Something good can start with no one around."],
  60: ["Dew pearls hang on a spider web as mist lifts into cloud.", "The pearls formed quietly, and no one had to win them."],
}
```

All 20 lines: 6 to 12 words, 33 to 59 characters.

---

## 7. Cloud Harbor (steps 61 to 70)

Move: turn the static down; get curious instead of critical. Thread across the chapter, one new angle per beat: 61 it is hard to hear yourself in noise, 62 turn the noise down and calm thoughts are heard, 63 a little help makes noise softer, 64 when it is quiet you can tell which way feels right, 65 ask what is out there, not what is wrong, 66 curiosity is reason enough to go, 67 curiosity lifts you higher than blame, 68 questions are a gentler way to look, 69 quiet is not empty, only clearer, 70 every trip is still yours. Step 61 picks up the cloud bank that ended Mushroom Glen. The word "harbour" is left out of the captions so the spelling question (the world is "Cloud Harbor") does not come up.

| Step | Caption A | Caption B | Find / stage |
|---|---|---|---|
| 61 | Bells ring, gulls shout, and crates bang all at once. | It is hard to hear yourself when everything is loud. | |
| 62 | A dockhand turns a lever, and the signal horn gets quieter. | Turn the noise down, and calm thoughts can be heard. | existing Q1 reworded |
| 63 | A pair of headphones rests on an old desk by the pier. | A little help can make the noise softer. | Cozy Headphones |
| 64 | A weather vane stops spinning as the noise drops. | When it is quiet, you can tell which way feels right. | |
| 65 | A cloud-ship crew looks up and asks what is up there. | You can ask what is out there, not what is wrong. | |
| 66 | A jetpack waits on the pier with a sign: “For the curious.” | Being curious is reason enough to go somewhere. | Jetpack |
| 67 | Happi climbs to the top rung, once too high as a cub. | Curiosity can lift you higher than blaming yourself. | **Grown panda**, existing Q2 reworded |
| 68 | Happi asks the cloud birds about the islands drifting by. | Asking questions is a gentler way to look at things. | |
| 69 | Dusk lanterns glow, and one clear bell rings. | Quiet does not mean empty, only clearer. | |
| 70 | Rose-tinted shades sit on the top lamp, above dotted routes. | Every trip you took is still yours to walk again. | Heart Shades, bridge to Wander |

### Changes to the existing quotes and beats

- **Q1** ("Turning down harsh inner static lets your calmest thoughts come through.", 71 characters) became "Turn the noise down, and calm thoughts can be heard." (52). "Inner static" and "come through" are metaphors that may not survive literal translation; the horn and the lever in A carry the image, and "heard" is literal.
- **Q2** ("Curiosity lifts you higher than self-criticism ever could.", 58 characters) became "Curiosity can lift you higher than blaming yourself." (52). It already fit the cap, but "self-criticism" is an abstract word and "lifts you higher" is only a figure. The ladder in A makes "higher" literal, and "blaming yourself" is plain.
- **Beat 67** is the Grown panda step. Beat 25 kept its stage-up unmarked, but here the beat itself is the cub's rung, so A keeps it. The picture shows the growth and no caption names the stage (F7).
- **Beat 66**: the sign's "For the curious." stays in A in curly quotes, as in Glen 55. B says curiosity is reason enough to go, which is pillar 1.
- **Beat 70**: the dotted routes (bridge to Wander, pillar 5) are in A. B is the nothing-lost line (AD-C12), because after the last Find the rule that matters is that everything stays: every trip is still yours. It leaves out the found-not-won line of Bamboo 10, Sakura 20, Aurora 30, Dunes 50 and Glen 60. If you want the rule at this chapter end too, swap B for "Nobody earned the shades. They were simply found." (two sentences, so it needs trimming first). The Wander pool then reads as revisits (narrative §7), so B does not promise anything Wander does not deliver.
- **Beat 69**: B is the chapter's payoff in plain words: quiet is clarity, not emptiness. It does not repeat 62, which was about turning the noise down.

### Content schema (`CHAPTERS` entry, `stories[step] = [a, b]`)

```js
stories: {
  61: ["Bells ring, gulls shout, and crates bang all at once.", "It is hard to hear yourself when everything is loud."],
  62: ["A dockhand turns a lever, and the signal horn gets quieter.", "Turn the noise down, and calm thoughts can be heard."],
  63: ["A pair of headphones rests on an old desk by the pier.", "A little help can make the noise softer."],
  64: ["A weather vane stops spinning as the noise drops.", "When it is quiet, you can tell which way feels right."],
  65: ["A cloud-ship crew looks up and asks what is up there.", "You can ask what is out there, not what is wrong."],
  66: ["A jetpack waits on the pier with a sign: “For the curious.”", "Being curious is reason enough to go somewhere."],
  67: ["Happi climbs to the top rung, once too high as a cub.", "Curiosity can lift you higher than blaming yourself."],
  68: ["Happi asks the cloud birds about the islands drifting by.", "Asking questions is a gentler way to look at things."],
  69: ["Dusk lanterns glow, and one clear bell rings.", "Quiet does not mean empty, only clearer."],
  70: ["Rose-tinted shades sit on the top lamp, above dotted routes.", "Every trip you took is still yours to walk again."],
}
```

All 20 lines: 7 to 12 words, 40 to 60 characters.

---

## 8. Wander (step 71 onward)

Move: none new. Wander is a revisit: Happi walks back to a place it already knows, and the place remembers what was found there. There are 21 Finds and 21 callbacks, one per Find, so the callback is the Find's own place. After step 70 every Find is owned, so the read-back (narrative §7) needs no check.

- **A** (new, 21): the place after the Find. Each line says where the Find was, with "still", "once" or "again", so it reads as a return. The item stays with Happi; nothing is hung back up, so A is true whether or not it is worn and needs no art overlay.
- **B** (reused, 21): the mirror line the player read when they found the Find, word for word. Wander repeats what the world taught, as a refrain.

| World | Find | Caption A | Caption B |
|---|---|---|---|
| Bamboo Trail | Froggy Bucket Hat | The old trail sign still has a hook for a froggy hat. | The path begins right where you stand. |
| | Explorer Backpack | The big bags stay stacked where a small pack once sat. | Pack only what helps today and leave the rest. |
| | Gold Medal | The bank is quiet where the dull old medal once lay. | This medal was never won, only found along the way. |
| Sakura Summit | Blossom Lei | Petals fall in new order past the peg where the lei hung. | You can look at a thought without following it. |
| | Fairy Wings | The costume rope sways with a gap where the wings hung. | A thought is a costume, not who you are. |
| | Crown | The cairn stands quiet, and the horizon still glows green. | Nobody was crowned, and the crown was simply found. |
| Aurora Fjord | Cosy Beanie | The stove still glows below the rack where the beanie hung. | Speak to yourself as you would to a friend in the cold. |
| | Nordic Scarf | Yarn waits on the bench where the scarf was found. | Gentle things done again and again can soothe you. |
| | Cosy Sweater | Salt air drifts past the spot where the sweater waited. | You do not have to earn warmth, only accept it. |
| Cliff Coast | Star Shades | Waves roll in past the rock where the star shades sat. | A small, silly thing can brighten the walk. |
| | Ukulele | The lifeguard hut still has a spot for a ukulele. | Play is part of feeling better, not a break from it. |
| | Shell | The beach is quiet where the shell once hummed. | Even something as big as the sea can be gentle. |
| Starlight Dunes | Bandana | The oasis post stands where the bandana once marked the way. | Small signs can point you to somewhere kind. |
| | Wizard Hat | The brass telescope still points up where the hat hung. | At night, looking up is enough to do. |
| | Star Cape | Dune wind brushes the cairn where the star cape rested. | Nothing was raced for here, and the cape was simply found. |
| Mushroom Glen | Rainboots | Fresh mud waits by the mushroom door where the boots stood. | Muddy boots mean someone went out and came back. |
| | Sprout Hat | A new sprout grows from the old stump where the hat sat. | A small thing can grow while you carry it. |
| | Pearls | A spider web glitters where the dew pearls once hung. | The pearls formed quietly, and no one had to win them. |
| Cloud Harbor | Cozy Headphones | The desk by the pier is tidy where headphones once rested. | A little help can make the noise softer. |
| | Jetpack | The pier sign still reads “For the curious.” | Being curious is reason enough to go somewhere. |
| | Heart Shades | The top lamp still glows above the dotted routes. | Every trip you took is still yours to walk again. |

All 21 A lines: 8 to 12 words, 44 to 60 characters. All 21 B lines are the existing wired lines.

### Pick rule (no new state)

```js
// n = adv - 70: 0 on the first Wander. One world per Adventure, so the same world never comes twice in a row.
const n = adv - 70, world = ORDER[n % 7], find = REGIONS[world].finds[Math.floor(n / 7) % 3];
// ORDER = ["bamboo","sakura","aurora","coastal","desert","meadow","cloud"]; stories live at WANDER[find] = [a, b]
```

### Content schema

```js
const WANDER = {
  frogHat: ["The old trail sign still has a hook for a froggy hat.", "The path begins right where you stand."],
  backpack: ["The big bags stay stacked where a small pack once sat.", "Pack only what helps today and leave the rest."],
  medal: ["The bank is quiet where the dull old medal once lay.", "This medal was never won, only found along the way."],
  lei: ["Petals fall in new order past the peg where the lei hung.", "You can look at a thought without following it."],
  wings: ["The costume rope sways with a gap where the wings hung.", "A thought is a costume, not who you are."],
  crown: ["The cairn stands quiet, and the horizon still glows green.", "Nobody was crowned, and the crown was simply found."],
  beanie: ["The stove still glows below the rack where the beanie hung.", "Speak to yourself as you would to a friend in the cold."],
  xmasScarf: ["Yarn waits on the bench where the scarf was found.", "Gentle things done again and again can soothe you."],
  sweater: ["Salt air drifts past the spot where the sweater waited.", "You do not have to earn warmth, only accept it."],
  starShades: ["Waves roll in past the rock where the star shades sat.", "A small, silly thing can brighten the walk."],
  guitar: ["The lifeguard hut still has a spot for a ukulele.", "Play is part of feeling better, not a break from it."],
  shell: ["The beach is quiet where the shell once hummed.", "Even something as big as the sea can be gentle."],
  bandana: ["The oasis post stands where the bandana once marked the way.", "Small signs can point you to somewhere kind."],
  witch: ["The brass telescope still points up where the hat hung.", "At night, looking up is enough to do."],
  cape: ["Dune wind brushes the cairn where the star cape rested.", "Nothing was raced for here, and the cape was simply found."],
  rainboots: ["Fresh mud waits by the mushroom door where the boots stood.", "Muddy boots mean someone went out and came back."],
  sproutHat: ["A new sprout grows from the old stump where the hat sat.", "A small thing can grow while you carry it."],
  pearls: ["A spider web glitters where the dew pearls once hung.", "The pearls formed quietly, and no one had to win them."],
  headphones: ["The desk by the pier is tidy where headphones once rested.", "A little help can make the noise softer."],
  jetpack: ["The pier sign still reads “For the curious.”", "Being curious is reason enough to go somewhere."],
  heartShades: ["The top lamp still glows above the dotted routes.", "Every trip you took is still yours to walk again."],
};
```

### What the copy runs into

- **The 60-day rule is not met.** Narrative §7 and `adventure-design.md` §7 say no repeat of a moment within 60 days. At one Adventure a day, 21 callbacks repeat every 21 days, and each world every 7. Options: accept it (a revisit that repeats reads as a ritual, and 21 days apart is long enough to forget the exact line), or write more callbacks later (a second set per Find, 21 more, reaches 42 days; 60 needs a third).
- **The item stays with Happi.** Narrative §7 said "the froggy hat hangs on the Bamboo sign again". That puts an owned item in two places, so A shows the place remembering instead. Say if you want the item shown in the scene; it needs a worn-item overlay on the existing art.
- **Wired.** `upcoming()` returns `revisit: {region, find, lines}` past the last chapter, and `story()` mounts that world and shows those lines. The saved region stays `"wander"`, so the home texts "somewhere new" and "Back from a wander" keep working. The pick uses `CHAPTERS.length` and each chapter's Finds, so an appended chapter joins the rotation once its Finds have `WANDER` entries (without one, the world's two quotes show).
- **Reduced motion** still skips the walk, so Wander captions are never shown to those users either.

---

## Where this leaves the 70

All seven worlds have a caption pair per beat (140 lines), and Wander has 21 callbacks (§8). All of it is wired. Open decisions in narrative §10 still stand: captions as app copy (this pass assumes yes), kind-group variants, Pearls or Shell, renaming Gold Medal and Crown, who edits the 140 lines.
