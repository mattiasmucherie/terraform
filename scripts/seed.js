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

const A = aliceMemberId;
const B = bobMemberId;
const C = charlieMemberId;

const games = [
  { map: "Tharsis",  playedAt: daysAgo(180), scores: [{ memberId: A, points: 65,  eloDelta: 15,  corporation: "Inventrix"    }, { memberId: B, points: 55,  eloDelta: -8,  corporation: "Phobolog"     }, { memberId: C, points: 40,  eloDelta: -7,  corporation: "Thorgate"     }] },
  { map: "Hellas",   playedAt: daysAgo(174), scores: [{ memberId: B, points: 70,  eloDelta: 14,  corporation: "Credicor"     }, { memberId: A, points: 60,  eloDelta: -5,  corporation: "Inventrix"    }, { memberId: C, points: 50,  eloDelta: -9,  corporation: "Thorgate"     }] },
  { map: "Elysium",  playedAt: daysAgo(168), scores: [{ memberId: A, points: 75,  eloDelta: 18,  corporation: "Mining Guild" }, { memberId: C, points: 68,  eloDelta: -2,  corporation: "Aridor"       }, { memberId: B, points: 55,  eloDelta: -16, corporation: "UNMI"         }] },
  { map: "Tharsis",  playedAt: daysAgo(162), scores: [{ memberId: C, points: 80,  eloDelta: 16,  corporation: "Teractor"     }, { memberId: A, points: 72,  eloDelta: -4,  corporation: "Point Luna"   }, { memberId: B, points: 60,  eloDelta: -12, corporation: "Phobolog"     }] },
  { map: "Hellas",   playedAt: daysAgo(156), scores: [{ memberId: A, points: 85,  eloDelta: 14,  corporation: "Inventrix"    }, { memberId: B, points: 75,  eloDelta: 8,   corporation: "Credicor"     }, { memberId: C, points: 65,  eloDelta: -22, corporation: "Thorgate"     }] },
  { map: "Amazonis", playedAt: daysAgo(150), scores: [{ memberId: B, points: 78,  eloDelta: 16,  corporation: "Phobolog"     }, { memberId: C, points: 71,  eloDelta: -3,  corporation: "Manutech"     }, { memberId: A, points: 62,  eloDelta: -13, corporation: "Helion"       }] },
  { map: "Tharsis",  playedAt: daysAgo(144), scores: [{ memberId: C, points: 83,  eloDelta: 18,  corporation: "Viron"        }, { memberId: A, points: 76,  eloDelta: -5,  corporation: "Inventrix"    }, { memberId: B, points: 70,  eloDelta: -13, corporation: "UNMI"         }] },
  { map: "Venus",    playedAt: daysAgo(138), scores: [{ memberId: A, points: 90,  eloDelta: 15,  corporation: "Mining Guild" }, { memberId: B, points: 78,  eloDelta: -7,  corporation: "Credicor"     }, { memberId: C, points: 65,  eloDelta: -8,  corporation: "Thorgate"     }] },
  { map: "Hellas",   playedAt: daysAgo(132), scores: [{ memberId: B, points: 82,  eloDelta: 12,  corporation: "Teractor"     }, { memberId: A, points: 73,  eloDelta: -3,  corporation: "Inventrix"    }, { memberId: C, points: 60,  eloDelta: -9,  corporation: "Aridor"       }] },
  { map: "Elysium",  playedAt: daysAgo(126), scores: [{ memberId: A, points: 88,  eloDelta: 10,  corporation: "Vitor"        }, { memberId: C, points: 80,  eloDelta: 5,   corporation: "Manutech"     }, { memberId: B, points: 72,  eloDelta: -15, corporation: "Phobolog"     }] },
  { map: "Tharsis",  playedAt: daysAgo(120), scores: [{ memberId: C, points: 91,  eloDelta: 17,  corporation: "Celestic"     }, { memberId: A, points: 84,  eloDelta: -8,  corporation: "Inventrix"    }, { memberId: B, points: 76,  eloDelta: -9,  corporation: "UNMI"         }] },
  { map: "Hellas",   playedAt: daysAgo(114), scores: [{ memberId: B, points: 86,  eloDelta: 15,  corporation: "Credicor"     }, { memberId: C, points: 79,  eloDelta: -2,  corporation: "Thorgate"     }, { memberId: A, points: 68,  eloDelta: -13, corporation: "Point Luna"   }] },
  { map: "Amazonis", playedAt: daysAgo(108), scores: [{ memberId: A, points: 94,  eloDelta: 20,  corporation: "Inventrix"    }, { memberId: B, points: 82,  eloDelta: -12, corporation: "Phobolog"     }, { memberId: C, points: 74,  eloDelta: -8,  corporation: "Viron"        }] },
  { map: "Tharsis",  playedAt: daysAgo(102), scores: [{ memberId: B, points: 88,  eloDelta: 13,  corporation: "Teractor"     }, { memberId: A, points: 80,  eloDelta: -4,  corporation: "Mining Guild" }, { memberId: C, points: 72,  eloDelta: -9,  corporation: "Thorgate"     }] },
  { map: "Venus",    playedAt: daysAgo(96),  scores: [{ memberId: C, points: 95,  eloDelta: 19,  corporation: "Storm Craft"  }, { memberId: A, points: 83,  eloDelta: -10, corporation: "Inventrix"    }, { memberId: B, points: 76,  eloDelta: -9,  corporation: "Credicor"     }] },
  { map: "Elysium",  playedAt: daysAgo(90),  scores: [{ memberId: A, points: 96,  eloDelta: 16,  corporation: "Pristar"      }, { memberId: B, points: 84,  eloDelta: -8,  corporation: "UNMI"         }, { memberId: C, points: 78,  eloDelta: -8,  corporation: "Aridor"       }] },
  { map: "Tharsis",  playedAt: daysAgo(84),  scores: [{ memberId: B, points: 89,  eloDelta: 18,  corporation: "Phobolog"     }, { memberId: A, points: 82,  eloDelta: -10, corporation: "Inventrix"    }, { memberId: C, points: 75,  eloDelta: -8,  corporation: "Manutech"     }] },
  { map: "Hellas",   playedAt: daysAgo(78),  scores: [{ memberId: C, points: 92,  eloDelta: 14,  corporation: "Thorgate"     }, { memberId: A, points: 85,  eloDelta: -5,  corporation: "Mining Guild" }, { memberId: B, points: 77,  eloDelta: -9,  corporation: "Credicor"     }] },
  { map: "Amazonis", playedAt: daysAgo(72),  scores: [{ memberId: A, points: 97,  eloDelta: 17,  corporation: "Inventrix"    }, { memberId: C, points: 86,  eloDelta: -3,  corporation: "Viron"        }, { memberId: B, points: 74,  eloDelta: -14, corporation: "UNMI"         }] },
  { map: "Tharsis",  playedAt: daysAgo(66),  scores: [{ memberId: B, points: 90,  eloDelta: 16,  corporation: "Teractor"     }, { memberId: C, points: 83,  eloDelta: -6,  corporation: "Thorgate"     }, { memberId: A, points: 77,  eloDelta: -10, corporation: "Point Luna"   }] },
  { map: "Venus",    playedAt: daysAgo(60),  scores: [{ memberId: A, points: 98,  eloDelta: 12,  corporation: "Inventrix"    }, { memberId: B, points: 87,  eloDelta: 3,   corporation: "Phobolog"     }, { memberId: C, points: 76,  eloDelta: -15, corporation: "Manutech"     }] },
  { map: "Elysium",  playedAt: daysAgo(54),  scores: [{ memberId: C, points: 96,  eloDelta: 20,  corporation: "Celestic"     }, { memberId: B, points: 88,  eloDelta: -9,  corporation: "Credicor"     }, { memberId: A, points: 79,  eloDelta: -11, corporation: "Mining Guild" }] },
  { map: "Tharsis",  playedAt: daysAgo(48),  scores: [{ memberId: B, points: 92,  eloDelta: 15,  corporation: "UNMI"         }, { memberId: A, points: 85,  eloDelta: -7,  corporation: "Inventrix"    }, { memberId: C, points: 78,  eloDelta: -8,  corporation: "Aridor"       }] },
  { map: "Hellas",   playedAt: daysAgo(42),  scores: [{ memberId: A, points: 99,  eloDelta: 13,  corporation: "Vitor"        }, { memberId: C, points: 88,  eloDelta: -4,  corporation: "Thorgate"     }, { memberId: B, points: 80,  eloDelta: -9,  corporation: "Phobolog"     }] },
  { map: "Amazonis", playedAt: daysAgo(36),  scores: [{ memberId: C, points: 97,  eloDelta: 18,  corporation: "Viron"        }, { memberId: A, points: 87,  eloDelta: -8,  corporation: "Inventrix"    }, { memberId: B, points: 79,  eloDelta: -10, corporation: "Credicor"     }] },
  { map: "Venus",    playedAt: daysAgo(30),  scores: [{ memberId: B, points: 93,  eloDelta: 17,  corporation: "Teractor"     }, { memberId: A, points: 84,  eloDelta: -5,  corporation: "Mining Guild" }, { memberId: C, points: 78,  eloDelta: -12, corporation: "Thorgate"     }] },
  { map: "Tharsis",  playedAt: daysAgo(24),  scores: [{ memberId: A, points: 101, eloDelta: 19,  corporation: "Inventrix"    }, { memberId: B, points: 89,  eloDelta: -9,  corporation: "Phobolog"     }, { memberId: C, points: 80,  eloDelta: -10, corporation: "Manutech"     }] },
  { map: "Elysium",  playedAt: daysAgo(18),  scores: [{ memberId: C, points: 98,  eloDelta: 16,  corporation: "Storm Craft"  }, { memberId: B, points: 88,  eloDelta: -8,  corporation: "UNMI"         }, { memberId: A, points: 81,  eloDelta: -8,  corporation: "Point Luna"   }] },
  { map: "Hellas",   playedAt: daysAgo(10),  scores: [{ memberId: B, points: 94,  eloDelta: 14,  corporation: "Credicor"     }, { memberId: C, points: 83,  eloDelta: -2,  corporation: "Thorgate"     }, { memberId: A, points: 76,  eloDelta: -12, corporation: "Inventrix"    }] },
  { map: "Tharsis",  playedAt: daysAgo(3),   scores: [{ memberId: A, points: 103, eloDelta: 15,  corporation: "Mining Guild" }, { memberId: B, points: 92,  eloDelta: -6,  corporation: "Phobolog"     }, { memberId: C, points: 82,  eloDelta: -9,  corporation: "Aridor"       }] },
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
