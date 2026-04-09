---
title: 'feat: Replace auth with room+password access'
type: feat
status: completed
date: 2026-03-30
origin: docs/brainstorms/2026-03-30-room-password-auth-requirements.md
---

# feat: Replace auth with room+password access

## Overview

Remove all user authentication. Rooms become password-protected spaces anyone can create or join. Members are just names inside rooms. A cookie tracks which rooms a browser has accessed. Room names are URL-safe slugs used as primary keys, URLs, and cookie values.

## Problem Frame

Account creation is unnecessary friction for a friend-group game tracker. Room name + password is sufficient access control for the trust-based model. (see origin: docs/brainstorms/2026-03-30-room-password-auth-requirements.md)

## Requirements Trace

- R1. No accounts — remove better-auth, user/session/account/verification tables, login/register routes
- R2. Room creation — anyone creates a room with unique name + password
- R3. Room access — room name + password to enter, incorrect password rejected
- R4. Room name uniqueness — enforced at DB level (name is PK), error shown if taken
- R5. Members are just names — no userId, no ownership, no identity
- R6. Flat permissions — every room accessor can do everything
- R7. Cookie persistence — browser cookie remembers accessed room names
- R8. Dashboard with landing flair — root page keeps hero/vibe + join/create form + room list
- R9. Wipe existing data — fresh schema, updated seed/clear scripts
- ~~R10. Share links unchanged~~ — **Removed.** Rooms are always password-protected. No read-only share mode.

## Scope Boundaries

- No member-level auth (no PINs, no per-member passwords)
- No room deletion or password change UI
- No rate limiting on password attempts
- No "leave room" / remove from dashboard
- Cookie loss = re-enter room password (not a bug)

## Context & Research

### Relevant Code and Patterns

- **Auth system**: `src/lib/server/auth.ts`, `src/lib/server/db/auth.schema.ts`, `src/hooks.server.ts`, `src/app.d.ts`, `(auth)` route group — all deleted
- **Room schema**: `src/lib/server/db/schema.ts` — `room.ownerId`, `roomMember.userId`, `game.createdBy` — all user references removed
- **Guest pattern**: `roomMember` already supports `guestName` — new model makes all members name-only
- **Form actions**: all mutations use SvelteKit `actions` with `use:enhance` — pattern preserved
- **Share routes**: `src/routes/share/[token]/` — **deleted entirely** (no more share feature)
- **Shared components**: `RoomLeaderboard`, `RoomHistory`, `RoomCorpStats`, `RoomMapStats` — `isOwner` and `readOnly` props removed
- **Scripts**: `scripts/seed.js` uses `better-auth/crypto` for password hashing, `scripts/clear.js` deletes from 10 tables
- **(app) route group**: deleted — rooms move to top-level `/rooms/[name]/`

### Institutional Learnings

- Scripts use own DB connection via `process.env.DATABASE_URL`, not SvelteKit's `$env`
- `clear.js` pattern: `PRAGMA foreign_keys = OFF`, delete all, re-enable
- Dead `task` table exists in schema — drop during this work
- Plan at `docs/plans/2026-03-30-001-feat-member-permissions-plan.md` is superseded by this work

## Key Technical Decisions

- **Room name as PK**: Room name (slug) is the primary key for `room`. No UUID. FKs from `roomMember`/`game` reference room name directly. Name = URL = cookie value = DB key.
- **Room name format**: Lowercase letters, numbers, hyphens only. 3-30 chars. Validated on creation. e.g. `friday-crew`, `mars-gang-2`.
- **Name-based URLs**: `/rooms/[name]` instead of `/rooms/[uuid]`. Cleaner, memorable, useful reference when re-joining.
- **Password hashing**: Node.js built-in `crypto.scryptSync` with random salt, stored as `salt:hash` hex. Zero new dependencies. Min 4 chars.
- **Cookie stores room names**: Single `rooms` cookie, JSON array of room name strings. `httpOnly`, `path=/`, `sameSite=lax`, 1-year maxAge. Human-readable and debuggable.
- **No share links**: Rooms are always fully password-protected. No read-only mode. Share routes and `shareToken` column deleted entirely.
- **No route groups**: `(auth)` and `(app)` groups deleted. Root page is dashboard. Rooms at top-level `/rooms/[name]/`.
- **No `isOwner`/`readOnly` props**: Components always show full functionality. All owner-gated UI rendered for everyone.
- **Deleted rooms in cookie**: Dashboard load silently filters out room names that no longer exist in DB.
- **`game.createdBy` removed**: No user identity means no tracking who logged a game.
- **Join flow**: Joining gives room access (cookie). Adding member names is a separate action inside the room. Members are game characters, not people.
- **Landing + dashboard merged**: Root page keeps hero/atmosphere from current landing page, with join/create form replacing CTA buttons. Room list appears below for returning visitors.

