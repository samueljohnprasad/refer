# Addendum — Happi 360°: Wardrobe, Den & Bamboo

Depth that belongs to downstream work (UX, architecture, build) or doesn't fit the PRD narrative. Everything priced or mapped here is a PM proposal unless marked *spec*. Vocabulary follows the PRD Glossary: **Find**, **Region**, **Closet**, **Colour** (American prose elsewhere).

## A. Source artifact and what's reusable

- **File:** `happi_360_2_5d_studio_drop_in_runtime (3).html`, 276.9 KB, sha256 `38c514f098d46b28a856abbae5ea53fb45193f4975ce65afe9e56be6a4be09fe`.
- Siblings `(4)` and `(5)` in Downloads are ~46 KB diff fragments ("existing code…", a "Multi-Story Treehouse" iteration). Not used. If the treehouse is a direction the user wants, it needs its own pass.
- Extraction digests with line refs: `reconcile-runtime.md` and `reconcile-economy-docs.md` in this folder.

| Part | Lines | Size | Reuse |
|---|---|---|---|
| **Runtime** (`window.Happi` IIFE) | 1126–2846 | 98,960 B | Dropped in byte-identical as `.agents/happi.js`; no dependencies |
| **Studio controller** (rooms, parallax, expeditions, circadian, petting, gaze, closet UI) | 2852–4755 | ~104 KB | Ported as reusable modules; the Studio page is not loaded |
| Studio markup/CSS | 1–1120 | rest | Reference only; depends on Tailwind CDN + Google Fonts |

### Runtime contract (digest)
- **Global:** `window.Happi`. Methods: `set, replay, mount, at, weather, look, nudge, nod, stretch, spin, tailStyle, walkSpeed, walkProp, walkTo, equip, outfit, dye, micropet, boop`. Data: `POSES`, `WARDROBE`, `MICROPETS`.
- **Mount:** automatic at `DOMContentLoaded` for `<div class="happi" data-pose data-yaw data-hat data-glasses data-neck data-outfit data-back data-shoes data-pet data-tail data-sky>`; `Happi.mount(el)` for late-added nodes. Gear `data-*` attributes are read at the first `set()`, so they must be present before the Runtime draws. No config object.
- **Colour:** CSS vars `--happi-ink`, `--happi-patch`, `--happi-fur`, `--happi-heart`, `--happi-halo`. Set `--happi-halo` to the colour behind the mascot or arm seams show in profile.
- **Deterministic frames:** `Happi.at(el, pose, ms, yaw)` draws one still frame and keeps the figure out of the live loop — used for thumbnails (never `mount` a thumbnail).
- **Events:** none. Only `walkTo(…, onArrive)` and a single global `window._onHappiFrame(dt)` (used for drag inertia).
- **Front view** is a verbatim copy of `src/components/ui/happy-scene/art.ts` — the shipping mascot.

### Known runtime gaps handled in the build
1. `look()` is ignored during a Pose's hold window → gaze uses `nudge(el, 'gx'|'gy', v)` (gx ±4, gy ±3) (FR-11).
2. Under reduced motion the tick loop is skipped, so `walkTo`/`onArrive` never fires → the Return Story skips to the Find card (FR-4, FR-38).
3. SVG is `aria-hidden`; drag/boop/petting are pointer-only; no `touch-action` set → buttons, snaps, keys, a Boop button, a polite live region (FR-8, §6.3).
4. Face and headphone markup is rebuilt every frame; mobile cost unmeasured; Studio runs up to 14 figures → one live figure per screen, thumbnails via `at()` (FR-6).
5. Studio item labels say "33 Items"; there are 35.
6. "Real Clock" reads `Date()` once → the Den re-checks the slot every 60 s (FR-29).
7. Dye applies per host element and only recolours gear drawn with `var(--happi-ink)`; Item hexes are fixed. The closet writes colours only when the palette is non-default, or when it set them earlier (`data-closet-dye`), so page-set colours elsewhere survive.
8. The SVG needs `overflow: visible` or Items clip at the viewBox edge (injected by the closet).
9. Runtime auto-mounts every `.happi`; stacking a second engine collides — swap, don't stack (FR-1).
10. The runtime selects gear with camelCase SVG attributes; works in Blink (case-insensitive attribute names in HTML-parsed SVG). Safari and Firefox are unverified; jsdom needed a harness-only selector patch.

