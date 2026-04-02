type FormSlot = "W" | "L" | "·";

type GameForBadge = {
	scores: { memberId: string; points: number; megaCredits: number | null }[];
};

// Returns a map of memberId → 5-slot form sequence (oldest first, left-padded with ·).
// Win = strict rank 1 by VP then MC. Full VP+MC tie → all participants get L.
// 1-player games are skipped (non-competitive).
export function computeFormBadges(
	games: GameForBadge[], // desc order (most-recent first)
): Map<string, FormSlot[]> {
	// Per-member list of results in most-recent-first order (up to 5)
	const recentResults = new Map<string, FormSlot[]>();

	for (const game of games) {
		if (game.scores.length < 2) continue;

		// scores are already sorted desc VP, desc MC — scores[0] is rank 1
		const top = game.scores[0];
		const second = game.scores[1];

		const topVP = top.points;
		const topMC = top.megaCredits ?? 0;
		const secondVP = second.points;
		const secondMC = second.megaCredits ?? 0;

		// Strict rank 1: top must be strictly above second on VP, or same VP but strictly more MC
		const hasStrictWinner = topVP > secondVP || (topVP === secondVP && topMC > secondMC);
		const winnerId = hasStrictWinner ? top.memberId : null;

		for (const score of game.scores) {
			const list = recentResults.get(score.memberId) ?? [];
			if (list.length >= 5) continue; // already have 5 — no need to look further back

			list.push(score.memberId === winnerId ? "W" : "L");
			recentResults.set(score.memberId, list);
		}
	}

	const result = new Map<string, FormSlot[]>();
	for (const [memberId, slots] of recentResults) {
		// slots are most-recent-first; reverse to chronological, then left-pad
		const chronological = slots.reverse();
		const padded: FormSlot[] = Array(5 - chronological.length).fill("·" as FormSlot);
		result.set(memberId, [...padded, ...chronological]);
	}

	return result;
}
