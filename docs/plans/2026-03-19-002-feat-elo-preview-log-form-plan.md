---
title: "feat: Live ELO Delta Preview in Log Form"
type: feat
status: completed
date: 2026-03-19
origin: docs/brainstorms/2026-03-19-elo-preview-requirements.md
---

# feat: Live ELO Delta Preview in Log Form

## Overview

Show projected ELO deltas (`+12 / -8`) inline next to each player's VP input as scores are entered. Client-side only — `elo()` is a pure function already importable from `$lib/elo`. One server change needed: the games page load query doesn't currently return `elo` per member.

(see origin: docs/brainstorms/2026-03-19-elo-preview-requirements.md)

## Files

### Modified
- `src/routes/(app)/rooms/[id]/games/+page.server.ts` — add `elo` to member select + return
- `src/routes/(app)/rooms/[id]/games/+page.svelte` — reactive points state, `$derived.by` preview, inline delta element + CSS

---

## Implementation Steps

### Step 1 — `+page.server.ts`: add `elo` to load

In the `load` function's member select, add `elo: roomMember.elo`:

```ts
// src/routes/(app)/rooms/[id]/games/+page.server.ts
const members = await db
  .select({
    id: roomMember.id,
    userId: roomMember.userId,
    guestName: roomMember.guestName,
    name: user.name,
    elo: roomMember.elo,   // ADD
  })
  .from(roomMember)
  .leftJoin(user, eq(roomMember.userId, user.id))
  .where(eq(roomMember.roomId, roomId));

return {
  room: foundRoom,
  members: members.map((m) => ({
    id: m.id,
    displayName: m.guestName ?? m.name ?? '?',
    elo: m.elo,   // ADD
  })),
};
```

No other server changes. The `logGame` action re-fetches ELO fresh from DB — the preview value is display-only.

---

### Step 2 — `+page.svelte` script block

#### 2a. Import `elo`

```ts
import { elo } from '$lib/elo';
```

#### 2b. Add `points` state (parallel to `selected`)

```ts
let points = $state<Record<string, number>>({});
```

#### 2c. Initialize `points` in the existing `$effect`

Extend the existing effect — do not create a second one:

```ts
$effect(() => {
  for (const m of data.members) {
    if (!(m.id in selected)) selected[m.id] = true;
    if (!(m.id in points)) points[m.id] = 0;   // ADD
  }
});
```

#### 2d. Add `$derived.by` for ELO preview

```ts
let eloPreviews = $derived.by(() => {
  const active = data.members.filter((m) => selected[m.id]);
  if (active.length < 2) return {} as Record<string, number>;
  const currentElos = active.map((m) => m.elo);
  const vps = active.map((m) => points[m.id] ?? 0);
  const newElos = elo(currentElos, vps);
  return Object.fromEntries(
    active.map((m, i) => [m.id, Math.round(newElos[i]) - m.elo])
  );
});
```

Use `$derived.by` (not plain `$derived`) because the expression requires multi-statement logic. Returns `{}` when fewer than 2 players are active, so the template check `!== undefined` naturally hides all deltas.

---

### Step 3 — `+page.svelte` template

#### 3a. Bind points input

Change the existing `value="0"` to a reactive bind:

```svelte
<input
  type="number"
  name="points_{member.id}"
  bind:value={points[member.id]}
  min="0"
  class="points-input"
  placeholder="Pts"
/>
```

#### 3b. Add delta element after points input (inside `.member-inputs`)

```svelte
{#if eloPreviews[member.id] !== undefined}
  <span
    class="elo-preview"
    class:pos={eloPreviews[member.id] > 0}
    class:neg={eloPreviews[member.id] < 0}
  >
    {eloPreviews[member.id] > 0 ? '+' : ''}{eloPreviews[member.id]}
  </span>
{/if}
```

The `.member-inputs` div is already `display: flex` — the span slots in as a third flex child after `.points-input`.

Formatting follows the established pattern from `rooms/[id]/+page.svelte:187` and `share/[token]/+page.svelte:141`: `{delta > 0 ? '+' : ''}{delta}` with `class:pos` / `class:neg`.

---

### Step 4 — `+page.svelte` CSS

Add after existing `.points-input` rule:

```css
.elo-preview {
  font-family: Orbitron, sans-serif;
  font-size: 0.75rem;
  color: var(--tm-muted);
  width: 2.75rem;
  text-align: right;
  flex-shrink: 0;
  letter-spacing: 0.05em;
  align-self: center;
}
.elo-preview.pos { color: var(--tm-orange); }
.elo-preview.neg { color: #a04040; }
```

Fixed `width: 2.75rem` prevents layout shift as the delta transitions between 1–3 digit values (e.g. `+8` → `+12` → `+128`).

---

## Technical Notes

- **`$derived.by` vs `$derived`**: plain `$derived` takes a single expression; `$derived.by` takes a function for multi-statement logic. This is the first use of `$derived.by` in the codebase.
- **`Math.round()` required**: `elo()` returns raw floats. Server does `Math.round(newElos[i]) - m.elo`. Preview must match exactly.
- **No second `$effect`**: extend the existing one to avoid multiple reactive roots on the same state.
- **`logGame` action unaffected**: it re-fetches `elo` from DB directly — the preview `elo` values loaded at page time may be slightly stale if another game was logged in another tab, but that's acceptable for a preview.
- **Existing `value="0"`**: removing the static default and replacing with `bind:value={points[member.id]}` (initialized to `0`) is behaviorally identical — the form will still submit `0` for untouched inputs.

## Acceptance Criteria

- [ ] R1. Load function returns `elo` per member; TypeScript types pass.
- [ ] R2. `points` state initialized to `0` per member in the existing `$effect`.
- [ ] R3. With ≥2 active players, deltas update live as VP values change.
- [ ] R4. Delta appears inline after the points input within `.member-inputs`.
- [ ] R5. `+N` in orange, `-N` in dim red (`#a04040`), `0` in muted. Orbitron font. Fixed width.
- [ ] R6. Delta hidden when <2 players active, or when a player is unchecked.
- [ ] R7. `npm run check` passes with 0 errors.

## Sources & References

- **Origin document:** [docs/brainstorms/2026-03-19-elo-preview-requirements.md](../brainstorms/2026-03-19-elo-preview-requirements.md)
  - Key decisions: inline placement, show at ≥2 active, zero shown as muted `0`
- `src/lib/elo.ts` — pure function, no imports, returns floats requiring `Math.round()`
- `src/routes/(app)/rooms/[id]/+page.svelte:187` — established `+/- delta` formatting pattern
- `src/routes/(app)/rooms/[id]/games/+page.svelte:11` — `$effect` initialization pattern to extend
