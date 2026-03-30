<script lang="ts">
	import type { PageData } from "./$types";
	import RoomCorpStats from "$lib/components/room/RoomCorpStats.svelte";

	let { data }: { data: PageData } = $props();
</script>

<nav class="page-nav">
	<a href={data.roomPath} class="back-link">← {data.room.displayName.toUpperCase()}</a>
</nav>

<h1 class="page-title">CORPORATIONS</h1>

<RoomCorpStats corpStats={data.corpStats} roomPath={data.roomPath} />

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
</style>
