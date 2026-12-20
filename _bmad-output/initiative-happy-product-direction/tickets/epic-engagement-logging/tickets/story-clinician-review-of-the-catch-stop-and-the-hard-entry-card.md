---
id: 15
type: story
title: "Clinician review of the catch stop and the hard-entry card"
parent: epic-engagement-logging
covers: [R4]
after: [5]
refined: true
hitl: true
risk: medium
---

# Clinician review of the catch stop and the hard-entry card

## Description

A clinician reviews three things on the engagement-logging-recall branch (local/Expo preview build): stopping at a caught thought with no fair version, the "None of these, it's just hard" path, and the hard-entry card's copy and offered actions. Their required changes are recorded as new entries in this epic; nothing here is coded by this ticket.

## Requirements

1. **Catch-stop path** (R4)
   **Given** a person declines the step-up row ("That's enough for today") after catching a thought
   **When** the clinician reviews the resulting catch-only saved card
   **Then** the clinician records whether stopping there, with no further prompt, is clinically acceptable

2. **None of these path** (R4)
   **Given** a person picks "None of these, it's just hard" at the trap step
   **When** the clinician reviews the resulting hard-entry card
   **Then** the clinician records whether the forced hard-entry treatment — no belief rating, no step-up offer — is clinically acceptable for that path

3. **Hard-entry card** (R4, AD-19)
   **Given** any save that lands on the hard-entry card — "None of these", or today's check-in is Low or Not okay, or the after-rating did not improve on the before
   **When** the clinician reviews its copy ("That sounds hard."), the "Breathe for a minute" action, and the "Get help" pill
   **Then** the clinician records whether the copy, tone, and offered actions are clinically appropriate, with no praise, count, or celebration shown

4. **Sign-off recorded**
   **Given** the three reviews above are complete
   **When** the clinician's verdict is in
   **Then** a dated sign-off, or the list of required changes, is added to `epic-engagement-logging.md`'s Notes, with each required change entered as its own new ticket in this epic

## Boundaries

- Must not change: the hard-entry rule's inputs (`trap`, `intensity`, `post`, `bandToday`) or the saved-card's variant selection — a wanted change there is a new entry, not an edit to this ticket.
- This ticket makes no code change itself; it produces the clinician's verdict and, where needed, new tickets.

## References

- parent — _bmad-output/initiative-happy-product-direction/tickets/epic-engagement-logging/epic-engagement-logging.md
- architecture — _bmad-output/initiative-happy-product-direction/architecture-engagement-logging/architecture-engagement-logging.md (AD-18, AD-19)
- design — _bmad-output/initiative-happy-product-direction/ux-engagement-logging/DESIGN.md (Saved card variants), _bmad-output/initiative-happy-product-direction/ux-engagement-logging/mockups/key-saved-card-cases.html

## Notes

- Decision: the clinician reviews on the `engagement-logging-recall` branch, run via a local/Expo dev or preview build; no TestFlight distribution needed (user, 2026-12-04).
