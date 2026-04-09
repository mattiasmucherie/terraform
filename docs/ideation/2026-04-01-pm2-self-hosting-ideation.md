---
date: 2026-04-01
topic: pm2-self-hosting
focus: production readiness for self-hosted PM2 deployment
---

# Ideation: PM2 Self-Hosting Prep

## Codebase Context

**Stack:** SvelteKit + TypeScript, SQLite (better-sqlite3), Drizzle ORM, Better Auth, adapter-node  
**Shape:** Terraforming Mars board game tracker. Rooms, game logs, ELO, stats. Single-file SQLite DB on disk.  
**State:** Working locally. Happy with current state. Moving to self-hosted server with PM2.  
**Gaps:** No `ecosystem.config.js`, no backup strategy, no deploy script, no env var docs, no migration lifecycle.

## Ranked Ideas

### 1. PM2 ecosystem.config.js

**Description:** Commit `ecosystem.config.js` declaring entry point (`build/index.js`), env vars, restart policy, log paths, max memory restart.  
**Rationale:** Without it, every PM2 invocation is typed from memory. Config is the source of truth for how the process runs.  
**Downsides:** None.  
**Confidence:** 99%  
**Complexity:** Low  
**Status:** Unexplored

### 2. SQLite backup cron

**Description:** Cron job that copies the `.db` file (and `-wal`, `-shm` sidecars if WAL enabled) to a timestamped backup directory on a schedule.  
**Rationale:** Single-file DB is a single point of total data loss. ELO history and game logs are irreplaceable. `cp` is all it takes.  
**Downsides:** Needs a backup destination. WAL sidecars must be included.  
**Confidence:** 97%  
**Complexity:** Low  
**Status:** Unexplored

### 3. WAL mode for SQLite

**Description:** Add `PRAGMA journal_mode=WAL` at DB initialization. One line.  
**Rationale:** Better concurrency (reads don't block writes), safer crash recovery, and makes live `.db` copies corruption-safe for backup. No downside for this access pattern.  
**Downsides:** Produces `-wal` and `-shm` sidecar files — must back up all three.  
**Confidence:** 95%  
**Complexity:** Low  
**Status:** Unexplored

### 4. Idempotent deploy script

**Description:** `deploy.sh`: `git pull && npm ci && npm run build && npx drizzle-kit migrate && pm2 reload ecosystem.config.js`. Migration lives in the deploy step — explicit, not auto-run at startup.  
**Rationale:** Replaces 5 manual SSH commands with 1. Ordering is encoded once. Running twice does no harm.  
**Downsides:** None for single-server setup.  
**Confidence:** 95%  
**Complexity:** Low  
**Status:** Unexplored

### 5. Env var validation at startup

**Description:** In `hooks.server.ts` or a startup wrapper: assert all required vars (`BETTER_AUTH_SECRET`, `ORIGIN`, DB path, etc.) are present. Crash loudly with a clear message if any are missing.  
**Rationale:** Missing env var on a fresh server = process runs, first request fails with a cryptic error. Fail-fast turns an hour of debugging into a 10-second fix.  
**Downsides:** Must keep the list updated as config grows.  
**Confidence:** 92%  
**Complexity:** Low  
**Status:** Unexplored

### 6. `.env.production.example`

**Description:** Committed template with every required var, placeholder values, and a one-line comment per var. Actual secrets stay gitignored.  
**Rationale:** Answers "what does this app need?" without SSHing in. Especially valuable 6 months later or on a fresh server.  
**Downsides:** Must be kept in sync with actual env requirements.  
**Confidence:** 90%  
**Complexity:** Low  
**Status:** Unexplored

### 7. pm2-logrotate

**Description:** `pm2 install pm2-logrotate` + configure max size and retention count. One command.  
**Rationale:** PM2 accumulates logs in flat files forever. A crash loop on a small VPS will fill the disk in hours. This is a silent failure mode.  
**Downsides:** None.  
**Confidence:** 88%  
**Complexity:** Low  
**Status:** Unexplored

---

**Bonus (5 lines, pairs with WAL):** Graceful shutdown — `process.on('SIGTERM', () => { db.close(); server.close(); })`. Enables PM2 zero-downtime reloads and ensures WAL checkpoint completes on stop.

## Rejection Summary

| Idea                              | Reason Rejected                                        |
| --------------------------------- | ------------------------------------------------------ |
| Migration run strategy            | Too vague — resolved by deploy script (#4)             |
| Health endpoint                   | Weak without an uptime monitor actually polling it     |
| Deployment runbook (DEPLOYING.md) | Replaced by executable deploy script                   |
| Structured JSON logging           | SaaS infra thinking for a personal app                 |
| Reverse proxy + TLS docs          | User likely has this; not actionable code              |
| Version stamp in build            | Needs health endpoint to matter; vanity for this scale |
| Pre-deploy migration safety gate  | CI/CD pipeline thinking for a `git pull` on a VPS      |
| Migration auto-run at startup     | Risky — runs on every `pm2 reload`; explicit is better |

## Session Log

- 2026-04-01: Initial ideation — 15 candidates generated, 7 survivors + 1 bonus
