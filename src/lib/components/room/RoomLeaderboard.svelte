<script lang="ts">
	import EloChart from '$lib/components/EloChart.svelte';
	import type { PlayerStat } from '$lib/playerStats';
	import { stagger } from '$lib/gsap/stagger';
	import { counter } from '$lib/gsap/counter';
	import { animate } from '$lib/gsap/animate';
	import { SvelteSet } from 'svelte/reactivity';

	type Member = { id: string; displayName: string; elo: number };
	type ChartEntry = { memberId: string; displayName: string; points: { x: number; y: number }[] };

	let {
		members,
		playerStats,
		chartData,
		room,
		memberForms
	}: {
		members: Member[];
		playerStats: PlayerStat[];
		chartData: ChartEntry[];
		room: { eloMode: string };
		memberForms?: Record<string, ('W' | 'L' | '·')[]>;
	} = $props();

	let ranked = $derived([...members].sort((a, b) => b.elo - a.elo));
	let openRows = new SvelteSet<string>();
	function toggleRow(id: string) {
		if (openRows.has(id)) openRows.delete(id);
		else openRows.add(id);
	}
</script>

<section class="section">
	<div class="section-heading-row">
		<h2 class="section-heading lb-heading">LEADERBOARD</h2>
		<span class="elo-mode-badge">{room.eloMode === 'position' ? 'RANK' : 'VP'}</span>
	</div>
	<ol
		class="leaderboard"
		use:stagger={{ selector: '.lb-row', y: 15, duration: 0.4, staggerDelay: 0.06 }}
	>
		{#each ranked as member, i (member.id)}
			{@const stat = playerStats.find((p) => p.memberId === member.id)}
			<li class="lb-row">
				<button class="lb-main" onclick={() => toggleRow(member.id)}>
					<span class="lb-rank" class:leader={i === 0}>{i + 1}</span>
					<div class="avatar" class:leader={i === 0}>{member.displayName[0].toUpperCase()}</div>
					<span class="lb-name">{member.displayName}</span>
					{#if memberForms}
						{@const form = memberForms[member.id] ?? ['·', '·', '·', '·', '·']}
						<span
							class="form-badge"
							aria-label="Recent form: {form.map((s) => (s === '·' ? '-' : s)).join(' ')}"
						>
							{#each form as slot, i (i)}
								<span class="form-slot" class:win={slot === 'W'} class:loss={slot === 'L'}
									>{slot}</span
								>
							{/each}
						</span>
					{/if}
					<span
						class="lb-elo"
						class:leader={i === 0}
						use:counter={{ target: member.elo, duration: 1.2 }}>{member.elo}</span
					>
					<span class="lb-chevron">{openRows.has(member.id) ? '▲' : '▼'}</span>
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

{#if chartData.length > 0}
	<section class="section" use:animate={{ y: 20, delay: 0.3, scrollTrigger: true }}>
		<h2 class="section-heading">ELO HISTORY</h2>
		<EloChart {chartData} />
	</section>
{/if}

<style>
	.section {
		margin-bottom: 2rem;
	}
	.section-heading-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.75rem;
	}
	.lb-heading {
		margin-bottom: 0;
	}
	.elo-mode-badge {
		font-size: 0.6rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		color: var(--color-text-muted);
		border: 1px solid var(--color-outline-variant);
		padding: 0.1rem 0.35rem;
		border-radius: 2px;
	}
	.leaderboard {
		display: grid;
		gap: 0.25rem;
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.lb-row:nth-child(odd) {
		background: var(--color-surface-med);
	}
	.lb-row:nth-child(even) {
		background: var(--color-surface-low);
	}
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
		.lb-main {
			gap: 0.75rem;
			padding: 0.75rem 1rem;
		}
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
	.lb-rank.leader {
		color: var(--color-primary);
	}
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
	.form-badge {
		display: flex;
		flex-shrink: 0;
	}
	.form-slot {
		display: inline-block;
		font-size: 0.6rem;
		font-weight: 700;
		color: var(--color-text-muted);
		width: 0.75rem;
		text-align: center;
	}
	.form-slot.win {
		color: var(--color-pos-elo);
	}
	.form-slot.loss {
		color: var(--color-neg-elo);
	}
</style>
