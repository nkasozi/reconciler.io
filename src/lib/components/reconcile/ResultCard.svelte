<script lang="ts">
	import type { ResultCategory } from '$lib/engine/results/resultCategories';
	import type { ResultItem } from '$lib/engine/results/resultItems';
	import { CATEGORY_STYLES } from './categoryStyles';
	import DrawnCheckmark from './DrawnCheckmark.svelte';
	import { describeRowNumber, isOnBothSides, shouldShowBadge } from './resultCardWording';
	import ResultFieldLines from './ResultFieldLines.svelte';

	type ResultCardProps = {
		resultItem: ResultItem;
		category: ResultCategory;
		leftLabel: string;
		rightLabel: string;
		isReviewed: boolean;
		onReviewToggled: () => boolean;
	};

	let {
		resultItem,
		category,
		leftLabel,
		rightLabel,
		isReviewed,
		onReviewToggled
	}: ResultCardProps = $props();

	let categoryStyle = $derived(CATEGORY_STYLES[category]);
	let canBeReviewed = $derived(category !== 'matched');
	let surfaceClass = $derived(isReviewed ? 'bg-gray-900' : 'bg-gray-800 hover:bg-gray-700');
	let accentBarClass = $derived(isReviewed ? 'bg-gray-600' : categoryStyle.solidBackgroundClass);
	let titleClass = $derived(isReviewed ? 'text-gray-400 line-through' : 'text-white');
	let reviewButtonClass = $derived(
		isReviewed
			? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
			: 'bg-green-500 text-gray-900 hover:bg-green-600'
	);
</script>

<article
	class="group rounded-card relative overflow-hidden px-4 pt-5 pb-4 shadow-md transition-all duration-300 ease-[var(--ease-spring)] hover:-translate-y-0.5 hover:shadow-xl sm:px-6 {surfaceClass}"
>
	<span class="absolute inset-x-0 top-0 h-1 transition-all duration-300 {accentBarClass}"></span>

	<header
		class="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-baseline gap-x-3 sm:gap-x-6"
	>
		<span class="truncate text-right text-xs text-gray-400">
			{describeRowNumber(leftLabel, resultItem.leftRowNumber)}
		</span>
		<h4 class="max-w-[45vw] text-center text-base font-bold break-words {titleClass}">
			{resultItem.itemTitle}
		</h4>
		<span class="truncate text-left text-xs text-gray-400">
			{describeRowNumber(rightLabel, resultItem.rightRowNumber)}
		</span>
	</header>

	{#if shouldShowBadge(resultItem)}
		<p class="mt-2 text-center">
			<span
				class="rounded-control inline-block px-2 py-0.5 text-xs font-bold {categoryStyle.solidBackgroundClass} {categoryStyle.textOnSolidClass}"
			>
				{resultItem.badgeText}
			</span>
		</p>
	{/if}

	<ResultFieldLines fieldLines={resultItem.fieldLines} hasBothSides={isOnBothSides(resultItem)} />

	{#if canBeReviewed}
		<footer class="mt-4 flex justify-center">
			<button
				type="button"
				onclick={onReviewToggled}
				class="rounded-control flex h-9 items-center gap-1.5 px-4 text-sm font-bold transition-all duration-200 active:scale-90 {reviewButtonClass}"
			>
				{#if isReviewed}
					<DrawnCheckmark sizeInPixels={14} colorClass="text-green-400" /> Reviewed, undo
				{:else}
					Mark as reviewed
				{/if}
			</button>
		</footer>
	{/if}
</article>
