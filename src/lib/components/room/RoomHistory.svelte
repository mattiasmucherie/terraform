<script lang="ts">
	import { enhance } from '$app/forms';
	import { stagger } from '$lib/gsap/stagger';
	import { SvelteSet, SvelteMap } from 'svelte/reactivity';

	type Score = {
		memberId: string;
		name: string;
		points: number;
		megaCredits: number | null;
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
		editable = false
	}: {
		games: Game[];
		totalGames?: number;
		roomPath: string;
		preview?: boolean;
		editable?: boolean;
	} = $props();

	let expandedGames = new SvelteSet<string>();
	let deleteSteps = new SvelteMap<string, number>();

	function toggleExpand(id: string) {
		if (expandedGames.has(id)) expandedGames.delete(id);
		else expandedGames.add(id);
	}

	function getDeleteStep(id: string) {
		return deleteSteps.get(id) ?? 0;
	}
	function setDeleteStep(id: string, step: number) {
		deleteSteps.set(id, step);
	}

	function formatDate(playedAt: Date | number) {
		return new Date(playedAt).toLocaleString('sv-SE', { dateStyle: 'short' });
	}
	function isoDate(playedAt: Date | number) {
		return new Date(playedAt).toLocaleDateString('sv-SE');
	}
</script>

{#if games.length > 0}
	<div
		class="history-grid"
		use:stagger={{ selector: '.history-card', y: 20, duration: 0.4, staggerDelay: 0.06 }}
	>
		{#each games as g (g.id)}
			<article class="history-card">
				<div class="history-header">
					<div class="history-date">
						{formatDate(g.playedAt)}
					</div>
					{#if g.map}
						<div class="history-map">{g.map}</div>
					{/if}
					{#if editable}
						<button
							class="edit-toggle-btn"
							onclick={() => toggleExpand(g.id)}
							aria-label={expandedGames.has(g.id) ? 'Collapse' : 'Edit'}
						>
							{expandedGames.has(g.id) ? '✕' : 'EDIT'}
						</button>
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
									{score.eloDelta > 0 ? '+' : ''}{score.eloDelta}
								</span>
							</span>
						</div>
					{/each}
				</div>

				{#if editable && expandedGames.has(g.id)}
					<div class="edit-area">
						<form
							method="post"
							action="?/editGame"
							use:enhance={() =>
								async ({ update }) => {
									await update();
									toggleExpand(g.id);
								}}
							class="edit-form"
						>
							<input type="hidden" name="gameId" value={g.id} />

							<div class="edit-date-row">
								<label class="edit-label" for="date-{g.id}">DATE</label>
								<input
									id="date-{g.id}"
									type="date"
									name="playedAt"
									value={isoDate(g.playedAt)}
									class="edit-input edit-date"
									onchange={(e) => {
										const el = e.currentTarget as HTMLInputElement;
										if (el.value !== isoDate(g.playedAt)) {
											el.title = 'Changing the date may reorder this game in history';
										}
									}}
								/>
							</div>

							<div class="edit-scores">
								{#each g.scores as score (score.memberId)}
									<div class="edit-score-row">
										<span class="edit-player-name">{score.name}</span>
										<div class="edit-score-inputs">
											<div class="edit-field">
												<label class="edit-label" for="pts-{g.id}-{score.memberId}">VP</label>
												<input
													id="pts-{g.id}-{score.memberId}"
													type="number"
													name="points_{score.memberId}"
													value={score.points}
													min="0"
													class="edit-input edit-num"
												/>
											</div>
											<div class="edit-field">
												<label class="edit-label" for="mc-{g.id}-{score.memberId}">M€</label>
												<input
													id="mc-{g.id}-{score.memberId}"
													type="number"
													name="mc_{score.memberId}"
													value={score.megaCredits ?? ''}
													min="0"
													class="edit-input edit-num"
												/>
											</div>
											<div class="edit-field edit-field-corp">
												<label class="edit-label" for="corp-{g.id}-{score.memberId}">CORP</label>
												<input
													id="corp-{g.id}-{score.memberId}"
													type="text"
													name="corp_{score.memberId}"
													value={score.corporation ?? ''}
													class="edit-input edit-corp"
												/>
											</div>
										</div>
									</div>
								{/each}
							</div>

							<div class="edit-actions">
								<button type="submit" class="save-btn">SAVE</button>
								<button type="button" class="cancel-btn" onclick={() => toggleExpand(g.id)}
									>CANCEL</button
								>
							</div>
						</form>

						<div class="delete-area">
							{#if getDeleteStep(g.id) === 0}
								<button class="delete-btn" onclick={() => setDeleteStep(g.id, 1)}>DELETE</button>
							{:else if getDeleteStep(g.id) === 1}
								<div class="confirm-row">
									<span class="confirm-label">Delete this game?</span>
									<button class="confirm-btn" onclick={() => setDeleteStep(g.id, 2)}>CONFIRM</button
									>
									<button class="cancel-btn" onclick={() => setDeleteStep(g.id, 0)}>CANCEL</button>
								</div>
							{:else}
								<div class="confirm-row">
									<span class="confirm-label">ELO will be replayed. Sure?</span>
									<form
										method="post"
										action="?/deleteGame"
										use:enhance={() =>
											async ({ update }) => {
												await update();
												setDeleteStep(g.id, 0);
											}}
									>
										<input type="hidden" name="gameId" value={g.id} />
										<button type="submit" class="confirm-btn">YES, DELETE</button>
									</form>
									<button class="cancel-btn" onclick={() => setDeleteStep(g.id, 0)}>CANCEL</button>
								</div>
							{/if}
						</div>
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
		.history-card {
			padding: 1rem;
		}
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
	.edit-toggle-btn {
		background: none;
		border: 1px solid transparent;
		color: var(--color-text-muted);
		font-weight: 600;
		font-size: 0.6rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		cursor: pointer;
		padding: 0.2rem 0.4rem;
		border-radius: 0.25rem;
		margin-left: auto;
		transition:
			border-color 0.15s,
			color 0.15s;
	}
	.edit-toggle-btn:hover {
		border-color: var(--color-outline-variant);
		color: var(--color-text);
	}
	/* When map is shown, edit btn shares the right margin */
	.history-map + .edit-toggle-btn {
		margin-left: 0;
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
	.rank.winner {
		color: var(--color-primary);
	}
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
		.score-name {
			font-size: 0.875rem;
			white-space: normal;
		}
		.score-corp {
			display: inline;
			margin-left: 0.25rem;
		}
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
	.score-elo.pos {
		color: var(--color-pos-elo);
	}
	.score-elo.neg {
		color: var(--color-neg-elo);
	}

	/* Edit area */
	.edit-area {
		margin-top: 1rem;
		border-top: 1px solid var(--color-outline-variant);
		padding-top: 0.75rem;
	}
	.edit-form {
		display: grid;
		gap: 0.75rem;
	}
	.edit-date-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.edit-label {
		color: var(--color-text-muted);
		font-size: 0.6rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		flex-shrink: 0;
	}
	.edit-input {
		background: var(--color-surface-low);
		border: 1px solid var(--color-outline-variant);
		color: var(--color-text);
		font-size: 0.75rem;
		padding: 0.25rem 0.5rem;
		border-radius: 2px;
		outline: none;
		transition: border-color 0.15s;
	}
	.edit-input:focus {
		border-color: var(--color-primary);
	}
	.edit-date {
		width: 8rem;
	}
	.edit-num {
		width: 4.5rem;
	}
	.edit-corp {
		width: 7rem;
	}
	.edit-scores {
		display: grid;
		gap: 0.5rem;
	}
	.edit-score-row {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	.edit-player-name {
		color: var(--color-text);
		font-size: 0.75rem;
		font-weight: 600;
		width: 6rem;
		flex-shrink: 0;
		padding-top: 0.3rem;
	}
	.edit-score-inputs {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
		flex: 1;
	}
	.edit-field {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}
	.edit-field-corp {
		flex: 1;
	}
	.edit-actions {
		display: flex;
		gap: 0.5rem;
		justify-content: flex-end;
	}
	.save-btn {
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
	.save-btn:hover {
		opacity: 0.9;
	}

	/* Delete area */
	.delete-area {
		margin-top: 0.5rem;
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
		transition:
			border-color 0.15s,
			color 0.15s;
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
	.confirm-btn:hover {
		opacity: 0.9;
	}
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
		transition:
			border-color 0.15s,
			color 0.15s;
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
	.show-more-link:hover {
		opacity: 0.75;
	}
</style>
