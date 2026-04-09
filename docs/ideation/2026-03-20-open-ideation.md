---
date: 2026-03-20
topic: open
focus: open-ended product improvements
---

# Ideation: Open Product Improvements

## Codebase Context

**Stack:** SvelteKit 5 + TypeScript, SQLite + Drizzle ORM, better-auth, Chart.js. No tests.

**Shape:** Terraforming Mars board game tracker. Users create rooms, log games (players, corporations, maps, scores), ELO auto-calculated. Stats pages: ELO chart, corp performance matrix, per-player breakdowns, shareable room page.

**Key patterns:**

- `roomMember` has `userId` (nullable) + `guestName` (nullable) — registered vs. guest duality
- `eloSnapshot` tracks ELO before/after per game; delete flow uses `eloBefore` to undo latest game only
- Corp field on log form is optional; analytics silently skip null rows
- ELO chart uses `COLORS` array (length 6); 7+ members produce duplicate colors
- Sub-route pattern established: `/rooms/[id]/corps`, `/rooms/[id]/history`, mirrored in `/share/[token]/`
- Per-room ELO scoring mode (`vp`/`position`) shipped 2026-03-23

**Pain points observed:** allScores scope bug (fixed 2026-03-21), no inline form errors (hard `error()` calls), guest dedup gap, corp data completeness, game deletion bugs.

## Ranked Ideas

### 1. Fix allScores Query Scope Bug

**Description:** `allScores` in `rooms/[id]/+page.server.ts` fetches every `game_score` row in the database with no room filter. Rooms with 50+ total scores already exhibit this silently. One-line fix: add `where(inArray(gameScore.gameId, games.map(g => g.id)))`.

**Rationale:** Fixes a real, silent, growing performance regression. Highest value-per-effort of anything on the list. Also makes stat computations correct by definition (no cross-room data leakage).

**Downsides:** None. Pure bug fix.

**Confidence:** 95%
**Complexity:** Low
**Status:** Explored (brainstorm 2026-03-21) — SHIPPED

---

### 2. Game Deletion Robustness

**Description:** Three related bugs + capability gap: `db.transaction()` in `deleteLatestGame` is unawaited (fire-and-forget, silent failure on error); deletion sorts by user-supplied `playedAt` not insert time (wrong game could be deleted if `playedAt` values collide); no way to delete a specific game — only the most recent.

**Rationale:** Data integrity issues in a destructive operation. The unawaited transaction means deletes may silently fail under error conditions. All three issues share the same code path and form a coherent fix unit.

**Downsides:** Expanding to "delete any game" adds UI complexity; deleting non-latest games creates ELO history gaps (scores removed but prior snapshots remain inconsistent unless ELO is replayed).

**Confidence:** 92%
**Complexity:** Medium

**Status:** Explored (brainstorm 2026-03-22)

---

### 3. Player Insight Layer

**Description:** Add ELO trend (Δ over last N games), Bayesian-adjusted win rate for players (mirrors corp formula already live), VP score rolling average, and explicit `wins` count to `computePlayerStats`. Surface in leaderboard detail rows.

**Rationale:** We already collect `eloSnapshot` per game and apply Bayesian adjustment for corps — players deserve the same depth. Data exists; only computation and display are missing. High leverage per line of code.

**Downsides:** Bayesian prior tuning matters — wrong C/M values produce misleading rates for new players with few games.

**Confidence:** 88%
**Complexity:** Low–Medium

**Status:** Unexplored

---

### 4. Corp Field: Enforce or Remove

**Description:** Corporation selection on the log-game form is optional. `computeCorpStats` and `computePlayerStats` silently skip null rows, producing misleading win-rate denominators. Decision: either make it required (add validation) or hide corp analytics until room coverage exceeds a threshold.

**Rationale:** Protects a feature that is already built. Corp analytics is a prominent section of the room page — if its data is quietly incomplete, it erodes trust in all stats.

**Downsides:** Requiring corp adds one more mandatory field to an already multi-step log form. "Hide until threshold" option adds conditional rendering complexity.

**Confidence:** 90%
**Complexity:** Low
**Status:** Unexplored

---

### 5. logGame Inline Errors

**Description:** The `logGame` server action currently calls `error(400, ...)` on validation failures, which renders SvelteKit's generic error page. Convert to `fail()` with typed `ActionData` and display inline messages below the relevant fields.

