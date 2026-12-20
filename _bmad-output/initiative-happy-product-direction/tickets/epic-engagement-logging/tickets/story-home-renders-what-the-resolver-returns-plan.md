---
title: 'Home renders what the resolver returns'
type: 'feature'
ticket: '17'
created: '2026-12-04'
status: 'built'
baseline_revision: 'fd71dbaf8ff558a27c5117effa959b12fab477f7'
route: 'full'
route_source: 'auto'
risk: 'high'
review: 'quick'
review_source: 'pinned'
lenses_ran: ['quick']
review_loop_iteration: 0
context: ['_bmad-output/initiative-happy-product-direction/architecture-engagement-logging/architecture-engagement-logging.md', '_bmad-output/initiative-happy-product-direction/ux-engagement-logging/mockups/key-home-ask.html']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Home still decides its button and bubble in three places: a fixed "Catch a thought" button, hero lines chosen in `useHomeScene`, and mood replies held in `HomeContainer` state. `resolveHomeAsk` exists (story 10) but nothing reads it.

**Approach:** One container hook assembles the resolver's inputs and Home renders the button the resolver names: the time cost in the label, Wind down at night, Continue for a paused draft, and Catch another one once a thought is saved today. The hero's bubble lines, the mood-reply lines and the night window leave `useHomeScene`.

## Boundaries & Constraints

**Always:** AD-17: `resolveHomeAsk(inputs, now)` is the only place Home's button, modifier and bubble are decided; `useHomeScene` keeps scene and pose only. Button by resolver output: `catch` and `base` read "Catch a thought · 2 min" and open the Thought Catcher; `windDown` reads "Wind down · 1 min" and opens the one-minute breathing exercise; `continue` reads "Continue · about 1 min" and opens the Thought Catcher, which restores the draft; `none` (M3) shows no filled button and the text link "Catch another one" to the Thought Catcher. Labels and their screen-reader labels come from `home.cta.*`; no tone context (story 6.13). Inputs the resolver's output needs here come from real sources: `practiceCount` from the ring's own value; `bandToday` from `readBandToday` (AD-18) on focus, set at once from a tapped chip; `newestSavedTodayId` from the local reflections cache (so a queued save still counts); `paused` from the Thought Catcher's draft adapter; `installDay` from the home prefs adapter, writing the first-open date once through `ensureFirstOpen`. Inputs that only change a bubble are constants with a short note naming the story that wires them. Inputs refresh when Home gains focus. The Terrible chip logs the mood and changes Happi's pose and nothing more.

**Decided by the user (2026-12-04):** The five mood-reply lines are dropped; a tapped chip still changes Happi's pose. The hero shows no bubble in this story: the `ask` and `return` bubbles the resolver can return are not rendered until story 6.11, and the old hero lines (greeting, night line, first-visit line) are removed. Terrible does not open the help sheet. One clock tints the hero and toolbar at night for both the Den and today's production hero: the Companion time slot `night` (21:00 to 06:00). Wind down's own window stays the resolver's 22:00 to 04:59.

**Never:** No ask line, rotation, `markAskShown` or bubble rendering (story 6.11). No return-greeting copy. No tone card, tone context or Account row (story 6.13). No events (story 6.14). No Low-day follow-up row or Distressed variant. No change to `resolveHomeAsk`, the wizard, counts, recall or the check-in write. No tests, dependency or commit.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Plain day | Nothing saved, no draft, not night | Filled "Catch a thought · 2 min" opening the Thought Catcher; no hero bubble | None |
| Night | Local hour 22 to 04, not distressed | "Wind down · 1 min" opening breathing | None |
| Paused draft | A draft is today's newest saved entry or dated an earlier day | "Continue · about 1 min" opening the Thought Catcher | Draft unreadable: no draft |
| Saved today | A thought saved today, including a queued one | No filled button; "Catch another one" link | None |
| Low chip | Today's latest check-in is Bad | Catch button, no bubble | Band read fails: no band |
| Terrible chip | Today's latest check-in is Terrible | Catch button, no bubble, no help sheet; mood logged | None |
| Chip tapped | Person taps a chip | Happi's pose changes at once; the button follows the new band | None |
| Back from the wizard | Person saves a catch and returns | Home refreshes on focus and shows "Catch another one" | None |
| No practice yet or signed out | Count 0 or no user id | Catch button; no crash | Reads fail: defaults |

</frozen-after-approval>

## Code Map

