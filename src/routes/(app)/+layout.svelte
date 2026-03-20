<script lang="ts">
	import { enhance } from '$app/forms';
	import type { LayoutServerData } from './$types';
	import { resolve } from '$app/paths';
	import type { Snippet } from 'svelte';

	let { children, data }: { children: Snippet<[]>; data: LayoutServerData } = $props();
</script>

<div class="shell">
	<nav class="navbar">
		<a href={resolve("/dashboard")} class="brand">TERRAFORM</a>
		<div class="nav-right">
			<span class="username">{data.user.name}</span>
			<form method="post" action="/dashboard?/signOut" use:enhance>
				<button type="submit" class="signout-btn">Sign out</button>
			</form>
		</div>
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
	.nav-right {
		display: flex;
		align-items: center;
		gap: 1rem;
	}
	.username {
		color: var(--color-text-muted);
		font-size: 0.875rem;
	}
	.signout-btn {
		background: none;
		color: var(--color-text-muted);
		font-size: 0.875rem;
		transition: color 0.15s;
	}
	.signout-btn:hover {
		color: var(--color-text);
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