## B. Item catalog (35) and prices

Prices in Bamboo. *Find* = granted by a Return Story, never sold, never bought. *Gift* = hatchday gift, owned at start. `id` is the runtime id; the Closet store uses `glasses` for the Face Slot.

| Slot | Item (runtime id) | Price | Source |
|---|---|---|---|
| **Hat** | Beanie (`beanie`) | 80 | **Gift** at hatch |
| | Sprout Hat (`sproutHat`) | 100 | Buy |
| | Cozy Headphones (`headphones`) | 140 | Buy |
| | Chef Hat (`chef`) | 140 | Buy |
| | Wizard Hat (`witch`) | 160 | Buy |
| | Santa Hat (`santa`) | 160 | Buy (seasonal candidate) |
| | Froggy Bucket Hat (`frogHat`) | — | **Find** Bamboo Trail, #1 |
| | Crown (`crown`) | — | **Find** Sakura Summit, #3 |
| **Face** | Rosy Blush (`blush`) | 60 | Buy |
| | Round Specs (`roundSpecs`) | 90 | Buy |
| | Sleep Mask (`sleepMask`) | 90 | Buy |
| | Monocle (`monocle`) | 120 | Buy |
| | Star Shades (`starShades`) | 140 | Buy |
| | Heart Shades (`heartShades`) | 140 | Buy |
| **Neck** | Bandana (`bandana`) | 60 | Buy |
| | Bowtie (`bowtie`) | 80 | Buy |
| | Xmas Scarf (`xmasScarf`) | 100 | Buy (seasonal candidate) |
| | Pearls (`pearls`) | 160 | Buy |
| | Blossom Lei (`lei`) | — | **Find** Sakura Summit, #1 |
| | Gold Medal (`medal`) | — | **Find** Bamboo Trail, #3 |
| **Outfit** | Sweater (`sweater`) | 120 | Buy |
| | Hoodie (`hoodie`) | 140 | Buy |
| | Overalls (`overalls`) | 140 | Buy |
| | Raincoat (`raincoat`) | 160 | Buy |
| | Flare Dress (`dress`) | 200 | Buy |
| | Dapper Tux (`tuxedo`) | 240 | Buy |
| **Back** | Shell (`shell`) | 160 | Buy |
| | Ukulele (`guitar`) | 180 | Buy |
| | Star Cape (`cape`) | 220 | Buy |
| | Jetpack (`jetpack`) | 300 | Buy |
| | Explorer Backpack (`backpack`) | — | **Find** Bamboo Trail, #2 |
| | Fairy Wings (`wings`) | — | **Find** Sakura Summit, #2 |
| **Shoes** | Slippers (`slippers`) | 60 | Buy |
| | Sneakers (`sneakers`) | 80 | Buy |
| | Rainboots (`rainboots`) | 100 | Buy |

29 buyable (including the gifted Beanie), 6 Find-only. Range 60–300 matches the economy spec's 60–300 wardrobe band. Sell-back is 50% of list price for bought Items; the gifted Beanie and Finds cannot be sold. The Studio's Find order (35% / 70% / 100% walk moments) is replaced by one Find per return, in the order above.

**Pacing check (design target).** Phase 2 only: a user doing one catch (10) + one full practice (20) a day earns ~30/day before the cap; a 90-Bamboo Item ≈ 3 days, a 240 Outfit ≈ 8 days. Energy fill pays +30 once per day and each Adventure return 20–40. The spec puts a daily user near 500 Bamboo by Day 7 — consistent with Priya's UJ-4 (about 460). Tune against the spec's weekly milestone (50 per topic, not built here).

