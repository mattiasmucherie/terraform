<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageServerData } from './$types';

	let { data }: { data: PageServerData } = $props();
</script>

<div class="min-h-screen bg-neutral-100 p-8">
	<div class="max-w-lg mx-auto bg-white rounded-xl shadow-md p-8">
		<h1 class="text-2xl font-bold text-neutral-800 mb-2">Hi, {data.user.name}!</h1>
		<p class="text-neutral-500 mb-6">Welcome to your dashboard.</p>
		<form method="post" action="?/signOut" use:enhance>
			<button
				type="submit"
				class="py-2 px-4 border border-neutral-300 rounded-md text-sm font-medium text-neutral-700 hover:bg-neutral-50"
			>
				Sign out
			</button>
		</form>
	</div>
</div>
