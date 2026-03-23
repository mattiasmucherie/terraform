<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData, ActionData } from './$types';
	import { page } from '$app/state';
	import RoomLeaderboard from '$lib/components/room/RoomLeaderboard.svelte';
	import RoomCorpStats from '$lib/components/room/RoomCorpStats.svelte';
	import RoomHistory from '$lib/components/room/RoomHistory.svelte';
	import RoomMapStats from '$lib/components/room/RoomMapStats.svelte';

	let { data, form }: { data: PageData; form: ActionData } = $props();
	let copied = $state(false);
	let emailInput = $state('');
	let guestInput = $state('');

	$effect(() => {
		if (form?.success) emailInput = '';
		if (form?.guestSuccess) guestInput = '';
	});
</script>

<nav class="page-nav">
	<a href="/dashboard" class="back-link">← ROOMS</a>
	<a href="{data.roomPath}/games" class="action-link">LOG GAME →</a>
</nav>

<h1 class="page-title">{data.room.name.toUpperCase()}</h1>

<!-- Share link -->
<section class="share-section">
	{#if data.room.shareToken}
		{@const shareUrl = `${page.url.origin}/share/${data.room.shareToken}`}
		<div class="share-row">
			<input type="text" readonly value={shareUrl} class="share-input" />
			<button
				class="share-copy-btn"
				onclick={() => {
					navigator.clipboard.writeText(shareUrl);
					copied = true;
					setTimeout(() => (copied = false), 2000);
				}}
			>
				{copied ? 'COPIED' : 'COPY'}
			</button>
		</div>
	{:else}
		<form method="post" action="?/generateShareLink" use:enhance>
			<button type="submit" class="share-generate-btn">GENERATE SHARE LINK</button>
		</form>
	{/if}
	<p class="share-note">Anyone with the link can view scores (read-only)</p>
</section>

<RoomLeaderboard
	members={data.members}
	playerStats={data.playerStats}
	chartData={data.chartData}
	room={data.room}
	readOnly={false}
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
			readOnly={false}
			isOwner={data.isOwner}
			preview
		/>
	</section>
{/if}

<!-- Owner actions -->
{#if data.isOwner}
	<section class="section">
		<h2 class="section-heading">INVITE</h2>
		<form method="post" action="?/invite" use:enhance class="invite-form">
			<input
				name="email"
				type="email"
				placeholder="player@email.com"
				bind:value={emailInput}
				required
				class="invite-input"
			/>
			<button type="submit" class="invite-btn">INVITE</button>
		</form>
		{#if form?.message}
			<p class="error-msg">{form.message}</p>
		{/if}
		{#if form?.success}
			<p class="success-msg">Invite sent.</p>
		{/if}
	</section>

	<section class="section">
		<h2 class="section-heading">ADD GUEST</h2>
		<form method="post" action="?/addGuest" use:enhance class="invite-form">
			<input
				name="guestName"
				type="text"
				placeholder="Guest name"
				bind:value={guestInput}
				required
				class="invite-input"
			/>
			<button type="submit" class="invite-btn">ADD</button>
		</form>
		{#if form?.guestMessage}
			<p class="error-msg">{form.guestMessage}</p>
		{/if}
		{#if form?.guestSuccess}
			<p class="success-msg">Guest added.</p>
		{/if}
	</section>

	<section class="section">
		<h2 class="section-heading">ELO MODE</h2>
		<form method="post" action="?/updateEloMode" use:enhance class="invite-form">
			<select name="eloMode" class="mode-select">
				<option value="vp" selected={data.room.eloMode === "vp"}>VP — margins matter</option>
				<option value="position" selected={data.room.eloMode === "position"}>RANK — position only</option>
			</select>
			<button type="submit" class="invite-btn">SAVE</button>
		</form>
		{#if form?.eloModeMessage}
			<p class="error-msg">{form.eloModeMessage}</p>
		{/if}
		{#if form?.eloModeSuccess}
			<p class="success-msg">ELO mode updated.</p>
		{/if}
	</section>
{/if}

<!-- Room members -->
<section class="section">
	<h2 class="section-heading">ROOM INFO</h2>
	<ul class="info-list">
		{#each data.members as member (member.id)}
			<li class="info-row">
				<span class="info-name">{member.displayName}</span>
				{#if member.userId === data.room.ownerId}
					<span class="info-tag owner">owner</span>
				{/if}
				{#if !member.userId}
					<span class="info-tag guest">guest</span>
				{/if}
				{#if member.email}
					<span class="info-email">{member.email}</span>
				{/if}
			</li>
		{/each}
	</ul>
</section>

<style>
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
	.share-section {
		margin-bottom: 2rem;
	}
	.share-row {
		display: flex;
		gap: 0.5rem;
	}
	.share-input {
		background: var(--color-surface-lowest);
		color: var(--color-text-muted);
		padding: 0.5rem 0.75rem;
		font-size: 0.75rem;
		flex: 1;
		min-width: 0;
		font-family: inherit;
	}
	.share-copy-btn {
		background: var(--color-primary-container);
		color: var(--color-text-on-primary);
		font-weight: 700;
		font-size: 0.7rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		padding: 0.5rem 1rem;
		border-radius: 2px;
		flex-shrink: 0;
		transition: opacity 0.15s;
	}
	.share-copy-btn:hover {
		opacity: 0.9;
	}
	.share-generate-btn {
		background: none;
		border: 1px solid transparent;
		color: var(--color-text-muted);
		font-weight: 600;
		font-size: 0.7rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		padding: 0.5rem 1rem;
		border-radius: 2px;
		transition: border-color 0.15s, color 0.15s;
	}
	.share-generate-btn:hover {
		border-color: var(--color-outline-variant);
		color: var(--color-primary);
	}
	.share-note {
		color: var(--color-text-muted);
		font-size: 0.7rem;
		margin-top: 0.5rem;
	}
	.invite-form {
		display: flex;
		gap: 0.5rem;
	}
	.invite-input {
		background: var(--color-surface-lowest);
		color: var(--color-text);
		padding: 0.625rem 0.75rem;
		font-size: 1rem;
		outline: none;
		flex: 1;
		min-width: 0;
		font-family: inherit;
	}
	.invite-input:focus {
		box-shadow: 0 0 0 2px var(--color-outline-variant), 0 0 12px var(--color-primary-glow);
	}
	.invite-btn {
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
	.invite-btn:hover {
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
	.info-list {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 0.25rem;
	}
	.info-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.25rem 0;
		font-size: 0.8rem;
		color: var(--color-text-muted);
	}
	.info-name {
		color: var(--color-text);
	}
	.info-tag {
		font-size: 0.6rem;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		padding: 0.05rem 0.3rem;
		border-radius: 2px;
		border: 1px solid var(--color-outline-variant);
	}
	.info-tag.owner {
		color: var(--color-primary);
	}
	.info-tag.guest {
		color: var(--color-text-muted);
	}
	.info-email {
		color: var(--color-text-muted);
		font-size: 0.7rem;
		margin-left: auto;
	}
</style>
