type Score = { gameId: string; memberId: string; points: number; corporation: string | null };

export type PlayerStat = {
	memberId: string;
	played: number;
	winRate: number; // 0–100, rounded
	favCorp: string | null; // most-played corp; null if no corps logged
	bestCorp: string | null; // corp with highest win rate (MIN_CORP_PLAYS); null if none qualify
};

const MIN_CORP_PLAYS = 2;

export function computePlayerStats(scores: Score[]): PlayerStat[] {
	// Build max points per game (joint-win rule, matches computeCorpStats)
	const gameMaxPoints = new Map<string, number>();
	for (const s of scores) {
		const cur = gameMaxPoints.get(s.gameId) ?? 0;
		if (s.points > cur) gameMaxPoints.set(s.gameId, s.points);
	}

	// Group scores by member
	const memberScores = new Map<string, Score[]>();
	for (const s of scores) {
		if (!memberScores.has(s.memberId)) memberScores.set(s.memberId, []);
		memberScores.get(s.memberId)!.push(s);
	}

	const result: PlayerStat[] = [];

	for (const [memberId, ms] of memberScores.entries()) {
		const played = ms.length;
		const wins = ms.filter((s) => s.points >= (gameMaxPoints.get(s.gameId) ?? 0)).length;
		const winRate = played > 0 ? Math.round((wins / played) * 100) : 0;

		// Favorite corp: most-played; tie-break alphabetical
		const corpPlays = new Map<string, number>();
		for (const s of ms) {
			if (!s.corporation) continue;
			corpPlays.set(s.corporation, (corpPlays.get(s.corporation) ?? 0) + 1);
		}
		let favCorp: string | null = null;
		let maxPlays = 0;
		for (const [corp, count] of corpPlays.entries()) {
			if (count > maxPlays || (count === maxPlays && favCorp !== null && corp < favCorp)) {
				favCorp = corp;
				maxPlays = count;
			}
		}

		// Best corp: highest win rate among corps with >= MIN_CORP_PLAYS; tie-break alphabetical
		const corpWins = new Map<string, number>();
		for (const s of ms) {
			if (!s.corporation) continue;
			const isWin = s.points >= (gameMaxPoints.get(s.gameId) ?? 0) ? 1 : 0;
			corpWins.set(s.corporation, (corpWins.get(s.corporation) ?? 0) + isWin);
		}
		let bestCorp: string | null = null;
		let bestRate = -1;
		for (const [corp, plays] of corpPlays.entries()) {
			if (plays < MIN_CORP_PLAYS) continue;
			const rate = (corpWins.get(corp) ?? 0) / plays;
			if (rate > bestRate || (rate === bestRate && bestCorp !== null && corp < bestCorp)) {
				bestCorp = corp;
				bestRate = rate;
			}
		}

		result.push({ memberId, played, winRate, favCorp, bestCorp });
	}

	return result;
}
