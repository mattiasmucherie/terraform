<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData } from './$types';
	import { resolve } from '$app/paths';

	let { data }: { data: PageData } = $props();
</script>

<div class="page-nav">
	<a href={resolve(`/rooms/${data.room.id}`)} class="back-link">← {data.room.name.toUpperCase()}</a>
</div>

<h1 class="page-title">LOG GAME</h1>

<form method="post" action="?/logGame" use:enhance>
	<div class="member-list">
		{#each data.members as member (member.userId)}
			<div class="member-row">
				<span class="member-name">{member.name}</span>
				<input
					type="number"
					name="points_{member.userId}"
					value="0"
					min="0"
					class="points-input"
				/>
			</div>
		{/each}
	</div>
	<button type="submit" class="submit-btn">SUBMIT</button>
</form>

<style>
	.page-nav {
		margin-bottom: 0.5rem;
	}
	.page-title {
		font-family: Orbitron, sans-serif;
		color: var(--tm-text);
		font-size: 1.5rem;
		letter-spacing: 0.05em;
		margin-bottom: 2rem;
	}
	.member-list {
		display: grid;
		gap: 0.5rem;
		margin-bottom: 1rem;
	}
	.member-row {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		background: var(--tm-surface);
		border: 1px solid var(--tm-border);
		padding: 0.75rem 1rem;
	}
	.member-name {
		color: var(--tm-text);
		font-size: 0.875rem;
		flex: 1;
	}
	.points-input {
		background: var(--tm-surface);
		border: 1px solid var(--tm-border);
		color: var(--tm-text);
		padding: 0.375rem 0.5rem;
		font-size: 0.875rem;
		width: 5rem;
		text-align: right;
		outline: none;
	}
	.submit-btn {
		background: var(--tm-orange);
		color: #000;
		font-family: Orbitron, sans-serif;
		font-size: 0.75rem;
		letter-spacing: 0.1em;
		padding: 0.5rem 1.25rem;
	}
</style>
