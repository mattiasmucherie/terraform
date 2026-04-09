type Score = {
	gameId: string;
	memberId: string;
	memberName?: string;
	points: number;
	eloDelta: number;
	corporation: string | null;
};

export type CorpStat = {
	corp: string;
	played: number;
	winRate: number;
	adjustedWinRate: number;
	avgScore: number;
	avgEloDelta: number;
	topPlayer: string | null;
};

const MIN_PLAYS = 2;

export function computeCorpStats(scores: Score[]): CorpStat[] {
	const gameMaxPoints = new Map<string, number>();
	for (const s of scores) {
		const cur = gameMaxPoints.get(s.gameId) ?? 0;
		if (s.points > cur) gameMaxPoints.set(s.gameId, s.points);
	}

	const corpMap = new Map<
		string,
		{
			played: number;
			wins: number;
			totalPoints: number;
			totalEloDelta: number;
			playerWins: Map<string, { wins: number; played: number; name: string }>;
		}
	>();
	for (const s of scores) {
		if (!s.corporation) continue;
		if (!corpMap.has(s.corporation))
			corpMap.set(s.corporation, {
				played: 0,
				wins: 0,
				totalPoints: 0,
				totalEloDelta: 0,
				playerWins: new Map()
			});
		const e = corpMap.get(s.corporation)!;
		e.played++;
		e.totalPoints += s.points;
		e.totalEloDelta += s.eloDelta;
		const isWin = s.points >= (gameMaxPoints.get(s.gameId) ?? 0);
		if (isWin) e.wins++;
		const pw = e.playerWins.get(s.memberId) ?? {
			wins: 0,
			played: 0,
			name: s.memberName ?? s.memberId
		};
		pw.played++;
		if (isWin) pw.wins++;
		e.playerWins.set(s.memberId, pw);
	}

	const candidates = [...corpMap.entries()].filter(([, v]) => v.played >= MIN_PLAYS);

	if (candidates.length === 0) return [];

	const M = candidates.reduce((acc, [, v]) => acc + v.wins / v.played, 0) / candidates.length;
	const C = candidates.reduce((acc, [, v]) => acc + v.played, 0) / candidates.length;

	return candidates
		.map(([corp, v]) => {
			const rawWinRate = v.wins / v.played;
			let topPlayer: string | null = null;
			let bestWins = -1;
			let bestPlayed = -1;
			for (const [, pw] of v.playerWins) {
				if (
					pw.wins > bestWins ||
					(pw.wins === bestWins && pw.played > bestPlayed) ||
					(pw.wins === bestWins && pw.played === bestPlayed && pw.name < (topPlayer ?? ''))
				) {
					topPlayer = pw.name;
					bestWins = pw.wins;
					bestPlayed = pw.played;
				}
			}
			return {
				corp,
				played: v.played,
				winRate: Math.round(rawWinRate * 100),
				adjustedWinRate: Math.round(((C * M + v.played * rawWinRate) / (C + v.played)) * 100),
				avgScore: Math.round(v.totalPoints / v.played),
				avgEloDelta: Math.round(v.totalEloDelta / v.played),
				topPlayer: bestWins > 0 ? topPlayer : null
			};
		})
		.sort((a, b) => b.adjustedWinRate - a.adjustedWinRate);
}
