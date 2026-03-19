<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData, ActionData } from './$types';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import EloChart from '$lib/components/EloChart.svelte';

	let { data, form }: { data: PageData; form: ActionData } = $props();
	let copied = $state(false);

	let ranked = $derived([...data.members].sort((a, b) => b.elo - a.elo));
	let openRows = $state(new Set<string>());
	function toggleRow(id: string) {
		const next = new Set(openRows);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		openRows = next;
	}
	let emailInput = $state('');
	let guestInput = $state('');
	let deleteStep = $state(0);

	$effect(() => {
		if (form?.success) emailInput = '';
		if (form?.guestSuccess) guestInput = '';
	});
</script>

<div class="page-nav">
	<a href={resolve('/dashboard')} class="back-link">← ROOMS</a>
	<a href={resolve(`/rooms/${data.room.id}/games`)} class="action-link">LOG GAME →</a>
</div>

<h1 class="page-title">{data.room.name.toUpperCase()}</h1>

<!-- Share link -->
<section class="share-section">
	{#if data.room.shareToken}
		{@const shareUrl = `${page.url.origin}/share/${data.room.shareToken}`}
		<div class="share-row">
			<input type="text" readonly value={shareUrl} class="share-input" />
			<button
				class="share-copy-btn"
				onclick={() => {
					navigator.clipboard.writeText(shareUrl);
					copied = true;
					setTimeout(() => (copied = false), 2000);
				}}
			>
				{copied ? 'COPIED' : 'COPY'}
			</button>
		</div>
	{:else}
		<form method="post" action="?/generateShareLink" use:enhance>
			<button type="submit" class="share-generate-btn">GENERATE SHARE LINK</button>
		</form>
	{/if}
	<p class="share-note">Anyone with the link can view scores (read-only)</p>
</section>

<!-- Leaderboard -->
<div class="section">
	<h2 class="section-heading">LEADERBOARD</h2>
	<ol class="leaderboard">
		{#each ranked as member, i (member.id)}
			{@const stat = data.playerStats.find((p) => p.memberId === member.id)}
			<li class="lb-row">
				<button class="lb-main" onclick={() => toggleRow(member.id)}>
					<span class="lb-rank" class:leader={i === 0}>{i + 1}</span>
					<div class="avatar" class:leader={i === 0}>{member.displayName[0].toUpperCase()}</div>
					<span class="lb-name">{member.displayName}</span>
					<span class="lb-elo" class:leader={i === 0}>{member.elo}</span>
					<span class="lb-chevron">{openRows.has(member.id) ? '▲' : '▼'}</span>
				</button>
				{#if openRows.has(member.id) && stat}
					<div class="lb-detail">
						<span class="lb-stat"><span class="lb-stat-val">{stat.played}</span> GAMES</span>
						<span class="lb-stat"><span class="lb-stat-val">{stat.winRate}%</span> WIN</span>
						{#if stat.favCorp}
							<span class="lb-stat"><span class="lb-stat-label">FAV</span> {stat.favCorp}</span>
						{/if}
						{#if stat.bestCorp}
							<span class="lb-stat"><span class="lb-stat-label">BEST</span> {stat.bestCorp}</span>
						{/if}
					</div>
				{/if}
			</li>
		{/each}
	</ol>
</div>

<!-- ELO History -->
{#if data.chartData.length > 0}
	<section class="section">
		<h2 class="section-heading">ELO HISTORY</h2>
		<EloChart chartData={data.chartData} />
	</section>
{/if}

<!-- Corp analytics -->
{#if data.corpStats.length > 0}
	<section class="section">
		<h2 class="section-heading">CORPORATIONS</h2>
		<table class="corp-table">
			<thead>
				<tr>
					<th class="corp-th corp-name-col">CORP</th>
					<th class="corp-th">PLAYED</th>
					<th class="corp-th">WIN%</th>
					<th class="corp-th">AVG VP</th>
					<th class="corp-th">AVG ELO</th>
				</tr>
			</thead>
			<tbody>
				{#each data.corpStats as row (row.corp)}
					<tr class="corp-row">
						<td class="corp-name">{row.corp}</td>
						<td class="corp-cell">{row.played}</td>
						<td class="corp-cell corp-winrate">{row.winRate}%</td>
						<td class="corp-cell">{row.avgScore}</td>
						<td class="corp-cell" class:pos={row.avgEloDelta > 0} class:neg={row.avgEloDelta < 0}
							>{row.avgEloDelta > 0 ? '+' : ''}{row.avgEloDelta}</td
						>
					</tr>
				{/each}
			</tbody>
		</table>
	</section>
{/if}

<!-- Map analytics -->
{#if data.mapStats.length > 0}
	<section class="section">
		<h2 class="section-heading">MAPS</h2>
		<table class="corp-table">
			<thead>
				<tr>
					<th class="corp-th corp-name-col">MAP</th>
					<th class="corp-th">PLAYED</th>
					<th class="corp-th">TOP PLAYER</th>
					<th class="corp-th">TOP CORP</th>
				</tr>
			</thead>
			<tbody>
				{#each data.mapStats as row (row.map)}
					<tr class="corp-row">
						<td class="corp-name">{row.map}</td>
						<td class="corp-cell">{row.played}</td>
						<td class="corp-cell">{row.topPlayer ?? '—'}</td>
						<td class="corp-cell">{row.topCorp ?? '—'}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</section>
{/if}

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
								<span class="score-values">
									<span class="score-pts">{score.points}</span>
									<span
										class="score-elo"
										class:pos={score.eloDelta > 0}
										class:neg={score.eloDelta < 0}
									>
										{score.eloDelta > 0 ? '+' : ''}{score.eloDelta}
									</span>
								</span>
							</div>
						{/each}
					</div>
					{#if i === 0}
						<div class="delete-area">
							{#if deleteStep === 0}
								<button class="delete-btn" onclick={() => (deleteStep = 1)}>DELETE</button>
							{:else if deleteStep === 1}
								<div class="confirm-row">
									<span class="confirm-label">Undo last game?</span>
									<button class="confirm-btn" onclick={() => (deleteStep = 2)}>CONFIRM</button>
									<button class="cancel-btn" onclick={() => (deleteStep = 0)}>CANCEL</button>
								</div>
							{:else}
								<div class="confirm-row">
									<span class="confirm-label">ELO will be reset. Sure?</span>
									<form
										method="post"
										action="?/deleteLatestGame"
										use:enhance={() =>
											async ({ update }) => {
												await update();
												deleteStep = 0;
											}}
									>
										<button type="submit" class="confirm-btn">YES, DELETE</button>
									</form>
									<button class="cancel-btn" onclick={() => (deleteStep = 0)}>CANCEL</button>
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

<!-- Room members -->
<div class="section">
	<h2 class="section-heading">ROOM INFO</h2>
	<ul class="info-list">
		{#each data.members as member (member.id)}
			<li class="info-row">
				<span class="info-name">{member.displayName}</span>
				{#if member.userId === data.room.ownerId}
					<span class="info-tag owner">owner</span>
				{/if}
				{#if !member.userId}
					<span class="info-tag guest">guest</span>
				{/if}
				{#if member.email}
					<span class="info-email">{member.email}</span>
				{/if}
			</li>
		{/each}
	</ul>
</div>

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
		padding: 0.5rem 0.75rem;
		border: 1px solid var(--tm-orange);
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
		background: var(--tm-surface);
		border: 1px solid var(--tm-border);
	}
	.lb-main {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		width: 100%;
		background: none;
		border: none;
		cursor: pointer;
		padding: 0.75rem 0.75rem;
		text-align: left;
		color: inherit;
	}
	@media (min-width: 640px) {
		.lb-main {
			gap: 0.75rem;
			padding: 0.75rem 1rem;
		}
	}
	.lb-chevron {
		font-size: 0.5rem;
		color: var(--tm-muted);
		padding-left: 0.375rem;
		flex-shrink: 0;
	}
	.lb-detail {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		padding: 0.5rem 0.75rem 0.625rem 3.5rem;
		border-top: 1px solid var(--tm-border);
		font-size: 0.65rem;
		color: var(--tm-muted);
		letter-spacing: 0.05em;
	}
	.lb-stat-val {
		font-family: Orbitron, sans-serif;
		color: var(--tm-text);
	}
	.lb-stat-label {
		color: var(--tm-muted);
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
	.lb-name {
		color: var(--tm-text);
		font-size: 0.875rem;
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.info-list {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 0.25rem;
	}
	.info-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.25rem 0;
		font-size: 0.8rem;
		color: var(--tm-muted);
	}
	.info-name {
		color: var(--tm-text);
	}
	.info-tag {
		font-size: 0.6rem;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		padding: 0.05rem 0.3rem;
		border-radius: 2px;
	}
	.info-tag.owner {
		color: var(--tm-orange);
		border: 1px solid var(--tm-orange);
	}
	.info-tag.guest {
		color: var(--tm-muted);
		border: 1px solid var(--tm-border);
	}
	.info-email {
		color: var(--tm-muted);
		font-size: 0.7rem;
		margin-left: auto;
	}
	.history-grid {
		display: grid;
		gap: 0.75rem;
	}
	.history-card {
		background: var(--tm-surface);
		border: 1px solid var(--tm-border);
		padding: 0.75rem;
	}
	@media (min-width: 640px) {
		.history-card {
			padding: 1rem;
		}
	}
	.history-header {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 0.75rem;
	}
	.history-date {
		font-family: Orbitron, sans-serif;
		color: var(--tm-muted);
		font-size: 0.7rem;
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
		gap: 0.5rem;
	}
	.rank {
		color: var(--tm-muted);
		font-family: Orbitron, sans-serif;
		font-size: 0.7rem;
		width: 1.25rem;
		flex-shrink: 0;
	}
	.rank.winner {
		color: var(--tm-orange);
	}
	.score-name {
		color: var(--tm-text);
		font-size: 0.8rem;
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.score-corp {
		display: block;
		color: var(--tm-muted);
		font-size: 0.65rem;
	}
	@media (min-width: 640px) {
		.score-name {
			font-size: 0.875rem;
			white-space: normal;
		}
		.score-corp {
			display: inline;
			margin-left: 0.25rem;
		}
	}
	.score-values {
		display: flex;
		align-items: center;
		gap: 0.375rem;
		flex-shrink: 0;
	}
	.score-pts {
		font-family: Orbitron, sans-serif;
		color: var(--tm-text);
		font-size: 0.75rem;
	}
	.score-elo {
		color: var(--tm-muted);
		font-family: Orbitron, sans-serif;
		font-size: 0.6rem;
		letter-spacing: 0.05em;
		min-width: 2rem;
		text-align: right;
	}
	.score-elo.pos {
		color: var(--tm-orange);
	}
	.score-elo.neg {
		color: #a04040;
	}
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
	.delete-btn:hover {
		color: #a04040;
	}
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
	.share-section {
		margin-bottom: 2rem;
	}
	.share-row {
		display: flex;
		gap: 0.5rem;
	}
	.share-input {
		background: var(--tm-surface);
		border: 1px solid var(--tm-border);
		color: var(--tm-muted);
		padding: 0.5rem 0.75rem;
		font-size: 0.75rem;
		flex: 1;
		min-width: 0;
	}
	.share-copy-btn {
		background: var(--tm-orange);
		color: #000;
		font-family: Orbitron, sans-serif;
		font-size: 0.7rem;
		letter-spacing: 0.08em;
		padding: 0.5rem 1rem;
		flex-shrink: 0;
	}
	.share-generate-btn {
		background: none;
		border: 1px solid var(--tm-border);
		color: var(--tm-muted);
		font-family: Orbitron, sans-serif;
		font-size: 0.7rem;
		letter-spacing: 0.08em;
		padding: 0.5rem 1rem;
	}
	.share-generate-btn:hover {
		border-color: var(--tm-orange);
		color: var(--tm-orange);
	}
	.share-note {
		color: var(--tm-muted);
		font-size: 0.7rem;
		margin-top: 0.5rem;
	}
	.invite-form {
		display: flex;
		gap: 0.5rem;
	}
	.invite-input {
		background: var(--tm-surface);
		border: 1px solid var(--tm-border);
		color: var(--tm-text);
		padding: 0.625rem 0.75rem;
		font-size: 1rem;
		outline: none;
		flex: 1;
		min-width: 0;
	}
	.invite-btn {
		background: var(--tm-orange);
		color: #000;
		font-family: Orbitron, sans-serif;
		font-size: 0.75rem;
		letter-spacing: 0.1em;
		padding: 0.625rem 1rem;
		flex-shrink: 0;
	}
	.error-msg,
	.success-msg {
		margin-top: 0.5rem;
	}
	.corp-table {
		width: 100%;
		border-collapse: collapse;
	}
	.corp-th {
		font-family: Orbitron, sans-serif;
		font-size: 0.6rem;
		letter-spacing: 0.08em;
		color: var(--tm-muted);
		text-align: right;
		padding: 0.375rem 0.5rem;
		border-bottom: 1px solid var(--tm-border);
	}
	.corp-th.corp-name-col {
		text-align: left;
	}
	.corp-row {
		background: var(--tm-surface);
		border-bottom: 1px solid var(--tm-border);
	}
	.corp-name {
		color: var(--tm-text);
		font-size: 0.8rem;
		padding: 0.5rem;
	}
	.corp-cell {
		font-family: Orbitron, sans-serif;
		color: var(--tm-muted);
		font-size: 0.7rem;
		padding: 0.5rem;
		text-align: right;
	}
	.corp-winrate {
		color: var(--tm-orange);
	}
	.corp-cell.pos {
		color: var(--tm-orange);
	}
	.corp-cell.neg {
		color: #a04040;
	}
</style>