### Preset Looks (6, from the Studio)
| Look | Pieces | Note |
|---|---|---|
| Xmas | santa, xmasScarf, sweater, blush, slippers | all buyable |
| Explorer | sproutHat, bandana, overalls, roundSpecs, backpack, sneakers | `backpack` is a Find (Bamboo Trail) |
| Fairy | crown, pearls, dress, heartShades, wings, slippers | `crown`, `wings` are Finds (Sakura Summit) |
| Puddle | frogHat, raincoat, blush, shell, rainboots | `frogHat` is a Find (Bamboo Trail) |
| Astro | headphones, medal, hoodie, starShades, jetpack, sneakers | `medal` is a Find (Bamboo Trail) |
| Mage | witch, pearls, tuxedo, monocle, cape, slippers | all buyable |

Browsing a Look previews it on Happi without writing anything; **Wear this Look** replaces the whole worn set with the Look's Owned pieces. Unowned buyable pieces are shown on Happi marked as not bought, with prices on the Look card; unowned Find pieces show "Found on …" instead of a price and are not shown until found.

## C. Colour

**Heart accents (free):** Lavender `#D3CDEB`, Peach, Mint, Sky, Butter. The hatch egg's pick is the first choice.

**Coats (150 Bamboo each; Classic owned):**

| Coat | Patch | Fur | Heart | Stage | Patch/fur | Ink outline vs day walls | Fur vs night walls |
|---|---|---|---|---|---|---|---|
| Classic | #252525 | #FFFFFF | #D3CDEB | Owned | 15.3 | ≥ 9.8 | ≥ 10.1 |
| Matcha | #4A6B4E | #F4F9F1 | #CFE3C8 | Cub | 5.6 | ≥ 9.8 | ≥ 9.5 |
| Cocoa | #5C4033 | #FAF0E6 | #E8B4B8 | Cub | 8.3 | ≥ 9.8 | ≥ 9.0 |
| Sakura | #8E4A64 | #FFF7FA | #FFB7C5 | Cub | 6.0 | ≥ 9.8 | ≥ 9.6 |
| Taro | #594F7A | #F7F5FC | #C9BFE8 | Little panda | 6.9 | ≥ 9.8 | ≥ 9.4 |
| Sunbear | #3B322C | #FFF8DC | #F5B942 | Little panda | 11.7 | ≥ 9.8 | ≥ 9.5 |
| Snowpuff | **#7B93AB** (was #8FA4B8) | #FFFFFF | #BEE3F8 | Little panda | 3.2 (was 2.6) | ≥ 9.8 | ≥ 10.1 |
| Red Panda | #B84A39 | #FFF3E6 | #F6C453 | Little panda | 4.7 | ≥ 9.8 | ≥ 9.3 |

Walls measured: Sage, Cream, Lavender, Peach × morning/day/sunset/night top and bottom stops (WCAG relative luminance, `scratchpad/contrast.js`). **Patch against wall** is informational: day/sunset 2.0 (Snowpuff) to 9.8 (Classic); night 1.0–3.2 for every Coat including Classic — dark patches on a dark night wall, inherited from the Studio. The silhouette holds because the ink outline carries by day and the near-white fur carries at night. Visual confirmation is open (OQ-9).

Cub gets the three closest to a panda's natural palette; the most identity-shifting (Red Panda) lands last. Picking a Heart returns Happi to Classic with that heart; a Coat sets patch, fur, and heart together. `--happi-ink` outline is supported by the Runtime but not exposed.

## D. Den catalog

| Slot | Option | Price |
|---|---|---|
| Wall | Sage | Starter (free) |
| | Cream, Lavender, Peach | 80 each |
| Left | Monstera | Starter |
| | Floor Lamp | 120 |
| | Cat Bamboo | 160 |
| Right | Armchair (Runtime label "Beanbag") | Starter |
| | Tea Desk | 240 |
| | Fireplace | 400 |
| Rug | Lavender | Starter |
| | Sage Oval | 80 |
| | Tatami | 160 |
| Lights | None | Starter |
| | Fairy Lights | 120 |

