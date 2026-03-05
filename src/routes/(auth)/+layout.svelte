<script lang="ts">
	let { children } = $props();
</script>

<div class="auth-wrapper" style="background: var(--tm-bg);">
	<div class="auth-card" style="background: var(--tm-surface); border: 1px solid var(--tm-border);">
		{@render children()}
	</div>
</div>

<style>
	.auth-wrapper {
		min-height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0 1rem;
	}
	.auth-card {
		width: 100%;
		max-width: 24rem;
		border-radius: 0.75rem;
		padding: 2rem;
	}
</style>
