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
		font-weight: 700;
		color: var(--color-text);
		font-size: 1.25rem;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		margin-bottom: 1.5rem;
	}
	.form {
		display: grid;
		gap: 1rem;
	}
	.label {
		display: block;
		color: var(--color-text-muted);
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		margin-bottom: 0.25rem;
	}
	.submit-btn {
		width: 100%;
		display: flex;
		justify-content: center;
		padding: 0.625rem 1rem;
		border-radius: 2px;
		border-bottom: 2px solid rgba(0, 0, 0, 0.35);
		background: linear-gradient(to bottom, var(--color-primary), var(--color-primary-container));
		color: var(--color-text-on-primary);
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2);
		transition: box-shadow 0.15s, filter 0.15s;
	}
	.submit-btn:hover {
		filter: brightness(1.08);
		box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 0 20px var(--color-primary-glow);
	}
	.footer-text {
		margin-top: 1rem;
		font-size: 0.875rem;
		text-align: center;
		color: var(--color-text-muted);
	}
	.link {
		color: var(--color-primary);
	}
	.link:hover {
		text-decoration: underline;
	}
</style>
