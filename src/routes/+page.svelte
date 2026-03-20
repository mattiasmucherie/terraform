<script lang="ts">
	import { resolve } from '$app/paths';

	const features = [
		{
			tag: '01',
			title: 'TRACK GAMES',
			desc: 'Log every session with players, corporations, and map.',
			colorClass: 'red'
		},
		{
			tag: '02',
			title: 'RECORD SCORES',
			desc: 'Capture TR, milestones, awards, and final VP tallies.',
			colorClass: 'orange'
		},
		{
			tag: '03',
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
	<span class="coord coord-tl">SEC: OLYMPUS-7</span>
	<span class="coord coord-br">GRID: A-14 · HIGHLAND</span>
</section>

<!-- Features strip -->
<section class="features">
	<div class="features-grid">
		{#each features as f (f.title)}
			<div class="feature-card feature-card--{f.colorClass}">
				<span class="feature-tag">{f.tag}</span>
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
		position: relative;
		display: flex;
		min-height: 100vh;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 0 1.5rem;
		text-align: center;
		background-color: var(--color-bg);
		background-image: url("data:image/svg+xml,%3Csvg width='86' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cg stroke='%23FFB77D' stroke-width='0.5' stroke-opacity='0.05' fill='none'%3E%3Cpolygon points='43,0 86,25 86,75 43,100 0,75 0,25'/%3E%3C/g%3E%3C/svg%3E");
		background-size: 86px 100px;
		background-repeat: repeat;
	}
	/* Radial plasma glow — behind all content */
	.hero::before {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		background: radial-gradient(
			ellipse 65% 55% at 50% 48%,
			var(--color-primary-glow) 0%,
			transparent 70%
		);
	}
	/* Lift content above pseudo-elements */
	.gen-label,
	.hero-title,
	.hero-sub,
	.cta {
		position: relative;
		z-index: 1;
	}
	@keyframes gen-pulse {
		0%, 100% { opacity: 1; }
		50%       { opacity: 0.5; }
	}
	.gen-label {
		color: var(--color-error);
		font-size: 0.75rem;
		letter-spacing: 0.25em;
		font-weight: 700;
		text-transform: uppercase;
		margin-bottom: 1rem;
		animation: gen-pulse 3s ease-in-out infinite;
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
	/* Coordinate overlays */
	.coord {
		position: absolute;
		font-size: 0.6rem;
		letter-spacing: 0.18em;
		color: var(--color-text-muted);
		opacity: 0.4;
		text-transform: uppercase;
		pointer-events: none;
		z-index: 1;
	}
	.coord-tl { top: 5.5rem; left: 1.75rem; }
	.coord-br { bottom: 2rem; right: 1.75rem; }
	@media (max-width: 639px) { .coord { display: none; } }
	/* Features */
	.features {
		padding: 5rem 1.5rem;
		background: var(--color-surface);
	}
	.features-grid {
		margin: 0 auto;
		display: grid;
		max-width: 56rem;
		grid-template-columns: 1fr;
		gap: 1px;
	}
	@media (min-width: 640px) {
		.features-grid {
			grid-template-columns: repeat(3, 1fr);
			gap: 1px;
		}
	}
	.feature-card {
		background: var(--color-surface-med);
		padding: 1.75rem 1.75rem 1.75rem 1.5rem;
		text-align: left;
		border-left: 3px solid transparent;
	}
	.feature-card--red    { border-left-color: var(--color-error); }
	.feature-card--orange { border-left-color: var(--color-primary); }
	.feature-card--green  { border-left-color: var(--color-success); }
	.feature-tag {
		display: block;
		font-size: 0.6rem;
		font-weight: 700;
		letter-spacing: 0.2em;
		color: var(--color-text-muted);
		margin-bottom: 0.5rem;
	}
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
		line-height: 1.6;
	}
	.footer {
		padding: 2rem 0;
		text-align: center;
		background: var(--color-surface);
		color: var(--color-text-muted);
		font-size: 0.75rem;
	}
</style>
