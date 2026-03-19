type Score = { gameId: string; memberId: string; points: number; corporation: string | null };
type Game = { id: string; map: string | null };
type Member = { id: string; displayName: string };

export type MapStat = {
	map: string;
	played: number;
	topPlayer: string | null; // displayName of player with most wins on this map
	topCorp: string | null; // corp with most wins on this map
};

export function computeMapStats(games: Game[], scores: Score[], members: Member[]): MapStat[] {
	// Build gameId → map (only non-null maps)
	const gameIdToMap = new Map<string, string>();
	for (const g of games) {
		if (g.map) gameIdToMap.set(g.id, g.map);
	}
	if (gameIdToMap.size === 0) return [];

	// Build max points per game (joint-win rule)
	const gameMaxPoints = new Map<string, number>();
	for (const s of scores) {
		if (!gameIdToMap.has(s.gameId)) continue;
		const cur = gameMaxPoints.get(s.gameId) ?? 0;
		if (s.points > cur) gameMaxPoints.set(s.gameId, s.points);
	}

	const memberById = new Map(members.map((m) => [m.id, m.displayName]));

	// Per-map accumulators
	const mapPlayed = new Map<string, Set<string>>(); // map → Set<gameId>
	const mapPlayerWins = new Map<string, Map<string, number>>(); // map → memberId → wins
	const mapCorpWins = new Map<string, Map<string, number>>(); // map → corp → wins

	for (const s of scores) {
		const map = gameIdToMap.get(s.gameId);
		if (!map) continue;

		// Track played games
		if (!mapPlayed.has(map)) mapPlayed.set(map, new Set());
		mapPlayed.get(map)!.add(s.gameId);

		const isWin = s.points >= (gameMaxPoints.get(s.gameId) ?? 0);
		if (!isWin) continue;

		// Player wins
		if (!mapPlayerWins.has(map)) mapPlayerWins.set(map, new Map());
		const pw = mapPlayerWins.get(map)!;
		pw.set(s.memberId, (pw.get(s.memberId) ?? 0) + 1);

		// Corp wins
		if (s.corporation) {
			if (!mapCorpWins.has(map)) mapCorpWins.set(map, new Map());
			const cw = mapCorpWins.get(map)!;
			cw.set(s.corporation, (cw.get(s.corporation) ?? 0) + 1);
		}
	}

	const result: MapStat[] = [];

	for (const [map, gameIds] of mapPlayed.entries()) {
		const played = gameIds.size;

		// Top player: most wins, tie-break alphabetical by displayName
		let topPlayer: string | null = null;
		let maxPlayerWins = 0;
		for (const [memberId, wins] of (mapPlayerWins.get(map) ?? new Map()).entries()) {
			const name = memberById.get(memberId) ?? memberId;
			if (
				wins > maxPlayerWins ||
				(wins === maxPlayerWins && topPlayer !== null && name < topPlayer)
			) {
				topPlayer = name;
				maxPlayerWins = wins;
			}
		}

		// Top corp: most wins, tie-break alphabetical
		let topCorp: string | null = null;
		let maxCorpWins = 0;
		for (const [corp, wins] of (mapCorpWins.get(map) ?? new Map()).entries()) {
			if (wins > maxCorpWins || (wins === maxCorpWins && topCorp !== null && corp < topCorp)) {
				topCorp = corp;
				maxCorpWins = wins;
			}
		}

		result.push({ map, played, topPlayer, topCorp });
	}

	return result.sort((a, b) => b.played - a.played || a.map.localeCompare(b.map));
}
