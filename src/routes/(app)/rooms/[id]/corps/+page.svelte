<script lang="ts">
	import type { PageData } from "./$types";
	import { resolve } from "$app/paths";

	let { data }: { data: PageData } = $props();
</script>

<div class="page-nav">
	<a href={resolve(`/rooms/${data.room.id}`)} class="back-link">← {data.room.name.toUpperCase()}</a>
</div>

<h1 class="page-title">CORPORATIONS</h1>

{#if data.corpStats.length > 0}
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
					<td class="corp-cell" class:pos={row.avgEloDelta > 0} class:neg={row.avgEloDelta < 0}>
						{row.avgEloDelta > 0 ? "+" : ""}{row.avgEloDelta}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
{:else}
	<p class="empty">No corporation data yet.</p>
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
	.corp-cell.pos {
		color: var(--color-pos-elo);
	}
	.corp-cell.neg {
		color: var(--color-neg-elo);
	}
</style>
