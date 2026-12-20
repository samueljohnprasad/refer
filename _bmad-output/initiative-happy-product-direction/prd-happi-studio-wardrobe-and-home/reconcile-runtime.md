# Reconciliation: Happi 360 runtime/Studio HTML vs PRD + addendum

Input: `/Users/samuel.prasad/Downloads/happi_360_2_5d_studio_drop_in_runtime (3).html` (283,576 bytes, sha256 `38c514f0...09fe`, matches addendum).
Compared: `prd-happi-studio-wardrobe-and-home.md`, `addendum.md` (this folder). Read-only; neither was edited.
Method: every claim below was checked against the source file (line numbers = source file). The prior digest `extract-runtime.md` was used as a map only; two of its claims were wrong (noted in section 5).

Working-tree note: at review time `.agents/happi.js` is modified and unstaged, and is byte-identical (`cmp`) to source lines 1126-2846. Addendum F step 1 ("replace happi.js in place") has therefore already been applied by someone. The legacy file is recoverable from `git show HEAD:.agents/happi.js` (408 lines, exports `{POSES,set,replay,mount,at,weather,look,nudge,nod,stretch}`).

---

## 1. Factual errors (fix text given)

| # | Where | Says | Source reality | Exact fix |
|---|---|---|---|---|
| E1 | Addendum D, last line (line 125) | "Each wall has day/sunset/night palettes already authored." | Palettes at 2953-2958. Only Sage and Cream have a sunset variant, and only for wall `top`/`bot`. Lavender and Peach have day/night only. Stripe, wainscot, trim, floor, line and halo are day-or-night for all four walls. | "Each wall has authored day and night palettes. Sage and Cream add a sunset tint to the wall gradient only; Lavender and Peach reuse day at sunset. Sunset otherwise comes from the sky palette and warm glow polygons (lamp, hearth). Lavender/Peach sunset needs authoring or is accepted as-is." |
| E2 | Addendum A, gap 7 (line 33) | Dye "only recolours gear drawn with `var(--happi-ink)`" | Colour presets set patch/fur/heart only. 0 of 35 gear templates read those vars; gear reads only `--happi-ink` (44 refs, outlines and a few fills). `ink` is supported by `dye()` but never set by the Studio and not exposed by this PRD. Net: no Colour preset recolours any Item. Custom properties inherit, so set them once on `<html>`/scene instead of per element. | "Colour presets never recolour Items: Items use fixed hexes and `--happi-ink`, which Colour does not set. Set the three vars once on the root; no per-figure `dye()` needed." |
| E3 | Addendum A table (line 13) and F (line 141) | Runtime = lines 1125-2847 | Those lines include `<script id="happi360Runtime">` (1125) and `</script>` (2847). Code is 1126-2846 (99,004 bytes counted with tags). | "1126-2846 (script body)". Copying 1125-2847 into a `.js` file is a syntax error. |
| E4 | Addendum F (line 142) vs A | "Runtime calls `applyTo` on mount" (and "Drop in as-is") | No mount hook exists. `start()` auto-mounts at DOMContentLoaded or immediately if already loaded (2844-2845). Gear `data-*` is read once, at first `set()` (2640-2647). | Either: closet script runs before the Runtime and stamps `data-hat/glasses/neck/outfit/back/shoes/pet/tail` on `.happi` nodes (plus root dye vars); for late nodes wrap `Happi.mount`, or call `Happi.outfit()` after mount. A Runtime edit is needed only if neither is acceptable. Remove the "Runtime calls" wording. |
| E5 | Addendum F storage (line 148) vs Runtime | `equipped:{hat,face,neck,outfit,back,shoes}` | Runtime slot id is `glasses`. `equip(el,"face",x)` and `outfit(el,{face:x})` are silently ignored (`GEAR_SLOTS.includes` guard, 2808; `outfit` loops GEAR_SLOTS only, 2816). Glossary mentions `glasses = Face`; the storage/`applyTo` sketch does not. | Add: "storage key `face` maps to Runtime slot `glasses`; `applyTo` must translate. Unknown slots no-op silently." |
| E6 | Addendum A gap 1; PRD 4.1 NFR; FR-11 | `look()` "ignored during a Pose's hold window" (framed as a defect) | `holdUntil = hold>=1000 ? hold+200 : 0` (2652). Applies to 13 of 23 poses (wave, welcome, content, evening, catch, reframe, abc, act, ladder, cheer, proud, relieved, pride), for `hold+200` ms after each `set()` (1.3-1.8 s). It is designed: legacy header says a long pose "owns the gaze until it lands". Public bypass exists: `Happi.nudge(el,"gx"\|"gy",v,dur)`. The Studio zeroes private `_happi.holdUntil` instead (6 places). Under reduced motion `st.t` never advances, so look stays blocked on those poses and never redraws on others (no `draw()` in `look`, 2829-2833). | "Use `nudge` on gx/gy for deliberate gaze; do not touch `_happi.holdUntil`. look() waits out the hold by design (13 poses, ~1.3-1.8 s)." |
| E7 | PRD FR-9 | Back Item turns Happi to ~115 deg; "any other Slot returns Happi to a 3/4-front view"; <= 600 ms | Studio (3809-3815): only Back, only when `\|sin(yaw)\|<0.25` (i.e. facing front/back), 520 ms, spin to 115. Presets Explorer/Astro spin to 65 deg at `\|sin\|<0.3`, 480 ms (3866-3871). No "return to 3/4-front" for other Slots exists. | Drop the "any other Slot" clause (it would override a user who deliberately rotated to profile), and add the `\|sin(yaw)\|<0.25` guard. |
| E8 | PRD FR-11 | Eyes "follow the last touch point on Home" | Studio gaze is live pointer position inside the stage (`pointermove`, 4386-4420), clamped gx -5..5, gy -3.5..4, with recentre on `pointerleave` (420 ms). Nothing stores a "last touch". On touch devices `pointermove` fires only while a finger is down. | State the touch behaviour explicitly (e.g. look at touch-down point, recentre after ~1 s idle); do not describe it as ported. |
| E9 | PRD 4.6 | "camera sways subtly with Happi's heading" | Room sway (4670-4690) only runs while `gait > 0.05` (walk pose) with `sin(yaw)`, clamped +/-55, decaying x0.94 otherwise. Home poses (wave, rest, content, evening, welcome) have gait 0, so the Den is static except 14 drifting motes. | Name the sway driver (pointer parallax, device tilt, spin, scripted wander) or accept a flat Den with motes only. |
| E10 | PRD FR-35 vs source quotes | Quotes "keep the Studio's gentle framing and never use ... comparative language" | Sakura 100% quote: "Gentle consistency beats perfection." (comparative). Bamboo 100% quote: "Expedition complete! Happi is proud of you for showing up today." (conditional approval, exclamation). 1 and 1 of 6. | Reword those two in the catalog, or soften FR-35 to "reviewed against". |
| E11 | PRD FR-22 | >= 3:1 "between the figure and every Den wall palette" | Fur `#FFFFFF` vs day walls (`#E3ECE0`, `#F8F3E8`, `#ECE8F6`, `#FCECE5`) is about 1.1-1.3:1 even for Classic, so as written Classic fails. Legibility comes from the `#252525` outline and the halo stroke. | Redefine: outline-to-wall >= 3:1 (trivial) and patch-to-fur >= 3:1; check `--happi-halo` seam per wall x time of day separately. |
| E12 | Addendum A (line 8) | "Siblings (4) and (5) ... ~46 KB diff fragments" | (4) and (5) are byte-identical (sha `a8ee1ec6...`): one fragment, not two. | "(4) and (5) are the same file." |

