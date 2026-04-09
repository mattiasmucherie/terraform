---
title: 'feat: Add SQLite backup script and cron'
type: feat
status: completed
date: 2026-04-01
origin: docs/brainstorms/2026-04-01-sqlite-backup-cron-requirements.md
---

# feat: Add SQLite Backup Script and Cron

## Overview

Add `scripts/backup.js` that creates a timestamped copy of the SQLite database using better-sqlite3's `.backup()` API, prunes copies older than 7 days, and can be scheduled via system cron. A single script, a gitignore entry, an npm script, and a README snippet.

## Implementation

### `scripts/backup.js`

Follows the exact pattern of `scripts/clear.js` and `scripts/seed.js` — ESM, `import Database from "better-sqlite3"`, reads `DATABASE_URL` from env, guards with throw.

```js
// scripts/backup.js
import Database from 'better-sqlite3';
import { mkdirSync, readdirSync, statSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');

const backupsDir = join(process.cwd(), 'backups');
mkdirSync(backupsDir, { recursive: true });

const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
const dest = join(backupsDir, `${timestamp}.db`);

const db = new Database(url);
await db.backup(dest);
db.close();

// Prune backups older than 7 days
const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
for (const file of readdirSync(backupsDir)) {
	const filePath = join(backupsDir, file);
	if (!file.endsWith('.db')) continue;
	if (statSync(filePath).mtimeMs < cutoff) {
		unlinkSync(filePath);
		console.log(`Pruned: ${file}`);
	}
}

console.log(`Backup created: ${dest}`);
```

Key choices (see origin: `docs/brainstorms/2026-04-01-sqlite-backup-cron-requirements.md`):

- **`db.backup(dest)`** — better-sqlite3's online backup API. Safe without WAL mode, no extra CLI tools.
- **`backups/` in project root** — same directory as `local.db`, easy to find.
- **7-day pruning** — runs after each backup; old files deleted by mtime.
- **`.db` extension** — covered by existing `*.db` gitignore rule.

### `package.json` — add script

```json
"db:backup": "node --env-file=.env scripts/backup.js"
```

No `--experimental-strip-types` needed (no `.ts` imports).

### `.gitignore` — add directory

```
backups/
```

The `*.db` rule already covers the files inside, but explicitly ignoring the directory prevents it from appearing as an untracked empty folder.

### Cron setup (on the server)

```sh
crontab -e
```

Add:

```
0 2 * * * cd /path/to/app && node --env-file=.env scripts/backup.js >> backups/backup.log 2>&1
```

Runs nightly at 2am. Logs to `backups/backup.log` (also gitignored via `backups/`).

### README — add backup section

Under the Deploying section, add:

````markdown
### Backups

Schedule a nightly backup via cron:

```sh
crontab -e
# Add:
0 2 * * * cd /path/to/app && node --env-file=.env scripts/backup.js >> backups/backup.log 2>&1
```
````

Run manually: `npm run db:backup`

Backups are stored in `backups/` and pruned after 7 days.

```

## Acceptance Criteria

- [ ] `scripts/backup.js` creates a `.db` file in `backups/` when run
- [ ] Backup file is a valid, readable SQLite database
- [ ] Files older than 7 days are deleted on each run
- [ ] `npm run db:backup` works from project root
- [ ] `backups/` is gitignored
- [ ] README documents cron setup and manual run command

## Dependencies & Risks

- **WAL sidecars**: better-sqlite3's `.backup()` handles WAL automatically — no risk even without explicit WAL mode enabled.
- **Disk space**: 7-day retention keeps at most 7 copies. At typical DB sizes for a game tracker (< 10MB), total storage is negligible.
- **Cron path**: `node` must be on PATH in the cron environment. Using full path (`/usr/local/bin/node`) is safer on some servers.

## Sources

- **Origin document:** [docs/brainstorms/2026-04-01-sqlite-backup-cron-requirements.md](../brainstorms/2026-04-01-sqlite-backup-cron-requirements.md)
- Script patterns: `scripts/clear.js`, `scripts/seed.js`
- better-sqlite3 backup API: `db.backup(destination)` returns a Promise
```
