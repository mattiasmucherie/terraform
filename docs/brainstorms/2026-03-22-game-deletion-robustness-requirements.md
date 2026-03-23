---
date: 2026-03-22
topic: game-deletion-robustness
---

# Game Deletion Robustness

## Problem Frame

Room members delete the most recent game to correct logging mistakes. Two bugs make this unreliable:

1. `db.transaction()` in `deleteLatestGame` is called without `await`, so the ELO rollbacks and game deletion run fire-and-forget. Any error inside the transaction is silently swallowed and the redirect happens regardless.
2. The game is selected by `orderBy(desc(game.playedAt))` with no tiebreaker. If two games share the same `playedAt` value, the wrong game may be selected and deleted.

## Requirements

- R1. The deletion transaction must complete (succeed or throw) before the redirect fires. If it fails, the user must see an error — not a silent success.
- R2. The "most recent game" query must use a stable sort: `desc(game.playedAt)` then `desc(game.id)` as a tiebreaker.

## Success Criteria

- Deleting a game always rolls back ELO correctly — no partial state possible.
- When two games share the same `playedAt`, the one inserted later is consistently selected for deletion.
- If the transaction fails, the user receives an error response rather than a redirect to the room page.

## Scope Boundaries

- Delete-any-game (non-latest) is out of scope. ELO replay required to do this correctly; cost outweighs current value.
- No UI changes needed — the existing "DELETE LAST GAME" button and flow are unchanged.
- No new error display beyond what SvelteKit's default error boundary already provides.

## Key Decisions

- **Keep latest-only constraint**: Mid-history deletion requires full ELO replay from that point forward. Deferred indefinitely.
- **Tiebreaker is `game.id` DESC**: Insert-order ID is a reliable proxy for insertion time in SQLite with autoincrement.

## Next Steps

→ `/ce:plan` for structured implementation planning
