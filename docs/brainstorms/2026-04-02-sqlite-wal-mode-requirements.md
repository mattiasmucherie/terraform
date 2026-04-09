---
date: 2026-04-02
topic: sqlite-wal-mode
---

# SQLite WAL Mode

## Problem Frame

SQLite's default rollback journal mode causes read/write contention and means a raw file copy during a write produces a corrupt backup. WAL mode eliminates both issues with a single pragma.

## Requirements

- R1. Enable WAL mode at DB initialization via `db.pragma("journal_mode = WAL")`
- R2. Change goes in `src/lib/server/db/index.ts` alongside the existing `foreign_keys = ON` pragma

## Success Criteria

- App starts and queries work normally
- `PRAGMA journal_mode` returns `wal` when queried

## Scope Boundaries

- No changes to backup script — `db.backup()` already handles WAL correctly
- No changes to Drizzle config or schema

## Key Decisions

- **Single pragma at init**: WAL mode persists in the SQLite file after first set — subsequent starts don't need to re-apply it, but it's harmless to set it every time.

## Next Steps

→ `/ce:plan`
