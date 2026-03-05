<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<div class="page-nav">
	<a
		href="/rooms/{data.room.id}"
		style="color: var(--tm-muted); font-size: 0.8rem; text-decoration: none; letter-spacing: 0.05em;"
	>
		← {data.room.name.toUpperCase()}
	</a>
</div>

<h1 class="page-title" style="font-family: Orbitron, sans-serif; color: var(--tm-text); font-size: 1.5rem; letter-spacing: 0.05em;">
	LOG GAME
</h1>

<form method="post" action="?/logGame" use:enhance>
	<div style="display: grid; gap: 0.5rem; margin-bottom: 1rem;">
		{#each data.members as member}
			<div
				style="
				display: flex;
				align-items: center;
				gap: 0.75rem;
				background: var(--tm-surface);
				border: 1px solid var(--tm-border);
				padding: 0.75rem 1rem;
			"
			>
				<span style="color: var(--tm-text); font-size: 0.875rem; flex: 1;">{member.name}</span>
				<input
					type="number"
					name="points_{member.userId}"
					value="0"
					min="0"
					style="
						background: var(--tm-surface);
						border: 1px solid var(--tm-border);
						color: var(--tm-text);
						padding: 0.375rem 0.5rem;
						font-size: 0.875rem;
						width: 5rem;
						text-align: right;
						outline: none;
					"
				/>
			</div>
		{/each}
	</div>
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
		SUBMIT
	</button>
</form>

<style>
	.page-nav {
		margin-bottom: 0.5rem;
	}
	.page-title {
		margin-bottom: 2rem;
	}
</style>
