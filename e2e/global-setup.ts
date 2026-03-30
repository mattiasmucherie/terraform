import { execSync } from "node:child_process";

export default function globalSetup() {
	execSync("npm run db:clear && npm run db:seed", { stdio: "inherit" });
}
