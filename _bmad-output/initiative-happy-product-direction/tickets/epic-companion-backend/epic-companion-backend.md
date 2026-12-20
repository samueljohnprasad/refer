---
tracker_id: ""
key: ""
type: epic
title: "Happi's state lives on the server: ledger, Adventures and Wardrobe"
parent: initiative-happy-product-direction
covers: ["CAP-7"]
sources:
  - _bmad-output/initiative-happy-product-direction/prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md
companions:
  - _bmad-output/initiative-happy-product-direction/architecture-happi-growth-and-economy/architecture-happi-growth-and-economy.md
  - _bmad-output/initiative-happy-product-direction/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md
after: []
assignee: ""
refined: true
risk: high
estimate: ""
estimate_basis: ""
---

# Happi's state lives on the server: ledger, Adventures and Wardrobe

## Description

Supabase tables, functions and triggers that own every Energy, Bamboo, Adventure, ownership and cosmetic-state decision, so the app only renders the snapshots they return. The adopted spine owns the design (AD-C1 to AD-C20); this epic builds it and publishes the snapshot and outcome schema the client reads. `epic-companion-client` builds against a local fake until this lands.

## Outcome

A completed practice pays Energy or Bamboo exactly once, an Adventure is sent and settled by the server clock, purchases and sales are priced by the server, and a person's Wardrobe and Den survive a restart on any device. A balance never drops except by the person's own purchase.

## Requirements

- R1 (AD-C2, AD-C17, B1, B2): A completed check-in or practice becomes one server-sequenced completion that pays its Energy and Bamboo once; a failed payout never undoes the person's save, and a replay or retry pays nothing more.
- R2 (AD-C7, B3): Every completion carries one day key from a zone only the server pins; the key never goes backward and is never recomputed.
- R3 (AD-C3, AD-C4, AD-C12, FR-23, FR-27): Bamboo is an append-only ledger with one key per row; the cached balance equals its sum, never drops below zero, and only the person's own purchase lowers it.
- R4 (AD-C10, FR-24, FR-26): Pay follows one versioned config: flat per kind, at most 3 completions per kind and 120 practice Bamboo per day, Energy goal 15 then 20, and a kill switch that pauses earning without losing completions.
- R5 (AD-C4, FR-25): A first-time call pins the zone and pays the hatch gift of 100 Bamboo and the free Beanie once.
- R6 (AD-C5, AD-C6, AD-C8, FR-30, FR-37, FR-40): A full Energy card earns one Adventure and 30 Bamboo; send takes no region and ends 30 minutes later by the server clock; the server settles arrival on any call; skip works only while away; stage derives from Adventures completed.
- R7 (AD-C9, FR-34, FR-36, FR-42): At settle the server pays the return and grants every Find due; the chapter table picks the region at send; the Trail map data shows the current scene's ten stops.
- R8 (AD-C11, FR-15, FR-16, FR-17, FR-19): Buy and sell are single server-priced transactions; buy checks existence, retirement, buyability, ownership, stage lock, price and balance in that order; sell pays less than was paid and only for bought Items; four daily picks at 20% off stay fixed for the day.
- R9 (AD-C13, FR-18, FR-21, FR-22, FR-32): Equipped Items, colour, Den layout, saved Looks and last stage seen save per field, bump a revision, drop ids the person does not own, and never touch money.
- R10 (AD-C15, AD-C20): Catalog, chapters, stages and constants are seeded versioned data, append-only once released; a seed validator fails a migration that breaks its rules.
- R11 (AD-C4): Every Companion RPC reads the signed-in user, returns the snapshot and one outcome from the closed set, answers an identical replay with `already` and a different request under a used key with `key_conflict`.
- R12 (Operational Envelope): A nightly invariant check logs violations and alerts, a one-minute sweep projects any completion left unpaid, and observability carries metadata only.
- R13 (client architecture, Spine impact): The snapshot and Outcome schema is published and the app's `rpcSource` replaces `localSource` with no UI change.
- R14 (AD-C16, B6): The coin wallet is captured in a migration and made read-only, the minimum app version is raised past every coin-earning build, and people who had coins see one notice.

## Constraints

