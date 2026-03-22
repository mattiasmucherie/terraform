<script lang="ts">
	import type { PageData } from "./$types";
	import { resolve } from "$app/paths";

	let { data }: { data: PageData } = $props();
</script>

<div class="page-nav">
	<a href={resolve(`/rooms/${data.room.id}`)} class="back-link">← {data.room.name.toUpperCase()}</a>
</div>

<h1 class="page-title">ALL GAMES</h1>

{#if data.games.length > 0}
	<div class="history-grid">
		{#each data.games as g (g.id)}
			<div class="history-card">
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
								<span
									class="score-elo"
									class:pos={score.eloDelta > 0}
									class:neg={score.eloDelta < 0}
								>
									{score.eloDelta > 0 ? "+" : ""}{score.eloDelta}
								</span>
							</span>
						</div>
					{/each}
				</div>
			</div>
		{/each}
	</div>
{:else}
	<p class="empty">No games yet.</p>
{/if}

<style>
	.page-nav {
		margin-bottom: 0.5rem;
	}
	.page-title {
		font-weight: 700;
		color: var(--color-text);
		font-size: 1.5rem;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		margin-bottom: 1.5rem;
	}
	.empty {
		color: var(--color-text-muted);
		font-size: 0.85rem;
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
</style>
