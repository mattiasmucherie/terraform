<script lang="ts">
	import type { Snippet } from "svelte";

	let { children }: { children: Snippet<[]> } = $props();
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&display=swap"
		rel="stylesheet"
	/>
	<title>Terraform Tracker</title>
</svelte:head>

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
		background: var(--tm-bg);
	}
	.navbar {
		display: flex;
		align-items: center;
		padding: 0.75rem 1rem;
		border-bottom: 1px solid var(--tm-border);
	}
	@media (min-width: 640px) {
		.navbar { padding: 1rem 2rem; }
	}
	.brand {
		font-family: Orbitron, sans-serif;
		color: var(--tm-orange);
		font-size: 1.1rem;
		letter-spacing: 0.1em;
		text-decoration: none;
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
