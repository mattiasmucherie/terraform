<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData } from './$types';

	let { form }: { form: ActionData } = $props();
</script>

<h1 style="font-family: Orbitron, sans-serif; color: var(--tm-text); font-size: 1.25rem; letter-spacing: 0.05em;" class="mb-6">SIGN IN</h1>

<form method="post" use:enhance class="space-y-4">
	<div>
		<label for="email" style="color: var(--tm-muted); font-size: 0.75rem; letter-spacing: 0.1em;" class="block mb-1">EMAIL</label>
		<input
			id="email"
			type="email"
			name="email"
			required
			autocomplete="email"
			style="background: var(--tm-bg); border-color: var(--tm-border); color: var(--tm-text);"
			class="block w-full rounded-md sm:text-sm focus:border-[#e07b39] focus:ring-[#e07b39]"
		/>
	</div>
	<div>
		<label for="password" style="color: var(--tm-muted); font-size: 0.75rem; letter-spacing: 0.1em;" class="block mb-1">PASSWORD</label>
		<input
			id="password"
			type="password"
			name="password"
			required
			autocomplete="current-password"
			style="background: var(--tm-bg); border-color: var(--tm-border); color: var(--tm-text);"
			class="block w-full rounded-md sm:text-sm focus:border-[#e07b39] focus:ring-[#e07b39]"
		/>
	</div>

	{#if form?.message}
		<p style="color: var(--tm-red);" class="text-sm">{form.message}</p>
	{/if}

	<button
		type="submit"
		style="background: var(--tm-red); color: var(--tm-text); font-family: Orbitron, sans-serif; font-size: 0.75rem; letter-spacing: 0.1em;"
		class="w-full flex justify-center py-2 px-4 rounded-md hover:bg-[#e07b39] transition-colors"
	>
		SIGN IN
	</button>
</form>

<p style="color: var(--tm-muted);" class="mt-4 text-sm text-center">
	No account? <a href="/register" style="color: var(--tm-orange);" class="hover:underline">Register</a>
</p>