Range 80–400 matches the spec. Starter pieces are free and cannot be sold. Fixed Den elements (not sold): striped wallpaper, wainscoting, arched garden window, botanical print, oak shelf, floorboards, dust motes. Each wall has authored morning/day/sunset/night palettes (morning is new: a gold-warmed day palette; sky peach-gold dawn).

## E. Little Friends (phase 2) — proposed unlock mapping
Spec rule: a Little Friend hatches after 7 completions of a practice.

| Friend | Unlocked by | Rationale |
|---|---|---|
| Nimbus Cloud | Thinking (Thought Catcher) ×7 | Cloud = thought-cloud metaphor in the art |
| Lumi Star | Mood ×7 | |
| Honeybee | Action (Behavioral Activation) ×7 | Busy, doing |
| Spotted Shroom | Calm ×7 | Quiet, grounded |
| Moss Sprout | 15 days logged | Growth over time; never resets |

## F. Mockup integration layout (as built)

Lazy path: swap, don't rewire.
- **`.agents/happi.js`** — replaced in place by the Runtime (source lines 1126–2846, 98,960 B). Existing `<script>` tags and `.happi[data-pose]` markup keep working.
- **`.agents/happi-closet.js`** — `window.Closet`: catalog, Items/Coats/Den ownership, balance and ledger, the Energy day, stage, Regions and Finds, hatch gift, `applyTo`/`applyAll`, thumbnails, live-region announcements. One atomic `transact()` with snapshot rollback guards every mutation.
- **`.agents/happi-den.js`** — `window.Den` (portrait 2.5D room, four time slots, Away state, option thumbnails) and `window.World` (parallax Region worlds, thumbnails).
- **`.agents/wardrobe.html`** — Items | Den | Colour, Buy/Sell sheets, ledger sheet, turntable.
- **Script order on every Happi page:** `happi-closet.js` (defer) before `happi.js`, then `happi-den.js` where the Den or a world renders. The closet dresses each `.happi` via `data-*` attributes before the Runtime's first `set()`, so no bare Happi flashes; a `MutationObserver` dresses nodes added later; hosts with `data-closet="off"` are dressed only by explicit overrides.
- **Pages touched:** closet tag added on abc-analysis, behavioral-activation, exercises, journal, journeys, onboarding-hatch, onboarding, thought-catcher, thought-reframing, timeline-ai, timeline-story, timeline (12 pages) and fear-ladder (reward only); `happi-poses.html` intentionally excluded. Save points call `Closet.reward('catch'|'practice')`; the Home mood check-in calls `reward('checkin')`; `onboarding-hatch.html` calls `hatchGift` at the end of H12.
- **Storage (`localStorage`, versioned):**
  - `happy.closet` → `{v:1, gifted, owned:[ids], found:[ids], equipped:{hat,glasses,neck,outfit,back,shoes}, colour:{coat,accent}, coats:[ids], looks:[…≤3], den:{wall,left,right,rug,lights}, denOwned:[…], friend:null, adv, days:[iso days]}`
  - `happy.bamboo` → `{v:1, balance, ledger:[{t,ev,amt}…≤200]}`
  - `happy.day` → `{v:1, day, phase:"charging"|"ready"|"away"|"back"|"returned", energy, back, region, counts:{rung:n}}`
  - `happy.stage` → optional forced stage id (`cub`, `little`, `young`, `grown`), for demos.
  - Corrupt or unknown storage falls back to a bare Classic Happi and a zero balance.

Constraints from the app scan: mockups are vanilla single-file HTML with `localStorage` `happy.*`, no bundler; device frame is 390 × min(844, 100dvh−48); asset `fetch` fails on `file://`, so everything is inlined or script-tagged.

## G. Disposition of the Studio's 12 Feature Ideas

