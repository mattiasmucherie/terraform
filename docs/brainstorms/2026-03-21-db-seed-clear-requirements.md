---
date: 2026-03-21
topic: db-seed-clear
---

# DB Seed & Clear Commands

## Problem Frame

No local dev data setup exists. Devs must manually create rooms, games, and users after each fresh start. Slows iteration on UI and game logic.

## Requirements

- R1. `npm run db:seed` creates loggable dev users (e.g. `alice@dev.local` / `password`) with associated rooms, members, games, scores, and elo history.
- R2. `npm run db:clear` wipes all data from all tables in `local.db`.
- R3. Seed is safe to re-run: skips or replaces existing seed data without crashing.
- R4. Seeded users can sign in via the app's normal auth flow.

## Success Criteria

- After `db:seed`, a dev can open the app, sign in as a seed user, and see populated rooms/games immediately.
- After `db:clear`, the app starts with a blank state (no users, rooms, or games).

## Scope Boundaries

- Local dev only — no prod guard needed (SQLite `local.db` is local by definition).
- `db:clear` does not re-seed; that requires a separate explicit `db:seed` call.
- No CLI flags or interactive prompts — keep commands simple.

## Key Decisions

- Loggable accounts (not fixtures): seed users must be sign-in-able via better-auth, so passwords must be hashed via better-auth's mechanism.

## Outstanding Questions

### Deferred to Planning

- [Affects R1][Needs research] How does better-auth expose a programmatic API to create hashed-password users (vs raw DB inserts)?
- [Affects R3][Technical] Should re-running `db:seed` skip existing records (upsert) or clear-then-reseed?

## Next Steps

→ `/ce:plan` for structured implementation planning
