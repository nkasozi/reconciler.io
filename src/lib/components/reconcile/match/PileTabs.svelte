<script lang="ts">
	import type { ResultCategory } from '$lib/engine/results/resultCategories';
	import type { ReconciliationSummary } from '$lib/engine/types';
	import type { TableLabels } from '$lib/engine/workflowTypes';
	import type { CategoryCounts } from '$lib/ports/matchingEngine';
	import AnimatedNumber from '../AnimatedNumber.svelte';
	import { CATEGORY_DISPLAY_ORDER, CATEGORY_STYLES } from '../categoryStyles';
	import { buildPileTitles } from '../reconcileSession';

	type PileTabsProps = {
		summary: ReconciliationSummary;
		categoryCounts: CategoryCounts;
		labels: TableLabels;
		activeCategory: ResultCategory;
		onCategoryChosen: (category: ResultCategory) => boolean;
		onPileGrabbed: (pointerEvent: PointerEvent, category: ResultCategory) => boolean;
	};

	const DRAG_HINT = 'Drag this pile onto a card on the board to match it with something else';

	let {
		summary,
		categoryCounts,
		labels,
		activeCategory,
		onCategoryChosen,
		onPileGrabbed
	}: PileTabsProps = $props();

	let pileTitles = $derived(buildPileTitles(labels));
	// Totals of zero say nothing useful, so they are left blank.
	let pileAmounts = $derived<Record<ResultCategory, number | null>>({
		matched: null,
		needs_review: summary.pairedAmountDifferenceTotal || null,
		only_left: summary.onlyInLeftAmountTotal || null,
		only_right: summary.onlyInRightAmountTotal || null
	});

	function isEmptyPile(category: ResultCategory): boolean {
		return categoryCounts[category] === 0;
	}

	function cursorClass(category: ResultCategory): string {
		return isEmptyPile(category) ? '' : 'cursor-grab active:cursor-grabbing';
	}

	function surfaceClass(category: ResultCategory): string {
		return activeCategory === category
			? `bg-gray-700 shadow-xl ring-2 ${CATEGORY_STYLES[category].ringColorClass}`
			: 'bg-gray-800 hover:-translate-y-0.5 hover:bg-gray-700';
	}

	function iconClass(category: ResultCategory): string {
		const { solidBackgroundClass, textOnSolidClass } = CATEGORY_STYLES[category];
		return `${solidBackgroundClass} ${textOnSolidClass}`;
	}

	function grabPile(pointerEvent: PointerEvent, category: ResultCategory): boolean {
		return isEmptyPile(category) ? false : onPileGrabbed(pointerEvent, category);
	}
</script>

<div
	class="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4"
	role="tablist"
	aria-label="Piles of results"
>
	{#each CATEGORY_DISPLAY_ORDER as category (category)}
		{@const pileAmount = pileAmounts[category]}
		<button
			type="button"
			role="tab"
			aria-selected={activeCategory === category}
			onclick={() => onCategoryChosen(category)}
			onpointerdown={(pointerEvent) => grabPile(pointerEvent, category)}
			title={isEmptyPile(category) ? undefined : DRAG_HINT}
			class="group rounded-card relative touch-pan-y p-3 text-center transition-all duration-300 ease-[var(--ease-spring)] select-none sm:p-4 {cursorClass(
				category
			)} {surfaceClass(category)}"
		>
			<span class="flex items-center justify-center gap-2 text-sm font-semibold text-gray-200">
				<span
					class="rounded-control flex h-5 w-5 shrink-0 items-center justify-center text-xs font-bold transition-transform duration-300 group-hover:rotate-6 {iconClass(
						category
					)}"
					aria-hidden="true"
				>
					{CATEGORY_STYLES[category].iconText}
				</span>
				<span class="min-w-0 truncate">{pileTitles[category]}</span>
			</span>
			<span class="mt-2 block text-3xl leading-none font-extrabold text-white">
				<AnimatedNumber targetValue={categoryCounts[category]} />
			</span>
			{#if summary.hasAmountRule}
				<span class="mt-1.5 block h-4 truncate text-xs leading-4 text-gray-400">
					{#if pileAmount !== null}
						<AnimatedNumber targetValue={pileAmount} displayStyle="amount" />
					{/if}
				</span>
			{/if}
		</button>
	{/each}
</div>
