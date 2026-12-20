- source_plan: `_bmad-output/initiative-happy-product-direction/tickets/epic-job-led-first-use/tickets/story-selected-starterpath-enrolls-its-matching-course-plan.md`
  summary: Align the authored anxiety StarterPath motivation with the catalog title/source used by the published course resolver.
  evidence: The resolver searches for `Quieting the Storm`, while the configured published anxiety seed uses `Anxiety: From Alarm to Action`; catalog lookup can therefore return no course.
- source_plan: `_bmad-output/initiative-happy-product-direction/tickets/epic-job-led-first-use/tickets/story-selected-starterpath-enrolls-its-matching-course-plan.md`
  summary: Publish the authored stress course before claiming the Feel less overwhelmed StarterPath is release-ready.
  evidence: The stress course seed sets `is_published` to false and the catalog query only returns published courses, so the path-specific motivation handoff alone cannot enroll it locally.
- source_plan: `_bmad-output/initiative-happy-product-direction/tickets/epic-job-led-first-use/tickets/story-selected-starterpath-enrolls-its-matching-course-plan.md`
  summary: Add hosted or device evidence for both authored StarterPath enrollment outcomes.
  evidence: Static wiring and diff checks pass, but repository rules prohibit adding test cases and no hosted catalog/device run was available in this build.
- source_plan: `/Users/samuelprasad/Desktop/happy/journals/_bmad-output/initiative-happy-product-direction/epic-job-led-first-use/story-anonymous-starter-path-reaches-a-reusable-next-action-plan.md`
  summary: Existing metadata, installed skill bundles, and BMAD artifacts remain outside ticket 1.1 runtime scope.
  evidence: The worktree was already dirty before ticket 1.1 implementation; repository rules require preserving those user changes, and the build review diff includes them because it is based on the recorded HEAD revision.

- source_plan: `/Users/samuelprasad/Desktop/happy/journals/_bmad-output/initiative-happy-product-direction/epic-job-led-first-use/story-durable-starter-path-progress-resumes-and-switches-plan.md`
  summary: A second authored StarterPath is required to verify visible multi-path switching end to end.
  evidence: The queue verification explicitly requires paths A and B, but the approved product direction currently defines only `understand_anxious_thoughts`; inventing a second user-facing path would require a product decision.

- source_plan: `/Users/samuelprasad/Desktop/happy/journals/_bmad-output/initiative-happy-product-direction/epic-job-led-first-use/story-activation-and-paywall-boundaries-plan.md`
  summary: Hosted paywall, Supabase environment, iOS 26, and release evidence remain unverified locally.
  evidence: Static route and event checks pass, but the queue explicitly requires released offering, hosted project separation, native target, and final event-name verification that cannot be proven from this worktree alone.

- source_plan: `/Users/samuelprasad/Desktop/happy/journals/_bmad-output/initiative-happy-product-direction/epic-job-led-first-use/story-home-resumes-one-next-action-plan.md`
  summary: The iOS runtime now loads the local Metro bundle over LAN; the specific StarterPath resume interaction still needs a seeded path record.
  evidence: The iPhone 17 simulator connected to `http://192.168.0.9:8081`, loaded Happy, authenticated an anonymous user, and rendered Home with the existing journey continuation card. No seeded second StarterPath was available for path-specific resume verification.

- source_plan: `/Users/samuelprasad/Desktop/happy/journals/_bmad-output/initiative-happy-product-direction/epic-job-led-first-use/story-durable-starter-path-progress-resumes-and-switches-plan.md`
  summary: The linked Supabase project has migration drift and cannot safely receive this migration through a normal push.
  evidence: The remote schema dump confirmed legacy `exercise_entries` exists, while the local migration chain does not define it. Per explicit feature scope, only `20261012120000_starter_path_progress` was executed directly and then recorded as applied; remote verification confirms `user_starter_path_progress`, `active_path_id`, and `complete_starter_path_step` exist. Unrelated historical migrations remain unapplied.

- source_plan: `/Users/samuelprasad/Desktop/happy/journals/_bmad-output/initiative-happy-product-direction/epic-job-led-first-use/story-activation-and-paywall-boundaries-plan.md`
  summary: Ticket 2 identity-link type and alias errors remain outside the ticket 7 telemetry change.
  evidence: The review reproduced the errors in `AuthContext.tsx` and `identity-link-result.ts`; ticket 7 changed only paywall telemetry and does not own that identity-link boundary.

