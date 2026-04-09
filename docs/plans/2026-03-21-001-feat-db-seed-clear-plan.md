---
title: Add db:seed and db:clear scripts
type: feat
status: completed
date: 2026-03-21
origin: docs/brainstorms/2026-03-21-db-seed-clear-requirements.md
---

# Add db:seed and db:clear scripts

Add two npm scripts for local dev: `db:seed` populates the DB with loggable dev users and realistic game data; `db:clear` wipes all tables.

## Acceptance Criteria

- [ ] `npm run db:seed` creates 3 loggable users (alice/bob/charlie @dev.local, password: `password`)
- [ ] Seeded users can sign in via the normal auth flow
- [ ] Seed creates 1 room with 3 members, 5+ games with scores and elo snapshots
- [ ] Re-running `db:seed` on an already-seeded DB exits cleanly with a hint to run `db:clear` first
- [ ] `npm run db:clear` deletes all rows from all tables
- [ ] No new runtime dependencies added

## Context

- DB: SQLite (`local.db`) via `drizzle-orm/better-sqlite3`
- Auth: `better-auth` v1 with `emailAndPassword` enabled; passwords stored hashed in `account.password` (credential provider)
- `src/lib/server/db/index.ts` uses `$env/dynamic/private` — scripts cannot import it directly; each script must instantiate its own DB connection via `process.env.DATABASE_URL`
- `.env` file exists with `DATABASE_URL`; scripts load it via Node's `--env-file=.env` flag
- Node 22+ in use → `--experimental-strip-types` available; no `tsx` needed

## Implementation

### New files

**`scripts/seed.ts`**

```
1. Open DB: new Database(process.env.DATABASE_URL!)
2. Re-run guard: query user table for alice@dev.local — if exists, log + exit 0
3. Instantiate standalone auth (betterAuth + drizzleAdapter, no sveltekitCookies)
4. Create 3 users via auth.api.signUpEmail({ body: { email, password, name } })
5. Insert room owned by alice
6. Insert 3 roomMembers (one per user, starting elo 1000)
7. Insert 5 games with static playedAt timestamps, map names
8. Insert gameScores (points + eloDelta) for each game/member combo
9. Insert eloSnapshots (eloBefore/eloAfter) per game/member
10. Update roomMember.elo to final values after all games
```

**`scripts/clear.ts`**

```
1. Open DB: new Database(process.env.DATABASE_URL!)
2. client.pragma('foreign_keys = OFF')
3. Delete all rows: eloSnapshot, gameScore, game, roomMember, room,
   verification, session, account, user, task
4. client.pragma('foreign_keys = ON')
5. Log "DB cleared"
```

### `package.json` additions

```json
"db:seed": "node --env-file=.env --experimental-strip-types scripts/seed.ts",
"db:clear": "node --env-file=.env --experimental-strip-types scripts/clear.ts"
```

### Seed data

| User    | Email             | Password |
| ------- | ----------------- | -------- |
| Alice   | alice@dev.local   | password |
| Bob     | bob@dev.local     | password |
| Charlie | charlie@dev.local | password |

- 1 room: "Dev Room" (owner: Alice)
- 5 games spanning the past 30 days, with `map` values cycling through a few Terraforming Mars maps (e.g. Tharsis, Hellas, Elysium)
- Corporations: e.g. Inventrix, Phobolog, Thorgate
- Elo deltas: pre-calculated static values that leave members with varied final elo (e.g. 1040 / 990 / 970)

## Notes

- Standalone auth instance in `seed.ts` uses a throwaway `secret` value — only needed to satisfy `betterAuth()` constructor, not for any crypto in the seed flow
- `sveltekitCookies` plugin is intentionally omitted from the seed auth instance (it needs `getRequestEvent` from SvelteKit context)
- If `auth.api.signUpEmail` doesn't support being called without HTTP context in better-auth v1 minimal, fall back to: direct `user` insert + `account` insert with password hashed via `import { hashPassword } from 'better-auth/crypto'`

## Sources

- **Origin document:** [docs/brainstorms/2026-03-21-db-seed-clear-requirements.md](../brainstorms/2026-03-21-db-seed-clear-requirements.md)
- DB client pattern: `src/lib/server/db/index.ts`
- Auth config: `src/lib/server/auth.ts`
- Schema: `src/lib/server/db/schema.ts`, `src/lib/server/db/auth.schema.ts`
