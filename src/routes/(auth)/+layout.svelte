<script lang="ts">
	let { children } = $props();
</script>

<div class="min-h-screen flex items-center justify-center px-4" style="background: var(--tm-bg);">
	<div class="w-full max-w-sm rounded-xl p-8" style="background: var(--tm-surface); border: 1px solid var(--tm-border);">
		{@render children()}
	</div>
</div>
