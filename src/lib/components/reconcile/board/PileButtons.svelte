<script lang="ts">
	import type { ResultCategory } from '$lib/engine/results/resultCategories';
	import type { TableLabels } from '$lib/engine/workflowTypes';
	import type { CategoryCounts } from '$lib/ports/matchingEngine';
	import { CATEGORY_DISPLAY_ORDER, CATEGORY_STYLES } from '../categoryStyles';
	import { buildPileTitles } from '../reconcileSession';

	type PileButtonsProps = {
		categoryCounts: CategoryCounts;
		labels: TableLabels;
		onPileOpened: (category: ResultCategory) => boolean;
		onPileGrabbed: (pointerEvent: PointerEvent, category: ResultCategory) => boolean;
	};

	const EMPTY_PILE_CLASS = 'cursor-default bg-gray-800 text-gray-600';

	let { categoryCounts, labels, onPileOpened, onPileGrabbed }: PileButtonsProps = $props();

	let pileTitles = $derived(buildPileTitles(labels));

	function isEmptyPile(category: ResultCategory): boolean {
		return categoryCounts[category] === 0;
	}

	function pileClass(category: ResultCategory): string {
		if (isEmptyPile(category)) return EMPTY_PILE_CLASS;

		const { solidBackgroundClass, textOnSolidClass } = CATEGORY_STYLES[category];
		return `hover:-translate-y-1 hover:shadow-lg ${solidBackgroundClass} ${textOnSolidClass}`;
	}

	function pileTooltip(category: ResultCategory): string {
		const pileTitle = pileTitles[category];
		if (isEmptyPile(category)) return pileTitle;

		return `${pileTitle}: click to see them, or drag this pile onto another card`;
	}

	function grabPile(pointerEvent: PointerEvent, category: ResultCategory): boolean {
		return isEmptyPile(category) ? false : onPileGrabbed(pointerEvent, category);
	}
</script>

<div class="grid grid-cols-4 gap-1 p-2 pt-0">
	{#each CATEGORY_DISPLAY_ORDER as category (category)}
		<button
			type="button"
			disabled={isEmptyPile(category)}
			onclick={() => onPileOpened(category)}
			onpointerdown={(pointerEvent) => grabPile(pointerEvent, category)}
			title={pileTooltip(category)}
			aria-label="{pileTitles[category]}: {categoryCounts[category]}"
			class="rounded-control flex cursor-grab touch-pan-x items-center justify-center gap-1 px-1 py-1.5 text-xs font-extrabold tabular-nums transition-all duration-200 ease-[var(--ease-spring)] select-none active:cursor-grabbing
				{pileClass(category)}"
		>
			<span aria-hidden="true">{CATEGORY_STYLES[category].iconText}</span>
			{categoryCounts[category].toLocaleString()}
		</button>
	{/each}
</div>
