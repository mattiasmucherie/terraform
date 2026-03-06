<script lang="ts">
	import { resolve } from '$app/paths';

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
<nav class="nav">
	<span class="nav-brand">TERRAFORM</span>
	<a href={resolve("/login")} class="nav-link">Sign in</a>
</nav>

<!-- Hero -->
<section class="hero">
	<p class="gen-label">GENERATION 1</p>
	<h1 class="hero-title">
		Track your conquest<br />of <span class="mars-red">Mars</span>
	</h1>
	<p class="hero-sub">
		Log games, record scores, and watch the red planet turn green — one session at a time.
	</p>
	<div class="cta">
		<a href={resolve("/register")} class="btn-primary">GET STARTED</a>
		<a href={resolve("/login")} class="btn-secondary">Sign in</a>
	</div>
</section>

<!-- Features strip -->
<section class="features">
	<div class="features-grid">
		{#each features as f (f.title)}
			<div class="feature-card" style="--accent: {f.accent}">
				<div class="feature-icon">{f.icon}</div>
				<h3 class="feature-title">{f.title}</h3>
				<p class="feature-desc">{f.desc}</p>
			</div>
		{/each}
	</div>
</section>

<!-- Footer -->
<footer class="footer">Terraform Tracker - 2026</footer>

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
		background: rgba(13, 10, 8, 0.85);
		backdrop-filter: blur(8px);
		border-bottom: 1px solid #2a1f14;
	}
	.nav-brand {
		font-family: Orbitron, sans-serif;
		color: #e07b39;
		font-size: 1.1rem;
		letter-spacing: 0.1em;
	}
	.nav-link {
		color: #9a8878;
		font-size: 0.875rem;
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
		background: #0d0a08;
	}
	.gen-label {
		color: #c1440e;
		font-size: 0.75rem;
		letter-spacing: 0.25em;
		font-family: Orbitron, sans-serif;
		margin-bottom: 1rem;
	}
	.hero-title {
		font-family: Orbitron, sans-serif;
		color: #f0e6d3;
		font-size: clamp(2rem, 6vw, 4rem);
		line-height: 1.15;
		max-width: 800px;
		margin-bottom: 1.5rem;
	}
	.mars-red {
		color: #c1440e;
	}
	.hero-sub {
		color: #9a8878;
		font-size: 1.125rem;
		max-width: 480px;
		margin-bottom: 2.5rem;
	}
	.cta {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 1rem;
	}
	.btn-primary {
		background: #c1440e;
		color: #f0e6d3;
		font-family: Orbitron, sans-serif;
		font-size: 0.8rem;
		letter-spacing: 0.1em;
		padding: 0.875rem 2rem;
		border-radius: 4px;
		transition: background-color 0.15s;
		text-decoration: none;
	}
	.btn-primary:hover {
		background: #e07b39;
	}
	.btn-secondary {
		color: #9a8878;
		font-size: 0.875rem;
		padding: 0.875rem 1.5rem;
		border: 1px solid #2a1f14;
		border-radius: 4px;
		transition: color 0.15s, border-color 0.15s;
		text-decoration: none;
	}
	.btn-secondary:hover {
		border-color: #e07b39;
		color: #f0e6d3;
	}
	.features {
		padding: 5rem 1.5rem;
		background: #0d0a08;
		border-top: 1px solid #2a1f14;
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
		background: #1a1108;
		border: 1px solid #2a1f14;
		border-radius: 6px;
		padding: 2rem;
		text-align: center;
	}
	.feature-icon {
		color: var(--accent);
		font-size: 2rem;
		margin-bottom: 0.75rem;
	}
	.feature-title {
		font-family: Orbitron, sans-serif;
		color: #f0e6d3;
		font-size: 0.85rem;
		letter-spacing: 0.1em;
		margin-bottom: 0.5rem;
	}
	.feature-desc {
		color: #9a8878;
		font-size: 0.875rem;
	}
	.footer {
		padding: 2rem 0;
		text-align: center;
		background: #0d0a08;
		border-top: 1px solid #2a1f14;
		color: #9a8878;
		font-size: 0.75rem;
	}
</style>
