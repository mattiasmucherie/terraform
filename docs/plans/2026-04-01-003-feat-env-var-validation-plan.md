---
title: "feat: Add startup env var validation"
type: feat
status: completed
date: 2026-04-01
origin: docs/brainstorms/2026-04-01-env-var-validation-requirements.md
---

# feat: Add Startup Env Var Validation

## Overview

Add module-level env var validation to `src/hooks.server.ts` that runs once at startup — before the server accepts any traffic — and throws with a clear message listing all missing vars. Covers `DATABASE_URL`, `COOKIE_SECRET`, and `ORIGIN` (the last of which has no validation today).

## Implementation

**One file to modify: `src/hooks.server.ts`**

Current state (trivial passthrough):
```ts
// src/hooks.server.ts
import type { Handle } from "@sveltejs/kit";

export const handle: Handle = async ({ event, resolve }) => {
  return resolve(event);
};
```

Add module-level validation before the export:

```ts
// src/hooks.server.ts
import { env } from "$env/dynamic/private";
import type { Handle } from "@sveltejs/kit";

const REQUIRED = ["DATABASE_URL", "COOKIE_SECRET", "ORIGIN"] as const;
const missing = REQUIRED.filter((key) => !env[key]);
if (missing.length > 0) {
  throw new Error(`Missing required env vars: ${missing.join(", ")}`);
}

export const handle: Handle = async ({ event, resolve }) => {
  return resolve(event);
};
```

Key decisions (see origin: `docs/brainstorms/2026-04-01-env-var-validation-requirements.md`):
- **`src/hooks.server.ts` at module level**: adapter-node loads this before accepting any requests. Module-level code runs exactly once at startup — same pattern already used in `src/lib/server/db/index.ts:6`.
- **`$env/dynamic/private`**: correct for adapter-node runtime env. `$env/static/private` is inlined at build time from `.env` and would not reflect production values.
- **List all missing vars at once**: `filter` collects all missing keys before throwing — doesn't stop at the first one.
- **Existing per-module checks stay**: `db/index.ts` and `cookies.ts` keep their own guards. The startup check is additive (see origin: scope boundaries).

## Acceptance Criteria

- [ ] Starting the app with a missing var prints e.g. `Missing required env vars: ORIGIN, COOKIE_SECRET` and exits non-zero
- [ ] PM2 marks the process errored immediately on startup, not after the first request
- [ ] No change to behavior when all vars are present
- [ ] `ORIGIN` is now validated (previously unguarded)

## Sources

- **Origin document:** [docs/brainstorms/2026-04-01-env-var-validation-requirements.md](../brainstorms/2026-04-01-env-var-validation-requirements.md)
- Pattern reference: `src/lib/server/db/index.ts:6` — module-level throw with `$env/dynamic/private`
- File to modify: `src/hooks.server.ts`
