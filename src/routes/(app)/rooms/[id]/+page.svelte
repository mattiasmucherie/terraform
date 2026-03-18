<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData, ActionData } from './$types';
	import { resolve } from '$app/paths';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	let ranked = $derived([...data.members].sort((a, b) => b.elo - a.elo));
	let emailInput = $state('');
	let guestInput = $state('');
	let deleteStep = $state(0);

	$effect(() => {
		if (form?.success) emailInput = '';
		if (form?.guestSuccess) guestInput = '';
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
	<ol class="leaderboard">
		{#each ranked as member, i (member.id)}
			<li class="lb-row">
				<span class="lb-rank" class:leader={i === 0}>{i + 1}</span>
				<div class="avatar" class:leader={i === 0}>{member.displayName[0].toUpperCase()}</div>
				<div class="member-info">
					<div class="member-name">{member.displayName}</div>
					{#if member.email}
						<div class="member-email">{member.email}</div>
					{/if}
				</div>
				{#if member.userId === data.room.ownerId}
					<span class="owner-badge">OWNER</span>
				{/if}
				{#if !member.userId}
					<span class="guest-badge">GUEST</span>
				{/if}
				<span class="lb-elo" class:leader={i === 0}>{member.elo}</span>
			</li>
		{/each}
	</ol>
</div>

<!-- Game history -->
{#if data.games.length > 0}
<div class="section">
	<h2 class="section-heading">HISTORY</h2>
	<div class="history-grid">
		{#each data.games as g, i (g.id)}
			<div class="history-card">
				<div class="history-header">
					<div class="history-date">
						{new Date(g.playedAt).toLocaleString('sv-SE', { dateStyle: 'short' })}
					</div>
					{#if g.map}
						<div class="history-map">{g.map}</div>
					{/if}
				</div>
				<div class="scores-grid">
					{#each g.scores as score, j (score.memberId)}
						<div class="score-row">
							<span class="rank" class:winner={j === 0}>{j + 1}.</span>
							<span class="score-name">
								{score.name}
								{#if score.corporation}
									<span class="score-corp">{score.corporation}</span>
								{/if}
							</span>
							<span class="score-pts">{score.points}</span>
							<span class="score-elo" class:pos={score.eloDelta > 0} class:neg={score.eloDelta < 0}>
								{score.eloDelta > 0 ? '+' : ''}{score.eloDelta}
							</span>
						</div>
					{/each}
				</div>
				{#if i === 0}
					<div class="delete-area">
						{#if deleteStep === 0}
							<button class="delete-btn" onclick={() => deleteStep = 1}>DELETE</button>
						{:else if deleteStep === 1}
							<div class="confirm-row">
								<span class="confirm-label">Undo last game?</span>
								<button class="confirm-btn" onclick={() => deleteStep = 2}>CONFIRM</button>
								<button class="cancel-btn" onclick={() => deleteStep = 0}>CANCEL</button>
							</div>
						{:else}
							<div class="confirm-row">
								<span class="confirm-label">ELO will be reset. Sure?</span>
								<form method="post" action="?/deleteLatestGame" use:enhance={() => async ({ update }) => { await update(); deleteStep = 0; }}>
									<button type="submit" class="confirm-btn">YES, DELETE</button>
								</form>
								<button class="cancel-btn" onclick={() => deleteStep = 0}>CANCEL</button>
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/each}
	</div>
</div>
{/if}

<!-- Owner actions -->
{#if data.isOwner}
	<div class="section">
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

	<div class="section">
		<h2 class="section-heading">ADD GUEST</h2>
		<form method="post" action="?/addGuest" use:enhance class="invite-form">
			<input
				name="guestName"
				type="text"
				placeholder="Guest name"
				bind:value={guestInput}
				required
				class="invite-input"
			/>
			<button type="submit" class="invite-btn">ADD</button>
		</form>
		{#if form?.guestMessage}
			<p class="error-msg">{form.guestMessage}</p>
		{/if}
		{#if form?.guestSuccess}
			<p class="success-msg">Guest added.</p>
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
	.leaderboard {
		display: grid;
		gap: 0.5rem;
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.lb-row {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		background: var(--tm-surface);
		border: 1px solid var(--tm-border);
		padding: 0.75rem 1rem;
	}
	.lb-rank {
		font-family: Orbitron, sans-serif;
		font-size: 0.75rem;
		color: var(--tm-muted);
		width: 1.5rem;
		flex-shrink: 0;
	}
	.lb-rank.leader {
		color: var(--tm-orange);
	}
	.lb-elo {
		font-family: Orbitron, sans-serif;
		font-size: 0.75rem;
		color: var(--tm-muted);
		letter-spacing: 0.08em;
		margin-left: auto;
	}
	.lb-elo.leader {
		font-size: 1rem;
		color: var(--tm-orange);
	}
	.avatar {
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
		font-size: 0.75rem;
		font-weight: 700;
		flex-shrink: 0;
	}
	.avatar.leader {
		background: var(--tm-orange);
		border-color: var(--tm-orange);
		color: #000;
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
	.owner-badge {
		color: var(--tm-orange);
		font-family: Orbitron, sans-serif;
		font-size: 0.65rem;
		letter-spacing: 0.1em;
		border: 1px solid var(--tm-orange);
		padding: 0.1rem 0.4rem;
	}
	.guest-badge {
		color: var(--tm-muted);
		font-family: Orbitron, sans-serif;
		font-size: 0.65rem;
		letter-spacing: 0.1em;
		border: 1px solid var(--tm-border);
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
	.history-header {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 0.75rem;
	}
	.history-date {
		color: var(--tm-muted);
		font-size: 0.75rem;
		letter-spacing: 0.05em;
	}
	.history-map {
		color: var(--tm-orange);
		font-family: Orbitron, sans-serif;
		font-size: 0.65rem;
		letter-spacing: 0.08em;
		margin-left: auto;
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
	.score-corp {
		color: var(--tm-muted);
		font-size: 0.7rem;
		margin-left: 0.25rem;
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
	.delete-area {
		margin-top: 0.75rem;
		display: flex;
		justify-content: flex-end;
	}
	.delete-btn {
		background: none;
		border: none;
		color: var(--tm-muted);
		font-family: Orbitron, sans-serif;
		font-size: 0.6rem;
		letter-spacing: 0.1em;
		cursor: pointer;
		padding: 0.25rem 0;
	}
	.delete-btn:hover { color: #a04040; }
	.confirm-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	.confirm-label {
		color: var(--tm-muted);
		font-size: 0.75rem;
		flex: 1;
	}
	.confirm-btn {
		background: var(--tm-orange);
		color: #000;
		border: none;
		font-family: Orbitron, sans-serif;
		font-size: 0.65rem;
		letter-spacing: 0.08em;
		padding: 0.25rem 0.75rem;
		cursor: pointer;
	}
	.cancel-btn {
		background: none;
		border: 1px solid var(--tm-border);
		color: var(--tm-muted);
		font-family: Orbitron, sans-serif;
		font-size: 0.65rem;
		letter-spacing: 0.08em;
		padding: 0.25rem 0.75rem;
		cursor: pointer;
	}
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
