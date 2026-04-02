<script lang="ts">
	import { enhance } from "$app/forms";
	import type { PageData, ActionData } from "./$types";
	import RoomLeaderboard from "$lib/components/room/RoomLeaderboard.svelte";
	import RoomCorpStats from "$lib/components/room/RoomCorpStats.svelte";
	import RoomHistory from "$lib/components/room/RoomHistory.svelte";
	import RoomMapStats from "$lib/components/room/RoomMapStats.svelte";
	import { animate } from "$lib/gsap/animate";

	let { data, form }: { data: PageData; form: ActionData } = $props();
	let memberInput = $state("");

	$effect(() => {
		if (form?.memberSuccess) memberInput = "";
	});
</script>

<nav class="page-nav" use:animate={{ y: 10, duration: 0.3 }}>
	<a href="/" class="back-link">← ROOMS</a>
	<a href="{data.roomPath}/games" class="action-link">LOG GAME →</a>
</nav>

<div class="room-banner">
	<img src="/illustrations/mars-landscape.svg" alt="" class="room-banner-img" aria-hidden="true" />
</div>

<h1 class="page-title" use:animate={{ y: 15, duration: 0.4, delay: 0.1 }}>{data.room.displayName}</h1>

<RoomLeaderboard
	members={data.members}
	playerStats={data.playerStats}
	chartData={data.chartData}
	room={data.room}
	memberForms={data.memberForms}
/>

{#if data.games.length > 0}
	<section class="section" use:animate={{ scrollTrigger: true }}>
		<h2 class="section-heading">HISTORY</h2>
		<RoomHistory
			games={data.games}
			totalGames={data.totalGames}
			roomPath={data.roomPath}
			preview
		/>
	</section>
{/if}

{#if data.corpStats.length > 0}
	<section class="section" use:animate={{ scrollTrigger: true }}>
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
	<section class="section" use:animate={{ scrollTrigger: true }}>
		<h2 class="section-heading">MAPS</h2>
		<RoomMapStats mapStats={data.mapStats} />
	</section>
{/if}

<section class="section" use:animate={{ y: 10, duration: 0.4, delay: 0.2 }}>
	<h2 class="section-heading">ADD MEMBER</h2>
	<form method="post" action="?/addMember" use:enhance class="inline-form">
		<input
			name="name"
			type="text"
			placeholder="Member name"
			bind:value={memberInput}
			required
			class="inline-input"
		/>
		<button type="submit" class="inline-btn">ADD</button>
	</form>
	{#if form?.memberError}
		<p class="error-msg">{form.memberError}</p>
	{/if}
	{#if form?.memberSuccess}
		<p class="success-msg">Member added.</p>
	{/if}
</section>

<section class="section" use:animate={{ y: 10, duration: 0.4, delay: 0.3 }}>
	<h2 class="section-heading">ELO MODE</h2>
	<form method="post" action="?/updateEloMode" use:enhance class="inline-form">
		<select name="eloMode" class="mode-select">
			<option value="vp" selected={data.room.eloMode === "vp"}>VP — margins matter</option>
			<option value="position" selected={data.room.eloMode === "position"}>RANK — position only</option>
		</select>
		<button type="submit" class="inline-btn">SAVE</button>
	</form>
	{#if form?.eloModeMessage}
		<p class="error-msg">{form.eloModeMessage}</p>
	{/if}
	{#if form?.eloModeSuccess}
		<p class="success-msg">ELO mode updated.</p>
	{/if}
</section>


<style>
	.room-banner {
		width: 100%;
		height: 120px;
		overflow: hidden;
		border-radius: 2px;
		margin-bottom: 1.5rem;
	}
	.room-banner-img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 65%;
		opacity: 0.55;
	}
	.page-nav {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 0.5rem;
	}
	.action-link {
		color: var(--color-primary);
		font-size: 0.8rem;
		text-decoration: none;
		letter-spacing: 0.05em;
		font-weight: 600;
		margin-left: auto;
		padding: 0.5rem 0.75rem;
		border: 1px solid var(--color-outline-variant);
		border-radius: 0.25rem;
		transition: background-color 0.15s;
	}
	.action-link:hover {
		background: var(--color-primary-glow);
	}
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
	.inline-form {
		display: flex;
		gap: 0.5rem;
	}
	.inline-input {
		background: var(--color-surface-lowest);
		color: var(--color-text);
		padding: 0.625rem 0.75rem;
		font-size: 1rem;
		outline: none;
		flex: 1;
		min-width: 0;
		font-family: inherit;
	}
	.inline-input:focus {
		box-shadow: 0 0 0 2px var(--color-outline-variant), 0 0 12px var(--color-primary-glow);
	}
	.inline-btn {
		background: var(--color-primary-container);
		color: var(--color-text-on-primary);
		font-weight: 700;
		font-size: 0.7rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		padding: 0.625rem 1rem;
		border-radius: 2px;
		flex-shrink: 0;
		transition: opacity 0.15s;
	}
	.inline-btn:hover {
		opacity: 0.9;
	}
	.mode-select {
		background: var(--color-surface-lowest);
		color: var(--color-text);
		padding: 0.625rem 0.75rem;
		font-size: 1rem;
		font-family: inherit;
		flex: 1;
		min-width: 0;
	}
	.mode-select:focus {
		box-shadow: 0 0 0 2px var(--color-outline-variant), 0 0 12px var(--color-primary-glow);
		outline: none;
	}
</style>