- `src/domains/home/ui/containers/useHomeAsk.ts` (new) -- `useHomeAsk(practiceCount)` returns `{ ask, setBandToday }`; `useFocusEffect` (pattern of `useCompanionSnapshot.ts`) reloads `now`, `readBandToday(user.id, now)` (`exercises/data/moodBand.repo.ts`, throws: catch to null), `getNewestSavedToday(now)`, `readPausedEntry()` (`thoughtCatcher/data/pausedEntry.ts`), `ensureFirstOpen(today)` then `installDayOf` (`home/data/homePrefs.ts`); then `resolveHomeAsk`. Constants with a `ponytail:` note for `gapDays 0`, `returnedWithin7Days false`, `distress24h false`, `sessionBubbleCount 0`, `stepUpDeclined false`, `helpOpenedThisSession false`, `showHappi true`, `toneCardSeen false`, `askShownDate null`, `welcomeBackShown24h false` (bubble-only or later-story inputs; none changes the button here).
- `src/domains/home/data/reflectionsStorage.ts` -- add `getNewestSavedToday(now): Promise<string | null>`: newest record whose `at` falls on the local day of `now`; returns `id ?? String(at)`; reuse `readAll`.
- `src/domains/home/ui/presentation/components/HomePrimaryAction.tsx` (new) -- JSX only: the filled `Button` for `catch | base | windDown | continue`, or the "Catch another one" link for `none`; props `button`, `onCatch`, `onBreathe`; labels from `home:cta.*`.
- `src/domains/home/ui/containers/HomeContainer.tsx:41-48,94-106,108-125,168-176` -- remove `bubbleOverride` and `say`; take `night` from `slot === 'night'`; call `useHomeAsk(lifetimeCount)`; replace the fixed `<Button>` block with `HomePrimaryAction`; `handleMoodAnswer` takes `(pose, band)`. Currently 262 lines; keep under 300.
- `src/domains/home/ui/containers/useHomeScene.ts` -- drop `say` and the 19 to 06 clock; take `night` as a required argument; return `{ pose }`.
- `src/domains/home/ui/presentation/views/MoodCheckInView.tsx:11-17,40-45` -- remove each chip's `say`; `onAnswer(pose, band)` with `moodBand(emotionId)` from `exercises/domain/mood.ts`.
- `src/domains/home/ui/presentation/views/HomeSceneHeader.tsx:19-23,50-58`, `src/domains/companion/ui/DenHero.tsx` (`say`, prop and pass-through), `src/domains/companion/ui/LiveHappi.tsx:20,54-61` -- `say` becomes optional and the bubble renders only when set (story 6.11 will pass it).
- Reuse: `buildExerciseRoute('mindful_breathing_1min')` as the Thought Catcher saved card does; the thought-catcher route string already in `HomeContainer`.
- Do not change: `resolveHomeAsk.ts`, `homePrefs.ts`, `ThoughtCatcherContainer.tsx`, `useEmotionLogger`, any locale file (the `home.cta.*` keys exist).

## Tasks & Acceptance

**Execution:**
- [x] `reflectionsStorage.ts` -- `getNewestSavedToday`
- [x] `useHomeAsk.ts` -- inputs, focus refresh, resolver call
- [x] `HomePrimaryAction.tsx` -- button or Catch another one link by resolver output
- [x] `MoodCheckInView.tsx`, `useHomeScene.ts` -- drop reply lines, hero lines and night window; `onAnswer(pose, band)`
- [x] `HomeSceneHeader.tsx`, `DenHero.tsx`, `LiveHappi.tsx` -- optional `say`
- [x] `HomeContainer.tsx` -- wire the hook, the primary action, night from the slot, pose and band from a tapped chip

**Acceptance Criteria:**
- Given it is 22:00 or later with no distress, when Home opens, then the button reads "Wind down · 1 min" and opens breathing.
- Given a paused draft that is today's newest saved entry, when Home opens, then the button reads "Continue · about 1 min".
- Given a thought saved today, even one still queued, when Home gains focus, then there is no filled button and "Catch another one" shows.
- Given any other day, when Home opens, then the button reads "Catch a thought · 2 min".
- Given Home, when it renders, then no screen shows a bubble or two bubbles, and tapping a chip changes Happi's pose and sends no bubble.
- Given Home runs after 21:00 in the production hero, when it renders, then the hero and toolbar use the night look.
- Given the app builds, when `npx tsc --noEmit` runs, then no new error appears in touched files.

## Implementation Notes