- source_plan: `/Users/samuelprasad/Desktop/happy/journals/_bmad-output/initiative-happy-product-direction/epic-job-led-first-use/story-activation-and-paywall-boundaries-plan.md`
  summary: Starter-path save telemetry still lacks explicit path identifiers at the generic exercise completion boundary.
  evidence: `useExerciseFlowActions` emits generic `exercise_completed` metadata, while adding starter context requires a separate route-contract decision beyond the ticket 7 paywall boundary.

- source_plan: `/Users/samuelprasad/Desktop/happy/journals/_bmad-output/initiative-happy-product-direction/epic-job-led-first-use/story-activation-and-paywall-boundaries-plan.md`
  summary: StarterPath re-entry can still write revision zero and risk stale progress.
  evidence: The revision-aware RPC exists, but the pre-existing lesson re-entry path still uses the ticket 3 local upsert behavior; ticket 7 does not alter persistence.

- source_plan: `/Users/samuelprasad/Desktop/happy/journals/_bmad-output/initiative-happy-product-direction/epic-job-led-first-use/story-activation-and-paywall-boundaries-plan.md`
  summary: Completed Thought Catcher progress does not yet advance the StarterPath completion state shown by Home.
  evidence: The existing ticket 3/5 flow does not mark the durable path completed after the generic exercise save; this is outside the ticket 7 telemetry change.

- source_plan: `/Users/samuelprasad/Desktop/happy/journals/_bmad-output/initiative-happy-product-direction/epic-job-led-first-use/story-activation-and-paywall-boundaries-plan.md`
  summary: StarterPath onboarding completion and active-path pointer writes are not failure-atomic.
  evidence: Existing ticket 1/3 code calls `markCompleted` before `setActiveStarterPath`; ticket 7 does not change that ordering.

- source_plan: `/Users/samuelprasad/Desktop/happy/journals/_bmad-output/initiative-happy-product-direction/epic-job-led-first-use/story-activation-and-paywall-boundaries-plan.md`
  summary: AuthContext size and the StarterPath repository any-cast remain separate cleanup work.
  evidence: Both findings are pre-existing ticket 2/3 implementation state and are not introduced by the ticket 7 event patch.

- source_plan: `/Users/samuelprasad/Desktop/happy/journals/_bmad-output/initiative-happy-product-direction/epic-job-led-first-use/story-activation-and-paywall-boundaries-plan.md`
  summary: The review diff necessarily contains unrelated pre-existing dirty files and generated artifacts.
  evidence: The worktree was already dirty before ticket 7, and the repository instructions require preserving those files without committing or broad cleanup.

- source_plan: `/Users/samuelprasad/Desktop/happy/journals/_bmad-output/initiative-happy-product-direction/epic-job-led-first-use/story-refactor-sweep-closes-first-use-foundation-plan.md`
  summary: Ticket 2 identity-link import and fallback typing errors remain unresolved.
  evidence: Review reproduced the errors in the pre-existing identity-link additions; ticket 8 introduces no identity behavior.

- source_plan: `/Users/samuelprasad/Desktop/happy/journals/_bmad-output/initiative-happy-product-direction/epic-job-led-first-use/story-refactor-sweep-closes-first-use-foundation-plan.md`
  summary: StarterPath completion advancement and revision-zero re-entry remain unresolved.
  evidence: The current ticket 3/5 persistence flow can repeat the practice or overwrite resumed state; a complete fix depends on the unresolved second-path/state-transition decision.

- source_plan: `/Users/samuelprasad/Desktop/happy/journals/_bmad-output/initiative-happy-product-direction/epic-job-led-first-use/story-refactor-sweep-closes-first-use-foundation-plan.md`
  summary: First-use copy is still English-only in the supported locale resources.
  evidence: New onboarding and Home keys are present in English but absent from other locale bundles; this is separate localization work.

- source_plan: `/Users/samuelprasad/Desktop/happy/journals/_bmad-output/initiative-happy-product-direction/epic-job-led-first-use/story-refactor-sweep-closes-first-use-foundation-plan.md`
  summary: The es-MX App Store metadata remains unrelated dirty work.
  evidence: The metadata change predates this refactor review and is preserved without expanding the ticket scope.

- source_plan: `/Users/samuelprasad/Desktop/happy/journals/_bmad-output/initiative-happy-product-direction/epic-job-led-first-use/story-refactor-sweep-closes-first-use-foundation-plan.md`
  summary: StarterPath repository typing and AuthContext file size remain cleanup work.
  evidence: The `any` cast and oversized provider are pre-existing ticket 2/3 implementation state, not caused by ticket 8.

