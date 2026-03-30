<script lang="ts">
	import type { Snippet } from "svelte";
	import { page } from "$app/state";

	let { children }: { children: Snippet<[]> } = $props();
</script>

<div class="shell">
	<nav class="navbar">
		<a href="/" class="brand">TERRAFORM</a>
	</nav>
	<main class="content">
		{@render children()}
	</main>
</div>

<style>
	.shell {
		min-height: 100vh;
		background: var(--color-bg);
	}
	.navbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.75rem 1rem;
		background: var(--color-surface-low);
	}
	@media (min-width: 640px) {
		.navbar { padding: 1rem 2rem; }
	}
	.brand {
		font-weight: 700;
		color: var(--color-primary);
		font-size: 1.1rem;
		letter-spacing: 0.1em;
		text-decoration: none;
		text-transform: uppercase;
	}
	.content {
		max-width: 56rem;
		margin: 0 auto;
		padding: 1.5rem 1rem;
	}
	@media (min-width: 640px) {
		.content { padding: 2.5rem 2rem; }
	}
</style>
