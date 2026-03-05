<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData } from './$types';

	let { form }: { form: ActionData } = $props();
</script>

<h1 class="auth-title" style="font-family: Orbitron, sans-serif; color: var(--tm-text); font-size: 1.25rem; letter-spacing: 0.05em;">CREATE ACCOUNT</h1>

<form method="post" use:enhance class="form">
	<div>
		<label for="name" class="label" style="color: var(--tm-muted); font-size: 0.75rem; letter-spacing: 0.1em;">NAME</label>
		<input
			id="name"
			type="text"
			name="name"
			required
			autocomplete="name"
			style="background: var(--tm-bg); border-color: var(--tm-border); color: var(--tm-text);"
		/>
	</div>
	<div>
		<label for="email" class="label" style="color: var(--tm-muted); font-size: 0.75rem; letter-spacing: 0.1em;">EMAIL</label>
		<input
			id="email"
			type="email"
			name="email"
			required
			autocomplete="email"
			style="background: var(--tm-bg); border-color: var(--tm-border); color: var(--tm-text);"
		/>
	</div>
	<div>
		<label for="password" class="label" style="color: var(--tm-muted); font-size: 0.75rem; letter-spacing: 0.1em;">PASSWORD</label>
		<input
			id="password"
			type="password"
			name="password"
			required
			autocomplete="new-password"
			style="background: var(--tm-bg); border-color: var(--tm-border); color: var(--tm-text);"
		/>
	</div>
	<div>
		<label for="confirm" class="label" style="color: var(--tm-muted); font-size: 0.75rem; letter-spacing: 0.1em;">CONFIRM PASSWORD</label>
		<input
			id="confirm"
			type="password"
			name="confirm"
			required
			autocomplete="new-password"
			style="background: var(--tm-bg); border-color: var(--tm-border); color: var(--tm-text);"
		/>
	</div>

	{#if form?.message}
		<p style="color: var(--tm-red); font-size: 0.875rem;">{form.message}</p>
	{/if}

	<button
		type="submit"
		class="submit-btn"
		style="background: var(--tm-red); color: var(--tm-text); font-family: Orbitron, sans-serif; font-size: 0.75rem; letter-spacing: 0.1em;"
	>
		CREATE ACCOUNT
	</button>
</form>

<p class="footer-text" style="color: var(--tm-muted);">
	Have an account? <a href="/login" class="link" style="color: var(--tm-orange);">Sign in</a>
</p>

<style>
	.auth-title {
		margin-bottom: 1.5rem;
	}
	.form {
		display: grid;
		gap: 1rem;
	}
	.label {
		display: block;
		margin-bottom: 0.25rem;
	}
	.submit-btn {
		width: 100%;
		display: flex;
		justify-content: center;
		padding: 0.5rem 1rem;
		border-radius: 0.375rem;
		transition: background-color 0.15s;
	}
	.submit-btn:hover {
		background: var(--tm-orange) !important;
	}
	.footer-text {
		margin-top: 1rem;
		font-size: 0.875rem;
		text-align: center;
	}
	.link:hover {
		text-decoration: underline;
	}
</style>