Minor: Addendum 4.4 PRD note and C use names "Cocoa/Sakura/Sunbear/Snowpuff"; Runtime/Studio ids are `mocha/berry/honey/polar` (+`redpanda`,`matcha`,`taro`,`classic`). Add an id map before `happy.closet.colour` is persisted.

## 2. Verified correct (no change needed)

- API list: exactly `POSES, WARDROBE, MICROPETS, set, replay, mount, at, weather, look, nudge, nod, stretch, spin, tailStyle, walkSpeed, walkProp, walkTo, equip, outfit, dye, micropet, boop` (2843).
- `data-*` attrs and CSS vars (`--happi-ink/patch/fur/heart/halo`); `--happi-halo` role at 1827.
- 23 poses; 22 legacy + `walk`. FR-1's method list equals the legacy export. `calm` is undefined (timeline-story.html:389 uses it).
- Front-view geometry matches `art.ts` (torso, mouth, head paths spot-checked).
- 35 items: ids, slots, names and counts (8+6+6+6+6+3); 29 buyable + 6 Discovery; Discovery-to-world/percent pairings; 6 Looks piece lists; 8 Colour hexes; circadian hours/poses; 12 ideas numbering.
- "33 Items" label bug (613, 620, 1359, 3770); boosters share one handler; Real Clock is one-shot (`circLiveClockBtn` handler, 4602-4611); no persistence/audio/aria; 14 live figures; 14 pages load `happi.js`.
- FR-31 note (portrait crop) is right; quantified in section 3.