- C1: The server owns every pay, grant, price and phase decision; the client renders snapshots (AD-C1, AD-C5, AD-C10).
- C2: Every write is one locked transaction with one key per ledger row (AD-C4).
- C3: Nothing earned is ever taken away except by the person's own purchase; no streak, loss or urgency copy (AD-C12).
- C4: Hardened RPCs: no `user_id` argument, fixed `search_path`, execute revoked from public and anon, revoke-then-grant tables (spine Consistency Conventions).
- C5: Migrations are additive; versioned RPCs tolerate the previous client; no Companion migration reaches production until B1 to B6 are done (spine Operational Envelope).
- C6: Telemetry is metadata only and the crisis quiet signal never leaves the device (AD-C10).

## Done when

1. On a preview project (B4), a check-in and a practice each pay once; replaying the same key returns `already` and changes nothing.
2. Send, arrive, skip, buy, sell, wear, daily picks and Den layout calls return only the spine's closed Outcome set, and a purchase never takes Bamboo below zero.
3. The nightly invariant check runs on seeded data and logs no violation; setting `earn_enabled` to false stops earning.
4. The snapshot and Outcome schema is published, and the app's `rpcSource` replaces `localSource` in a preview build with no UI change.
5. B1 to B6 are done before any Companion migration reaches production.

## Boundaries

Out of this epic: the client UI, scenes and rig (owner: epic-companion-client); Quests, the stage-up ceremony, Little Friends, Travel and everything else in the spine's Deferred list; ledger export and retention (parent privacy work).

- Touch point: the app reads snapshots and calls RPCs only through `CompanionSource` — owner: epic-companion-client
- Touch point: acknowledge triggers on the journal, habit and lesson tables (AD-C17) — owner: each activity owner; this epic ships the `moods` and `exercise_entries` triggers, which cover check-in, catch, calm and practice
- Touch point: the app's two writers of `practice_completions` (Thought Catcher, exercise flow) and its direct write of the zone (Insights) — story 1 removes them, because the database now writes both; owners: Practice and Insights
- Touch point: the Today list (AD-C18), its `today_task` table and RPCs — owner: epic-today-list
- Touch point: removing the Rewards Shop screen and coin earn calls from the app (AD-C16) — done in this epic's release story

## References

- parent — _bmad-output/initiative-happy-product-direction/initiative-happy-product-direction.md, Requirements (CAP-7)
- prd — _bmad-output/initiative-happy-product-direction/prd-happi-studio-wardrobe-and-home/prd-happi-studio-wardrobe-and-home.md, §4 Features, §6 Constraints, §9 MVP Scope
- architecture — _bmad-output/initiative-happy-product-direction/architecture-happi-growth-and-economy/architecture-happi-growth-and-economy.md, AD-C1 to AD-C20, Release Blockers B1 to B6, Operational Envelope
- architecture — _bmad-output/initiative-happy-product-direction/epic-companion-client/arch-epic-companion-client/arch-epic-companion-client.md, seam 1 (source port) and Spine impact

## Notes

- Decision: 2026-12-02 — This epic absorbs B1 to B6: B1 and B2 triggers for check-in and exercises only, B3 with the day key, B4 as a person-run step before the first migration, B5 and B6 in the release story. Journal, habit and lesson triggers stay with their activity owners.
- Decision: 2026-12-02 — Quests (AD-C19) are out of this epic, as the client epic and PRD §9.2 leave them out.
- Decision: 2026-12-02 — Four daily picks at 20% off (FR-19), as the client epic's R7 builds. Spine AD-C11 says 3 and is stale until Winston amends it; this epic builds 4.
- Decision: 2026-12-02 — The release story keeps removing the Rewards Shop screen and the coin earn calls from the app, because the coin wallet cannot go read-only while they still write to it. The client epic must not change them.
- Decision: 2026-12-02 — The backend is its own epic, separate from the client, because the client ships behind `localSource` until this lands.
- Decision: 2026-12-02 — Story 1's picks are approved: `thought_catcher` pays as `catch`, the five mindfulness exercises as `calm`, the other nine as `practice`; the trigger fires when `completed_at` first becomes set; the starter path context rides on nullable path columns of `exercise_entries`; the app's two completion writers and Insights' zone write are removed in story 1.
- Decision: 2026-12-02 — Story 1 was split in two after the code was read: today's completions are written by the app and the zone is writable by the app, so making completions a server fact is a story of its own, and paying from them is the next.