| # | Idea | Disposition |
|---|---|---|
| 1 | Fur Dye & Palette Studio | **In** — Colour, presets only |
| 2 | Co-Regulated Breathing Pacer | Deferred — own PRD (Calm exercise; strong CBT fit) |
| 3 | 2.5D Cozy Room & Expeditions | **In** — Den + Return Story; manual 100 m + Boost buttons dropped |
| 4 | Petting, Boops, Typing Gaze | **In** — no rewards; Gaze on Home only |
| 5 | Following Micropets | Phase 2 — Little Friends |
| 6 | Circadian Wardrobe Scheduler | **Partial** — lighting + Pose in; auto-outfit out |
| 7 | WebAudio Foley & Lo-Fi Rain | Deferred — sound design + autoplay policy; default muted |
| 8 | Polaroid Postcard & Sticker Exporter | Deferred — spec lists postcard sharing as open; privacy review |
| 9 | Pomodoro Co-Working Desk | Deferred — not CBT core |
| 10 | Interactive Toybox Props | Deferred |
| 11 | Two-Panda Friend Visits | Non-goal v1 — social, spec phase 2 |
| 12 | Seasonal Stamp Passport & Craft Loom | Deferred — Grown panda seasonal |

## H. Repo conflict register and the position this PRD takes

| # | Conflict | Position here |
|---|---|---|
| 1 | Real app ships legacy coins/gems/XP/streak (`src/types/rewards.ts`, `RewardsContext`, `RewardsShopScreen`); master PRD says "Gem Cosmetics"; spec says Bamboo | **Bamboo** is canonical; legacy handling is OQ-8 |
| 2 | `soul/02–04` reject coins/XP/shop; soul 03 freezes Happi's form ("no costume variants, ≤ 4 fills") | Economy owner rule (2026-11-25: "if Finch does it we do it, streak excepted") overrides; Items and Coats are an explicit override of soul 03 (OQ-2) |
| 3 | Engagement doc says Happi is a cloud; all others say panda | **Panda** |
| 4 | Paywall in onboarding (3 docs) vs none in session 1 (hatch spec) | None in session 1 (§7) |
| 5 | "Streak"/"LOCK IN" wording vs days logged | **Days logged** only |
| 6 | "No energy meter" vs economy spec's Energy | Spec's Energy stands |
| 7 | Quick check-ins earn nothing (engagement doc) vs spec pays 5 | Spec pays 5, once per day, subject to the FR-26 cap (OQ-11) |
| 8 | Stage table hatches after first check-in vs hatch-first | Hatch-first (hatch spec) |
| 9 | Adventure return: spec "bamboo or an item" vs guaranteed Bamboo | Bamboo guaranteed (20–40); one Find per return from a fixed list |
| 10 | Notification copy "Happi is waiting" | Banned (§6.1); fix at source |
| 11 | Spec's "Discovery" (a like/dislike about Happi) vs the Studio's "discovery" moments | This PRD says **Find** for the Item; the spec's Discovery is not built |
| 12 | Spec's Travel shop (unlock Regions with Bamboo) vs fixed gating | Bamboo Trail free; Sakura Summit at Young panda; Travel shop not built |
| 13 | Spec's Souvenirs (3 per Region, land in the Den) vs one wearable Find per return | Finds only; Souvenirs open (OQ-10) |
| 14 | Spec's paid shop refresh (50 Bamboo) and scarcity rotation vs repo no-urgency rule | Everything always buyable; Today's picks = 4 Items at 20% off (FR-19) |

## I. Studio mechanics deliberately not carried over
- 100 m treadmill progress driven by `gait × walkSpeed × sin(yaw)`: replaced by a scripted, skippable story (no user labor).
- "Boost +20 m" ×3 (Sip/Breath/Reframe): all share one handler and do no real action — dropped.
- Auto-outfit per circadian slot: removed (user-owned outfits).
- "Save Closet" per slot: superseded by My Looks.
- X-ray inspector, 5-angle ortho sheet, cos/sin readouts: dev tooling — keep out of product UI; useful in a hidden dev playground.

