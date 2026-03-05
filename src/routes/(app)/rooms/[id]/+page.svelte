<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData, ActionData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	let emailInput = $state('');

	$effect(() => {
		if (form?.success) emailInput = '';
	});
</script>

<div class="page-nav">
	<a href="/dashboard" style="color: var(--tm-muted); font-size: 0.8rem; text-decoration: none; letter-spacing: 0.05em;">
		← ROOMS
	</a>
	<a href="/rooms/{data.room.id}/games" style="color: var(--tm-orange); font-size: 0.8rem; text-decoration: none; letter-spacing: 0.05em; font-family: Orbitron, sans-serif; margin-left: auto;">
		LOG GAME →
	</a>
</div>

<h1 class="page-title" style="font-family: Orbitron, sans-serif; color: var(--tm-text); font-size: 1.5rem; letter-spacing: 0.05em;">
	{data.room.name.toUpperCase()}
</h1>

<!-- Members -->
<div class="section">
	<h2 style="font-family: Orbitron, sans-serif; color: var(--tm-muted); font-size: 0.75rem; letter-spacing: 0.15em; margin-bottom: 0.75rem;">
		MEMBERS
	</h2>
	{#if data.games.length > 0}
		<!-- Compact avatar row -->
		<div style="display: flex; gap: 0.375rem; flex-wrap: wrap;">
			{#each data.members as member}
				<div title="{member.name}" style="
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
				">
					{member.name[0].toUpperCase()}
				</div>
			{/each}
		</div>
	{:else}
		<div style="display: grid; gap: 0.5rem;">
			{#each data.members as member}
				<div style="
					display: flex;
					align-items: center;
					gap: 0.75rem;
					background: var(--tm-surface);
					border: 1px solid var(--tm-border);
					padding: 0.75rem 1rem;
				">
					<div style="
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
					">
						{member.name[0].toUpperCase()}
					</div>
					<div style="flex: 1; min-width: 0;">
						<div style="color: var(--tm-text); font-size: 0.875rem;">{member.name}</div>
						<div style="color: var(--tm-muted); font-size: 0.75rem;">{member.email}</div>
					</div>
					{#if member.userId === data.room.ownerId}
						<span style="
							color: var(--tm-orange);
							font-family: Orbitron, sans-serif;
							font-size: 0.65rem;
							letter-spacing: 0.1em;
							border: 1px solid var(--tm-orange);
							padding: 0.1rem 0.4rem;
						">OWNER</span>
					{/if}
				</div>
			{/each}
		</div>
	{/if}
</div>

<!-- Game history -->
{#if data.games.length > 0}
<div class="section">
	<h2 style="font-family: Orbitron, sans-serif; color: var(--tm-muted); font-size: 0.75rem; letter-spacing: 0.15em; margin-bottom: 0.75rem;">
		HISTORY
	</h2>
	<div style="display: grid; gap: 0.75rem;">
		{#each data.games as g}
			<div style="
				background: var(--tm-surface);
				border: 1px solid var(--tm-border);
				padding: 1rem;
			">
				<div style="color: var(--tm-muted); font-size: 0.75rem; letter-spacing: 0.05em; margin-bottom: 0.75rem;">
					{new Date(g.playedAt).toLocaleString('sv-SE', { dateStyle: 'short' })}
				</div>
				<div style="display: grid; gap: 0.375rem;">
					{#each g.scores as score, i}
						<div style="display: flex; align-items: center; gap: 0.75rem;">
							<span style="
								color: {i === 0 ? 'var(--tm-orange)' : 'var(--tm-muted)'};
								font-family: Orbitron, sans-serif;
								font-size: 0.7rem;
								width: 1.5rem;
							">{i + 1}.</span>
							<span style="color: var(--tm-text); font-size: 0.875rem; flex: 1;">{score.name}</span>
							<span style="color: var(--tm-text); font-size: 0.875rem; font-weight: 600;">{score.points}</span>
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
		<h2 style="font-family: Orbitron, sans-serif; color: var(--tm-muted); font-size: 0.75rem; letter-spacing: 0.15em; margin-bottom: 0.75rem;">
			INVITE
		</h2>
		<form method="post" action="?/invite" use:enhance class="invite-form">
			<input
				name="email"
				type="email"
				placeholder="player@email.com"
				bind:value={emailInput}
				required
				style="
					background: var(--tm-surface);
					border: 1px solid var(--tm-border);
					color: var(--tm-text);
					padding: 0.5rem 0.75rem;
					font-size: 0.875rem;
					outline: none;
					flex: 1;
				"
			/>
			<button
				type="submit"
				style="
					background: var(--tm-orange);
					color: #000;
					font-family: Orbitron, sans-serif;
					font-size: 0.75rem;
					letter-spacing: 0.1em;
					padding: 0.5rem 1.25rem;
					border: none;
					cursor: pointer;
				"
			>
				INVITE
			</button>
		</form>
		{#if form?.message}
			<p style="color: #f87171; font-size: 0.875rem; margin-top: 0.5rem;">{form.message}</p>
		{/if}
		{#if form?.success}
			<p style="color: #4ade80; font-size: 0.875rem; margin-top: 0.5rem;">Invite sent.</p>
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
	.page-title {
		margin-bottom: 2rem;
	}
	.section {
		margin-bottom: 2rem;
	}
	.invite-form {
		display: flex;
		gap: 0.5rem;
	}
</style>
