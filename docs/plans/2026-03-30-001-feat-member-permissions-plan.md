---
title: "feat: Open invite, guest, and ELO mode actions to all members"
type: feat
status: superseded
date: 2026-03-30
---

# feat: Open invite, guest, and ELO mode actions to all members

## Overview

Currently only the room owner can invite players, add guests, and change the ELO scoring mode. This plan relaxes those three actions so any authenticated room member can perform them.

## Problem Frame

Room management is bottlenecked on the owner. If the owner is unavailable, no one can invite new players, add guest entries, or switch ELO mode. Members who are actively using the room should have the same capabilities.

## Requirements Trace

- R1. Any logged-in room member can invite a player by email.
- R2. Any logged-in room member can add a guest player.
- R3. Any logged-in room member can change the room's ELO scoring mode.
- R4. No change to who can delete games, create share links, or any other existing action.
- R5. Owner badge in ROOM INFO remains — ownership is still a concept, just not a permission gate for these actions.

## Scope Boundaries

- No role/permission system — this is a flat "all members equal" change.
- No new UI for permission management.
- `deleteLatestGame` already uses member check; no change needed there.
- `generateShareLink` already uses member check; no change needed.

## Context & Research

### Relevant Code and Patterns

- **Member check pattern** (already used by `generateShareLink` and `deleteLatestGame`): query `roomMember` for `(roomId, userId)`, 403 if not found.
- **Owner check pattern** (current, to be replaced): query `room`, compare `ownerId !== userId`.
- Server actions: `src/routes/(app)/rooms/[id]/+page.server.ts`
- Room UI: `src/routes/(app)/rooms/[id]/+page.svelte`
- `isOwner` is passed to `RoomHistory` for the delete button — must keep.

### Institutional Learnings

No `docs/solutions/` directory exists; no prior learnings.

## Key Technical Decisions

- **Replace owner check with member check** in the three actions rather than adding a separate role system. The member check pattern already exists in the same file (`generateShareLink` lines 176-180). Simplest possible change.
- **Keep `isOwner` in load return** — still used by `RoomHistory` delete button UI and the owner badge in ROOM INFO.
- **Remove `{#if data.isOwner}` gate** on the invite/guest/elo sections so all members see the forms.

## Implementation Units

- [ ] **Unit 1: Relax server-side permission checks**

  **Goal:** Change `invite`, `addGuest`, and `updateEloMode` actions from owner-only to member-only.

  **Requirements:** R1, R2, R3

  **Dependencies:** None

  **Files:**
  - Modify: `src/routes/(app)/rooms/[id]/+page.server.ts`

  **Approach:**
  - In each of the three actions, replace the room query + `ownerId` check with a `roomMember` query for `(roomId, userId)` + 403 if not found. Follow the exact pattern used by `generateShareLink` (lines 176-180).
  - The room query can be dropped from `invite` and `addGuest` since it was only used for the owner check. `updateEloMode` still needs the room query for the 404 check, but the owner comparison line is removed and replaced with a membership check.

  **Patterns to follow:**
  - `generateShareLink` action (lines 172-188) — membership check pattern
  - `deleteLatestGame` action (lines 208-258) — membership check pattern

  **Verification:**
  - A non-owner member can call all three actions without 403.
  - A non-member still gets 403.

- [ ] **Unit 2: Show forms to all members in the UI**

  **Goal:** Remove the `{#if data.isOwner}` conditional gate so invite, add guest, and ELO mode forms are visible to all members.

  **Requirements:** R1, R2, R3, R5

  **Dependencies:** Unit 1

  **Files:**
  - Modify: `src/routes/(app)/rooms/[id]/+page.svelte`

  **Approach:**
  - Remove the `{#if data.isOwner}` (line 95) and its closing `{/if}` (line 154) that wraps the three form sections.
  - Update the HTML comment from "Owner actions" to "Member actions" or remove it.
  - Keep `isOwner` usage in `RoomHistory` (line 88) and the owner badge in ROOM INFO (line 163) untouched.

  **Patterns to follow:**
  - The share link section (lines 29-51) is already visible to all members — same approach.

  **Verification:**
  - A non-owner member sees invite, add guest, and ELO mode forms.
  - Owner badge still appears in ROOM INFO.
  - Delete button in history still respects `isOwner`.

## Risks & Dependencies

- **Low risk.** This is removing restrictions, not adding new behavior. The underlying actions already work; only the permission gate changes.
- The `isOwner` field in the load function and its usage in `RoomHistory` must not be removed — only the UI gate around the three forms.
