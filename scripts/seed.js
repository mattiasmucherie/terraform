import Database from "better-sqlite3";
import { hashPassword } from "better-auth/crypto";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

const db = new Database(url);
db.pragma("foreign_keys = ON");

// Re-run guard
const existing = db.prepare("SELECT id FROM user WHERE email = ?").get("alice@dev.local");
if (existing) {
  console.log("Already seeded. Run `npm run db:clear` first to reset.");
  process.exit(0);
}

const hash = await hashPassword("password");

const aliceId = crypto.randomUUID();
const bobId = crypto.randomUUID();
const charlieId = crypto.randomUUID();

// Users
const insertUser = db.prepare(
  "INSERT INTO user (id, name, email, email_verified) VALUES (?, ?, ?, 1)",
);
insertUser.run(aliceId, "Alice", "alice@dev.local");
insertUser.run(bobId, "Bob", "bob@dev.local");
insertUser.run(charlieId, "Charlie", "charlie@dev.local");

// Accounts (email/password) — updated_at has no SQL default, must be provided
const insertAccount = db.prepare(
  "INSERT INTO account (id, account_id, provider_id, user_id, password, updated_at) VALUES (?, ?, 'credential', ?, ?, ?)",
);
insertAccount.run(crypto.randomUUID(), aliceId, aliceId, hash, Date.now());
insertAccount.run(crypto.randomUUID(), bobId, bobId, hash, Date.now());
insertAccount.run(crypto.randomUUID(), charlieId, charlieId, hash, Date.now());

// Room
const roomId = crypto.randomUUID();
db.prepare("INSERT INTO room (id, name, owner_id) VALUES (?, ?, ?)").run(
  roomId,
  "Dev Room",
  aliceId,
);

// Room members
const aliceMemberId = crypto.randomUUID();
const bobMemberId = crypto.randomUUID();
const charlieMemberId = crypto.randomUUID();

const insertMember = db.prepare(
  "INSERT INTO room_member (id, room_id, user_id) VALUES (?, ?, ?)",
);
insertMember.run(aliceMemberId, roomId, aliceId);
insertMember.run(bobMemberId, roomId, bobId);
insertMember.run(charlieMemberId, roomId, charlieId);

// Games
const now = Date.now();
const daysAgo = (n) => now - n * 24 * 60 * 60 * 1000;

const games = [
  {
    map: "Tharsis",
    playedAt: daysAgo(30),
    scores: [
      { memberId: aliceMemberId, points: 65, eloDelta: 15, corporation: "Inventrix" },
      { memberId: bobMemberId, points: 55, eloDelta: -8, corporation: "Phobolog" },
      { memberId: charlieMemberId, points: 40, eloDelta: -7, corporation: "Thorgate" },
    ],
  },
  {
    map: "Hellas",
    playedAt: daysAgo(24),
    scores: [
      { memberId: bobMemberId, points: 70, eloDelta: 14, corporation: "Credicor" },
      { memberId: aliceMemberId, points: 60, eloDelta: -5, corporation: "Inventrix" },
      { memberId: charlieMemberId, points: 50, eloDelta: -9, corporation: "Thorgate" },
    ],
  },
  {
    map: "Elysium",
    playedAt: daysAgo(18),
    scores: [
      { memberId: aliceMemberId, points: 75, eloDelta: 18, corporation: "Mining Guild" },
      { memberId: charlieMemberId, points: 68, eloDelta: -2, corporation: "Phobolog" },
      { memberId: bobMemberId, points: 55, eloDelta: -16, corporation: "UNMI" },
    ],
  },
  {
    map: "Tharsis",
    playedAt: daysAgo(10),
    scores: [
      { memberId: charlieMemberId, points: 80, eloDelta: 16, corporation: "Teractor" },
      { memberId: aliceMemberId, points: 72, eloDelta: -4, corporation: "Inventrix" },
      { memberId: bobMemberId, points: 60, eloDelta: -12, corporation: "Phobolog" },
    ],
  },
  {
    map: "Hellas",
    playedAt: daysAgo(3),
    scores: [
      { memberId: aliceMemberId, points: 85, eloDelta: 14, corporation: "Inventrix" },
      { memberId: bobMemberId, points: 75, eloDelta: 8, corporation: "Phobolog" },
      { memberId: charlieMemberId, points: 65, eloDelta: -22, corporation: "Thorgate" },
    ],
  },
];

const insertGame = db.prepare(
  "INSERT INTO game (id, room_id, played_at, created_by, map) VALUES (?, ?, ?, ?, ?)",
);
const insertScore = db.prepare(
  "INSERT INTO game_score (game_id, member_id, points, elo_delta, corporation) VALUES (?, ?, ?, ?, ?)",
);
const insertSnapshot = db.prepare(
  "INSERT INTO elo_snapshot (member_id, game_id, elo_before, elo_after) VALUES (?, ?, ?, ?)",
);

const elo = {
  [aliceMemberId]: 1000,
  [bobMemberId]: 1000,
  [charlieMemberId]: 1000,
};

for (const g of games) {
  const gameId = crypto.randomUUID();
  insertGame.run(gameId, roomId, g.playedAt, aliceId, g.map);

  for (const s of g.scores) {
    insertScore.run(gameId, s.memberId, s.points, s.eloDelta, s.corporation);
    insertSnapshot.run(s.memberId, gameId, elo[s.memberId], elo[s.memberId] + s.eloDelta);
    elo[s.memberId] += s.eloDelta;
  }
}

// Update final elos
const updateElo = db.prepare("UPDATE room_member SET elo = ? WHERE id = ?");
updateElo.run(elo[aliceMemberId], aliceMemberId);
updateElo.run(elo[bobMemberId], bobMemberId);
updateElo.run(elo[charlieMemberId], charlieMemberId);

console.log(`Seeded:
  Users: alice@dev.local, bob@dev.local, charlie@dev.local (password: "password")
  Room: Dev Room
  Games: ${games.length}
  Final elo — Alice: ${elo[aliceMemberId]}, Bob: ${elo[bobMemberId]}, Charlie: ${elo[charlieMemberId]}`);
