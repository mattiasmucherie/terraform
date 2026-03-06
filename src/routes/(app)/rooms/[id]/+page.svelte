<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData, ActionData } from './$types';
	import { resolve } from '$app/paths';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	let emailInput = $state('');

	$effect(() => {
		if (form?.success) emailInput = '';
	});
</script>

<div class="page-nav">
	<a href={resolve("/dashboard")} class="back-link">← ROOMS</a>
	<a href={resolve(`/rooms/${data.room.id}/games`)} class="action-link">LOG GAME →</a>
</div>

<h1 class="page-title">{data.room.name.toUpperCase()}</h1>

<!-- Members -->
<div class="section">
	<h2 class="section-heading">MEMBERS</h2>
	{#if data.games.length > 0}
		<div class="avatar-row">
			{#each data.members as member (member.userId)}
				<div class="avatar-compact-wrap" title="{member.name} — ELO {member.elo}">
					<div class="avatar-compact">{member.name[0].toUpperCase()}</div>
					<span class="avatar-elo">{member.elo}</span>
				</div>
			{/each}
		</div>
	{:else}
		<div class="member-list">
			{#each data.members as member (member.userId)}
				<div class="member-row">
					<div class="avatar">{member.name[0].toUpperCase()}</div>
					<div class="member-info">
						<div class="member-name">{member.name}</div>
						<div class="member-email">{member.email}</div>
					</div>
					<span class="elo-badge">{member.elo}</span>
					{#if member.userId === data.room.ownerId}
						<span class="owner-badge">OWNER</span>
					{/if}
				</div>
			{/each}
		</div>
	{/if}
</div>

<!-- Game history -->
{#if data.games.length > 0}
<div class="section">
	<h2 class="section-heading">HISTORY</h2>
	<div class="history-grid">
		{#each data.games as g (g.id)}
			<div class="history-card">
				<div class="history-date">
					{new Date(g.playedAt).toLocaleString('sv-SE', { dateStyle: 'short' })}
				</div>
				<div class="scores-grid">
					{#each g.scores as score, i (score.userId)}
						<div class="score-row">
							<span class="rank" class:winner={i === 0}>{i + 1}.</span>
							<span class="score-name">{score.name}</span>
							<span class="score-pts">{score.points}</span>
							<span class="score-elo" class:pos={score.eloDelta > 0} class:neg={score.eloDelta < 0}>
								{score.eloDelta > 0 ? '+' : ''}{score.eloDelta}
							</span>
						</div>
					{/each}
				</div>
			</div>
		{/each}
	</div>
</div>
{/if}

<!-- Invite form (owner only) -->
{#if data.isOwner}
	<div>
		<h2 class="section-heading">INVITE</h2>
		<form method="post" action="?/invite" use:enhance class="invite-form">
			<input
				name="email"
				type="email"
				placeholder="player@email.com"
				bind:value={emailInput}
				required
				class="invite-input"
			/>
			<button type="submit" class="invite-btn">INVITE</button>
		</form>
		{#if form?.message}
			<p class="error-msg">{form.message}</p>
		{/if}
		{#if form?.success}
			<p class="success-msg">Invite sent.</p>
		{/if}
	</div>
{/if}

<style>
	.page-nav {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 0.5rem;
	}
	.action-link {
		color: var(--tm-orange);
		font-size: 0.8rem;
		text-decoration: none;
		letter-spacing: 0.05em;
		font-family: Orbitron, sans-serif;
		margin-left: auto;
	}
	.page-title {
		font-family: Orbitron, sans-serif;
		color: var(--tm-text);
		font-size: 1.5rem;
		letter-spacing: 0.05em;
		margin-bottom: 2rem;
	}
	.section {
		margin-bottom: 2rem;
	}
	.avatar-row {
		display: flex;
		gap: 0.75rem;
		flex-wrap: wrap;
	}
	.avatar-compact-wrap {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.2rem;
	}
	.avatar-elo {
		color: var(--tm-muted);
		font-family: Orbitron, sans-serif;
		font-size: 0.55rem;
		letter-spacing: 0.04em;
	}
	.avatar-compact {
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		background: var(--tm-surface);
		border: 1px solid var(--tm-border);
		color: var(--tm-muted);
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: Orbitron, sans-serif;
		font-size: 0.7rem;
		font-weight: 700;
		flex-shrink: 0;
	}
	.member-list {
		display: grid;
		gap: 0.5rem;
	}
	.member-row {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		background: var(--tm-surface);
		border: 1px solid var(--tm-border);
		padding: 0.75rem 1rem;
	}
	.avatar {
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		background: var(--tm-orange);
		color: #000;
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: Orbitron, sans-serif;
		font-size: 0.75rem;
		font-weight: 700;
		flex-shrink: 0;
	}
	.member-info {
		flex: 1;
		min-width: 0;
	}
	.member-name {
		color: var(--tm-text);
		font-size: 0.875rem;
	}
	.member-email {
		color: var(--tm-muted);
		font-size: 0.75rem;
	}
	.elo-badge {
		color: var(--tm-muted);
		font-family: Orbitron, sans-serif;
		font-size: 0.65rem;
		letter-spacing: 0.08em;
	}
	.owner-badge {
		color: var(--tm-orange);
		font-family: Orbitron, sans-serif;
		font-size: 0.65rem;
		letter-spacing: 0.1em;
		border: 1px solid var(--tm-orange);
		padding: 0.1rem 0.4rem;
	}
	.history-grid {
		display: grid;
		gap: 0.75rem;
	}
	.history-card {
		background: var(--tm-surface);
		border: 1px solid var(--tm-border);
		padding: 1rem;
	}
	.history-date {
		color: var(--tm-muted);
		font-size: 0.75rem;
		letter-spacing: 0.05em;
		margin-bottom: 0.75rem;
	}
	.scores-grid {
		display: grid;
		gap: 0.375rem;
	}
	.score-row {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.rank {
		color: var(--tm-muted);
		font-family: Orbitron, sans-serif;
		font-size: 0.7rem;
		width: 1.5rem;
	}
	.rank.winner {
		color: var(--tm-orange);
	}
	.score-name {
		color: var(--tm-text);
		font-size: 0.875rem;
		flex: 1;
	}
	.score-pts {
		color: var(--tm-text);
		font-size: 0.875rem;
		font-weight: 600;
	}
	.score-elo {
		color: var(--tm-muted);
		font-family: Orbitron, sans-serif;
		font-size: 0.65rem;
		letter-spacing: 0.05em;
		min-width: 2.5rem;
		text-align: right;
	}
	.score-elo.pos { color: var(--tm-orange); }
	.score-elo.neg { color: #a04040; }
	.invite-form {
		display: flex;
		gap: 0.5rem;
	}
	.invite-input {
		background: var(--tm-surface);
		border: 1px solid var(--tm-border);
		color: var(--tm-text);
		padding: 0.5rem 0.75rem;
		font-size: 0.875rem;
		outline: none;
		flex: 1;
	}
	.invite-btn {
		background: var(--tm-orange);
		color: #000;
		font-family: Orbitron, sans-serif;
		font-size: 0.75rem;
		letter-spacing: 0.1em;
		padding: 0.5rem 1.25rem;
	}
	.error-msg, .success-msg {
		margin-top: 0.5rem;
	}
</style>
