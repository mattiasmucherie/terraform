import { test, expect } from '@playwright/test';

// Each test gets unique room names via timestamp suffix
const uid = () => Math.random().toString(36).slice(2, 7);


// Helper: create a room from the hero landing (fresh context, no cookies)
async function createRoom(page: import('@playwright/test').Page, name: string, password: string) {
	await page.goto('/');
	await page.getByPlaceholder('room name').fill(name);
	await page.getByPlaceholder('set password').fill(password);
	await page.getByRole('button', { name: 'CREATE' }).click();
}

test.describe('landing page', () => {
	test('shows hero for first-time visitor', async ({ page }) => {
		await page.goto('/');
		await expect(page.locator('.hero-title')).toBeVisible();
		await expect(page.getByPlaceholder('room slug')).toBeVisible();
		await expect(page.getByPlaceholder('room name')).toBeVisible();
	});
});

test.describe('room creation', () => {
	test('create room and land on room page', async ({ page }) => {
		const name = `Create ${uid()}`;
		await createRoom(page, name, 'test1234');

		await page.waitForURL(/\/rooms\//);
		await expect(page.locator('.page-title')).toContainText(name);
	});

	test('duplicate room name shows error', async ({ page }) => {
		const name = `Dupe ${uid()}`;
		await createRoom(page, name, 'pass1234');
		await page.waitForURL(/\/rooms\//);

		// try creating again from dashboard
		await page.goto('/');
		await page.getByPlaceholder('room name').fill(name);
		await page.getByPlaceholder('set password').fill('pass1234');
		await page.getByRole('button', { name: 'CREATE' }).click();
		await expect(page.locator('.error-msg')).toContainText('taken');
	});

	test('short name shows error', async ({ page }) => {
		await page.goto('/');
		await page.getByPlaceholder('room name').fill('X');
		await page.getByPlaceholder('set password').fill('pass1234');
		await page.getByRole('button', { name: 'CREATE' }).click();
		await expect(page.locator('.error-msg')).toContainText('too short');
	});
});

test.describe('room join', () => {
	test('join room with correct password', async ({ page, context }) => {
		const name = `Join ${uid()}`;
		await createRoom(page, name, 'secret99');
		await page.waitForURL(/\/rooms\//);
		const url = page.url();
		const slug = url.split('/rooms/')[1];
		console.log(slug);

		// clear cookies to simulate new browser
		await context.clearCookies();

		// join via slug
		await page.goto('/');
		await page.getByPlaceholder('room slug').fill(slug);
		await page.getByPlaceholder('password', { exact: true }).fill('secret99');
		await page.getByRole('button', { name: 'JOIN' }).click();
		await page.waitForURL(/\/rooms\//);
		await expect(page).toHaveURL(new RegExp(slug));
	});

	test('wrong password shows error', async ({ page, context }) => {
		const name = `WrongPW ${uid()}`;
		await createRoom(page, name, 'correct1');
		await page.waitForURL(/\/rooms\//);
		const slug = page.url().split('/rooms/')[1];

		await context.clearCookies();

		await page.goto('/');
		await page.getByPlaceholder('room slug').fill(slug);
		await page.getByPlaceholder('password', { exact: true }).fill('wrong');
		await page.getByRole('button', { name: 'JOIN' }).click();
		await expect(page.locator('.error-msg')).toContainText('Wrong password');
	});

	test('non-existent room shows error', async ({ page }) => {
		await page.goto('/');
		await page.getByPlaceholder('room slug').fill('no-such-room-' + uid());
		await page.getByPlaceholder('password', { exact: true }).fill('whatever');
		await page.getByRole('button', { name: 'JOIN' }).click();
		await expect(page.locator('.error-msg')).toContainText('not found');
	});
});

test.describe('cookie security', () => {
	test('forged cookie is rejected', async ({ page, context }) => {
		await context.addCookies([
			{
				name: 'rooms',
				value: '["dev-room"]',
				domain: 'localhost',
				path: '/'
			}
		]);
		await page.goto('/rooms/dev-room');
		await expect(page).toHaveURL('/');
	});
});

test.describe('dashboard', () => {
	test('shows rooms after creating one', async ({ page }) => {
		const name = `Dash ${uid()}`;
		await createRoom(page, name, 'dash1234');
		await page.waitForURL(/\/rooms\//);

		await page.goto('/');
		await expect(page.locator('.room-card')).toBeVisible();
		await expect(page.locator('.room-name').first()).toContainText(name);
	});
});

test.describe('room features', () => {
	test('add member to room', async ({ page }) => {
		const name = `Members ${uid()}`;
		await createRoom(page, name, 'memb1234');
		await page.waitForURL(/\/rooms\//);

		await page.getByPlaceholder('Member name').fill('Alice');
		await page.getByRole('button', { name: 'ADD' }).click();
		await expect(page.locator('.success-msg')).toContainText('Member added');
		await expect(page.locator('.lb-name')).toContainText('Alice');
	});

	test('duplicate member name shows error', async ({ page }) => {
		const name = `DupeMember ${uid()}`;
		await createRoom(page, name, 'dupe1234');
		await page.waitForURL(/\/rooms\//);

		await page.getByPlaceholder('Member name').fill('Bob');
		await page.getByRole('button', { name: 'ADD' }).click();
		await expect(page.locator('.success-msg')).toBeVisible();

		await page.getByPlaceholder('Member name').fill('Bob');
		await page.getByRole('button', { name: 'ADD' }).click();
		await expect(page.locator('.error-msg')).toContainText('already exists');
	});
});

test.describe('room access control', () => {
	test('accessing room without cookie redirects to home', async ({ page }) => {
		await page.goto('/rooms/some-nonexistent-room');
		await expect(page).toHaveURL('/');
	});
});

// Helper: create a room and add members, returns the room slug
async function createRoomWithMembers(page: import('@playwright/test').Page, members: string[]) {
	const name = `Game ${uid()}`;
	await createRoom(page, name, 'game1234');
	await page.waitForURL(/\/rooms\//);
	const slug = page.url().split('/rooms/')[1];

	for (const m of members) {
		await page.getByPlaceholder('Member name').fill(m);
		await page.getByRole('button', { name: 'ADD' }).click();
		await expect(page.locator('.success-msg')).toBeVisible();
	}

	return slug;
}

test.describe('game logging', () => {
	test('log a game with VP scores', async ({ page }) => {
		await createRoomWithMembers(page, ['Alice', 'Bob']);

		// navigate to log game
		await page.getByRole('link', { name: 'LOG GAME' }).click();
		await page.waitForURL(/\/games/);

		// fill VP for each member
		const vpInputs = page.locator('.points-input');
		await vpInputs.nth(0).fill('85');
		await vpInputs.nth(1).fill('70');

		await page.getByRole('button', { name: 'SUBMIT' }).click();
		await page.waitForURL(/\/rooms\//);
		await expect(page).not.toHaveURL(/\/games/);

		// verify game appears in history
		await expect(page.locator('.history-card')).toBeVisible();
		await expect(page.locator('.score-pts').first()).toContainText('85');
	});

	test('log game requires at least 2 players', async ({ page }) => {
		await createRoomWithMembers(page, ['Solo']);

		await page.getByRole('link', { name: 'LOG GAME' }).click();
		await page.waitForURL(/\/games/);

		const vpInputs = page.locator('.points-input');
		await vpInputs.nth(0).fill('50');

		await page.getByRole('button', { name: 'SUBMIT' }).click();
		// should show inline error, not navigate
		await expect(page.locator('.error-msg')).toContainText('at least 2');
	});

	test('VP tie with MC tiebreaker ranks correctly', async ({ page }) => {
		await createRoomWithMembers(page, ['Tied1', 'Tied2']);

		await page.getByRole('link', { name: 'LOG GAME' }).click();
		await page.waitForURL(/\/games/);

		// same VP for both
		const vpInputs = page.locator('.points-input');
		await vpInputs.nth(0).fill('80');
		await vpInputs.nth(1).fill('80');

		// Tied1 has more MC — should rank higher
		const mcInputs = page.locator('.mc-input');
		await mcInputs.nth(0).fill('25');
		await mcInputs.nth(1).fill('10');

		await page.getByRole('button', { name: 'SUBMIT' }).click();
		await page.waitForURL(/\/rooms\//);
		await expect(page).not.toHaveURL(/\/games/);

		// first score row should be Tied1 (higher MC)
		const firstPlayer = page.locator('.score-name').first();
		await expect(firstPlayer).toContainText('Tied1');
	});

	test('VP tie without MC shows both at same score', async ({ page }) => {
		await createRoomWithMembers(page, ['EqA', 'EqB']);

		await page.getByRole('link', { name: 'LOG GAME' }).click();
		await page.waitForURL(/\/games/);

		// same VP, no MC entered
		const vpInputs = page.locator('.points-input');
		await vpInputs.nth(0).fill('75');
		await vpInputs.nth(1).fill('75');

		await page.getByRole('button', { name: 'SUBMIT' }).click();
		await page.waitForURL(/\/rooms\//);

		// both should show with same VP
		const scores = page.locator('.score-pts');
		await expect(scores.nth(0)).toContainText('75');
		await expect(scores.nth(1)).toContainText('75');
	});
});

// Helper: log a game for the given slug with VP scores, returns to room page
async function logGame(
	page: import('@playwright/test').Page,
	slug: string,
	scores: { vp: number; mc?: number }[]
) {
	await page.goto(`/rooms/${slug}/games`);
	const vpInputs = page.locator('.points-input');
	const mcInputs = page.locator('.mc-input');
	for (let i = 0; i < scores.length; i++) {
		await vpInputs.nth(i).fill(String(scores[i].vp));
		if (scores[i].mc !== undefined) {
			await mcInputs.nth(i).fill(String(scores[i].mc));
		}
	}
	await page.getByRole('button', { name: 'SUBMIT' }).click();
	await page.waitForURL(new RegExp(`/rooms/${slug}$`));
}

test.describe('game edit and delete', () => {
	test('new member ELO defaults to 1000', async ({ page }) => {
		await createRoomWithMembers(page, ['Fresh']);
		// No games played — ELO should show 1000
		await expect(page.locator('.lb-elo').first()).toContainText('1000');
	});

	test('edit game VP score and verify score updates', async ({ page }) => {
		const slug = await createRoomWithMembers(page, ['Alice', 'Bob']);
		await logGame(page, slug, [{ vp: 80 }, { vp: 60 }]);

		// Navigate to history page
		await page.goto(`/rooms/${slug}/history`);
		await expect(page.locator('.history-card')).toBeVisible();

		// Open edit for the first game card
		await page.locator('.edit-toggle-btn').first().click();
		await expect(page.locator('.edit-area')).toBeVisible();

		// Change Alice's VP from 80 to 55 (now loses to Bob at 60)
		const vpInput = page.locator('.edit-num').first();
		await vpInput.fill('55');
		await page.getByRole('button', { name: 'SAVE' }).click();

		// Wait for updated VP to appear (score order inverts: Bob 60 now first)
		await expect(page.locator('.score-pts').first()).toContainText('60');
	});

	test('delete a game and verify history updates', async ({ page }) => {
		const slug = await createRoomWithMembers(page, ['Alice', 'Bob']);
		await logGame(page, slug, [{ vp: 80 }, { vp: 60 }]);
		await logGame(page, slug, [{ vp: 70 }, { vp: 75 }]);

		await page.goto(`/rooms/${slug}/history`);
		const cardsBefore = await page.locator('.history-card').count();
		expect(cardsBefore).toBe(2);

		// Open edit on first card and delete it
		await page.locator('.edit-toggle-btn').first().click();
		await page.locator('.delete-btn').click();
		// Step 1: confirm
		await page.getByRole('button', { name: 'CONFIRM' }).click();
		// Step 2: final confirm
		await page.getByRole('button', { name: 'YES, DELETE' }).click();

		// Wait for the deleted game to disappear
		await expect(page.locator('.history-card')).toHaveCount(1);
	});

	test('edit game corp field persists', async ({ page }) => {
		const slug = await createRoomWithMembers(page, ['Alice', 'Bob']);
		await logGame(page, slug, [{ vp: 80 }, { vp: 60 }]);

		await page.goto(`/rooms/${slug}/history`);
		await page.locator('.edit-toggle-btn').first().click();
		await expect(page.locator('.edit-area')).toBeVisible();

		// Set corporation for first player
		const corpInputs = page.locator('.edit-corp');
		await corpInputs.first().fill('Helion');
		await page.getByRole('button', { name: 'SAVE' }).click();
		await page.waitForURL(/\/history/);

		// Corp name should appear in score row
		await expect(page.locator('.score-corp').first()).toContainText('Helion');
	});

	test('cancel edit does not change scores', async ({ page }) => {
		const slug = await createRoomWithMembers(page, ['Alice', 'Bob']);
		await logGame(page, slug, [{ vp: 80 }, { vp: 60 }]);

		await page.goto(`/rooms/${slug}/history`);
		const scoresBefore = await page.locator('.score-pts').first().textContent();

		await page.locator('.edit-toggle-btn').first().click();
		const vpInput = page.locator('.edit-num').first();
		await vpInput.fill('99');
		await page.getByRole('button', { name: 'CANCEL' }).first().click();

		// Edit area should collapse
		await expect(page.locator('.edit-area')).not.toBeVisible();
		// Score unchanged
		await expect(page.locator('.score-pts').first()).toContainText(scoresBefore!.trim());
	});
});

test.describe('form badge', () => {
	test('new room member with no games shows 5 dots', async ({ page }) => {
		await createRoomWithMembers(page, ['Alice']);
		// No games — all 5 slots should be ·
		const slots = page.locator('.form-slot');
		await expect(slots).toHaveCount(5);
		for (let i = 0; i < 5; i++) {
			await expect(slots.nth(i)).toHaveText('·');
		}
	});

	test('3 consecutive wins shows ··WWW', async ({ page }) => {
		const slug = await createRoomWithMembers(page, ['Alice', 'Bob']);
		// Alice wins all 3 games (higher VP)
		await logGame(page, slug, [{ vp: 90 }, { vp: 50 }]);
		await logGame(page, slug, [{ vp: 85 }, { vp: 60 }]);
		await logGame(page, slug, [{ vp: 80 }, { vp: 55 }]);

		// First leaderboard row should be Alice (highest ELO after 3 wins)
		// Her form badge should be · · W W W
		const aliceSlots = page.locator('.lb-row').first().locator('.form-slot');
		await expect(aliceSlots).toHaveCount(5);
		await expect(aliceSlots.nth(0)).toHaveText('·');
		await expect(aliceSlots.nth(1)).toHaveText('·');
		await expect(aliceSlots.nth(2)).toHaveText('W');
		await expect(aliceSlots.nth(3)).toHaveText('W');
		await expect(aliceSlots.nth(4)).toHaveText('W');
	});

	test('1 win shows ····W', async ({ page }) => {
		const slug = await createRoomWithMembers(page, ['Alice', 'Bob']);
		await logGame(page, slug, [{ vp: 80 }, { vp: 60 }]);

		// Alice won, 1 game only
		const aliceSlots = page.locator('.lb-row').first().locator('.form-slot');
		await expect(aliceSlots.nth(0)).toHaveText('·');
		await expect(aliceSlots.nth(1)).toHaveText('·');
		await expect(aliceSlots.nth(2)).toHaveText('·');
		await expect(aliceSlots.nth(3)).toHaveText('·');
		await expect(aliceSlots.nth(4)).toHaveText('W');
	});
});

test.describe('elo updates', () => {
	test('VP mode: winner ELO increases, loser decreases, winner ranks first', async ({ page }) => {
		const slug = await createRoomWithMembers(page, ['Alice', 'Bob']);
		// Alice (index 0 in form) wins with higher VP
		await logGame(page, slug, [{ vp: 85 }, { vp: 60 }]);

		const rows = page.locator('.lb-row');
		// Poll until GSAP counter animation completes (1.2s duration, starts from 0)
		await expect(async () => {
			const winnerElo = parseInt((await rows.nth(0).locator('.lb-elo').textContent()) ?? '0');
			const loserElo = parseInt((await rows.nth(1).locator('.lb-elo').textContent()) ?? '0');
			expect(winnerElo).toBeGreaterThan(1000); // R1
			expect(loserElo).toBeLessThan(1000); // R1
			expect(winnerElo).toBeGreaterThan(loserElo); // R2
		}).toPass({ timeout: 3000 });
	});

	test('position mode: winner ELO increases, loser decreases', async ({ page }) => {
		const slug = await createRoomWithMembers(page, ['Alice', 'Bob']);

		// Switch to position ELO mode
		await page.goto(`/rooms/${slug}`);
		await page.selectOption('select[name="eloMode"]', 'position');
		await page.locator('form[action="?/updateEloMode"] button[type="submit"]').click();
		await expect(page.locator('.success-msg')).toContainText('ELO mode updated');

		// Log a game (Alice wins)
		await logGame(page, slug, [{ vp: 85 }, { vp: 60 }]);

		const rows = page.locator('.lb-row');
		await expect(async () => {
			const winnerElo = parseInt((await rows.nth(0).locator('.lb-elo').textContent()) ?? '0');
			const loserElo = parseInt((await rows.nth(1).locator('.lb-elo').textContent()) ?? '0');
			expect(winnerElo).toBeGreaterThan(1000);
			expect(loserElo).toBeLessThan(1000);
		}).toPass({ timeout: 3000 });
	});
});
