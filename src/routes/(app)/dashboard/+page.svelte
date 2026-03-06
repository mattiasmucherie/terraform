<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData, ActionData } from './$types';
	import { resolve } from '$app/paths';

	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<h1 class="page-title">YOUR ROOMS</h1>

<!-- Create room form -->
<form method="post" action="?/createRoom" use:enhance class="create-form">
	<input name="name" type="text" placeholder="Room name" maxlength="60" required class="room-input" />
	<button type="submit" class="create-btn">CREATE</button>
</form>

{#if form?.message}
	<p class="error-msg">{form.message}</p>
{/if}

{#if data.rooms.length === 0}
	<p class="muted-text">No rooms yet. Create one above.</p>
{:else}
	<div class="rooms-grid">
		{#each data.rooms as r (r.id)}
			<a href={resolve(`/rooms/${r.id}`)} class="room-card">
				<span class="room-name">{r.name}</span>
				<span class="room-meta">{r.memberCount} {r.memberCount === 1 ? 'member' : 'members'} →</span>
			</a>
		{/each}
	</div>
{/if}

<style>
	.page-title {
		font-family: Orbitron, sans-serif;
		color: var(--tm-text);
		font-size: 1.5rem;
		letter-spacing: 0.05em;
		margin-bottom: 2rem;
	}
	.create-form {
		display: flex;
		gap: 0.5rem;
		margin-bottom: 2rem;
	}
	.room-input {
		background: var(--tm-surface);
		border: 1px solid var(--tm-border);
		color: var(--tm-text);
		padding: 0.5rem 0.75rem;
		font-size: 0.875rem;
		outline: none;
		flex: 1;
	}
	.create-btn {
		background: var(--tm-orange);
		color: #000;
		font-family: Orbitron, sans-serif;
		font-size: 0.75rem;
		letter-spacing: 0.1em;
		padding: 0.5rem 1.25rem;
	}
	.muted-text {
		color: var(--tm-muted);
		font-size: 0.875rem;
	}
	.rooms-grid {
		display: grid;
		gap: 1rem;
	}
	.room-card {
		display: flex;
		align-items: center;
		justify-content: space-between;
		background: var(--tm-surface);
		border: 1px solid var(--tm-border);
		padding: 1rem 1.25rem;
		text-decoration: none;
		transition: border-color 0.15s;
	}
	.room-card:hover {
		border-color: var(--tm-orange);
	}
	.room-name {
		font-family: Orbitron, sans-serif;
		color: var(--tm-text);
		font-size: 0.9rem;
		letter-spacing: 0.05em;
	}
	.room-meta {
		color: var(--tm-muted);
		font-size: 0.8rem;
	}
	.error-msg {
		margin-bottom: 1rem;
	}
</style>
