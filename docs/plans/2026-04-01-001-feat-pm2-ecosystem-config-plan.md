---
title: 'feat: Add PM2 ecosystem.config.js'
type: feat
status: completed
date: 2026-04-01
origin: docs/brainstorms/2026-04-01-pm2-ecosystem-config-requirements.md
---

# feat: Add PM2 Ecosystem Config

## Overview

Create `ecosystem.config.js` at the repo root and commit it. Gives PM2 a stable, reproducible config for the production server — process name, entry point, env loading, restart policy, and memory guard.

## Implementation

**Single file to create: `ecosystem.config.js`**

```js
module.exports = {
	apps: [
		{
			name: 'terraform',
			script: 'build/index.js',
			node_args: '--env-file=.env',
			env: {
				NODE_ENV: 'production'
			},
			autorestart: true,
			watch: false,
			max_memory_restart: '500M'
		}
	]
};
```

Key decisions (see origin: `docs/brainstorms/2026-04-01-pm2-ecosystem-config-requirements.md`):

- **`node_args: "--env-file=.env"`** — loads `DATABASE_URL`, `COOKIE_SECRET`, `ORIGIN` from `.env` on the server without committing secrets
- **`NODE_ENV: "production"`** in env block — not a secret, safe to commit; doesn't override `.env` since Node's `--env-file` doesn't overwrite existing env vars
- **`watch: false`** — prevents PM2 from triggering restarts on any file change in production
- **`max_memory_restart: "500M"`** — safety net against memory leaks; adjust if needed
- **PM2 default log paths** — `~/.pm2/logs/terraform-out.log` / `terraform-error.log`; pairs with `pm2-logrotate` later

## Env vars in use (as of codebase scan)

| Var             | Required   | Source                            |
| --------------- | ---------- | --------------------------------- |
| `DATABASE_URL`  | yes        | `src/lib/server/db/index.ts:6-8`  |
| `COOKIE_SECRET` | yes        | `src/lib/server/cookies.ts:16-18` |
| `ORIGIN`        | yes (prod) | adapter-node CSRF protection      |
| `PORT`          | no         | defaults to `3000` if absent      |

> Note: `BETTER_AUTH_SECRET` appears in `.env.example` but is not imported anywhere in the current codebase — likely stale from a prior auth experiment. Omit from `.env` on the server.

## Deployment usage

```bash
# First deploy
pm2 start ecosystem.config.js

# Subsequent deploys (zero-downtime reload)
pm2 reload ecosystem.config.js

# Persist across reboots (run once on the server)
pm2 startup
pm2 save
```

## Acceptance Criteria

- [ ] `ecosystem.config.js` exists at repo root
- [ ] `pm2 start ecosystem.config.js` starts the app correctly
- [ ] `pm2 reload ecosystem.config.js` performs a zero-downtime reload
- [ ] No secrets appear in the committed file
- [ ] `NODE_ENV` is `production` in the running process

## Sources

- **Origin document:** [docs/brainstorms/2026-04-01-pm2-ecosystem-config-requirements.md](../brainstorms/2026-04-01-pm2-ecosystem-config-requirements.md)
- Env var locations: `src/lib/server/db/index.ts:6-8`, `src/lib/server/cookies.ts:16-18`
- adapter-node docs: `ORIGIN` env var required for CSRF in production
