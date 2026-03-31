<script lang="ts">
	import type { CorpStat } from "$lib/corpStats";
	import { stagger } from "$lib/gsap/stagger";

	let {
		corpStats,
		totalCorps,
		roomPath,
		preview = false,
	}: {
		corpStats: CorpStat[];
		totalCorps?: number;
		roomPath: string;
		preview?: boolean;
	} = $props();
</script>

{#if corpStats.length > 0}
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
		<tbody use:stagger={{ selector: "tr", y: 10, duration: 0.3, staggerDelay: 0.05 }}>
			{#each corpStats as row, i (row.corp)}
				<tr class="corp-row" class:even={i % 2 === 1}>
					<td class="corp-name">{row.corp}</td>
					<td class="corp-cell">{row.played}</td>
					<td class="corp-cell corp-winrate">{row.adjustedWinRate}%</td>
					<td class="corp-cell">{row.avgScore}</td>
					<td class="corp-cell" class:pos={row.avgEloDelta > 0} class:neg={row.avgEloDelta < 0}>
						{row.avgEloDelta > 0 ? "+" : ""}{row.avgEloDelta}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
	{#if preview && totalCorps && totalCorps > 3}
		<a href="{roomPath}/corps" class="show-more-link">ALL CORPS →</a>
	{/if}
{:else if !preview}
	<p class="empty">No corporation data yet.</p>
{/if}

<style>
	.empty {
		color: var(--color-text-muted);
		font-size: 0.85rem;
	}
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
	.corp-th.corp-name-col {
		text-align: left;
	}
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
	.corp-winrate {
		color: var(--color-primary);
	}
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
