---
date: 2026-03-30
topic: room-password-auth
---

# Remove Auth, Room+Password Access

## Problem Frame

Account creation is unnecessary friction for a friend-group game tracker. Users should be able to create and join rooms without signing up. Room name + password is sufficient access control for the trust-based model.

## Requirements

- R1. **No accounts** — Remove all user authentication (better-auth, login, register, user/session/account/verification tables). The site has zero concept of user identity.
- R2. **Room creation** — Anyone can create a room by picking a unique room name and setting a password.
- R3. **Room access** — Enter room name + password to access a room. Incorrect password is rejected.
- R4. **Room name uniqueness** — Room names must be globally unique. Show error if taken.
- R5. **Members are just names** — Members exist only inside rooms. No ownership, no identity. Anyone in the room can add new member names.
- R6. **Flat permissions** — Every room member can do everything: add members, log games, delete games, change ELO mode, generate share links. No owner concept.
- R7. **Cookie persistence** — After accessing a room, a cookie remembers it. On return visits, user sees their rooms without re-entering passwords.
- R8. **Dashboard with quick-switch** — Landing page shows rooms from cookie + a join/create form. One screen does both.
- R9. **Wipe existing data** — Fresh start. Drop all current data. Update seed and clear scripts for new schema.
- R10. **Share links unchanged** — Read-only share links via token still work as before.

## Success Criteria

- Zero sign-up friction — new user to logging a game in under 30 seconds
- Friend shares room name + password out-of-band, recipient joins and is fully functional immediately
- Clearing cookies is the only way to "lose" room access (re-enter password to regain)

## Scope Boundaries

- No member-level auth (no PINs, no per-member passwords)
- No account recovery — cookie loss = re-enter room password
- No room deletion UI (defer)
- No password change UI (defer)
- No rate limiting on password attempts (defer)

## Key Decisions

- **No member ownership**: Members are names, not identities. Anyone with room access can act as/for any member. Trust-based.
- **Cookie = session**: The cookie is the only thing linking a browser to rooms. No server-side sessions.
- **Wipe over migrate**: Clean slate rather than migrating existing data to new schema.

## Outstanding Questions

### Resolve Before Planning

(none)

### Deferred to Planning

- [Affects R3][Technical] Password hashing strategy for room passwords
- [Affects R7][Technical] Cookie structure — single cookie with room list vs per-room cookies
- [Affects R8][Needs research] How to handle cookie-remembered rooms that get deleted
- [Affects R9][Technical] Seed script data shape for new schema

## Next Steps

→ `/ce:plan` for structured implementation planning
