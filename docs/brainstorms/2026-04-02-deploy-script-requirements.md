---
date: 2026-04-02
topic: deploy-script
---

# Deploy Script

## Problem Frame

Deploying requires 5+ manual SSH commands in the right order. Easy to forget a step, run them out of order, or skip the backup. A single script makes deploys repeatable and fast.

## Requirements

- R1. `deploy.sh` at repo root, executable (`chmod +x`)
- R2. Steps in order: backup → git pull → npm ci → build → migrate → pm2 reload
- R3. Stops immediately on any failure (`set -e`)
- R4. Prints each step as it runs so progress is visible
- R5. README updated to reference `./deploy.sh` as the deploy command

## Success Criteria

- Running `./deploy.sh` on the server completes a full deploy without any manual steps
- A failure at any step (e.g. build error) stops the script before pm2 reload

## Scope Boundaries

- No rollback logic — if something fails after pm2 reload, fix forward or restore from backup manually
- No CI/CD integration — local script only
- No zero-downtime blue/green — pm2 reload already handles that

## Key Decisions

- **Backup first**: runs `npm run db:backup` before any code changes, giving a clean pre-deploy snapshot
- **`npm ci` over `npm install`**: clean install from lockfile, appropriate for production
- **`set -e`**: fail fast — don't silently continue past a broken build or failed migration

## Next Steps

→ `/ce:plan`
