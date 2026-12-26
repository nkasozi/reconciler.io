<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';
	import { watchVisibility } from '../../motion/visibility';
	import { listFeedRows, tallyFeed, VISIBLE_ROW_COUNT } from './liveFeed';
	import LiveFeedRow from './LiveFeedRow.svelte';

	const TIME_BETWEEN_ROWS_IN_MILLISECONDS = 1900;
	const DELAY_BETWEEN_FIRST_ROWS_IN_MILLISECONDS = 170;
	const FIRST_ROW_DELAY_IN_MILLISECONDS = 500;

	let newestRowNumber = $state(VISIBLE_ROW_COUNT - 1);
	let isOnScreen = $state(false);
	let rows = $derived(listFeedRows(newestRowNumber));
	let tally = $derived(tallyFeed(newestRowNumber));

	$effect(function keepRowsArriving() {
		const shouldPlay = isOnScreen && !prefersReducedMotion.current;
		if (!shouldPlay) return;

		const timer = setInterval(showNextRow, TIME_BETWEEN_ROWS_IN_MILLISECONDS);
		return () => clearInterval(timer);
	});

	function showNextRow(): void {
		// A background tab would save the arrivals up and play them all at once.
		if (document.hidden) return;
		newestRowNumber += 1;
	}

	function updateVisibility(isVisible: boolean): void {
		isOnScreen = isVisible;
	}

	/** Only the rows there at the start are staggered. Later ones arrive one at a time. */
	function arrivalDelay(rowNumber: number): number {
		if (rowNumber >= VISIBLE_ROW_COUNT) return 0;
		return FIRST_ROW_DELAY_IN_MILLISECONDS + rowNumber * DELAY_BETWEEN_FIRST_ROWS_IN_MILLISECONDS;
	}
</script>

{#snippet count(label: string, value: number, colorClass: string)}
	<p class="flex-1 text-sm font-bold text-white sm:text-base">
		<span
			class="font-display block h-9 overflow-hidden text-3xl leading-9 font-extrabold {colorClass}"
		>
			{#key value}<span class="roll-in block tabular-nums">{value}</span>{/key}
		</span>
		{label}
	</p>
{/snippet}

<div
	class="mx-auto max-w-2xl text-center"
	role="img"
	aria-label="Demonstration: rows from your books and your bank fly together. Most agree. One has swapped digits, one is missing from the bank."
	use:watchVisibility={{ onVisibilityChanged: updateVisibility }}
>
	<ul class="feed relative">
		{#each rows as row (row.rowNumber)}
			<LiveFeedRow {row} arrivalDelayInMilliseconds={arrivalDelay(row.rowNumber)} />
		{/each}
	</ul>
	<div class="mt-6 flex">
		{@render count('agree', tally.agreed, 'text-brand-mint')}
		{@render count('rows checked', tally.checked, 'text-white')}
		{@render count('to look at', tally.toLookAt, 'text-brand-orange')}
	</div>
</div>

<style>
	.feed {
		--row-height: 3.5rem;
		--row-gap: 0.5rem;
		height: calc(5 * var(--row-height) + 4 * var(--row-gap));
	}
	@media (min-width: 40rem) {
		.feed {
			--row-height: 4.25rem;
			--row-gap: 0.625rem;
		}
	}
	.roll-in {
		animation: roll-in 0.45s var(--ease-spring);
	}
	@keyframes roll-in {
		from {
			transform: translateY(100%);
		}
	}
</style>
