import Database from 'better-sqlite3';
import { randomBytes, scryptSync } from 'node:crypto';
import { elo } from '../src/lib/elo.ts';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');

const db = new Database(url);
db.pragma('foreign_keys = ON');

function hashPassword(password) {
	const salt = randomBytes(16).toString('hex');
	const hash = scryptSync(password, salt, 32).toString('hex');
	return `${salt}:${hash}`;
}

// Re-run guard
const existing = db.prepare('SELECT name FROM room WHERE name = ?').get('dev-room');
if (existing) {
	console.log('Already seeded. Run `npm run db:clear` first to reset.');
	process.exit(0);
}

const passwordHash = hashPassword('password');

// Room
db.prepare('INSERT INTO room (name, display_name, password_hash) VALUES (?, ?, ?)').run(
	'dev-room',
	'Dev Room',
	passwordHash
);

// Members
const aliceId = crypto.randomUUID();
const bobId = crypto.randomUUID();
const charlieId = crypto.randomUUID();

const insertMember = db.prepare('INSERT INTO room_member (id, room_name, name) VALUES (?, ?, ?)');
insertMember.run(aliceId, 'dev-room', 'Alice');
insertMember.run(bobId, 'dev-room', 'Bob');
insertMember.run(charlieId, 'dev-room', 'Charlie');

const A = aliceId,
	B = bobId,
	C = charlieId;

const corps = [
	'Inventrix',
	'Phobolog',
	'Thorgate',
	'Credicor',
	'Mining Guild',
	'Teractor',
	'UNMI',
	'Helion',
	'Manutech',
	'Aridor',
	'Viron',
	'Vitor',
	'Celestic',
	'Point Luna',
	'Storm Craft',
	'Pristar'
];
const maps = ['Tharsis', 'Hellas', 'Elysium', 'Venus', 'Amazonis'];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const now = Date.now();
const daysAgo = (n) => now - n * 24 * 60 * 60 * 1000;

// Alice dominates early (games 1-15), then collapses (games 16-30)
const games = [
	// === Alice's reign (games 1-15) — she wins big ===
	{
		day: 180,
		scores: [
			[A, 95],
			[B, 60],
			[C, 45]
		]
	},
	{
		day: 174,
		scores: [
			[A, 88],
			[B, 55],
			[C, 50]
		]
	},
	{
		day: 168,
		scores: [
			[A, 92],
			[C, 65],
			[B, 48]
		]
	},
	{
		day: 162,
		scores: [
			[A, 85],
			[B, 70],
			[C, 52]
		]
	},
	{
		day: 156,
		scores: [
			[A, 90],
			[C, 72],
			[B, 58]
		]
	},
	{
		day: 150,
		scores: [
			[A, 97],
			[B, 56],
			[C, 55]
		]
	},
	{
		day: 144,
		scores: [
			[A, 82],
			[C, 68],
			[B, 60]
		]
	},
	{
		day: 138,
		scores: [
			[A, 91],
			[B, 74],
			[C, 62]
		]
	},
	{
		day: 132,
		scores: [
			[A, 86],
			[C, 70],
			[B, 65]
		]
	},
	{
		day: 126,
		scores: [
			[A, 93],
			[B, 77],
			[C, 58]
		]
	},
	{
		day: 120,
		scores: [
			[A, 88],
			[C, 75],
			[B, 62]
		]
	},
	{
		day: 114,
		scores: [
			[A, 84],
			[B, 71],
			[C, 66]
		]
	},
	{
		day: 108,
		scores: [
			[A, 95],
			[C, 73],
			[B, 59]
		]
	},
	{
		day: 102,
		scores: [
			[A, 87],
			[B, 68],
			[C, 61]
		]
	},
	{
		day: 96,
		scores: [
			[A, 90],
			[C, 76],
			[B, 64]
		]
	},
	// === Alice's collapse (games 16-30) — Bob & Charlie overtake ===
	{
		day: 90,
		scores: [
			[B, 92],
			[C, 85],
			[A, 45]
		]
	},
	{
		day: 84,
		scores: [
			[C, 88],
			[B, 80],
			[A, 42]
		]
	},
	{
		day: 78,
		scores: [
			[B, 95],
			[C, 78],
			[A, 50]
		]
	},
	{
		day: 72,
		scores: [
			[C, 91],
			[B, 82],
			[A, 48]
		]
	},
	{
		day: 66,
		scores: [
			[B, 89],
			[C, 86],
			[A, 40]
		]
	},
	{
		day: 60,
		scores: [
			[C, 93],
			[B, 77],
			[A, 44]
		]
	},
	{
		day: 54,
		scores: [
			[B, 90],
			[C, 84],
			[A, 47]
		]
	},
	{
		day: 48,
		scores: [
			[C, 96],
			[B, 79],
			[A, 43]
		]
	},
	{
		day: 42,
		scores: [
			[B, 87],
			[C, 83],
			[A, 51]
		]
	},
	{
		day: 36,
		scores: [
			[C, 94],
			[B, 85],
			[A, 46]
		]
	},
	{
		day: 30,
		scores: [
			[B, 91],
			[C, 80],
			[A, 49]
		]
	},
	{
		day: 24,
		scores: [
			[C, 89],
			[B, 86],
			[A, 42]
		]
	},
	{
		day: 18,
		scores: [
			[B, 93],
			[C, 81],
			[A, 44]
		]
	},
	{
		day: 10,
		scores: [
			[C, 92],
			[B, 88],
			[A, 38]
		]
	},
	{
		day: 3,
		scores: [
			[B, 95],
			[C, 42],
			[A, 41]
		]
	}
];

const insertGame = db.prepare(
	'INSERT INTO game (id, room_name, played_at, map, elo_mode) VALUES (?, ?, ?, ?, ?)'
);
const insertScore = db.prepare(
	'INSERT INTO game_score (game_id, member_id, points, elo_delta, corporation) VALUES (?, ?, ?, ?, ?)'
);
const insertSnapshot = db.prepare(
	'INSERT INTO elo_snapshot (member_id, game_id, elo_before, elo_after) VALUES (?, ?, ?, ?)'
);

const ratings = { [A]: 1000, [B]: 1000, [C]: 1000 };

for (const g of games) {
	const gameId = crypto.randomUUID();
	const memberIds = g.scores.map((s) => s[0]);
	const vps = g.scores.map((s) => s[1]);
	const currentElos = memberIds.map((id) => ratings[id]);
	const newElos = elo(currentElos, vps, 'vp');

	insertGame.run(gameId, 'dev-room', daysAgo(g.day), pick(maps), 'vp');

	for (let i = 0; i < memberIds.length; i++) {
		const mid = memberIds[i];
		const newElo = Math.round(newElos[i]);
		const delta = newElo - ratings[mid];
		insertScore.run(gameId, mid, vps[i], delta, pick(corps));
		insertSnapshot.run(mid, gameId, ratings[mid], newElo);
		ratings[mid] = newElo;
	}
}

console.log(`Seeded:
  Room: dev-room (password: "password")
  Members: Alice, Bob, Charlie
  Games: ${games.length}
  Final elo — Alice: ${ratings[A]}, Bob: ${ratings[B]}, Charlie: ${ratings[C]}`);
