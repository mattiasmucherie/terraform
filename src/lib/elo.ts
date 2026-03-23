export const elo = (players: number[], VP: number[], mode: "vp" | "position" = "vp") => {
  const amountOfPlayers = players.length;

  let scores: number[];
  if (mode === "position") {
    const sorted = VP.map((vp, i) => ({ i, vp })).sort((a, b) => b.vp - a.vp);
    const rankPoints = new Array(amountOfPlayers).fill(0);
    sorted.forEach(({ i }, rank) => {
      rankPoints[i] = amountOfPlayers - 1 - rank;
    });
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
