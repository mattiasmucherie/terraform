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
		font-weight: 700;
		color: var(--color-text);
		font-size: 1.5rem;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		margin-bottom: 2rem;
	}
	.create-form {
		display: flex;
		gap: 0.5rem;
		margin-bottom: 2rem;
	}
	.room-input {
		background: var(--color-surface-lowest);
		color: var(--color-text);
		padding: 0.5rem 0.75rem;
		font-size: 0.875rem;
		outline: none;
		flex: 1;
		font-family: inherit;
	}
	.room-input:focus {
		box-shadow: 0 0 0 2px var(--color-outline-variant), 0 0 12px var(--color-primary-glow);
	}
	.create-btn {
		background: linear-gradient(to bottom, var(--color-primary), var(--color-primary-container));
		color: var(--color-text-on-primary);
		font-size: 0.7rem;
		font-weight: 700;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		padding: 0.5rem 1.25rem;
		border-radius: 2px;
		border-bottom: 2px solid rgba(0, 0, 0, 0.35);
		box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2);
		transition: box-shadow 0.15s, filter 0.15s;
		flex-shrink: 0;
	}
	.create-btn:hover {
		filter: brightness(1.08);
		box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 0 20px var(--color-primary-glow);
	}
	.muted-text {
		color: var(--color-text-muted);
		font-size: 0.875rem;
	}
	.rooms-grid {
		display: grid;
		gap: 0.5rem;
	}
	.room-card {
		display: flex;
		align-items: center;
		justify-content: space-between;
		background: var(--color-surface-med);
		padding: 1rem 1.25rem;
		text-decoration: none;
		transition: background-color 0.15s;
	}
	.room-card:hover {
		background: var(--color-surface-high);
	}
	.room-name {
		font-weight: 600;
		color: var(--color-text);
		font-size: 0.9rem;
		letter-spacing: 0.05em;
		text-transform: uppercase;
	}
	.room-meta {
		color: var(--color-text-muted);
		font-size: 0.8rem;
	}
	.error-msg {
		margin-bottom: 1rem;
	}
</style>
