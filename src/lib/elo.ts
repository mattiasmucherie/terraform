export const elo = (
  players: number[],
  VP: number[],
  mode: "vp" | "position" = "vp",
  megaCredits?: (number | null)[],
) => {
  const amountOfPlayers = players.length;

  let scores: number[];
  if (mode === "position") {
    // Sort by VP desc, then MC desc for tiebreaking
    const sorted = VP.map((vp, i) => ({
      i,
      vp,
      mc: megaCredits?.[i] ?? null,
    })).sort((a, b) => {
      if (b.vp !== a.vp) return b.vp - a.vp;
      // Same VP: use MC if both have it
      if (a.mc !== null && b.mc !== null) return b.mc - a.mc;
      // If MC missing for either, treat as tied (same rank)
      return 0;
    });

    // Assign rank points, handling ties (shared rank = average points)
    const rankPoints = new Array(amountOfPlayers).fill(0);
    let pos = 0;
    while (pos < sorted.length) {
      // Find the tie group: consecutive entries with same VP and no MC tiebreaker
      let end = pos + 1;
      while (end < sorted.length && sorted[end].vp === sorted[pos].vp) {
        const canBreakTie = sorted[end].mc !== null && sorted[pos].mc !== null;
        if (canBreakTie) break;
        end++;
      }
      // All entries from pos..end-1 share the same rank
      const tiedCount = end - pos;
      const totalPoints = Array.from({ length: tiedCount }, (_, k) => amountOfPlayers - 1 - (pos + k))
        .reduce((a, b) => a + b, 0);
      const avgPoints = totalPoints / tiedCount;
      for (let k = pos; k < end; k++) {
        rankPoints[sorted[k].i] = avgPoints;
      }
      pos = end;
    }

    const sumRank = rankPoints.reduce((a: number, b: number) => a + b, 0);
    scores = rankPoints.map((rp: number) => (sumRank === 0 ? 1 / amountOfPlayers : rp / sumRank));
  } else {
    const minVP = Math.min(...VP);
    const sumForScores = VP.reduce((acc, curr) => acc + curr - minVP, 0);
    scores = VP.map((v) => {
      const score = (v - minVP) / sumForScores;
      return isNaN(score) ? 1 / amountOfPlayers : score;
    });
  }

  const expected = players.map((_p, i) => {
    const sumPart = players.reduce((prev, acc, ri) => {
      if (ri === i) return prev;
      return prev + 1 / (1 + Math.pow(10, (acc - players[i]) / 400));
    }, 0);
    return sumPart / ((amountOfPlayers * (amountOfPlayers - 1)) / 2);
  });

  return players.map(
    (p, i) => p + 32 * (amountOfPlayers - 1) * (scores[i] - expected[i]),
  );
};
