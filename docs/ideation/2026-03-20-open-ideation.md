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

**Pain points observed:** allScores scope bug, no inline form errors (hard `error()` calls), guest dedup gap, corp data completeness.

## Ranked Ideas

### 1. Fix allScores Query Scope Bug
**Description:** `allScores` in `rooms/[id]/+page.server.ts` fetches every `game_score` row in the database with no room filter. Rooms with 50+ total scores already exhibit this silently. One-line fix: add `where(inArray(gameScore.gameId, games.map(g => g.id)))`.

**Rationale:** Fixes a real, silent, growing performance regression. Highest value-per-effort of anything on the list. Also makes stat computations correct by definition (no cross-room data leakage).

**Downsides:** None. Pure bug fix.

**Confidence:** 95%
**Complexity:** Low
**Status:** Unexplored

---

### 2. Corp Field: Enforce or Remove
**Description:** Corporation selection on the log-game form is optional. `computeCorpStats` and `computePlayerStats` silently skip null rows, producing misleading win-rate denominators. Decision: either make it required (add validation) or hide corp analytics until room coverage exceeds a threshold.

**Rationale:** Protects a feature that is already built. Corp analytics is a prominent section of the room page — if its data is quietly incomplete, it erodes trust in all stats.

**Downsides:** Requiring corp adds one more mandatory field to an already multi-step log form. "Hide until threshold" option adds conditional rendering complexity.

**Confidence:** 90%
**Complexity:** Low
**Status:** Unexplored

---

### 3. ELO Chart: Default to Top-N for Large Rosters
**Description:** EloChart renders one Chart.js dataset per member. At 7+ members the `COLORS` array (length 6) wraps, producing duplicate colors. Default the chart to top-N players by current ELO, with a toggle to add/remove individual players.

**Rationale:** Defends a feature that already exists. The bug (duplicate colors, unreadable legend) is deterministic once a room exceeds 6 members. Fix is self-contained in the Svelte chart component.

**Downsides:** "Top N by ELO" is an arbitrary default that may frustrate a player who wants to see their own line but has low ELO.

**Confidence:** 88%
**Complexity:** Low
**Status:** Unexplored

---

### 4. Guest Identity: Name Normalization + Merge
**Description:** Two-part: (a) normalize guest names to case-insensitive unique check on creation to prevent "Alice" / "alice" phantom duplicates; (b) provide a merge action to retroactively point a guest member's game history to a registered account (UPDATE roomMember SET userId = ?, guestName = NULL + re-point duplicate member rows).

**Rationale:** Without (a), one typo silently splits ELO history. Without (b), there's no recovery path once it happens. Together they form a complete guest identity hygiene story. Schema already supports both: FK chain runs roomMember → score → eloSnapshot.

**Downsides:** Merge requires a policy decision on ELO chain conflict when the guest and registered user both have histories in the same room. This must be designed before implementation.

**Confidence:** 80%
**Complexity:** Medium (merge action) / Low (normalization)
**Status:** Unexplored

---

### 5. Inline Error Feedback on Log-Game Form
**Description:** The `logGame` server action currently calls `error(400, ...)` on validation failures, which renders SvelteKit's generic error page. Convert to `fail()` with typed `ActionData` and display inline messages below the relevant fields.

**Rationale:** Rounds off a rough edge that affects every user on every validation failure. Form already has client-side guards for the common cases, so real-world hit rate is low — but when it does happen, the error page is jarring and loses form state.

**Downsides:** Low urgency given existing client-side guards. Effort is small but not zero (requires wiring ActionData type + error display in template).

**Confidence:** 75%
**Complexity:** Low
**Status:** Unexplored

---

### 6. ELO Delta Preview in Log Form (Cross-Cutting)
**Description:** Show projected ELO changes inline as the user fills out scores — before they submit. Compute a client-side ELO delta estimate using the same K-factor formula and current member ELOs fetched on page load.

**Rationale:** Cross-cutting synthesis: closes the feedback loop between "entering a game" and "understanding its ELO impact." Players currently have no way to know if a game matters to their rating until they reload the stats page.

**Downsides:** Client-side ELO computation can drift from server-side if K-factor or tie-breaking logic diverges. Requires passing current ELO values into the form page load.

**Confidence:** 70%
**Complexity:** Medium
**Status:** Unexplored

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
| 12 | Invite by link | Auth complexity high for a small friend-group use case |
| 13 | Game metadata/expansions | Optional fields produce sparse, unanalyzable data at typical room sizes |
| 14 | ELO K-factor config | Power-user knob for a vanishingly small audience; default K is fine |
| 15 | Multi-room identity | Requires rearchitecting ELO from per-room to global; too fundamental |
| 16 | Log friction at 8+ players | TM supports 1–6 players by rule; 8+ is outside the game's design |
| 17 | Nemesis/victim stats | Subsumed by head-to-head; cut with it |
| 18 | Game invalidation (no-count) | Covered by soft-delete / delete flow; no separate concept needed |

## Session Log
- 2026-03-20: Initial ideation — 40 raw candidates generated across 5 frames, 6 survived adversarial filtering
