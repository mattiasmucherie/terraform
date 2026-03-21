import Database from "better-sqlite3";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

const db = new Database(url);
db.pragma("foreign_keys = OFF");

for (const table of [
  "elo_snapshot",
  "game_score",
  "game",
  "room_member",
  "room",
  "task",
  "verification",
  "session",
  "account",
  "user",
]) {
  db.prepare(`DELETE FROM ${table}`).run();
}

db.pragma("foreign_keys = ON");
console.log("DB cleared");
