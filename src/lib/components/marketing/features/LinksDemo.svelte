<script lang="ts">
	type ColumnLink = { left: string; right: string; strokeClass: string };

	const COLUMN_LINKS: ColumnLink[] = [
		{ left: 'Num', right: 'Reference', strokeClass: 'stroke-brand-violet' },
		{ left: 'Amount', right: 'Debit − Credit', strokeClass: 'stroke-brand-ink' },
		{ left: 'Date', right: 'Tran Date', strokeClass: 'stroke-brand-violet' }
	];
</script>

<ul class="w-full space-y-4">
	{#each COLUMN_LINKS as link, linkPosition (link.left)}
		<li class="flex items-center" style="--link-delay: {linkPosition * 0.35}s">
			<span class="chip rounded-control bg-white px-3 py-3.5 text-sm font-extrabold sm:text-xl">
				{link.left}
			</span>
			<svg class="h-10 min-w-0 flex-1" viewBox="0 0 200 40" preserveAspectRatio="none">
				<path
					class="link fill-none {link.strokeClass}"
					d="M0 20C60 -14 140 54 200 20"
					pathLength="1"
					stroke-width="6"
				/>
			</svg>
			<span
				class="chip chip-right rounded-control bg-white px-3 py-3.5 text-sm font-extrabold sm:text-xl"
			>
				{link.right}
			</span>
		</li>
	{/each}
</ul>

<style>
	.chip {
		width: 36%;
		animation: nudge 4s var(--link-delay) infinite backwards;
	}
	.chip-right {
		--nudge: 0.6rem;
	}
	.link {
		stroke-dasharray: 1;
		animation: draw-link 4s var(--link-delay) infinite backwards;
	}
	@keyframes draw-link {
		0% {
			stroke-dashoffset: 1;
			animation-timing-function: var(--ease-smooth);
		}
		25%,
		85% {
			stroke-dashoffset: 0;
			animation-timing-function: ease-in;
		}
		100% {
			stroke-dashoffset: -1;
		}
	}
	@keyframes nudge {
		0%,
		18%,
		36%,
		100% {
			transform: none;
		}
		25% {
			transform: translateX(var(--nudge, -0.6rem)) scale(1.05);
		}
	}
</style>
