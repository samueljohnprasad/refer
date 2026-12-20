# Build review: Happi Studio (closet, wardrobe, den, home)

Reviewer pass, findings only (no repo file edited). Scope: `.agents/happi-closet.js`, `wardrobe.html`, `happi-den.js`, `home.html` (diff vs index), the `Closet.reward` / `hatchGift` call sites, and how our code calls `happi.js`.
Evidence: jsdom probes written outside the repo in the session scratchpad (`rv1.js` to `rv13.js`; the existing `t-*.js` and `closet-check.js` still pass). jsdom has no layout, so layout/geometry/contrast claims come from CSS and JS math, and are marked PLAUSIBLE where they depend on real rendering.

Legend: CONFIRMED = reproduced or proven by running/reading the exact code path. PLAUSIBLE = follows from the code/CSS but needs a browser to see.

Totals: 2 High, 13 Medium, 17 Low.

---

## HIGH

### H1. The reward chip fires after a crisis phrase (CONFIRMED)
- `abc-analysis.html:504`, `behavioral-activation.html:479` (same line shape), `happi-closet.js:356-374`.
- What: both pages keep a session-long `crisis` flag that removes Happi, but the save handler calls `Closet.reward('practice')` unconditionally.
- Scenario (reproduced, `rv8.js`): `openHelp()` then dismiss, jump to the last step, press Save. The chip renders "+15 Energy +30 Bamboo" over a session in which the 988 sheet was just shown. PRD §6.1 and FR-3 want these surfaces quiet.
- Fix: in the final-step handler use `crisis ? Closet.earn('practice') : Closet.reward('practice')` (earn silently, or skip the earn too, a PM call). Never show a celebratory chip when `crisis` is true.

### H2. Happi stays "away" at SOS, and practice is wired to trip progress (CONFIRMED in code; impact PLAUSIBLE)
- `happi-closet.js:260-261` (away branch of `earn`), `home.html:486` (only `skip()` caller), `home.html:440-442`, `home.html:489`; economy spec B1 and B6; PRD FR-37.
- What: the spec says "Happi returns instantly if the user opens a practice or SOS". The build never calls `skip()` for SOS or for opening a practice. A practice only shaves 5 minutes (`SOONER_MS`) and pays nothing. The copy "Practice brings Happi back sooner" and the "Happi will be back sooner" chip wire a wellness act to trip progress, which FR-37 forbids ("No wellness act is wired to reward progress").
- Scenario: user is away-state Home, taps "Need to talk to someone now?". The Den behind the sheet shows an empty cushion and "I'm out on the Bamboo Trail", with a ticking `29:48`.
- Fix: opening SOS (home `#help`, exercise `openHelp`) or starting a practice sets the trip to `back` immediately (one call to `Closet.skip()`), and drop the "sooner" copy and `sooner` branch. Reconcile the PRD/spec wording once.

---

## MEDIUM

### M1. FR-9 auto-face does not work at the default angle, and the return-to-3/4 half is missing (CONFIRMED)
- `wardrobe.html:226` (`showBack`), calls at `:381-382`.
- What: the guard is `Math.abs(Math.sin(yaw)) < .25`. The stage opens at yaw 22, where `|sin|` is 0.37, so the guard is false. Probe (`rv1.js` P1): previewing or buying `cape` at the default angle makes zero `Happi.spin` calls. It only fires within about ±14° of front or back. Nothing returns Happi to 3/4 front when a non-Back slot is equipped (P1b: toggling a hat at 180° makes no spin).
- Fix: `const d=Math.abs((((S.yaw-115)%360)+540)%360-180); if(d>30) spinTo(115,520)` for Back; for other slots `if(Math.abs(Math.sin(rad))>.9||cos<0) spinTo(22,400)`.

