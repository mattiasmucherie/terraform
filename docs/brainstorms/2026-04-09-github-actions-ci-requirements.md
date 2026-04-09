---
date: 2026-04-09
topic: github-actions-ci
---

# GitHub Actions CI

## Problem Frame

No CI pipeline exists. Lint and e2e regressions are only caught locally, if at all.

## Requirements

- R1. A single workflow runs on every PR and every push to main
- R2. Job 1: lint (`npm run lint`)
- R3. Job 2: e2e tests — full `rooms.spec.ts` suite via `npm run test:e2e`
- R4. E2e job provides a SQLite DB via `DATABASE_URL` env var (no external service needed)
- R5. Playwright browsers are installed in CI before tests run

## Success Criteria

- A failing lint or e2e test blocks a PR (red check)
- A passing run shows two green checks on a PR

## Scope Boundaries

- No deployment step
- No unit test job (vitest) — e2e only
- No test parallelism / sharding
- No caching of node_modules or Playwright browsers (add later if slow)

## Key Decisions

- All e2e tests, not a smoke subset: one spec file, worth covering fully
- Triggers: PR + push to main (standard CI)
- SQLite means no DB service container needed — just set DATABASE_URL=./local.db

## Next Steps

→ `/ce:work` — implement directly, scope is clear
