---
date: 2026-04-02
topic: open
focus: open-ended product improvements (fresh pass)
---

# Ideation: Open Product Improvements (Fresh Pass)

## Codebase Context

**Stack:** SvelteKit 5 + TypeScript, SQLite (better-sqlite3) + Drizzle ORM, better-auth, PM2 deploy  
**Shape:** Terraforming Mars friend-group game tracker. Rooms, game logging, ELO (vp/position modes), corp/map/player analytics, share routes, leaderboard. "Plasma Terminal" retro-futuristic design system.  
**Tests:** Only Playwright e2e + one `elo.test.ts` unit test  
**Known architecture smell:** `roomMember.elo` is mutable state that can drift from `eloSnapshot` chain — `deleteLatestGame` already has a fallback branch proving this  
**Recent work:** PM2/deploy/ops ideas from April 1st ideation mostly shipped (WAL mode, deploy script, env validation, pm2-logrotate)

## Ranked Ideas

### 1. Computed ELO

**Description:** Remove `roomMember.elo` column. ELO is always derived by replaying `eloSnapshot` rows in chronological order — never stored as mutable state.  
**Rationale:** Root cause of every ELO correctness problem. `deleteLatestGame` has a fallback branch (`elo - eloDelta`) because it can't trust the snapshot. Mode changes don't recompute history. Making ELO derived eliminates the entire bug class and unlocks game editing (#2).  
**Downsides:** Slightly heavier read (full history replay per leaderboard load), negligible at this scale. Requires migrating away from `roomMember.elo`.  
**Confidence:** 97%  
**Complexity:** Medium  
**Status:** Shipped (2026-04-02)

---

### 2. Game Edit + Per-game Delete

**Description:** Edit any historical game's scores inline; save triggers ELO replay forward from that game. Delete works on any game, not just the latest.  
**Rationale:** Mistyped VPs are common during a 3-hour session. Current "delete latest only" constraint forces re-entering every game after the error. Highest-pain daily-use scenario for a group with months of history. Depends on and is unlocked by #1.  
**Downsides:** Requires #1 to be safe. Edit UI needs care to prevent accidental edits.  
**Confidence:** 93%  
**Complexity:** Medium (low once #1 is done)  
**Status:** Shipped (2026-04-02)

---

### 3. Rival / Head-to-Head Stats

**Description:** For each co-player pair: games played together, win/loss record, avg VP gap. New "Rivalries" section on the room stats page. Zero schema changes — pure analytics over existing `gameScore` data.  
**Rationale:** The "you always beat me" dynamic is the primary social hook in repeated-play friend groups. `gameScore` already captures co-occurrence; this is a GROUP BY query over data already fetched. Same pattern as `computePlayerStats`.  
**Downsides:** Thin signal until pairs have 10+ shared games together.  
**Confidence:** 91%  
**Complexity:** Low  
**Status:** Unexplored

---

### 4. Corp Fuzzy-Search Input

**Description:** Replace the 80+ item grouped `<select>` with a text input that fuzzy-filters `CORPORATIONS` client-side. Unknown strings fall through as freetext. Server validates against known list but accepts novel corps.  
**Rationale:** Scrolling an 80-item grouped select on mobile mid-game causes players to skip the corp field. Every skipped corp is a null in analytics. `corporation` is already a `text` column with no DB constraint — the select imposes a constraint the DB doesn't enforce.  
**Downsides:** Must keep `CORPORATIONS` list reasonably current, or let freetext handle new ones.  
**Confidence:** 90%  
**Complexity:** Low  
**Status:** Unexplored

---

### 5. Per-player Streaks + Momentum Feed

**Description:** Compute current win/loss streak per player from ordered `eloSnapshot` history. Display a "W-L-W-W-L" badge next to their leaderboard row. Optionally surface a room-wide "on a hot streak" indicator.  
**Rationale:** Streaks are the most emotionally loaded stat in competitive friend groups — trash talk, rematch motivation, return visits. `eloSnapshot` is already fetched and ordered; this is a sequential scan with zero schema changes.  
**Downsides:** Meaningless with <5 games; needs a min-games gate.  
**Confidence:** 88%  
**Complexity:** Low  
**Status:** Shipped (2026-04-02, as last-5 W/L/· form badge on leaderboard)

---

### 6. Player-vs-Corp Affinity Scoring

**Description:** For each player, compute their win rate per corp minus their global win rate. Shows corps where they over/under-perform relative to their own baseline, not the field.  
**Rationale:** `computePlayerStats` and `computeCorpStats` already compute the components separately. The affinity delta is one arithmetic step over data already in memory. Turns the corp tab from passive trivia into actionable draft advice.  
**Downsides:** Needs 3+ games per corp per player to mean anything. Could surface misleading signals early on.  
**Confidence:** 85%  
**Complexity:** Low  
**Status:** Unexplored

---

### 7. DB Check Constraints + Schema Tests

**Description:** Add SQLite `CHECK` constraints (`points >= 0`, `elo > 0`), `NOT NULL`/uniqueness constraints on `roomMember(roomId, userId)` and `roomMember(roomId, guestName)`. Back with vitest suite hitting a real in-memory DB.  
**Rationale:** Schema currently enforces zero domain rules at DB level. A bug in ELO replay or game edit could write corrupt data silently. Constraints are the cheapest correctness guarantee; in-DB tests give a reusable harness for every future schema change. Also absorbs the Schema Debt Purge from March 23 ideation.  
**Downsides:** Constraints must stay current as schema evolves.  
**Confidence:** 94%  
**Complexity:** Low  
**Status:** Unexplored

---

## Quick Wins (Ship Alongside Other Work)

- **ELO Chart Player Toggling:** Chart.js legend click-to-toggle + default top-4 by ELO. Unreadable with 5+ members today.
- **Empty-state for Corp/Map Stats:** "Play N more games to unlock stats" ghost-state. Currently just blank — reads as broken.
- **Auto-date from Session Start:** Use navigate-to-form timestamp as `playedAt` default, not submit time. Fixes midnight sessions.

## Rejection Summary

| Idea                                 | Reason Rejected                                                           |
| ------------------------------------ | ------------------------------------------------------------------------- |
| Share Route Unification              | Refactor with no user-visible value at this scale                         |
| Token Auth Model                     | YAGNI — cookie+password works for 3-5 known friends                       |
| Auto-promote Guest→Account Merge     | No cross-account guest identity model in schema                           |
| Collapse Sub-pages into Tabbed View  | Zero user-felt impact; redundancy negligible at this scale                |
| Season Reset Mechanic                | Premature; friend group can create new room for now                       |
| Cross-room Global Leaderboard        | No cross-room player identity; ELO not comparable across rooms            |
| Expansion Module Filtering           | <10 data points per expansion segment; worse signal, not better           |
| Scheduled Session Planner            | Wrong product; friends use WhatsApp                                       |
| Per-player Profile Pages             | Requires cross-room identity model; separate architectural project        |
| ELO Starting Rating / Cross-seeding  | Breaks zero-sum invariant; cross-seeding has undefined semantics          |
| Game Log as Append-only Event Stream | #1 captures replay benefit without full event sourcing overhead           |
| Stats Module Consolidation           | Pure internal refactor; zero user impact                                  |
| Quick-log Mobile Flow / Stepper      | Form already has mobile CSS; stepper adds back-button risk                |
| ELO Mode as Per-game Setting         | Absorbed into #1 as implementation detail                                 |
| URL Pre-fill Links                   | Solved by existing `lastPlayerIds` default                                |
| Cookie Recovery via localStorage     | 365-day cookie already handles this                                       |
| Room Password Hashing Improvement    | `scryptSync` + random salt already used — misidentified by ideation agent |
| E2E Test Data Seeder                 | Dev tooling; not brainstorm-worthy standalone                             |

## Session Log

- 2026-04-02: Fresh ideation — 40 raw candidates across 5 frames, 28 after merge/dedupe, adversarial critique (2 agents + orchestrator), 7 survivors + 3 quick wins.
- 2026-04-02: Brainstormed #1 (Computed ELO) + #2 (Game Edit/Delete) together → docs/brainstorms/2026-04-02-computed-elo-requirements.md
- 2026-04-02: Shipped #1, #2, #5. Also shipped: corp table top player column, section reorder, favicon, Terraranking rename, visual map picker.