## Open Questions

### Resolved During Planning + Grill

- **Password hashing**: `crypto.scryptSync` — built into Node, secure, zero deps
- **Cookie structure**: Single JSON cookie with room name array
- **Deleted room handling**: Silently skip on dashboard load
- **Invite action**: Replaced by `addMember` — just a name input, no email lookup
- **URL format**: Name-based (`/rooms/friday-crew`), not UUID-based
- **Room PK**: Name is the PK, no UUID indirection
- **Share links**: Removed entirely, rooms always password-gated
- **Route groups**: Both `(auth)` and `(app)` deleted
- **Room name rules**: lowercase + numbers + hyphens, 3-30 chars
- **Password min length**: 4 chars
- **Join-then-what**: Join gives access, adding members is separate
- **Landing page**: Merged with dashboard, keeps atmospheric vibe

### Deferred to Implementation

- Exact cookie serialization format (JSON.stringify vs custom) — straightforward

## High-Level Technical Design

> _This illustrates the intended approach and is directional guidance for review, not implementation specification._

```
User Flow:
  / (root) ──────────────────────────────────────────────────
  │  Hero section with atmosphere (kept from landing page)   │
  │                                                          │
  │  JOIN: room name + password → lookup room, verify hash,  │
  │        add name to cookie → redirect /rooms/[name]       │
  │                                                          │
  │  CREATE: name + password → validate slug, hash pw,       │
  │          insert room, add name to cookie →               │
  │          redirect /rooms/[name]                          │
  │                                                          │
  │  Cookie has rooms?                                       │
  │  ├── YES → show room list below forms                    │
  │  └── NO  → forms only                                   │
  ──────────────────────────────────────────────────────────

Room Access:
  /rooms/[name] ──────────────────────────────────────────
  │  Read cookie → room name in list?                     │
  │  ├── YES → load room data, show everything            │
  │  └── NO  → redirect to / (must enter password first)  │
  ──────────────────────────────────────────────────────────

Schema:
  room: name (PK, slug), passwordHash, createdAt, eloMode
  roomMember: id (UUID PK), roomName (FK), name, joinedAt, elo
    unique(roomName, name)
  game: id (UUID PK), roomName (FK), playedAt, map
  gameScore: (gameId, memberId) PK, points, eloDelta, corporation
  eloSnapshot: (memberId, gameId) PK, eloBefore, eloAfter

Route structure:
  /                      → landing/dashboard (hero + forms + room list)
  /rooms/[name]/         → room detail + actions
  /rooms/[name]/games    → log game form
  /rooms/[name]/history  → full game history
  /rooms/[name]/corps    → corp stats
```

## Implementation Units

- [ ] **Unit 1: Schema + password utility**

**Goal:** New DB schema without auth tables, password hash/verify utility

**Requirements:** R1, R2, R3, R4, R5, R9

**Dependencies:** None

**Files:**

- Delete: `src/lib/server/db/auth.schema.ts`
- Delete: `src/lib/server/auth.ts`
- Modify: `src/lib/server/db/schema.ts`
- Create: `src/lib/server/password.ts`
- Modify: `src/lib/server/db/index.ts` (if auth.schema re-export needs cleanup)

**Approach:**

- Drop all auth tables (user, session, account, verification) and dead `task` table
- `room`: PK is `name` (text, slug format). Add `passwordHash` (text, not null). Remove `id`, `ownerId`, `shareToken`. Keep `createdAt`, `eloMode`
- `roomMember`: remove `userId`, rename `guestName` → `name` (text, not null). Change `roomId` → `roomName` (FK to room.name). Single unique index on `(roomName, name)`
- `game`: remove `createdBy`. Change `roomId` → `roomName` (FK to room.name)
- `gameScore`, `eloSnapshot`: unchanged (reference roomMember.id and game.id, not user)
- Remove all relations that reference `user`
- Password utility: `hashPassword(plain)` → `salt:hash` hex, `verifyPassword(plain, stored)` → boolean. Use `crypto.scryptSync` + `crypto.randomBytes` + `crypto.timingSafeEqual`

