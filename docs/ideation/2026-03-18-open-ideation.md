---
date: 2026-03-18
topic: open-ideation
focus: open-ended
---

# Ideation: Terraforming Mars Tracker

## Codebase Context

SvelteKit 5 + TypeScript. SQLite + Drizzle ORM. better-auth. No UI library — plain CSS classes.

**Domain:** Terraforming Mars game tracker — rooms with players, game logging (corporations, maps), ELO ratings, shareable links.

**Key files:** `src/lib/server/db/schema.ts`, `src/lib/elo.ts`, `src/routes/(app)/rooms/[id]/`, `src/routes/share/[token]/` (new, untracked)

**Patterns:** Route groups for auth separation; Drizzle schema split across `schema.ts` + `auth.schema.ts`; corporations/maps as static data in `lib/corporations.ts`; ELO isolated in `elo.ts` (only tested module)

**Pain points:**

- `allScores` query fetches entire table with no WHERE clause — full table scan on every room page load
- `deleteLatestGame` unawaited transaction + fragile `elo - eloDelta` arithmetic
- `gameScore.corporation` and `game.map` logged but never aggregated
- `roomMember.elo` mutated in-place — no history, no replay path
- Guest players just added but no merge-to-account path
- share/ route in progress — analytics potential untapped

## Ranked Ideas

### 1. Analytics-First Share Page

**Description:** Expand `share/[token]` (currently being built) into the canonical analytics surface: corp win rates, map performance breakdown, ELO trajectory sparklines, per-player corp affinity. Private room view links to it. No new data collection.
**Rationale:** Freshest surface, being built now. All data already in `gameScore` + `game`. Front-loading analytics here means no auth wall for viewers, owner gets analytics for free, natural viral hook. Highest leverage moment is now.
**Downsides:** ELO trajectory needs idea #2 first. Scope must be defined to avoid creep.
**Confidence:** 90%
**Complexity:** Medium
**Status:** Explored — brainstormed 2026-03-19

### 2. ELO History Snapshots

**Description:** Add `elo_snapshot` table: `(memberId, gameId, eloBefore, eloAfter)`, written inside the existing `logGame` transaction. Enables ELO-over-time charts, peak ELO, streak detection. Long-term: replaces fragile `elo - eloDelta` arithmetic in `deleteLatestGame`.
**Rationale:** `roomMember.elo` overwritten in-place on every game. Cost of logging snapshots is near-zero; cost of not having them grows every game. Enables all trajectory analytics.
**Downsides:** Requires a migration. Doesn't immediately fix fragile delete logic.
**Confidence:** 92%
**Complexity:** Low
**Status:** Explored — brainstormed 2026-03-18

### 3. Soft-Delete Games with Undo

**Description:** Add nullable `deletedAt` to `game`. `deleteLatestGame` sets it instead of hard-deleting. All queries filter `WHERE deleted_at IS NULL`. Enables 30-second undo toast, removes data loss risk, removes fragile ELO-reversal-by-subtraction.
**Rationale:** Current delete is catastrophic: irreversible, latest-only, manually subtracts `eloDelta`. One field addition changes risk profile from "destroy data" to "hide data."
**Downsides:** Deleted games accumulate. Doesn't solve mid-history correction (needs event-sourced ELO). Every game query needs updating.
**Confidence:** 88%
**Complexity:** Low-Medium
**Status:** Unexplored

### 4. Guest-to-Account Merge Path

**Description:** Action that re-parents all `gameScore` rows from a guest `roomMember` to a registered user's `roomMember`, then deletes the ghost row. Triggered by room owner.
**Rationale:** Guest feature just added. Without a merge path, every guest who registers starts at ELO 1000 with a ghost on the leaderboard. Time-sensitive: fix the trap before it closes. Schema already supports it — `gameScore.memberId` refs `roomMember.id`.
**Downsides:** Owner can accidentally merge wrong guest. FK re-pointing must be atomic.
**Confidence:** 85%
**Complexity:** Medium
**Status:** Unexplored

