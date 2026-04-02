<script lang="ts">
	import type { Snippet } from "svelte";

	let { children }: { children: Snippet<[]> } = $props();
</script>

<div class="shell">
	<div class="glow-overlay"></div>

	<nav class="navbar">
		<div class="nav-inner">
			<a href="/" class="brand">
				<img src="/favicon.svg" alt="" class="brand-icon" aria-hidden="true" />
				TERRARANKING
			</a>
			<span class="nav-status">SYSTEMS NOMINAL</span>
		</div>
		<div class="scanline"></div>
	</nav>

	<main class="content">
		{@render children()}
	</main>

	<span class="coord coord-tl">SEC: OLYMPUS-7</span>
	<span class="coord coord-br">GRID: A-14 · HIGHLAND</span>
</div>

<style>
	.shell {
		position: relative;
		min-height: 100vh;
		background-color: var(--color-bg);
		background-image: url("data:image/svg+xml,%3Csvg width='86' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cg stroke='%23ff9062' stroke-width='0.5' stroke-opacity='0.05' fill='none'%3E%3Cpolygon points='43,0 86,25 86,75 43,100 0,75 0,25'/%3E%3C/g%3E%3C/svg%3E");
		background-size: 86px 100px;
		background-repeat: repeat;
	}
	.glow-overlay {
		position: fixed;
		inset: 0;
		pointer-events: none;
		background: radial-gradient(
			ellipse 70% 40% at 50% 20%,
			rgba(255, 144, 98, 0.06) 0%,
			transparent 70%
		);
		z-index: 0;
	}

	/* Nav */
	.navbar {
		position: relative;
		background: var(--color-surface-low);
		z-index: 1;
		overflow: hidden;
	}
	.nav-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.75rem 1rem;
		position: relative;
		z-index: 1;
	}
	@media (min-width: 640px) {
		.nav-inner { padding: 1rem 2rem; }
	}
	.brand-icon {
		width: 22px;
		height: 22px;
		flex-shrink: 0;
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-weight: 700;
		color: var(--color-primary);
		font-size: 1.1rem;
		letter-spacing: 0.1em;
		text-decoration: none;
		text-transform: uppercase;
		text-shadow: 0 0 20px rgba(255, 144, 98, 0.4);
		animation: glowPulse 4s ease-in-out infinite;
	}
	.led {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--color-secondary);
		box-shadow: 0 0 6px var(--color-secondary), 0 0 12px rgba(255, 215, 9, 0.3);
		animation: ledBlink 3s ease-in-out infinite;
	}
	.nav-status {
		font-size: 0.6rem;
		letter-spacing: 0.2em;
		color: var(--color-secondary);
		text-transform: uppercase;
		opacity: 0.6;
		animation: statusFlicker 5s ease-in-out infinite;
	}
	.scanline {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 2px;
		background: linear-gradient(90deg, transparent, rgba(255, 144, 98, 0.15), transparent);
		animation: scanMove 4s linear infinite;
		z-index: 2;
	}

	/* Content */
	.content {
		position: relative;
		z-index: 1;
		max-width: 56rem;
		margin: 0 auto;
		padding: 1.5rem 1rem;
	}
	@media (min-width: 640px) {
		.content { padding: 2.5rem 2rem; }
	}

	/* Coordinates */
	.coord {
		position: fixed;
		font-size: 0.6rem;
		letter-spacing: 0.18em;
		color: var(--color-text-muted);
		opacity: 0.25;
		text-transform: uppercase;
		pointer-events: none;
		z-index: 1;
	}
	.coord-tl { top: 5.5rem; left: 1.75rem; }
	.coord-br { bottom: 2rem; right: 1.75rem; }
	@media (max-width: 639px) { .coord { display: none; } }

	/* Animations */
	@keyframes glowPulse {
		0%, 100% { text-shadow: 0 0 20px rgba(255, 144, 98, 0.4); }
		50%      { text-shadow: 0 0 30px rgba(255, 144, 98, 0.6), 0 0 60px rgba(255, 144, 98, 0.15); }
	}
	@keyframes ledBlink {
		0%, 100% { opacity: 1; }
		50%      { opacity: 0.5; }
	}
	@keyframes statusFlicker {
		0%, 100% { opacity: 0.6; }
		48%      { opacity: 0.6; }
		50%      { opacity: 0.2; }
		52%      { opacity: 0.6; }
		80%      { opacity: 0.6; }
		82%      { opacity: 0.3; }
		84%      { opacity: 0.6; }
	}
	@keyframes scanMove {
		0%   { transform: translateY(0); }
		100% { transform: translateY(48px); }
	}
</style>
