<script lang="ts">
	import { resolve } from '$app/paths';

	const features = [
		{
			icon: '♟',
			title: 'TRACK GAMES',
			desc: 'Log every session with players, corporations, and map.',
			colorClass: 'red'
		},
		{
			icon: '📊',
			title: 'RECORD SCORES',
			desc: 'Capture TR, milestones, awards, and final VP tallies.',
			colorClass: 'orange'
		},
		{
			icon: '🌱',
			title: 'VIEW STATS',
			desc: 'See trends across games and find your winning strategies.',
			colorClass: 'green'
		}
	];
</script>

<svelte:head>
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
		<a href={resolve("/register")} class="btn-cta">GET STARTED</a>
		<a href={resolve("/login")} class="btn-cta-outline">Sign in</a>
	</div>
</section>

<!-- Features strip -->
<section class="features">
	<div class="features-grid">
		{#each features as f (f.title)}
			<div class="feature-card feature-card--{f.colorClass}">
				<div class="feature-icon">{f.icon}</div>
				<h3 class="feature-title">{f.title}</h3>
				<p class="feature-desc">{f.desc}</p>
			</div>
		{/each}
	</div>
</section>

<!-- Footer -->
<footer class="footer">Terraform Tracker — 2026</footer>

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
		background: color-mix(in srgb, var(--color-bg) 85%, transparent);
		backdrop-filter: blur(12px);
	}
	.nav-brand {
		font-weight: 700;
		color: var(--color-primary);
		font-size: 1.1rem;
		letter-spacing: 0.1em;
	}
	.nav-link {
		color: var(--color-text-muted);
		font-size: 0.875rem;
		transition: color 0.15s;
		text-decoration: none;
	}
	.nav-link:hover {
		color: var(--color-text);
	}
	.hero {
		display: flex;
		min-height: 100vh;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 0 1.5rem;
		text-align: center;
		background: var(--color-bg);
	}
	.gen-label {
		color: var(--color-error);
		font-size: 0.75rem;
		letter-spacing: 0.25em;
		font-weight: 700;
		text-transform: uppercase;
		margin-bottom: 1rem;
	}
	.hero-title {
		font-weight: 700;
		color: var(--color-text);
		font-size: clamp(2rem, 6vw, 4rem);
		line-height: 1.15;
		max-width: 800px;
		margin-bottom: 1.5rem;
		letter-spacing: 0.02em;
	}
	.mars-red {
		color: var(--color-error);
	}
	.hero-sub {
		color: var(--color-text-muted);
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
	.btn-cta {
		background: linear-gradient(to bottom, var(--color-primary), var(--color-primary-container));
		color: var(--color-text-on-primary);
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		padding: 0.875rem 2.25rem;
		border-radius: 2px;
		border-bottom: 2px solid rgba(0, 0, 0, 0.35);
		box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2);
		transition: box-shadow 0.15s, filter 0.15s;
		text-decoration: none;
	}
	.btn-cta:hover {
		filter: brightness(1.08);
		box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 0 20px var(--color-primary-glow);
	}
	.btn-cta-outline {
		color: var(--color-text-muted);
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		padding: 0.875rem 1.5rem;
		border-radius: 2px;
		border: 1px solid transparent;
		transition: color 0.15s, border-color 0.15s;
		text-decoration: none;
	}
	.btn-cta-outline:hover {
		border-color: var(--color-outline-variant);
		color: var(--color-text);
	}
	.features {
		padding: 5rem 1.5rem;
		background: var(--color-surface);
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
		background: var(--color-surface-med);
		border-radius: 6px;
		padding: 2rem;
		text-align: center;
	}
	.feature-icon {
		font-size: 2rem;
		margin-bottom: 0.75rem;
	}
	.feature-card--red .feature-icon { color: var(--color-error); }
	.feature-card--orange .feature-icon { color: var(--color-primary); }
	.feature-card--green .feature-icon { color: var(--color-success); }
	.feature-title {
		font-weight: 700;
		color: var(--color-text);
		font-size: 0.85rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		margin-bottom: 0.5rem;
	}
	.feature-desc {
		color: var(--color-text-muted);
		font-size: 0.875rem;
	}
	.footer {
		padding: 2rem 0;
		text-align: center;
		background: var(--color-surface);
		color: var(--color-text-muted);
		font-size: 0.75rem;
	}
</style>
