<script lang="ts">
	import { enhance } from "$app/forms";
	import type { PageData, ActionData } from "./$types";

	let { data, form }: { data: PageData; form: ActionData } = $props();
	let hasRooms = $derived(data.rooms.length > 0);
</script>

<svelte:head>
	<title>Terraform Tracker</title>
</svelte:head>

{#if hasRooms}
	<!-- Returning user: rooms first, compact layout -->
	<div class="dashboard">
		<nav class="dash-nav">
			<span class="brand">TERRAFORM</span>
		</nav>

		<main class="dash-content">
			<section class="rooms-grid">
				{#each data.rooms as r (r.name)}
					<a href="/rooms/{r.name}" class="room-card">
						<span class="room-name">{r.displayName}</span>
						<span class="room-meta">
							{#if r.gameCount === 0}
								no games ·
							{:else}
								{r.gameCount} {r.gameCount === 1 ? "game" : "games"} · {r.lastPlayed} ·
							{/if}
							{r.memberCount} {r.memberCount === 1 ? "member" : "members"} →
						</span>
					</a>
				{/each}
			</section>

			<section class="dash-forms">
				<h2 class="dash-forms-heading">JOIN A ROOM</h2>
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
					<input name="name" type="text" placeholder="room name" maxlength="60" class="form-input" required />
					<input name="password" type="password" placeholder="set password" minlength="4" class="form-input" required />
					<button type="submit" class="btn-primary">CREATE</button>
				</form>
				{#if form?.createError}
					<p class="error-msg">{form.createError}</p>
				{/if}
			</section>
		</main>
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
				<input name="name" type="text" placeholder="room name" maxlength="60" class="form-input" required />
				<input name="password" type="password" placeholder="set password" minlength="4" class="form-input" required />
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
	/* === Dashboard (returning user) === */
	.dashboard {
		min-height: 100vh;
		background: var(--color-bg);
	}
	.dash-nav {
		display: flex;
		align-items: center;
		padding: 0.75rem 1rem;
		background: var(--color-surface-low);
	}
	@media (min-width: 640px) {
		.dash-nav { padding: 1rem 2rem; }
	}
	.brand {
		font-weight: 700;
		color: var(--color-primary);
		font-size: 1.1rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}
	.dash-content {
		max-width: 56rem;
		margin: 0 auto;
		padding: 1.5rem 1rem;
	}
	@media (min-width: 640px) {
		.dash-content { padding: 2.5rem 2rem; }
	}
	.rooms-grid {
		display: grid;
		gap: 0.5rem;
		margin-bottom: 2.5rem;
	}
	.room-card {
		display: flex;
		align-items: center;
		justify-content: space-between;
		background: var(--color-surface-med);
		padding: 1rem 1.25rem;
		text-decoration: none;
		transition: background-color 0.15s;
	}
	.room-card:hover {
		background: var(--color-surface-high);
	}
	.room-name {
		font-weight: 600;
		color: var(--color-text);
		font-size: 0.9rem;
		letter-spacing: 0.05em;
	}
	.room-meta {
		color: var(--color-text-muted);
		font-size: 0.8rem;
	}
	.dash-forms {
		max-width: 480px;
	}
	.dash-forms-heading {
		font-weight: 700;
		color: var(--color-text);
		font-size: 0.75rem;
		letter-spacing: 0.1em;
		margin-bottom: 0.75rem;
	}

	/* === Hero (first-time visitor) === */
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
		content: "";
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
	.forms {
		width: 100%;
		max-width: 480px;
	}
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

	/* === Shared === */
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
		box-shadow: 0 0 0 2px var(--color-outline-variant), 0 0 12px var(--color-primary-glow);
	}
	.btn-primary {
		background: var(--color-primary-container);
		color: var(--color-text-on-primary);
		font-size: 0.7rem;
		font-weight: 700;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		padding: 0.625rem 1.25rem;
		border-radius: 2px;
		transition: opacity 0.15s;
		flex-shrink: 0;
	}
	.btn-primary:hover {
		opacity: 0.9;
	}
	.divider {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin: 1rem 0;
	}
	.divider::before,
	.divider::after {
		content: "";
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
	.error-msg {
		color: var(--color-error);
		font-size: 0.8rem;
		margin-top: 0.5rem;
		text-align: left;
	}
	@media (max-width: 639px) {
		.form-row {
			flex-wrap: wrap;
		}
		.form-input {
			flex-basis: calc(50% - 0.25rem);
		}
		.room-card {
			flex-direction: column;
			align-items: flex-start;
			gap: 0.25rem;
		}
	}
</style>
