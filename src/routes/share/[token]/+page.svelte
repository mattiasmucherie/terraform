<script lang="ts">
	import type { PageData } from "./$types";
	import RoomLeaderboard from "$lib/components/room/RoomLeaderboard.svelte";
	import RoomCorpStats from "$lib/components/room/RoomCorpStats.svelte";
	import RoomHistory from "$lib/components/room/RoomHistory.svelte";
	import RoomMapStats from "$lib/components/room/RoomMapStats.svelte";

	let { data }: { data: PageData } = $props();
</script>

<h1 class="page-title">{data.room.name.toUpperCase()}</h1>

<RoomLeaderboard
	members={data.members}
	playerStats={data.playerStats}
	chartData={data.chartData}
	room={data.room}
	readOnly={true}
/>

{#if data.corpStats.length > 0}
	<section class="section">
		<h2 class="section-heading">CORPORATIONS</h2>
		<RoomCorpStats
			corpStats={data.corpStats}
			totalCorps={data.totalCorps}
			roomPath={data.roomPath}
			preview
		/>
	</section>
{/if}

{#if data.mapStats.length > 0}
	<section class="section">
		<h2 class="section-heading">MAPS</h2>
		<RoomMapStats mapStats={data.mapStats} />
	</section>
{/if}

{#if data.games.length > 0}
	<section class="section">
		<h2 class="section-heading">HISTORY</h2>
		<RoomHistory
			games={data.games}
			totalGames={data.totalGames}
			roomPath={data.roomPath}
			readOnly={true}
			isOwner={false}
			preview
		/>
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
</style>
