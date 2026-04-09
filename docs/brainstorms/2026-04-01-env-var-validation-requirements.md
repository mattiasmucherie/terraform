---
date: 2026-04-01
topic: env-var-validation
---

# Env Var Validation at Startup

## Problem Frame

`DATABASE_URL` and `COOKIE_SECRET` are validated lazily at point-of-use, not at startup. `ORIGIN` has no validation at all. A misconfigured server runs, appears healthy to PM2, then fails cryptically on the first request — potentially minutes or hours after deploy.

## Requirements

- R1. On startup, assert all required env vars are present: `DATABASE_URL`, `COOKIE_SECRET`, `ORIGIN`
- R2. If any are missing, crash immediately with a single clear message listing all missing vars
- R3. Validation runs before the server accepts any traffic
- R4. The existing per-module checks in `db/index.ts` and `cookies.ts` can stay — the startup check is additive

## Success Criteria

- Starting the app with a missing var prints e.g. `Missing required env vars: ORIGIN, COOKIE_SECRET` and exits non-zero
- PM2 marks the process as errored immediately rather than after the first request

## Scope Boundaries

- No validation of var _values_ (format, length, entropy) — presence only
- No changes to how vars are loaded (still via `--env-file=.env`)

## Key Decisions

- **Fail-fast over lazy**: centralized check fires before any request is handled, giving a clear signal at deploy time
- **List all missing vars at once**: don't throw on the first missing var and hide the rest

## Outstanding Questions

### Deferred to Planning

- [Affects R3][Technical] Best location in SvelteKit + adapter-node to run module-level startup code before traffic — `src/hooks.server.ts` at module level is the likely answer, confirm during planning.

## Next Steps

→ `/ce:plan`
