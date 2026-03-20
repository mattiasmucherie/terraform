<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData } from './$types';
	import { resolve } from '$app/paths';
	import { CORPORATIONS } from '$lib/corporations';
	import { elo } from '$lib/elo';

	let { data }: { data: PageData } = $props();

	let selected = $state<Record<string, boolean>>({});
	let points = $state<Record<string, number>>({});
	let playedAt = $state(new Date().toLocaleDateString("sv-SE"));
	$effect(() => {
		for (const m of data.members) {
			if (!(m.id in selected)) selected[m.id] = true;
			if (!(m.id in points)) points[m.id] = 0;
		}
	});

	let eloPreviews = $derived.by(() => {
		const active = data.members.filter((m) => selected[m.id]);
		if (active.length < 2) return {} as Record<string, number>;
		const currentElos = active.map((m) => m.elo);
		const vps = active.map((m) => points[m.id] ?? 0);
		const newElos = elo(currentElos, vps);
		return Object.fromEntries(
			active.map((m, i) => [m.id, Math.round(newElos[i]) - m.elo])
		);
	});
</script>

<div class="page-nav">
	<a href={resolve(`/rooms/${data.room.id}`)} class="back-link">← {data.room.name.toUpperCase()}</a>
</div>

<h1 class="page-title">LOG GAME</h1>

<form method="post" action="?/logGame" use:enhance>
	<div class="map-row">
		<label class="map-label" for="map">MAP</label>
		<select id="map" name="map" class="map-select">
			<option value="">— Select map —</option>
			<option>Tharsis</option>
			<option>Hellas</option>
			<option>Elysium</option>
			<option>Utopia Planitia</option>
			<option>Terra Cimmeria</option>
			<option>Vastitas Borealis</option>
			<option>Arabia Terra</option>
		</select>
	</div>
	<div class="map-row">
		<label class="map-label" for="playedAt">DATE</label>
		<input id="playedAt" name="playedAt" type="date" class="map-select" bind:value={playedAt} />
	</div>
	<div class="member-list">
		{#each data.members as member (member.id)}
			<div class="member-row" class:inactive={!selected[member.id]}>
				<div class="member-top">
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
				</div>
				{#if selected[member.id]}
					<div class="member-inputs">
						<select name="corp_{member.id}" class="corp-select">
							<option value="">— Corp —</option>
							{#each Object.entries(CORPORATIONS) as [expansion, corps]}
								<optgroup label={expansion}>
									{#each corps as corp}
										<option value={corp}>{corp}</option>
									{/each}
								</optgroup>
							{/each}
						</select>
						<input
							type="number"
							name="points_{member.id}"
							bind:value={points[member.id]}
							min="0"
							class="points-input"
							placeholder="Pts"
						/>
						{#if eloPreviews[member.id] !== undefined}
							<span
								class="elo-preview"
								class:pos={eloPreviews[member.id] > 0}
								class:neg={eloPreviews[member.id] < 0}
							>
								{eloPreviews[member.id] > 0 ? '+' : ''}{eloPreviews[member.id]}
							</span>
						{/if}
					</div>
				{/if}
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
	.map-row {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 1.25rem;
	}
	.map-label {
		font-weight: 600;
		font-size: 0.7rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--color-text-muted);
		flex-shrink: 0;
	}
	.map-select {
		background: var(--color-surface-lowest);
		color: var(--color-text);
		padding: 0.5rem;
		font-size: 0.85rem;
		outline: none;
		flex: 1;
		font-family: inherit;
	}
	.map-select:focus {
		box-shadow: 0 0 0 2px var(--color-outline-variant), 0 0 12px var(--color-primary-glow);
	}
	input[type="date"]::-webkit-calendar-picker-indicator {
		filter: invert(0.6);
		cursor: pointer;
	}
	.member-list {
		display: grid;
		gap: 0.25rem;
		margin-bottom: 1rem;
	}
	.member-row {
		background: var(--color-surface-med);
		padding: 0.75rem 1rem;
	}
	.member-row.inactive {
		opacity: 0.4;
	}
	.member-top {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.checkbox-label {
		display: flex;
		align-items: center;
		cursor: pointer;
	}
	.member-checkbox {
		accent-color: var(--color-primary);
		width: 1.125rem;
		height: 1.125rem;
		cursor: pointer;
	}
	.member-name {
		color: var(--color-text);
		font-size: 0.9rem;
		flex: 1;
	}
	.member-inputs {
		display: flex;
		gap: 0.5rem;
		margin-top: 0.5rem;
		padding-left: 2rem;
	}
	.corp-select {
		background: var(--color-surface-lowest);
		color: var(--color-text);
		padding: 0.5rem;
		font-size: 0.8rem;
		flex: 1;
		min-width: 0;
		outline: none;
		font-family: inherit;
	}
	.corp-select:focus {
		box-shadow: 0 0 0 2px var(--color-outline-variant), 0 0 12px var(--color-primary-glow);
	}
	.points-input {
		background: var(--color-surface-lowest);
		color: var(--color-text);
		padding: 0.5rem;
		font-size: 0.9rem;
		width: 4.5rem;
		flex-shrink: 0;
		text-align: right;
		outline: none;
		font-family: inherit;
	}
	.points-input:focus {
		box-shadow: 0 0 0 2px var(--color-outline-variant), 0 0 12px var(--color-primary-glow);
	}
	.elo-preview {
		font-weight: 700;
		font-size: 0.75rem;
		color: var(--color-text-muted);
		width: 2.75rem;
		text-align: right;
		flex-shrink: 0;
		letter-spacing: 0.05em;
		align-self: center;
	}
	.elo-preview.pos { color: var(--color-primary); }
	.elo-preview.neg { color: var(--color-neg-elo); }
	.submit-btn {
		background: linear-gradient(to bottom, var(--color-primary), var(--color-primary-container));
		color: var(--color-text-on-primary);
		font-weight: 700;
		font-size: 0.7rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		padding: 0.75rem 1.5rem;
		width: 100%;
		border-radius: 2px;
		border-bottom: 2px solid rgba(0, 0, 0, 0.35);
		box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2);
		transition: box-shadow 0.15s, filter 0.15s;
	}
	.submit-btn:hover {
		filter: brightness(1.08);
		box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 0 20px var(--color-primary-glow);
	}
	@media (min-width: 640px) {
		.submit-btn { width: auto; }
	}
</style>
