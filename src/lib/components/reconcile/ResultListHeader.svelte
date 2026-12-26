<script lang="ts">
	import { onDestroy, untrack } from 'svelte';
	import ReviewProgressRing from './ReviewProgressRing.svelte';

	type ResultListHeaderProps = {
		categoryTitle: string;
		totalItemCount: number | null;
		reviewedCount: number;
		isReviewable: boolean;
		isShowingReviewed: boolean;
		activeSearchText: string;
		onShowReviewedToggled: () => boolean;
		onSearchChanged: (searchText: string) => boolean;
	};

	const PAUSE_IN_TYPING_IN_MILLISECONDS = 250;

	let {
		categoryTitle,
		totalItemCount,
		reviewedCount,
		isReviewable,
		isShowingReviewed,
		activeSearchText,
		onShowReviewedToggled,
		onSearchChanged
	}: ResultListHeaderProps = $props();

	let searchText = $state(untrack(() => activeSearchText));
	let searchTimer: ReturnType<typeof setTimeout> | undefined;

	// Otherwise a search typed just before switching piles would filter the new pile.
	onDestroy(() => clearTimeout(searchTimer));

	function searchWhenTypingPauses(): boolean {
		const typedText = searchText;
		clearTimeout(searchTimer);
		searchTimer = setTimeout(() => onSearchChanged(typedText), PAUSE_IN_TYPING_IN_MILLISECONDS);
		return true;
	}
</script>

<div class="mb-4 flex flex-col items-center gap-3">
	<div class="flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-3">
		<h3 class="text-center text-lg font-bold text-balance text-white">
			{categoryTitle}
			{#if totalItemCount !== null}
				<span class="ml-1 text-sm font-normal text-gray-400">
					({totalItemCount.toLocaleString()})
				</span>
			{/if}
		</h3>
		{#if isReviewable}
			<ReviewProgressRing {reviewedCount} totalCount={totalItemCount ?? 0} />
		{/if}
	</div>

	<div class="flex w-full flex-wrap items-center justify-center gap-2">
		{#if reviewedCount > 0}
			<button
				type="button"
				class="rounded-control px-2 py-2 text-xs font-semibold whitespace-nowrap text-gray-400 hover:text-white"
				onclick={onShowReviewedToggled}
			>
				{isShowingReviewed ? 'Hide' : 'Show'} reviewed
			</button>
		{/if}
		<label class="relative w-full sm:w-80">
			<span
				class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
				aria-hidden="true"
			>
				⌕
			</span>
			<input
				type="search"
				placeholder="Search these rows…"
				aria-label="Search these rows"
				class="rounded-control w-full border-gray-700 bg-gray-800 pl-8 text-sm text-white placeholder-gray-500 transition-all focus:border-blue-500 focus:bg-gray-700 focus:ring-blue-500"
				bind:value={searchText}
				oninput={searchWhenTypingPauses}
			/>
		</label>
	</div>
</div>
