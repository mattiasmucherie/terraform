<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<h1 style="font-family: Orbitron, sans-serif; color: var(--tm-text); font-size: 1.5rem; letter-spacing: 0.05em;" class="mb-2">
	WELCOME, {data.user.name.toUpperCase()}
</h1>
<p style="color: var(--tm-muted);">Your Mars campaign awaits.</p>
