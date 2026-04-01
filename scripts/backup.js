import Database from "better-sqlite3";
import { mkdirSync, readdirSync, statSync, unlinkSync } from "node:fs";
import { join } from "node:path";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

const backupsDir = join(process.cwd(), "backups");
mkdirSync(backupsDir, { recursive: true });

const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, "-");
const dest = join(backupsDir, `${timestamp}.db`);

const db = new Database(url);
await db.backup(dest);
db.close();

const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
for (const file of readdirSync(backupsDir)) {
  if (!file.endsWith(".db")) continue;
  const filePath = join(backupsDir, file);
  if (statSync(filePath).mtimeMs < cutoff) {
    unlinkSync(filePath);
    console.log(`Pruned: ${file}`);
  }
}

console.log(`Backup created: ${dest}`);