## 3. Omissions and gaps (ranked)

### G1. Reduced motion, visibility and perf are specified for Happi only (FR-4, FR-6, 6.3)
- `_onHappiFrame` is called every tick outside the reduced-motion/hidden/IntersectionObserver gates (2699). Den motes (14 setAttribute/frame), parallax drift, drag inertia, petals/fireflies keep running under reduced motion and when scrolled off-screen. FR-4 ("Happi renders still") does not cover the Den or worlds.
- `look`, `nod`, `stretch`, `boop` are no-ops under reduced motion (no `draw()`); `equip` still draws but its stretch is lost. FR-10 Boop gives no feedback under reduce unless the cheek channel is nudged (`nudge` does redraw). Spin via buttons is instant and works.
- Studio CSS keyframes (`ringPulse`, `toastPop`, `petFloatUp`, lines 80-110) have no `@media (prefers-reduced-motion)`; the page has zero media queries and no focus styling. Porting FX/toast needs gating.
- Inertia decay is per frame (`velocity *= 0.91`, 4630) and motes use raw `dt`: spin inertia feels different at 120 Hz.
- Perf budget (FR-6) counts figures only. Den/world cost is unbudgeted: 5 layer transforms + 14 particles per frame; Bamboo/Sakura tile 3x (1,680 units/layer).

### G2. Integration traps not in addendum A/F
- `at()` is not a durable freeze: `live.delete` (2719) is undone by the IntersectionObserver (2702-2703), which fires an initial callback on `observe()` and again on scroll in/out. For FR-6/FR-20 (35 static thumbnails) and the Account avatar (home.html:409 `Happi.at(hp,'content',4000)`), plan on cloning serialized SVG, or accept re-animation.
- Studio controller reads private state: `el._happi.lastTrig` (gait, s, c, yaw, eyes), `.stageX`, `.walkSpeed`, `.holdUntil`, `.walkTask`, `.walkPhase`, `.keys`, `.lastZOrder`. The Den/world port ("port as modules") inherits that coupling; needs a public accessor or a pinned Runtime.
- `window._onHappiFrame` is a single slot. Wardrobe (spin inertia + live Den preview + gaze) needs a multiplexer.
- Account avatar head crop `viewBox="40 10 180 166"` (home.html:409) clips tall hats (witch tip y~4, wobbles); Runtime default `16 -18 228 270` has hat headroom. Update crop when Items show there (PRD 5.1).
- Face slot: Blush and eyewear share slot `glasses`, so Rosy Blush cannot combine with Specs/Shades (Xmas/Puddle looks use Blush as the face item). `blushGear` is already a separate layer (2269-2281); splitting is a small Runtime change if wanted. Sleep Mask is excluded from the Studio's shuffle pool (3837).
- Shoes SVG is re-rendered only on heading bucket change (2062-2067); glasses/blush/monocle/headphones are rebuilt every frame (2241-2347), confirming A4.
- `data-sky` and `data-tail` are read at build (1773, 1780); `weather()` only shows with `data-sky="1"`. Tail style has a runtime method (`tailStyle`) but no disposition anywhere.

