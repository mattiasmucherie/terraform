<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData, ActionData } from './$types';
	import { CORPORATIONS } from '$lib/corporations';
	import { elo } from '$lib/elo';
	import { animate } from '$lib/gsap/animate';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	let playedAt = $state(new Date().toLocaleDateString('sv-SE'));

	const CORP_LIST = Object.values(CORPORATIONS).flat();

	let corpInputs = $state<Record<string, string>>(
		Object.fromEntries(data.members.map((m) => [m.id, '']))
	);
	let corpOpenMap = $state<Record<string, boolean>>(
		Object.fromEntries(data.members.map((m) => [m.id, false]))
	);
	let corpFocusIdx = $state<Record<string, number>>(
		Object.fromEntries(data.members.map((m) => [m.id, -1]))
	);

	function getCorpSuggestions(memberId: string): string[] {
		const q = (corpInputs[memberId] ?? '').toLowerCase().trim();
		if (!q) return [];
		return CORP_LIST.filter((c) => c.toLowerCase().includes(q)).slice(0, 8);
	}

	function selectCorp(memberId: string, corp: string) {
		corpInputs[memberId] = corp;
		corpOpenMap[memberId] = false;
		corpFocusIdx[memberId] = -1;
	}

	function handleCorpKeydown(e: KeyboardEvent, memberId: string) {
		const suggestions = getCorpSuggestions(memberId);
		if (!corpOpenMap[memberId] || suggestions.length === 0) return;
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			corpFocusIdx[memberId] = Math.min(corpFocusIdx[memberId] + 1, suggestions.length - 1);
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			corpFocusIdx[memberId] = Math.max(corpFocusIdx[memberId] - 1, -1);
		} else if (e.key === 'Enter' && corpFocusIdx[memberId] >= 0) {
			e.preventDefault();
			selectCorp(memberId, suggestions[corpFocusIdx[memberId]]);
		} else if (e.key === 'Escape') {
			corpOpenMap[memberId] = false;
		}
	}

	const MAPS = [
		{ name: 'Tharsis', slug: 'tharsis' },
		{ name: 'Hellas', slug: 'hellas' },
		{ name: 'Elysium', slug: 'elysium' },
		{ name: 'Utopia Planitia', slug: 'utopia-planitia' },
		{ name: 'Terra Cimmeria', slug: 'terra-cimmeria' },
		{ name: 'Vastitas Borealis', slug: 'vastitas-borealis' },
		{ name: 'Arabia Terra', slug: 'arabia-terra' }
	];
	let selectedMap = $state('');

	// R3: smart defaults — pre-select last game's players, or all if no history
	const hasLastGame = data.lastPlayerIds.length > 0;
	let selected = $state<Record<string, boolean>>(
		Object.fromEntries(
			data.members.map((m) => [m.id, hasLastGame ? data.lastPlayerIds.includes(m.id) : true])
		)
	);
	let points = $state<Record<string, number | null>>(
		Object.fromEntries(data.members.map((m) => [m.id, null]))
	);

	let eloPreviews = $derived.by(() => {
		const active = data.members.filter((m) => selected[m.id]);
		if (active.length < 2) return {} as Record<string, number>;
		const currentElos = active.map((m) => m.elo);
		const vps = active.map((m) => points[m.id] ?? 0);
		const mode = data.room.eloMode === 'position' ? 'position' : 'vp';
		const newElos = elo(currentElos, vps, mode);
		return Object.fromEntries(active.map((m, i) => [m.id, Math.round(newElos[i]) - m.elo]));
	});
</script>

<div class="page-nav">
	<a href="/rooms/{data.room.name}" class="back-link">← {data.room.displayName.toUpperCase()}</a>
</div>

<h1 class="page-title" use:animate={{ y: 15, duration: 0.4 }}>LOG GAME</h1>