- The plan file existed as a `blocked` stub when this build started; the block was cleared with the tree clean and the user's go-ahead, and the stub was replaced by this plan.
- `useHomeAsk` raises `practiceCount` to 1 when a thought is saved today, so a queued first catch reaches M3 (review patch). `LATER_INPUTS` holds the bubble-only and later-story inputs with one `ponytail:` note.
- Not run on a device. Not checked: Home at 09:00 and at 23:00 with a paused draft, after a catch, offline after a queued save, after Bad and Terrible, and the production hero after 21:00. ESLint did not run (npm cache permission).
- Known and left: on first render Home shows the default catch button until the local reads finish, and at night a Terrible tap swaps Wind down for the catch button (the resolver's distressed rule). A Terrible tap before midnight does not carry past midnight: `distress24h` is fixed to false until a signal exists.
- Production hero night moves from 19:00 to 21:00, the Den's `night` slot. The resolver's `now` is read at focus, so Wind down appears on the next focus after 22:00.
- `home.cta.*` screen-reader labels end in ", button"; with the button role VoiceOver may say it twice. Locale files were not touched.
- `useHomeAsk` imports `readPausedEntry` from the thoughtCatcher domain (AD-17 lists the draft as an input; AD-9 otherwise keeps persistence apart).

## Plan Change Log

## Review Triage Log

Pass 1 (quick lens, 2026-12-04): 0 high, 2 medium, 3 low. No loopback. 2 patched, 3 rejected.

| Finding | Verdict | Route | Evidence |
|---|---|---|---|
| A first-ever catch that is queued never shows "Catch another one" | medium | patch | `resolveHomeAsk.ts:44,60` returns `resume`/`base` for `practiceCount` 0 before M3; `HomeContainer.tsx:45` falls back to `mostRecent`, loaded on mount only, so it stays 0 after the wizard writes the cache while `newestSavedTodayId` is set. AC "even one still queued" fails. Pass `Math.max(practiceCount, newestSavedTodayId ? 1 : 0)`. |
| Static inline styles left in touched UI files | low | patch | `AGENTS.md:41` says convert static inline styles when touching a UI file; `HomeContainer.tsx:169` `paddingBottom: 24` and `LiveHappi.tsx:37,45` `position: 'absolute'` are static. Direct correction; runtime values and `Stack.Header style` stay. |
| Terrible chip changes the button, not only the pose | medium | rejected (false) | The matrix row "Terrible chip" expects "Catch button, no bubble, no help sheet" and "Chip tapped" expects "the button follows the new band"; the Night row says "not distressed". `resolveHomeAsk.ts:43,60` giving `base` is the plan's own outcome, and "nothing more" in Boundaries means no help sheet or bubble. |
| `distress24h` fixed to false means "no distress" is judged by today's chip only | low | rejected | A Terrible tap before midnight and a reopen after it shows Wind down; a real read needs a 24 h moods query, new surface the Never list parks with the Distressed variant. Same-day cases are covered by `readBandToday`. |
| First render and return to focus show resolver output from empty defaults | low | rejected | Default `now` is read at mount, so Wind down is right from frame one; `catch`, `continue` and `none` all open the Thought Catcher (`HomePrimaryAction.tsx`: one `onCatch` for all three), so a tap in the window reaches the same screen. The flip is a label swap within the time other Home content fills in; gating render on the local reads trades it for a pop-in and adds a null branch. |

## Design Notes

- Defaults where the spines are silent, all reversible: `base` renders the same catch button as `catch` (the Low-day follow-up row and the Distressed variant are parked); M3's "Catch another one" is a text link where the button was; the resolver's `now` is read at focus, so Wind down appears on the next focus after 22:00 rather than live; an entry without an id in the reflections cache (onboarding's first reflection) counts as saved today under `String(at)`.
- Home reads the Thought Catcher's draft through `readPausedEntry`; AD-17 lists the paused draft as a resolver input, so this single read stays, though AD-9 otherwise keeps domain persistence apart.
- With the ask and return bubbles unrendered, the resolver's bubble output, `gapDays` and `returnedWithin7Days` change no rendered result here, so they are not computed; story 6.11 adds them with the ask line.

## Verification

**Commands:**
- `npx tsc --noEmit -p . 2>&1 | grep -E 'domains/(home|companion)'` -- expected: no output for touched files
- `grep -rn "Good to see you\|kept the lamp on\|Thanks for telling me" src/domains/home` -- expected: no output

**Manual checks (no device available):** Home at 09:00, at 23:00 with a paused draft, after saving a catch, offline after a queued save, and after tapping Bad and Terrible; the production hero after 21:00.
