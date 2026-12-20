/* Closet, Bamboo and the daily Energy -> Adventure loop for the Happy mockups. One store, read by every page.
   Spec: docs/research/mascot-growth-and-economy.md. Phase 1 (before the Adventure returns) practice pays Energy; phase 2 pays Bamboo.
   All economy writes go through earn()/arrive(); nothing else adds Bamboo. Bamboo never decays; absence changes nothing.
   Load BEFORE happi.js (both `defer`) so every .happi is dressed from its first frame:
     <script src="happi-closet.js" defer></script><script src="happi.js" defer></script>
   A .happi with data-closet="off" is never dressed. Storage: happy.closet, happy.bamboo, happy.day (all versioned, local only). */
(() => {
  const LS = { closet: "happy.closet", bamboo: "happy.bamboo", day: "happy.day", stage: "happy.stage" };
  const Q = new URLSearchParams(location.search);
  const SLOTS = [["hat", "Hat"], ["glasses", "Face"], ["neck", "Neck"], ["outfit", "Outfit"], ["back", "Back"], ["shoes", "Shoes"]]
    .map(([id, label]) => ({ id, label }));
  const SLOT_IDS = SLOTS.map(s => s.id);

  // ---- catalog (prices in Bamboo; find = earned on a Return Story, never sold; gift = hatchday gift) ----
  const I = (slot, id, name, price, extra = {}) => ({ slot, id, name, price, ...extra });
  const ITEMS = [
    I("hat", "beanie", "Beanie", 80, { gift: true }), I("hat", "sproutHat", "Sprout Hat", 100), I("hat", "headphones", "Cozy Headphones", 140),
    I("hat", "chef", "Chef Hat", 140), I("hat", "witch", "Wizard Hat", 160), I("hat", "santa", "Santa Hat", 160),
    I("hat", "frogHat", "Froggy Bucket Hat", null, { find: "bamboo" }), I("hat", "crown", "Crown", null, { find: "sakura" }),
    I("glasses", "blush", "Rosy Blush", 60), I("glasses", "roundSpecs", "Round Specs", 90), I("glasses", "sleepMask", "Sleep Mask", 90),
    I("glasses", "monocle", "Monocle", 120), I("glasses", "starShades", "Star Shades", 140), I("glasses", "heartShades", "Heart Shades", 140),
    I("neck", "bandana", "Bandana", 60), I("neck", "bowtie", "Bowtie", 80), I("neck", "xmasScarf", "Xmas Scarf", 100), I("neck", "pearls", "Pearls", 160),
    I("neck", "lei", "Blossom Lei", null, { find: "sakura" }), I("neck", "medal", "Gold Medal", null, { find: "bamboo" }),
    I("outfit", "sweater", "Sweater", 120), I("outfit", "hoodie", "Hoodie", 140), I("outfit", "overalls", "Overalls", 140),
    I("outfit", "raincoat", "Raincoat", 160), I("outfit", "dress", "Flare Dress", 200), I("outfit", "tuxedo", "Dapper Tux", 240),
    I("back", "shell", "Shell", 160), I("back", "guitar", "Ukulele", 180), I("back", "cape", "Star Cape", 220), I("back", "jetpack", "Jetpack", 300),
    I("back", "backpack", "Explorer Backpack", null, { find: "bamboo" }), I("back", "wings", "Fairy Wings", null, { find: "sakura" }),
    I("shoes", "slippers", "Slippers", 60), I("shoes", "sneakers", "Sneakers", 80), I("shoes", "rainboots", "Rainboots", 100),
  ];
  const BY_ID = Object.fromEntries(ITEMS.map(i => [i.id, i]));

  // The Return Story's Find, in order: each Adventure to a region ends in the region's next unfound Item, then Bamboo only.
  const REGIONS = {
    bamboo: { name: "Bamboo Trail", finds: ["frogHat", "backpack", "medal"],
      quotes: ["Small steady steps carry you through the thickest bamboo grove.", "You don't have to carry every heavy thought. Pack only what helps today."],
      foundLine: { frogHat: "Found a Froggy Bucket Hat!", backpack: "Found an Explorer Backpack!", medal: "Found a Gold Medal!" } },
    sakura: { name: "Sakura Summit", finds: ["lei", "wings", "crown"],
      quotes: ["Thoughts drift past like cherry petals. You don't have to chase every one.", "Reframing a harsh thought gives your mood room to breathe."],
      foundLine: { lei: "Found a Blossom Lei!", wings: "Found Fairy Wings!", crown: "Found a Crown!" } },
    aurora: { name: "Aurora Fjord", finds: ["beanie", "xmasScarf", "sweater"],
      quotes: ["Warmth starts with speaking to yourself like someone worth bundling up.", "Even the longest winter night still makes room for northern lights."],
      foundLine: { beanie: "Found a Cosy Beanie!", xmasScarf: "Found a Nordic Scarf!", sweater: "Found a Cosy Sweater!" } },
    coastal: { name: "Cliff Coast", finds: ["starShades", "guitar", "shell"],
      quotes: ["Stepping back lets you see the whole horizon instead of one rough wave.", "Playfulness isn't a distraction from healing. It's part of the rhythm."],
      foundLine: { starShades: "Found Star Shades!", guitar: "Found a Ukulele!", shell: "Found a Shell!" } },
    desert: { name: "Starlight Dunes", finds: ["bandana", "witch", "cape"],
      quotes: ["Pausing at the oasis isn't quitting. It's how travellers cross the dunes.", "Worry shrinks when you look up at a sky bigger than today's to-do list."],
      foundLine: { bandana: "Found a Bandana!", witch: "Found a Wizard Hat!", cape: "Found a Star Cape!" } },
    meadow: { name: "Mushroom Glen", finds: ["rainboots", "sproutHat", "pearls"],
      quotes: ["A muddy path just means you're out living instead of waiting for perfect weather.", "Quiet growth beneath the surface still counts long before anyone sees blooms."],
      foundLine: { rainboots: "Found Rainboots!", sproutHat: "Found a Sprout Hat!", pearls: "Found Pearls!" } },
    cloud: { name: "Cloud Harbor", finds: ["headphones", "jetpack", "heartShades"],
      quotes: ["Turning down harsh inner static lets your calmest thoughts come through.", "Curiosity lifts you higher than self-criticism ever could."],
      foundLine: { headphones: "Found Cozy Headphones!", jetpack: "Found a Jetpack!", heartShades: "Found Heart Shades!" } },
  };

  REGIONS.wander = { name: "Wander", finds: [], quotes: REGIONS.bamboo.quotes, foundLine: {} }; // past the last scene: Bamboo only, no Find

  // Scenes are exactly 10 steps each; the Adventure number picks the scene and the Find (architecture AD-C9). More scenes append here.
  const CHAPTERS = [
    { region: "bamboo", from: 1, to: 10, finds: { 1: "frogHat", 5: "backpack", 10: "medal" },
      // stories[step] = [what Happi noticed, plain mirror line]; scenes without an entry fall back to REGIONS[region].quotes
      stories: {
        1: ["A froggy hat hangs on an old trail sign.", "The path begins right where you stand."],
        2: ["A worn track in the moss shows where to step.", "Small steady steps carry you through thick bamboo."],
        3: ["Tied bundles of bamboo sit where someone set them down.", "A lighter load makes the next step easier."],
        4: ["Fog hides everything except the next three steps.", "You only need to see the next few steps."],
        5: ["A small pack sits on top of the big bags.", "Pack only what helps today and leave the rest."],
        6: ["Each stone in the stream glows once Happi steps on it.", "You can cross a stream one stone at a time."],
        7: ["Bamboo thins to a clearing, with a pink hill far off.", "Small steps brought you to this view."],
        8: ["A log and a flask wait for travellers in the rain.", "A rest is part of the path too."],
        9: ["Fireflies mark every step of the path behind.", "Looking back shows what you already did."],
        10: ["A pink petal floats past a dull old medal on the bank.", "This medal was never won, only found along the way."],
      } },
    { region: "sakura", from: 11, to: 20, finds: { 13: "lei", 16: "wings", 20: "crown" },
      stories: {
        11: ["Happi stands still on the stairs as petals blow past.", "Thoughts drift past like petals, and none need chasing."],
        12: ["Petals spin round a paper windmill, and none stay.", "A fast thought still slows down on its own."],
        13: ["Blossoms strung in the order they fell hang on a peg.", "You can look at a thought without following it."],
        14: ["Petals land on a stone lantern and slide right off.", "A thought landing on you is not a command."],
        15: ["Happi turns a dark petal over and finds a pale side.", "A harsh thought can look softer from another side."],
        16: ["One pair of wings on the costume rope has no tag.", "A thought is a costume, not who you are."],
        17: ["A petal leaves in the wind, and Happi does not follow.", "You can watch something go and stay where you are."],
        18: ["A tea stall sets out two cups, one for whoever passes.", "A thought can sit beside you like a guest, then leave."],
        19: ["Evening lanterns light up one at a time.", "One thought at a time is enough."],
        20: ["A small crown sits on a cairn, and the horizon glows green.", "Nobody was crowned, and the crown was simply found."],
      } },
    { region: "aurora", from: 21, to: 30, finds: { 23: "beanie", 26: "xmasScarf", 30: "sweater" },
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
      } },
    { region: "coastal", from: 31, to: 40, finds: { 33: "starShades", 36: "guitar", 40: "shell" },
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
      } },
    { region: "desert", from: 41, to: 50, finds: { 43: "bandana", 46: "witch", 50: "cape" },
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
      } },
    { region: "meadow", from: 51, to: 60, finds: { 53: "rainboots", 56: "sproutHat", 60: "pearls" },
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
      } },
    { region: "cloud", from: 61, to: 70, finds: { 63: "headphones", 66: "jetpack", 70: "heartShades" },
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
      } },
  ];
  const chapterAt = step => CHAPTERS.find(c => step >= c.from && step <= c.to) || null;

  // Past the last scene each Adventure revisits one Find's place: [what Happi noticed, the mirror line read when it was found]. Keyed by Find id.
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
  // No saved state: the Adventure number alone picks the world (one per Adventure, never the same twice running), then that world's Finds in turn.
  const revisit = step => {
    const n = step - 1 - CHAPTERS[CHAPTERS.length - 1].to, c = CHAPTERS[n % CHAPTERS.length], finds = Object.values(c.finds), find = finds[Math.floor(n / CHAPTERS.length) % finds.length];
    return { region: c.region, find, lines: WANDER[find] };
  };

  const LOOKS = [
    { id: "xmas", name: "Xmas", set: { hat: "santa", neck: "xmasScarf", outfit: "sweater", glasses: "blush", shoes: "slippers" } },
    { id: "explorer", name: "Explorer", set: { hat: "sproutHat", neck: "bandana", outfit: "overalls", glasses: "roundSpecs", back: "backpack", shoes: "sneakers" } },
    { id: "fairy", name: "Fairy", set: { hat: "crown", neck: "pearls", outfit: "dress", glasses: "heartShades", back: "wings", shoes: "slippers" } },
    { id: "puddle", name: "Puddle", set: { hat: "frogHat", outfit: "raincoat", glasses: "blush", back: "shell", shoes: "rainboots" } },
    { id: "astro", name: "Astro", set: { hat: "headphones", neck: "medal", outfit: "hoodie", glasses: "starShades", back: "jetpack", shoes: "sneakers" } },
    { id: "mage", name: "Mage", set: { hat: "witch", neck: "pearls", outfit: "tuxedo", glasses: "monocle", back: "cape", shoes: "slippers" } },
  ];

  // Colour: Accent = free heart colour on the Classic coat (the five hatch eggs). Coats = whole-coat presets, 150 each.
  const ACCENTS = [["lavender", "Lavender", "#D3CDEB"], ["peach", "Peach", "#F6C9A8"], ["mint", "Mint", "#BFE3CF"], ["sky", "Sky", "#BFD9F2"], ["butter", "Butter", "#F3E3A6"]]
    .map(([id, name, hex]) => ({ id, name, hex }));
  const CLASSIC = { id: "classic", name: "Classic", patch: "#252525", fur: "#FFFFFF", heart: "#D3CDEB", price: 0, minStage: 0 };
  const COAT = (id, name, patch, fur, heart, minStage) => ({ id, name, patch, fur, heart, price: 150, minStage });
  const COATS = [CLASSIC,
    COAT("matcha", "Matcha", "#4A6B4E", "#F4F9F1", "#CFE3C8", 0), COAT("cocoa", "Cocoa", "#5C4033", "#FAF0E6", "#E8B4B8", 0), COAT("sakura", "Sakura", "#8E4A64", "#FFF7FA", "#FFB7C5", 0),
    COAT("taro", "Taro", "#594F7A", "#F7F5FC", "#C9BFE8", 1), COAT("sunbear", "Sunbear", "#3B322C", "#FFF8DC", "#F5B942", 1),
    COAT("snowpuff", "Snowpuff", "#7B93AB", "#FFFFFF", "#BEE3F8", 1), COAT("redpanda", "Red Panda", "#B84A39", "#FFF3E6", "#F6C453", 1)];

  // Den: one option per slot; price 0 = starter (owned, never sold).
  const O = (id, name, price) => ({ id, name, price });
  const DEN = [
    { slot: "wall", label: "Wall", options: [O("sage", "Sage", 0), O("cream", "Cream", 80), O("lavender", "Lavender", 80), O("peach", "Peach", 80)] },
    { slot: "left", label: "Left", options: [O("monstera", "Monstera", 0), O("lamp", "Floor Lamp", 120), O("catbamboo", "Cat Bamboo", 160)] },
    { slot: "right", label: "Right", options: [O("armchair", "Armchair", 0), O("desk", "Tea Desk", 240), O("fireplace", "Fireplace", 400)] },
    { slot: "rug", label: "Rug", options: [O("lavender", "Lavender", 0), O("sageoval", "Sage Oval", 80), O("tatami", "Tatami", 160)] },
    { slot: "lights", label: "Lights", options: [O("", "None", 0), O("fairy", "Fairy Lights", 120)] },
  ];
  const DEN_DEFAULT = { wall: "sage", left: "monstera", right: "armchair", rug: "lavender", lights: "" };
  const DEN_STARTERS = ["wall:sage", "left:monstera", "right:armchair", "rug:lavender", "lights:"];

  // ---- economy numbers ----
  const RUNG = { checkin: { e: 5, b: 5 }, catch: { e: 10, b: 10 }, practice: { e: 20, b: 20 }, calm: { e: 5, b: 5 }, journal: { e: 10, b: 10 }, habit: { e: 5, b: 5 }, lesson: { e: 15, b: 15 }, nottoday: { e: 5, b: 0 } };
  const CAP = 3, DAY_CAP = 120, FULL_ENERGY_BAMBOO = 30, GIFT_BAMBOO = 100, SELL_BACK = 0.5, PICKS = 4, PICK_OFF = 0.2;
  const TRIP_MS = 30 * 60e3;
  const STAGES = [["cub", "Cub", 0], ["little", "Little panda", 7], ["young", "Young panda", 25], ["grown", "Grown panda", 67]];

  // ---- storage ----
  const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch { return false; } };
  const isoDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  const freshCloset = () => ({ v: 1, gifted: false, owned: [], found: [], equipped: {}, colour: { coat: "classic", accent: "lavender" }, coats: ["classic"],
    looks: [], den: { ...DEN_DEFAULT }, denOwned: [...DEN_STARTERS], friend: null, adv: 0, days: [] });
  const freshBamboo = () => ({ v: 1, balance: 0, ledger: [] });
  const freshDay = () => ({ v: 1, day: isoDay(), phase: "charging", energy: 0, back: 0, region: "bamboo", counts: {}, done: {} });

  // corrupt or unknown storage falls back to a bare Classic Happi with a valid zero balance
  const sane = (stored, fresh, ok) => { try { return stored && stored.v === 1 && ok(stored) ? { ...fresh, ...stored } : fresh; } catch { return fresh; } };
  const arr = x => Array.isArray(x);
  let closet = sane(read(LS.closet), freshCloset(), s => arr(s.owned) && arr(s.found) && arr(s.coats) && arr(s.looks) && arr(s.denOwned) && arr(s.days) && s.equipped && s.den && s.colour);
  let bamboo = sane(read(LS.bamboo), freshBamboo(), s => Number.isFinite(s.balance) && s.balance >= 0 && arr(s.ledger));
  let dayState = sane(read(LS.day), freshDay(), s => ["charging", "ready", "away", "back", "returned"].includes(s.phase) && s.counts);

  const listeners = new Set();
  const persist = () => { write(LS.closet, closet); write(LS.bamboo, bamboo); write(LS.day, dayState); };
  const emit = () => { try { applyAll(); } catch { /* dressing must not fail a committed write */ } listeners.forEach(fn => { try { fn(get()); } catch { /* a bad listener must not break the store */ } }); };
  const clone = x => JSON.parse(JSON.stringify(x));
  // run a mutation on copies; commit all three stores together or not at all (atomic purchases)
  const transact = mutate => {
    const snap = [clone(closet), clone(bamboo), clone(dayState)];
    let out;
    try {
      out = mutate();
      if (out && out.ok === false) throw out;
      persist();
    } catch (e) {
      [closet, bamboo, dayState] = snap;
      return e && e.ok === false ? e : { ok: false, reason: "error" };
    }
    emit(); // after the commit: a listener can never roll a saved write back
    return out || { ok: true };
  };
  const fail = reason => { throw { ok: false, reason }; };
  const get = () => ({ closet: clone(closet), bamboo: clone(bamboo), day: clone(dayState) });
  const subscribe = fn => { listeners.add(fn); return () => listeners.delete(fn); };
  window.addEventListener("storage", e => {
    if (!Object.values(LS).includes(e.key)) return;
    closet = sane(read(LS.closet), freshCloset(), () => true); bamboo = sane(read(LS.bamboo), freshBamboo(), () => true); dayState = sane(read(LS.day), freshDay(), () => true);
    emit();
  });

  // ---- bamboo ----
  const add = (amt, ev) => { bamboo.balance += amt; bamboo.ledger.unshift({ t: Date.now(), ev, amt }); bamboo.ledger.length = Math.min(bamboo.ledger.length, 200); };
  const spend = (amt, ev) => { if (bamboo.balance < amt) fail("poor"); add(-amt, ev); };
  const balance = () => bamboo.balance;
  const ledger = () => clone(bamboo.ledger);

  // ---- stage ----
  const stageIndex = () => {
    const forced = STAGES.findIndex(s => s[0] === (Q.get("stage") || read(LS.stage)));
    if (forced >= 0) { write(LS.stage, STAGES[forced][0]); return forced; }
    return STAGES.reduce((n, s, i) => (closet.adv >= s[2] ? i : n), 0);
  };
  const stage = () => { const i = stageIndex(); return { id: STAGES[i][0], name: STAGES[i][1], index: i, adventures: closet.adv, next: STAGES[i + 1] ? { name: STAGES[i + 1][1], at: STAGES[i + 1][2] } : null }; };

  // ---- items ----
  const item = id => BY_ID[id];
  const owns = id => closet.owned.includes(id);
  const sellPrice = id => { const it = BY_ID[id]; return it && it.price && !it.gift && !it.find ? Math.floor(it.price * SELL_BACK) : 0; };
  const canSell = id => owns(id) && sellPrice(id) > 0 && closet.equipped[BY_ID[id].slot] !== id;
  const equippedItems = (set = closet.equipped) => SLOT_IDS.map(s => BY_ID[set[s]]).filter(Boolean);

  const buy = id => transact(() => {
    const it = BY_ID[id];
    if (!it) fail("unknown");
    if (it.find || it.gift) fail("notforsale");
    if (owns(id)) fail("owned");
    const cost = priceOf(id);
    spend(cost, `Bought ${it.name}`);
    closet.owned.push(id); closet.equipped[it.slot] = id;
    return { ok: true, id, cost };
  });
  const sell = id => transact(() => {
    if (!owns(id)) fail("notowned");
    if (!sellPrice(id)) fail("notforsale"); // gifts and Finds are never sold
    if (!canSell(id)) fail("equipped");
    const it = BY_ID[id], amt = sellPrice(id);
    add(amt, `Sold ${it.name}`);
    closet.owned = closet.owned.filter(x => x !== id);
    return { ok: true, id, amt };
  });
  const equip = (slot, id) => transact(() => {
    if (!SLOT_IDS.includes(slot)) fail("slot");
    if (id) { if (!owns(id) || BY_ID[id].slot !== slot) fail("notowned"); closet.equipped[slot] = id; } else delete closet.equipped[slot];
    return { ok: true };
  });
  const toggle = id => !BY_ID[id] ? { ok: false, reason: "unknown" } : (closet.equipped[BY_ID[id].slot] === id ? equip(BY_ID[id].slot, "") : equip(BY_ID[id].slot, id));
  const clear = () => transact(() => { closet.equipped = {}; });
  const ownedSet = set => Object.fromEntries(Object.entries(set).filter(([, id]) => owns(id)));
  const wearLook = set => transact(() => { closet.equipped = ownedSet(set); }); // equips what is owned; the rest stays unworn
  const shuffle = () => {
    const owned = SLOT_IDS.map(s => [s, closet.owned.filter(id => BY_ID[id].slot === s)]);
    return transact(() => { closet.equipped = Object.fromEntries(owned.flatMap(([s, ids]) => { const pick = [...ids, ""][Math.floor(Math.random() * (ids.length + 1))]; return pick ? [[s, pick]] : []; })); });
  };
  const saveLook = name => transact(() => {
    if (closet.looks.length >= 3) fail("full");
    closet.looks.push({ name: name || `Look ${closet.looks.length + 1}`, set: { ...closet.equipped } });
    return { ok: true };
  });
  const deleteLook = i => transact(() => { closet.looks.splice(i, 1); });

  // today's picks: 4 buyable Items at -20%, seeded by the date. Everything stays buyable at full price all day.
  const seeded = seed => { let a = [...seed].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7); return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const picks = () => {
    const rnd = seeded(isoDay()), pool = ITEMS.filter(i => i.price && !i.gift && !i.find);
    return pool.map(i => [rnd(), i]).sort((a, b) => a[0] - b[0]).slice(0, PICKS).map(([, i]) => i.id);
  };
  const priceOf = id => { const it = BY_ID[id]; return !it || it.price == null ? null : picks().includes(id) && !owns(id) ? Math.round(it.price * (1 - PICK_OFF)) : it.price; };

  // ---- colour ----
  const coat = id => COATS.find(c => c.id === id);
  const coatUnlocked = c => stageIndex() >= c.minStage;
  const accent = id => ACCENTS.find(a => a.id === id) || ACCENTS[0];
  const palette = (col = closet.colour) => {
    const c = coat(col.coat) || CLASSIC;
    return c.id === "classic" ? { patch: c.patch, fur: c.fur, heart: accent(col.accent).hex } : { patch: c.patch, fur: c.fur, heart: c.heart };
  };
  const buyCoat = id => transact(() => {
    const c = coat(id);
    if (!c || c.id === "classic") fail("unknown");
    if (!coatUnlocked(c)) fail("locked");
    if (closet.coats.includes(id)) fail("owned");
    spend(c.price, `Bought ${c.name} coat`);
    closet.coats.push(id); closet.colour = { ...closet.colour, coat: id };
    return { ok: true, id };
  });
  const useCoat = id => transact(() => { if (!closet.coats.includes(id)) fail("notowned"); closet.colour = { ...closet.colour, coat: id }; });
  const useAccent = id => transact(() => { closet.colour = { coat: "classic", accent: accent(id).id }; });

  // ---- den ----
  const denSlot = slot => DEN.find(d => d.slot === slot);
  const denKey = (slot, id) => `${slot}:${id}`;
  const denOwns = (slot, id) => closet.denOwned.includes(denKey(slot, id));
  const denOption = (slot, id) => denSlot(slot).options.find(o => o.id === id);
  const buyDen = (slot, id) => transact(() => {
    const o = denSlot(slot) && denOption(slot, id);
    if (!o) fail("unknown");
    if (denOwns(slot, id)) fail("owned");
    spend(o.price, `Bought ${o.name} (${denSlot(slot).label})`);
    closet.denOwned.push(denKey(slot, id)); closet.den[slot] = id;
    return { ok: true };
  });
  const useDen = (slot, id) => transact(() => { if (!denOwns(slot, id)) fail("notowned"); closet.den[slot] = id; });
  const denSellPrice = (slot, id) => { const o = denOption(slot, id); return o && o.price ? Math.floor(o.price * SELL_BACK) : 0; };
  const sellDen = (slot, id) => transact(() => {
    if (!denOwns(slot, id) || !denSellPrice(slot, id)) fail("notowned");
    if (closet.den[slot] === id) fail("equipped");
    const amt = denSellPrice(slot, id);
    add(amt, `Sold ${denOption(slot, id).name} (${denSlot(slot).label})`);
    closet.denOwned = closet.denOwned.filter(k => k !== denKey(slot, id));
    return { ok: true, amt };
  });

  // ---- days logged, Energy and the Adventure ----
  const goal = () => (closet.adv < 8 ? 15 : 20);
  const daysLogged = () => closet.days.length;
  const rollDay = () => {
    if (dayState.phase === "away" && Date.now() >= dayState.back) dayState.phase = "back"; // a finished trip is Back, even if nobody asked yet
    const today = isoDay();
    if (dayState.day === today) return;
    dayState.day = today; dayState.counts = {}; dayState.done = {}; dayState.paid = 0;
    if (dayState.phase === "charging" || dayState.phase === "returned") { dayState.phase = "charging"; dayState.energy = 0; }
  };
  const day = () => {
    rollDay();
    if (dayState.phase === "away" && Date.now() >= dayState.back) { dayState.phase = "back"; write(LS.day, dayState); }
    return { ...clone(dayState), goal: goal(), left: Math.max(0, dayState.back - Date.now()) };
  };
  // the one earn rule: Energy while charging, Bamboo once the Adventure has returned. Flat per action, never scaled by effort.
  // ref: an optional task or habit id; counted per day in closet.log so Today rows and Quests derive "done" from completions (AD-C17, AD-C18)
  const earn = (kind, ref) => {
    const r = RUNG[kind];
    if (!r) return { kind, bamboo: 0, energy: 0 };
    return transact(() => {
      rollDay();
      const today = isoDay();
      if (!closet.days.includes(today)) closet.days.push(today);
      const lg = closet.log = closet.log || {}, t = lg[today] = lg[today] || {};
      t[kind] = (t[kind] || 0) + 1; if (ref) t[`${kind}:${ref}`] = (t[`${kind}:${ref}`] || 0) + 1;
      Object.keys(lg).sort().slice(0, -21).forEach(k => delete lg[k]); // three weeks covers the weekly milestones
      (dayState.done = dayState.done || {})[kind] = 1; // Today rows tick once a kind has counted today
      const out = { ok: true, kind, bamboo: 0, energy: 0, phase: dayState.phase };
      if (dayState.phase === "charging") {
        const was = dayState.energy;
        dayState.energy = Math.min(goal(), was + r.e); out.energy = dayState.energy - was;
        if (dayState.energy >= goal()) { dayState.phase = "ready"; out.phase = "ready"; out.full = true; add(FULL_ENERGY_BAMBOO, "Full energy"); out.bamboo = FULL_ENERGY_BAMBOO; }
      } else if (dayState.phase === "returned" && r.b) {
        const n = dayState.counts[kind] || 0;
        const paid = dayState.paid || 0;
        if (n >= CAP || paid >= DAY_CAP) out.capped = true;
        else { const b = Math.min(r.b, DAY_CAP - paid); dayState.counts[kind] = n + 1; dayState.paid = paid + b; add(b, ({ checkin: "Check-in", catch: "Caught a thought", practice: "Practice", calm: "Calm minute", journal: "Journal", habit: "Habit", lesson: "Lesson" })[kind]); out.bamboo = b; }
      }
      return out;
    });
  };
  const upcoming = () => { const step = closet.adv + 1, chapter = chapterAt(step); return { step, chapter, region: chapter ? chapter.region : "wander", revisit: chapter ? null : revisit(step) }; };
  const send = () => transact(() => { // no region argument: the scene table decides
    rollDay();
    if (dayState.phase !== "ready") fail("notready");
    dayState.phase = "away"; dayState.back = Date.now() + TRIP_MS; dayState.region = upcoming().region;
  });
  const skip = () => transact(() => { if (dayState.phase === "away") dayState.back = Date.now(); });
  const nextFind = () => { const step = closet.adv + 1, id = (chapterAt(step) || { finds: {} }).finds[step]; return id && !closet.found.includes(id) ? id : null; };
  // the story is over: pay the return, grant the Find (once ever), count the Adventure
  const arrive = () => transact(() => {
    if (dayState.phase !== "back" && !(dayState.phase === "away" && Date.now() >= dayState.back)) fail("notback");
    const region = dayState.region, find = nextFind(), pay = 20 + (closet.adv * 7) % 21; // 20-40
    add(pay, region === "wander" ? "Back from a wander" : `Back from the ${REGIONS[region].name}`);
    if (find) { closet.found.push(find); if (!owns(find)) closet.owned.push(find); }
    closet.adv += 1; dayState.phase = "returned";
    return { ok: true, bamboo: pay, find, region };
  });

  // ---- hatch ----
  const hatchGift = accentId => transact(() => {
    // gifted: "auto" = paid by a page opened without a hatch (preview); true = a real hatch ran. Replaying a real hatch changes nothing.
    if (closet.gifted === true || (closet.gifted && !accentId)) return { ok: true, already: true };
    if (accentId) closet.colour = { coat: "classic", accent: accent(accentId).id };
    if (closet.gifted) { closet.gifted = true; return { ok: true, already: true }; } // gift paid on an earlier visit; the real hatch only sets the heart
    closet.gifted = accentId ? true : "auto"; if (!owns("beanie")) closet.owned.push("beanie");
    add(GIFT_BAMBOO, "Hatchday gift");
    return { ok: true, bamboo: GIFT_BAMBOO };
  });

  // ---- dressing every Happi on the page ----
  const dyeTarget = p => (p.patch === CLASSIC.patch && p.fur === CLASSIC.fur && p.heart === ACCENTS[0].hex ? {} : p);
  // Life stage (Cub, Little, Young, Grown by Adventures): every dressed Happi shows the saved stage; a page that pins its own data-stage is left alone.
  // First paint is instant; when an Adventure crosses a threshold the rig plays its growth squash instead (Happi.stage).
  function growTo(el) {
    const first = el.dataset.stage === undefined;
    if (!first && !el.dataset.stageAuto) return;
    const id = stage().id;
    el.dataset.stageAuto = "1";
    if (el.dataset.stage === id) return;
    window.Happi && el._happi ? window.Happi.stage(el, id, first ? 0 : 900) : (el.dataset.stage = id);
  }
  function applyTo(el, over = {}) {
    if (!el || (el.dataset.closet === "off" && !over.gear && !over.palette)) return; // opted-out hosts are dressed only by an explicit override
    const gear = over.gear || closet.equipped, pal = over.palette || palette();
    if (!over.gear) growTo(el); // thumbnails (explicit gear) stay full-grown so Items read the same size everywhere
    SLOT_IDS.forEach(s => (gear[s] ? (el.dataset[s] = gear[s]) : delete el.dataset[s]));
    const H = window.Happi, plain = !Object.keys(dyeTarget(pal)).length;
    if (plain && !el.dataset.closetDye) { /* default colours: leave any page-set colour alone */ }
    else {
      if (plain) delete el.dataset.closetDye; else el.dataset.closetDye = "1";
      if (H && H.dye) H.dye(el, dyeTarget(pal));
      else { el.style.setProperty("--happi-patch", pal.patch); el.style.setProperty("--happi-fur", pal.fur); el.style.setProperty("--happi-heart", pal.heart); }
    }
    if (el._happi && H) { const now = SLOT_IDS.map(s => el._happi.gear[s] || "").join(); if (now !== SLOT_IDS.map(s => gear[s] || "").join()) H.outfit(el, gear); }
  }
  function applyAll() { document.querySelectorAll(".happi").forEach(el => applyTo(el)); }
  const watch = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
    if (!(n instanceof HTMLElement)) return; // the runtime rebuilds SVG nodes every frame; only HTML insertions can add a .happi
    if (n.matches(".happi")) applyTo(n);
    n.querySelectorAll(".happi").forEach(el => applyTo(el));
  })));

  // static one-Item thumbnails shared by Wardrobe and the Find card: one non-animated Happi, cropped to the Item's slot
  const CROP = { hat: "38 -22 184 184", glasses: "50 36 160 160", neck: "55 85 150 150", outfit: "30 60 200 200", back: "16 -18 228 270", shoes: "50 170 160 90" };
  const thumbHost = (it, pose = "content") => `<div class="happi" data-closet="off" data-pose="${pose}" data-yaw="${it.slot === "back" ? 150 : 24}" data-${it.slot}="${it.id}" data-crop="${CROP[it.slot]}"></div>`;
  function paintThumb(el) {
    const slot = SLOT_IDS.find(s => el.dataset[s]);
    applyTo(el, { gear: { [slot]: el.dataset[slot] }, palette: palette() });
    window.Happi.at(el, el.dataset.pose, 4000, +el.dataset.yaw); // at() draws one still frame and leaves the figure out of the animation loop
    el.querySelector("svg").setAttribute("viewBox", el.dataset.crop);
  }

  // text equivalent of what the SVG shows
  const describe = (gear = closet.equipped, col = closet.colour) => {
    const names = equippedItems(gear).map(i => i.name);
    const c = coat(col.coat) || CLASSIC;
    return `Happi is wearing ${names.length ? names.join(", ") : "nothing yet"}. Colour: ${c.id === "classic" ? `Classic, ${accent(col.accent).name} heart` : c.name}.`;
  };
  let live;
  const announce = text => {
    live = live || Object.assign(document.createElement("p"), { id: "closet-live" });
    live.setAttribute("role", "status"); live.setAttribute("aria-live", "polite");
    live.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap";
    if (!live.isConnected) document.body.append(live);
    live.textContent = ""; setTimeout(() => (live.textContent = text), 30);
  };

  // ---- a quiet "+N Bamboo" chip after a save ----
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CSS = `.happi svg{overflow:visible}
    .closet-chip{position:absolute;left:50%;bottom:calc(140px + env(safe-area-inset-bottom));z-index:30;pointer-events:none;display:flex;align-items:center;gap:8px;max-width:calc(100% - 32px);
    padding:10px 16px;border-radius:999px;background:var(--label,#142414);color:#fff;font:700 15px/1.2 var(--font,system-ui);box-shadow:0 6px 20px rgba(0,0,0,.18);
    transform:translateX(-50%);animation:closet-in .3s var(--spring,cubic-bezier(.34,1.56,.64,1)) both}
    .closet-chip.out{opacity:0;transform:translate(-50%,8px);transition:opacity .25s,transform .25s}
    .closet-chip svg{width:18px;height:18px;flex:none}
    @keyframes closet-in{from{opacity:0;transform:translate(-50%,10px) scale(.92)}}
    @media (prefers-reduced-motion:reduce){.closet-chip{animation:none}.closet-chip.out{transition:none}}`;
  const BAMBOO_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="#BFE3CF" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M9 3v18M15 3v18M9 8h6M9 15h6"/></svg>';
  const ENERGY_ICON = '<svg viewBox="0 0 24 24" fill="#f5b942" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>';
  function chip(res) {
    if (!res || res.ok === false) return;
    const parts = [];
    if (res.energy) parts.push([ENERGY_ICON, res.energy, "Energy"]);
    if (res.bamboo) parts.push([BAMBOO_ICON, res.bamboo, "Bamboo"]);
    const plain = ({ ready: "Logged. Bamboo starts after Happi’s trip.", away: "Logged. Happi is still exploring.", back: "Logged. Happi’s story comes first." })[res.phase] || "Logged.";
    document.querySelectorAll(".closet-chip").forEach(n => n.remove());
    const n = document.createElement("div");
    n.className = "closet-chip"; n.setAttribute("aria-hidden", "true"); // spoken once through the shared live region, not on every count-up frame
    announce(parts.length ? parts.map(([, amt, what]) => `+${amt} ${what}`).join(", ") : plain);
    n.innerHTML = parts.length ? parts.map(([icon, amt, what]) => `${icon}<span>+<b data-n="${amt}">${reduced() ? amt : 0}</b> ${what}</span>`).join("") : `<span>${plain}</span>`;
    (document.getElementById("app") || document.body).append(n);
    n.querySelectorAll("b[data-n]").forEach(b => {
      if (reduced()) return;
      const to = +b.dataset.n, t0 = performance.now();
      (function step(now) { const p = Math.min(1, (now - t0) / 600); b.textContent = Math.round(to * p); if (p < 1) requestAnimationFrame(step); })(t0);
    });
    setTimeout(() => { n.classList.add("out"); setTimeout(() => n.remove(), 300); }, parts.length ? 2800 : 1800);
  }
  const reward = (kind, ref) => { const r = earn(kind, ref); chip(r); return r; };
  // Quests (AD-C19): one claim per key, ever; the key carries the period so a reward can never pay twice
  const log = () => clone(closet.log || {});
  const claimed = key => (closet.claimed || []).includes(key);
  const claim = (key, amt, ev) => transact(() => {
    closet.claimed = closet.claimed || [];
    if (closet.claimed.includes(key)) fail("claimed");
    closet.claimed.push(key); add(amt, ev);
    return { ok: true, bamboo: amt };
  });

  // demo and dev helpers (query flags on any page that loads this file)
  const reset = () => { Object.values(LS).forEach(k => { try { localStorage.removeItem(k); } catch { /* storage blocked */ } }); closet = freshCloset(); bamboo = freshBamboo(); dayState = freshDay(); emit(); };
  const topUp = n => transact(() => add(n, "Prototype top-up"));
  if (Q.has("reset")) reset();
  if (Q.has("bamboo")) topUp(+Q.get("bamboo") || 500);
  // ?adv=20 jumps to 20 finished Adventures: the next one is Aurora Fjord (21-30) and Happi is a Young panda. Scenes change every 10, stages at 7, 25, 67.
  if (Q.has("adv")) transact(() => { closet.adv = Math.max(0, Math.floor(+Q.get("adv")) || 0); return { ok: true }; });

  const start = () => {
    document.head.append(Object.assign(document.createElement("style"), { id: "closet-css", textContent: CSS }));
    applyAll(); watch.observe(document.documentElement, { childList: true, subtree: true }); };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
  rollDay();

  window.Closet = { SLOTS, ITEMS, REGIONS, LOOKS, ACCENTS, COATS, DEN, DEN_DEFAULT, RUNG, CAP, TRIP_MS, STAGES,
    get, subscribe, balance, ledger, stage, daysLogged,
    item, owns, equippedItems, sellPrice, canSell, priceOf, picks, buy, sell, equip, toggle, clear, wearLook, shuffle, saveLook, deleteLook,
    coat, coatUnlocked, accent, palette, buyCoat, useCoat, useAccent,
    denSlot, denOwns, denOption, denSellPrice, buyDen, useDen, sellDen,
    day, earn, reward, chip, log, claimed, claim, isoDay, send, skip, nextFind, upcoming, CHAPTERS, arrive, hatchGift,
    applyTo, applyAll, thumbHost, paintThumb, describe, announce, reset, topUp };
})();
