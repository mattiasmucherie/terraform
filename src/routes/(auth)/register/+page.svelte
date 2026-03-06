<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData } from './$types';
	import { resolve } from '$app/paths';

	let { form }: { form: ActionData } = $props();
</script>

<h1 class="auth-title">CREATE ACCOUNT</h1>

<form method="post" use:enhance class="form">
	<div>
		<label for="name" class="label">NAME</label>
		<input id="name" type="text" name="name" required autocomplete="name" />
	</div>
	<div>
		<label for="email" class="label">EMAIL</label>
		<input id="email" type="email" name="email" required autocomplete="email" />
	</div>
	<div>
		<label for="password" class="label">PASSWORD</label>
		<input id="password" type="password" name="password" required autocomplete="new-password" />
	</div>
	<div>
		<label for="confirm" class="label">CONFIRM PASSWORD</label>
		<input id="confirm" type="password" name="confirm" required autocomplete="new-password" />
	</div>

	{#if form?.message}
		<p class="error-msg">{form.message}</p>
	{/if}

	<button type="submit" class="submit-btn">CREATE ACCOUNT</button>
</form>

<p class="footer-text">
	Have an account? <a href={resolve("/login")} class="link">Sign in</a>
</p>

<style>
	.auth-title {
		font-family: Orbitron, sans-serif;
		color: var(--tm-text);
		font-size: 1.25rem;
		letter-spacing: 0.05em;
		margin-bottom: 1.5rem;
	}
	.form {
		display: grid;
		gap: 1rem;
	}
	.label {
		display: block;
		color: var(--tm-muted);
		font-size: 0.75rem;
		letter-spacing: 0.1em;
		margin-bottom: 0.25rem;
	}
	.submit-btn {
		width: 100%;
		display: flex;
		justify-content: center;
		padding: 0.5rem 1rem;
		border-radius: 0.375rem;
		background: var(--tm-red);
		color: var(--tm-text);
		font-family: Orbitron, sans-serif;
		font-size: 0.75rem;
		letter-spacing: 0.1em;
		transition: background-color 0.15s;
	}
	.submit-btn:hover {
		background: var(--tm-orange);
	}
	.footer-text {
		margin-top: 1rem;
		font-size: 0.875rem;
		text-align: center;
		color: var(--tm-muted);
	}
	.link {
		color: var(--tm-orange);
	}
	.link:hover {
		text-decoration: underline;
	}
</style>
