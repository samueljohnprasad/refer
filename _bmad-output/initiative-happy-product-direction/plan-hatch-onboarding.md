---
title: 'Happi hatch onboarding prototype'
type: 'feature'
ticket: ''
created: '2026-11-26'
status: 'built'
baseline_revision: '4e3e7e39a83cedfbf27247fecded9376738806e5'
route: 'full'
route_source: 'auto'
risk: 'low'
review: 'quick'
review_source: 'pinned'
lenses_ran: ['quick']
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/initiative-happy-product-direction/spec-hatch-onboarding/spec-hatch-onboarding.md'
  - '{project-root}/_bmad-output/initiative-happy-product-direction/spec-hatch-onboarding/screens.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** There is no clickable version of the Finch-derived Happi onboarding (spec CAP-1..12, screens H1–H12). The team cannot judge the hatch → name → check-in → energy → home flow before any Expo work.

**Approach:** One new standalone page, `.agents/onboarding-hatch.html`. It holds 12 screens driven by a small JS state machine, reuses the `happi.js` rig and `happy-ui.css` tokens, and ends on an in-page Home view. Copy is verbatim from `screens.md`.

## Boundaries & Constraints

**Human direction (2026-11-26):** No plain text screens. Every screen must look polished and premium, with a native iOS feel: an illustrated scene or Happi as the hero, layered surfaces, depth, soft gradients and washes, tactile controls, and choreographed motion. Quality bar: Finch, Duolingo and BitePal on Mobbin, plus the existing `.agents/onboarding-new.html` and `.agents/home.html` craft.

**Always:**
- Copy is exactly as in `screens.md`.
- `{name}` and `{user}` are substituted on every later screen. A skipped user name drops the name and its comma.
- Happi is hidden (opacity 0, scale .96, 200 ms) whenever a text field is focused.
- The SOS sheet opens from the H6 link and from a corner "Need help now?" on H7–H12. Closing it returns to the same screen.
- Reduced motion: no keyframes, final poses, and H3 shows the static "Hello." frame.
- Log events to the console as listed in `screens.md`, each with `ms_since_launch`.
- `?new` restarts from H1.

**Never:**
- Any paywall, trial, sign-in, account or email field.
- A streak commitment, a second reminder ask, a trait screen, a loader, or a progress bar.
- Any of these words in copy: "baby", "help Happi", "needs".
- A frown or alarm pose on any screen. The `worry/mood/stress/self/heavy` poses are banned.
- Edits to `happi.js`, `happy-ui.css`, `onboarding.html`, `home.html`.
- New dependencies or external assets.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|---|---|---|---|
| All defaults | Tap through, keep "Happi", skip the user name, pick "Just curious", word "Okay" | Home reached in ≤7 taps to the H7 Save; H10 row 2 is "Catch a thought"; the card title is "Today" | No error expected |
| Empty name | Clear the H4 field | "Next" disabled until the field is non-blank | Trimmed whitespace counts as blank |
| Crisis | Tap "I'm having a really hard time" on H6 | SOS sheet opens; closing it returns to H6; the flow does not advance | — |
| No reminder | Tap "Not now" on H11 | Home; `reminder_choice: none` logged; no prompt shown | — |
| Turn on without a time | No chip picked on H11 | "Turn on" stays disabled | — |
| Reduced motion | OS setting on | Static frames; every advance is still reachable by tap or auto-advance | — |

</frozen-after-approval>

## Code Map

- `.agents/happi.js`
  - `window.Happi` (line 405) exposes `mount(el)`, `set(el,pose)`, `at`, `look(el,gx,gy)`, `nod`, `stretch`.
  - Any `.happi[data-pose]` element is mounted automatically on DOMContentLoaded.
  - Safe poses: `wave, welcome, content, rest, listen, gentle, cheer, proud, pride, relieved` (lines 81–107).
  - Accent colour is the chest heart: the `<g data-heart>` path fill uses `HEART #D3CDEB`. Recolour it with page CSS `.happi [data-heart] path{fill:var(--accent)}`; no rig edit is needed.
  - Reduced motion is handled inside the rig (145, 349).
- `.agents/happy-ui.css` -- tokens (lines 9–31) and the `.qr/.opt`, `.chip/.card`, `.row` classes. It does not define `--sp-*`, `--tint`, `--ink` or `--r-pill`; the page must define them (copy the definitions from `onboarding.html:16–27`).
- `.agents/onboarding.html` -- the pattern to copy, not edit:
  - screen-per-function, with `enter(name,{...})` (378) and a `live` counter cancelling waits (347)
  - `#app` 390×844 frame (35–38)
  - step-aside `.stage.aside` (103, 510–514)
  - `.note` notification preview using `../assets/icons/icon-panda.png` (195–199, 678)
  - simulated `systemPrompt()` `.ios` alertdialog (692–700)
  - `crop(el,viewBox)` (358–363)
  - page-local `.btn/.link/.sheet` (47, 80, 150)
  - help `SHEETS.help` with `openSheet` (715)
- `assets/images/panda/` -- PNG stills only. There is no egg asset, so draw the egg as inline SVG.

## Tasks & Acceptance