<form method="post" action="?/logGame" use:enhance>
	<div class="meta-row" use:animate={{ y: 10, duration: 0.4, delay: 0.1 }}>
		<div class="meta-field map-field">
			<span class="meta-label">MAP</span>
			<input type="hidden" name="map" value={selectedMap} />
			<div class="map-picker" role="group" aria-label="Select map">
				{#each MAPS as m (m.slug)}
					<button
						type="button"
						class="map-card"
						class:active={selectedMap === m.name}
						onclick={() => (selectedMap = selectedMap === m.name ? '' : m.name)}
						aria-pressed={selectedMap === m.name}
					>
						<img src="/illustrations/maps/{m.slug}.svg" alt={m.name} class="map-icon" />
						<span class="map-name">{m.name}</span>
					</button>
				{/each}
			</div>
		</div>
		<div class="meta-field">
			<label class="meta-label" for="playedAt">DATE</label>
			<input id="playedAt" name="playedAt" type="date" class="meta-input" bind:value={playedAt} />
		</div>
	</div>

	<!-- R4: inline validation error -->
	{#if form?.message}
		<p class="error-msg">{form.message}</p>
	{/if}

	<!-- R1 & R2: stable rows, always show all inputs, dim deselected -->
	<div class="member-list" use:animate={{ y: 15, duration: 0.5, delay: 0.2 }}>
		{#each data.members as member (member.id)}
			<div class="member-row" class:inactive={!selected[member.id]}>
				<label class="checkbox-label">
					<input
						type="checkbox"
						name="selectedMembers"
						value={member.id}
						bind:checked={selected[member.id]}
						class="member-checkbox"
					/>
				</label>
				<span class="member-name">{member.displayName}</span>
				<div class="corp-wrapper">
					<input
						type="text"
						name="corp_{member.id}"
						class="corp-input"
						value={corpInputs[member.id]}
						oninput={(e) => {
							corpInputs[member.id] = e.currentTarget.value;
							corpOpenMap[member.id] = true;
							corpFocusIdx[member.id] = -1;
						}}
						onfocus={() => {
							corpOpenMap[member.id] = !!corpInputs[member.id];
						}}
						onblur={() =>
							setTimeout(() => {
								corpOpenMap[member.id] = false;
							}, 150)}
						onkeydown={(e) => handleCorpKeydown(e, member.id)}
						placeholder="Corp"
						disabled={!selected[member.id]}
						autocomplete="off"
					/>
					{#if corpOpenMap[member.id]}
						{@const suggestions = getCorpSuggestions(member.id)}
						{#if suggestions.length > 0}
							<ul class="corp-dropdown">
								{#each suggestions as corp, i (corp)}
									<li
										class="corp-option"
										class:focused={corpFocusIdx[member.id] === i}
										onmousedown={() => selectCorp(member.id, corp)}
									>
										{corp}
									</li>
								{/each}
							</ul>
						{/if}
					{/if}
				</div>
				<input
					type="number"
					name="points_{member.id}"
					bind:value={points[member.id]}
					min="0"
					class="points-input"
					placeholder="VP"
					disabled={!selected[member.id]}
				/>
				<input
					type="number"
					name="mc_{member.id}"
					min="0"
					class="mc-input"
					placeholder="M€"
					disabled={!selected[member.id]}
				/>
				<span
					class="elo-preview"
					class:pos={eloPreviews[member.id] > 0}
					class:neg={eloPreviews[member.id] < 0}
					class:hidden={eloPreviews[member.id] === undefined}
				>
					{#if eloPreviews[member.id] !== undefined}
						{eloPreviews[member.id] > 0 ? '+' : ''}{eloPreviews[member.id]}
					{/if}
				</span>
			</div>
		{/each}
	</div>
	<button type="submit" class="submit-btn">SUBMIT</button>
</form>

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
		margin-bottom: 2rem;
	}
	.meta-row {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		margin-bottom: 1.5rem;
	}
	.meta-field {
		min-width: 0;
	}
	.map-field {
		width: 100%;
	}
	.map-picker {
		display: flex;
		gap: 0.4rem;
		overflow-x: auto;
		padding-bottom: 0.25rem;
		scrollbar-width: none;
	}
	.map-picker::-webkit-scrollbar {
		display: none;
	}
	.map-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.3rem;
		padding: 0.5rem 0.4rem 0.4rem;
		background: var(--color-surface-lowest);
		border: 1px solid transparent;
		border-radius: 2px;
		cursor: pointer;
		flex-shrink: 0;
		width: 4.5rem;
		transition:
			border-color 0.15s,
			background-color 0.15s;
	}
	.map-card:hover {
		border-color: var(--color-outline-variant);
		background: var(--color-surface-med);
	}
	.map-card.active {
		border-color: var(--color-primary);
		background: var(--color-surface-med);
		box-shadow: 0 0 10px var(--color-primary-glow);
	}
	.map-icon {
		width: 40px;
		height: 40px;
	}
	.map-name {
		font-size: 0.5rem;
		font-weight: 600;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--color-text-muted);
		text-align: center;
		line-height: 1.2;
	}
	.map-card.active .map-name {
		color: var(--color-primary);
	}
	.meta-label {
		display: block;
		font-weight: 600;
		font-size: 0.6rem;
		letter-spacing: 0.15em;
		text-transform: uppercase;
		color: var(--color-text-muted);
		margin-bottom: 0.35rem;
	}
	.meta-input {
		background: var(--color-surface-lowest);
		color: var(--color-text);
		padding: 0.5rem;
		font-size: 1rem;
		outline: none;
		width: 100%;
		font-family: inherit;
	}
	.meta-input:focus {
		box-shadow:
			0 0 0 2px var(--color-outline-variant),
			0 0 12px var(--color-primary-glow);
	}
	input[type='date']::-webkit-calendar-picker-indicator {
		filter: invert(0.6);
		cursor: pointer;
	}
	.member-list {
		display: grid;
		gap: 0.25rem;
		margin-bottom: 1rem;
	}
	/* R1: stable row — always same layout */
	.member-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		background: var(--color-surface-med);
		padding: 0.625rem 0.75rem;
		transition: opacity 0.15s;
	}
	@media (min-width: 640px) {
		.member-row {
			gap: 0.75rem;
			padding: 0.75rem 1rem;
		}
	}
	/* R2: dim deselected */
	.member-row.inactive {
		opacity: 0.3;
	}
	.checkbox-label {
		display: flex;
		align-items: center;
		cursor: pointer;
		flex-shrink: 0;
	}
	.member-checkbox {
		accent-color: var(--color-primary);
		width: 1.125rem;
		height: 1.125rem;
		cursor: pointer;
	}
	.member-name {
		color: var(--color-text);
		font-size: 0.875rem;
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.corp-wrapper {
		position: relative;
		flex: 1.5;
		min-width: 0;
	}
	.corp-input {
		background: var(--color-surface-lowest);
		color: var(--color-text);
		padding: 0.4rem;
		font-size: 0.8rem;
		width: 100%;
		outline: none;
		font-family: inherit;
	}
	.corp-input:disabled {
		opacity: 0.4;
	}
	.corp-input:focus {
		box-shadow:
			0 0 0 2px var(--color-outline-variant),
			0 0 12px var(--color-primary-glow);
	}
	.corp-dropdown {
		position: absolute;
		top: 100%;
		left: 0;
		right: 0;
		background: var(--color-surface-high);
		border: 1px solid var(--color-outline-variant);
		z-index: 10;
		max-height: 12rem;
		overflow-y: auto;
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.corp-option {
		padding: 0.4rem 0.5rem;
		font-size: 0.8rem;
		color: var(--color-text);
		cursor: pointer;
	}
	.corp-option:hover,
	.corp-option.focused {
		background: var(--color-surface-med);
		color: var(--color-primary);
	}
	.points-input {
		background: var(--color-surface-lowest);
		color: var(--color-text);
		padding: 0.4rem;
		font-size: 0.9rem;
		width: 3.5rem;
		flex-shrink: 0;
		text-align: right;
		outline: none;
		font-family: inherit;
	}
	.points-input:disabled {
		opacity: 0.4;
	}
	.points-input:focus {
		box-shadow:
			0 0 0 2px var(--color-outline-variant),
			0 0 12px var(--color-primary-glow);
	}
	.mc-input {
		background: var(--color-surface-lowest);
		color: var(--color-text-muted);
		padding: 0.4rem;
		font-size: 0.75rem;
		width: 3rem;
		flex-shrink: 0;
		text-align: right;
		outline: none;
		font-family: inherit;
	}
	.mc-input:disabled {
		opacity: 0.4;
	}
	.mc-input:focus {
		box-shadow:
			0 0 0 2px var(--color-outline-variant),
			0 0 12px var(--color-primary-glow);
	}
	/* ELO preview — always occupies space to prevent shift */
	.elo-preview {
		font-weight: 700;
		font-size: 0.7rem;
		color: var(--color-text-muted);
		width: 2.75rem;
		text-align: right;
		flex-shrink: 0;
		letter-spacing: 0.05em;
	}
	.elo-preview.hidden {
		visibility: hidden;
	}
	.elo-preview.pos {
		color: var(--color-primary);
	}
	.elo-preview.neg {
		color: var(--color-neg-elo);
	}
	.submit-btn {
		background: var(--color-primary-container);
		color: var(--color-text-on-primary);
		font-weight: 700;
		font-size: 0.7rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		padding: 0.75rem 1.5rem;
		width: 100%;
		border-radius: 2px;
		transition: opacity 0.15s;
	}
	.submit-btn:hover {
		opacity: 0.9;
	}
	@media (min-width: 640px) {
		.submit-btn {
			width: auto;
		}
	}
	@media (max-width: 639px) {
		.member-row {
			flex-wrap: wrap;
		}
		.member-name {
			flex-basis: calc(100% - 2.5rem);
		}
		.corp-wrapper {
			flex: 1;
			margin-left: 2rem;
		}
		.points-input {
			width: 3.5rem;
		}
	}
</style>
