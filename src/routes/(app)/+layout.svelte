<script lang="ts">
	import { enhance } from '$app/forms';
	import type { LayoutServerData } from './$types';

	let { children, data }: { children: any; data: LayoutServerData } = $props();
</script>

<div class="shell" style="background: var(--tm-bg);">
	<nav class="navbar" style="border-bottom: 1px solid var(--tm-border);">
		<a href="/dashboard" style="font-family: Orbitron, sans-serif; color: var(--tm-orange); font-size: 1.1rem; letter-spacing: 0.1em;">TERRAFORM</a>
		<div class="nav-right">
			<span style="color: var(--tm-muted); font-size: 0.875rem;">{data.user.name}</span>
			<form method="post" action="/dashboard?/signOut" use:enhance>
				<button type="submit" class="signout-btn" style="color: var(--tm-muted); font-size: 0.875rem;">
					Sign out
				</button>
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
	}
	.navbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 1rem 2rem;
	}
	.nav-right {
		display: flex;
		align-items: center;
		gap: 1rem;
	}
	.signout-btn {
		background: none;
		transition: color 0.15s;
	}
	.signout-btn:hover {
		color: #f0e6d3;
	}
	.content {
		max-width: 56rem;
		margin: 0 auto;
		padding: 2.5rem 2rem;
	}
</style>
