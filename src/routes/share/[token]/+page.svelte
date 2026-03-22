<script lang="ts">
	import type { PageData } from "./$types";
	import EloChart from "$lib/components/EloChart.svelte";

	let { data }: { data: PageData } = $props();

	let ranked = $derived([...data.members].sort((a, b) => b.elo - a.elo));
	let openRows = $state(new Set<string>());
	function toggleRow(id: string) {
		const next = new Set(openRows);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		openRows = next;
	}
</script>

<h1 class="page-title">{data.roomName.toUpperCase()}</h1>

<!-- Leaderboard -->
<section class="section">
	<h2 class="section-heading">LEADERBOARD</h2>
	<ol class="leaderboard">
		{#each ranked as member, i (member.id)}
			{@const stat = data.playerStats.find((p) => p.memberId === member.id)}
			<li class="lb-row">
				<button class="lb-main" onclick={() => toggleRow(member.id)}>
					<span class="lb-rank" class:leader={i === 0}>{i + 1}</span>
					<div class="avatar" class:leader={i === 0}>{member.displayName[0].toUpperCase()}</div>
					<span class="lb-name">{member.displayName}</span>
					<span class="lb-elo" class:leader={i === 0}>{member.elo}</span>
					<span class="lb-chevron">{openRows.has(member.id) ? "▲" : "▼"}</span>
				</button>
				{#if openRows.has(member.id) && stat}
					<div class="lb-detail">
						<span class="lb-stat"><span class="lb-stat-val">{stat.played}</span> GAMES</span>
						<span class="lb-stat"><span class="lb-stat-val">{stat.winRate}%</span> WIN</span>
						{#if stat.favCorp}
							<span class="lb-stat"><span class="lb-stat-label">FAV</span> {stat.favCorp}</span>
						{/if}
						{#if stat.bestCorp}
							<span class="lb-stat"><span class="lb-stat-label">BEST</span> {stat.bestCorp}</span>
						{/if}
					</div>
				{/if}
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
			<tr class="corp-thead-row">
				<th class="corp-th corp-name-col">CORP</th>
				<th class="corp-th">PLAYED</th>
				<th class="corp-th">WIN%</th>
				<th class="corp-th">AVG VP</th>
				<th class="corp-th">AVG ELO</th>
			</tr>
		</thead>
		<tbody>
			{#each data.corpStats as row, i (row.corp)}
				<tr class="corp-row" class:even={i % 2 === 1}>
					<td class="corp-name">{row.corp}</td>
					<td class="corp-cell">{row.played}</td>
					<td class="corp-cell corp-winrate">{row.adjustedWinRate}%</td>
					<td class="corp-cell">{row.avgScore}</td>
					<td class="corp-cell" class:pos={row.avgEloDelta > 0} class:neg={row.avgEloDelta < 0}>{row.avgEloDelta > 0 ? '+' : ''}{row.avgEloDelta}</td>
				</tr>
			{/each}
		</tbody>
	</table>
	{#if data.totalCorps > 3}
		<a href={`/share/${data.token}/corps`} class="show-more-link">ALL CORPS →</a>
	{/if}
</section>
{/if}

<!-- Map analytics -->
{#if data.mapStats.length > 0}
<section class="section">
	<h2 class="section-heading">MAPS</h2>
	<table class="corp-table">
		<thead>
			<tr class="corp-thead-row">
				<th class="corp-th corp-name-col">MAP</th>
				<th class="corp-th">PLAYED</th>
				<th class="corp-th">TOP PLAYER</th>
				<th class="corp-th">TOP CORP</th>
			</tr>
		</thead>
		<tbody>
			{#each data.mapStats as row, i (row.map)}
				<tr class="corp-row" class:even={i % 2 === 1}>
					<td class="corp-name">{row.map}</td>
					<td class="corp-cell">{row.played}</td>
					<td class="corp-cell">{row.topPlayer ?? "—"}</td>
					<td class="corp-cell">{row.topCorp ?? "—"}</td>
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
	{#if data.totalGames > 5}
		<a href={`/share/${data.token}/history`} class="show-more-link">ALL GAMES →</a>
	{/if}
</section>
{/if}

<style>
	.page-title {
		font-weight: 700;
		color: var(--color-text);
		font-size: 1.5rem;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		margin-bottom: 2rem;
	}
	.section {
		margin-bottom: 2rem;
	}
	.leaderboard {
		display: grid;
		gap: 0.25rem;
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.lb-row:nth-child(odd) { background: var(--color-surface-med); }
	.lb-row:nth-child(even) { background: var(--color-surface-low); }
	.lb-main {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		width: 100%;
		background: none;
		border: none;
		cursor: pointer;
		padding: 0.75rem 0.75rem;
		text-align: left;
		color: inherit;
	}
	@media (min-width: 640px) {
		.lb-main { gap: 0.75rem; padding: 0.75rem 1rem; }
	}
	.lb-chevron {
		font-size: 0.5rem;
		color: var(--color-text-muted);
		padding-left: 0.375rem;
		flex-shrink: 0;
	}
	.lb-detail {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		padding: 0.5rem 0.75rem 0.625rem 3.5rem;
		background: var(--color-surface-high);
		font-size: 0.65rem;
		color: var(--color-text-muted);
		letter-spacing: 0.05em;
	}
	.lb-stat-val {
		font-weight: 700;
		color: var(--color-text);
	}
	.lb-stat-label {
		color: var(--color-text-muted);
	}
	.lb-rank {
		font-weight: 700;
		font-size: 0.75rem;
		color: var(--color-text-muted);
		width: 1.5rem;
		flex-shrink: 0;
	}
	.lb-rank.leader { color: var(--color-primary); }
	.lb-elo {
		font-weight: 700;
		font-size: 0.75rem;
		color: var(--color-text-muted);
		letter-spacing: 0.08em;
		margin-left: auto;
	}
	.lb-elo.leader {
		font-size: 1rem;
		color: var(--color-primary);
	}
	.avatar {
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		background: var(--color-surface-high);
		color: var(--color-text-muted);
		display: flex;
		align-items: center;
		justify-content: center;
		font-weight: 700;
		font-size: 0.75rem;
		flex-shrink: 0;
	}
	.avatar.leader {
		background: var(--color-primary);
		color: var(--color-text-on-primary);
	}
	.lb-name {
		color: var(--color-text);
		font-size: 0.875rem;
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.history-grid {
		display: grid;
		gap: 0.5rem;
	}
	.history-card {
		background: var(--color-surface-med);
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
		font-weight: 600;
		color: var(--color-text-muted);
		font-size: 0.7rem;
		letter-spacing: 0.05em;
	}
	.history-map {
		color: var(--color-primary);
		font-weight: 600;
		font-size: 0.65rem;
		letter-spacing: 0.08em;
		margin-left: auto;
		text-transform: uppercase;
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
		color: var(--color-text-muted);
		font-weight: 700;
		font-size: 0.7rem;
		width: 1.25rem;
		flex-shrink: 0;
	}
	.rank.winner { color: var(--color-primary); }
	.score-name {
		color: var(--color-text);
		font-size: 0.8rem;
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.score-corp {
		display: block;
		color: var(--color-text-muted);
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
		font-weight: 700;
		color: var(--color-text);
		font-size: 0.75rem;
	}
	.score-elo {
		color: var(--color-text-muted);
		font-weight: 600;
		font-size: 0.6rem;
		letter-spacing: 0.05em;
		min-width: 2rem;
		text-align: right;
	}
	.score-elo.pos { color: var(--color-pos-elo); }
	.score-elo.neg { color: var(--color-neg-elo); }
	.corp-table {
		width: 100%;
		border-collapse: collapse;
	}
	.corp-thead-row {
		background: var(--color-surface-high);
	}
	.corp-th {
		font-weight: 700;
		font-size: 0.6rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--color-text-muted);
		text-align: right;
		padding: 0.5rem;
	}
	.corp-th.corp-name-col { text-align: left; }
	.corp-row {
		background: var(--color-surface-med);
	}
	.corp-row.even {
		background: var(--color-surface-low);
	}
	.corp-name {
		color: var(--color-text);
		font-size: 0.8rem;
		padding: 0.5rem;
	}
	.corp-cell {
		font-weight: 600;
		color: var(--color-text-muted);
		font-size: 0.7rem;
		padding: 0.5rem;
		text-align: right;
	}
	.corp-winrate { color: var(--color-primary); }
	.corp-cell.pos { color: var(--color-pos-elo); }
	.corp-cell.neg { color: var(--color-neg-elo); }
	.show-more-link {
		display: inline-block;
		margin-top: 0.75rem;
		color: var(--color-primary);
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-decoration: none;
		transition: opacity 0.15s;
	}
	.show-more-link:hover {
		opacity: 0.75;
	}
</style>
