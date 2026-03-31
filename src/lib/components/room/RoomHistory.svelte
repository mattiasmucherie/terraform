<script lang="ts">
	import { enhance } from "$app/forms";
	import { stagger } from "$lib/gsap/stagger";

	type Score = {
		memberId: string;
		name: string;
		points: number;
		eloDelta: number;
		corporation: string | null;
	};
	type Game = {
		id: string;
		playedAt: Date | number;
		map: string | null;
		scores: Score[];
	};

	let {
		games,
		totalGames,
		roomPath,
		preview = false,
	}: {
		games: Game[];
		totalGames?: number;
		roomPath: string;
		preview?: boolean;
	} = $props();

	let deleteStep = $state(0);
</script>

{#if games.length > 0}
	<div class="history-grid" use:stagger={{ selector: ".history-card", y: 20, duration: 0.4, staggerDelay: 0.06 }}>
		{#each games as g, i (g.id)}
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
				{#if i === 0 && preview}
					<div class="delete-area">
						{#if deleteStep === 0}
							<button class="delete-btn" onclick={() => (deleteStep = 1)}>DELETE</button>
						{:else if deleteStep === 1}
							<div class="confirm-row">
								<span class="confirm-label">Undo last game?</span>
								<button class="confirm-btn" onclick={() => (deleteStep = 2)}>CONFIRM</button>
								<button class="cancel-btn" onclick={() => (deleteStep = 0)}>CANCEL</button>
							</div>
						{:else}
							<div class="confirm-row">
								<span class="confirm-label">ELO will be reset. Sure?</span>
								<form
									method="post"
									action="?/deleteLatestGame"
									use:enhance={() =>
										async ({ update }) => {
											await update();
											deleteStep = 0;
										}}
								>
									<button type="submit" class="confirm-btn">YES, DELETE</button>
								</form>
								<button class="cancel-btn" onclick={() => (deleteStep = 0)}>CANCEL</button>
							</div>
						{/if}
					</div>
				{/if}
			</article>
		{/each}
	</div>
	{#if preview && totalGames && totalGames > 5}
		<a href="{roomPath}/history" class="show-more-link">ALL GAMES →</a>
	{/if}
{:else if !preview}
	<p class="empty">No games yet.</p>
{/if}

<style>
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
	.delete-area {
		margin-top: 0.75rem;
		display: flex;
		justify-content: flex-end;
	}
	.delete-btn {
		background: none;
		border: 1px solid transparent;
		color: var(--color-text-muted);
		font-weight: 600;
		font-size: 0.6rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		cursor: pointer;
		padding: 0.25rem 0.5rem;
		border-radius: 0.25rem;
		transition: border-color 0.15s, color 0.15s;
	}
	.delete-btn:hover {
		border-color: var(--color-outline-variant);
		color: var(--color-error);
	}
	.confirm-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	.confirm-label {
		color: var(--color-text-muted);
		font-size: 0.75rem;
		flex: 1;
	}
	.confirm-btn {
		background: var(--color-primary-container);
		color: var(--color-text-on-primary);
		font-weight: 700;
		font-size: 0.65rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		padding: 0.25rem 0.75rem;
		border-radius: 2px;
		cursor: pointer;
		transition: opacity 0.15s;
	}
	.confirm-btn:hover { opacity: 0.9; }
	.cancel-btn {
		background: none;
		border: 1px solid transparent;
		color: var(--color-text-muted);
		font-weight: 600;
		font-size: 0.65rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		padding: 0.25rem 0.75rem;
		border-radius: 2px;
		cursor: pointer;
		transition: border-color 0.15s, color 0.15s;
	}
	.cancel-btn:hover {
		border-color: var(--color-outline-variant);
		color: var(--color-text);
	}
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
	.show-more-link:hover { opacity: 0.75; }
</style>
