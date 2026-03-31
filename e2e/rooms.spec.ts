import { test, expect } from "@playwright/test";

// Each test gets unique room names via timestamp suffix
const uid = () => Math.random().toString(36).slice(2, 7);

// Helper: create a room from the hero landing (fresh context, no cookies)
async function createRoom(page: import("@playwright/test").Page, name: string, password: string) {
  await page.goto("/");
  await page.getByPlaceholder("room name").fill(name);
  await page.getByPlaceholder("set password").fill(password);
  await page.getByRole("button", { name: "CREATE" }).click();
}

test.describe("landing page", () => {
  test("shows hero for first-time visitor", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".hero-title")).toBeVisible();
    await expect(page.getByPlaceholder("room slug")).toBeVisible();
    await expect(page.getByPlaceholder("room name")).toBeVisible();
  });
});

test.describe("room creation", () => {
  test("create room and land on room page", async ({ page }) => {
    const name = `Create ${uid()}`;
    await createRoom(page, name, "test1234");

    await page.waitForURL(/\/rooms\//);
    await expect(page.locator(".page-title")).toContainText(name);
  });

  test("duplicate room name shows error", async ({ page }) => {
    const name = `Dupe ${uid()}`;
    await createRoom(page, name, "pass1234");
    await page.waitForURL(/\/rooms\//);

    // try creating again from dashboard
    await page.goto("/");
    await page.getByPlaceholder("room name").fill(name);
    await page.getByPlaceholder("set password").fill("pass1234");
    await page.getByRole("button", { name: "CREATE" }).click();
    await expect(page.locator(".error-msg")).toContainText("taken");
  });

  test("short name shows error", async ({ page }) => {
    await page.goto("/");
    await page.getByPlaceholder("room name").fill("X");
    await page.getByPlaceholder("set password").fill("pass1234");
    await page.getByRole("button", { name: "CREATE" }).click();
    await expect(page.locator(".error-msg")).toContainText("too short");
  });
});

test.describe("room join", () => {
  test("join room with correct password", async ({ page, context }) => {
    const name = `Join ${uid()}`;
    await createRoom(page, name, "secret99");
    await page.waitForURL(/\/rooms\//);
    const url = page.url();
    const slug = url.split("/rooms/")[1];
    console.log(slug)

    // clear cookies to simulate new browser
    await context.clearCookies();

    // join via slug
    await page.goto("/");
    await page.getByPlaceholder("room slug").fill(slug);
    await page.getByPlaceholder("password", { exact: true }).fill("secret99");
    await page.getByRole("button", { name: "JOIN" }).click();
    await page.waitForURL(/\/rooms\//);
    await expect(page).toHaveURL(new RegExp(slug));
  });

  test("wrong password shows error", async ({ page, context }) => {
    const name = `WrongPW ${uid()}`;
    await createRoom(page, name, "correct1");
    await page.waitForURL(/\/rooms\//);
    const slug = page.url().split("/rooms/")[1];

    await context.clearCookies();

    await page.goto("/");
    await page.getByPlaceholder("room slug").fill(slug);
    await page.getByPlaceholder("password", { exact: true }).fill("wrong");
    await page.getByRole("button", { name: "JOIN" }).click();
    await expect(page.locator(".error-msg")).toContainText("Wrong password");
  });

  test("non-existent room shows error", async ({ page }) => {
    await page.goto("/");
    await page.getByPlaceholder("room slug").fill("no-such-room-" + uid());
    await page.getByPlaceholder("password", { exact: true }).fill("whatever");
    await page.getByRole("button", { name: "JOIN" }).click();
    await expect(page.locator(".error-msg")).toContainText("not found");
  });
});

test.describe("cookie security", () => {
  test("forged cookie is rejected", async ({ page, context }) => {
    await context.addCookies([{
      name: "rooms",
      value: '["dev-room"]',
      domain: "localhost",
      path: "/",
    }]);
    await page.goto("/rooms/dev-room");
    await expect(page).toHaveURL("/");
  });
});

test.describe("dashboard", () => {
  test("shows rooms after creating one", async ({ page }) => {
    const name = `Dash ${uid()}`;
    await createRoom(page, name, "dash1234");
    await page.waitForURL(/\/rooms\//);

    await page.goto("/");
    await expect(page.locator(".room-card")).toBeVisible();
    await expect(page.locator(".room-name").first()).toContainText(name);
  });
});

test.describe("room features", () => {
  test("add member to room", async ({ page }) => {
    const name = `Members ${uid()}`;
    await createRoom(page, name, "memb1234");
    await page.waitForURL(/\/rooms\//);

    await page.getByPlaceholder("Member name").fill("Alice");
    await page.getByRole("button", { name: "ADD" }).click();
    await expect(page.locator(".success-msg")).toContainText("Member added");
    await expect(page.locator(".lb-name")).toContainText("Alice");
  });

  test("duplicate member name shows error", async ({ page }) => {
    const name = `DupeMember ${uid()}`;
    await createRoom(page, name, "dupe1234");
    await page.waitForURL(/\/rooms\//);

    await page.getByPlaceholder("Member name").fill("Bob");
    await page.getByRole("button", { name: "ADD" }).click();
    await expect(page.locator(".success-msg")).toBeVisible();

    await page.getByPlaceholder("Member name").fill("Bob");
    await page.getByRole("button", { name: "ADD" }).click();
    await expect(page.locator(".error-msg")).toContainText("already exists");
  });
});

test.describe("room access control", () => {
  test("accessing room without cookie redirects to home", async ({ page }) => {
    await page.goto("/rooms/some-nonexistent-room");
    await expect(page).toHaveURL("/");
  });
});

// Helper: create a room and add members, returns the room slug
async function createRoomWithMembers(page: import("@playwright/test").Page, members: string[]) {
  const name = `Game ${uid()}`;
  await createRoom(page, name, "game1234");
  await page.waitForURL(/\/rooms\//);
  const slug = page.url().split("/rooms/")[1];

  for (const m of members) {
    await page.getByPlaceholder("Member name").fill(m);
    await page.getByRole("button", { name: "ADD" }).click();
    await expect(page.locator(".success-msg")).toBeVisible();
  }

  return slug;
}

test.describe("game logging", () => {
  test("log a game with VP scores", async ({ page }) => {
    const slug = await createRoomWithMembers(page, ["Alice", "Bob"]);

    // navigate to log game
    await page.getByRole("link", { name: "LOG GAME" }).click();
    await page.waitForURL(/\/games/);

    // fill VP for each member
    const vpInputs = page.locator(".points-input");
    await vpInputs.nth(0).fill("85");
    await vpInputs.nth(1).fill("70");

    await page.getByRole("button", { name: "SUBMIT" }).click();
    await page.waitForURL(/\/rooms\//);
    await expect(page).not.toHaveURL(/\/games/);

    // verify game appears in history
    await expect(page.locator(".history-card")).toBeVisible();
    await expect(page.locator(".score-pts").first()).toContainText("85");
  });

  test("log game requires at least 2 players", async ({ page }) => {
    const slug = await createRoomWithMembers(page, ["Solo"]);

    await page.getByRole("link", { name: "LOG GAME" }).click();
    await page.waitForURL(/\/games/);

    const vpInputs = page.locator(".points-input");
    await vpInputs.nth(0).fill("50");

    await page.getByRole("button", { name: "SUBMIT" }).click();
    // should show inline error, not navigate
    await expect(page.locator(".error-msg")).toContainText("at least 2");
  });

  test("VP tie with MC tiebreaker ranks correctly", async ({ page }) => {
    const slug = await createRoomWithMembers(page, ["Tied1", "Tied2"]);

    await page.getByRole("link", { name: "LOG GAME" }).click();
    await page.waitForURL(/\/games/);

    // same VP for both
    const vpInputs = page.locator(".points-input");
    await vpInputs.nth(0).fill("80");
    await vpInputs.nth(1).fill("80");

    // Tied1 has more MC — should rank higher
    const mcInputs = page.locator(".mc-input");
    await mcInputs.nth(0).fill("25");
    await mcInputs.nth(1).fill("10");

    await page.getByRole("button", { name: "SUBMIT" }).click();
    await page.waitForURL(/\/rooms\//);
    await expect(page).not.toHaveURL(/\/games/);

    // first score row should be Tied1 (higher MC)
    const firstPlayer = page.locator(".score-name").first();
    await expect(firstPlayer).toContainText("Tied1");
  });

  test("VP tie without MC shows both at same score", async ({ page }) => {
    const slug = await createRoomWithMembers(page, ["EqA", "EqB"]);

    await page.getByRole("link", { name: "LOG GAME" }).click();
    await page.waitForURL(/\/games/);

    // same VP, no MC entered
    const vpInputs = page.locator(".points-input");
    await vpInputs.nth(0).fill("75");
    await vpInputs.nth(1).fill("75");

    await page.getByRole("button", { name: "SUBMIT" }).click();
    await page.waitForURL(/\/rooms\//);

    // both should show with same VP
    const scores = page.locator(".score-pts");
    await expect(scores.nth(0)).toContainText("75");
    await expect(scores.nth(1)).toContainText("75");
  });
});
