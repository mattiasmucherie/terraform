---
date: 2026-04-01
topic: sqlite-backup-cron
---

# SQLite Backup Cron

## Problem Frame

The SQLite database is a single file on disk. No backup exists. One bad deploy, corrupted migration, or disk issue means total loss of all ELO history and game logs with no recovery path.

## Requirements

- R1. A `scripts/backup.js` script that copies the live DB to a timestamped file in a `backups/` directory
- R2. The copy is made safely using better-sqlite3's `.backup()` API — works without WAL mode, no extra CLI tools needed
- R3. Backup filename format: `YYYY-MM-DD_HH-MM-SS.db`
- R4. Script deletes backup files older than 7 days after each run
- R5. `DATABASE_URL` is read from `.env` via `--env-file=.env` (consistent with how PM2 runs the app)
- R6. `backups/` directory is gitignored
- R7. README documents how to set up the system cron

## Success Criteria

- Running the script produces a valid, readable SQLite file in `backups/`
- A nightly cron entry can invoke it with a single command
- Backups older than 7 days are automatically pruned

## Scope Boundaries

- Local server only — no remote/cloud storage
- System cron (crontab), not PM2 cron — simpler and more standard
- No pre-deploy trigger — scheduled only

## Key Decisions

- **better-sqlite3 `.backup()` API over `cp`**: Safe online backup regardless of WAL mode. No sqlite3 CLI dependency.
- **System cron over PM2 cron**: Avoids adding a second app entry to ecosystem.config.js; crontab is a more standard tool for scheduled jobs.
- **7-day retention**: Enough to catch a bad deploy noticed days later without excessive disk growth.
- **`backups/` in project root**: Keeps it close to the DB file; easy to find.

## Outstanding Questions

### Deferred to Planning

- [Affects R1][Technical] Where exactly is the `backups/` dir relative to the DB file — should it be next to `local.db` or inside the project root? Confirm from `DATABASE_URL` default (`local.db` = project root).

## Next Steps

→ `/ce:plan` for structured implementation planning
