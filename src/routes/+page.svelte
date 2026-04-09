<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData, ActionData } from './$types';
	import { animate } from '$lib/gsap/animate';
	import { counter } from '$lib/gsap/counter';
	import { stagger } from '$lib/gsap/stagger';

	let { data, form }: { data: PageData; form: ActionData } = $props();
	let hasRooms = $derived(data.rooms.length > 0);
</script>

<svelte:head>
	<title>Terraranking — Track your conquest of Mars</title>
	<meta
		name="description"
		content="Log Terraforming Mars games, track ELO rankings, and watch the red planet turn green — one session at a time."
	/>
	<link rel="canonical" href="https://terraranking.mucherie.com/" />

	<!-- Open Graph -->
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://terraranking.mucherie.com/" />
	<meta property="og:site_name" content="Terraranking" />
	<meta property="og:title" content="Terraranking — Track your conquest of Mars" />
	<meta
		property="og:description"
		content="Log Terraforming Mars games, track ELO rankings, and watch the red planet turn green — one session at a time."
	/>
	<meta property="og:image" content="https://terraranking.mucherie.com/og-image.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />

	<!-- Twitter / X -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="Terraranking — Track your conquest of Mars" />
	<meta
		name="twitter:description"
		content="Log Terraforming Mars games, track ELO rankings, and watch the red planet turn green — one session at a time."
	/>
	<meta name="twitter:image" content="https://terraranking.mucherie.com/og-image.png" />
</svelte:head>