**Rationale:** Every invalid submission loses form state and navigates to an error page. Common SvelteKit pattern, straightforward fix.

**Downsides:** Requires adding `form` prop handling to the Svelte component.

**Confidence:** 95%
**Complexity:** Low
**Status:** Unexplored

---

### 6. EloChart COLORS Fix

**Description:** The `COLORS` array in `EloChart.svelte` has 6 entries. Rooms with 7+ players produce duplicate line colors, making the chart unreadable for larger groups. Extend to 12–16 distinct, accessible colors.

**Rationale:** Observable, deterministic bug once a room exceeds 6 members. One-line fix.

**Downsides:** Color palette needs accessible contrast; slight subjective taste involved.

**Confidence:** 98%
**Complexity:** Low
**Status:** Unexplored

---

### 7. ELO Chart: Default to Top-N for Large Rosters

**Description:** Pair with #6: even with more colors, 10+ line series makes the chart illegible. Default to top-N players by ELO (e.g. top 6), with a toggle to add/remove individual series.

**Rationale:** Defends a feature that already exists at scale.

**Downsides:** "Top N by ELO" is an arbitrary default that may frustrate low-ELO players who want to see their own line.

**Confidence:** 85%
**Complexity:** Low
**Status:** Unexplored

---

### 8. Maps Sub-Route

**Description:** Add `/rooms/[id]/maps` and `/share/[token]/maps` showing the full maps analytics table. Room overview shows top 3 with "ALL MAPS →" link — exact pattern just shipped for corps and history.

**Rationale:** Direct extension of established sub-route pattern. `computeMapStats` already exists; mostly copy-and-adapt of corps sub-route.

**Downsides:** Maps table is short for most rooms, so the cap/link may rarely trigger.

**Confidence:** 85%
**Complexity:** Low
**Status:** Unexplored

---

### 9. Tokenized Invite Links

**Description:** Replace "enter email, must already have account" invite flow with shareable invite link tokens. Anyone can join a room by clicking a link, creating an account if needed.

**Rationale:** Biggest onboarding friction — new players must create an account before being invited. Tokenized links are a standard pattern.

**Downsides:** Requires new `roomInvite` table with token + expiry, UI decision on link sharing vs. email, and handling already-a-member edge case.

**Confidence:** 82%
**Complexity:** Medium
**Status:** Unexplored

---

### 10. Guest Identity: Name Normalization + Merge

**Description:** (a) Normalize guest names to case-insensitive unique check on creation. (b) Provide a merge action to retroactively consolidate duplicate guest entries into a single member.

**Rationale:** "Alice" / "alice" / "ALICE" produce three separate leaderboard entries. Schema FK chain already supports both fixes.

**Downsides:** Retroactive merge is destructive — careful handling of `roomMember` FK references required. Merge policy with ELO history collision needs design.

**Confidence:** 78%
**Complexity:** Medium (merge) / Low (normalization)
**Status:** Unexplored

---

### 11. ELO Delta Preview in Log Form

**Description:** Show projected ELO changes inline as user fills out scores — before submission. Client-side computation using same K-factor formula and current ELOs from page load.

**Downsides:** Client-side ELO computation can drift from server-side if logic diverges.

**Confidence:** 70%
**Complexity:** Medium
**Status:** Already implemented — `rooms/[id]/games/+page.svelte` imports `$lib/elo` and computes `eloPreviews` client-side.

---

### 12. Silent Invite: False Success

**Description:** The `invite` action returns `{ success: true }` when the invited email has no account in the system. The UI shows "Invite sent." — but no invite was stored and the person was never added. Fix: return a distinct shape (`{ notFound: true }`) and show "No account found for that email" to the owner.

**Rationale:** Room owners confidently believe a player was invited. That player shows up for game night and isn't in the room. Maximum friction at the worst moment. One-line differentiation in the action.

**Downsides:** None meaningful.

**Confidence:** 97%
**Complexity:** Low
**Status:** Unexplored

---

### 13. Corp Duplicate Pick Warning

**Description:** Client-side warning when two players in the same game select the same corporation. TM rules require unique corps per game — a duplicate is always a data entry error. No server changes needed.

**Rationale:** Corrupt corp data silently skews `computeCorpStats` win rates. This is a zero-cost upstream fix — catches the error before it hits the DB and directly addresses the root cause of corp stat noise.

**Downsides:** None.

**Confidence:** 93%
**Complexity:** Low
**Status:** Unexplored

---

