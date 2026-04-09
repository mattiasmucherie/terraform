import { db } from '$lib/server/db';
import { game, gameScore, eloSnapshot } from '$lib/server/db/schema';
import { eq, asc, inArray, sql } from 'drizzle-orm';
import { elo } from '$lib/elo';

type Tx = typeof db;

/**
 * Returns current ELO per member for a room.
 * Members with no games default to 1000.
 * Ordered by canonical game order (playedAt ASC, id ASC) — last entry per member wins.
 */
export async function deriveCurrentElos(roomName: string): Promise<Map<string, number>> {
	const rows = await db
		.select({
			memberId: eloSnapshot.memberId,
			eloAfter: eloSnapshot.eloAfter
		})
		.from(eloSnapshot)
		.innerJoin(game, eq(game.id, eloSnapshot.gameId))
		.where(eq(game.roomName, roomName))
		.orderBy(asc(game.playedAt), asc(game.id));

	const current = new Map<string, number>();
	for (const row of rows) {
		current.set(row.memberId, row.eloAfter);
	}
	return current;
}

/**
 * Returns both current ELO per member and full snapshot history for a room
 * in a single query — used by the room overview page to avoid a double read.
 */
export async function deriveEloData(roomName: string): Promise<{
	currentElos: Map<string, number>;
	rawSnapshots: { memberId: string; eloAfter: number; gameId: string }[];
}> {
	const rows = await db
		.select({
			memberId: eloSnapshot.memberId,
			eloAfter: eloSnapshot.eloAfter,
			gameId: game.id
		})
		.from(eloSnapshot)
		.innerJoin(game, eq(game.id, eloSnapshot.gameId))
		.where(eq(game.roomName, roomName))
		.orderBy(asc(game.playedAt), asc(game.id));

	const currentElos = new Map<string, number>();
	for (const row of rows) {
		currentElos.set(row.memberId, row.eloAfter);
	}
	return { currentElos, rawSnapshots: rows };
}

/**
 * Replays ELO from a given game forward (inclusive), updating
 * eloSnapshot.eloBefore, eloSnapshot.eloAfter, and gameScore.eloDelta.
 *
 * Must be called inside a db.transaction().
 * Uses game.eloMode per game (NOT the room's current mode) — R7.
 * Members not in a given game carry their ELO unchanged through that game.
 */
export function replayEloFrom(tx: Tx, roomName: string, fromGameId: string): void {
	// 1. All games for room in canonical order
	const games = tx
		.select({ id: game.id, eloMode: game.eloMode })
		.from(game)
		.where(eq(game.roomName, roomName))
		.orderBy(asc(game.playedAt), asc(game.id))
		.all();

	const startIndex = games.findIndex((g) => g.id === fromGameId);
	if (startIndex === -1) return;

	// 2. Initial ELO state: walk all snapshots before startIndex, last entry per member wins
	const currentElos = new Map<string, number>();
	if (startIndex > 0) {
		const priorIds = games.slice(0, startIndex).map((g) => g.id);
		const priorSnaps = tx
			.select({
				memberId: eloSnapshot.memberId,
				eloAfter: eloSnapshot.eloAfter,
				gameId: eloSnapshot.gameId
			})
			.from(eloSnapshot)
			.where(inArray(eloSnapshot.gameId, priorIds))
			.all();

		// Preserve canonical order: iterate games in order, apply snapshots
		const snapsByGame = new Map<string, { memberId: string; eloAfter: number }[]>();
		for (const snap of priorSnaps) {
			if (!snapsByGame.has(snap.gameId)) snapsByGame.set(snap.gameId, []);
			snapsByGame.get(snap.gameId)!.push(snap);
		}
		for (const g of games.slice(0, startIndex)) {
			for (const snap of snapsByGame.get(g.id) ?? []) {
				currentElos.set(snap.memberId, snap.eloAfter);
			}
		}
	}

	// 3. Batch-fetch all scores for games to replay
	const replayGames = games.slice(startIndex);
	const replayIds = replayGames.map((g) => g.id);

	const allScores =
		replayIds.length > 0
			? tx
					.select({
						gameId: gameScore.gameId,
						memberId: gameScore.memberId,
						points: gameScore.points,
						megaCredits: gameScore.megaCredits
					})
					.from(gameScore)
					.where(inArray(gameScore.gameId, replayIds))
					.all()
			: [];

	const scoresByGame = new Map<
		string,
		{ memberId: string; points: number; megaCredits: number | null }[]
	>();
	for (const score of allScores) {
		if (!scoresByGame.has(score.gameId)) scoresByGame.set(score.gameId, []);
		scoresByGame.get(score.gameId)!.push(score);
	}

	// 4. Replay each game — compute ELOs sequentially, collect rows to write
	const snapshotRows: { memberId: string; gameId: string; eloBefore: number; eloAfter: number }[] =
		[];
	const scoreRows: { gameId: string; memberId: string; points: number; eloDelta: number }[] = [];

	for (const g of replayGames) {
		const scores = scoresByGame.get(g.id) ?? [];
		if (scores.length === 0) continue;

		const memberIds = scores.map((s) => s.memberId);
		const inputElos = memberIds.map((id) => currentElos.get(id) ?? 1000);
		const vps = scores.map((s) => s.points);
		const mcs = scores.map((s) => s.megaCredits);
		const mode = g.eloMode === 'position' ? 'position' : 'vp';

		const newElos = elo(inputElos, vps, mode, mcs);

		for (let i = 0; i < memberIds.length; i++) {
			const memberId = memberIds[i];
			const eloBefore = inputElos[i];
			const eloAfter = Math.round(newElos[i]);

			snapshotRows.push({ memberId, gameId: g.id, eloBefore, eloAfter });
			scoreRows.push({
				gameId: g.id,
				memberId,
				points: scores[i].points,
				eloDelta: eloAfter - eloBefore
			});

			currentElos.set(memberId, eloAfter);
		}
	}

	// 5. Bulk write — 2 statements total regardless of replay range size
	if (snapshotRows.length > 0) {
		tx.insert(eloSnapshot)
			.values(snapshotRows)
			.onConflictDoUpdate({
				target: [eloSnapshot.memberId, eloSnapshot.gameId],
				set: {
					eloBefore: sql`excluded.elo_before`,
					eloAfter: sql`excluded.elo_after`
				}
			})
			.run();
	}

	if (scoreRows.length > 0) {
		tx.insert(gameScore)
			.values(scoreRows)
			.onConflictDoUpdate({
				target: [gameScore.gameId, gameScore.memberId],
				set: { eloDelta: sql`excluded.elo_delta` }
			})
			.run();
	}
}
