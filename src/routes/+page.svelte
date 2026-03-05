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
	class="nav"
	style="background: rgba(13,10,8,0.85); backdrop-filter: blur(8px); border-bottom: 1px solid #2a1f14;"
>
	<span
		style="font-family: Orbitron, sans-serif; color: #e07b39; font-size: 1.1rem; letter-spacing: 0.1em;"
		>TERRAFORM</span
	>
	<a href="/login" class="nav-link" style="color: #9a8878; font-size: 0.875rem;">Sign in</a>
</nav>

<!-- Hero -->
<section class="hero" style="background: #0d0a08;">
	<p
		class="gen-label"
		style="color: #c1440e; font-size: 0.75rem; letter-spacing: 0.25em; font-family: Orbitron, sans-serif;"
	>
		GENERATION 1
	</p>
	<h1
		class="hero-title"
		style="font-family: Orbitron, sans-serif; color: #f0e6d3; font-size: clamp(2rem, 6vw, 4rem); line-height: 1.15; max-width: 800px;"
	>
		Track your conquest<br />of <span style="color: #c1440e;">Mars</span>
	</h1>
	<p class="hero-sub" style="color: #9a8878; font-size: 1.125rem; max-width: 480px;">
		Log games, record scores, and watch the red planet turn green — one session at a time.
	</p>
	<div class="cta">
		<a
			href="/register"
			class="btn-primary"
			style="background: #c1440e; color: #f0e6d3; font-family: Orbitron, sans-serif; font-size: 0.8rem; letter-spacing: 0.1em; padding: 0.875rem 2rem; border-radius: 4px;"
		>
			GET STARTED
		</a>
		<a
			href="/login"
			class="btn-secondary"
			style="color: #9a8878; font-size: 0.875rem; padding: 0.875rem 1.5rem; border: 1px solid #2a1f14; border-radius: 4px;"
		>
			Sign in
		</a>
	</div>
</section>

<!-- Features strip -->
<section class="features" style="background: #0d0a08; border-top: 1px solid #2a1f14;">
	<div class="features-grid">
		{#each features as f}
			<div
				class="feature-card"
				style="background: #1a1108; border: 1px solid #2a1f14; border-radius: 6px;"
			>
				<div class="feature-icon" style="color: {f.accent}; font-size: 2rem;">{f.icon}</div>
				<h3
					class="feature-title"
					style="font-family: Orbitron, sans-serif; color: #f0e6d3; font-size: 0.85rem; letter-spacing: 0.1em;"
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
	class="footer"
	style="background: #0d0a08; border-top: 1px solid #2a1f14; color: #9a8878; font-size: 0.75rem;"
>
	Terraform Tracker - 2026
</footer>

<style>
	.nav {
		position: fixed;
		top: 0;
		z-index: 10;
		display: flex;
		width: 100%;
		align-items: center;
		justify-content: space-between;
		padding: 1rem 2rem;
	}
	.nav-link {
		transition: color 0.15s;
		text-decoration: none;
	}
	.nav-link:hover {
		color: #f0e6d3;
	}
	.hero {
		display: flex;
		min-height: 100vh;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 0 1.5rem;
		text-align: center;
	}
	.gen-label {
		margin-bottom: 1rem;
	}
	.hero-title {
		margin-bottom: 1.5rem;
	}
	.hero-sub {
		margin-bottom: 2.5rem;
	}
	.cta {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 1rem;
	}
	.btn-primary {
		transition: background-color 0.15s;
		text-decoration: none;
	}
	.btn-primary:hover {
		background: #e07b39 !important;
	}
	.btn-secondary {
		transition: color 0.15s, border-color 0.15s;
		text-decoration: none;
	}
	.btn-secondary:hover {
		border-color: #e07b39 !important;
		color: #f0e6d3 !important;
	}
	.features {
		padding: 5rem 1.5rem;
	}
	.features-grid {
		margin: 0 auto;
		display: grid;
		max-width: 56rem;
		grid-template-columns: 1fr;
		gap: 1.5rem;
	}
	@media (min-width: 640px) {
		.features-grid {
			grid-template-columns: repeat(3, 1fr);
		}
	}
	.feature-card {
		padding: 2rem;
		text-align: center;
	}
	.feature-icon {
		margin-bottom: 0.75rem;
	}
	.feature-title {
		margin-bottom: 0.5rem;
	}
	.footer {
		padding: 2rem 0;
		text-align: center;
	}
</style>