- source_plan: `tickets/epic-engagement-logging/tickets/story-queue-a-failed-save-and-show-it-as-unsynced-plan.md`
  summary: Outbox is one global key, so an entry queued by one account replays into whichever account is signed in next.
  evidence: `useOutboxReplay` uses the current user at call time and payloads carry no user id; decide whether guest entries should adopt the new account or stay user-scoped.

- source_plan: `plan-hatch-onboarding.md`
  summary: Radiogroups (eggs, mood words, times) lack arrow-key roving tabindex.
  evidence: Quick review finding 5; Tab plus Space selection works, so deferred for the prototype.

- source_plan: `plan-hatch-onboarding.md`
  summary: `.tile` and `.word` duplicate the `.qr/.opt` tactile styles from happy-ui.css.
  evidence: Quick review finding 8; fold into shared tokens at the Expo port.
- source_plan: `_bmad-output/initiative-happy-product-direction/tickets/epic-engagement-logging/tickets/story-gentle-or-plain-tone-plan.md`
  summary: Non-English locales (fr, de, es, ar, pt, it, zh) have no `tone.*` keys and no `_plain` siblings, so the tone feature and Plain copy render in English for non-English users.
  evidence: Grepped all seven non-English `home.json`/`exercises.json` files — none carry a `tone` object or any `_plain` key; the gap predates this diff, left by story 2, which scoped new keys to `en` only.
- source_plan: `_bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/tickets/story-dress-happi-in-the-wardrobe-plan.md`
  summary: Worn gear (and Den slots, since story 1) can show a bare-then-redraw flash on the first query resolution of a fresh app session, since `useCompanionSnapshot`'s `useQuery` has `initialData: null` and nothing warm-starts it synchronously.
  evidence: Quick review, story 7.2. `AsyncStorage` has no synchronous read, so `snapshot` is `null` until `syncSnapshot` resolves on every fresh observation of the query; unchanged since story 1, never previously flagged. A real fix needs a persisted/synchronous cache warm-start shared by every Companion consumer, not a per-story patch.
- source_plan: `_bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/tickets/story-watch-happi-grow-up-plan.md`
  summary: A production bundle still contains `localSource`, so epic-companion-client's Done when 2 ("a production build's bundle contains no `localSource`") is unmet.
  evidence: Quick review, story 7.7. `ReturnStoryOverlay.tsx` imports the value `returnPay` from `adventureJobs.ts`, which imports `{ answer, ledgerRow, LEDGER_CAP, load, save }` from `./localSource` (line 6), and `lookJobs.ts` does the same; `metro.config.js` has no tree-shaking, so the folded `require` in `getSource.ts` does not drop it. Present since story 5; the fix is to move `returnPay` and the job helpers out of the fake's import path.

- source_plan: `_bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/tickets/story-turn-happi-a-true-360-and-watch-her-walk-plan.md`
  summary: Depth mode's per-frame cost (about 60 animated slots, animated `d` inside two `ClipPath`s) and whether the clips redraw live on react-native-svg are unmeasured; story 7.8 criterion 11 is open until the device look.
  evidence: The spike covered one head `d`; Tasks 4-9 added the clips and about 30 more slots with no reading. Unverified, would be high. A person settles it on an iPhone 11: Full spin and Walk for 10 s each on the `HappiPlayground` readout (at least 58 fps), and a turn in the Wardrobe checking the belly and near-arm outline follow the body.

- source_plan: `_bmad-output/initiative-happy-product-direction/tickets/epic-companion-client/tickets/story-see-happi-walking-the-trail-while-she-is-away-plan.md`
  summary: The Den's Happi keeps animating under the Return Story's Modal, so two animated Happis run while the walk shows (story 7.9 Assumption and epic C1 say one), and criterion 14's "no stutter with the Den's Happi mounted under it" is unprotected.
  evidence: Quick review, story 7.9. `EnergyAdventureCard` mounts the overlay at `returned && !storySeen`, where `DenHero` draws `Room` and `LiveHappi`, whose `useHappiGuideMotion` has no pause. Unverified, would be medium. The fix needs the Den to know the story is open, which sits in `HomeContainer` (295 of 300 lines) or `EnergyAdventureCard` (not touched by the plan) and must not break 7.7's squash on close. A person settles it on an iPhone 11: Hear the story on Home with six Items at Grown, watch for stutter; if it drops, freeze the Den's Happi while the story is open.
