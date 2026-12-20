---
title: 'Gentle or Plain tone'
type: 'feature'
ticket: '13'
created: '2026-12-04'
status: 'built'
baseline_revision: 'f6b4d035c259136d2a57cc7f9887a3a3a4d71570'
route: 'full'
route_source: 'auto'
risk: 'low'
review: 'quick'
review_source: 'pinned'
lenses_ran: ['quick']
review_loop_iteration: 0
context: ['_bmad-output/initiative-happy-product-direction/architecture-engagement-logging/architecture-engagement-logging.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The `exercises` and `home` locale files already carry a `_plain` sibling for every line Plain changes (story 2), and `resolveHomeAsk` already computes `toneCard` (story 10), but nothing reads a tone preference, nothing passes it to `t()`, and nothing renders the tone card or an Account row — Plain does not exist yet.

**Approach:** One tone preference adapter in `exercises/data`, one reactive hook over it, threaded as `{ context: tone }` into the five call sites that have a `_plain` key; a dismissible tone card on Home shown once via the resolver's existing `toneCard` flag; one row in the existing Settings screen's Account section opening a small picker.

## Boundaries & Constraints

**Always:** AD-22: the tone key is `@happy/tone_v1` in `src/domains/exercises/data/prefs.ts`, one adapter, device-local, default `gentle`. AD-23: `t(key, { context: tone })` at exactly the call sites whose key has a `_plain` sibling (`thoughtCatcher.question.thought/trap/fair`, `thoughtCatcher.stepUp.body/stop`, `thoughtCatcher.recall.sheetBody`, `thoughtCatcher.saved.unsynced`, `home:ask.<window>.<n>`); no other call site changes. The tone card shows once, driven by `ask.toneCard` from `resolveHomeAsk` (already true at practice count ≥3, not toneCardSeen, band not Low/Not okay, variant not lapsed/distressed/resume); picking Gentle, Plain, or "Keep it as it is" all dismiss it for good via `markToneCardSeen` (already in `homePrefs.ts`); picking Gentle or Plain also writes the tone preference. The Account row sits in the existing `sections.account` of `src/screens/SettingsScreen/SettingsScreen.tsx` (the real "Account" surface reached from Home's header per `EXPERIENCE.md`'s Information Architecture — the ticket's cited `AccountSheet.tsx` does not exist; see Design Notes), subtitle shows the current tone's label, tap opens a small self-contained picker (not the legacy `modalType` dialog machine) offering Gentle and Plain, closing on a pick.

**Never:** No change to `resolveHomeAsk`, the wizard's step order, trap names or definitions (no `_plain` key exists for those — untouched, pre-existing). No change to the hardcoded `caught`/verdict strings in `ThoughtCatcherView.tsx` (no `_plain` key; pre-existing, out of scope). No new locale keys (story 2 already added every key this story needs). No `lookBack.notReady_plain` call site — nothing in the repo renders `lookBack.notReady` yet; out of scope, owned by whichever story wires that row. No tests, dependency, or commit.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Default, never chosen | No `@happy/tone_v1` stored | `tone` reads `gentle`; every context call falls back to the base (non-`_plain`) key | Read fails: `gentle` |
| Plain chosen | Tone preference `plain` | The seven call sites with a `_plain` key render it; trap names, definitions, and every other line are unchanged | None |
| Tone card due | `practiceCount` ≥3, not seen, band ok, variant not lapsed/distressed/resume | Card shows once on Home with Gentle and Plain, each with its sample line, and "Keep it as it is" | None |
| Tone card dismissed any way | Gentle, Plain, or Keep tapped | Card never shows again (`toneCardSeen` true); Gentle/Plain also sets the preference | Write fails: not seen again this session, since it stays true in local state |
| Low or Not okay day | Today's band is low/notOkay | `ask.toneCard` is already `false` from the resolver; card does not show | None |
| Account row | Person opens Settings | Subtitle shows the current tone's label; tap opens the picker; picking either closes it and updates everywhere tone is read | None |
| Storage cleared | `readTone` throws | Falls back to `gentle`, matching AD-22's "clearing storage leaves a valid default" | Swallowed in the adapter |

</frozen-after-approval>

## Code Map

- `src/domains/exercises/data/prefs.ts` -- add `export type Tone = 'gentle' | 'plain'`, `readTone(): Promise<Tone>`, `writeTone(tone: Tone): Promise<void>`; key `@happy/tone_v1`; same try/catch style as `readRecallExclusions`.
- `src/domains/exercises/ui/containers/useTone.ts` (new) -- `useTone()` returns `{ tone, setTone }`; `useQuery(['tone'], readTone, { staleTime: Infinity, placeholderData: 'gentle' })`; `setTone` writes the adapter then `queryClient.setQueryData(['tone'], tone)`. Pattern of `useRecall.ts`'s `forget`.
- `src/domains/exercises/ui/presentation/components/ToneOptions.tsx` (new) -- JSX only: two tappable blocks (title, body, sample line) for Gentle and Plain from `home:tone.*`, `onPick(tone)`, highlights `current`. Shared by the Home card and the Account picker.
- `src/domains/home/ui/presentation/components/ToneCard.tsx` (new) -- JSX only: `home:tone.title`/`subtitle`, `ToneOptions`, `home:tone.keep` as a text link; props `current`, `onPick`, `onKeep`. No shadow, `rounded-3xl bg-happy-surface-2` like `SavedEntryCard`.
- `src/domains/home/ui/containers/useHomeAsk.ts` -- move `toneCardSeen` out of `LATER_INPUTS` into `LocalInputs` (the focus effect's `readHomePrefs()` call already returns it — just stop discarding it); add `dismissToneCard(): void` that calls `markToneCardSeen()` and updates `local.toneCardSeen` to `true` at once (same reasoning as 6.11's `askShownDate`: update local state here is correct, unlike the ask-bubble bug, because this is a one-time "seen forever" dismiss the person just triggered, not a silent re-render).
- `src/domains/home/ui/containers/HomeContainer.tsx` -- `useTone()`; add `{ context: tone }` to the existing `t('ask...')` call (line ~51); render `<ToneCard>` when `ask.toneCard` is true, wired to `setTone` and `dismissToneCard`.
- `src/domains/thoughtCatcher/ui/containers/ThoughtCatcherContainer.tsx` -- `useTone()`; pass `tone` to `ThoughtCatcherView`.
- `src/domains/thoughtCatcher/ui/presentation/views/ThoughtCatcherView.tsx:95,126,198,201` -- accept `tone` prop; add `{ context: tone }` to the four `question.*`/`stepUp.*` calls; pass `tone` through to `SavedEntryCard` and `RecallWhySheet`.
- `src/domains/thoughtCatcher/ui/presentation/components/SavedEntryCard.tsx:74` -- accept `tone` prop; add `{ context: tone }` to `saved.unsynced`.
- `src/domains/thoughtCatcher/ui/presentation/components/RecallWhySheet.tsx:34` -- accept `tone` prop; add `{ context: tone }` to `recall.sheetBody`.
- `src/screens/SettingsScreen/SettingsScreen.tsx:169-182` -- one `SettingsItem` in `sections.account` (icon `SmileIcon`, title `t('home:tone.accountLabel')`, subtitle the current tone's `home:tone.gentle`/`tone.plain`), opens a new small local `Modal` (pattern of `RecallWhySheet.tsx`) holding `ToneOptions`; reads/writes via `useTone()` from the exercises domain, same as Home and the wizard.
- Do not change: `resolveHomeAsk.ts`, `homePrefs.ts`'s existing fields, any locale file, trap names/definitions, `useSettingsModals.tsx`'s `modalType` dialog machine.

## Tasks & Acceptance

**Execution:**
- [x] `prefs.ts` -- `Tone` type, `readTone`, `writeTone`
- [x] `useTone.ts` -- the reactive tone hook
- [x] `ToneOptions.tsx`, `ToneCard.tsx` -- Home's once-shown card
- [x] `useHomeAsk.ts`, `HomeContainer.tsx` -- real `toneCardSeen`, `dismissToneCard`, the card, and `{ context: tone }` on the ask line
- [x] `ThoughtCatcherContainer.tsx`, `ThoughtCatcherView.tsx`, `SavedEntryCard.tsx`, `RecallWhySheet.tsx` -- thread `tone`, add context to the five wizard/saved-card/recall call sites
- [x] `SettingsScreen.tsx` -- the Account row and its picker modal (extracted to `components/ToneSettingsRow.tsx` during review to keep the screen under AGENTS.md's 300-line cap)

**Acceptance Criteria:**
- Given the tone preference is Plain, when the wizard, saved card, recall sheet, and Home's ask line render, then each line with a `_plain` key shows it, and trap names, trap definitions, and every line without a `_plain` key are unchanged.
- Given practice count ≥3 and the card not yet seen on an ok-band day, when Home opens, then the tone card shows once with both options and their sample lines; given any of the three choices is tapped, then it never shows again.
- Given today's check-in is Low or Not okay, when Home opens, then no tone card shows (the resolver's existing rule).
- Given Settings is opened, when the Account section renders, then a row names the current tone and opens a picker that updates it everywhere on a pick.
- Given storage is cleared, when tone is read, then it is Gentle.
- Given the app builds, when `npx tsc --noEmit` runs, then no new error appears in touched files.

## Implementation Notes

The tone-picker modal in `SettingsScreen.tsx` was extracted to `src/screens/SettingsScreen/components/ToneSettingsRow.tsx` during review (it owns its own open/close state and the Account row, matching `SettingsDialogs.tsx`'s pattern), bringing the screen from 330 back to 296 lines.

Not run on a device. Not checked: the tone card's three dismiss paths, the wizard/saved-card/recall lines in each tone, and the Account picker, all by static inspection only.

## Plan Change Log

## Review Triage Log

Pass 1 (quick lens, 2026-12-04): 0 high, 2 medium, 0 low, 1 defer. No loopback. 2 patched.

| Finding | Verdict | Route | Evidence |
|---|---|---|---|
| `SettingsScreen.tsx` grows from 294 to 330 lines, over AGENTS.md's 300-line cap, by adding the tone-picker `Modal` inline instead of extracting it as a component (the file's existing pattern: `PromoCard`, `SettingsDialogs`, etc. already live in `./components/`) | medium | patch | Confirmed line counts: `git show f6b4d035:...SettingsScreen.tsx \| wc -l` = 294 (under cap), current file = 330. `AGENTS.md:43`: "No React component, hook, or helper file may exceed 300 lines." Extracting the new modal to its own file is a mechanical move, no behavior change. |
| `ToneOptions.tsx`'s wrapping `<View className="gap-3">` has no `accessibilityRole="radiogroup"`, unlike the pattern it claims to follow (`ThoughtCatcherView.tsx`'s trap-chip row, which does wrap in `accessibilityRole="radiogroup"`) | medium | patch | `ThoughtCatcherView.tsx:130,140` wraps trap chips in `<View accessibilityRole="radiogroup">`; `ToneOptions.tsx`'s per-item `accessibilityRole="radio"` is correct but the group role is missing, so a screen reader won't announce Gentle/Plain as one mutually exclusive set. |
| Non-English locales (`fr`, `de`, `es`, `ar`, `pt`, `it`, `zh`) have no `tone.*` keys and no `_plain` siblings for any of the seven call sites, so a non-English user sees English text for every tone-dependent line | medium (unverified, pre-existing) | defer | Verified by grep: none of the seven non-English `home.json`/`exercises.json` files carry a `tone` object or any `_plain` key. This gap predates this diff — it was left by story 2, which the plan's own Boundaries cite ("No new locale keys — story 2 already added every key this story needs"); this diff only starts reading what story 2 already scoped to `en`. |

## Design Notes

- The ticket cited `src/domains/home/ui/presentation/views/AccountSheet.tsx`, which does not exist. `EXPERIENCE.md`'s Information Architecture says "Account | Home header | Happi's tone" — the only such surface in the repo is `SettingsScreen.tsx`'s existing `sections.account`, reached from Home's Settings toolbar button (`HomeContainer.tsx`'s `handleSettingsPress`). This plan adds the row there instead.
- The Account picker is a small local `Modal`, not a new entry in `useSettingsModals.tsx`'s `modalType` switch: that machine is legacy and unrelated to this domain's own adapter; the epic's standing preference is to follow the prototype over legacy screens, not couple into it.
- `ToneOptions` is one component shared by the Home card and the Account picker so the two options' copy and layout are written once; the two shells (dismissible card vs. closing modal) stay separate because their chrome and dismiss affordances differ.
- `useTone` uses the same `useQuery` + `setQueryData` shape as `useRecall`'s `forget`, so every mounted consumer (Home, the wizard, Settings) re-renders on a pick without a new Context provider.

## Verification

**Commands:**
- `npx tsc --noEmit -p . 2>&1 | grep -E 'domains/(home|exercises|thoughtCatcher)|SettingsScreen'` -- expected: no output for touched files
- `grep -rn "'plain'" src/domains/thoughtCatcher/ui/presentation/views/ThoughtCatcherView.tsx src/domains/home/ui/containers/HomeContainer.tsx` -- expected: at least one `context: tone` per touched call site (manual count against the Code Map's five + one)

**Manual checks (no device available):** the wizard's three steps, the saved card's unsynced line, and the recall why-sheet, each in Gentle and in Plain; the tone card after a third practice on an ok day, dismissed each of the three ways; the Account row and its picker; a Low-band day showing no tone card.
