<script lang="ts">
	let { active = false }: { active?: boolean } = $props();
</script>

<span class="led" class:active></span>

<style>
	.led {
		display: inline-block;
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--color-surface-variant);
		flex-shrink: 0;
	}
	.led.active {
		background: var(--color-primary);
		box-shadow: 0 0 0 4px var(--color-primary-glow);
	}
</style>