{#if hasRooms}
	<!-- Returning user: atmospheric control room dashboard -->
	<div class="dashboard">
		<!-- Plasma glow overlay -->
		<div class="glow-overlay"></div>

		<nav class="dash-nav">
			<div class="nav-inner">
				<span class="brand">
					<span class="led"></span>
					TERRARANKING
				</span>
				<span class="nav-status">SYSTEMS NOMINAL</span>
			</div>
			<div class="scanline"></div>
		</nav>

		<main class="dash-content">
			<header class="dash-header" use:animate={{ y: 15, duration: 0.4 }}>
				<h2 class="section-label">ACTIVE COLONIES</h2>
				<span class="section-count" use:counter={{ target: data.rooms.length }}
					>{data.rooms.length}</span
				>
			</header>

			<section
				class="rooms-grid"
				use:stagger={{ selector: '.room-card', y: 25, duration: 0.5, staggerDelay: 0.1 }}
			>
				{#each data.rooms as r (r.name)}
					<a href="/rooms/{r.name}" class="room-card">
						<div class="card-accent"></div>
						<div class="card-body">
							<div class="card-top">
								<span class="room-name">{r.displayName}</span>
								<span class="card-arrow">→</span>
							</div>
							<div class="card-readouts">
								<span class="room-meta">
									<span class="readout-label">MEMBERS</span>
									<span class="readout-val" use:counter={{ target: r.memberCount, duration: 0.8 }}
										>{r.memberCount}</span
									>
								</span>
								<span class="room-meta">
									<span class="readout-label">GAMES</span>
									<span class="readout-val" use:counter={{ target: r.gameCount, duration: 1 }}
										>{r.gameCount}</span
									>
								</span>
								{#if r.lastPlayed}
									<span class="room-meta">
										<span class="readout-label">LAST</span>
										<span class="readout-val">{r.lastPlayed}</span>
									</span>
								{/if}
							</div>
						</div>
					</a>
				{/each}
			</section>

			<section class="command-section" use:animate={{ y: 30, duration: 0.6, delay: 0.4 }}>
				<div class="command-panel">
					<h2 class="dash-forms-heading">COMMAND TERMINAL</h2>

					<div class="cmd-group">
						<span class="cmd-label">JOIN EXISTING</span>
						<form method="post" action="?/joinRoom" use:enhance class="form-row">
							<input name="name" type="text" placeholder="room slug" class="form-input" required />
							<input
								name="password"
								type="password"
								placeholder="password"
								class="form-input"
								required
							/>
							<button type="submit" class="btn-primary">JOIN</button>
						</form>
						{#if form?.joinError}
							<p class="error-msg">{form.joinError}</p>
						{/if}
					</div>

					<div class="cmd-divider"></div>

					<div class="cmd-group">
						<span class="cmd-label">CREATE NEW</span>
						<form method="post" action="?/createRoom" use:enhance class="form-row">
							<input
								name="name"
								type="text"
								placeholder="room name"
								maxlength="60"
								class="form-input"
								required
							/>
							<input
								name="password"
								type="password"
								placeholder="set password"
								minlength="4"
								class="form-input"
								required
							/>
							<button type="submit" class="btn-primary">CREATE</button>
						</form>
						{#if form?.createError}
							<p class="error-msg">{form.createError}</p>
						{/if}
					</div>
				</div>
			</section>
		</main>

		<span class="coord coord-tl">SEC: OLYMPUS-7</span>
		<span class="coord coord-br">GRID: A-14 · HIGHLAND</span>
	</div>
{:else}
	<!-- First-time visitor: full hero landing -->
	<section class="hero">
		<p class="gen-label">GENERATION 1</p>
		<h1 class="hero-title">
			Track your conquest<br />of <span class="mars-red">Mars</span>
		</h1>
		<p class="hero-sub">
			Log games, record scores, and watch the red planet turn green — one session at a time.
		</p>

		<div class="forms">
			<form method="post" action="?/joinRoom" use:enhance class="form-row">
				<input name="name" type="text" placeholder="room slug" class="form-input" required />
				<input name="password" type="password" placeholder="password" class="form-input" required />
				<button type="submit" class="btn-primary">JOIN</button>
			</form>
			{#if form?.joinError}
				<p class="error-msg">{form.joinError}</p>
			{/if}

			<div class="divider">
				<span class="divider-text">or create a new room</span>
			</div>

			<form method="post" action="?/createRoom" use:enhance class="form-row">
				<input
					name="name"
					type="text"
					placeholder="room name"
					maxlength="60"
					class="form-input"
					required
				/>
				<input
					name="password"
					type="password"
					placeholder="set password"
					minlength="4"
					class="form-input"
					required
				/>
				<button type="submit" class="btn-primary">CREATE</button>
			</form>
			{#if form?.createError}
				<p class="error-msg">{form.createError}</p>
			{/if}
		</div>

		<span class="coord coord-tl">SEC: OLYMPUS-7</span>
		<span class="coord coord-br">GRID: A-14 · HIGHLAND</span>
	</section>
{/if}

<style>
	/* =========================================
	   DASHBOARD — Plasma Terminal Control Room
	   ========================================= */
	.dashboard {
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

	/* --- Nav / Reactor Status Bar --- */
	.dash-nav {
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
		.nav-inner {
			padding: 1rem 2rem;
		}
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-weight: 700;
		color: var(--color-primary);
		font-size: 1.1rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		text-shadow: 0 0 20px rgba(255, 144, 98, 0.4);
		animation: glowPulse 4s ease-in-out infinite;
	}
	.led {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--color-secondary);
		box-shadow:
			0 0 6px var(--color-secondary),
			0 0 12px rgba(255, 215, 9, 0.3);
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

	/* --- Content --- */
	.dash-content {
		position: relative;
		z-index: 1;
		max-width: 56rem;
		margin: 0 auto;
		padding: 2rem 1rem;
	}
	@media (min-width: 640px) {
		.dash-content {
			padding: 3rem 2rem;
		}
	}

	/* --- Section Header --- */
	.dash-header {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 1.25rem;
	}
	.section-label {
		font-size: 0.7rem;
		font-weight: 700;
		letter-spacing: 0.2em;
		color: var(--color-text-muted);
		text-transform: uppercase;
	}
	.section-count {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.5rem;
		height: 1.5rem;
		font-size: 0.65rem;
		font-weight: 700;
		color: var(--color-text-on-primary);
		background: var(--color-primary-container);
		border-radius: 2px;
	}

	/* --- Room Cards — Mission Panels --- */
	.rooms-grid {
		display: grid;
		gap: 0.5rem;
		margin-bottom: 3rem;
	}
	.room-card {
		display: flex;
		background: var(--color-surface-lowest);
		text-decoration: none;
		border-radius: 2px;
		overflow: hidden;
		transition:
			box-shadow 0.3s ease,
			background-color 0.2s ease;
	}
	.room-card:hover {
		background: #0a0604;
		box-shadow:
			0 0 0 1px rgba(255, 144, 98, 0.1),
			0 0 20px rgba(255, 144, 98, 0.07),
			inset 0 0 30px rgba(255, 144, 98, 0.02);
	}
	.card-accent {
		width: 4px;
		flex-shrink: 0;
		background: linear-gradient(180deg, var(--color-primary), var(--color-primary-container));
		opacity: 0.6;
		transition: opacity 0.3s ease;
	}
	.room-card:hover .card-accent {
		opacity: 1;
	}
	.card-body {
		flex: 1;
		padding: 1rem 1.25rem;
		min-width: 0;
	}
	.card-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 0.5rem;
	}
	.room-name {
		font-weight: 600;
		color: var(--color-text);
		font-size: 0.95rem;
		letter-spacing: 0.03em;
	}
	.card-arrow {
		color: var(--color-primary);
		font-size: 0.9rem;
		opacity: 0.4;
		transition:
			transform 0.2s ease,
			opacity 0.2s ease;
	}
	.room-card:hover .card-arrow {
		transform: translateX(4px);
		opacity: 1;
	}
	.card-readouts {
		display: flex;
		gap: 1.5rem;
	}
	.room-meta {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
	}
	.readout-label {
		font-size: 0.55rem;
		font-weight: 700;
		letter-spacing: 0.15em;
		color: var(--color-text-muted);
		text-transform: uppercase;
		opacity: 0.6;
	}
	.readout-val {
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--color-text);
		letter-spacing: 0.05em;
	}

	/* --- Command Terminal --- */
	.command-section {
	}
	.command-panel {
		background: rgba(42, 32, 24, 0.6);
		backdrop-filter: blur(10px);
		-webkit-backdrop-filter: blur(10px);
		padding: 1.5rem;
		border-radius: 2px;
	}
	.dash-forms-heading {
		font-weight: 700;
		color: var(--color-primary);
		font-size: 0.65rem;
		letter-spacing: 0.2em;
		margin-bottom: 1.25rem;
		text-shadow: 0 0 12px rgba(255, 144, 98, 0.3);
	}
	.cmd-group {
		margin-bottom: 0;
	}
	.cmd-label {
		display: block;
		font-size: 0.6rem;
		font-weight: 700;
		letter-spacing: 0.15em;
		color: var(--color-text-muted);
		text-transform: uppercase;
		margin-bottom: 0.5rem;
	}
	.cmd-divider {
		height: 1px;
		background: var(--color-outline-variant);
		margin: 1.25rem 0;
		opacity: 0.3;
	}

	/* --- Coordinates --- */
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
	.coord-tl {
		top: 5.5rem;
		left: 1.75rem;
	}
	.coord-br {
		bottom: 2rem;
		right: 1.75rem;
	}
	@media (max-width: 639px) {
		.coord {
			display: none;
		}
	}

	/* --- Animations --- */
	@keyframes glowPulse {
		0%,
		100% {
			text-shadow: 0 0 20px rgba(255, 144, 98, 0.4);
		}
		50% {
			text-shadow:
				0 0 30px rgba(255, 144, 98, 0.6),
				0 0 60px rgba(255, 144, 98, 0.15);
		}
	}
	@keyframes ledBlink {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.5;
		}
	}
	@keyframes statusFlicker {
		0%,
		100% {
			opacity: 0.6;
		}
		48% {
			opacity: 0.6;
		}
		50% {
			opacity: 0.2;
		}
		52% {
			opacity: 0.6;
		}
		80% {
			opacity: 0.6;
		}
		82% {
			opacity: 0.3;
		}
		84% {
			opacity: 0.6;
		}
	}
	@keyframes scanMove {
		0% {
			transform: translateY(0);
		}
		100% {
			transform: translateY(48px);
		}
	}

	/* =========================================
	   HERO — First-time visitor landing
	   ========================================= */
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
		background-image: url("data:image/svg+xml,%3Csvg width='86' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cg stroke='%23ff9062' stroke-width='0.5' stroke-opacity='0.05' fill='none'%3E%3Cpolygon points='43,0 86,25 86,75 43,100 0,75 0,25'/%3E%3C/g%3E%3C/svg%3E");
		background-size: 86px 100px;
		background-repeat: repeat;
	}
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
	.gen-label,
	.hero-title,
	.hero-sub,
	.forms {
		position: relative;
		z-index: 1;
	}
	@keyframes gen-pulse {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.5;
		}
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
	.forms {
		width: 100%;
		max-width: 480px;
	}

	/* =========================================
	   SHARED
	   ========================================= */
	.form-row {
		display: flex;
		gap: 0.5rem;
	}
	.form-input {
		background: var(--color-surface-lowest);
		color: var(--color-text);
		padding: 0.625rem 0.75rem;
		font-size: 0.875rem;
		outline: none;
		flex: 1;
		min-width: 0;
		font-family: inherit;
	}
	.form-input:focus {
		box-shadow:
			0 0 0 2px var(--color-outline-variant),
			0 0 12px var(--color-primary-glow);
	}
	.divider {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin: 1rem 0;
	}
	.divider::before,
	.divider::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--color-outline-variant);
		opacity: 0.3;
	}
	.divider-text {
		color: var(--color-text-muted);
		font-size: 0.7rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		white-space: nowrap;
	}
	@media (max-width: 639px) {
		.form-row {
			flex-wrap: wrap;
		}
		.form-input {
			flex-basis: calc(50% - 0.25rem);
		}
		.card-readouts {
			gap: 1rem;
		}
	}
</style>
