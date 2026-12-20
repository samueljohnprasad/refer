Use extended/deep research. Investigate how shipped companion-mascot apps use a character and an evolving scene to drive retention and raise the cost of quitting. Then adapt the best of those mechanics into our app.

## Standing constraint: adapt, do not invent
We are not designing a novel progression system. Everything we build must trace to a mechanic already working in a shipped app, adapted to our context. Your job is to catalogue what exists, judge what transfers, and port it. If you propose something with no precedent, flag it explicitly as an original idea and justify why no existing mechanic covers the case.

## The problem
Our CBT mental health app has a mascot (Happi) and a scene, but they live only on Home and never change. Three failures:
1. **Spatial** — Happi and the scene don't travel. Exercise, Thought Catcher, Reframe, completion, empty states and navigation have neither, so the app's warmth stops exactly where the real work begins.
2. **Temporal** — nothing visibly changes between day 0 and day 30. The user's effort leaves no trace, so there is nothing accumulated to abandon.
3. **Functional** — Happi doesn't ask, react, or remember. A character with no job becomes wallpaper in a week.

## The two outcomes we are designing for
**A. The visible future (day 1).** On first session the user must be able to see that something here grows and that they'll be tracking it. Not told — shown. This is the promise, and it is a distinct mechanic from progression itself.
**B. The earned present (day 7, 15, 30).** When the user returns, the scene must show *their* usage, not the calendar's. Two users on day 7 with different practice counts must see visibly different scenes. If the scene advances with time rather than effort, it teaches the user their effort doesn't matter.

## Sources
Mobbin MCP for screens (cite every one). Web research for teardowns, designer interviews, App Store and Reddit review mining, and literature on anthropomorphism, virtual-pet caretaking, endowed progress, and the goal-gradient effect. Read docs/research/ and docs/research/soul/ first. Use rossark-motion-skill for all motion.

## Part 1 — Mechanism, briefly
Only what's needed to judge the mechanics, with citations: why an accumulated artifact beats a numeric streak; the endowed-progress and goal-gradient effects as they apply to a visible arc; why showing a locked future state increases completion; how fast a static visual habituates; when caretaking becomes guilt; and the mental health limits on all of it.