### 14. Head-to-Head Record

**Description:** `computeH2H(scores, memberA, memberB)` pure function returning wins/losses/ties when both played in the same game. Surface in the leaderboard detail row or a small dedicated section.

**Rationale:** Three independent ideation agents flagged it. "When we both play, who wins more?" is the most emotionally charged question in a competitive group and the one ELO answers least directly. No schema changes — `gameScore` has everything needed.

**Downsides:** Only meaningful after ≥10 shared games between a pair.

**Confidence:** 87%
**Complexity:** Low
**Status:** Unexplored

---

### 15. Dashboard Room Cards: Last Activity

**Description:** Show last-played date + total game count on each dashboard room card. Currently all rooms look identical regardless of activity level.

**Rationale:** Users with multiple rooms have no quick signal about which is active. A simple aggregation join on the dashboard query adds the data with negligible cost.

**Downsides:** Slightly heavier dashboard query.

**Confidence:** 91%
**Complexity:** Low
**Status:** Explored (brainstorm 2026-03-23)

---

### 16. Per-Room Expansion Setting → Corp Picker + Stats Filter

**Description:** Room owners select which TM expansions they play. The corp picker on the log form shows only relevant corps (down from 100+ across 11 expansions to ~20–30). Corp stats respect the same filter. `CORPORATIONS` is already keyed by expansion — filter is a pre-pass.

**Rationale:** Three agents flagged corp picker friction independently. The root cause of corps being skipped on the log form is that scrolling 11 expansion groups to find one corp is tedious on mobile. This is the upstream fix to corp data quality.

**Downsides:** Schema change (`expansions` text column on room), room settings UI, moderate work.

**Confidence:** 88%
**Complexity:** Medium
**Status:** Unexplored

---

### 17. ELO Provisional Flag

**Description:** Display a provisional marker (asterisk, dimmed rank) for members who have played fewer than N games (default 5). `playerStats` already tracks played count — pure display logic, no schema changes.

**Rationale:** New members joining a 30-game-old room start at ELO 1000 while veterans span 900–1200. Their first games cause violent ELO swings for established players. Setting accurate expectations protects rankings and welcomes newcomers.

**Downsides:** N needs a sensible default; could be controversial.

**Confidence:** 84%
**Complexity:** Low
**Status:** Unexplored

---

### 18. Share Token Revoke

**Description:** Add a revoke/rotate action: set `room.shareToken` to `null` (or a new UUID). Add a REVOKE button next to the share link. Currently links are permanent with no takedown path.

**Rationale:** Groups share links in Discord. When someone leaves the group or the server becomes public, the owner is exposed — all member names, scores, and game history visible indefinitely. One `db.update` + button.

**Downsides:** Breaks existing bookmarks for legitimate viewers (expected and acceptable).

**Confidence:** 89%
**Complexity:** Low
**Status:** Unexplored

---

### 19. Season Reset _(bold)_

**Description:** Owner action to snapshot all current ELO into a `season` record, reset all `roomMember.elo` to 1000, and tag future `eloSnapshot` rows with a season ID. ELO chart toggles between seasons.

**Rationale:** Long-running rooms see ELO calcify — same player on top indefinitely, newcomers feel hopeless. `eloSnapshot`'s ordered structure is already season-aware in spirit. High engagement multiplier for established groups.

**Downsides:** New `season` table, season-scoped queries, chart UI changes. Medium–high complexity.

**Confidence:** 78%
**Complexity:** Medium–High
**Status:** Unexplored

---

## Rejection Summary