**Patterns to follow:**

- Existing Drizzle schema style in `schema.ts`
- `$defaultFn(() => crypto.randomUUID())` for member/game IDs (not room — room PK is the name)

**Test scenarios:**

- `hashPassword` produces different output each call (random salt)
- `verifyPassword` returns true for correct password, false for wrong
- Schema compiles and `drizzle-kit push` succeeds against empty DB

**Verification:**

- `drizzle-kit push` applies cleanly to a fresh SQLite file
- No imports of `auth.schema` or `user` table remain in codebase

---

- [ ] **Unit 2: Cookie utility + hooks + types**

**Goal:** Cookie-based room access tracking, hooks cleanup, type updates

**Requirements:** R7, R1

**Dependencies:** Unit 1

**Files:**

- Create: `src/lib/server/cookies.ts`
- Modify: `src/hooks.server.ts`
- Modify: `src/app.d.ts`

**Approach:**

- Cookie utility: `getRoomNames(cookies)` → `string[]`, `addRoomName(cookies, name)` → void. Cookie name: `"rooms"`, value: JSON array of room name strings. Options: `httpOnly: true, path: "/", sameSite: "lax", maxAge: 365 * 24 * 60 * 60`
- Hooks: strip out better-auth entirely. Can be deleted or become minimal passthrough. No session resolution needed.
- `app.d.ts`: remove `User`/`Session` imports from `better-auth/minimal`, remove `user`/`session` from `Locals`. Locals can be empty.

**Patterns to follow:**

- SvelteKit `cookies.get()`/`cookies.set()` API

**Test scenarios:**

- `addRoomName` to empty cookie creates `["friday-crew"]`
- `addRoomName` with existing names appends without duplicates
- `getRoomNames` returns `[]` for missing/malformed cookie

**Verification:**

- App starts without errors (no better-auth imports remain)
- No `event.locals.user` or `event.locals.session` references in codebase

---

- [ ] **Unit 3: Dashboard (root page) with landing flair**

**Goal:** Root page merges landing page atmosphere + join/create forms + room list

**Requirements:** R2, R3, R4, R7, R8

**Dependencies:** Unit 1, Unit 2

**Files:**

- Modify: `src/routes/+page.svelte` (merge landing vibe + dashboard functionality)
- Create: `src/routes/+page.server.ts` (load rooms from cookie, join/create actions)
- Delete: `src/routes/(auth)/+layout.svelte`
- Delete: `src/routes/(auth)/login/+page.server.ts`
- Delete: `src/routes/(auth)/login/+page.svelte`
- Delete: `src/routes/(auth)/register/+page.server.ts`
- Delete: `src/routes/(auth)/register/+page.svelte`
- Delete: `src/routes/(app)/dashboard/+page.server.ts`
- Delete: `src/routes/(app)/dashboard/+page.svelte`

**Approach:**

- `+page.server.ts` load: read room names from cookie, query DB for those rooms (filter out deleted), return room list with memberCount/gameCount/lastPlayed
- `createRoom` action: validate name (slug format: lowercase+numbers+hyphens, 3-30 chars, unique), validate password (min 4 chars), hash password, insert room, add name to cookie, redirect to `/rooms/[name]`
- `joinRoom` action: lookup room by name, verify password hash, add name to cookie, redirect to `/rooms/[name]`
- `+page.svelte`: keep hero section atmosphere (tagline, hexagonal bg, plasma glow). Replace CTA buttons with join/create forms. Room list below for returning visitors. Preserve feature cards or adapt them.
- Delete all `(auth)` route files and old dashboard files

**Patterns to follow:**

- Current landing page styling from `src/routes/+page.svelte`
- Dashboard card layout from `(app)/dashboard/+page.svelte`
- SvelteKit form actions with `use:enhance` and `fail()`

**Test scenarios:**

- Create room with valid slug → created, cookie updated, redirected
- Create room with taken name → validation error
- Create room with invalid chars (spaces, uppercase) → validation error
- Join room with correct password → cookie updated, redirected
- Join room with wrong password → error shown
- Join non-existent room → error shown
- Visit root with no cookie → shows hero + forms only
- Visit root with cookie rooms → shows hero + forms + room list

