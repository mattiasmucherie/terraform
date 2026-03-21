type Score = { gameId: string; points: number; eloDelta: number; corporation: string | null };

export type CorpStat = {
	corp: string;
	played: number;
	winRate: number;
	adjustedWinRate: number;
	avgScore: number;
	avgEloDelta: number;
};

const MIN_PLAYS = 2;

export function computeCorpStats(scores: Score[]): CorpStat[] {
	const gameMaxPoints = new Map<string, number>();
	for (const s of scores) {
		const cur = gameMaxPoints.get(s.gameId) ?? 0;
		if (s.points > cur) gameMaxPoints.set(s.gameId, s.points);
	}

	const corpMap = new Map<string, { played: number; wins: number; totalPoints: number; totalEloDelta: number }>();
	for (const s of scores) {
		if (!s.corporation) continue;
		if (!corpMap.has(s.corporation)) corpMap.set(s.corporation, { played: 0, wins: 0, totalPoints: 0, totalEloDelta: 0 });
		const e = corpMap.get(s.corporation)!;
		e.played++;
		e.totalPoints += s.points;
		e.totalEloDelta += s.eloDelta;
		if (s.points >= (gameMaxPoints.get(s.gameId) ?? 0)) e.wins++;
	}

	const candidates = [...corpMap.entries()].filter(([, v]) => v.played >= MIN_PLAYS);

	if (candidates.length === 0) return [];

	const M = candidates.reduce((acc, [, v]) => acc + v.wins / v.played, 0) / candidates.length;
	const C = candidates.reduce((acc, [, v]) => acc + v.played, 0) / candidates.length;

	return candidates
		.map(([corp, v]) => {
			const rawWinRate = v.wins / v.played;
			return {
				corp,
				played: v.played,
				winRate: Math.round(rawWinRate * 100),
				adjustedWinRate: Math.round(((C * M + v.played * rawWinRate) / (C + v.played)) * 100),
				avgScore: Math.round(v.totalPoints / v.played),
				avgEloDelta: Math.round(v.totalEloDelta / v.played),
			};
		})
		.sort((a, b) => b.adjustedWinRate - a.adjustedWinRate);
}
