---
date: 2026-04-10
topic: e2e-coverage-main-flow
---

# E2E Test Coverage: Main Game Loop

## Problem Frame

The existing e2e suite covers creation, join, member add, game logging, edit/delete, and form badge. However, no test asserts that ELO numbers actually change after a game, or that the leaderboard reorders correctly. Position-based ELO mode is also untested. The core value proposition of the app — "track ELO rankings" — has no direct assertion.

## Gaps Identified in Current Suite

- ELO number on leaderboard never asserted to change
- Leaderboard ordering after games not explicitly verified
- Position-based ELO mode (`eloMode: position`) completely untested

## Requirements

- R1. A "full game loop" test covers: create room → add 2+ members → log a game → assert winner's `.lb-elo` > 1000 and loser's `.lb-elo` < 1000
- R2. Same test (or a companion) asserts winner ranks above loser on the leaderboard after the game
- R3. A test for position-based ELO mode: switch a room to position mode → log a game → verify ELO updates (winner gains, loser loses relative to 1000)

## Success Criteria

- CI catches a regression where ELO stops updating after game submission
- CI catches a regression where the leaderboard stops reordering by ELO
- Both `eloMode: vp` and `eloMode: position` are exercised in the suite

## Scope Boundaries

- Corps stats page (`/rooms/[name]/corps`) excluded — out of scope for now
- No new test infrastructure (keep single-file `rooms.spec.ts` structure)
- No visual/layout assertions — functional correctness only

## Key Decisions

- Assert `.lb-elo` numbers directly, not just form badge: catches silent ELO calc bugs
- Both ELO modes included: position mode is a first-class feature, not a variant

## Outstanding Questions

### Deferred to Planning

- [Affects R3][Technical] How is ELO mode changed in tests — does the UI have a form action (`?/setEloMode`) accessible via a button/select, or does the test need to submit a form directly?
- [Affects R1][Technical] After `logGame()` + redirect to room page, does the leaderboard render immediately or does it require a re-fetch? Verify the room page SSR order.

## Next Steps

→ `/ce:plan` for structured implementation planning