**Execution:**
- [ ] `.agents/onboarding-hatch.html` -- create one self-contained page. It loads `happy-ui.css` and `happi.js` relatively and has screens H1–H12, plus:
  - an inline-SVG egg with wobble and crack keyframes (H2/H3)
  - an energy card with the bolt fly-in (H8)
  - a growth strip that uses the rig at small scale, with greyed silhouettes via CSS `filter:brightness(0) opacity(.15)` (H9)
  - the SOS sheet
  - the console event logger
  - in-page Home (H12)
- Rationale: the spec deliverable, one file, and all reuse goes through the existing rig and tokens.

**Acceptance Criteria:**
- Given a fresh load, when the viewer taps through H1–H7 keeping defaults, then `checkin_saved` is logged after ≤7 taps with its `ms_since_launch`.
- Given an egg is picked on H2, when later screens render, then the panda's chest heart shows that egg's colour, including on Home.
- Given the user typed the name "Mo" and picked "Feeling low", when H10 shows, then the title reads "Mo's today" and row 2 reads "One good thing +10".
- Given any screen from H7 to H12, when "Need help now?" is tapped, then the SOS sheet opens without changing the screen behind it.
- Given H8, when it enters, then the bar animates 0 → 5/15 and the explanation line appears on that screen only.

## Implementation Notes

- Matrix test audit skipped: user rule, no tests unless asked.
- Rendered in user Live Server tab (127.0.0.1:5500): full named path to Home, all 10 events logged in order. Node blocked, so banned-word check ran as `grep -ciE` (0 hits).
- Fonts: same stack as `onboarding.html` (Nunito/Fredoka, `ui-rounded` fallback, no link) — house convention, external assets banned.
- Review patches applied by the orchestrator directly (implementation subagent id lost to context compaction).

## Plan Change Log

## Review Triage Log

Quick lens, iteration 0.

| # | Finding | Verdict | Route | Action |
|---|---|---|---|---|
| 1 | H6 chip tap then SOS within 320 ms still advances to H7; logs focus_picked | high | patch | `openSOS` bumps `live`, clears chip pick; `focus_picked` logged after the wait |
| 2 | H11 denied prompt logs `choice: pick` while state is none | medium | patch | log `choice: S.reminder`, `picked`, `permission` |
| 3 | Energy bar aria-label says 5 while bar shows 0 | low | patch | label uses `v`; set to 5 when fill lands |
| 4 | SOS sheet / iOS prompt not modal for keyboard | medium | patch | `inert` on header/main/footer while open; `aria-modal` on alertdialog |
| 5 | `aria-pressed` on `role=radio`; no arrow-key nav | low | patch / defer | removed `aria-pressed` from radios (CSS keyed on `aria-checked`); arrow-key roving deferred |
| 6 | H3 "Hello." announced at 0 ms | low | patch | text inserted when shown |
| 7 | Field outlined, house rule says filled | low | patch | `--surface-2` fill, ring removed |
| 8 | `.tile`/`.word` rebuild `.qr/.opt` styles | low | defer | premium tiles exceed `.qr/.opt`; fold back at Expo port |
| 9 | Twinkles/sparkle decoration banned by AGENTS.md | medium | patch | twinkles removed from all stages; hatch rays + burst kept as the single hatch moment |
| 10 | Egg ring 320px overflows ≤350px viewports | low | patch | `@media (max-width:360px){.ring{zoom:.86}}` |
| 11 | Re-review: SOS `live++` also cancelled H8 energy fill if opened mid-animation | medium | patch | bump `live` only when `view==="h6"` |
| 12 | Render (user): H1 `.s-h1{min-height:100%}` hit `main` itself, pushed footer CTA out of frame | high | patch | removed min-height |
| 13 | Render: H2 raised top egg overlapped body copy; H9 silhouettes clipped | low | patch | ring margin-top 48px; strip padding up, silhouettes 78/90px |

## Design Notes

- Five egg colours as `--accent` values: lavender `#D3CDEB` (default, matches the rig), peach `#F6C9A8`, mint `#BFE3CF`, sky `#BFD9F2`, butter `#F3E3A6`.
- Shuffle names: Happi, Mochi, Bao, Juniper, Pip, Tofu.
- Pronouns affect no copy in this flow, so it is enough to store and log them.
- Hatch timing (about 2.4 s total):
  - 0–800 ms: wobble ×2
  - 800–1400 ms: crack lines draw
  - 1400–2000 ms: shell halves drop, cub scales 0.6 → 1 with the `welcome` pose
  - 2000–2400 ms: `look` toward the viewer
  - then "Hello.", and auto-advance 1 s later
- Home den: soft wall/floor block, Happi in `content`, the energy card, and the same 3 Today rows (row 1 ticked). No tabs.

## Verification

**Commands:**
- `node -e "const s=require('fs').readFileSync('.agents/onboarding-hatch.html','utf8');for(const w of ['baby','Baby','paywall','trial','streak'])if(s.includes(w))throw w;console.log('copy ok')"` -- expected: `copy ok`

**Manual checks:**
- Open `.agents/onboarding-hatch.html`. Run the all-defaults path, then a named path with "Feeling low". Toggle reduced motion. The console should show every event in order.
