---
date: 2026-04-03
topic: open
focus: open-ended product improvements (fresh pass)
---

# Ideation: Open Product Improvements (Fresh Pass — April 3)

## Codebase Context

**Stack:** SvelteKit 5 + TypeScript, SQLite (better-sqlite3) + Drizzle ORM, better-auth, PM2 deploy
**Shape:** Terraforming Mars friend-group game tracker. Rooms, game logging, ELO (vp/position modes), corp/map/player analytics, share routes, leaderboard. "Plasma Terminal" retro-futuristic design system.
**Tests:** Only Playwright e2e + one `elo.test.ts` unit test
**Recent shipped:** Computed ELO, game edit/delete, form badges (last-5 W/L), corp fuzzy-search, visual map picker, favicon/title, iOS zoom fix

## Ranked Ideas

### 1. Head-to-Head / Rivalry Stats

**Description:** For each player pair with ≥2 shared games: W/L record, avg VP gap, cumulative ELO swing when both are seated. New "RIVALRIES" section on room page.
**Rationale:** Primary social hook in friend-group competition. Zero schema changes — pure GROUP BY over existing `gameScore` + `eloSnapshot`.
**Downsides:** Thin signal until pairs have 5+ shared games.
**Confidence:** 92%
**Complexity:** Medium
**Status:** Unexplored

---

### 2. Player-vs-Corp Affinity

**Description:** For each (player, corp) pair: win rate minus that player's global win rate = affinity delta. Ranked list per player ("overperforms: Helion +22%"). One arithmetic pass over data `computeCorpStats` already computes.
**Rationale:** Transforms corp stats from trivia into actionable draft advice. Cheapest high-signal feature on the list.
**Downsides:** Meaningful only after 3+ games per player per corp.
**Confidence:** 90%
**Complexity:** Low
**Status:** Unexplored

---

### 3. ELO Chart Player Toggle

**Description:** Click-to-toggle on ELO chart legend (Chart.js native) + default to top-4 by ELO when 5+ members present.
**Rationale:** 5+ member rooms produce unreadable spaghetti. One of the only readability bugs on the chart.
**Downsides:** Top-N default will surprise users who want to see everyone.
**Confidence:** 88%
**Complexity:** Low
**Status:** Unexplored

---

### 4. Streak Tracking (Current + Personal Best)

**Description:** Extend form badge to emit current win/loss streak length and personal best. Show as "3W STREAK" badge on leaderboard row.
**Rationale:** Streaks create urgency and trash-talk fuel. Natural extension of the badge work already shipped.
**Downsides:** Must recompute on every ELO replay (edit/delete).
**Confidence:** 87%
**Complexity:** Medium
**Status:** Unexplored

---

### 5. Performance: ELO Replay Batch + Main Page N+1 Fix

**Description:** (a) Batch per-player UPDATEs in `replayEloFrom` to prevent stall on edit of early games in long histories; (b) limit/paginate main page `allScores inArray` + `rawSnapshots` queries that grow linearly with room history.
**Rationale:** Both degrade silently. A room with 1 year of weekly play (~100 games, 6 players) will hit both walls.
**Downsides:** Low-urgency for new rooms; replay batching needs care not to break ELO correctness.
**Confidence:** 86%
**Complexity:** Low–Medium
**Status:** Explored (2026-04-03)

---

### 6. Member Rename / Soft-Delete

**Description:** Rename action (safe since FK uses UUID). Soft-delete (`active` flag) so departed members disappear from log-game form but history is preserved.
**Rationale:** Typos and group turnover inevitable in long-running rooms. Only current fix is DB surgery.
**Downsides:** Soft-delete must be threaded through every member-listing query.
**Confidence:** 88%
**Complexity:** Medium
**Status:** Unexplored

---

### 7. Tiebreaker Transparency

**Description:** When two leaderboard players share ELO, show "TIE" indicator + tooltip naming the tiebreaker rule (megaCredits, then games played).
**Rationale:** Kills disputes. Data already exists — display-only change.
**Downsides:** Nearly none.
**Confidence:** 94%
**Complexity:** Low
**Status:** Unexplored

---

## Rejection Summary

| Idea                            | Reason Rejected                                                        |
| ------------------------------- | ---------------------------------------------------------------------- |
| DB Check Constraints            | Dev hygiene, zero player-visible value                                 |
| Session Draft Mode              | Unclear logging friction is a stated pain; CONDITIONAL + MODERATE cost |
| Shareable Game Card             | Friend group is private; no external sharing need                      |
| Map Win-Rate Heatmap            | CONDITIONAL value + MODERATE cost                                      |
| Room Health Dashboard           | Vague, no actionable insight                                           |
| Season Splits                   | EXPENSIVE schema impact for casual group                               |
| Corp Mastery Badges             | Engagement mechanics for mass audiences                                |
| VP Score Breakdown              | High input friction, marginal insight                                  |
| ELO K-Factor Decay              | Invisible to players                                                   |
| Historical Stats Scrubber       | EXPENSIVE, no articulated pain                                         |
| Predicted Winner Pre-Game       | Gimmick, accuracy too low early                                        |
| Missing Player Nudge            | Socially awkward, no competitive intel                                 |
| Milestone/Award Attribution     | EXPENSIVE, requires sustained manual input                             |
| Corp Expansion Filtering        | Conditional value, low priority                                        |
| VP Margin per Win               | Only meaningful at 50+ games                                           |
| Corp Mastery Badges             | Engagement mechanics, not meaningful at 6-person scale                 |
| ELO Trajectory Forecast         | Speculative; low-volume group data makes projections noisy             |
| Snapshot-Based Historical Stats | EXPENSIVE, no pain articulated                                         |

## Session Log

- 2026-04-03: Fresh pass ideation — 6 frame agents × 7-8 ideas, merged to 25 candidates, 2 critique agents, 7 survivors
- 2026-04-03: Selected #5 (Performance) for brainstorm