**Verification:**

- Can create a room and land on the room page
- Can join a room by name + password from a fresh browser
- Room list shows on return visits without re-entering password
- Landing page atmosphere is preserved

---

- [ ] **Unit 4: Room routes overhaul**

**Goal:** Room routes at `/rooms/[name]/`, cookie-based access, flat permissions, no user refs

**Requirements:** R3, R5, R6, R7

**Dependencies:** Unit 1, Unit 2, Unit 3

**Files:**

- Delete: `src/routes/(app)/+layout.server.ts`
- Delete: `src/routes/(app)/+layout.svelte`
- Create: `src/routes/rooms/[name]/+layout.svelte` (room nav)
- Create: `src/routes/rooms/[name]/+layout.server.ts` (cookie access check)
- Create: `src/routes/rooms/[name]/+page.server.ts` (moved from (app), rewritten)
- Create: `src/routes/rooms/[name]/+page.svelte` (moved from (app), rewritten)
- Create: `src/routes/rooms/[name]/games/+page.server.ts` (moved, rewritten)
- Create: `src/routes/rooms/[name]/games/+page.svelte` (moved)
- Create: `src/routes/rooms/[name]/history/+page.server.ts` (moved, rewritten)
- Create: `src/routes/rooms/[name]/history/+page.svelte` (moved)
- Create: `src/routes/rooms/[name]/corps/+page.server.ts` (moved, rewritten)
- Create: `src/routes/rooms/[name]/corps/+page.svelte` (moved)
- Delete: all files under `src/routes/(app)/`

**Approach:**

- `+layout.server.ts`: cookie guard. Read cookie, check if `params.name` is in list. If not, redirect to `/`.
- `+layout.svelte`: navbar with brand link to `/`, room name display. Simplified from old `(app)` layout (no username, no signout).
- Room `+page.server.ts`:
  - Load: lookup room by `params.name` (PK lookup). Members query: simple SELECT from `roomMember` where `roomName = params.name`. No user JOIN. No `isOwner` in return.
  - `addMember` action (replaces invite+addGuest): validate name (required, max 40, unique in room), insert roomMember.
  - `updateEloMode`: no owner check, anyone can change.
  - `deleteLatestGame`: no membership check beyond cookie guard.
  - Remove: `invite`, `addGuest`, `generateShareLink` actions.
- Room `+page.svelte`:
  - Show add member, ELO mode, all actions to everyone (no `isOwner` conditionals)
  - Remove share link UI section entirely
  - Remove owner/guest tags from room info
  - Remove email display from member list
  - Links use `/rooms/${data.room.name}` pattern
- Games `+page.server.ts`:
  - Room lookup by `params.name`. Members query without user JOIN.
  - `logGame`: no `createdBy` in game insert.
- History/corps: room lookup by `params.name`, no user JOIN.

**Patterns to follow:**

- Existing room load/action structure
- Existing form validation pattern with `fail(400, { message })` and `use:enhance`

**Test scenarios:**

- `/rooms/friday-crew` with valid cookie → room loads
- `/rooms/friday-crew` without cookie → redirect to `/`
- Add member → name appears in member list
- Add duplicate member name → validation error
- Log game → scores recorded, ELO updated
- Delete latest game → ELO reverted
- Change ELO mode → any accessor can do it

**Verification:**

- All room features accessible to anyone with the cookie
- No `event.locals.user`, `userId`, `ownerId`, or `isOwner` references anywhere
- No `(app)` route group remains

---

- [ ] **Unit 5: Component cleanup + share route deletion**

**Goal:** Remove `isOwner`/`readOnly` props, delete share routes

**Requirements:** R5, R6

**Dependencies:** Unit 4

**Files:**

- Modify: `src/lib/components/room/RoomHistory.svelte` (remove `isOwner`, `readOnly` props)
- Modify: `src/lib/components/room/RoomLeaderboard.svelte` (remove `readOnly` prop if present)
- Modify: `src/lib/components/room/RoomCorpStats.svelte` (remove `roomPath` if share-specific)
- Modify: `src/lib/components/room/RoomMapStats.svelte` (cleanup if needed)
- Delete: `src/routes/share/[token]/+layout.svelte`
- Delete: `src/routes/share/[token]/+page.server.ts`
- Delete: `src/routes/share/[token]/+page.svelte`
- Delete: `src/routes/share/[token]/corps/+page.server.ts`
- Delete: `src/routes/share/[token]/corps/+page.svelte`
- Delete: `src/routes/share/[token]/history/+page.server.ts`
- Delete: `src/routes/share/[token]/history/+page.svelte`

