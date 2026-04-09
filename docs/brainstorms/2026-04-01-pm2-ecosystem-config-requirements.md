---
date: 2026-04-01
topic: pm2-ecosystem-config
---

# PM2 Ecosystem Config

## Problem Frame

No `ecosystem.config.js` exists. Every PM2 invocation relies on memory: correct entry point, env loading, restart policy. The first deploy to a fresh server has no reproducible baseline.

## Requirements

- R1. `ecosystem.config.js` at repo root, committed to git
- R2. Entry point: `build/index.js` (adapter-node output)
- R3. Env vars loaded via `node_args: "--env-file=.env"` — secrets stay in `.env` on the server, not in the committed config
- R4. `NODE_ENV=production` set in the `env` block (not a secret, safe to commit)
- R5. Process name: `terraform` (matches package.json)
- R6. `autorestart: true`, `watch: false`
- R7. `max_memory_restart: "500M"` as a sane default safety net
- R8. Log files use PM2 defaults (`~/.pm2/logs/`) — pairs with `pm2-logrotate` later

## Success Criteria

- `pm2 start ecosystem.config.js` starts the app correctly with no extra flags
- `pm2 reload ecosystem.config.js` works for zero-downtime restarts on deploy
- No secrets appear in the committed file

## Scope Boundaries

- Does not cover the deploy script (separate idea)
- Does not configure `pm2-logrotate` (separate idea)
- Does not add a health check or graceful shutdown

## Key Decisions

- Env loading via `--env-file`: keeps secrets out of git, matches the existing `.env` convention
- PM2 default log paths: sufficient for now; `pm2-logrotate` handles rotation

## Next Steps

→ `/ce:plan` for structured implementation planning
