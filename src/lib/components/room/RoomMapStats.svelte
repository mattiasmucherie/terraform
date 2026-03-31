<script lang="ts">
	import { stagger } from "$lib/gsap/stagger";
	import type { MapStat } from "$lib/mapStats";

	let { mapStats }: { mapStats: MapStat[] } = $props();
</script>

<table class="corp-table">
	<thead>
		<tr class="corp-thead-row">
			<th class="corp-th corp-name-col">MAP</th>
			<th class="corp-th">PLAYED</th>
			<th class="corp-th">TOP PLAYER</th>
			<th class="corp-th">TOP CORP</th>
		</tr>
	</thead>
	<tbody use:stagger={{ selector: "tr", y: 10, duration: 0.3, staggerDelay: 0.05 }}>
		{#each mapStats as row, i (row.map)}
			<tr class="corp-row" class:even={i % 2 === 1}>
				<td class="corp-name">{row.map}</td>
				<td class="corp-cell">{row.played}</td>
				<td class="corp-cell">{row.topPlayer ?? "—"}</td>
				<td class="corp-cell">{row.topCorp ?? "—"}</td>
			</tr>
		{/each}
	</tbody>
</table>

<style>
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
</style>
