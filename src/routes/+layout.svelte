<script lang="ts">
	import './layout.css';
	import type { Snippet } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { browser } from '$app/environment';

	let { children }: { children: Snippet } = $props();

	afterNavigate(() => {
		if (!browser) return;
		import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
			ScrollTrigger.refresh();
		});
	});
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

{@render children()}