## Part 2 — Catalogue: how apps show the future
This is the under-studied half, so do it first and thoroughly.
Across Finch, Duolingo, Bitepal, Pou, Forest, Plant Nanny, Habitica, Fabulous, Neko Atsume, Alto's Odyssey, Pokémon GO, Monument Valley, plus Mobbin finds — how does each communicate "this grows" before the user has earned anything?
For each, capture:
- The specific mechanic: a visible path with locked nodes ahead, a silhouetted collection with empty slots, greyed-out future states, a map with fog, a preview or trailer screen, a progress ring with a named endpoint, or something else.
- When it's shown: onboarding, first open, first completion, or discovered later.
- How much of the future is revealed — all of it, the next step, or a teasing fragment — and what that choice costs or buys.
- Whether locked states are specific (you can see exactly what you'll get) or vague (you know something comes).
- How it avoids reading as a paywall or a chore list.
Produce a comparison table and a verdict on which mechanic fits a mental health app where the arc is personal growth rather than content consumption.

## Part 3 — Catalogue: what accumulates and what triggers it
For the same set, reconstruct the progression system precisely:
- The spine: character growth, environment density, journey/map movement, collection, or customization. Note which apps run more than one and whether that helped or diluted.
- **The trigger model, in detail — this is the critical finding.** For every visible change, determine whether it fires on sessions completed, days active, streak length, calendar time elapsed, milestone, or user choice. Separate the genuinely effort-driven apps from the ones that are time-driven and merely look earned.
- The first visible change: what it is and exactly how early it lands. Find the real number.
- The cadence after that: what changes at session 3, day 7, day 14, day 30, day 90. Build an actual timeline per app.
- How two users at the same day with different effort levels see different states — or don't.
- Reveal mechanics: on-open ceremony, gradual drift, explicit unlock, or quietly discovered.
- Decay on absence: who does it, and what reviewers say.
- The ceiling problem: what sustains month three.

## Part 4 — Catalogue: presence across the app
Map the mascot across every screen type for each app — onboarding, home, core task, input and journaling, completion, empty states, errors, settings, notifications, app icon. For each location: present or not, scale, and role (host, guide, reactor, bystander, absent).
**Give equal weight to the absences.** Work out the rule behind every screen where the character is deliberately missing, especially during high-effort or emotionally difficult moments. Restraint is the most-cited complaint in reviews when it's missing.
Output as a presence matrix: app × screen × role, plus the inferred rule per app.

## Part 5 — Catalogue: responsiveness
Expression and state sets, their triggers, and behavior on a good day, bad day, skipped day, long absence, first return, and emotional distress — with verbatim copy. Note which apps handle a struggling user well and which fail, quoting both.

## Part 6 — Transfer judgment
A single table of every mechanic found: mechanic, apps using it, behavior it drives, evidence it works, effort to build, risk in a mental health context, and a verdict — **adopt as-is / adapt / reject**, with the reason. Be decisive; most mechanics should be rejected.

## Part 7 — Our system: the visible future
Specify the mechanic we are adopting and from where:
- What the user sees on day 1 that tells them this grows. Describe the actual screen.
- How much of the arc is revealed, and in what form — locked states, silhouettes, a fogged path, or a preview moment.
- Where it lives: onboarding, Home, or a dedicated surface.
- The exact copy, and the rule that keeps it an invitation rather than an obligation. In this category a visible future must never read as a debt.
- How it stays visible at day 7 and day 30 without becoming a to-do list.

## Part 8 — Our system: effort-driven progression
- The spine. Pick one — environment, character, or journey — and justify it from Part 3. Do not build two.
- **The trigger table**: every visible change, the exact practice count or milestone that earns it, and the reason for that threshold. Time alone never triggers a change.
- The first visible change and precisely when it lands, defended with evidence.
- A worked example: three users at day 7 — one with 7 practices, one with 3, one with 1 — described as three concrete, visibly different scenes. Then the same three at day 30.
- The honesty rule: how a low-practice scene reads as "early" rather than "failed." Specify the copy and visual treatment that does this.
- Decay policy, argued rather than assumed.
- Reveal beat sheet for the on-open change: durations, easing, stagger, haptics, Reduce Motion fallback.
- Month three and beyond: what sustains it, and the asset cost.

## Part 9 — Our system: presence and responsiveness
- Full presence matrix for our app: every screen, Happi's role and scale, or an explicit absence with its reason.
- Silence rules as hard constraints — including during a thought record, where the user is confronting something painful and does not need an audience.
- Scene treatment per screen: full scene, horizon fragment, color wash, or nothing.
- Happi's state set with the event firing each, plus behavior and copy for first entry, routine entry, hard entry, skipped day, 3/7/14/30-day return, low mood, and distress.
- The constraint, stated as a rule: Happi never conveys disappointment, never implies the user owes it anything, and withdraws rather than performs when the user is struggling.
- How Happi and the scene connect to our existing journey/node system so they read as one world.

## Part 10 — Diagrams
Mermaid, inline: the progression trigger model (effort → threshold → visible change); the D0→D30+ scene state machine; the presence matrix as an app map; Happi's responsiveness state machine; the day-1 future-reveal flow.

## Part 11 — Anti-patterns and build plan
Anti-patterns grounded in real reviews: time-gated progress disguised as earned, locked futures that read as paywalls, decay that punishes a bad week, a nagging or disappointed mascot, cuteness that infantilizes an adult in distress, and a scene that distracts during focused work.
Build plan: the minimum that makes the loop visible — the day-1 promise plus the first earned change — then what deepens it. Asset count and technical approach per phase.

## Rules
- Every mechanic traces to a named app and a cited screen. Original ideas are flagged as such.
- Real numbers: thresholds, counts, durations in ms, asset counts.
- Decide. One direction per item. Never hand me options.
- Adults managing their mental health. Warm, never twee. Present, never demanding. Say explicitly where we diverge from Finch or Duolingo and why.
- Research and specification only — no implementation.
- Close with the three weakest sections and what a second pass must fix.

## Deliverable
docs/research/mascot-and-scene-system.md. The two headline artifacts are the **mechanic transfer table** (Part 6) and the **effort-driven trigger table with the worked day-7 and day-30 examples** (Part 8).