| #   | Idea                                   | Reason Rejected                                                                                                                   |
| --- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Remember last players                  | localStorage micro-convenience; not a pain point                                                                                  |
| 2   | Auto-generate share link               | Already implemented on the room page                                                                                              |
| 3   | Head-to-head rivalry stats             | Meaningful only after many paired games; most rooms won't accumulate that data                                                    |
| 4   | Corp performance matrix                | Already implemented in the room stats page                                                                                        |
| 5   | Win streak tracker                     | Novelty stat; query complexity outweighs value                                                                                    |
| 6   | Per-player map breakdown               | Sample sizes per map per player will be statistically meaningless                                                                 |
| 7   | Point gap distribution                 | Curiosity stat; no actionable signal                                                                                              |
| 8   | Session recap card                     | Server-side image rendering is high-cost; screenshot covers it                                                                    |
| 9   | ELO milestone timeline                 | Chart already shows peaks visually; annotation plugin adds messy complexity                                                       |
| 10  | Soft-delete games                      | Adds WHERE guards everywhere; board-game tracker doesn't need audit trail                                                         |
| 11  | Edit logged game                       | Requires full ELO replay engine; delete + re-log escape hatch is sufficient                                                       |
| 12  | Invite by link (2026-03-20 batch)      | Auth complexity high for a small friend-group use case — re-evaluated as tokenized invites in 2026-03-22 batch with clearer scope |
| 13  | Game metadata/expansions               | Optional fields produce sparse, unanalyzable data at typical room sizes                                                           |
| 14  | ELO K-factor config                    | Power-user knob for a vanishingly small audience; default K is fine                                                               |
| 15  | Multi-room identity                    | Requires rearchitecting ELO from per-room to global; too fundamental                                                              |
| 16  | Log friction at 8+ players             | TM supports 1–6 players by rule; 8+ is outside the game's design                                                                  |
| 17  | Nemesis/victim stats                   | Subsumed by head-to-head; cut with it                                                                                             |
| 18  | Game invalidation (no-count)           | Covered by soft-delete / delete flow; no separate concept needed                                                                  |
| 19  | Stats caching                          | Premature — SQLite + bounded games/room, no measured pain                                                                         |
| 20  | `npm run db:reset`                     | Dev utility, not product value                                                                                                    |
| 21  | Empty `src/lib/index.ts`               | Trivia                                                                                                                            |
| 22  | Game scheduling                        | New product surface, not grounded in current pain                                                                                 |
| 23  | Notifications/reminders                | Requires external infrastructure, speculative                                                                                     |
| 24  | Global cross-room leaderboard          | New product surface, out of scope                                                                                                 |
| 25  | Achievements/milestones                | Gamification layer, speculative                                                                                                   |
| 26  | Corp draft/ban tool                    | Niche, speculative                                                                                                                |
| 27  | Extract shared markup → RoomView       | SvelteKit file routing makes this awkward; thin value                                                                             |
| 28  | Exhaustive map enum                    | Risky to close the set without careful migration                                                                                  |
| 29  | Player profile pages                   | Too broad; overlaps head-to-head; better as future brainstorm seed                                                                |
| 30  | Per-map player breakdown               | Subsumed by maps sub-route; statistically thin                                                                                    |
| 31  | Test suite for stat functions          | No declared test budget; not a product improvement                                                                                |
| 32  | Head-to-head matchup view (standalone) | Meaningful only at high game counts; better as an addition to player insight layer later                                          |
| 33  | Log form draft persistence             | Navigate-away is rare mid-log; low-value JS complexity for the use case                                                           |
| 34  | Cross-room player identity             | Rearchitects ELO semantics (per-room → global); too fundamental                                                                   |
| 35  | Played-at backdating audit trail       | Niche; game table has no createdAt; low signal                                                                                    |
| 36  | VP score trend (standalone)            | Better as an extension to existing Player Insight Layer (#3), not a separate idea                                                 |
| 37  | Game notes / tags                      | Schema change without clear pain signal; low urgency                                                                              |
| 38  | ELO mode-switch recompute/warning      | Brainstorm intentionally scoped out retroactive recalc; revisit only if mode-switch confusion is expressed                        |
| 39  | Shared load helper refactor            | Pure dev refactor, not product-facing                                                                                             |
| 40  | Share page live scoreboard             | Fun but niche; no expressed user pain signal yet                                                                                  |

## Session Log

- 2026-03-20: Initial ideation — 40 raw candidates generated across 5 frames, 6 survived adversarial filtering
- 2026-03-21: Selected idea #1 (allScores query scope bug) for brainstorm; shipped 2026-03-21
- 2026-03-22: Resumed. Marked idea #6 (ELO delta preview) as already implemented. Added 7 new survivors from fresh ideation pass (game deletion robustness, player insight layer, EloChart COLORS fix, maps sub-route, tokenized invites); refined existing ideas #2/#3 into ranked list; 32-entry rejection summary expanded.
- 2026-03-23: Resumed. Per-room ELO mode shipped since last session. Fresh ideation across 3 frames (user pain, leverage, assumption-breaking); 23 raw candidates, 8 new survivors added (#12–#19). Idea #2 status updated to Explored (brainstorm 2026-03-22). Rejection summary expanded to 40 entries. Selected idea #15 (Dashboard Last Activity) for brainstorm.
