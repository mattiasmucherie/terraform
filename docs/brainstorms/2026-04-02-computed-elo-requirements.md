---
date: 2026-04-02
topic: computed-elo
---

# Computed ELO + Game Edit / Delete

## Problem Frame

`roomMember.elo` is mutable state that can drift from the `eloSnapshot` chain. The `deleteLatestGame` action already has a fallback branch (`elo - eloDelta`) because it can't trust the snapshot exists — proof the system is already inconsistent. Separately, the "delete latest only" constraint forces users to nuke all games after a data-entry mistake, destroying valid ELO history.

This feature resolves both by making ELO a derived value and enabling full-history editing.

## Requirements

- R1. Add an `eloMode` column to the `game` table. Set to the room's current `eloMode` at log time. Used for replay so mode changes don't retroactively alter history.
- R2. Remove `roomMember.elo`. Current ELO for any member is the `eloAfter` from their most recent `eloSnapshot`, or 1000 if no games yet.
- R3. Any game in a room's history can be deleted (not just the latest). Deleting a game removes its `game`, `gameScore`, and `eloSnapshot` rows, then replays all subsequent games to recompute their `eloSnapshot` values.
- R4. Any game's score fields can be edited: VP/points, mega credits, corporation, and date. Saving replays from the earliest affected game forward (a date change may change ordering, so replay starts from the new earliest position).
- R5. Edit and delete actions surface on the history page. Each history row expands to show an edit form pre-populated with the game's current values. A delete button appears inline with a confirmation step.
- R6. The existing "delete latest game" action and button on the room dashboard is removed. All game mutations go through the history page.
- R7. When the room's ELO mode is changed, it applies only to games logged from that point on. No history recompute.
- R8. Replay is transactional — partial replays must not leave `eloSnapshot` in an inconsistent state.

## Success Criteria

- Editing a game's VP and saving produces correct ELO for all subsequent games in the room's history.
- Deleting a non-latest game produces correct ELO for all members whose history continued past the deleted game.
- Changing a game's date to reorder it produces correct ELO chain after save.
- `roomMember.elo` no longer exists in the schema; leaderboard and chart still show correct ELO.
- Changing room ELO mode affects only new game logs, not existing history.

## Scope Boundaries

- No edit UI on the room dashboard. All game mutation is through the history page only.
- No bulk edit or undo. A single game is edited per action.
- No "soft delete" / archive. Deletion is hard — game data is gone.
- No history replay triggered by ELO mode change (forward-only).
- No ELO starting rating changes — still defaults to 1000 for new members.
- Guest member lifecycle (rename/remove) is out of scope for this feature.

## Key Decisions

- **eloMode per game, not room:** Replay uses each game's stored mode, so mode changes are never retroactive. Simpler and less surprising.
- **Remove roomMember.elo:** Eliminates the dual-write entirely. Any query needing current ELO joins to eloSnapshot instead.
- **History page as mutation surface:** Keeps the room dashboard clean. Users already visit history to review games.
- **Delete-latest button removed:** Redundant once history page supports deletion of any game. Avoids two code paths with different behavior.

## Dependencies / Assumptions

- Migration must backfill `eloMode` on existing `game` rows using the current room's `eloMode` at migration time. Acceptable because existing `eloSnapshot` values are already correct — backfilled mode is only used if someone edits a pre-migration game.
- The `elo()` function in `src/lib/elo.ts` is pure and can be called repeatedly during replay without side effects.
- `game.playedAt` is the canonical ordering key for replay. Tie-breaking by insertion order (`game.id` or rowid) when `playedAt` values are identical.

## Outstanding Questions

### Resolve Before Planning

_(none)_

### Deferred to Planning

- [Affects R2][Technical] What query pattern reads current ELO for all members in a room efficiently without `roomMember.elo`? (lateral join vs. subquery vs. window function in SQLite)
- [Affects R3/R4][Technical] At what game count does synchronous full replay become noticeably slow? Is a 200-game room acceptable without async/batching?
- [Affects R4][Technical] When a date edit changes game ordering, how is the "earliest affected position" determined, and does replay need to handle members who didn't participate in every game?
- [Affects R5][Needs research] Does the existing history row component support in-place expansion, or does this need a new Svelte component?

## Next Steps

→ `/ce:plan` for structured implementation planning