### G3. Den art reality vs PRD 4.6/4.7
- Portrait crop numbers (FR-31 note): art is 560x340, `slice`. At a 390x420 hero scale is 1.235, visible x is about 122-438 (56%). Left furniture sits at x=82-84, right at x=468, window 52-160 (casing 46-166), shelf 382-508: all furniture and most of the window fall outside. Only 6 of 10 fairy-light bulbs show. The Return Story/worlds use the same viewBox and have the same crop; FR-31 covers the Den only.
- No Away/Charging/Back art exists in the Studio: no door, pinned note or empty-cushion state (grep: none; cushions are only in Tea Desk/Armchair). FR-30/UJ-3 need new art; the PRD does not say so.
- Studio composition rule worth carrying: furniture is flanked left/right and the centre behind Happi is kept clear ("clear of Happi's ears", "horn-free" comments at 2970, 3034).
- Den art is static except motes and the camera; steam, fire, stars are not animated. Night/sunset lamp glow, hearth glow, window sun/moon are drawn per time-of-day.
- No tester can see sunset/night without changing the device clock. Studio has a 24 h scrubber, Timelapse and manual Day/Sunset/Night buttons (all dropped in addendum I's "dev tooling" list or not listed). SM-5 mockup testing needs a hidden time override.

### G4. Return Story pacing contradicts the Studio's numbers (FR-33/34, UJ-3)
- Progress rate is 0.0042 m/ms x gait x walkSpeed x |sin(yaw)| (4699): 100 m takes ~23.8 s at 1.0x, ~15.9 s at 1.5x, ~9.5 s at the 2.5x clamp. Milestones 35/70/100 m land at ~8.3/16.7/23.8 s at 1.0x. FR-33 caps the story at 15 s.
- FR-33 "completes with no user input" vs FR-34 cards: the Studio pauses until Equip/Continue/close. Need auto-advance and auto-Keep.
- FR-34 "each region has 3 Discoveries": a first return plays all three, so a first story hands out Froggy Hat, Backpack and Medal at once and later returns pay Bamboo only. UJ-3 shows one card. Decide per-return cadence (one new Discovery per return?) or accept.
- On trigger the Studio plays `proud` (35/70) or `cheer` (100), spins Happi to 25 deg toward camera in 420 ms, and pauses; "Equip & Continue" resumes the walk (spin to 90) or `cheer` at 100. PRD never names these beats.
- `walkProp` (lantern/flag/jar/can) is available for the trail; unused.

### G5. Feel/interaction inventory the addendum does not carry (for UX/build)
- Every `equip`/`outfit` triggers `stretch` (squash +2.5%, 700 ms) (2807-2825); Colour change also stretches (4287).
- Boop (4355-4382): squash -5.5%/+3.5% over 560 ms, head dip, cheek to 1 in 180 ms, calm back after 900 ms, floating sparkle + heart. Pet (4388-4404): > 26 px accumulated rub, >= 230 ms between hearts, 70% heart / 30% sparkle, cheek 1 in 200 ms + nod, calm after 1,050 ms. PRD FR-10 specifies the outcomes but not the FX. Studio also counts boops; PRD correctly drops the counter but addendum I does not list it.
- Nose hit area is an ellipse rx 6 x ry 4.2 (1867) = about 13x9 px at the Studio's 295 px figure; far below the 44 px target in 6.3. Needs an enlarged hit shape or the Boop button as primary. Tap vs drag threshold is 6 px (`movedDist`), and the Studio blocks petting while dragging, so a finger rubbing the head spins instead of petting on touch; PRD keeps spin and pet on different screens (fine) but should say Home is non-draggable.
- Typing gaze: gx sweeps -4.2 to +4.2 over 38 characters at gy 2.6 (looking down at text); Enter = nod + stretch + thought-bubble sparkle; blur recentres (4430-4447).
- Overlay buttons over a pointer-capture stage need a pointerdown guard (4111: `closest("button, a, input, #discoveryToast, #expeditionHud")`) or taps are swallowed.
- Spin timings: snap 520 ms, button turns 460-520 ms, drag 0.65 deg/px (4111-4160), wheel 0.25 deg/unit, auto-spin 0.045 deg/ms x {0.5,1,1.8}.
- Idle life (all stop under reduced motion): blink every 3.7 s, breath period 3.2 s (4.6 s on evening), belly-heart pulse every 1.6 s, `wave` accent at 1,150 ms. Happy "^ ^" eyes at cheek >= 0.7 (welcome, content, cheer, proud). Walk adds dust puffs, waddle and prop swing.
- Pose selection on Home conflicts: Runtime `use` strings assign `wave`=first visit, `welcome`=after a gap, `content`=after a session, `evening`=evening. PRD FR-29 maps clock slots to wave/rest/content/evening, which would play "after a session" every sunset. Define precedence (event poses beat clock poses). No pose table exists for Wardrobe states (try-on, buy, equip, sell).
- Home's existing speech line (home.html:279: "Long day? I kept the lamp on." / "Good to see you." / "Hi, I'm Happi.") has no home in the Den hero spec.

### G6. Undispositioned Studio/Runtime features (addendum G and I list only the 12 ideas + 4 mechanics)
Not mentioned anywhere: thought weather (`weather`/`data-sky`; sun fades, grey cloud gathers; already used in onboarding; a natural CBT cue for belief rating or reframing), Ink Puff tail style, Auto-Spin and speed cycle, mouse-wheel spin, click-to-walk/roam/treadmill modes (covered by non-goal "no room roaming" only in part), `walkProp`, `walkSpeed` presets, hat tip wobble, headphones 3D orbit, 5-angle ortho sheet (addendum I lists it; 8-angle sheet is used for snap strip), "Natural Fur (No Gear)" copy, emoji-as-icon use (35 emoji) which needs replaced by Happy iconography, "Real Clock"/"Timelapse" (in G3). Idea 2's `breath` hook is a per-pose field (`breath` ms), not an API; a pacer needs `Happi.breathe`-style runtime work and a non-motion fallback.

### G7. Smaller items
- Studio tone notes: pose use-strings are the app-screen map; UI labels "Natural Fur (No Gear)", "Shuffle", "Clear" are plain, not gamified; discovery card tag "35m Discovery", title, quote, two buttons. Worth keeping the card anatomy (emoji tile, tag, title, quote).
- Colour changes are CSS-only ("zero extra SVG"); Snowpuff patch `#8FA4B8` vs fur `#FFFFFF` is about 2.6:1 (PRD already flags).
- Micropets: one per figure, spring-follow, front/back z-sort (phase 2): reduced motion freezes them in place.
- FR-5 offline: runtime has no deps; the Studio markup needs the Tailwind CDN and Google Fonts, correctly excluded.
- `mount()` with an unknown pose (e.g. `calm`) builds no SVG and renders blank (`set()` returns at 2634 before build); FR-1's "define or replace calm" is a visible-bug fix, not cosmetic.

## 4. Dispositions to add (suggested one-liners)
- Thought weather: Deferred; candidate for belief-rating and reframing exercises.
- Tail style (Ink Puff): Cut (soul docs freeze form) or free toggle in Colour.
- Auto-Spin/wheel/slider: Dev playground only.
- Click-to-walk/roam/treadmill: Not shipped (no room roaming); keep `walkTo` for story entry/exit only.
- Time scrubber/Timelapse: Dev-only override (`?hour=`) for testers.
- Boop counter, cursor-gaze toggle button: Not carried over.

## 5. Corrections to the prior digest `extract-runtime.md`
- "Switching to Bamboo/Sakura tabs auto-starts a fresh expedition": it starts the walk only if Happi is already in `walk` (3566-3568: `startFreshExpedition(nextW, mainEl.dataset.pose === "walk")`).
- "Each wall has day/sunset/night palettes": see E1.
- "Studio runs up to 14 figures": correct (1+5+8).
