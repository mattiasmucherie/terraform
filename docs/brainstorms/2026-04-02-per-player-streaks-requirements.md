---
date: 2026-04-02
topic: per-player-streaks
---

# Per-Player Streaks — Leaderboard Form Badge

## Problem Frame

The leaderboard shows ELO and aggregate win rate but says nothing about recent momentum. Players in competitive friend groups care about who is hot or cold right now — current form drives rematches and trash talk. A last-5-games badge makes recent momentum immediately visible without leaving the leaderboard.

## Requirements

- R1. Each leaderboard row displays a recent-form sequence showing the player's last 5 games as W or L, in chronological order (oldest left, newest right).
- R2. Win is defined as strict rank 1: highest VP; MC as tiebreaker. All other players in a game receive L.
- R3. Players with fewer than 5 games receive a padded sequence: missing slots shown as `·` on the left (e.g., a player with 2 games shows `· · · W L`).
- R4. W slots are styled with the positive ELO color; L slots with the negative ELO color; padding dots in muted color.
- R5. Only games where the player participated count toward their sequence (partial-roster games are included).
- R6. The sequence is computed server-side from `gameScore` data already fetched for the room; no additional DB query.
- R7. The badge appears between the player name and ELO on the leaderboard row.

## Success Criteria

- A player who has won their last 3 games sees `· · W W W` (or similar with correct padding).
- A new player with 0 games sees `· · · · ·`.
- VP tie with MC tiebreaker correctly assigns W to one player and L to the other.
- No visible layout breakage on mobile (badge wraps or truncates gracefully).

## Scope Boundaries

- No "momentum feed" section on the dashboard — badge only.
- No streak count display (e.g., "W3") — sequence only.
- No notification or highlight for players on long streaks.
- No separate page or route.

## Key Decisions

- **Win definition**: Strict rank 1 (VP + MC tiebreaker), not joint-win. Differs from `playerStats.winRate` which uses joint-win; accepted divergence because streak context favors a single winner.
- **Padding direction**: Dots on the left so the rightmost slot is always the most recent game — natural reading direction for recency.
- **Server-side computation**: `gamesWithScores` is already built in canonical desc order in `+page.server.ts`; take first 5 games per player, reverse to get chronological order. Zero extra queries.

## Dependencies / Assumptions

- `gamesWithScores` is available in the room page load and scores are already sorted by VP desc, MC desc within each game — winner is always `scores[0]`.
- `allScores` covers all room games, not just recent ones, so the last-5 slice is always fresh.

## Outstanding Questions

### Deferred to Planning

- [Affects R7][Technical] Does the existing `.lb-main` flex row have room for the 5-slot badge without wrapping on narrow screens, or does the badge need to move to `.lb-detail` on mobile?

## Next Steps

→ `/ce:plan` for structured implementation planning
