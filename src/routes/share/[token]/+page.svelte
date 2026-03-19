<script lang="ts">
	import type { PageData } from "./$types";
	import EloChart from "$lib/components/EloChart.svelte";

	let { data }: { data: PageData } = $props();

	let ranked = $derived([...data.members].sort((a, b) => b.elo - a.elo));
</script>

<h1 class="page-title">{data.roomName.toUpperCase()}</h1>

<!-- Leaderboard -->
<section class="section">
	<h2 class="section-heading">LEADERBOARD</h2>
	<ol class="leaderboard">
		{#each ranked as member, i (member.id)}
			<li class="lb-row">
				<span class="lb-rank" class:leader={i === 0}>{i + 1}</span>
				<div class="avatar" class:leader={i === 0}>{member.displayName[0].toUpperCase()}</div>
				<span class="lb-name">{member.displayName}</span>
				<span class="lb-elo" class:leader={i === 0}>{member.elo}</span>
			</li>
		{/each}
	</ol>
</section>

<!-- ELO History -->
{#if data.chartData.length > 0}
<section class="section">
	<h2 class="section-heading">ELO HISTORY</h2>
	<EloChart chartData={data.chartData} />
</section>
{/if}

<!-- Corp analytics -->
{#if data.corpStats.length > 0}
<section class="section">
	<h2 class="section-heading">CORPORATIONS</h2>
	<table class="corp-table">
		<thead>
			<tr>
				<th class="corp-th corp-name-col">CORP</th>
				<th class="corp-th">PLAYED</th>
				<th class="corp-th">WIN%</th>
				<th class="corp-th">AVG VP</th>
				<th class="corp-th">AVG ELO</th>
			</tr>
		</thead>
		<tbody>
			{#each data.corpStats as row (row.corp)}
				<tr class="corp-row">
					<td class="corp-name">{row.corp}</td>
					<td class="corp-cell">{row.played}</td>
					<td class="corp-cell corp-winrate">{row.winRate}%</td>
					<td class="corp-cell">{row.avgScore}</td>
					<td class="corp-cell" class:pos={row.avgEloDelta > 0} class:neg={row.avgEloDelta < 0}>{row.avgEloDelta > 0 ? '+' : ''}{row.avgEloDelta}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</section>
{/if}

<!-- Game history -->
{#if data.games.length > 0}
<section class="section">
	<h2 class="section-heading">HISTORY</h2>
	<div class="history-grid">
		{#each data.games as g (g.id)}
			<article class="history-card">
				<div class="history-header">
					<div class="history-date">
						{new Date(g.playedAt).toLocaleString("sv-SE", { dateStyle: "short" })}
					</div>
					{#if g.map}
						<div class="history-map">{g.map}</div>
					{/if}
				</div>
				<div class="scores-grid">
					{#each g.scores as score, j (score.memberId)}
						<div class="score-row">
							<span class="rank" class:winner={j === 0}>{j + 1}.</span>
							<span class="score-name">
								{score.name}
								{#if score.corporation}
									<span class="score-corp">{score.corporation}</span>
								{/if}
							</span>
							<span class="score-values">
								<span class="score-pts">{score.points}</span>
								<span class="score-elo" class:pos={score.eloDelta > 0} class:neg={score.eloDelta < 0}>
									{score.eloDelta > 0 ? "+" : ""}{score.eloDelta}
								</span>
							</span>
						</div>
					{/each}
				</div>
			</article>
		{/each}
	</div>
</section>
{/if}

<style>
	.page-title {
		font-family: Orbitron, sans-serif;
		color: var(--tm-text);
		font-size: 1.5rem;
		letter-spacing: 0.05em;
		margin-bottom: 2rem;
	}
	.section {
		margin-bottom: 2rem;
	}
	.leaderboard {
		display: grid;
		gap: 0.5rem;
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.lb-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		background: var(--tm-surface);
		border: 1px solid var(--tm-border);
		padding: 0.75rem 0.75rem;
	}
	@media (min-width: 640px) {
		.lb-row { gap: 0.75rem; padding: 0.75rem 1rem; }
	}
	.lb-rank {
		font-family: Orbitron, sans-serif;
		font-size: 0.75rem;
		color: var(--tm-muted);
		width: 1.5rem;
		flex-shrink: 0;
	}
	.lb-rank.leader {
		color: var(--tm-orange);
	}
	.lb-elo {
		font-family: Orbitron, sans-serif;
		font-size: 0.75rem;
		color: var(--tm-muted);
		letter-spacing: 0.08em;
		margin-left: auto;
	}
	.lb-elo.leader {
		font-size: 1rem;
		color: var(--tm-orange);
	}
	.avatar {
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		background: var(--tm-surface);
		border: 1px solid var(--tm-border);
		color: var(--tm-muted);
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: Orbitron, sans-serif;
		font-size: 0.75rem;
		font-weight: 700;
		flex-shrink: 0;
	}
	.avatar.leader {
		background: var(--tm-orange);
		border-color: var(--tm-orange);
		color: #000;
	}
	.lb-name {
		color: var(--tm-text);
		font-size: 0.875rem;
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.history-grid {
		display: grid;
		gap: 0.75rem;
	}
	.history-card {
		background: var(--tm-surface);
		border: 1px solid var(--tm-border);
		padding: 0.75rem;
	}
	@media (min-width: 640px) {
		.history-card { padding: 1rem; }
	}
	.history-header {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 0.75rem;
	}
	.history-date {
		font-family: Orbitron, sans-serif;
		color: var(--tm-muted);
		font-size: 0.7rem;
		letter-spacing: 0.05em;
	}
	.history-map {
		color: var(--tm-orange);
		font-family: Orbitron, sans-serif;
		font-size: 0.65rem;
		letter-spacing: 0.08em;
		margin-left: auto;
	}
	.scores-grid {
		display: grid;
		gap: 0.375rem;
	}
	.score-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.rank {
		color: var(--tm-muted);
		font-family: Orbitron, sans-serif;
		font-size: 0.7rem;
		width: 1.25rem;
		flex-shrink: 0;
	}
	.rank.winner {
		color: var(--tm-orange);
	}
	.score-name {
		color: var(--tm-text);
		font-size: 0.8rem;
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.score-corp {
		display: block;
		color: var(--tm-muted);
		font-size: 0.65rem;
	}
	@media (min-width: 640px) {
		.score-name { font-size: 0.875rem; white-space: normal; }
		.score-corp { display: inline; margin-left: 0.25rem; }
	}
	.score-values {
		display: flex;
		align-items: center;
		gap: 0.375rem;
		flex-shrink: 0;
	}
	.score-pts {
		font-family: Orbitron, sans-serif;
		color: var(--tm-text);
		font-size: 0.75rem;
	}
	.score-elo {
		color: var(--tm-muted);
		font-family: Orbitron, sans-serif;
		font-size: 0.6rem;
		letter-spacing: 0.05em;
		min-width: 2rem;
		text-align: right;
	}
	.score-elo.pos { color: var(--tm-orange); }
	.score-elo.neg { color: #a04040; }
	.corp-table {
		width: 100%;
		border-collapse: collapse;
	}
	.corp-th {
		font-family: Orbitron, sans-serif;
		font-size: 0.6rem;
		letter-spacing: 0.08em;
		color: var(--tm-muted);
		text-align: right;
		padding: 0.375rem 0.5rem;
		border-bottom: 1px solid var(--tm-border);
	}
	.corp-th.corp-name-col { text-align: left; }
	.corp-row {
		background: var(--tm-surface);
		border-bottom: 1px solid var(--tm-border);
	}
	.corp-name {
		color: var(--tm-text);
		font-size: 0.8rem;
		padding: 0.5rem;
	}
	.corp-cell {
		font-family: Orbitron, sans-serif;
		color: var(--tm-muted);
		font-size: 0.7rem;
		padding: 0.5rem;
		text-align: right;
	}
	.corp-winrate {
		color: var(--tm-orange);
	}
	.corp-cell.pos { color: var(--tm-orange); }
	.corp-cell.neg { color: #a04040; }
</style>
