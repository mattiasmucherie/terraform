<script lang="ts">
	import { enhance } from '$app/forms';
	import type { LayoutServerData } from './$types';

	let { children, data }: { children: any; data: LayoutServerData } = $props();
</script>

<div class="min-h-screen" style="background: var(--tm-bg);">
	<nav class="flex items-center justify-between px-8 py-4" style="border-bottom: 1px solid var(--tm-border);">
		<a href="/dashboard" style="font-family: Orbitron, sans-serif; color: var(--tm-orange); font-size: 1.1rem; letter-spacing: 0.1em;">TERRAFORM</a>
		<div class="flex items-center gap-4">
			<span style="color: var(--tm-muted); font-size: 0.875rem;">{data.user.name}</span>
			<form method="post" action="/dashboard?/signOut" use:enhance>
				<button type="submit" style="color: var(--tm-muted); font-size: 0.875rem;" class="hover:text-[#f0e6d3] transition-colors">
					Sign out
				</button>
			</form>
		</div>
	</nav>
	<main class="max-w-4xl mx-auto px-8 py-10">
		{@render children()}
	</main>
</div>
