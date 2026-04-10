---
title: "test: Add e2e assertions for ELO updates and leaderboard ordering"
type: test
status: completed
date: 2026-04-09
origin: docs/brainstorms/2026-04-10-e2e-coverage-main-flow-requirements.md
---

# test: Add e2e assertions for ELO updates and leaderboard ordering

Add three focused tests to `e2e/rooms.spec.ts` covering the full game loop: ELO number changes, leaderboard reordering, and position-mode ELO.

## Acceptance Criteria

- [ ] R1: After a game, winner `.lb-elo` > 1000 and loser `.lb-elo` < 1000
- [ ] R2: After a game, winner appears as rank 1 in the leaderboard (`.lb-row` order)
- [ ] R3: Position ELO mode: switch room to `position`, log game, assert same ELO direction change

## Context

**Key findings from research:**

- ELO mode form: `<form action="?/updateEloMode">` with `<select name="eloMode">` (values: `vp`, `position`) and `<button class="inline-btn">SAVE</button>` (`+page.svelte:84-91`)
- Leaderboard is SSR — after `logGame()` redirect, ELO values are in HTML immediately
- GSAP counter (`counter.ts:31`) resets `.lb-elo` textContent to `"0"` on mount, then animates to target over 1.2s — must wait for animation before reading values

## Implementation

All changes in `e2e/rooms.spec.ts`. Add a `test.describe('elo updates')` block after the existing `form badge` block.

### GSAP wait helper (add near top of file)

```typescript
// Wait for GSAP counter animations to finish (duration: 1.2s)
async function waitForEloCounters(page: import('@playwright/test').Page) {
  await page.waitForFunction(
    () => {
      const els = [...document.querySelectorAll('.lb-elo')];
      return els.length > 0 && els.every((el) => el.textContent !== '0');
    },
    { timeout: 3000 }
  );
}
```

### Test 1 — VP mode full game loop (R1 + R2)

```typescript
test('VP mode: winner ELO increases, loser decreases, winner ranks first', async ({ page }) => {
  const slug = await createRoomWithMembers(page, ['Alice', 'Bob']);
  // Alice (index 0) wins with higher VP
  await logGame(page, slug, [{ vp: 85 }, { vp: 60 }]);

  await waitForEloCounters(page);

  const rows = page.locator('.lb-row');
  const winnerElo = parseInt((await rows.nth(0).locator('.lb-elo').textContent()) ?? '0');
  const loserElo = parseInt((await rows.nth(1).locator('.lb-elo').textContent()) ?? '0');

  // R1: ELO moved in the right direction
  expect(winnerElo).toBeGreaterThan(1000);
  expect(loserElo).toBeLessThan(1000);

  // R2: leaderboard is sorted by ELO desc — rank 1 has higher ELO
  expect(winnerElo).toBeGreaterThan(loserElo);
});
```

### Test 2 — Position ELO mode (R3)

```typescript
test('position mode: winner ELO increases, loser decreases', async ({ page }) => {
  const slug = await createRoomWithMembers(page, ['Alice', 'Bob']);

  // Switch to position ELO mode
  await page.goto(`/rooms/${slug}`);
  await page.selectOption('select[name="eloMode"]', 'position');
  await page.locator('form[action="?/updateEloMode"] button[type="submit"]').click();
  await expect(page.locator('.success-msg')).toContainText('ELO mode updated');

  // Log a game (Alice wins)
  await logGame(page, slug, [{ vp: 85 }, { vp: 60 }]);

  await waitForEloCounters(page);

  const rows = page.locator('.lb-row');
  const winnerElo = parseInt((await rows.nth(0).locator('.lb-elo').textContent()) ?? '0');
  const loserElo = parseInt((await rows.nth(1).locator('.lb-elo').textContent()) ?? '0');

  expect(winnerElo).toBeGreaterThan(1000);
  expect(loserElo).toBeLessThan(1000);
});
```

## Files

- `e2e/rooms.spec.ts` — only file changed

## Sources

- **Origin document:** [docs/brainstorms/2026-04-10-e2e-coverage-main-flow-requirements.md](../brainstorms/2026-04-10-e2e-coverage-main-flow-requirements.md)
- ELO mode form: `src/routes/rooms/[name]/+page.svelte:84-91`
- GSAP counter: `src/lib/gsap/counter.ts:31` (resets to 0, 1.2s duration)
- Room load function (SSR ELO): `src/routes/rooms/[name]/+page.server.ts:27`