**Approach:**

- `RoomHistory`: remove `isOwner` and `readOnly` props. Delete button always shown.
- `RoomLeaderboard`: remove `readOnly` prop if it gates any UI.
- `RoomCorpStats`/`RoomMapStats`: simplify `roomPath` usage — always `/rooms/[name]` pattern now.
- Delete entire `share/[token]` route tree.

**Patterns to follow:**

- Existing component prop patterns

**Test scenarios:**

- Room page shows delete button for all users
- No 404 errors from missing component props
- `/share/anything` returns 404

**Verification:**

- No references to `isOwner`, `readOnly`, or `shareToken` in codebase
- No `share` route files remain

---

- [ ] **Unit 6: Seed, clear, and dependency cleanup**

**Goal:** Updated scripts, removed deps, clean codebase

**Requirements:** R1, R9

**Dependencies:** Unit 1 through Unit 5

**Files:**

- Modify: `scripts/seed.js`
- Modify: `scripts/clear.js`
- Modify: `package.json` (remove better-auth)
- Modify: `.env` (remove BETTER_AUTH_SECRET)
- Mark superseded: `docs/plans/2026-03-30-001-feat-member-permissions-plan.md`

**Approach:**

- `seed.js`: remove user/account creation, remove `better-auth/crypto` import. Create rooms with name (slug) as PK and hashed passwords (use same `crypto.scryptSync` approach — inline or import from a shared util). Create members as names. Keep 30-game dataset. Update re-run guard to check for room by name. Remove `created_by` from game inserts.
- `clear.js`: update table list — remove `user`, `session`, `account`, `verification`, `task`. Keep: `elo_snapshot`, `game_score`, `game`, `room_member`, `room`.
- Remove `better-auth` from `package.json`. Run `npm install`.
- Remove `BETTER_AUTH_SECRET` from `.env`.
- Mark member-permissions plan as superseded.

**Patterns to follow:**

- Existing seed.js structure: direct SQL via better-sqlite3, `--env-file=.env`
- Existing clear.js: `PRAGMA foreign_keys = OFF`, delete loop

**Test scenarios:**

- `npm run db:clear` clears all tables without FK errors
- `npm run db:seed` creates rooms, members, games with correct ELO
- `npm run dev` starts without better-auth import errors
- Re-run seed guard works

**Verification:**

- `npm ls better-auth` returns "not installed"
- Seed data visible in app after running seed + dev server
- Full flow: create room → add members → log game → view stats

## System-Wide Impact

- **Cookie dependency**: All room route access depends on the `rooms` cookie. Cookie clearing or expiry means re-entering room passwords.
- **No audit trail**: Removing `createdBy` from games means no record of who logged what.
- **Component interface change**: Removing `isOwner`/`readOnly` from components — all callers updated in same unit.
- **Route restructure**: `(auth)`, `(app)`, and `share` route groups all deleted. Flat structure: root + `/rooms/[name]/`.

## Risks & Dependencies

- **SQLite push on existing DB**: Mitigated by R9 — just delete `local.db` before push.
- **Cookie size**: Room names are 3-30 chars. 100 rooms ≈ ~2KB max. Well under 4KB limit.
- **No server-side session validation**: A forged cookie with a valid room name grants access without password. Room names are shared among friends anyway. Acceptable for trust-based app.
- **Name-as-PK permanence**: Room names can never change without breaking FKs and cookies. Room rename is out of scope and this is an accepted constraint.

## Sources & References

- **Origin document:** [docs/brainstorms/2026-03-30-room-password-auth-requirements.md](docs/brainstorms/2026-03-30-room-password-auth-requirements.md)
- Supersedes: [docs/plans/2026-03-30-001-feat-member-permissions-plan.md](docs/plans/2026-03-30-001-feat-member-permissions-plan.md)
- Related code: `src/lib/server/db/schema.ts`, `src/routes/(app)/rooms/[id]/+page.server.ts`