### 5. Corporation Win-Rate Analytics

**Description:** Query and surface: corp → `{games played, wins, avg score, avg ELO delta}` per room. No schema change — `gameScore.corporation` already stored.
**Rationale:** Every game logs the corp but the app never answers "which corp wins in our group?" Highest-leverage zero-collection analytics. Primary engagement driver for TM players.
**Downsides:** Small sample sizes per corp can mislead. Depends on consistent corp selection.
**Confidence:** 88%
**Complexity:** Low
**Status:** Explored — brainstormed 2026-03-19

### 6. Game Date Override on Log Form

**Description:** Add date input to log-game form, defaulting to today. Server reads it and writes to `game.playedAt`. Zero schema change needed.
**Rationale:** Groups batch-log after sessions. All retrospective games appear with wrong dates, breaking chronological history and share page accuracy. One field, one server line.
**Downsides:** Allows future-dated games (minor; add server-side cap if needed).
**Confidence:** 95%
**Complexity:** Low
**Status:** Explored — brainstormed 2026-03-18

### 7. Optimistic ELO Preview in Log Form

**Description:** As players enter VP scores, compute and show projected ELO deltas (`+12 / -8`) per player in real-time. Client-side only — `elo.ts` is a pure function, already client-importable.
**Rationale:** ELO is the core engagement mechanic. Live stakes make log-game UX viscerally connected. Svelte 5 runes make reactive derivation trivial. Also validates the `elo.ts` module boundary.
**Downsides:** Adds visual complexity. Preview must exactly match server computation.
**Confidence:** 80%
**Complexity:** Low
**Status:** Explored — brainstormed 2026-03-19

## Rejection Summary

| #   | Idea                                     | Reason Rejected                                     |
| --- | ---------------------------------------- | --------------------------------------------------- |
| 1   | Unawaited transaction bug                | Bug fix — just add `await`                          |
| 2   | `error()` vs `fail()` in log form        | Bug fix — straightforward code change               |
| 3   | Silent invite failure                    | Bug fix — minor UX tweak                            |
| 4   | N+1 allScores query                      | Bug fix — important but not a product idea          |
| 5   | ELO tied score degeneracy                | Bug fix — one-liner edge case                       |
| 6   | Typed action result convention           | Engineering hygiene; should just be done            |
| 7   | Auto-generate share link on creation     | Trivial one-liner, below ideation threshold         |
| 8   | Remember last player selection           | localStorage one-liner; below threshold             |
| 9   | MAPS constant with metadata              | Useful scaffolding, not a ranked product idea       |
| 10  | Room expansion filter                    | Good DX but lower leverage than core data/analytics |
| 11  | Share link revocation                    | Subsumed into analytics-first share page scope      |
| 12  | Self-service join via share link         | Auth complexity high for uncertain benefit          |
| 13  | Write-token for unauthenticated logging  | Security risk, niche use case                       |
| 14  | Cross-room player identity / unified ELO | Too fundamental a rethink for current stage         |
| 15  | Duplicate game detection                 | Subsumed by soft-delete (undo > prevention)         |
| 16  | Inline log form on room page             | Unclear UX benefit vs. dedicated route              |
| 17  | Map performance breakdown                | Subsumed into analytics-first share page            |
| 18  | Per-player profile route                 | Subsumed into analytics-first share page            |

## Session Log

- 2026-03-18: Initial ideation — 48 raw candidates, deduplicated to ~25, 7 survived
- 2026-03-18: Brainstorming idea #2 (ELO History Snapshots)
- 2026-03-18: Brainstorming idea #6 (Game Date Override on Log Form) — requirements doc written
- 2026-03-19: Brainstorming idea #5 (Corporation Win-Rate Analytics) — requirements doc written
- 2026-03-19: Brainstorming idea #1 (Analytics-First Share Page) — requirements doc written
- 2026-03-19: Brainstorming idea #7 (Optimistic ELO Preview) — requirements doc written
