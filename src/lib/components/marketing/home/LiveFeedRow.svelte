<script lang="ts">
	import type { DemoVerdict } from './demoRows';
	import type { FeedRow } from './liveFeed';

	type LiveFeedRowProps = { row: FeedRow; arrivalDelayInMilliseconds: number };

	let { row, arrivalDelayInMilliseconds }: LiveFeedRowProps = $props();

	const VERDICT_CLASSES: Record<DemoVerdict, string> = {
		agrees: 'bg-brand-mint',
		differs: 'bg-brand-orange',
		only_in_books: 'bg-brand-cyan'
	};
</script>

{#snippet record(amount: string)}
	<span class="block text-[0.7rem] font-semibold opacity-70 sm:text-xs">{row.reference}</span>
	<span class="block text-base leading-tight font-extrabold tabular-nums sm:text-xl">{amount}</span>
{/snippet}

<li
	class="feed-row text-brand-ink absolute inset-x-0 top-0 flex items-center"
	class:is-leaving={row.place < 0}
	style="--place: {row.place}; --arrival-delay: {arrivalDelayInMilliseconds}ms"
>
	<span
		class="from-left rounded-l-card h-full flex-1 bg-white pt-2 max-sm:pl-3 max-sm:text-left sm:pt-2.5"
	>
		{@render record(row.booksAmount)}
	</span>
	{#if row.bankAmount}
		<span
			class="from-right rounded-r-card h-full flex-1 bg-white pt-2 max-sm:pr-3 max-sm:text-right sm:pt-2.5"
		>
			{@render record(row.bankAmount)}
		</span>
	{:else}
		<span
			class="from-right rounded-r-card flex h-full flex-1 items-center justify-center border-2 border-dashed border-white pl-14 text-sm font-bold text-white sm:pl-10"
		>
			Missing
		</span>
	{/if}
	<span class="absolute inset-0 flex items-center justify-center">
		<span
			class="verdict rounded-control px-2 py-1 text-xs font-extrabold sm:px-4 sm:py-1.5 sm:text-base {VERDICT_CLASSES[
				row.verdict
			]}"
		>
			{row.explanation}
		</span>
	</span>
</li>

<style>
	.feed-row {
		height: var(--row-height);
		transform: translateY(calc(var(--place) * (var(--row-height) + var(--row-gap))));
		transition:
			transform 0.7s var(--ease-smooth),
			opacity 0.4s ease-out;
	}
	.is-leaving {
		opacity: 0;
	}
	.from-left {
		animation: crash-from-left 0.75s cubic-bezier(0.5, 0, 0.2, 1) var(--arrival-delay) backwards;
	}
	.from-right {
		animation: crash-from-right 0.75s cubic-bezier(0.5, 0, 0.2, 1) var(--arrival-delay) backwards;
	}
	/* The verdict lands just after the two halves have met. */
	.verdict {
		animation: stamp 0.5s var(--ease-spring) calc(var(--arrival-delay) + 0.5s) backwards;
	}
	@keyframes crash-from-left {
		0% {
			opacity: 0;
			transform: translateX(-60%) rotate(-9deg);
		}
		65% {
			opacity: 1;
			transform: translateX(0);
		}
		80% {
			transform: translateX(-10px);
		}
	}
	@keyframes crash-from-right {
		0% {
			opacity: 0;
			transform: translateX(60%) rotate(9deg);
		}
		65% {
			opacity: 1;
			transform: translateX(0);
		}
		80% {
			transform: translateX(10px);
		}
	}
	@keyframes stamp {
		from {
			opacity: 0;
			transform: scale(2.4) rotate(-14deg);
		}
	}
</style>
