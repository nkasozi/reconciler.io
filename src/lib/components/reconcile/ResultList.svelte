<script lang="ts">
	import { flip } from 'svelte/animate';
	import type { ResultCategory } from '$lib/engine/results/resultCategories';
	import type { ResultPage } from '$lib/engine/resultViews';
	import ConfettiBurst from './ConfettiBurst.svelte';
	import { bounceIn, collapseAway, riseIn, staggerDelay } from './motion';
	import ResultCard from './ResultCard.svelte';
	import ResultListHeader from './ResultListHeader.svelte';
	import ResultPager from './ResultPager.svelte';
	import { buildReviewKey, countPages, countReviewed } from './resultReview';

	type ResultListProps = {
		resultPage: ResultPage | null;
		category: ResultCategory;
		pageSize: number;
		isLoadingPage: boolean;
		leftLabel: string;
		rightLabel: string;
		categoryTitle: string;
		reviewedItemKeys: Set<string>;
		activeSearchText: string;
		onReviewToggled: (itemKey: string) => boolean;
		onSearchChanged: (searchText: string) => boolean;
		onPageChosen: (pageNumber: number) => boolean;
	};

	// Leaves the drawn checkmark on screen for a moment before the card folds away.
	const PAUSE_BEFORE_COLLAPSE_IN_MILLISECONDS = 550;

	let {
		resultPage,
		category,
		pageSize,
		isLoadingPage,
		leftLabel,
		rightLabel,
		categoryTitle,
		reviewedItemKeys,
		activeSearchText,
		onReviewToggled,
		onSearchChanged,
		onPageChosen
	}: ResultListProps = $props();

	let isShowingReviewed = $state(false);
	let celebrationKey = $state(0);
	let justReviewedItemKeys = $state<string[]>([]);

	let totalItemCount = $derived(resultPage?.totalItemCount ?? 0);
	let pageCount = $derived(countPages(totalItemCount, pageSize));
	let itemsOnPage = $derived(
		(resultPage?.items ?? []).map((resultItem) => ({
			resultItem,
			itemKey: buildReviewKey(category, resultItem)
		}))
	);
	let visibleItems = $derived(
		itemsOnPage.filter(({ itemKey }) => isShowingReviewed || !reviewedItemKeys.has(itemKey))
	);

	let reviewedCount = $derived(countReviewed(reviewedItemKeys, category));
	// During a search the total only counts the rows found, so progress cannot be judged from it.
	let isSearching = $derived(activeSearchText !== '');
	let isReviewable = $derived(category !== 'matched' && totalItemCount > 0 && !isSearching);
	let isEverythingReviewed = $derived(isReviewable && reviewedCount >= totalItemCount);
	let isCaughtUp = $derived(isEverythingReviewed && !isShowingReviewed);
	let isPageReviewed = $derived(itemsOnPage.length > 0 && visibleItems.length === 0);

	function isMarkedReviewed(itemKey: string): boolean {
		return reviewedItemKeys.has(itemKey) || justReviewedItemKeys.includes(itemKey);
	}

	function toggleShowingReviewed(): boolean {
		isShowingReviewed = !isShowingReviewed;
		return isShowingReviewed;
	}

	function collapseThenMarkReviewed(itemKey: string): boolean {
		justReviewedItemKeys = [...justReviewedItemKeys, itemKey];

		setTimeout(() => {
			justReviewedItemKeys = justReviewedItemKeys.filter((pendingKey) => pendingKey !== itemKey);
			onReviewToggled(itemKey);
		}, PAUSE_BEFORE_COLLAPSE_IN_MILLISECONDS);
		return true;
	}

	function toggleReview(itemKey: string): boolean {
		const wasReviewed = reviewedItemKeys.has(itemKey);
		const isLastToReview = isReviewable && !wasReviewed && reviewedCount + 1 >= totalItemCount;
		if (isLastToReview) celebrationKey++;

		const staysOnScreen = wasReviewed || isShowingReviewed;
		return staysOnScreen ? onReviewToggled(itemKey) : collapseThenMarkReviewed(itemKey);
	}
</script>

<section class="relative mt-6" in:riseIn={{ delay: 120 }}>
	<ConfettiBurst burstKey={celebrationKey} />
	<ResultListHeader
		{categoryTitle}
		totalItemCount={resultPage?.totalItemCount ?? null}
		{reviewedCount}
		{isReviewable}
		{isShowingReviewed}
		{activeSearchText}
		onShowReviewedToggled={toggleShowingReviewed}
		{onSearchChanged}
	/>

	{#if isCaughtUp}
		<div class="rounded-card bg-gray-800 p-8 text-center" in:bounceIn>
			<p class="text-4xl">🙌</p>
			<p class="mt-2 text-lg font-bold text-white">All caught up!</p>
			<p class="text-sm text-gray-400">You've reviewed every item here.</p>
		</div>
	{:else if isPageReviewed}
		<p class="rounded-card bg-gray-800 p-8 text-center text-gray-300" in:bounceIn>
			You've reviewed every row on this page.
		</p>
	{:else if resultPage?.items.length === 0 && isSearching}
		<p class="rounded-card bg-gray-800 p-8 text-center text-gray-300" in:bounceIn>
			No rows match that search.
		</p>
	{:else if resultPage?.items.length === 0}
		<div class="rounded-card bg-gray-800 p-8 text-center" in:bounceIn>
			<p class="text-4xl">✨</p>
			<p class="mt-2 font-semibold text-gray-300">Nothing here. Nice and tidy.</p>
		</div>
	{/if}

	{#key `${resultPage?.pageNumber}-${resultPage?.totalItemCount}`}
		<div class="space-y-3 transition-opacity duration-200 {isLoadingPage ? 'opacity-40' : ''}">
			{#each visibleItems as { resultItem, itemKey }, itemPosition (itemKey)}
				<div
					animate:flip={{ duration: 350 }}
					in:riseIn={{ delay: staggerDelay(itemPosition) }}
					out:collapseAway
				>
					<ResultCard
						{resultItem}
						{category}
						{leftLabel}
						{rightLabel}
						isReviewed={isMarkedReviewed(itemKey)}
						onReviewToggled={() => toggleReview(itemKey)}
					/>
				</div>
			{/each}
		</div>
	{/key}

	{#if resultPage && pageCount > 1}
		<ResultPager pageNumber={resultPage.pageNumber} {pageCount} {onPageChosen} />
	{/if}
</section>
