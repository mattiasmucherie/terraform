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
- `allScores` in `rooms/[id]/+page.server.ts` — full table scan, no WHERE clause (fetches ALL scores in DB)
- Corp field on log form is optional; analytics silently skip null rows
- ELO chart uses `COLORS` array (length 6); 7+ members produce duplicate colors
- Sub-route pattern established: `/rooms/[id]/corps`, `/rooms/[id]/history`, mirrored in `/share/[token]/`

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

**Status:** Unexplored

---

### 3. Player Insight Layer
**Description:** Add ELO trend (Δ over last N games), Bayesian-adjusted win rate for players (mirrors corp formula already live), and explicit `wins` count to `computePlayerStats`. Surface in leaderboard detail rows.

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

## Rejection Summary

| # | Idea | Reason Rejected |
|---|------|-----------------|
| 1 | Remember last players | localStorage micro-convenience; not a pain point |
| 2 | Auto-generate share link | Already implemented on the room page |
| 3 | Head-to-head rivalry stats | Meaningful only after many paired games; most rooms won't accumulate that data |
| 4 | Corp performance matrix | Already implemented in the room stats page |
| 5 | Win streak tracker | Novelty stat; query complexity outweighs value |
| 6 | Per-player map breakdown | Sample sizes per map per player will be statistically meaningless |
| 7 | Point gap distribution | Curiosity stat; no actionable signal |
| 8 | Session recap card | Server-side image rendering is high-cost; screenshot covers it |
| 9 | ELO milestone timeline | Chart already shows peaks visually; annotation plugin adds messy complexity |
| 10 | Soft-delete games | Adds WHERE guards everywhere; board-game tracker doesn't need audit trail |
| 11 | Edit logged game | Requires full ELO replay engine; delete + re-log escape hatch is sufficient |
| 12 | Invite by link (2026-03-20 batch) | Auth complexity high for a small friend-group use case — re-evaluated as tokenized invites in 2026-03-22 batch with clearer scope |
| 13 | Game metadata/expansions | Optional fields produce sparse, unanalyzable data at typical room sizes |
| 14 | ELO K-factor config | Power-user knob for a vanishingly small audience; default K is fine |
| 15 | Multi-room identity | Requires rearchitecting ELO from per-room to global; too fundamental |
| 16 | Log friction at 8+ players | TM supports 1–6 players by rule; 8+ is outside the game's design |
| 17 | Nemesis/victim stats | Subsumed by head-to-head; cut with it |
| 18 | Game invalidation (no-count) | Covered by soft-delete / delete flow; no separate concept needed |
| 19 | Stats caching | Premature — SQLite + bounded games/room, no measured pain |
| 20 | `npm run db:reset` | Dev utility, not product value |
| 21 | Empty `src/lib/index.ts` | Trivia |
| 22 | Game scheduling | New product surface, not grounded in current pain |
| 23 | Notifications/reminders | Requires external infrastructure, speculative |
| 24 | Global cross-room leaderboard | New product surface, out of scope |
| 25 | Achievements/milestones | Gamification layer, speculative |
| 26 | Corp draft/ban tool | Niche, speculative |
| 27 | Extract shared markup → RoomView | SvelteKit file routing makes this awkward; thin value |
| 28 | Exhaustive map enum | Risky to close the set without careful migration |
| 29 | Player profile pages | Too broad; overlaps head-to-head; better as future brainstorm seed |
| 30 | Per-map player breakdown | Subsumed by maps sub-route; statistically thin |
| 31 | Test suite for stat functions | No declared test budget; not a product improvement |
| 32 | Head-to-head matchup view (standalone) | Meaningful only at high game counts; better as an addition to player insight layer later |

## Session Log
- 2026-03-20: Initial ideation — 40 raw candidates generated across 5 frames, 6 survived adversarial filtering
- 2026-03-21: Selected idea #1 (allScores query scope bug) for brainstorm; shipped 2026-03-21
- 2026-03-22: Resumed. Marked idea #6 (ELO delta preview) as already implemented. Added 7 new survivors from fresh ideation pass (game deletion robustness, player insight layer, EloChart COLORS fix, maps sub-route, tokenized invites); refined existing ideas #2/#3 into ranked list; 32-entry rejection summary expanded.
