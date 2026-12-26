<script lang="ts">
	import { fly } from 'svelte/transition';
	import { watchVisibility } from '../../motion/visibility';
	import type { DemoFile } from './demoFilePairs';
	import {
		advanceFeed,
		filePairInRound,
		FIRST_FEED_POSITION,
		listFeedRows,
		tallyFeed,
		VISIBLE_ROW_COUNT
	} from './liveFeed';
	import LiveFeedRow from './LiveFeedRow.svelte';

	const TIME_BETWEEN_ROWS_IN_MILLISECONDS = 1900;
	const DELAY_BETWEEN_FIRST_ROWS_IN_MILLISECONDS = 170;
	const FIRST_ROW_DELAY_IN_MILLISECONDS = 500;

	const FILES_LEAVING = { y: -40, duration: 350 };

	let feedPosition = $state(FIRST_FEED_POSITION);
	let isOnScreen = $state(false);
	let filePair = $derived(filePairInRound(feedPosition.roundNumber));
	let rows = $derived(listFeedRows(filePair.rows, feedPosition.newestRowNumber));
	let tally = $derived(tallyFeed(filePair.rows, feedPosition.newestRowNumber));

	$effect(function keepRowsArriving() {
		if (!isOnScreen) return;

		const timer = setInterval(showNextRow, TIME_BETWEEN_ROWS_IN_MILLISECONDS);
		return () => clearInterval(timer);
	});

	function showNextRow(): void {
		// A background tab would save the arrivals up and play them all at once.
		if (document.hidden) return;
		feedPosition = advanceFeed(feedPosition);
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

{#snippet fileHeading(file: DemoFile, colorClass: string)}
	<div
		class="rounded-card text-brand-ink flex flex-1 flex-col items-center justify-center px-1 py-2 {colorClass}"
	>
		<span class="text-[0.7rem] font-bold sm:text-xs">{file.fileKind}</span>
		<span
			class="font-display text-[min(0.8rem,3.3vw)] leading-tight font-extrabold whitespace-nowrap sm:text-xl"
			>{file.fileName}</span
		>
	</div>
{/snippet}

<div
	class="mx-auto max-w-2xl text-center"
	role="img"
	aria-label="Demonstration: rows from two files fly together, such as a cash book and a bank statement, or shop sales and a mobile money statement. Most agree. Some have swapped digits or are missing."
	use:watchVisibility={{ onVisibilityChanged: updateVisibility }}
>
	<!-- New files replace the old ones in the same grid cell, so nothing below them jumps. -->
	<div class="grid">
		{#key feedPosition.roundNumber}
			<div class="col-start-1 row-start-1" out:fly={FILES_LEAVING}>
				<!-- Above the rows, so one on its way out slips behind the file names. -->
				<div class="relative z-10 mb-2.5 grid grid-cols-2 gap-2.5">
					<div class="heading flex min-w-0">
						{@render fileHeading(filePair.leftFile, 'bg-brand-cyan')}
					</div>
					<div class="heading heading-right flex min-w-0">
						{@render fileHeading(filePair.rightFile, 'bg-brand-coral')}
					</div>
				</div>
				<ul class="feed relative">
					{#each rows as row (row.rowNumber)}
						<LiveFeedRow {row} arrivalDelayInMilliseconds={arrivalDelay(row.rowNumber)} />
					{/each}
				</ul>
			</div>
		{/key}
	</div>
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
	.heading {
		animation: drop-in 0.7s var(--ease-spring) backwards;
	}
	.heading-right {
		animation-delay: 0.12s;
	}
	@keyframes drop-in {
		from {
			opacity: 0;
			transform: translateY(-120%) rotate(-6deg);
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