### M2. Focus is lost to `<body>` after common actions (CONFIRMED)
- Wardrobe: `wardrobe.html:332` (`drawBar` rewrites `#act.innerHTML`; `KEYS` at `:337` has no `buy/sell/toggle/use`), `:358-359` (`from` target).
- Home: `home.html:349-354` with `:483-485`; `:508-510`.
- Scenario: keyboard user focuses "Wear" or "Take off" in the action bar and presses Enter. `rv1.js` P2: `activeElement` becomes BODY. Buy flow: the sheet's focus-return target (the Buy button) is detached by the render that the purchase triggers (`rv13.js`: `isConnected === false`), so closing returns focus to nothing. Home "Off you go": the button is replaced by `advCard()` before `openSheet('gone')` runs, so `from` is `<body>`. Story card dismiss: `o.remove()` and the focused card button vanish, activeElement is BODY (`rv4.js` S).
- Fix: after `render()`/`drawBar()` restore focus by `data-*` for action-bar buttons too; for sheets store a selector (not the node) and fall back to `#bal`/the tile; after story dismissal focus `#nrg h2`/the Energy card or `#boop`.

### M3. `transact()` rolls memory back after storage is already committed (CONFIRMED)
- `happi-closet.js:101-111`.
- What: `persist(); emit();` sit inside the `try`. If anything in `emit()` outside a per-listener `try` throws (e.g. `applyAll()` -> `Happi.outfit`), the catch restores the in-memory snapshot while `localStorage` keeps the new state, and the caller gets `{ok:false,reason:'error'}`.
- Scenario (`rv3.js` D): a throwing `Happi.outfit` makes `buy('sproutHat')` return `error`; memory still shows 500 Bamboo / not owned, storage holds 400 / owned. Reload shows the purchase. Wardrobe then shows the toast "Not enough Bamboo yet" for an `error`.
- Fix: keep mutate + rollback in the `try`; call `persist()` last in the `try`; call `emit()` outside it. Map `reason:'error'` to a neutral "Try again" toast.

### M4. Return Story `finish()` trusts `arrive()` (CONFIRMED)
- `home.html:501-507`.
- What: `C.arrive()` can fail (`notback`). The result is not checked.
- Scenario (`rv4.js` S): two tabs, or any state change between "Hear the story" and Skip. Card reads "Back home, safe and sound. +undefined Bamboo for the trip" and `C.announce` says "Plus undefined Bamboo."
- Fix: `if(!res.ok)` close the overlay silently (re-`refresh()`); otherwise render.

