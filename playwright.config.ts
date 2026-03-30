import { defineConfig } from "@playwright/test";

export default defineConfig({
	testDir: "e2e",
	globalSetup: "./e2e/global-setup.ts",
	webServer: {
		command: "npm run build && npm run preview",
		port: 4173,
		reuseExistingServer: !process.env.CI,
	},
	use: {
		baseURL: "http://localhost:4173",
	},
	projects: [
		{ name: "chromium", use: { browserName: "chromium" } },
	],
});