## J. Mockup build notes, preview flags, and what is unverified

**Preview flags**
- `home.html?demo` — a finished guest onboarding (with the 100 Bamboo and Beanie gift on first load). Add `&name=Samuel` to title the Today list "Samuel's today" (stored in `happy.user`; the hatch prototype stores the name it asked for). Add `?welcome` for the just-onboarded state, `?second` for 2 practices done, `?new` to restart onboarding.
- Any page that loads the closet: `?reset` wipes `happy.*` Closet storage; `?bamboo=N` adds N Bamboo (default 500); `?stage=cub|little|young|grown` forces and persists a Stage.
- Home Den demo path: check in (+5 Energy) → Catch a thought (+10 → full → +30 Bamboo) → "Off you go" → "Skip ahead (prototype)" → "Hear the story" → Skip or watch → Find card → "Wear it".
- Wardrobe demo path: `wardrobe.html?bamboo=500` → tap an Item to try on → Buy; Den segment → preview, Buy, Use, Sell; Colour segment → Heart row and Coats.

**Den recomposition (FR-31).** The Studio room is 560×340 landscape; the build uses a 390×460 portrait box (`xMidYMax slice`). Furniture groups rescale toward the centre (left x62 × .85, right x328 × .84, window × .72, shelf × .75) so all five Den Slots and Happi fit at 390 px. Bounding-box arithmetic is in the header comment of `happi-den.js`. The Home hero is `clamp(420px, 52dvh, 480px)`.

**Known gaps against this PRD** (from `review-build.md`; the mockup does not yet do these, none blocks UX or architecture):
- FR-11: typing gaze and the nod on save exist on Home only; composers (journal, thought-catcher) have neither.
- FR-3: no plain-Happi path for Rest Mode; Home's calm state still shows equipped Items.
- FR-29: the day Pose is `content`, not `rest`; the 60-second slot check updates light only, not the Pose.
- FR-30: only Away changes the Den; Charging, Ready and Back look the same in the room.
- FR-10: Boop is the runtime's squash with no happy-eyes beat.
- FR-21: a Coat that unlocks at Little panda shows a standing "At Little panda" label, not a one-time announcement.
- FR-23: the store caps the ledger at 200 entries (storage limit) although the FR says append-only.
- §5.1: `onboarding-hatch.html` keeps its own prototype Adventure loop (including a 5-minute shortening per practice) beside the shared store; remove it when that page adopts `Closet` and `World`.
- Dev behavior to strip before porting: `?bamboo=N` tops up on every page that loads the closet, `?stage=` persists in `happy.stage` until `?reset`, `hatchGift()` runs on first Wardrobe or Home load, and Home shows "Skip ahead (prototype)".
- Home's away card shows a ticking `mm:ss` clock; decide with UX whether "about 25 minutes" reads calmer.
- FR-22 at night: figure against Den wall fails the 3:1 test for every Coat (OQ-9). No rim light was added, so the failure stays visible.
- Layout is unmeasured: Home's primary button likely sits below the fold with the Energy card open, and the Wardrobe item grid sits below the fold on open.

**Verified by script.** In jsdom (scratchpad harness, not shipped): Closet logic (buy, sell, equip, Look, cap, rollback), the Wardrobe flow (try, buy, sell, ledger, Den and Colour segments), the Home flow (Energy → ready → away → back → Find → Wear), and every Happi page loading with zero script errors (except `onboarding.html`, whose pre-existing `ResizeObserver` use jsdom lacks). Every inline script syntax-checks under `node`.

**Not verified: all visual output.** The sandbox had no browser. Not looked at: Den and World composition; Happi against furniture overlap; held-prop Poses × Items (FR-2's 6 × 6 matrix); Item thumbnail crops per Slot; Night-palette legibility of dark patches (§C); Safari and Firefox (gap 10). Treat the mockup's visuals as unreviewed until OQ-9 is closed.
