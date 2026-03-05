<script lang="ts">
	let { children } = $props();
</script>

<div class="auth-wrapper">
	<div class="auth-card">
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
		background: var(--tm-bg);
	}
	.auth-card {
		width: 100%;
		max-width: 24rem;
		border-radius: 0.75rem;
		padding: 2rem;
		background: var(--tm-surface);
		border: 1px solid var(--tm-border);
	}
</style>
