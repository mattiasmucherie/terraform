<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData, ActionData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<h1 class="page-title" style="font-family: Orbitron, sans-serif; color: var(--tm-text); font-size: 1.5rem; letter-spacing: 0.05em;">
	YOUR ROOMS
</h1>

<!-- Create room form -->
<form method="post" action="?/createRoom" use:enhance class="create-form">
	<input
		name="name"
		type="text"
		placeholder="Room name"
		maxlength="60"
		required
		style="
			background: var(--tm-surface);
			border: 1px solid var(--tm-border);
			color: var(--tm-text);
			padding: 0.5rem 0.75rem;
			font-size: 0.875rem;
			outline: none;
			flex: 1;
		"
	/>
	<button
		type="submit"
		style="
			background: var(--tm-orange);
			color: #000;
			font-family: Orbitron, sans-serif;
			font-size: 0.75rem;
			letter-spacing: 0.1em;
			padding: 0.5rem 1.25rem;
			border: none;
			cursor: pointer;
		"
	>
		CREATE
	</button>
</form>

{#if form?.message}
	<p style="color: #f87171; font-size: 0.875rem; margin-bottom: 1rem;">{form.message}</p>
{/if}

{#if data.rooms.length === 0}
	<p style="color: var(--tm-muted); font-size: 0.875rem;">No rooms yet. Create one above.</p>
{:else}
	<div style="display: grid; gap: 1rem;">
		{#each data.rooms as r}
			<a
				href="/rooms/{r.id}"
				style="
					display: flex;
					align-items: center;
					justify-content: space-between;
					background: var(--tm-surface);
					border: 1px solid var(--tm-border);
					padding: 1rem 1.25rem;
					text-decoration: none;
					transition: border-color 0.15s;
				"
				onmouseenter={(e) => ((e.currentTarget as HTMLElement).style.borderColor = 'var(--tm-orange)')}
				onmouseleave={(e) => ((e.currentTarget as HTMLElement).style.borderColor = 'var(--tm-border)')}
			>
				<span style="font-family: Orbitron, sans-serif; color: var(--tm-text); font-size: 0.9rem; letter-spacing: 0.05em;">
					{r.name}
				</span>
				<span style="color: var(--tm-muted); font-size: 0.8rem;">
					{r.memberCount} {r.memberCount === 1 ? 'member' : 'members'} →
				</span>
			</a>
		{/each}
	</div>
{/if}

<style>
	.page-title {
		margin-bottom: 2rem;
	}
	.create-form {
		display: flex;
		gap: 0.5rem;
		margin-bottom: 2rem;
	}
</style>
