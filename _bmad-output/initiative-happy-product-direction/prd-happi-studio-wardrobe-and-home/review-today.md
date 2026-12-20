# Review: Home "Energy card + <name>'s today" (home.html, happi-closet.js, onboarding-hatch.html)

Method: read home.html in full, happi-closet.js earn/rollDay/day, hatch diff; jsdom probes (scratchpad rt1.js, rt2.js); one real Chrome render + sheet screenshots.
CONFIRMED = reproduced by probe or exact code path. PLAUSIBLE = needs a browser / clock change.
No findings in groups (1) removed-reference leftovers and (4) Return Story / Find; see "Checked and fine" at the end.

## Findings

### 1. CONFIRMED (medium): crisis arrivals get the celebration on Check in and One calm minute
- home.html:418 (`Closet.reward('checkin')` + `homeBurst('checkin')`) and home.html:556 (`C.reward('calm')` + `homeBurst('calm')`).
- Scenario: `happy.onboarding.crisis=true` (CALM, home.html:334, "no cheer"), no ?demo. Pick a face, then tap "I'm done" on calm. Probe rt2: reward chip toast shown, 7 + 14 burst nodes. Every exercise page does `crisis ? Closet.earn(k) : Closet.reward(k)` (silent, no chip), so Home is the odd one out.
- Fix: `const pay=k=>CALM?C.earn(k):C.reward(k)` at both call sites, and skip `homeBurst` when `CALM`.

### 2. CONFIRMED (low-medium): pay pill and aria-label promise a payout that will not happen
- home.html:505-508 (`pay` is chosen from phase only).
- Scenario A: Check in done (any phase). Pill still "+5", label "Check in, done, 5 Bamboo", but picking another face pays 0 (probe S2 energy stays 5, S4 second check-in +0).
- Scenario B: Returned phase, calm done 3 times. Pill and label still "5 Bamboo", the 4th "I'm done" pays 0 (probe S4 deltas 5, 5, 5, 0). FR-41 says the pill matches what the save pays.
- Fix: `const pays=pay&&!(k==='checkin'&&done)&&!(pay==='b'&&(d.counts[k]||0)>=C.CAP)`, use `pays` for both the pill and the label.

### 3. CONFIRMED by code (low): calm bar jumps to full under reduced motion
- home.html:555 sets `--p=1` unconditionally; the global reduced-motion rule (home.html:138) zeroes the 60 s transition, so the bar opens already full and reads as finished. In normal motion the transition is 60s (verified in Chrome, bar 13px of 358px after ~2 s).
- Fix: `if(row.dataset.row==='calm'&&!RM()) setTimeout(...)` (leave it empty under reduced motion, or hide `.cbar`).

### 4. CONFIRMED (low): `happy.user` (and today's `happy.mood`) survive "fresh install" and Delete account
- home.html:306 (`KEYS` lacks `happy.user`, `happy.mood`), home.html:430 (`[...KEYS,'happy.mood']` lacks `happy.user`).
- Scenario: Delete account, redo old onboarding.html (never writes or clears happy.user): Home still says "Samuel's today". `?new` also keeps today's mood, so a "new install" opens with Check in already ticked.
- Fix: add `'happy.user'` and `'happy.mood'` to `KEYS`. (Closet keys happy.closet/bamboo/day are also not cleared by Delete; `Closet.reset()` is the one-liner if wanted.)

### 5. CONFIRMED by code, needs a clock change to show (low): `today` and `mood` are frozen at page load
- home.html:348-349 and 418, 507. A tab left open past midnight: the Check in row stays ticked from yesterday's `mood`, and a face picked after midnight cannot pay (stored day equals the stale `today`) until reload. Closet's own rollover (`done` reset, happi-closet.js:243) is correct.
- Fix: compute `const today=()=>new Date().toDateString()` and `moodToday=()=>{const s=get('happy.mood');return s&&s.day===today()?s.v:null}`; use them in todayCard and the click handler.

### 6. CONFIRMED (low, pre-existing behaviour, now more reachable): mood answer overrides the "away" bubble
- home.html:352-354 (`answer`). While Happi is away, a face pick replaces "I'm out on the Bamboo Trail." with "Nice. Hold on to what helped." and poses an absent Happi (probe S1, no error).
- Fix: in `answer`, `if(window.Closet&&Closet.day().phase==='away')return;` (keep the saved mood, skip pose and line).

### 7. PLAUSIBLE (low, judgment call): live mm:ss countdown on the away card
- home.html:493 and 521 (`#clk`). It counts down Happi's trip, not a user action, so FR-40 is satisfied; if "no countdown" is meant literally, drop `.clock` and keep the "about 30 minutes" line.

## Pre-existing copy outside this change (FYI)
- home.html:381 "Don't lose your N reflections" is loss framing (already in HEAD). Suggest "Keep your N reflections safe".
- The old "practice brings Happi back sooner" wording and any streak or missed-state copy: none left in home.html (grep clean; the only "streak" hits are code comments saying "no streak").

## Checked and fine
- (1) No live reference to `#mood`, `#go`, `drawMood`, `#trk` (the `.trk` hits are the SVG progress ring class) or the old energy markup in home.html, happi-closet.js, happi-den.js or other pages. `#go` hits are the hatch and onboarding pages' own buttons.
- (2) Focus: row to sheet moves focus to the X button; Escape, X, face pick, and "I'm done" all return focus to the same row, including when a redraw replaced the opener while the sheet was open, when opened by pointer (activeElement=body), and `#bal` after a row sheet (fromRow does not leak). Main is inert only while the sheet is open. Energy bar updates in place: same `.nbar` node, `--v`, `#ev`, aria-label update; `data-ph` switches to a full redraw only on a phase change. Rows `a` (Catch) and `button` keep their data-row focus on redraw.
- (3) done[kind] is set in every phase; reset on rollover (probe S5); mood-only day ticks Check in without paying; first check-in of the day pays once, changing the answer pays 0; calm pays 5, 5, 5, 0 in returned (cap 3) and 0 in ready/away/back while still ticking; no pill in ready/away/back, energy bolt while charging, Bamboo when returned.
- (4) Return Story: Hear the story, skip, Find card, Keep ends focus on `#nrg`, returned card and Bamboo pills render, no console errors.
- (5) Chrome render: Energy card floats over the Den's floor only (Happi bottom 433, card top 473, scene bottom 501); nothing interactive is covered. `.deck` z2 equals header z2 but they never overlap and header precedes in DOM; sheet 6, scrim 5, acctv 4, story 7, fx 8 all above. `.track`/`.bolt` shared rules render correctly. Striped bar `march` and `hit` are killed by the global reduced-motion rule (and `hit` is also gated by `RM()`).
- (6) No streak, loss, urgency, or missed-state wording on the Today list, Energy card, or sheets. Rows carry no warning when not done.

Side effect to note: my Chrome check used `?demo&name=Samuel&reset` on 127.0.0.1:5500, which reset that origin's happy.closet / happy.bamboo / happy.day and rewrote happy.onboarding. Prototype data only.
