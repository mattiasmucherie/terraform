<script lang="ts">
	const features = [
		{
			icon: '♟',
			title: 'TRACK GAMES',
			desc: 'Log every session with players, corporations, and map.',
			accent: '#c1440e'
		},
		{
			icon: '📊',
			title: 'RECORD SCORES',
			desc: 'Capture TR, milestones, awards, and final VP tallies.',
			accent: '#e07b39'
		},
		{
			icon: '🌱',
			title: 'VIEW STATS',
			desc: 'See trends across games and find your winning strategies.',
			accent: '#4a9c6d'
		}
	];
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&display=swap"
		rel="stylesheet"
	/>
	<title>Terraform Tracker</title>
</svelte:head>

<!-- Nav -->
<nav
	class="fixed top-0 z-10 flex w-full items-center justify-between px-8 py-4"
	style="background: rgba(13,10,8,0.85); backdrop-filter: blur(8px); border-bottom: 1px solid #2a1f14;"
>
	<span
		style="font-family: Orbitron, sans-serif; color: #e07b39; font-size: 1.1rem; letter-spacing: 0.1em;"
		>TERRAFORM</span
	>
	<a
		href="/login"
		style="color: #9a8878; font-size: 0.875rem;"
		class="transition-colors hover:text-[#f0e6d3]">Sign in</a
	>
</nav>

<!-- Hero -->
<section
	class="flex min-h-screen flex-col items-center justify-center px-6 text-center"
	style="background: #0d0a08;"
>
	<p
		style="color: #c1440e; font-size: 0.75rem; letter-spacing: 0.25em; font-family: Orbitron, sans-serif;"
		class="mb-4"
	>
		GENERATION 1
	</p>
	<h1
		style="font-family: Orbitron, sans-serif; color: #f0e6d3; font-size: clamp(2rem, 6vw, 4rem); line-height: 1.15; max-width: 800px;"
		class="mb-6"
	>
		Track your conquest<br />of <span style="color: #c1440e;">Mars</span>
	</h1>
	<p style="color: #9a8878; font-size: 1.125rem; max-width: 480px;" class="mb-10">
		Log games, record scores, and watch the red planet turn green — one session at a time.
	</p>
	<div class="flex flex-wrap justify-center gap-4">
		<a
			href="/register"
			style="background: #c1440e; color: #f0e6d3; font-family: Orbitron, sans-serif; font-size: 0.8rem; letter-spacing: 0.1em; padding: 0.875rem 2rem; border-radius: 4px;"
			class="transition-colors hover:bg-[#e07b39]"
		>
			GET STARTED
		</a>
		<a
			href="/login"
			style="color: #9a8878; font-size: 0.875rem; padding: 0.875rem 1.5rem; border: 1px solid #2a1f14; border-radius: 4px;"
			class="transition-colors hover:border-[#e07b39] hover:text-[#f0e6d3]"
		>
			Sign in
		</a>
	</div>
</section>

<!-- Features strip -->
<section style="background: #0d0a08; border-top: 1px solid #2a1f14;" class="px-6 py-20">
	<div class="mx-auto grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-3">
		{#each features as f}
			<div
				style="background: #1a1108; border: 1px solid #2a1f14; border-radius: 6px;"
				class="p-8 text-center"
			>
				<div style="color: {f.accent}; font-size: 2rem;" class="mb-3">{f.icon}</div>
				<h3
					style="font-family: Orbitron, sans-serif; color: #f0e6d3; font-size: 0.85rem; letter-spacing: 0.1em;"
					class="mb-2"
				>
					{f.title}
				</h3>
				<p style="color: #9a8878; font-size: 0.875rem;">{f.desc}</p>
			</div>
		{/each}
	</div>
</section>

<!-- Footer -->
<footer
	style="background: #0d0a08; border-top: 1px solid #2a1f14; color: #9a8878; font-size: 0.75rem;"
	class="py-8 text-center"
>
	Terraform Tracker - 2026
</footer>
