---
date: 2026-03-23
topic: open
focus: open-ended product improvements (fresh pass)
---

# Ideation: Open Product Improvements (Fresh Pass)

## Codebase Context

**Stack:** SvelteKit 5 + TypeScript, SQLite + Drizzle ORM, better-auth. No tests except `elo.test.ts`.

**Shape:** Terraforming Mars board game tracker. Users create rooms, log games (players, corps, maps, scores), ELO auto-calculated (vp or position mode). Stats pages: ELO chart, corp performance matrix, per-player breakdowns, shareable room page.

**Key patterns:**

- `roomMember` has `userId` (nullable) + `guestName` (nullable) — registered vs. guest duality
- `eloSnapshot` tracks ELO before/after per game
- Corp field on log form is optional; analytics silently skip null rows
- `share/[token]` route mirrors `(app)/rooms/[id]/` — every feature ships twice
- Per-room ELO mode (`vp`/`position`) shipped 2026-03-23
- Dashboard activity cards shipped 2026-03-23
- Map log form already uses `<select>` with canonical options — form-level validation exists

**Pain points observed:**

- Share route duplication: double maintenance burden grows with every new feature
- ELO mode change + game deletion leave `eloSnapshot` history silently wrong without replay
- Guest management is add-only: no rename, no remove
- Dead `task` table scaffolding in schema; missing DB constraints
- Corp field optional → silent gaps in corp analytics (form-level nudge is a quick fix)

## Ranked Ideas

### 1. Share Route Elimination

**Description:** Unify `(app)/rooms/[id]/` and `share/[token]/` so both render from the same components and data layer. Token resolves to a room ID, read-only flag injected via layout context. Features ship once, forever.
**Rationale:** Every future feature is taxed by the duplication. The compound maintenance cost grows with every addition. Highest leverage refactor in the codebase.
**Downsides:** Medium-sized refactor; auth/read-only boundary needs care.
**Confidence:** 93%
**Complexity:** Medium
**Status:** Explored (brainstorm 2026-03-23)

---

### 2. ELO Replay Engine

**Description:** Recalculate all ELO from scratch by replaying all games in chronological order (using existing `gameScore` + room `eloMode`), rewriting `eloSnapshot` rows. Triggered by: room ELO mode change, game deletion.
**Rationale:** Per-room ELO mode just shipped — changing mode on a room with history silently corrupts ELO. Game deletion already exists but doesn't replay. Both features are correctness footguns without this.
**Downsides:** Highest complexity on the list. No test suite means bugs are silent — a sanity-check test should ship alongside.
**Confidence:** 85%
**Complexity:** High
**Status:** Unexplored

---

### 3. Schema Debt Purge + DB Constraints

**Description:** Drop dead `task` table. Add `NOT NULL`, `CHECK`, and unique constraints to `roomMember` (`(roomId, userId)`, `(roomId, guestName)`), `eloMode`, and map field. One `db:push`.
**Rationale:** Cheapest possible correctness improvement. Dead tables mislead contributors; missing constraints allow silent invalid data that's expensive to fix after accumulation.
**Downsides:** None meaningful.
**Confidence:** 97%
**Complexity:** Low
**Status:** Unexplored

---

### 4. Rival Pairing Stats

**Description:** For each player pair in a room, compute head-to-head record: games played together, win/loss split, avg VP gap. New "rivalries" section on the room stats page. Pure read-side aggregation — no schema changes, no write-path risk.
**Rationale:** The highest-engagement stat in competitive friend groups. `eloSnapshot` + `gameScore` have everything needed. Same pattern as existing `computePlayerStats`.
**Downsides:** Thin data until a pair has ~10+ shared games together.
**Confidence:** 89%
**Complexity:** Low
**Status:** Unexplored

---

### 5. Guest Lifecycle Management

**Description:** Add rename and remove operations for guest room members. Rename updates `guestName` in-place. Remove shows a confirmation with game count; hard-delete if zero games, prompt for decision if they have history.
**Rationale:** A guest added with a typo is currently permanent. A ghost guest who no longer plays pollutes the leaderboard. Both are daily annoyances with no escape hatch.
**Downsides:** Remove with game history attached needs a defined policy on what happens to their records.
**Confidence:** 90%
**Complexity:** Low–Medium
**Status:** Unexplored

---

## Quick Wins (Not Brainstorm-Sized)

These are valid improvements but too small to warrant a full brainstorm — ship alongside any other work:

- **Corp Completion Nudge:** Inline warning when submitting a game without all corps filled. 10-line UI change, zero schema risk.
- **Map DB Constraint:** Form already uses `<select>`; just add a `CHECK` constraint on the `game.map` column (absorbed into Schema Debt Purge).

## Rejection Summary

| #   | Idea                                       | Reason Rejected                                                                 |
| --- | ------------------------------------------ | ------------------------------------------------------------------------------- |
| 1   | Guest → Registered Account Merge           | Identity migration nightmare without a test suite; both critique agents cut     |
| 2   | ELO Diff Replay Viewer (chart scrubber)    | Complex timeline UI; low value for friend-group tracker                         |
| 3   | Corp Pick Recommendation Engine            | Sample sizes too small; predictions would be noise                              |
| 4   | Stats Caching / Materialized Snapshots     | Premature; SQLite at this scale doesn't need it; adds stale-data risk           |
| 5   | Cursor-Based Pagination                    | Premature; <500 rows is instant in SQLite                                       |
| 6   | Session Pre-registration (Draft Log)       | Draft state is a new failure mode; unclear value at this scale                  |
| 7   | Corp Registry Table (FK)                   | Heavy migration; form-level select already validates data entry                 |
| 8   | ELO Trajectory Annotations                 | Low adoption; chart integration complexity outweighs value                      |
| 9   | Corp Performance Fingerprint (radar chart) | Radar chart is risky custom viz; corp sample sizes are thin                     |
| 10  | Unified Stats Computation Layer            | Subsumed by Share Route Elimination if done right                               |
| 11  | Map Name Canonicalization (standalone)     | Form already uses `<select>`; gap is just a DB CHECK constraint (covered by #3) |
| 12  | Member Identity Lifecycle Combo            | Guest merge contaminates the combo; useful parts are separate ideas             |

## Session Log

- 2026-03-23: Fresh ideation — 22 raw candidates generated across 4 frames, adversarial critique (2 agents + orchestrator), raised the bar pass, 5 survivors. Quick wins: 2. Selected #1 (Share Route Elimination) for brainstorm.