### M5. Static `.happi` hosts are redrawn at t=0 once the closet dresses them (CONFIRMED)
- `happi-closet.js:310` + `:313-317`; `home.html:371` (Account hero); also `onboarding-hatch.html:455`, `onboarding.html:364`.
- What: `Happi.at(el,pose,4000)` draws the settled frame, then the MutationObserver microtask runs `applyTo` -> `Happi.outfit` -> `draw()` at `st.t = 0`.
- Scenario (`rv5.js`): equip a hat, open Account. 123 of 278 SVG tags differ from a clean `at(…,4000)` frame (arms/body at the pose's opening frame). With nothing equipped it is identical, so the defect only shows for users with items.
- Fix: call `Closet.applyTo(hp)` before `Happi.at` (as `paintThumb` does) and mark such hosts `data-closet="off"` (use the `over` form), or have `applyTo` skip `outfit` for hosts whose `_happi` is not `live`.

### M6. Ledger sheet breaks the dialog focus trap (CONFIRMED)
- `home.html:425-427` (rows are `<a>` with no `href`), `:395-400` (trap uses `#sheet button,#sheet a`).
- What: the trap counts non-focusable anchors. `rv4.js` L: 4 trap "focusables", 1 real. Shift+Tab is `preventDefault`ed and focus stays on the close button (target is a non-focusable `<a>`); Tab is not prevented, so focus walks out of the sheet while `#main` is not inert.
- Fix: render rows as `<li><div>`, build the trap list from `button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])`, and set `#main`/`nav.tabs` inert while any sheet is open (as the account view already does).

### M7. Reward chip: swallows taps, announcement is unreliable (pointer-events CONFIRMED; overlap and SR behaviour PLAUSIBLE)
- `happi-closet.js:347-373`.
- What: `.closet-chip` is `z-index:30`, `pointer-events:auto` (computed style checked in `rv8.js`). On Home it sits `140px` above the app bottom, which by the CSS math lands over the mood faces row (faces row about y 644-726, chip about y 664-704 at 390×844): after tapping a mood face, the next 2.8 s of taps on neighbouring faces hit the chip. Separately, the chip is inserted with `role="status"` already populated (often not announced) and its count-up rewrites `textContent` every frame inside the live region (possible announcement spam).
- Fix: `pointer-events:none`; put the final text in the existing `#closet-live` region via `announce()`, make the counting `<b>` `aria-hidden`.

### M8. `#turn role="img"` makes its buttons and live region presentational (spec-CONFIRMED; browser pruning PLAUSIBLE)
- `wardrobe.html:166-172`.
- What: ARIA `img` has presentational children. The two turn buttons, the "Trying on" tag and `#angle-live` are all children of `#turn`. FR-8 requires every spin action to be non-gesture reachable and the yaw label exposed as text. The snap strip is a sibling and unaffected, so the feature stays reachable, but the angle readout and ◀ ▶ may be pruned from AT.
- Fix: `role="group"` + `aria-roledescription="turntable"` on `#turn` with `aria-label`, or move the buttons and `#angle-live` out as siblings.

### M9. Layout risks from the CSS (PLAUSIBLE)
- `home.html:146,165` and `.deck`: hero `clamp(420px,52vh,480px)` (`vh`, not `dvh`) + the Energy card (about 137 px + 16) push the primary "Catch a thought" button to about y 766-822 at 390×844 while `main` ends near y 777 (tab bar about 67 px). The CTA is below the fold on open. The `returned` card (extra `.next` row) pushes it further. Fix: collapse the Energy card to one line (or place it under the CTA), use `dvh`.
- `wardrobe.html:48,64,265-274`: stage 50% (422 px) + 60 px bar leaves 362 px for the panel (285 px with the action bar). Content before the item grid is about 488 px (segment, Looks, tools, Today's picks, slot tabs). The slot tabs and the item grid are both below the fold on open, and the PRD order ("slot tabs, picks, grid") is not what is built (Looks first). Fix: slot tabs + grid first; Looks and picks below or collapsible.
- FR-13 "Happi ≥ 45% of viewport": `.turn .happi` is `top:0;bottom:40px` of a 50% stage, so 382/844 = 45.3% only at a full 844 viewport; it is 44.7% at `#app` 752 and about 42% of viewport height in a 800 px desktop window. Fix: `height:50%` on the figure or stage 53%.

### M10. FR-22 contrast: figure vs Den walls fails at night (CONFIRMED numerically)
- `happi-den.js:55-62` (night palettes), `happi-closet.js:54-59`.
- What (`rv9.js`): patch vs fur passes for all 8 coats (Snowpuff 3.18, after changing patch to `#7B93AB`). Figure vs wall does not: Classic patch/ink `#252525` against night walls is 1.14 to 1.51; every coat's patch is 1.01 to 2.04 against some night wall (Cocoa/Sunbear/Taro near 1.0 to 1.4). The ears, arms and legs merge into the wall at night. `--happi-halo` equals the wall colour so it adds no separation.
- Fix: a 1.5 px light rim for the night slot (e.g. `filter:drop-shadow(0 0 1.2px rgba(255,255,255,.55))` on `.den-stage .happi` when `data-time=night`), or lighten night walls until patch contrast is ≥ 3:1 (not realistic). The PRD says a failing preset is cut, so decide before shipping coats.

### M11. Bamboo is gated behind two optional taps and a 30-minute wait; the save copy never says why (CONFIRMED logic)
- `happi-closet.js:236-241` (`ready`/`back`/`away` are carried across days), `:248-268`.
- What (`rv3.js` A, C): in `ready`, `away` and `back` a save pays nothing ("Logged." / "Happi will be back sooner"). A user who never presses "Off you go" never earns Bamboo; a `ready` state from yesterday is still `ready` today (energy reset only happens for `charging`/`returned`). This conflicts with UJ-2 as written (a mid-afternoon catch pays "+10 Bamboo") even though it follows the economy spec.
- Fix: PM decision on UJ-2 vs spec. Either way reset `ready` on rollover (spec's DayState has no `ready`), and give the zero-pay states a one-line reason in the chip ("Bamboo comes after Happi's trip").

### M12. A preset Look tap silently unequips the current outfit (CONFIRMED)
- `wardrobe.html:384-390` (`C.wearLook(L.set)` at `:389`), `happi-closet.js:168-169`.
- What (`rv1.js` P5): with Beanie + Round Specs worn, tapping "Mage" (none owned) persists `equipped = {}` for those slots. Browsing a Look is a write. FR-18 allows "wear", but UJ-4's expectation is that backing out changes nothing, and there is no undo.
- Fix: make the chip a preview (`S.prev`) with an explicit "Wear this Look" button; only persist on that tap.

### M13. PRD drift cluster (CONFIRMED by reading)
- FR-34: build grants one Find per Adventure at the end; the two beats at 30%/66% are quotes only. PRD wants 3 Discovery moments (35/70/100%) per story (`home.html:514`).
- FR-11: typing gaze and nod-on-save exist only on Home. `journal.html` and `thought-catcher.html` have none (grep for `nudge|look|nod`).
- FR-3: no plain-Happi path anywhere (`data-closet="off"` is used only for thumbnails); Home `CALM` (`home.html:299`) still shows equipped Items.
- FR-29: `POSE.day = 'content'` (PRD: `rest`; comment explains) and the 60 s slot check (`home.html:419`) updates light only, not the Pose.
- FR-30: only Away changes the Den; Charging/Ready/Back look identical in the room.
- §5.1 / addendum F: `onboarding-hatch.html` keeps its own `TRIP_MS/SOONER_MS/FIND` loop (`:689-752`) instead of the shared store and world renderer.
- FR-10: Boop has no "happy eyes" beat (runtime `boop` is squash only).
- FR-21: coat unlock at Little panda is a permanent "At Little panda" label, not announced once.
- FR-24: Practice of the Day, daily quests, weekly and days-logged milestones are not built (list items in the PRD).
- Fix: PM triage; most are small, FR-34 and FR-37/H2 need a decision.

---

## LOW

- **L1. Dev flags pay Bamboo outside earn/arrive/hatchGift/sell (CONFIRMED).** `happi-closet.js:377-380`: `?bamboo=N` calls `topUp` on every page that loads the closet (ledger shows "Prototype top-up"); `?reset`, `?stage=`. `Closet.topUp` is public. Also `hatchGift()` runs unconditionally at `wardrobe.html:191` and `home.html:412` so opening Wardrobe grants the gift without hatching. `home.html:442` shows a visible "Skip ahead (prototype)" button. Fix: gate behind one `?dev` flag; strip before the real-app port.
- **L2. `happy.stage` sticks (CONFIRMED).** `happi-closet.js:129-132`: once `?stage=young` is visited the key is written and overrides real adventures forever (`rv4.js` H).
- **L3. Corrupt storage (CONFIRMED).** `happi-closet.js:93`: a negative finite `balance` is accepted (`rv3.js` E: -50). `Closet.toggle('nope')` throws (`:166`). §6.4 says "valid zero balance".
- **L4. Ledger is capped at 200 (CONFIRMED).** `happi-closet.js:122` vs FR-23 "append-only".
- **L5. Replaying hatch resets the coat (CONFIRMED).** `happi-closet.js:290` sets `coat:"classic"` even when already gifted; the coat stays owned but unworn (`rv3.js` F).
- **L6. Boop button stays focusable while Happi is away (CONFIRMED).** `home.html:305,480`; ring appears over an empty room. Boop also fires on any `pointerdown` inside Happi's box (`:479`), so starting a scroll swipe on the hero squashes Happi (PLAUSIBLE). Under reduced motion the control does nothing. Fix: hide/disable when away; fire on `click` with no movement.
- **L7. Touch targets under 44 px (CONFIRMED from CSS).** `wardrobe.html:42` `.bal` 36, `:67` `.seg button` 40; `home.html:155` `.bal` 32; `.acts` is `flex` with shrinkable `.ib`, so at ≤ 360 px wide with the count chip the 44 px buttons can shrink (PLAUSIBLE).
- **L8. Duplicate `data-item` between picks and grid (CONFIRMED).** `wardrobe.html:272,274,350`: tapping the grid copy by keyboard restores focus to the picks copy (`rv1.js` P4). Also the "−20%" badge shows on already-owned picks (`:255`), an empty Look can be saved (`:402`, P8).
- **L9. ARIA tabs pattern incomplete (CONFIRMED).** `wardrobe.html:237,248`: `role="tab"` with no arrow-key roving and no `aria-labelledby` on the panel.
- **L10. Snap strip and live label go stale after a drag (CONFIRMED).** `wardrobe.html:220,224` only update `#angle`, not `aria-pressed` or `#angle-live`.
- **L11. Story has no Escape and no tab trap (CONFIRMED).** `home.html:493-519`; global Escape (`:376`) handles only sheet/account. Both Happis (Den under the overlay, and World) animate during the story (FR-6; PLAUSIBLE).
- **L12. Pose and greeting inconsistencies (CONFIRMED by reading).** `home.html:304` uses 19:00 for the lamp line while the Den's night starts at 21:00; `poseFor` reads load-time `gap`, so after every story a returning user's Happi replays the `welcome` hop (`:510`); Wardrobe's Den segment ignores the Away state (`wardrobe.html:242`).
- **L13. Countdown readout (PLAUSIBLE vs §6.1).** `home.html:440,454`: ticking `mm:ss` plus a progress track for a 30-minute trip. The clock is not a live region (good) but reads as a countdown. Fix: "about 25 minutes" text.
- **L14. Perf (CONFIRMED metrics).** Each Wardrobe tap rebuilds all thumbnails (1,683 SVG nodes for 12 thumbs, `rv11.js`) and calls `Closet.get()` 18 times (each a deep clone including the ledger, `rv12.js`). Closet's MutationObserver sees 0 records/frame for a bare Happi but about 8 records and 10 added nodes per frame when dressed with headphones/face items (`rv7.js`); callback cost is trivial (SVG nodes are filtered by `instanceof HTMLElement`), so leave it unless profiling says otherwise.
- **L15. Toast copy (CONFIRMED).** `wardrobe.html:419`: "Not enough Bamboo yet" is the fallback for any failed buy (including `error`); FR-15 wants neutral "price · you have N" text only.
- **L16. Double-tap on Buy confirm (CONFIRMED safe, residual PLAUSIBLE).** Charge-once holds (store refuses `owned`; `rv`/`t-wardrobe`). The first tap hides the sheet, so a fast second tap lands on the panel tile behind it (the confirm button is 76-128 px above the sheet bottom, above the 77 px action bar).
- **L17. Den/World `destroy()` does not unregister the Happi figure (PLAUSIBLE).** `happi-den.js:468,658` rely on IntersectionObserver to drop a detached figure from `live`; if a browser skipped that callback, each Den-segment toggle leaves a drawing figure behind. No listener leaks otherwise (ResizeObserver is disconnected; no document listeners; one `runClock` interval; story rAF is cancelled in `finish`).

---

## Verified OK (probed, no defect)

- Double charge: `buy` is atomic and idempotent (`owned` refusal); balance never negative through the store.
- Preview isolation: `S.prev`/`S.prevCoat`/`S.prevDen` never reach storage; slot/segment change reverts; `applyAll()` on emit briefly dresses `#hp` with the equipped set but `render()->dress()` restores the preview synchronously (no paint between).
- Invariants: equipped is a subset of owned; gifts, Finds, starters and equipped pieces cannot be sold; Shuffle never selects unowned; Discovery Items owned at `arrive()`; `arrive()` is once-only; cap (3 per kind) and `capped` path work; rollover resets counts and moves `returned` to `charging`.
- Bamboo write paths: only `earn` (including the +30 full-energy bonus), `arrive`, `hatchGift`, `sell`/`sellDen`, and the dev `topUp`. Boop/Pet/gaze code never touches the store.
- No Happi on exercise pages after a crisis phrase (existing behaviour); copy scan found no streak/loss/urgency/guilt wording in the new strings apart from L13/L15/H2.
- Thumbnails are never added to the animation loop (they are inserted after the runtime's `start()` and drawn with `at()`); Wardrobe runs one live figure (two in the Den segment only if the hidden `#hp` were counted; it is `display:none`, so the IntersectionObserver drops it).
- Layering: `.say`, `.boop`, `header` (z 1-2) stack above the Den layers (positioned, z auto); `.deck` covers the hero's last 28 px; story (z 7) covers the tab bar and everything inert behind it is inert; chip z 30 sits above the story.

## Could not verify without a browser

- FR-1 pixel parity of the 22 Poses vs the old rig, FR-2 held-prop × Slot overlap matrix (6×6), spin frame rate (FR-6), whether furniture is fully visible at 390 px (den math in the file header looks right), real `role="img"` pruning, and all geometry estimates in M9.
