<script lang="ts">
	import type { PageData } from "./$types";
	import RoomHistory from "$lib/components/room/RoomHistory.svelte";

	let { data }: { data: PageData } = $props();
</script>

<nav class="page-nav">
	<a href={data.roomPath} class="back-link">← {data.room.name.toUpperCase()}</a>
</nav>

<h1 class="page-title">ALL GAMES</h1>

<RoomHistory games={data.games} roomPath={data.roomPath} readOnly={false} isOwner={data.isOwner} />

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
